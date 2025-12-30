# Employee Nest - Enterprise HRMS Monorepo Implementation Plan

## Executive Summary

Transform the existing workspace into an **enterprise-grade, AI-resistant, multi-tenant HRMS monorepo** following strict architectural principles. This plan establishes a foundation that prevents AI hallucination, enforces contracts, and scales to enterprise requirements.

> **Core Philosophy**: Contracts own truth. AI generates code within constraints. Multi-tenancy is implicit, never explicit.

---

## 1. Core Principles (Non-Negotiable)

### 1.1 Absolute Separation of Concerns

| Layer     | Responsibility                | Never Does                            |
| --------- | ----------------------------- | ------------------------------------- |
| Frontend  | UI/UX, State Management       | Define business rules                 |
| Backend   | Business Logic, Orchestration | Trust client input for tenant context |
| Contracts | Type definitions, Schemas     | Contain logic or framework imports    |
| Database  | Data persistence, Migrations  | Business logic                        |

### 1.2 AI-First, Not AI-Dependent

```
✅ AI CAN: Generate code, implement features, write tests
❌ AI CANNOT: Invent structure, define contracts, cross module boundaries
```

### 1.3 Multi-Tenancy as First-Class Constraint

- `tenantId` is **implicit** (from request context), never passed in payloads
- Every read/write is **tenant-scoped** at repository level
- Super Admin is **not** a tenant — separate permission model

---

## 2. Technology Stack

| Layer               | Technology            | Version                  |
| ------------------- | --------------------- | ------------------------ |
| Monorepo            | Turborepo             | Latest                   |
| **Frontend**        | **React + Vite**      | **React 19, Vite 6**     |
| **Routing**         | **React Router**      | **7.x**                  |
| **Backend**         | **Bun + Express**     | **Bun 1.x, Express 4.x** |
| **Runtime**         | **Bun**               | **1.x (Latest)**         |
| Database            | MongoDB               | 7.x                      |
| ODM                 | Mongoose              | 8.x                      |
| Validation          | Zod                   | 3.x                      |
| State               | Zustand               | 5.x                      |
| HTTP Client         | Axios / Fetch         | Latest                   |
| Testing             | Bun Test + Playwright | Latest                   |
| **Package Manager** | **Bun**               | **1.x**                  |

---

## 3. Canonical Monorepo Structure

