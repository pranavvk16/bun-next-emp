import { useState } from 'react'
import { Plus, Search, MoreVertical, Building2 } from 'lucide-react'
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { CreateTenantModal } from '@/features/tenant/components/CreateTenantModal'
import type { Tenant, TenantStatus } from '@employee-nest/contracts'

// Mock data for now - will be replaced with API call
const mockTenants: Partial<Tenant>[] = [
    {
        id: '1',
        name: 'Acme Corporation',
        subdomain: 'acme',
        status: 'ACTIVE' as TenantStatus,
        createdAt: new Date('2024-01-15'),
    },
    {
        id: '2',
        name: 'TechStart Inc',
        subdomain: 'techstart',
        status: 'ACTIVE' as TenantStatus,
        createdAt: new Date('2024-02-20'),
    },
    {
        id: '3',
        name: 'Global Solutions',
        subdomain: 'globalsol',
        status: 'PENDING' as TenantStatus,
        createdAt: new Date('2024-03-10'),
    },
]

const statusColors: Record<TenantStatus, string> = {
    ACTIVE: 'bg-success/10 text-success',
    PENDING: 'bg-warning/10 text-warning',
    SUSPENDED: 'bg-destructive/10 text-destructive',
    CANCELLED: 'bg-muted text-muted-foreground',
    DELETED: 'bg-muted text-muted-foreground',
}

export function Tenants() {
    const [search, setSearch] = useState('')
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [tenants] = useState(mockTenants)

    const filteredTenants = tenants.filter(
        (tenant) =>
            tenant.name?.toLowerCase().includes(search.toLowerCase()) ||
            tenant.subdomain?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Tenants</h1>
                    <p className="text-muted-foreground mt-1">Manage all organization accounts</p>
                </div>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                    <Plus size={20} />
                    Add Tenant
                </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search tenants..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                />
            </div>

            {/* Tenants Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTenants.map((tenant) => (
                    <Card key={tenant.id} className="hover-lift cursor-pointer">
                        <CardHeader className="flex flex-row items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                    <Building2 className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <CardTitle className="text-lg">{tenant.name}</CardTitle>
                                    <p className="text-sm text-muted-foreground">
                                        {tenant.subdomain}.employeenest.com
                                    </p>
                                </div>
                            </div>
                            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                                <MoreVertical size={16} className="text-muted-foreground" />
                            </button>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <span
                                    className={`text-sm px-3 py-1 rounded-full ${tenant.status ? statusColors[tenant.status] : 'bg-muted text-muted-foreground'}`}
                                >
                                    {tenant.status ?? 'Unknown'}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                    Created {tenant.createdAt?.toLocaleDateString()}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Empty State */}
            {filteredTenants.length === 0 && (
                <div className="text-center py-12">
                    <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground">No tenants found</h3>
                    <p className="text-muted-foreground mt-1">
                        {search
                            ? 'Try a different search term'
                            : 'Create your first tenant to get started'}
                    </p>
                </div>
            )}

            {/* Create Modal */}
            <CreateTenantModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </div>
    )
}
