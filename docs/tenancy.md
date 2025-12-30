# Employee Nest - Multi-Tenancy Architecture

## Overview

Employee Nest uses a **shared database, shared collections** multi-tenancy model with logical isolation via `tenantId`. This document details the multi-tenancy implementation, isolation guarantees, and patterns.

---

## Tenancy Model

### Shared Database, Shared Collections

```
┌─────────────────────────────────────────────────────────────────┐
│                        MongoDB Database                          │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    employees collection                      ││
│  │  ┌─────────────────────────────────────────────────────────┐││
│  │  │ { tenantId: "A", name: "John", email: "john@a.com" }   │││
│  │  │ { tenantId: "B", name: "Jane", email: "jane@b.com" }   │││
│  │  │ { tenantId: "A", name: "Bob", email: "bob@a.com" }     │││
│  │  │ { tenantId: "C", name: "Alice", email: "alice@c.com" } │││
│  │  └─────────────────────────────────────────────────────────┘││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Why this model?**

- Simpler operations (one database, one connection)
- Lower infrastructure costs
- Easier schema migrations
- Sufficient for most SaaS applications

**Trade-offs:**

- Requires discipline to always include `tenantId` in queries
- Performance at scale requires proper indexing
- Data isolation is logical, not physical

---

## Tenant Lifecycle

### Tenant States

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   PENDING   │────▶│   ACTIVE    │────▶│  SUSPENDED  │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                           │                    │
                           ▼                    ▼
                    ┌─────────────┐      ┌─────────────┐
                    │  CANCELLED  │      │   DELETED   │
                    └─────────────┘      └─────────────┘
```

| State       | Description                    | User Access |
| ----------- | ------------------------------ | ----------- |
| `PENDING`   | Tenant created, awaiting setup | No          |
| `ACTIVE`    | Fully operational              | Yes         |
| `SUSPENDED` | Payment failed or admin action | Read-only   |
| `CANCELLED` | Tenant cancelled, grace period | No          |
| `DELETED`   | Data deleted (soft or hard)    | No          |

### Tenant Schema

```typescript
interface Tenant {
    _id: ObjectId

    // Identity
    name: string
    subdomain: string

    // Status
    status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'DELETED'

    // Settings
    settings: {
        timezone: string
        dateFormat: string
        currency: string
        workWeekStart: 'SUNDAY' | 'MONDAY'
        // ... other settings
    }

    // Subscription
    subscription: {
        plan: 'FREE' | 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE'
        validUntil: Date
        maxEmployees: number
        features: string[]
    }

    // Metadata
    createdAt: Date
    updatedAt: Date
}
```

---

## Tenant Context

### JWT Payload

Every authenticated request includes a JWT with tenant information:

```typescript
interface JWTPayload {
    userId: string
    tenantId?: string // Present for tenant users, absent for Super Admin
    role: UserRole
    permissions: string[]
    iat: number
    exp: number
}
```

### Request Context

Middleware extracts JWT and attaches context to every request:

```typescript
interface RequestContext {
    userId: string
    tenantId?: string
    role: UserRole
    permissions: string[]
}

// Usage in controller/service
const employees = await employeeService.findAll(req.context)
```

---

## Isolation Guarantees

### Rule 1: tenantId is Implicit

```typescript
// ❌ NEVER - Client sends tenantId
POST /api/employees
{ "name": "John", "tenantId": "xyz" }

// ✅ ALWAYS - tenantId from JWT context
POST /api/employees
{ "name": "John" }
// Server: tenantId = req.context.tenantId
```

### Rule 2: Repository Enforces Scoping

```typescript
// BaseRepository automatically scopes all queries
class BaseRepository<T> {
    protected getQuery(): FilterQuery<T> {
        return { tenantId: this.context.tenantId }
    }

    async findAll(): Promise<T[]> {
        return this.model.find(this.getQuery())
    }

    async findById(id: string): Promise<T | null> {
        return this.model.findOne({
            ...this.getQuery(),
            _id: id,
        })
    }
}

// Usage
const repo = new EmployeeRepository(EmployeeModel, req.context)
const employees = await repo.findAll()
// Query: { tenantId: "<user's tenant>", ... }
```

### Rule 3: No Cross-Tenant Access

```typescript
// Tenant A user tries to access Tenant B's employee
const repo = new EmployeeRepository(model, { tenantId: 'tenant-A' })

// This employee belongs to Tenant B
const employee = await repo.findById('employee-from-tenant-B')

// Result: null (not found in Tenant A's scope)
// NOT 403 (don't leak existence)
```

