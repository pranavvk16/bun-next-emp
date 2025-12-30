import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { JWTPayloadSchema } from '@employee-nest/contracts'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production'

export const authGuard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader?.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Missing authorization header',
                },
            })
            return
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, JWT_SECRET)

        const payload = JWTPayloadSchema.safeParse(decoded)
        if (!payload.success) {
            res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Invalid token payload',
                },
            })
            return
        }

        req.context = {
            userId: payload.data.userId,
            tenantId: payload.data.tenantId,
            role: payload.data.role,
            permissions: payload.data.permissions,
        }

        next()
    } catch {
        res.status(401).json({
            success: false,
            error: {
                code: 'UNAUTHORIZED',
                message: 'Invalid or expired token',
            },
        })
    }
}
