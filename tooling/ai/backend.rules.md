# Backend Rules for AI Code Generation

## Purpose

This document defines strict rules for AI agents when generating or modifying backend code in `apps/api`. The backend uses **Bun runtime** with Express.js and a modular architecture.

---

## Architecture Overview

```
apps/api/src/
├── core/                    # Infrastructure layer
│   ├── request-context.ts   # Request context type & middleware
│   ├── auth.guard.ts        # JWT validation
│   ├── tenant.guard.ts      # Tenant lifecycle checks
│   ├── role.guard.ts        # RBAC enforcement
│   └── error-handler.ts     # Global error handling
│
├── modules/                 # Feature modules
│   ├── [feature]/
│   │   ├── [feature].controller.ts
│   │   ├── [feature].service.ts
│   │   ├── [feature].routes.ts
│   │   └── [feature].types.ts
│
├── routes.ts                # Route aggregation
├── app.ts                   # Express app setup
└── server.ts                # Server entry point
```

---

## Core Rules

### 1. Request Flow (MANDATORY ORDER)

```
Request
  → Express Middleware (CORS, body-parser)
  → AuthGuard (JWT validation)
  → TenantGuard (tenant status check)
  → RoleGuard (permission check)
  → Controller (HTTP handling)
  → Service (business logic)
  → Repository (data access)
  → Response
```

**AI cannot bypass this order.**

### 2. Layer Responsibilities

| Layer          | Does                                                     | Does NOT                         |
| -------------- | -------------------------------------------------------- | -------------------------------- |
| **Controller** | Parse HTTP request, validate input, return HTTP response | Business logic, DB access        |
| **Service**    | Business logic, orchestration, call repositories         | HTTP concerns, direct DB queries |
| **Repository** | Database operations, tenant scoping                      | Business logic, HTTP concerns    |

### 3. Type Imports

```typescript
// ❌ FORBIDDEN - Defining types locally
interface CreateEmployeeRequest {
    name: string
    email: string
}

// ✅ CORRECT - Import from contracts
import { CreateEmployeeRequest, CreateEmployeeRequestSchema } from '@employee-nest/contracts'
```

### 4. Validation

All input validation uses Zod schemas from contracts:

```typescript
// apps/api/src/modules/employee/employee.controller.ts
import { CreateEmployeeRequestSchema } from '@employee-nest/contracts'

export const createEmployee = async (req: Request, res: Response) => {
    const parsed = CreateEmployeeRequestSchema.safeParse(req.body)

    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            errors: parsed.error.errors,
        })
    }

    const employee = await employeeService.create(req.context, parsed.data)
    res.status(201).json({ success: true, data: employee })
}
```

### 5. Error Handling

Use typed errors, never throw generic errors:

```typescript
// ❌ FORBIDDEN
throw new Error('Employee not found')

// ✅ CORRECT
throw new NotFoundError('Employee', id)
throw new ValidationError('Invalid email format')
throw new UnauthorizedError('Token expired')
throw new ForbiddenError('Insufficient permissions')
```

### 6. Repository Usage

ALWAYS use repositories for database access:

```typescript
// ❌ FORBIDDEN - Direct model access
const employee = await EmployeeModel.findById(id)

// ✅ CORRECT - Repository pattern
const employeeRepo = new EmployeeRepository(EmployeeModel, req.context)
const employee = await employeeRepo.findById(id)
```

---

## Module Structure

### Controller

```typescript
// apps/api/src/modules/employee/employee.controller.ts
import { Request, Response, NextFunction } from 'express'
import { CreateEmployeeRequestSchema } from '@employee-nest/contracts'
import { employeeService } from './employee.service'

export const employeeController = {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const parsed = CreateEmployeeRequestSchema.safeParse(req.body)
            if (!parsed.success) {
                return res.status(400).json({ errors: parsed.error.errors })
            }

            const employee = await employeeService.create(req.context, parsed.data)
            res.status(201).json({ success: true, data: employee })
        } catch (error) {
            next(error)
        }
    },

    async findAll(req: Request, res: Response, next: NextFunction) {
        try {
            const employees = await employeeService.findAll(req.context)
            res.json({ success: true, data: employees })
        } catch (error) {
            next(error)
        }
    },
}
```

