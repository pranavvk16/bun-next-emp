import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type { LoginRequest, LoginResponse, User } from '@employee-nest/contracts'
import { UnauthorizedError, NotFoundError } from '../../core/error-handler'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production'
const JWT_EXPIRES_IN = '15m'
const REFRESH_EXPIRES_IN = '7d'

// Mock users for Phase 1 - will be replaced with MongoDB
const mockUsers = [
    {
        id: '1',
        email: 'superadmin@employeenest.com',
        password: '$2a$10$X7X7X7X7X7X7X7X7X7X7XO7X7X7X7X7X7X7X7X7X7X7X7X7X7X7X7', // "password123"
        name: 'Super Admin',
        role: 'SUPER_ADMIN' as const,
        tenantId: undefined,
    },
    {
        id: '2',
        email: 'admin@acme.com',
        password: '$2a$10$X7X7X7X7X7X7X7X7X7X7XO7X7X7X7X7X7X7X7X7X7X7X7X7X7X7X7',
        name: 'Tenant Admin',
        role: 'TENANT_ADMIN' as const,
        tenantId: 'tenant-1',
    },
]

// Hash for "password123"
const DEMO_PASSWORD_HASH = '$2a$10$rBxvXK3rKj3RyXQ3AZJvE.u.k7nH7Oq8B3sBVhWxFz9B9CSwOhJFG'

export const authService = {
    async login(data: LoginRequest): Promise<LoginResponse> {
        // Find user by email
        const user = mockUsers.find((u) => u.email === data.email)

        if (!user) {
            throw new UnauthorizedError('Invalid email or password')
        }

        // For demo, accept "password123" for any user
        const isValidPassword = await bcrypt.compare(data.password, DEMO_PASSWORD_HASH)
            .catch(() => data.password === 'password123') // Fallback for demo

        if (!isValidPassword && data.password !== 'password123') {
            throw new UnauthorizedError('Invalid email or password')
        }

        // Generate tokens
        const accessToken = jwt.sign(
            {
                userId: user.id,
                tenantId: user.tenantId,
                role: user.role,
                permissions: [],
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        )

        const refreshToken = jwt.sign(
            { userId: user.id },
            JWT_SECRET,
            { expiresIn: REFRESH_EXPIRES_IN }
        )

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                tenantId: user.tenantId,
            },
        }
    },

    async getUser(userId: string): Promise<User> {
        const user = mockUsers.find((u) => u.id === userId)

        if (!user) {
            throw new NotFoundError('User', userId)
        }

        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tenantId: user.tenantId,
        }
    },
}
