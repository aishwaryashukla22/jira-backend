const express = require('express')
const router = express.Router()
const pool = require('../db/index')

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM users ORDER BY name ASC`)
        res.json(result.rows)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.post('/', async (req, res) => {
    const { name, avatar } = req.body

    if (!name) {
        return res.status(400).json({ error: 'Name is required' })
    }

    try {
        const countResult = await pool.query(`SELECT COUNT(*) FROM users`)
        const count = parseInt(countResult.rows[0].count) + 1
        const id = `USR-${100 + count}`

        const result = await pool.query(`
      INSERT INTO users (id, name, avatar)
      VALUES ($1, $2, $3)
      RETURNING *
    `, [id, name, avatar || null])

        res.status(201).json(result.rows[0])
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

module.exports = router