```
employee-nest/
│
├── apps/
│   ├── web/                          # React 19 + Vite SPA (NOT Next.js)
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── pages/                # Route-based pages
│   │   │   │   ├── admin/            # Super Admin portal
│   │   │   │   │   ├── Dashboard.tsx
│   │   │   │   │   ├── Tenants.tsx
│   │   │   │   │   └── TenantDetail.tsx
│   │   │   │   │
│   │   │   │   ├── portal/           # Tenant portal
│   │   │   │   │   ├── Dashboard.tsx
│   │   │   │   │   ├── Attendance.tsx
│   │   │   │   │   ├── Employees.tsx
│   │   │   │   │   ├── Payroll.tsx
│   │   │   │   │   └── Settings.tsx
│   │   │   │   │
│   │   │   │   └── auth/
│   │   │   │       ├── Login.tsx
│   │   │   │       └── Register.tsx
│   │   │   │
│   │   │   ├── features/             # Feature modules
│   │   │   │   ├── auth/
│   │   │   │   │   ├── components/
│   │   │   │   │   ├── hooks/
│   │   │   │   │   └── index.ts
│   │   │   │   ├── tenant/
│   │   │   │   ├── organization/
│   │   │   │   ├── attendance/
│   │   │   │   ├── payroll/
│   │   │   │   └── employee/
│   │   │   │
│   │   │   ├── services/             # API & external services
│   │   │   │   ├── api.client.ts     # Axios/Fetch wrapper
│   │   │   │   └── hydration.ts      # Tenant hydration
│   │   │   │
│   │   │   ├── stores/               # Zustand stores
│   │   │   │   ├── auth.store.ts
│   │   │   │   └── tenant.store.ts
│   │   │   │
│   │   │   ├── components/           # Shared UI components
│   │   │   │   ├── ui/               # Primitives (Button, Input, etc.)
│   │   │   │   ├── layouts/          # Page layouts
│   │   │   │   └── common/           # Shared components
│   │   │   │
│   │   │   ├── hooks/                # Shared hooks
│   │   │   ├── utils/                # Utilities
│   │   │   ├── styles/               # Global styles
│   │   │   │   └── index.css
│   │   │   │
│   │   │   ├── routes.tsx            # React Router config
│   │   │   ├── App.tsx               # Root component
│   │   │   └── main.tsx              # Entry point
│   │   │
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── api/                          # Bun + Express Backend
│       ├── src/
│       │   ├── core/                 # Core infrastructure
│       │   │   ├── request-context.ts
│       │   │   ├── auth.guard.ts
│       │   │   ├── tenant.guard.ts
│       │   │   ├── role.guard.ts
│       │   │   └── error-handler.ts
│       │   │
│       │   ├── modules/              # Feature modules
│       │   │   ├── superadmin/
│       │   │   │   ├── superadmin.controller.ts
│       │   │   │   ├── superadmin.service.ts
│       │   │   │   └── superadmin.routes.ts
│       │   │   ├── auth/
│       │   │   ├── tenant/
│       │   │   ├── organization/
│       │   │   ├── attendance/
│       │   │   ├── payroll/
│       │   │   └── employee/
│       │   │
│       │   ├── routes.ts             # Route registration
│       │   ├── app.ts                # Express app setup
│       │   └── server.ts             # Server entry point
│       │
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   ├── contracts/                    # 🔥 SINGLE SOURCE OF TRUTH
│   │   ├── superadmin/
│   │   │   ├── tenant.create.schema.ts
│   │   │   └── tenant.response.ts
│   │   ├── auth/
│   │   │   ├── login.schema.ts
│   │   │   ├── register.schema.ts
│   │   │   └── jwt.payload.ts
│   │   ├── tenant/
│   │   │   ├── tenant.schema.ts
│   │   │   └── tenant.hydration.schema.ts
│   │   ├── organization/
│   │   │   ├── department.schema.ts
│   │   │   ├── designation.schema.ts
│   │   │   └── location.schema.ts
│   │   ├── attendance/
│   │   │   ├── attendance.fact.schema.ts
│   │   │   ├── attendance.status.schema.ts
│   │   │   └── attendance.policy.schema.ts
│   │   ├── payroll/
│   │   │   ├── salary-structure.schema.ts
│   │   │   ├── payroll-run.schema.ts
│   │   │   └── payroll-result.schema.ts
│   │   ├── employee/
│   │   │   ├── employee.schema.ts
│   │   │   ├── onboarding.schema.ts
│   │   │   └── lifecycle.schema.ts
│   │   ├── shared/
│   │   │   ├── pagination.schema.ts
│   │   │   ├── api-response.schema.ts
│   │   │   └── error.schema.ts
│   │   └── index.ts
│   │
│   ├── database/                     # MongoDB models & repos
│   │   ├── connection.ts
│   │   ├── models/
│   │   │   ├── tenant.model.ts
│   │   │   ├── user.model.ts
│   │   │   ├── employee.model.ts
│   │   │   ├── department.model.ts
│   │   │   ├── designation.model.ts
│   │   │   ├── attendance-fact.model.ts
│   │   │   ├── attendance-status.model.ts
│   │   │   ├── leave-request.model.ts
│   │   │   ├── salary-structure.model.ts
│   │   │   └── payroll-run.model.ts
│   │   ├── repositories/
│   │   │   ├── base.repository.ts    # Tenant-scoped base
│   │   │   ├── tenant.repository.ts
│   │   │   ├── user.repository.ts
│   │   │   └── ...
│   │   └── index.ts
│   │
│   ├── config/                       # Environment & constants
│   │   ├── env.schema.ts
│   │   ├── constants.ts
│   │   └── index.ts
│   │
│   ├── validation/                   # Shared validators
│   │   ├── indian-pan.ts
│   │   ├── indian-phone.ts
│   │   └── index.ts
│   │
│   └── tsconfig/                     # Shared TS configs
│       ├── base.json
│       ├── react.json
│       └── bun.json
│
├── tooling/
│   ├── ai/                           # AI rules & constraints
│   │   ├── backend.rules.md
│   │   ├── frontend.rules.md
│   │   ├── contracts.rules.md
│   │   ├── tenancy.rules.md
│   │   └── testing.rules.md
│   │
│   ├── scripts/                      # Build/deploy scripts
│   └── testing/                      # Test utilities
│
├── docs/
│   ├── architecture.md
│   ├── tenancy.md
│   ├── attendance-engine.md
│   └── payroll-engine.md
│
├── package.json                      # Workspace root (bun workspaces)
├── turbo.json                        # Turborepo config
└── .gitignore
```

