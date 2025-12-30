import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'
import type { ReactNode } from 'react'
import type { UserRole } from '@employee-nest/contracts'

interface RoleGuardProps {
    children: ReactNode
    allowedRoles: UserRole[]
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
    const { user } = useAuthStore()

    if (!user || !allowedRoles.includes(user.role)) {
        // Redirect to appropriate page based on role
        if (user?.role === 'SUPER_ADMIN') {
            return <Navigate to="/admin" replace />
        }
        return <Navigate to="/portal" replace />
    }

    return <>{children}</>
}