### Service

```typescript
// apps/api/src/modules/employee/employee.service.ts
import { RequestContext } from '../../core/request-context'
import { CreateEmployeeRequest, Employee } from '@employee-nest/contracts'
import { EmployeeRepository } from '@employee-nest/database'
import { EmployeeModel } from '@employee-nest/database'

export const employeeService = {
    async create(context: RequestContext, data: CreateEmployeeRequest): Promise<Employee> {
        const repo = new EmployeeRepository(EmployeeModel, context)

        // Business logic here
        const existingEmployee = await repo.findByEmail(data.email)
        if (existingEmployee) {
            throw new ConflictError('Employee with this email already exists')
        }

        return repo.create(data)
    },

    async findAll(context: RequestContext): Promise<Employee[]> {
        const repo = new EmployeeRepository(EmployeeModel, context)
        return repo.findAll()
    },
}
```

### Routes

```typescript
// apps/api/src/modules/employee/employee.routes.ts
import { Router } from 'express'
import { employeeController } from './employee.controller'
import { authGuard } from '../../core/auth.guard'
import { tenantGuard } from '../../core/tenant.guard'
import { roleGuard } from '../../core/role.guard'

const router = Router()

// All routes require authentication and tenant context
router.use(authGuard)
router.use(tenantGuard)

router.post('/', roleGuard(['TENANT_ADMIN', 'HR']), employeeController.create)
router.get('/', roleGuard(['TENANT_ADMIN', 'HR', 'MANAGER']), employeeController.findAll)
router.get('/:id', roleGuard(['TENANT_ADMIN', 'HR', 'MANAGER']), employeeController.findById)
router.put('/:id', roleGuard(['TENANT_ADMIN', 'HR']), employeeController.update)
router.delete('/:id', roleGuard(['TENANT_ADMIN']), employeeController.delete)

export const employeeRoutes = router
```

---

## Guards

### Auth Guard

```typescript
// apps/api/src/core/auth.guard.ts
import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt'

export const authGuard = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing authorization header' })
        }

        const token = authHeader.substring(7)
        const payload = await verifyToken(token)

        req.context = {
            userId: payload.userId,
            tenantId: payload.tenantId,
            role: payload.role,
            permissions: payload.permissions,
        }

        next()
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' })
    }
}
```

### Tenant Guard

```typescript
// apps/api/src/core/tenant.guard.ts
import { Request, Response, NextFunction } from 'express'
import { TenantRepository } from '@employee-nest/database'

export const tenantGuard = async (req: Request, res: Response, next: NextFunction) => {
    // Skip for Super Admin
    if (!req.context.tenantId) {
        return next()
    }

    const tenant = await TenantRepository.findById(req.context.tenantId)

    if (!tenant) {
        return res.status(404).json({ error: 'Tenant not found' })
    }

    if (tenant.status !== 'ACTIVE') {
        return res.status(403).json({ error: 'Tenant is suspended' })
    }

    next()
}
```

### Role Guard

```typescript
// apps/api/src/core/role.guard.ts
import { Request, Response, NextFunction } from 'express'
import { UserRole } from '@employee-nest/contracts'

export const roleGuard = (allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!allowedRoles.includes(req.context.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' })
        }
        next()
    }
}
```

---

## Response Format

All API responses follow this structure:

```typescript
// Success Response
{
  "success": true,
  "data": { ... }
}

// Success with Pagination
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}

// Error Response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [...]
  }
}
```

---

## AI Agent Instructions

1. **NEVER** put business logic in controllers
2. **NEVER** access database models directly — use repositories
3. **NEVER** define types locally — import from `@employee-nest/contracts`
4. **ALWAYS** validate input using Zod schemas
5. **ALWAYS** use typed errors, not generic `Error`
6. **ALWAYS** pass `req.context` to services and repositories
7. **ALWAYS** follow the guard chain order
8. When creating a new module, create ALL files: controller, service, routes
9. **NEVER** skip guards in route definitions