---

## 4. Packages Layer (Detailed)

### 4.1 `packages/contracts` - Single Source of Truth

**STRICT RULES:**

- TypeScript only
- Zod schemas mandatory
- No framework imports (no Express, no React, no MongoDB)
- No business logic
- Versioned exports

**Example Contract:**

```typescript
// packages/contracts/auth/login.schema.ts
import { z } from 'zod'

export const LoginRequestSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
})

export const LoginResponseSchema = z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
    user: z.object({
        id: z.string(),
        email: z.string().email(),
        role: z.enum(['SUPER_ADMIN', 'TENANT_ADMIN', 'HR', 'MANAGER', 'EMPLOYEE']),
        tenantId: z.string().optional(), // Not present for Super Admin
    }),
})

export type LoginRequest = z.infer<typeof LoginRequestSchema>
export type LoginResponse = z.infer<typeof LoginResponseSchema>
```

**Why this works:**

- AI must conform to schemas
- Backend validates against same schema
- Frontend consumes exact same shape
- Drift = compile error

---

### 4.2 `packages/database` - Multi-Tenant Repository Pattern

```typescript
// packages/database/repositories/base.repository.ts
import { Model, FilterQuery } from 'mongoose'
import { RequestContext } from '@employee-nest/contracts'

export abstract class BaseRepository<T> {
    constructor(
        protected model: Model<T>,
        protected context: RequestContext
    ) {}

    // ALL queries automatically scoped to tenant
    protected getQuery(): FilterQuery<T> {
        if (!this.context.tenantId) {
            throw new Error('Tenant context required')
        }
        return { tenantId: this.context.tenantId } as FilterQuery<T>
    }

    async findAll(): Promise<T[]> {
        return this.model.find(this.getQuery())
    }

    async findById(id: string): Promise<T | null> {
        return this.model.findOne({ ...this.getQuery(), _id: id })
    }

    async create(data: Partial<T>): Promise<T> {
        return this.model.create({
            ...data,
            tenantId: this.context.tenantId,
        })
    }

    async update(id: string, data: Partial<T>): Promise<T | null> {
        return this.model.findOneAndUpdate({ ...this.getQuery(), _id: id }, data, { new: true })
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.model.deleteOne({ ...this.getQuery(), _id: id })
        return result.deletedCount > 0
    }
}
```

---

## 5. Backend API Structure

### 5.1 Guard Enforcement Order

```
Request → AuthGuard → TenantGuard → RoleGuard → Controller → Service → Repository
```

**AI is not allowed to bypass this.**

### 5.2 Request Context

```typescript
// apps/api/src/core/request-context.ts
export interface RequestContext {
    userId: string
    tenantId?: string // Undefined for Super Admin
    role: UserRole
    permissions: string[]
}

// Middleware to parse JWT and hydrate context
export const requestContextMiddleware = async (req, res, next) => {
    const token = extractToken(req)
    const payload = verifyToken(token)

    req.context = {
        userId: payload.userId,
        tenantId: payload.tenantId,
        role: payload.role,
        permissions: payload.permissions,
    }

    next()
}
```

### 5.3 Module Structure

Each module follows this pattern:

```
modules/[feature]/
├── [feature].controller.ts   # HTTP handling only
├── [feature].service.ts      # Business logic
├── [feature].routes.ts       # Route definitions
└── [feature].types.ts        # Module-specific types (re-export from contracts)
```

---

## 6. Frontend Structure (React + Vite)

### 6.1 Routing with React Router

