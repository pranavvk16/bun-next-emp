# Testing Rules for AI Code Generation

## Purpose

This document defines strict testing rules for AI agents. Testing is **mandatory, not optional**. The core principle: **Tests are written BEFORE implementation**.

---

## Testing Philosophy

### Test-First Development

```
1. Write test that defines expected behavior
2. Run test → it FAILS (red)
3. Implement feature code
4. Run test → it PASSES (green)
5. Refactor if needed
6. Commit
```

### Testing Pyramid

```
        ┌─────────┐
        │   E2E   │  ← Few, slow, high confidence
        ├─────────┤
        │ Integr. │  ← Medium, API-level tests
        ├─────────┤
        │  Unit   │  ← Many, fast, isolated
        └─────────┘
```

---

## Test Categories

| Category          | Scope               | Tools                            | Location                        |
| ----------------- | ------------------- | -------------------------------- | ------------------------------- |
| Unit Tests        | Functions, Services | Bun Test                         | `__tests__/` in each module     |
| Isolation Tests   | Repositories        | Bun Test + MongoDB Memory Server | `packages/database/__tests__/`  |
| Contract Tests    | Schema validation   | Zod + Bun Test                   | `packages/contracts/__tests__/` |
| Integration Tests | API endpoints       | Bun Test + Supertest             | `apps/api/__tests__/`           |
| E2E Tests         | User flows          | Playwright                       | `e2e/`                          |

---

## File Structure

```
apps/api/
├── src/
│   ├── modules/
│   │   └── employee/
│   │       ├── employee.controller.ts
│   │       ├── employee.service.ts
│   │       └── __tests__/
│   │           ├── employee.controller.test.ts
│   │           └── employee.service.test.ts
│   └── __tests__/
│       └── integration/
│           └── employee.integration.test.ts
│
packages/database/
├── repositories/
│   ├── employee.repository.ts
│   └── __tests__/
│       └── employee.repository.test.ts
│
e2e/
├── auth.spec.ts
├── employee.spec.ts
└── attendance.spec.ts
```

---

## Unit Test Rules

### 1. Test One Thing

```typescript
// ❌ BAD - Multiple assertions testing different things
test('employee service', async () => {
    const result = await service.create(data)
    expect(result.id).toBeDefined()
    expect(result.name).toBe(data.name)

    const found = await service.findById(result.id)
    expect(found).toEqual(result)

    await service.delete(result.id)
    const deleted = await service.findById(result.id)
    expect(deleted).toBeNull()
})

// ✅ GOOD - One test per behavior
describe('EmployeeService', () => {
    describe('create', () => {
        test('creates employee with valid data', async () => {
            const result = await service.create(validData)
            expect(result.id).toBeDefined()
            expect(result.name).toBe(validData.name)
        })

        test('throws error for duplicate email', async () => {
            await service.create(validData)
            await expect(service.create(validData)).rejects.toThrow(ConflictError)
        })
    })
})
```

### 2. Use Descriptive Names

```typescript
// ❌ BAD
test('test1', () => { ... });
test('it works', () => { ... });

// ✅ GOOD
test('returns null when employee not found', () => { ... });
test('throws ValidationError for invalid email format', () => { ... });
```

### 3. Arrange-Act-Assert Pattern

```typescript
test('calculates LOP correctly for 3 absent days', async () => {
    // Arrange
    const salary = 30000
    const absentDays = 3
    const workingDays = 26

    // Act
    const lop = calculateLOP(salary, absentDays, workingDays)

    // Assert
    expect(lop).toBe(3461.54) // (30000/26) * 3
})
```

---

## Isolation Test Rules (Repositories)

### 1. Use In-Memory Database

```typescript
// apps/api/src/modules/employee/__tests__/employee.repository.test.ts
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { EmployeeRepository } from '../employee.repository'
import { EmployeeModel } from '@employee-nest/database'

describe('EmployeeRepository', () => {
    let mongoServer: MongoMemoryServer
    let repo: EmployeeRepository
    const tenantId = new mongoose.Types.ObjectId().toString()

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create()
        await mongoose.connect(mongoServer.getUri())
    })

    afterAll(async () => {
        await mongoose.disconnect()
        await mongoServer.stop()
    })

    beforeEach(async () => {
        await EmployeeModel.deleteMany({})
        repo = new EmployeeRepository(EmployeeModel, { tenantId })
    })

    test('findAll returns only current tenant employees', async () => {
        // Create employees in different tenants
        const otherTenantId = new mongoose.Types.ObjectId().toString()

        await EmployeeModel.create({ tenantId, name: 'John' })
        await EmployeeModel.create({ tenantId: otherTenantId, name: 'Jane' })

        const result = await repo.findAll()

        expect(result).toHaveLength(1)
        expect(result[0].name).toBe('John')
    })
})
```

### 2. Test Tenant Isolation

