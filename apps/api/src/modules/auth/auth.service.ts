import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {
    type LoginRequest,
    type LoginResponse,
    type User,
    type RequestContext,
    type JWTPayload
} from '@employee-nest/contracts'
import { UserRepository } from '@employee-nest/database'
import { UnauthorizedError, NotFoundError } from '../../core/error-handler'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production'
const REFRESH_EXPIRES_IN = '7d'

// System context for privileged operations
const SYSTEM_CONTEXT: RequestContext = {
    userId: 'system',
    role: 'SUPER_ADMIN',
    permissions: [],
}

export const authService = {
    async login(data: LoginRequest): Promise<LoginResponse> {
        const userRepo = new UserRepository(SYSTEM_CONTEXT)
        const user = await userRepo.findByEmail(data.email)

        if (!user) {
            throw new UnauthorizedError('Invalid email or password')
        }

        const isValidPassword = await bcrypt.compare(data.password, user.passwordHash)

        if (!isValidPassword) {
            throw new UnauthorizedError('Invalid email or password')
        }

        // Generate tokens
        const payload: JWTPayload = {
            userId: user.id,
            tenantId: user.tenantId,
            role: user.role, // This should be UserRole
            permissions: [], // TODO: Load permissions
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + (15 * 60) // 15m
        }

        const accessToken = jwt.sign(payload, JWT_SECRET)

        const refreshToken = jwt.sign({ userId: user.id }, JWT_SECRET, {
            expiresIn: REFRESH_EXPIRES_IN,
        })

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

    async getUser(userId: string, context: RequestContext): Promise<User> {
        const userRepo = new UserRepository(context)
        const user = await userRepo.findById(userId)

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
