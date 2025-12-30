import { z } from 'zod'

// ============================================
// Tenant Status
// ============================================
export const TenantStatusSchema = z.enum(['PENDING', 'ACTIVE', 'SUSPENDED', 'CANCELLED', 'DELETED'])
export type TenantStatus = z.infer<typeof TenantStatusSchema>

// ============================================
// Tenant Settings
// ============================================
export const TenantSettingsSchema = z.object({
    timezone: z.string().default('Asia/Kolkata'),
    dateFormat: z.string().default('DD/MM/YYYY'),
    currency: z.string().default('INR'),
    workWeekStart: z.enum(['SUNDAY', 'MONDAY']).default('MONDAY'),
})
export type TenantSettings = z.infer<typeof TenantSettingsSchema>

// ============================================
// Tenant Subscription
// ============================================
export const TenantSubscriptionSchema = z.object({
    plan: z.enum(['FREE', 'STARTER', 'PROFESSIONAL', 'ENTERPRISE']),
    validUntil: z.coerce.date(),
    maxEmployees: z.number().int().positive(),
    features: z.array(z.string()),
})
export type TenantSubscription = z.infer<typeof TenantSubscriptionSchema>

// ============================================
// Tenant
// ============================================
export const TenantSchema = z.object({
    id: z.string(),
    name: z.string(),
    subdomain: z.string(),
    status: TenantStatusSchema,
    settings: TenantSettingsSchema,
    subscription: TenantSubscriptionSchema,
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
})
export type Tenant = z.infer<typeof TenantSchema>

// ============================================
// Create Tenant (Super Admin)
// ============================================
export const CreateTenantRequestSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    subdomain: z
        .string()
        .min(3, 'Subdomain must be at least 3 characters')
        .max(30, 'Subdomain must be at most 30 characters')
        .regex(
            /^[a-z0-9-]+$/,
            'Subdomain can only contain lowercase letters, numbers, and hyphens'
        ),
    adminEmail: z.string().email('Invalid admin email'),
    adminName: z.string().min(2, 'Admin name must be at least 2 characters'),
    adminPassword: z.string().min(8, 'Password must be at least 8 characters'),
    plan: z.enum(['FREE', 'STARTER', 'PROFESSIONAL', 'ENTERPRISE']).default('FREE'),
})
export type CreateTenantRequest = z.infer<typeof CreateTenantRequestSchema>

export const CreateTenantResponseSchema = z.object({
    tenant: TenantSchema,
    adminUser: z.object({
        id: z.string(),
        email: z.string().email(),
        name: z.string(),
    }),
})
export type CreateTenantResponse = z.infer<typeof CreateTenantResponseSchema>

// ============================================
// Update Tenant
// ============================================
export const UpdateTenantRequestSchema = z.object({
    name: z.string().min(2).optional(),
    settings: TenantSettingsSchema.partial().optional(),
    status: TenantStatusSchema.optional(),
})
export type UpdateTenantRequest = z.infer<typeof UpdateTenantRequestSchema>

// ============================================
// Tenant Hydration (for frontend)
// ============================================
export const TenantHydrationResponseSchema = z.object({
    tenant: z.object({
        id: z.string(),
        name: z.string(),
        subdomain: z.string(),
    }),
    settings: TenantSettingsSchema,
    features: z.array(z.string()),
    limits: z.object({
        maxEmployees: z.number(),
        currentEmployees: z.number(),
    }),
})
export type TenantHydrationResponse = z.infer<typeof TenantHydrationResponseSchema>