### Rule 4: Create Always Includes tenantId

```typescript
async create(data: Partial<T>): Promise<T> {
  return this.model.create({
    ...data,
    tenantId: this.context.tenantId, // Always injected
  });
}
```

---

## Super Admin

Super Admin is NOT a tenant. It has elevated privileges to manage all tenants.

### Characteristics

| Aspect              | Tenant User | Super Admin    |
| ------------------- | ----------- | -------------- |
| `tenantId` in JWT   | Yes         | No (undefined) |
| Can see all tenants | No          | Yes            |
| Data is scoped      | Yes         | No             |
| Can create tenants  | No          | Yes            |

### Super Admin Routes

```typescript
// apps/api/src/modules/superadmin/superadmin.routes.ts
router.get('/tenants', superAdminGuard, superadminController.listTenants)
router.post('/tenants', superAdminGuard, superadminController.createTenant)
router.get('/tenants/:id', superAdminGuard, superadminController.getTenant)
router.put('/tenants/:id', superAdminGuard, superadminController.updateTenant)
```

### Super Admin Guard

```typescript
const superAdminGuard = (req: Request, res: Response, next: NextFunction) => {
    if (req.context.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ error: 'Super Admin access required' })
    }

    // Super Admin should NOT have tenantId
    if (req.context.tenantId) {
        return res.status(403).json({ error: 'Invalid token for Super Admin' })
    }

    next()
}
```

---

## Database Indexing

### Compound Indexes

Every tenant-scoped collection must have compound indexes starting with `tenantId`:

```typescript
// packages/database/models/employee.model.ts
const employeeSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, required: true, index: true },
    email: { type: String, required: true },
    name: { type: String, required: true },
    // ...
})

// Compound indexes
employeeSchema.index({ tenantId: 1, email: 1 }, { unique: true })
employeeSchema.index({ tenantId: 1, departmentId: 1 })
employeeSchema.index({ tenantId: 1, status: 1 })
```

### Why Compound Indexes?

```javascript
// Without compound index (BAD)
db.employees.find({ tenantId: 'A', email: 'john@example.com' })
// Scans all documents with matching email, then filters by tenant

// With compound index { tenantId: 1, email: 1 } (GOOD)
db.employees.find({ tenantId: 'A', email: 'john@example.com' })
// Uses index for both fields, very fast
```

---

## Tenant Hydration

When a tenant user logs in, the frontend fetches tenant settings to configure the UI.

### Hydration Endpoint

```typescript
// GET /api/tenant/hydration
// Returns current tenant's settings for frontend configuration

{
  "success": true,
  "data": {
    "tenant": {
      "id": "...",
      "name": "Acme Corp",
      "subdomain": "acme"
    },
    "settings": {
      "timezone": "Asia/Kolkata",
      "dateFormat": "DD/MM/YYYY",
      "currency": "INR",
      "workWeekStart": "MONDAY"
    },
    "features": [
      "attendance",
      "payroll",
      "leave"
    ],
    "limits": {
      "maxEmployees": 100,
      "currentEmployees": 45
    }
  }
}
```

### Frontend Hydration Store

```typescript
// apps/web/src/stores/tenant.store.ts
interface TenantState {
    tenant: Tenant | null
    settings: TenantSettings | null
    features: string[]
    isHydrated: boolean

    hydrate: () => Promise<void>
    clear: () => void
}

export const useTenantStore = create<TenantState>((set) => ({
    tenant: null,
    settings: null,
    features: [],
    isHydrated: false,

    hydrate: async () => {
        const response = await apiClient.get('/tenant/hydration')
        set({
            tenant: response.data.tenant,
            settings: response.data.settings,
            features: response.data.features,
            isHydrated: true,
        })
    },

    clear: () =>
        set({
            tenant: null,
            settings: null,
            features: [],
            isHydrated: false,
        }),
}))
```

---

## Testing Multi-Tenancy

### Isolation Tests (REQUIRED)