```typescript
// apps/web/src/routes.tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

// Layouts
import { AdminLayout } from './components/layouts/AdminLayout';
import { PortalLayout } from './components/layouts/PortalLayout';
import { AuthLayout } from './components/layouts/AuthLayout';

// Pages
import { Login } from './pages/auth/Login';
import { AdminDashboard } from './pages/admin/Dashboard';
import { Tenants } from './pages/admin/Tenants';
import { PortalDashboard } from './pages/portal/Dashboard';
import { Attendance } from './pages/portal/Attendance';
import { Employees } from './pages/portal/Employees';

// Guards
import { AuthGuard } from './features/auth/guards/AuthGuard';
import { RoleGuard } from './features/auth/guards/RoleGuard';

const router = createBrowserRouter([
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <Login /> },
    ],
  },
  {
    path: '/admin',
    element: (
      <AuthGuard>
        <RoleGuard allowedRoles={['SUPER_ADMIN']}>
          <AdminLayout />
        </RoleGuard>
      </AuthGuard>
    ),
    children: [
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'tenants', element: <Tenants /> },
      { path: 'tenants/:id', element: <TenantDetail /> },
    ],
  },
  {
    path: '/portal',
    element: (
      <AuthGuard>
        <RoleGuard allowedRoles={['TENANT_ADMIN', 'HR', 'MANAGER', 'EMPLOYEE']}>
          <PortalLayout />
        </RoleGuard>
      </AuthGuard>
    ),
    children: [
      { path: 'dashboard', element: <PortalDashboard /> },
      { path: 'attendance', element: <Attendance /> },
      { path: 'employees', element: <Employees /> },
      { path: 'payroll', element: <Payroll /> },
      { path: 'settings', element: <Settings /> },
    ],
  },
]);

export const AppRouter = () => <RouterProvider router={router} />;
```

### 6.2 API Client

```typescript
// apps/web/src/services/api.client.ts
import axios from 'axios'
import { useAuthStore } from '../stores/auth.store'

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
    headers: {
        'Content-Type': 'application/json',
    },
})

// Attach JWT to every request
apiClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Handle 401 errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout()
            window.location.href = '/auth/login'
        }
        return Promise.reject(error)
    }
)

export { apiClient }
```

### 6.3 State Management (Zustand)

```typescript
// apps/web/src/stores/auth.store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LoginResponse } from '@employee-nest/contracts'

interface AuthState {
    accessToken: string | null
    refreshToken: string | null
    user: LoginResponse['user'] | null
    isAuthenticated: boolean

    login: (response: LoginResponse) => void
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            accessToken: null,
            refreshToken: null,
            user: null,
            isAuthenticated: false,

            login: (response) =>
                set({
                    accessToken: response.accessToken,
                    refreshToken: response.refreshToken,
                    user: response.user,
                    isAuthenticated: true,
                }),

            logout: () =>
                set({
                    accessToken: null,
                    refreshToken: null,
                    user: null,
                    isAuthenticated: false,
                }),
        }),
        { name: 'auth-store' }
    )
)
```

### 6.4 ABSOLUTE RULE

```
❌ No local type definitions
✅ All types from @employee-nest/contracts
```

---

## 7. Database Schema

### 7.1 Core Collections

| Collection            | Tenant-Scoped | Description                        |
| --------------------- | ------------- | ---------------------------------- |
| `tenants`             | ❌            | Tenant registry (Super Admin only) |
| `users`               | ✅            | User accounts                      |
| `employees`           | ✅            | Employee profiles                  |
| `departments`         | ✅            | Organizational units               |
| `designations`        | ✅            | Job titles                         |
| `attendance_facts`    | ✅            | Immutable punch records            |
| `attendance_statuses` | ✅            | Derived daily status               |
| `leave_requests`      | ✅            | Leave applications                 |
| `salary_structures`   | ✅            | Compensation templates             |
| `payroll_runs`        | ✅            | Payroll execution history          |

### 7.2 Attendance Model (Enterprise Correct)

