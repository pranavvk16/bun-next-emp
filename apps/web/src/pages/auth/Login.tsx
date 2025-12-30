import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Building2, Eye, EyeOff } from 'lucide-react'
import {
    Button,
    Input,
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
} from '@/components/ui'
import { useAuthStore } from '@/stores/auth.store'
import { apiClient } from '@/services/api.client'
import type { LoginRequest, LoginResponse } from '@employee-nest/contracts'

export function Login() {
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const navigate = useNavigate()
    const location = useLocation()
    const { login } = useAuthStore()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginRequest>()

    const onSubmit = async (data: LoginRequest) => {
        setError('')
        setIsLoading(true)

        try {
            const response = await apiClient.post<{ data: LoginResponse }>('/auth/login', data)
            login(response.data.data)

            // Redirect based on role
            const user = response.data.data.user
            const from = (location.state as { from?: { pathname: string } })?.from?.pathname

            if (user.role === 'SUPER_ADMIN') {
                navigate(from || '/admin')
            } else {
                navigate(from || '/portal')
            }
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { error?: { message?: string } } } }
            setError(
                axiosError.response?.data?.error?.message || 'Failed to login. Please try again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="animate-slide-up">
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                <Building2 className="h-10 w-10 text-primary" />
                <span className="text-2xl font-bold text-foreground">Employee Nest</span>
            </div>

            <Card className="border-0 shadow-xl">
                <CardHeader className="space-y-1 text-center">
                    <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                    <CardDescription>Enter your credentials to access your account</CardDescription>
                </CardHeader>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <CardContent className="space-y-4">
                        {error && (
                            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center animate-fade-in">
                                {error}
                            </div>
                        )}

                        <Input
                            label="Email"
                            type="email"
                            placeholder="name@company.com"
                            error={errors.email?.message}
                            {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: 'Invalid email address',
                                },
                            })}
                        />

                        <div className="relative">
                            <Input
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Enter your password"
                                error={errors.password?.message}
                                {...register('password', {
                                    required: 'Password is required',
                                    minLength: {
                                        value: 8,
                                        message: 'Password must be at least 8 characters',
                                    },
                                })}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-9 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-muted-foreground">
                                <input type="checkbox" className="rounded border-input" />
                                Remember me
                            </label>
                            <Link
                                to="/auth/forgot-password"
                                className="text-primary hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>
                    </CardContent>

                    <CardFooter className="flex-col gap-4">
                        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                            Sign in
                        </Button>

                        <p className="text-sm text-muted-foreground text-center">
                            Protected by enterprise-grade security
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
