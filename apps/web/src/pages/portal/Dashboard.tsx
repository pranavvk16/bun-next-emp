import { Users, Clock, Wallet, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { useAuthStore } from '@/stores/auth.store'
import { useTenantStore } from '@/stores/tenant.store'

const stats = [
    {
        title: 'Total Employees',
        value: '156',
        change: '+4 this month',
        icon: Users,
        trend: 'up',
        color: 'primary',
    },
    {
        title: 'Present Today',
        value: '142',
        change: '91% attendance',
        icon: Clock,
        trend: 'up',
        color: 'success',
    },
    {
        title: 'On Leave',
        value: '8',
        change: '5% of workforce',
        icon: Calendar,
        trend: 'stable',
        color: 'warning',
    },
    {
        title: 'Payroll Due',
        value: '₹24.5L',
        change: 'End of month',
        icon: Wallet,
        trend: 'neutral',
        color: 'info',
    },
]

const recentActivity = [
    { action: 'John Doe checked in', time: '9:02 AM', type: 'attendance' },
    { action: 'Leave approved for Sarah', time: '8:45 AM', type: 'leave' },
    { action: 'New employee onboarded', time: 'Yesterday', type: 'employee' },
    { action: 'Payroll processed', time: '2 days ago', type: 'payroll' },
]

export function PortalDashboard() {
    const { user } = useAuthStore()
    const { tenant } = useTenantStore()

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-foreground">
                    Good morning, {user?.name?.split(' ')[0] || 'User'}
                </h1>
                <p className="text-muted-foreground mt-1">
                    Here's what's happening at {tenant?.name || 'your organization'} today
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <Card key={stat.title} className="hover-lift">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                            <div className={`p-2 rounded-lg bg-${stat.color}/10`}>
                                <stat.icon className={`h-5 w-5 text-${stat.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{stat.value}</div>
                            <div className="flex items-center gap-1 mt-1">
                                {stat.trend === 'up' && (
                                    <ArrowUpRight className="h-4 w-4 text-success" />
                                )}
                                {stat.trend === 'down' && (
                                    <ArrowDownRight className="h-4 w-4 text-destructive" />
                                )}
                                <span
                                    className={`text-xs ${
                                        stat.trend === 'up'
                                            ? 'text-success'
                                            : stat.trend === 'down'
                                              ? 'text-destructive'
                                              : 'text-muted-foreground'
                                    }`}
                                >
                                    {stat.change}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Quick Actions & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {[
                            { label: 'Mark Attendance', icon: Clock, color: 'primary' },
                            { label: 'Apply Leave', icon: Calendar, color: 'accent' },
                            { label: 'View Payslip', icon: Wallet, color: 'success' },
                        ].map((action) => (
                            <button
                                key={action.label}
                                className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left"
                            >
                                <div className={`p-2 rounded-lg bg-${action.color}/10`}>
                                    <action.icon className={`h-4 w-4 text-${action.color}`} />
                                </div>
                                <span className="font-medium text-foreground">{action.label}</span>
                            </button>
                        ))}
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentActivity.map((activity, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between py-3 border-b border-border last:border-0"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-primary" />
                                        <span className="text-foreground">{activity.action}</span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {activity.time}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
