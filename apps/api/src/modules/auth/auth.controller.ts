import { Request, Response, NextFunction } from 'express'
import { LoginRequestSchema } from '@employee-nest/contracts'
import { authService } from './auth.service'

export const authController = {
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const parsed = LoginRequestSchema.safeParse(req.body)

            if (!parsed.success) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid input',
                        details: parsed.error.errors,
                    },
                })
                return
            }

            const result = await authService.login(parsed.data)

            res.json({
                success: true,
                data: result,
            })
        } catch (error) {
            next(error)
        }
    },

    async me(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const user = await authService.getUser(req.context.userId, req.context)

            res.json({
                success: true,
                data: { user },
            })
        } catch (error) {
            next(error)
        }
    },
}