```typescript
// AttendanceFact - IMMUTABLE (never updated, only inserted)
interface AttendanceFact {
    _id: ObjectId
    tenantId: ObjectId
    employeeId: ObjectId
    punchType: 'IN' | 'OUT'
    timestamp: Date
    source: 'BIOMETRIC' | 'MOBILE' | 'WEB' | 'MANUAL'
    location?: {
        latitude: number
        longitude: number
    }
    metadata?: Record<string, unknown>
    createdAt: Date
    // NO UPDATES - Facts are immutable
}

// AttendanceStatus - DERIVED (computed from facts)
interface AttendanceStatus {
    _id: ObjectId
    tenantId: ObjectId
    employeeId: ObjectId
    date: Date
    status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE' | 'HOLIDAY' | 'WEEK_OFF'
    firstPunch?: Date
    lastPunch?: Date
    totalHours?: number
    reason?: string
    overriddenBy?: ObjectId
    overrideReason?: string
    createdAt: Date
    updatedAt: Date
}
```

> **Facts are immutable. Status is derived.** This separation ensures audit compliance and enables retroactive corrections without data loss.

---

## 8. AI Rules & Governance

### 8.1 `tooling/ai/contracts.rules.md`

```markdown
# Contract Rules for AI Code Generation

1. All API payloads MUST reference schemas from `@employee-nest/contracts`
2. No inline DTOs or type definitions allowed
3. Zod schema is mandatory for all request/response types
4. Breaking changes MUST be explicitly versioned
5. Never generate types that conflict with existing contracts
```

### 8.2 `tooling/ai/tenancy.rules.md`

```markdown
# Multi-Tenancy Rules for AI Code Generation

1. tenantId is NEVER passed in request bodies
2. tenantId is ALWAYS derived from JWT context
3. All repository methods MUST scope queries by tenantId
4. Super Admin endpoints NEVER use tenantId scoping
5. Cross-tenant data access is FORBIDDEN
```

### 8.3 `tooling/ai/backend.rules.md`

```markdown
# Backend Rules for AI Code Generation

1. All requests flow through: AuthGuard → TenantGuard → Controller
2. Controllers only handle HTTP concerns, delegate to services
3. Services contain business logic, use repositories for data access
4. Repositories extend BaseRepository for automatic tenant scoping
5. Never bypass the repository pattern with direct model access
```

### 8.4 `tooling/ai/frontend.rules.md`

```markdown
# Frontend Rules for AI Code Generation

1. All API types come from `@employee-nest/contracts`
2. Use feature-based directory structure
3. Shared components go in `/components`
4. Feature-specific components go in `/features/[feature]/components`
5. State management uses Zustand stores
6. React Router for all navigation
7. No Next.js — this is a pure React SPA
```

---

## 9. Phased Execution Plan

### Phase 1: Platform Bootstrap (MANDATORY)

**Goal:** Tenant creation + first login

| Task                        | Description                          | Priority |
| --------------------------- | ------------------------------------ | -------- |
| Initialize Turborepo        | Set up monorepo with pnpm workspaces | P0       |
| Create `packages/contracts` | Core schemas for auth, tenant        | P0       |
| Create `packages/database`  | MongoDB models + BaseRepository      | P0       |
| Create `apps/api`           | Express with guards, auth module     | P0       |
| Create `apps/web`           | React + Vite with routing            | P0       |
| Super Admin creates tenant  | Admin portal UI                      | P0       |
| Auto-create tenant user     | First HR/Admin user                  | P0       |
| Login flow                  | JWT authentication                   | P0       |
| Hydration endpoint          | Load tenant settings on app init     | P0       |

**Validation:**

- [ ] Tenant isolation test
- [ ] JWT tenant binding test
- [ ] Login smoke test

---

### Phase 2: Organization Setup

**Goal:** Client portal foundation

| Task                | Description                   | Priority |
| ------------------- | ----------------------------- | -------- |
| Departments CRUD    | Create, update, list, archive | P0       |
| Designations CRUD   | Job titles with hierarchy     | P0       |
| Locations CRUD      | Office locations              | P1       |
| Policy placeholders | Attendance and leave policies | P1       |

**Validation:**

- [ ] Tenant-scoped CRUD tests
- [ ] Duplicate prevention
- [ ] Hydration refresh

---

### Phase 3: Attendance (Visibility MVP)

**Goal:** Trustworthy attendance data

