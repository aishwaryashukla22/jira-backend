const pool = require('./index')

const users = [
    { id: 'USR-101', name: 'Sumit Kumar Mishra', avatar: 'https://i.pravatar.cc/150?img=12' },
    { id: 'USR-102', name: 'Aishwarya Shukla', avatar: 'https://i.pravatar.cc/150?img=32' },
    { id: 'USR-103', name: 'Rahul Verma', avatar: 'https://i.pravatar.cc/150?img=45' },
    { id: 'USR-104', name: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?img=28' },
    { id: 'USR-105', name: 'Karan Mehta', avatar: 'https://i.pravatar.cc/150?img=16' },
    { id: 'USR-106', name: 'Neha Kapoor', avatar: 'https://i.pravatar.cc/150?img=21' },
    { id: 'USR-107', name: 'Arjun Singh', avatar: 'https://i.pravatar.cc/150?img=11' },
    { id: 'USR-108', name: 'Sneha Iyer', avatar: 'https://i.pravatar.cc/150?img=47' },
    { id: 'USR-109', name: 'Vikram Joshi', avatar: 'https://i.pravatar.cc/150?img=53' },
    { id: 'USR-110', name: 'Ananya Patel', avatar: 'https://i.pravatar.cc/150?img=39' },
]

const tickets = [
    { id: 'WEB-101', title: 'Implement login page UI', description: 'Create responsive login page with validation', status: 'TODO', story_points: 3, assignee_id: 'USR-101' },
    { id: 'WEB-102', title: 'Build reusable modal component', description: 'Create accessible modal with keyboard support', status: 'IN PROGRESS', story_points: 5, assignee_id: 'USR-102' },
    { id: 'WEB-103', title: 'Integrate payment gateway', description: 'Connect Stripe payment flow', status: 'IN REVIEW', story_points: 8, assignee_id: 'USR-103' },
    { id: 'WEB-104', title: 'Optimize dashboard performance', description: 'Reduce initial load time and improve rendering', status: 'DONE', story_points: 5, assignee_id: 'USR-104' },
    { id: 'WEB-105', title: 'Add dark mode support', description: 'Implement theme switching across application', status: 'TODO', story_points: 5, assignee_id: 'USR-105' },
    { id: 'WEB-106', title: 'Setup CI/CD pipeline', description: 'Automate deployment workflow', status: 'IN PROGRESS', story_points: 8, assignee_id: 'USR-106' },
    { id: 'WEB-107', title: 'Fix mobile navigation issues', description: 'Resolve navbar overflow on smaller devices', status: 'IN REVIEW', story_points: 2, assignee_id: 'USR-107' },
    { id: 'WEB-108', title: 'Create analytics dashboard', description: 'Display charts and usage metrics', status: 'DONE', story_points: 13, assignee_id: 'USR-108' },
    { id: 'WEB-109', title: 'Implement drag and drop upload', description: 'Allow users to upload files via drag-drop', status: 'TODO', story_points: 3, assignee_id: 'USR-109' },
    { id: 'WEB-110', title: 'Write unit tests for auth module', description: 'Increase test coverage for authentication flow', status: 'DONE', story_points: 5, assignee_id: 'USR-110' },
]

async function seed() {
    for (const user of users) {
        await pool.query(
            `INSERT INTO users (id, name, avatar) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
            [user.id, user.name, user.avatar]
        )
    }

    for (const ticket of tickets) {
        await pool.query(
            `INSERT INTO tickets (id, title, description, status, story_points, assignee_id)
       VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
            [ticket.id, ticket.title, ticket.description, ticket.status, ticket.story_points, ticket.assignee_id]
        )
    }

    console.log('Seed complete')
    process.exit(0)
}

seed().catch(err => {
    console.error('Seed failed:', err)
    process.exit(1)
})