const pool = require('./index')

async function migrate() {

    await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      avatar TEXT
    )
  `)

    await pool.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'TODO',
      story_points INTEGER DEFAULT 0,
      assignee_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      pr_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

    await pool.query(`
    CREATE TABLE IF NOT EXISTS ticket_comments (
      id SERIAL PRIMARY KEY,
      ticket_id TEXT REFERENCES tickets(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      author TEXT NOT NULL DEFAULT 'system',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

    console.log('Migration complete')
    process.exit(0)
}

migrate().catch(err => {
    console.error('Migration failed:', err)
    process.exit(1)
})