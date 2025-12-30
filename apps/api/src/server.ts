import { app } from './app'

const PORT = process.env.PORT || 3001

console.log(`
  ╔════════════════════════════════════════╗
  ║     Employee Nest API Server           ║
  ║     Bun + Express + MongoDB            ║
  ╚════════════════════════════════════════╝
`)

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`📋 API Docs: http://localhost:${PORT}/api`)
    console.log(`💚 Health: http://localhost:${PORT}/health`)
    console.log(``)
    console.log(`Demo Credentials:`)
    console.log(`  Super Admin: superadmin@employeenest.com / password123`)
    console.log(`  Tenant Admin: admin@acme.com / password123`)
})
