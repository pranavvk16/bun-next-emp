import { z } from 'zod'

// ============================================
// API Response Wrapper
// ============================================
export const ApiSuccessResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
    z.object({
        success: z.literal(true),
        data: dataSchema,
    })

export const ApiErrorResponseSchema = z.object({
    success: z.literal(false),
    error: z.object({
        code: z.string(),
        message: z.string(),
        details: z
            .array(
                z.object({
                    path: z.array(z.string()).optional(),
                    message: z.string(),
                })
            )
            .optional(),
    }),
})
export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>

// ============================================
// Pagination
// ============================================
export const PaginationRequestSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
})
export type PaginationRequest = z.infer<typeof PaginationRequestSchema>

export const PaginationResponseSchema = z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
})
export type PaginationResponse = z.infer<typeof PaginationResponseSchema>

// ============================================
// Error Codes
// ============================================
export const ErrorCodes = {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    TENANT_SUSPENDED: 'TENANT_SUSPENDED',
    INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
} as const
export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes]

// ============================================
// Common ID Schema
// ============================================
export const ObjectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format')
export type ObjectId = z.infer<typeof ObjectIdSchema>
