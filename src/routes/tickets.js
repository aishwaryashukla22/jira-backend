// FILE: src/routes/tickets.js
// Ticket endpoints
const express = require('express')
const router = express.Router()
const pool = require('../db/index')

const axios = require('axios')

async function triggerAIAgent(ticket) {
    try {
        console.log('Triggering AI agent for ticket:', ticket.id)

        const comment = await pool.query(
            `INSERT INTO ticket_comments (ticket_id, body, author)
       VALUES ($1, $2, $3)
       RETURNING *`,
            [ticket.id, 'AI agent assigned. Starting triage...', 'AI Agent']
        )
        console.log('Comment inserted:', comment.rows[0])

        await axios.post(process.env.AI_AGENT_URL, {
            ticketId: ticket.id,
            title: ticket.title,
            description: ticket.description
        })
    } catch (err) {
        console.error('AI agent trigger failed:', err.message)
    }
}

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT
        t.id,
        t.title,
        t.description,
        t.status,
        t.story_points,
        t.pr_url,
        t.created_at,
        json_build_object(
          'id', u.id,
          'name', u.name,
          'avatar', u.avatar
        ) AS assignee
      FROM tickets t
      LEFT JOIN users u ON t.assignee_id = u.id
      ORDER BY t.created_at DESC
    `)
        res.json(result.rows)
    } catch (err) {
        console.error('Query error:', err.message)
        console.error(err)
        res.status(500).json({ error: err.message })
    }
})

router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT
        t.id,
        t.title,
        t.description,
        t.status,
        t.story_points,
        t.pr_url,
        t.created_at,
        json_build_object(
          'id', u.id,
          'name', u.name,
          'avatar', u.avatar
        ) AS assignee
      FROM tickets t
      LEFT JOIN users u ON t.assignee_id = u.id
      WHERE t.id = $1
    `, [req.params.id])

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ticket not found' })
        }

        res.json(result.rows[0])
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})
router.post('/', async (req, res) => {
    const { title, description, status, story_points, assignee_id } = req.body

    if (!title) {
        return res.status(400).json({ error: 'Title is required' })
    }

    try {
        const countResult = await pool.query(`SELECT COUNT(*) FROM tickets`)
        const count = parseInt(countResult.rows[0].count) + 1
        const id = `WEB-${100 + count}`

        const result = await pool.query(`
      INSERT INTO tickets (id, title, description, status, story_points, assignee_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [id, title, description, status || 'TODO', story_points || 0, assignee_id || null])

        // Trigger AI agent if an AI agent is assigned
        if (assignee_id === process.env.AI_USER_ID) {
            triggerAIAgent(result.rows[0])
        }

        res.status(201).json(result.rows[0])
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})
router.patch('/:id', async (req, res) => {
    const { title, description, status, story_points, assignee_id, pr_url } = req.body

    try {
        const result = await pool.query(`
      UPDATE tickets
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        status = COALESCE($3, status),
        story_points = COALESCE($4, story_points),
        assignee_id = COALESCE($5, assignee_id),
        pr_url = COALESCE($6, pr_url)
      WHERE id = $7
      RETURNING *
    `, [title, description, status, story_points, assignee_id, pr_url, req.params.id])

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ticket not found' })
        }

        const ticket = result.rows[0]
        // ai agent id -> Agent User
        if (assignee_id === process.env.AI_USER_ID) {
            triggerAIAgent(ticket)
        }

        res.json(ticket)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})
module.exports = router