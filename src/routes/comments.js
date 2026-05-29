const express = require('express')
const router = express.Router({ mergeParams: true })
const pool = require('../db/index')

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT * FROM ticket_comments
      WHERE ticket_id = $1
      ORDER BY created_at ASC
    `, [req.params.ticketId])

        res.json(result.rows)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.post('/', async (req, res) => {
    const { body, author } = req.body

    if (!body) {
        return res.status(400).json({ error: 'Body is required' })
    }

    try {
        const result = await pool.query(`
      INSERT INTO ticket_comments (ticket_id, body, author)
      VALUES ($1, $2, $3)
      RETURNING *
    `, [req.params.ticketId, body, author || 'system'])

        res.status(201).json(result.rows[0])
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

module.exports = router