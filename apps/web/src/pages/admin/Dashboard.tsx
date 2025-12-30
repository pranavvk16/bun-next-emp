import { Building2, Users, Activity, TrendingUp } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { useAuthStore } from '@/stores/auth.store'

const stats = [
    {
        title: 'Total Tenants',
        value: '24',
        change: '+3 this month',
        icon: Building2,
        trend: 'up',
    },
    {
        title: 'Active Users',
        value: '1,234',
        change: '+12% from last month',
        icon: Users,
        trend: 'up',
    },
    {
        title: 'System Health',
        value: '99.9%',
        change: 'Uptime',
        icon: Activity,
        trend: 'stable',
    },
    {
        title: 'API Requests',
        value: '45.2K',
        change: '+8% from yesterday',
        icon: TrendingUp,
        trend: 'up',
    },
]

export function AdminDashboard() {
    const { user } = useAuthStore()

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-foreground">
                    Welcome back, {user?.name || 'Admin'}
                </h1>
                <p className="text-muted-foreground mt-1">Here's an overview of your platform</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <Card key={stat.title} className="hover-lift">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{stat.value}</div>
                            <p
                                className={`text-xs mt-1 ${
                                    stat.trend === 'up' ? 'text-success' : 'text-muted-foreground'
                                }`}
                            >
                                {stat.change}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Tenants</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {['Acme Corp', 'TechStart Inc', 'Global Solutions'].map((name, i) => (
                                <div
                                    key={name}
                                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                            <Building2 className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Created {i + 1} days ago
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-sm px-2 py-1 rounded-full bg-success/10 text-success">
                                        Active
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>System Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[
                                { service: 'API Server', status: 'Operational', color: 'success' },
                                { service: 'Database', status: 'Operational', color: 'success' },
                                { service: 'Cache', status: 'Operational', color: 'success' },
                                { service: 'Queue', status: 'Operational', color: 'success' },
                            ].map((item) => (
                                <div
                                    key={item.service}
                                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                                >
                                    <span className="text-foreground">{item.service}</span>
                                    <span
                                        className={`text-sm px-2 py-1 rounded-full bg-${item.color}/10 text-${item.color}`}
                                    >
                                        {item.status}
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
