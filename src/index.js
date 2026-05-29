const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.json())

const ticketRoutes = require('./routes/tickets')
const commentRoutes = require('./routes/comments')
const userRoutes = require('./routes/users')

app.use('/api/tickets', ticketRoutes)
app.use('/api/tickets/:ticketId/comments', commentRoutes)
app.use('/api/users', userRoutes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})