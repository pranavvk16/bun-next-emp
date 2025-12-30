import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { connectDatabase, UserModel, disconnectDatabase } from '@employee-nest/database'

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/employee-nest'

async function seed() {
    console.log('🌱 Seeding database...')
    await connectDatabase(MONGODB_URI)

    try {
        const superAdminEmail = 'superadmin@employeenest.com'
        const existing = await UserModel.findOne({ email: superAdminEmail })

        if (existing) {
            console.log('✅ Super Admin already exists')
        } else {
            const passwordHash = await bcrypt.hash('password123', 10)

            await UserModel.create({
                email: superAdminEmail,
                passwordHash,
                name: 'Super Admin',
                role: 'SUPER_ADMIN',
                // tenantId is optional/undefined for Super Admin
            })
            console.log('✅ Created Super Admin: superadmin@employeenest.com / password123')
            console.log('✅ Created Super Admin: superadmin@employeenest.com / password123')
        }

        // --- Seed Tenant & Tenant Admin ---
        const tenantSubdomain = 'acme'
        let tenant = await import('@employee-nest/database').then(m => m.TenantModel.findOne({ subdomain: tenantSubdomain }))

        if (!tenant) {
            const { TenantModel } = await import('@employee-nest/database')
            tenant = await TenantModel.create({
                name: 'Acme Corp',
                subdomain: tenantSubdomain,
                status: 'ACTIVE',
                subscription: {
                    plan: 'PROFESSIONAL',
                    validUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
                    maxEmployees: 50,
                    features: ['CORE', 'PAYROLL', 'ATTENDANCE']
                }
            })
            console.log('✅ Created Tenant: Acme Corp (acme)')
        } else {
            console.log('✅ Tenant "Acme Corp" already exists')
        }

        const tenantAdminEmail = 'admin@acme.com'
        const existingTenantAdmin = await UserModel.findOne({ email: tenantAdminEmail })

        if (existingTenantAdmin) {
            console.log('✅ Tenant Admin already exists')
        } else {
            const passwordHash = await bcrypt.hash('password123', 10)
            await UserModel.create({
                email: tenantAdminEmail,
                passwordHash,
                name: 'Acme Admin',
                role: 'TENANT_ADMIN',
                tenantId: tenant._id.toString()
            })
            console.log('✅ Created Tenant Admin: admin@acme.com / password123')
        }
    } catch (error) {
        console.error('❌ Seeding failed:', error)
    } finally {
        await disconnectDatabase()
    }
}

seed()
