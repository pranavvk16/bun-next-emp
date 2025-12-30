# Employee Nest - System Architecture

## Overview

Employee Nest is an enterprise-grade, multi-tenant Human Resource Management System (HRMS) built with a contracts-first, AI-resistant architecture. This document describes the overall system design and architectural decisions.

---

## Architectural Principles

### 1. Separation of Concerns

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRESENTATION                              │
│   React SPA (apps/web)                                          │
│   - Pages, Components, Routing                                  │
│   - State Management (Zustand)                                  │
│   - No business logic                                           │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP (REST API)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API LAYER                                 │
│   Express Backend (apps/api)                                    │
│   - Controllers (HTTP handling)                                 │
│   - Guards (Auth, Tenant, Role)                                 │
│   - Routes                                                      │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     BUSINESS LOGIC                               │
│   Services (apps/api/modules/*/service)                         │
│   - Domain logic                                                │
│   - Orchestration                                               │
│   - Validation                                                  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA ACCESS                                 │
│   Repositories (packages/database)                              │
│   - Tenant-scoped queries                                       │
│   - CRUD operations                                             │
│   - No business logic                                           │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATABASE                                  │
│   MongoDB                                                       │
│   - Document storage                                            │
│   - Tenant isolation via tenantId                               │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Contracts as Single Source of Truth

```
┌─────────────────────────────────────────────────────────────────┐
│                    packages/contracts                            │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │  Zod Schemas                                             │   │
│   │  - Request schemas                                       │   │
│   │  - Response schemas                                      │   │
│   │  - Entity schemas                                        │   │
│   └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │  TypeScript Types (inferred from Zod)                    │   │
│   │  - type Request = z.infer<typeof RequestSchema>          │   │
│   └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                    ▲                           ▲
                    │                           │
           ┌───────┴───────┐           ┌───────┴───────┐
           │   Frontend    │           │    Backend    │
           │   (apps/web)  │           │   (apps/api)  │
           └───────────────┘           └───────────────┘
```

**Why this matters:**

- Frontend and backend use the EXACT same types
- Schema drift = compile error
- Runtime validation with Zod
- AI cannot invent types outside contracts

### 3. Multi-Tenancy by Design

Every tenant-owned resource includes `tenantId`. The repository layer automatically scopes all queries.

```
Request → JWT contains tenantId → Context → Repository → Query includes tenantId
```

See [tenancy.md](./tenancy.md) for detailed multi-tenancy architecture.

---

## Monorepo Structure

```
employee-nest/
│
├── apps/                        # Deployable applications
│   ├── web/                     # React SPA frontend
│   └── api/                     # Bun + Express backend
│
├── packages/                    # Shared packages
│   ├── contracts/               # Type definitions & Zod schemas
│   ├── database/                # MongoDB models & repositories
│   ├── config/                  # Environment & constants
│   └── validation/              # Shared validators
│
├── tooling/                     # Development tooling
│   ├── ai/                      # AI rules & constraints
│   ├── scripts/                 # Build/deploy scripts
│   └── testing/                 # Test utilities
│
└── docs/                        # Documentation
```

---

## Technology Stack

### Frontend (apps/web)

| Purpose   | Technology            |
| --------- | --------------------- |
| Framework | React 19              |
| Bundler   | Vite 6                |
| Routing   | React Router 7        |
| State     | Zustand 5             |
| HTTP      | Axios                 |
| Forms     | React Hook Form + Zod |
| Styling   | CSS                   |

### Backend (apps/api)

| Purpose    | Technology |
| ---------- | ---------- |
| Runtime    | Bun        |
| Framework  | Express 4  |
| Database   | MongoDB 7  |
| ODM        | Mongoose 8 |
| Validation | Zod 3      |
| Auth       | JWT        |

### Shared (packages)

| Package      | Purpose                                       |
| ------------ | --------------------------------------------- |
| `contracts`  | Zod schemas, TypeScript types                 |
| `database`   | Mongoose models, repositories                 |
| `config`     | Environment schemas, constants                |
| `validation` | Indian-specific validators (PAN, phone, etc.) |

---

## Request Flow

### Authenticated Request

```
1. Client sends request with JWT in Authorization header
2. AuthGuard validates JWT, extracts payload
3. Context middleware attaches userId, tenantId, role to request
4. TenantGuard verifies tenant is active
5. RoleGuard checks user has permission
6. Controller parses request, validates with Zod schema
7. Service executes business logic
8. Repository performs tenant-scoped database operation
9. Response flows back up the chain
```

### Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                           CLIENT                                      │
│                    React SPA (apps/web)                              │
└───────────────────────────┬──────────────────────────────────────────┘
                            │
                            │ HTTP Request
                            │ Authorization: Bearer <jwt>
                            ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         EXPRESS MIDDLEWARE                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │    CORS     │→ │ Body Parser │→ │  AuthGuard  │→ │ TenantGuard │  │
│  └─────────────┘  └─────────────┘  └──────┬──────┘  └──────┬──────┘  │
│                                           │                 │         │
│                                    Attaches context   Checks tenant   │
│                                    to request         status          │
└───────────────────────────────────────────┼─────────────────┼────────┘
                                            │                 │
                                            ▼                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                          CONTROLLER                                   │
│  1. Validate request body with Zod schema                            │
│  2. Call service with context + validated data                       │
│  3. Return HTTP response                                             │
└───────────────────────────────────────────┬──────────────────────────┘
                                            │
                                            ▼
┌──────────────────────────────────────────────────────────────────────┐
│                           SERVICE                                     │
│  1. Execute business logic                                           │
│  2. Call repository for data access                                  │
│  3. Return result                                                    │
└───────────────────────────────────────────┬──────────────────────────┘
                                            │
                                            ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         REPOSITORY                                    │
│  1. Automatically scope query with tenantId                          │
│  2. Execute MongoDB operation                                        │
│  3. Return data                                                      │
└───────────────────────────────────────────┬──────────────────────────┘
                                            │
                                            ▼
┌──────────────────────────────────────────────────────────────────────┐
│                          MONGODB                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Module Structure

Each feature is organized as a module with consistent structure:

```
modules/[feature]/
├── [feature].controller.ts    # HTTP handling
├── [feature].service.ts       # Business logic
├── [feature].routes.ts        # Route definitions
├── [feature].types.ts         # Re-exports from contracts
└── __tests__/                 # Unit tests
    ├── [feature].controller.test.ts
    └── [feature].service.test.ts
```

### Example: Employee Module

```
modules/employee/
├── employee.controller.ts
├── employee.service.ts
├── employee.routes.ts
├── employee.types.ts
└── __tests__/
    ├── employee.controller.test.ts
    └── employee.service.test.ts
```

---

## Security Architecture

### Authentication

- JWT tokens with RS256 or HS256 signing
- Access tokens: short-lived (15 minutes)
- Refresh tokens: long-lived (7 days)
- Token payload includes userId, tenantId, role

### Authorization

- Role-Based Access Control (RBAC)
- Roles: `SUPER_ADMIN`, `TENANT_ADMIN`, `HR`, `MANAGER`, `EMPLOYEE`
- Route-level protection via RoleGuard

### Tenant Isolation

- All tenant data includes `tenantId`
- Repository pattern enforces scoping
- Cross-tenant access impossible at data layer
- No tenantId in request bodies (derived from JWT)

---

## Error Handling

### Error Types

| Error               | HTTP Status | Description              |
| ------------------- | ----------- | ------------------------ |
| `ValidationError`   | 400         | Invalid input data       |
| `UnauthorizedError` | 401         | Missing or invalid token |
| `ForbiddenError`    | 403         | Insufficient permissions |
| `NotFoundError`     | 404         | Resource not found       |
| `ConflictError`     | 409         | Duplicate resource       |
| `InternalError`     | 500         | Server error             |

### Error Response Format

```json
{
    "success": false,
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Invalid input data",
        "details": [
            {
                "path": ["email"],
                "message": "Invalid email format"
            }
        ]
    }
}
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         INTERNET                                 │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    LOAD BALANCER / CDN                           │
│                  (Cloudflare, AWS CloudFront)                    │
└───────────────────────────┬─────────────────────────────────────┘
                            │
            ┌───────────────┴───────────────┐
            │                               │
            ▼                               ▼
┌───────────────────────┐       ┌───────────────────────┐
│    FRONTEND (CDN)     │       │    API SERVER(S)      │
│   Static React SPA    │       │   Express.js          │
│   (Vercel, Netlify)   │       │   (AWS, Railway)      │
└───────────────────────┘       └───────────────────────┘
                                            │
                                            ▼
                                ┌───────────────────────┐
                                │      MONGODB          │
                                │   (Atlas, self-host)  │
                                └───────────────────────┘
```

---

## Key Architectural Decisions

### ADR-001: Contracts Package

**Decision**: Create a separate `packages/contracts` package for all type definitions.

**Rationale**:

- Single source of truth for API contracts
- Both frontend and backend import the same types
- Schema drift causes compile errors
- AI cannot invent types outside this package

### ADR-002: Repository Pattern

**Decision**: All database access goes through repositories that extend `BaseRepository`.

**Rationale**:

- Automatic tenant scoping
- Consistent interface for data access
- Easy to mock for testing
- Prevents direct model access (AI-resistant)

### ADR-003: React SPA (Not Next.js)

**Decision**: Use React + Vite as a pure SPA, not Next.js.

**Rationale**:

- Simpler deployment (static files + API)
- No server-side complexity
- Clearer separation between frontend and backend
- Faster development iteration

### ADR-004: Express over NestJS

**Decision**: Use Express with a modular structure instead of NestJS.

**Rationale**:

- Simpler, less magic
- Easier to understand for AI code generation
- Sufficient for HRMS requirements
- Can migrate to NestJS later if needed