```typescript
describe('Tenant Isolation', () => {
    const tenantA = new mongoose.Types.ObjectId()
    const tenantB = new mongoose.Types.ObjectId()

    beforeEach(async () => {
        await EmployeeModel.deleteMany({})
        await EmployeeModel.create({ tenantId: tenantA, name: 'John' })
        await EmployeeModel.create({ tenantId: tenantB, name: 'Jane' })
    })

    it('returns only current tenant data', async () => {
        const repo = new EmployeeRepository(EmployeeModel, { tenantId: tenantA })
        const results = await repo.findAll()

        expect(results).toHaveLength(1)
        expect(results[0].name).toBe('John')
    })

    it('cannot access other tenant by ID', async () => {
        const janeDoc = await EmployeeModel.findOne({ name: 'Jane' })

        const repo = new EmployeeRepository(EmployeeModel, { tenantId: tenantA })
        const result = await repo.findById(janeDoc._id.toString())

        expect(result).toBeNull()
    })

    it('cannot update other tenant data', async () => {
        const janeDoc = await EmployeeModel.findOne({ name: 'Jane' })

        const repo = new EmployeeRepository(EmployeeModel, { tenantId: tenantA })
        await repo.update(janeDoc._id.toString(), { name: 'Hacked' })

        // Verify Jane is unchanged
        const jane = await EmployeeModel.findById(janeDoc._id)
        expect(jane.name).toBe('Jane')
    })

    it('cannot delete other tenant data', async () => {
        const janeDoc = await EmployeeModel.findOne({ name: 'Jane' })

        const repo = new EmployeeRepository(EmployeeModel, { tenantId: tenantA })
        await repo.delete(janeDoc._id.toString())

        // Verify Jane still exists
        const jane = await EmployeeModel.findById(janeDoc._id)
        expect(jane).not.toBeNull()
    })
})
```

---

## Common Patterns

### Pattern 1: Tenant-Scoped API Route

```typescript
// Protected route - requires auth + tenant context
router.get(
    '/employees',
    authGuard,
    tenantGuard,
    roleGuard(['HR', 'MANAGER']),
    employeeController.findAll
)
```

### Pattern 2: Tenant Data Seeding

```typescript
// When creating a new tenant, seed default data
async function seedTenantDefaults(tenantId: string) {
    // Create default departments
    await DepartmentModel.create([
        { tenantId, name: 'Human Resources' },
        { tenantId, name: 'Engineering' },
        { tenantId, name: 'Finance' },
    ])

    // Create default designations
    await DesignationModel.create([
        { tenantId, name: 'Manager', level: 3 },
        { tenantId, name: 'Senior', level: 2 },
        { tenantId, name: 'Junior', level: 1 },
    ])

    // Create default attendance policy
    await AttendancePolicyModel.create({
        tenantId,
        name: 'Default Policy',
        workHoursPerDay: 8,
        gracePeriodMinutes: 15,
        isDefault: true,
    })
}
```

### Pattern 3: Cross-Tenant Reporting (Super Admin Only)

```typescript
// Super Admin can aggregate across tenants
async function getSystemStats() {
    return {
        totalTenants: await TenantModel.countDocuments({ status: 'ACTIVE' }),
        totalEmployees: await EmployeeModel.countDocuments(),
        employeesPerTenant: await EmployeeModel.aggregate([
            { $group: { _id: '$tenantId', count: { $sum: 1 } } },
            { $lookup: { from: 'tenants', localField: '_id', foreignField: '_id', as: 'tenant' } },
            { $unwind: '$tenant' },
            { $project: { tenantName: '$tenant.name', employeeCount: '$count' } },
        ]),
    }
}
```

---

## Security Considerations

### 1. Never Trust Client Input for Tenant

```typescript
// ❌ VULNERABLE
const tenantId = req.body.tenantId || req.query.tenantId

// ✅ SECURE
const tenantId = req.context.tenantId // From verified JWT
```

### 2. Use 404 Instead of 403

```typescript
// ❌ LEAKS INFORMATION
if (employee.tenantId !== context.tenantId) {
    throw new ForbiddenError('Access denied') // Reveals that resource exists
}

// ✅ SECURE
const employee = await repo.findById(id) // Returns null if not in tenant
if (!employee) {
    throw new NotFoundError('Employee', id) // Same as if it didn't exist
}
```

### 3. Validate Tenant Status on Every Request

```typescript
// TenantGuard checks tenant is still active
const tenant = await TenantModel.findById(context.tenantId)

if (!tenant || tenant.status !== 'ACTIVE') {
    throw new ForbiddenError('Tenant access suspended')
}
```

---

## Migration Considerations

### Adding tenantId to Existing Data

If you have existing data without `tenantId`:

```javascript
// Migration script
db.employees.updateMany(
    { tenantId: { $exists: false } },
    { $set: { tenantId: ObjectId('default-tenant-id') } }
)
```

### Moving to Database-per-Tenant

If scaling requires physical isolation:

1. Add `databaseName` field to Tenant model
2. Create connection pool per tenant
3. Route requests to correct database based on tenant
4. Migrate data tenant by tenant
