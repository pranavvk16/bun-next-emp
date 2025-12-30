# Frontend Rules for AI Code Generation

## Purpose

This document defines strict rules for AI agents when generating or modifying frontend code in `apps/web`. The frontend is a **React SPA** using Vite, React Router, and Zustand.

> **IMPORTANT**: This is NOT Next.js. This is a pure React Single Page Application.

---

## Technology Stack

| Purpose          | Technology               |
| ---------------- | ------------------------ |
| Framework        | React 19                 |
| Bundler          | Vite 6                   |
| Routing          | React Router 7           |
| State Management | Zustand 5                |
| HTTP Client      | Axios                    |
| Styling          | CSS (global + component) |
| Form Handling    | React Hook Form + Zod    |

---

## Architecture Overview

```
apps/web/src/
├── pages/                    # Route-based pages
│   ├── admin/                # Super Admin portal
│   ├── portal/               # Tenant portal
│   └── auth/                 # Authentication pages
│
├── features/                 # Feature modules
│   ├── [feature]/
│   │   ├── components/       # Feature-specific components
│   │   ├── hooks/            # Feature-specific hooks
│   │   └── index.ts          # Public exports
│
├── services/                 # API & external services
│   ├── api.client.ts         # Axios instance
│   └── hydration.ts          # Tenant hydration
│
├── stores/                   # Zustand stores
│   ├── auth.store.ts
│   └── tenant.store.ts
│
├── components/               # Shared UI components
│   ├── ui/                   # Primitives (Button, Input)
│   ├── layouts/              # Page layouts
│   └── common/               # Shared components
│
├── hooks/                    # Shared hooks
├── utils/                    # Utility functions
├── styles/                   # Global styles
│
├── routes.tsx                # React Router configuration
├── App.tsx                   # Root component
└── main.tsx                  # Entry point
```

---

## Core Rules

### 1. Types Come From Contracts ONLY

```typescript
// ❌ FORBIDDEN - Local type definitions
interface Employee {
    id: string
    name: string
}

// ✅ CORRECT - Import from contracts
import { Employee, CreateEmployeeRequest } from '@employee-nest/contracts'
```

### 2. React Router for All Navigation

```typescript
// ❌ FORBIDDEN - window.location
window.location.href = '/dashboard'

// ✅ CORRECT - useNavigate
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()
navigate('/dashboard')
```

### 3. Zustand for Global State

```typescript
// ❌ FORBIDDEN - React Context for global state
const AuthContext = createContext()

// ✅ CORRECT - Zustand store
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            login: (user) => set({ user }),
            logout: () => set({ user: null }),
        }),
        { name: 'auth-store' }
    )
)
```

### 4. API Client Usage

```typescript
// Always use the configured apiClient
import { apiClient } from '../services/api.client'

// ❌ FORBIDDEN - Direct fetch/axios
const response = await fetch('/api/employees')
const response = await axios.get('/api/employees')

// ✅ CORRECT - Use apiClient
const response = await apiClient.get<Employee[]>('/employees')
```

### 5. Component Organization

```
Feature-specific → /features/[feature]/components/
Shared/Reusable → /components/
Page components → /pages/
```

### 6. No Business Logic in Components

```typescript
// ❌ FORBIDDEN - Business logic in component
function EmployeeList() {
    const employees = data
        .filter((e) => e.status === 'ACTIVE')
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((e) => ({ ...e, displayName: `${e.firstName} ${e.lastName}` }))
}

// ✅ CORRECT - Logic in hooks/services
function EmployeeList() {
    const { employees } = useEmployees() // Hook handles logic
}
```

---

## File Naming Conventions

| Type       | Convention                     | Example            |
| ---------- | ------------------------------ | ------------------ |
| Components | PascalCase                     | `EmployeeCard.tsx` |
| Pages      | PascalCase                     | `Dashboard.tsx`    |
| Hooks      | camelCase with `use` prefix    | `useEmployees.ts`  |
| Stores     | camelCase with `.store` suffix | `auth.store.ts`    |
| Services   | camelCase                      | `api.client.ts`    |
| Utilities  | camelCase                      | `formatDate.ts`    |

---

## Component Structure

### Page Component

```tsx
// apps/web/src/pages/portal/Employees.tsx
import { useEmployees } from '../../features/employee/hooks/useEmployees'
import { EmployeeList } from '../../features/employee/components/EmployeeList'
import { PageHeader } from '../../components/common/PageHeader'
import { Button } from '../../components/ui/Button'

export function Employees() {
    const { employees, isLoading, error } = useEmployees()

    if (isLoading) return <LoadingSpinner />
    if (error) return <ErrorMessage error={error} />

    return (
        <div className="page-container">
            <PageHeader title="Employees" action={<Button>Add Employee</Button>} />
            <EmployeeList employees={employees} />
        </div>
    )
}
```

