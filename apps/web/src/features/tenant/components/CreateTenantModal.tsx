import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { X, Building2, User, Lock, Loader2 } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { apiClient } from '@/services/api.client'
import type { CreateTenantRequest, CreateTenantResponse } from '@employee-nest/contracts'

interface CreateTenantModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess?: (response: CreateTenantResponse) => void
}

export function CreateTenantModal({ isOpen, onClose, onSuccess }: CreateTenantModalProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CreateTenantRequest>({
        defaultValues: {
            plan: 'FREE',
        },
    })

    const onSubmit = async (data: CreateTenantRequest) => {
        setError('')
        setIsLoading(true)

        try {
            const response = await apiClient.post<{ data: CreateTenantResponse }>(
                '/admin/tenants',
                data
            )
            reset()
            onSuccess?.(response.data.data)
            onClose()
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { error?: { message?: string } } } }
            setError(axiosError.response?.data?.error?.message || 'Failed to create tenant')
        } finally {
            setIsLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-lg mx-4 bg-card rounded-2xl shadow-xl animate-slide-up">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-foreground">
                                Create New Tenant
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Set up a new organization
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                        <X size={20} className="text-muted-foreground" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="p-6 space-y-6">
                        {error && (
                            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm animate-fade-in">
                                {error}
                            </div>
                        )}

                        {/* Organization Section */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <Building2 size={16} />
                                Organization Details
                            </div>

                            <Input
                                label="Organization Name"
                                placeholder="e.g., Acme Corporation"
                                error={errors.name?.message}
                                {...register('name', {
                                    required: 'Organization name is required',
                                    minLength: {
                                        value: 2,
                                        message: 'Name must be at least 2 characters',
                                    },
                                })}
                            />

                            <Input
                                label="Subdomain"
                                placeholder="e.g., acme"
                                error={errors.subdomain?.message}
                                {...register('subdomain', {
                                    required: 'Subdomain is required',
                                    minLength: {
                                        value: 3,
                                        message: 'Subdomain must be at least 3 characters',
                                    },
                                    maxLength: {
                                        value: 30,
                                        message: 'Subdomain must be at most 30 characters',
                                    },
                                    pattern: {
                                        value: /^[a-z0-9-]+$/,
                                        message:
                                            'Only lowercase letters, numbers, and hyphens allowed',
                                    },
                                })}
                            />
                        </div>

                        {/* Admin User Section */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <User size={16} />
                                Admin User
                            </div>

                            <Input
                                label="Admin Name"
                                placeholder="e.g., John Smith"
                                error={errors.adminName?.message}
                                {...register('adminName', {
                                    required: 'Admin name is required',
                                    minLength: {
                                        value: 2,
                                        message: 'Name must be at least 2 characters',
                                    },
                                })}
                            />

                            <Input
                                label="Admin Email"
                                type="email"
                                placeholder="e.g., admin@acme.com"
                                error={errors.adminEmail?.message}
                                {...register('adminEmail', {
                                    required: 'Admin email is required',
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: 'Invalid email address',
                                    },
                                })}
                            />

                            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <Lock size={16} />
                                Password
                            </div>

                            <Input
                                label="Admin Password"
                                type="password"
                                placeholder="Minimum 8 characters"
                                error={errors.adminPassword?.message}
                                {...register('adminPassword', {
                                    required: 'Password is required',
                                    minLength: {
                                        value: 8,
                                        message: 'Password must be at least 8 characters',
                                    },
                                })}
                            />
                        </div>

                        {/* Plan Selection */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-foreground">
                                Subscription Plan
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                {['FREE', 'STARTER', 'PROFESSIONAL', 'ENTERPRISE'].map((plan) => (
                                    <label
                                        key={plan}
                                        className="relative flex items-center justify-center p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                                    >
                                        <input
                                            type="radio"
                                            value={plan}
                                            {...register('plan')}
                                            className="sr-only"
                                        />
                                        <span className="text-sm font-medium">{plan}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 p-6 border-t border-border bg-muted/30 rounded-b-2xl">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                            Create Tenant
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
