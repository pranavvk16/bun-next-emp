import { Request, Response, NextFunction } from 'express'
import type { UserRole } from '@employee-nest/contracts'

export const roleGuard = (allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.context) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                },
            })
        }

        if (!allowedRoles.includes(req.context.role)) {
            return res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Insufficient permissions',
                },
            })
        }

        next()
    }
}