### Feature Component

```tsx
// apps/web/src/features/employee/components/EmployeeCard.tsx
import type { Employee } from '@employee-nest/contracts'
import styles from './EmployeeCard.module.css'

interface EmployeeCardProps {
    employee: Employee
    onEdit?: (id: string) => void
}

export function EmployeeCard({ employee, onEdit }: EmployeeCardProps) {
    return (
        <div className={styles.card}>
            <h3>{employee.name}</h3>
            <p>{employee.email}</p>
            {onEdit && <button onClick={() => onEdit(employee.id)}>Edit</button>}
        </div>
    )
}
```

### Custom Hook

```tsx
// apps/web/src/features/employee/hooks/useEmployees.ts
import { useState, useEffect } from 'react'
import type { Employee } from '@employee-nest/contracts'
import { apiClient } from '../../../services/api.client'

export function useEmployees() {
    const [employees, setEmployees] = useState<Employee[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const response = await apiClient.get<{ data: Employee[] }>('/employees')
                setEmployees(response.data.data)
            } catch (err) {
                setError(err instanceof Error ? err : new Error('Unknown error'))
            } finally {
                setIsLoading(false)
            }
        }

        fetchEmployees()
    }, [])

    return { employees, isLoading, error }
}
```

---

## Routing

### Route Configuration

```tsx
// apps/web/src/routes.tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthGuard } from './features/auth/guards/AuthGuard'
import { RoleGuard } from './features/auth/guards/RoleGuard'

// Layouts
import { AdminLayout } from './components/layouts/AdminLayout'
import { PortalLayout } from './components/layouts/PortalLayout'
import { AuthLayout } from './components/layouts/AuthLayout'

// Pages
import { Login } from './pages/auth/Login'
import { AdminDashboard } from './pages/admin/Dashboard'
import { PortalDashboard } from './pages/portal/Dashboard'

const router = createBrowserRouter([
    {
        path: '/auth',
        element: <AuthLayout />,
        children: [{ path: 'login', element: <Login /> }],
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
            { index: true, element: <AdminDashboard /> },
            { path: 'tenants', element: <Tenants /> },
        ],
    },
    {
        path: '/portal',
        element: (
            <AuthGuard>
                <PortalLayout />
            </AuthGuard>
        ),
        children: [
            { index: true, element: <PortalDashboard /> },
            { path: 'employees', element: <Employees /> },
            { path: 'attendance', element: <Attendance /> },
        ],
    },
])

export function AppRouter() {
    return <RouterProvider router={router} />
}
```

### Auth Guard Component

```tsx
// apps/web/src/features/auth/guards/AuthGuard.tsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../../stores/auth.store'

interface AuthGuardProps {
    children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
    const { isAuthenticated } = useAuthStore()
    const location = useLocation()

    if (!isAuthenticated) {
        return <Navigate to="/auth/login" state={{ from: location }} replace />
    }

    return <>{children}</>
}
```

---

## Zustand Store Pattern

```typescript
// apps/web/src/stores/auth.store.ts
import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'
import type { LoginResponse } from '@employee-nest/contracts'

interface AuthState {
    accessToken: string | null
    refreshToken: string | null
    user: LoginResponse['user'] | null
    isAuthenticated: boolean

    // Actions
    login: (response: LoginResponse) => void
    logout: () => void
    updateUser: (user: Partial<LoginResponse['user']>) => void
}

export const useAuthStore = create<AuthState>()(
    devtools(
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

                updateUser: (userData) =>
                    set((state) => ({
                        user: state.user ? { ...state.user, ...userData } : null,
                    })),
            }),
            { name: 'auth-store' }
        ),
        { name: 'Auth Store' }
    )
)
```

---

## API Client Configuration

```typescript
// apps/web/src/services/api.client.ts
import axios, { AxiosInstance, AxiosError } from 'axios'
import { useAuthStore } from '../stores/auth.store'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
})

// Request interceptor - attach JWT
apiClient.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().accessToken
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

// Response interceptor - handle errors
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout()
            window.location.href = '/auth/login'
        }
        return Promise.reject(error)
    }
)
```

---

## AI Agent Instructions

1. **NEVER** use Next.js patterns (getServerSideProps, app router, etc.)
2. **NEVER** define types locally — import from `@employee-nest/contracts`
3. **ALWAYS** use React Router for navigation
4. **ALWAYS** use Zustand for global state management
5. **ALWAYS** use the configured `apiClient` for HTTP requests
6. **NEVER** put business logic in components — extract to hooks
7. **ALWAYS** follow the file naming conventions
8. When creating a new feature, create the full structure: components/, hooks/, index.ts
9. **ALWAYS** use TypeScript with strict typing
10. **NEVER** use `any` type — use `unknown` if truly needed
