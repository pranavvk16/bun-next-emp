import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { AuthGuard, RoleGuard } from '@/features/auth'

// Layouts
import { AuthLayout, AdminLayout, PortalLayout } from '@/components/layouts'

// Auth Pages
import { Login } from '@/pages/auth/Login'

// Admin Pages
import { AdminDashboard } from '@/pages/admin/Dashboard'
import { Tenants } from '@/pages/admin/Tenants'

// Portal Pages
import { PortalDashboard } from '@/pages/portal/Dashboard'

const router = createBrowserRouter([
    {
        path: '/',
        element: <Navigate to="/auth/login" replace />,
    },
    {
        path: '/auth',
        element: <AuthLayout />,
        children: [
            { path: 'login', element: <Login /> },
            { path: '', element: <Navigate to="login" replace /> },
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
            { index: true, element: <AdminDashboard /> },
            { path: 'tenants', element: <Tenants /> },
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
            { index: true, element: <PortalDashboard /> },
        ],
    },
])

export function AppRouter() {
    return <RouterProvider router={router} />
}
