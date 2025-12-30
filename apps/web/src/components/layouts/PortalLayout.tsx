import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
    Building2,
    LayoutDashboard,
    Users,
    Clock,
    Wallet,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '@/stores/auth.store'
import { useTenantStore } from '@/stores/tenant.store'
import { Button } from '@/components/ui'

const navItems = [
    { to: '/portal', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/portal/employees', icon: Users, label: 'Employees' },
    { to: '/portal/attendance', icon: Clock, label: 'Attendance' },
    { to: '/portal/payroll', icon: Wallet, label: 'Payroll' },
    { to: '/portal/settings', icon: Settings, label: 'Settings' },
]

export function PortalLayout() {
    const [collapsed, setCollapsed] = useState(false)
    const navigate = useNavigate()
    const { logout, user } = useAuthStore()
    const { tenant, clear: clearTenant } = useTenantStore()

    const handleLogout = () => {
        logout()
        clearTenant()
        navigate('/auth/login')
    }

    return (
        <div className="min-h-screen flex bg-background">
            {/* Sidebar */}
            <aside
                className={`
          ${collapsed ? 'w-16' : 'w-64'}
          flex flex-col border-r border-sidebar-border bg-sidebar
          transition-all duration-300
        `}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
                    {!collapsed && (
                        <div className="flex items-center gap-2">
                            <Building2 className="h-8 w-8 text-sidebar-primary" />
                            <div className="truncate">
                                <p className="font-bold text-sidebar-foreground text-sm truncate">
                                    {tenant?.name || 'Employee Nest'}
                                </p>
                                <p className="text-xs text-sidebar-foreground/60">HRMS Portal</p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="p-2 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground"
                    >
                        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 px-2 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg
                transition-colors duration-200
                ${isActive
                                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                                }
              `}
                        >
                            <item.icon size={20} />
                            {!collapsed && <span>{item.label}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* User section */}
                <div className="p-4 border-t border-sidebar-border">
                    {!collapsed && (
                        <div className="mb-3 text-sm">
                            <p className="font-medium text-sidebar-foreground truncate">
                                {user?.name}
                            </p>
                            <p className="text-sidebar-foreground/60 truncate text-xs">
                                {user?.role.replace('_', ' ')}
                            </p>
                        </div>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        className={`${collapsed ? 'w-full justify-center' : 'w-full'} text-destructive`}
                    >
                        <LogOut size={18} />
                        {!collapsed && <span>Logout</span>}
                    </Button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto">
                <div className="p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
