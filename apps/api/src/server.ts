import { app } from './app'

const PORT = process.env.PORT || 3001

// Only log in development
if (process.env.NODE_ENV !== 'production') {
    console.warn(`
  ╔════════════════════════════════════════╗
  ║     Employee Nest API Server           ║
  ║     Bun + Express + MongoDB            ║
  ╚════════════════════════════════════════╝
`)
}

app.listen(PORT, () => {
    console.warn(`🚀 Server running on http://localhost:${PORT}`)
    console.warn(`📋 API Docs: http://localhost:${PORT}/api`)
    console.warn(`💚 Health: http://localhost:${PORT}/health`)

    if (process.env.NODE_ENV !== 'production') {
        console.warn(``)
        console.warn(`Demo Credentials:`)
        console.warn(`  Super Admin: superadmin@employeenest.com / password123`)
        console.warn(`  Tenant Admin: admin@acme.com / password123`)
    }
})