```typescript
describe('Tenant Isolation', () => {
    test('cannot access other tenant data by ID', async () => {
        const otherTenantId = new mongoose.Types.ObjectId().toString()
        const employee = await EmployeeModel.create({
            tenantId: otherTenantId,
            name: 'Jane',
        })

        const result = await repo.findById(employee._id.toString())

        expect(result).toBeNull() // Not found in current tenant
    })

    test('cannot update other tenant data', async () => {
        const otherTenantId = new mongoose.Types.ObjectId().toString()
        const employee = await EmployeeModel.create({
            tenantId: otherTenantId,
            name: 'Jane',
        })

        const result = await repo.update(employee._id.toString(), { name: 'Hacked' })

        expect(result).toBeNull()

        // Verify original unchanged
        const original = await EmployeeModel.findById(employee._id)
        expect(original?.name).toBe('Jane')
    })
})
```

---

## Contract Test Rules

### 1. Validate Schema Structure

```typescript
// packages/contracts/__tests__/employee.schema.test.ts
import { EmployeeSchema, CreateEmployeeRequestSchema } from '../employee'

describe('EmployeeSchema', () => {
    test('accepts valid employee data', () => {
        const validEmployee = {
            id: '123',
            tenantId: '456',
            name: 'John Doe',
            email: 'john@example.com',
            status: 'ACTIVE',
        }

        const result = EmployeeSchema.safeParse(validEmployee)
        expect(result.success).toBe(true)
    })

    test('rejects invalid email', () => {
        const invalidEmployee = {
            id: '123',
            name: 'John Doe',
            email: 'not-an-email',
        }

        const result = EmployeeSchema.safeParse(invalidEmployee)
        expect(result.success).toBe(false)
        expect(result.error?.issues[0].path).toContain('email')
    })
})
```

### 2. Ensure Request/Response Compatibility

```typescript
describe('API Contract Compatibility', () => {
    test('CreateEmployeeRequest is subset of Employee', () => {
        const createRequest = {
            name: 'John Doe',
            email: 'john@example.com',
            departmentId: '789',
        }

        // This should not throw - request fields should be valid employee fields
        const parsed = CreateEmployeeRequestSchema.parse(createRequest)
        expect(parsed).toBeDefined()
    })
})
```

---

## Integration Test Rules

### 1. Test Full Request Cycle

```typescript
// apps/api/__tests__/integration/employee.integration.test.ts
import request from 'supertest'
import { app } from '../../src/app'
import { createTestUser, getAuthToken } from '../helpers'

describe('Employee API', () => {
    let authToken: string

    beforeAll(async () => {
        const user = await createTestUser({ role: 'HR' })
        authToken = await getAuthToken(user)
    })

    describe('POST /api/employees', () => {
        test('creates employee with valid data', async () => {
            const response = await request(app)
                .post('/api/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'John Doe',
                    email: 'john@example.com',
                    departmentId: '123',
                })

            expect(response.status).toBe(201)
            expect(response.body.success).toBe(true)
            expect(response.body.data.name).toBe('John Doe')
        })

        test('returns 400 for invalid data', async () => {
            const response = await request(app)
                .post('/api/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: '',
                    email: 'invalid',
                })

            expect(response.status).toBe(400)
            expect(response.body.success).toBe(false)
        })

        test('returns 401 without auth token', async () => {
            const response = await request(app)
                .post('/api/employees')
                .send({ name: 'John', email: 'john@example.com' })

            expect(response.status).toBe(401)
        })
    })
})
```

---

## E2E Test Rules

### 1. Test User Flows

```typescript
// e2e/employee.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Employee Management', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/auth/login')
        await page.fill('[name="email"]', 'hr@example.com')
        await page.fill('[name="password"]', 'password123')
        await page.click('button[type="submit"]')
        await expect(page).toHaveURL('/portal/dashboard')
    })

    test('can create new employee', async ({ page }) => {
        await page.click('text=Employees')
        await page.click('text=Add Employee')

        await page.fill('[name="name"]', 'New Employee')
        await page.fill('[name="email"]', 'new@example.com')
        await page.selectOption('[name="department"]', 'Engineering')

        await page.click('button[type="submit"]')

        await expect(page.locator('.toast-success')).toContainText('Employee created')
        await expect(page.locator('.employee-list')).toContainText('New Employee')
    })
})
```

---

## AI Agent Testing Instructions

### HARD RULES

1. **NEVER** skip writing tests
2. **ALWAYS** write test BEFORE implementation
3. **NEVER** mock what you can isolate
4. **ALWAYS** test tenant isolation for repository code
5. **ALWAYS** test error cases, not just happy path
6. Failing isolation test = **HARD STOP** (do not proceed)

### When Creating a New Feature

1. Create contract schema + tests
2. Create repository + isolation tests
3. Create service + unit tests
4. Create controller + unit tests
5. Create integration tests
6. Create E2E tests for critical flows

### Test Coverage Requirements

| Type         | Minimum Coverage           |
| ------------ | -------------------------- |
| Contracts    | 100%                       |
| Repositories | 100% (including isolation) |
| Services     | 80%                        |
| Controllers  | 70%                        |
| E2E          | Critical flows only        |
