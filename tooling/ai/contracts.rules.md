# Contract Rules for AI Code Generation

## Purpose

This document defines strict rules for AI agents when working with the `@employee-nest/contracts` package. Contracts are the **single source of truth** for all type definitions and validation schemas.

---

## Core Rules

### 1. Schema Location

- All API payloads MUST reference schemas from `@employee-nest/contracts`
- No inline DTOs or type definitions allowed in `apps/api` or `apps/web`
- Types are ONLY defined in `packages/contracts`

### 2. Zod is Mandatory

- Every request/response type MUST have a corresponding Zod schema
- Type inference uses `z.infer<typeof Schema>`, never manual types
- Validation happens at runtime using `.parse()` or `.safeParse()`

### 3. No Framework Imports

```typescript
// ❌ FORBIDDEN in packages/contracts
import { Request } from 'express'
import { useState } from 'react'
import mongoose from 'mongoose'

// ✅ ALLOWED
import { z } from 'zod'
```

### 4. No Business Logic

- Contracts define SHAPE, not BEHAVIOR
- No functions that perform calculations
- No conditional logic based on runtime values
- Only: type definitions, schemas, enums, constants

### 5. Versioning

- Breaking changes MUST be explicitly versioned
- Use `V1`, `V2` suffix for breaking changes
- Deprecate old versions, don't delete

---

## Directory Structure

```
packages/contracts/
├── superadmin/           # Super Admin specific schemas
├── auth/                 # Authentication schemas
├── tenant/               # Tenant-related schemas
├── organization/         # Departments, designations
├── attendance/           # Attendance facts, status
├── payroll/              # Salary, payroll runs
├── employee/             # Employee profiles
├── shared/               # Common schemas (pagination, errors)
└── index.ts              # Re-exports all public APIs
```

---

## Schema Naming Convention

| Type            | Pattern                          | Example                      |
| --------------- | -------------------------------- | ---------------------------- |
| Request Schema  | `[Entity][Action]RequestSchema`  | `LoginRequestSchema`         |
| Response Schema | `[Entity][Action]ResponseSchema` | `LoginResponseSchema`        |
| Entity Schema   | `[Entity]Schema`                 | `EmployeeSchema`             |
| List Response   | `[Entity]ListResponseSchema`     | `EmployeeListResponseSchema` |

---

## Example Contract

```typescript
// packages/contracts/auth/login.schema.ts
import { z } from 'zod'

// Request Schema
export const LoginRequestSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
})

// Response Schema
export const LoginResponseSchema = z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
    user: z.object({
        id: z.string(),
        email: z.string().email(),
        name: z.string(),
        role: z.enum(['SUPER_ADMIN', 'TENANT_ADMIN', 'HR', 'MANAGER', 'EMPLOYEE']),
        tenantId: z.string().optional(),
    }),
})

// Type Inference
export type LoginRequest = z.infer<typeof LoginRequestSchema>
export type LoginResponse = z.infer<typeof LoginResponseSchema>
```

---

## Usage in Backend

```typescript
// apps/api/src/modules/auth/auth.controller.ts
import { LoginRequestSchema, LoginResponseSchema } from '@employee-nest/contracts'

export const login = async (req, res) => {
    // Validate request body against contract
    const parsed = LoginRequestSchema.safeParse(req.body)

    if (!parsed.success) {
        return res.status(400).json({ errors: parsed.error.errors })
    }

    const result = await authService.login(parsed.data)

    // Response automatically matches contract shape
    res.json(result)
}
```

---

## Usage in Frontend

```typescript
// apps/web/src/features/auth/hooks/useLogin.ts
import { LoginRequest, LoginResponse } from '@employee-nest/contracts'
import { apiClient } from '../../../services/api.client'

export const useLogin = () => {
    const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
        const response = await apiClient.post<LoginResponse>('/auth/login', credentials)
        return response.data
    }

    return { login }
}
```

---

## AI Agent Instructions

1. **NEVER** generate types outside of `packages/contracts`
2. **ALWAYS** check if a schema exists before creating a new one
3. **NEVER** duplicate schema definitions
4. **ALWAYS** use `z.infer<>` for type derivation
5. **NEVER** modify existing schemas without explicit instruction
6. When adding a field, ensure it's added to ALL related schemas (request, response, entity)