| Task                        | Description                   | Priority |
| --------------------------- | ----------------------------- | -------- |
| Punch in/out                | Capture attendance facts      | P0       |
| AttendanceFact storage      | Immutable event store         | P0       |
| AttendanceStatus generation | Daily status derivation       | P0       |
| Manual HR override          | Admin corrections with reason | P1       |
| Attendance reports          | Daily/monthly views           | P1       |

**Validation:**

- [ ] Fact immutability tests
- [ ] Policy precedence tests
- [ ] Cross-tenant isolation tests

---

### Phase 4: Payroll (Read-Only Dependency)

**Goal:** Attendance-driven payroll

| Task                      | Description              | Priority |
| ------------------------- | ------------------------ | -------- |
| Salary structure          | Compensation templates   | P0       |
| LOP calculation           | Absence-based deductions | P0       |
| Payroll preview           | Dry-run calculations     | P0       |
| India-specific compliance | PF, ESI, PT, TDS         | P1       |

**Validation:**

- [ ] Attendance → Payroll correctness
- [ ] Edge case tests
- [ ] Compliance calculations

---

### Phase 5: Employee Management

**Goal:** Complete HR workflow

| Task                | Description                   | Priority |
| ------------------- | ----------------------------- | -------- |
| Employee onboarding | Multi-step wizard             | P0       |
| Role mapping        | Position assignments          | P0       |
| Document management | File upload structure         | P1       |
| Lifecycle states    | Active, On Notice, Terminated | P1       |

**Validation:**

- [ ] Onboarding completeness
- [ ] Role enforcement
- [ ] Data consistency tests

---

## 10. Verification Plan

### 10.1 Automated Tests

| Category          | Scope               | Tools                            |
| ----------------- | ------------------- | -------------------------------- |
| Unit Tests        | Services, Utilities | Bun Test                         |
| Isolation Tests   | Repositories        | Bun Test + MongoDB Memory Server |
| Contract Tests    | Schema validation   | Zod + Bun Test                   |
| Integration Tests | API endpoints       | Supertest                        |
| E2E Tests         | User flows          | Playwright                       |

### 10.2 Testing Pattern

```
1. Agent generates test BEFORE feature code
2. Feature must satisfy tests
3. Failing isolation test = HARD STOP
```

### 10.3 Manual Verification Checklist

- [ ] Super Admin can create tenant
- [ ] Tenant Admin can login
- [ ] Tenant data is isolated
- [ ] Cross-tenant access denied
- [ ] Hydration loads correct tenant state

---

## 11. File Naming Conventions

| Type             | Convention                           | Example              |
| ---------------- | ------------------------------------ | -------------------- |
| React Components | PascalCase                           | `AttendanceCard.tsx` |
| Hooks            | camelCase with `use` prefix          | `useAttendance.ts`   |
| Stores           | camelCase with `.store` suffix       | `auth.store.ts`      |
| Services         | camelCase with `.service` suffix     | `api.client.ts`      |
| Schemas          | kebab-case with `.schema` suffix     | `login.schema.ts`    |
| Models           | kebab-case with `.model` suffix      | `user.model.ts`      |
| Repositories     | kebab-case with `.repository` suffix | `user.repository.ts` |
| Controllers      | kebab-case with `.controller` suffix | `auth.controller.ts` |

---

## 12. Next Steps

Upon approval, implementation order:

1. **Initialize Turborepo monorepo** in `e:\Nest`
2. **Create `packages/contracts`** with Phase 1 schemas (auth, tenant)
3. **Create `packages/database`** with MongoDB connection and base models
4. **Create `packages/config`** with environment schema
5. **Set up `apps/api`** with Express, guards, and auth module
6. **Set up `apps/web`** with Vite, React Router, and auth flows
7. **Implement Phase 1**: Super Admin creates tenant → Tenant Admin login
8. **Verification tests**

---

## 13. Summary

This architecture ensures:

| Guarantee                | How                                          |
| ------------------------ | -------------------------------------------- |
| **No hallucination**     | Contracts are single source of truth         |
| **Tenant isolation**     | Repository pattern with implicit scoping     |
| **Scalability**          | Monorepo with clear module boundaries        |
| **AI productivity**      | Rules constrain generation to valid patterns |
| **Enterprise readiness** | Immutable facts, derived status, audit trail |

**Ready to proceed?**
