# Multi-Tenancy Rules for AI Code Generation

## Purpose

This document defines strict multi-tenancy rules that AI agents MUST follow. Multi-tenancy is a **first-class constraint** in Employee Nest — not an afterthought.

---

## Core Principle

> **tenantId is IMPLICIT, never EXPLICIT**

The tenant context is derived from the authenticated user's JWT token, never passed in request bodies or query parameters.

---

## Absolute Rules

### 1. tenantId is NEVER in Request Bodies

```typescript
// ❌ FORBIDDEN - Client should never send tenantId
POST /api/employees
{
  "name": "John Doe",
  "tenantId": "abc123"  // NEVER
}

// ✅ CORRECT - tenantId derived from JWT
POST /api/employees
{
  "name": "John Doe"
}
// Server extracts tenantId from req.context.tenantId
```

### 2. tenantId is ALWAYS Derived from JWT

```typescript
// JWT Payload Structure
interface JWTPayload {
    userId: string
    tenantId?: string // Present for tenant users, absent for Super Admin
    role: UserRole
    permissions: string[]
    iat: number
    exp: number
}
```

### 3. Repository Pattern Enforces Scoping

```typescript
// ❌ FORBIDDEN - Direct model access
const employees = await EmployeeModel.find({ departmentId: deptId })

// ✅ CORRECT - Repository automatically scopes
const employees = await employeeRepo.findByDepartment(deptId)
// Internally: EmployeeModel.find({ tenantId: context.tenantId, departmentId: deptId })
```

### 4. Super Admin is NOT a Tenant

```typescript
// Super Admin endpoints do NOT use tenantId scoping
// They can query across all tenants or specific tenants

// Super Admin listing all tenants
GET /api/superadmin/tenants

// Super Admin viewing specific tenant's data
GET /api/superadmin/tenants/:tenantId/employees
```

### 5. Cross-Tenant Access is FORBIDDEN

```typescript
// Tenant A user trying to access Tenant B data
// MUST return 404 (not 403 - don't leak existence)

const employee = await employeeRepo.findById(id)
// If employee.tenantId !== context.tenantId → null
```

---

## Request Context

Every request has a context object attached by middleware:

```typescript
interface RequestContext {
    userId: string
    tenantId?: string // undefined for Super Admin
    role: UserRole
    permissions: string[]
}

// Middleware attaches this to every request
app.use((req, res, next) => {
    const token = extractToken(req)
    const payload = verifyJWT(token)

    req.context = {
        userId: payload.userId,
        tenantId: payload.tenantId,
        role: payload.role,
        permissions: payload.permissions,
    }

    next()
})
```

---

## Database Schema Rules

### Tenant-Scoped Collections

Every tenant-owned document MUST include `tenantId`:

```typescript
// ✅ Tenant-scoped documents
interface Employee {
    _id: ObjectId
    tenantId: ObjectId // REQUIRED
    name: string
    email: string
    // ...
}

interface Department {
    _id: ObjectId
    tenantId: ObjectId // REQUIRED
    name: string
    // ...
}
```

### Non-Tenant Collections

Super Admin-owned collections do NOT have tenantId:

```typescript
// ✅ Super Admin collections
interface Tenant {
    _id: ObjectId
    // NO tenantId - this IS the tenant
    name: string
    subdomain: string
    status: TenantStatus
}
```

---

## Base Repository Pattern

```typescript
// packages/database/repositories/base.repository.ts
export abstract class BaseRepository<T> {
    constructor(
        protected model: Model<T>,
        protected context: RequestContext
    ) {}

    protected getTenantQuery(): FilterQuery<T> {
        if (!this.context.tenantId) {
            throw new TenantContextRequiredError()
        }
        return { tenantId: this.context.tenantId } as FilterQuery<T>
    }

    async findAll(filter?: FilterQuery<T>): Promise<T[]> {
        return this.model.find({
            ...this.getTenantQuery(),
            ...filter,
        })
    }

    async findById(id: string): Promise<T | null> {
        return this.model.findOne({
            ...this.getTenantQuery(),
            _id: id,
        })
    }

    async create(data: Partial<T>): Promise<T> {
        return this.model.create({
            ...data,
            tenantId: this.context.tenantId,
        })
    }

    async update(id: string, data: Partial<T>): Promise<T | null> {
        return this.model.findOneAndUpdate({ ...this.getTenantQuery(), _id: id }, data, {
            new: true,
        })
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.model.deleteOne({
            ...this.getTenantQuery(),
            _id: id,
        })
        return result.deletedCount > 0
    }
}
```

---

## Super Admin Repository

Super Admin repositories do NOT use tenant scoping:

```typescript
// packages/database/repositories/tenant.repository.ts
export class TenantRepository {
    constructor(protected model: Model<Tenant>) {}

    // No tenant scoping - Super Admin can see all
    async findAll(): Promise<Tenant[]> {
        return this.model.find()
    }

    async findById(id: string): Promise<Tenant | null> {
        return this.model.findById(id)
    }
}
```

---

## Guard Chain

Every request flows through guards in this order:

```
Request
  → AuthGuard (validates JWT, attaches context)
  → TenantGuard (checks tenant status, e.g., active/suspended)
  → RoleGuard (checks role-based access)
  → Controller
  → Service
  → Repository (enforces tenant scoping)
```

---

## Testing Multi-Tenancy

### Isolation Tests (REQUIRED)

```typescript
describe('Tenant Isolation', () => {
    it('Tenant A cannot access Tenant B data', async () => {
        // Create employee in Tenant A
        const employeeA = await createEmployee({ tenantId: tenantA.id })

        // Try to access from Tenant B context
        const repo = new EmployeeRepository(model, { tenantId: tenantB.id })
        const result = await repo.findById(employeeA.id)

        expect(result).toBeNull()
    })

    it('Query results only include current tenant data', async () => {
        await createEmployee({ tenantId: tenantA.id })
        await createEmployee({ tenantId: tenantB.id })

        const repo = new EmployeeRepository(model, { tenantId: tenantA.id })
        const results = await repo.findAll()

        expect(results).toHaveLength(1)
        expect(results[0].tenantId).toEqual(tenantA.id)
    })
})
```

---

## AI Agent Instructions

1. **NEVER** include `tenantId` in request body schemas
2. **ALWAYS** use `BaseRepository` for tenant-scoped data access
3. **NEVER** access models directly — always go through repositories
4. **ALWAYS** ensure tenant context is available before database operations
5. **NEVER** bypass the guard chain
6. When generating queries, **ALWAYS** include tenant scoping
7. **NEVER** return 403 for cross-tenant access — return 404 to prevent data leakage
