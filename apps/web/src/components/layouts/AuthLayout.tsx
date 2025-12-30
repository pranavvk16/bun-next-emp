import { Outlet } from 'react-router-dom'
import { Building2 } from 'lucide-react'

export function AuthLayout() {
    return (
        <div className="min-h-screen flex bg-background">
            {/* Left side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-between">
                <div className="flex items-center gap-3">
                    <Building2 className="h-10 w-10 text-primary-foreground" />
                    <span className="text-2xl font-bold text-primary-foreground">
                        Employee Nest
                    </span>
                </div>

                <div className="space-y-6">
                    <h1 className="text-4xl font-bold text-primary-foreground leading-tight">
                        Enterprise HRMS Platform
                    </h1>
                    <p className="text-lg text-primary-foreground/80 max-w-md">
                        Streamline your HR operations with our comprehensive management solution.
                        Attendance, payroll, and employee management in one place.
                    </p>
                </div>

                <p className="text-sm text-primary-foreground/60">
                    © {new Date().getFullYear()} Employee Nest. All rights reserved.
                </p>
            </div>

            {/* Right side - Auth forms */}
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="w-full max-w-md animate-fade-in">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}
