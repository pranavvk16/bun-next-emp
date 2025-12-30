import { Request, Response, NextFunction } from 'express'
import type { UserRole } from '@employee-nest/contracts'

export const roleGuard = (allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.context) {
            res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                },
            })
            return
        }

        if (!allowedRoles.includes(req.context.role)) {
            res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Insufficient permissions',
                },
            })
            return
        }

        next()
    }
}
