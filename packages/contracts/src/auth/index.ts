import { z } from 'zod';

// ============================================
// User Roles
// ============================================
export const UserRoleSchema = z.enum([
    'SUPER_ADMIN',
    'TENANT_ADMIN',
    'HR',
    'MANAGER',
    'EMPLOYEE'
]);
export type UserRole = z.infer<typeof UserRoleSchema>;

// ============================================
// Login
// ============================================
export const LoginRequestSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const UserSchema = z.object({
    id: z.string(),
    email: z.string().email(),
    name: z.string(),
    role: UserRoleSchema,
    tenantId: z.string().optional(), // Not present for Super Admin
});
export type User = z.infer<typeof UserSchema>;

export const LoginResponseSchema = z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
    user: UserSchema,
});
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

// ============================================
// Register (Tenant Admin first user)
// ============================================
export const RegisterRequestSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

// ============================================
// JWT Payload
// ============================================
export const JWTPayloadSchema = z.object({
    userId: z.string(),
    tenantId: z.string().optional(),
    role: UserRoleSchema,
    permissions: z.array(z.string()),
    iat: z.number(),
    exp: z.number(),
});
export type JWTPayload = z.infer<typeof JWTPayloadSchema>;

// ============================================
// Request Context (attached to every request)
// ============================================
export const RequestContextSchema = z.object({
    userId: z.string(),
    tenantId: z.string().optional(),
    role: UserRoleSchema,
    permissions: z.array(z.string()),
});
export type RequestContext = z.infer<typeof RequestContextSchema>;
