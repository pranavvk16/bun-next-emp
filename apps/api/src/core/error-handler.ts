import { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'

export class AppError extends Error {
    constructor(
        public statusCode: number,
        public code: string,
        message: string,
        public details?: unknown[]
    ) {
        super(message)
        this.name = 'AppError'
    }
}

export class NotFoundError extends AppError {
    constructor(resource: string, id?: string) {
        super(404, 'NOT_FOUND', `${resource}${id ? ` with ID ${id}` : ''} not found`)
    }
}

export class ValidationError extends AppError {
    constructor(message: string, details?: unknown[]) {
        super(400, 'VALIDATION_ERROR', message, details)
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string = 'Authentication required') {
        super(401, 'UNAUTHORIZED', message)
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string = 'Access denied') {
        super(403, 'FORBIDDEN', message)
    }
}

export class ConflictError extends AppError {
    constructor(message: string) {
        super(409, 'CONFLICT', message)
    }
}

export const errorHandler = (
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    console.error('Error:', err)

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            error: {
                code: err.code,
                message: err.message,
                details: err.details,
            },
        })
    }

    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Invalid input data',
                details: err.errors.map((e) => ({
                    path: e.path,
                    message: e.message,
                })),
            },
        })
    }

    return res.status(500).json({
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message: 'An unexpected error occurred',
        },
    })
}
