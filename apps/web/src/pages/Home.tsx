import { Link } from 'react-router-dom'
import {
    ArrowRight,
    Building2,
    Shield,
    ExternalLink,
    Key,
    Mail,
    Sparkles,
    Layout,
    Code2,
    Database,
    Globe,
    Lock,
    Palette,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export function Home() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 font-bold text-xl text-primary">
                        <Building2 className="h-6 w-6" />
                        Employee Nest
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/auth/login">
                            <Button variant="ghost" size="sm" className="transition-all">
                                Login
                            </Button>
                        </Link>
                        <Link to="/auth/login">
                            <Button size="sm" className="transition-all gap-1.5">
                                <Sparkles className="h-3.5 w-3.5" />
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <main className="pt-16">
                <section className="relative overflow-hidden">
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,119,198,0.15),transparent)]" />
                    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
                        <div className="animate-slide-up text-center">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-1.5 text-sm text-muted-foreground">
                                <Sparkles className="h-3.5 w-3.5 text-primary" />
                                Enterprise Grade HR Platform
                            </div>
                            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl max-w-4xl mx-auto">
                                Modern HR Management <br className="hidden sm:block" />
                                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                                    for Growing Teams
                                </span>
                            </h1>
                            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
                                A comprehensive multi-tenant solution to streamline onboarding, manage employees, and scale your organization with confidence.
                            </p>
                            <div className="mt-10 flex items-center justify-center gap-4">
                                <Link to="/auth/login">
                                    <Button size="lg" className="gap-2 transition-transform hover:scale-105">
                                        Launch Demo
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>
                                </Link>
                                <a href="#tech-deep-dive">
                                    <Button variant="outline" size="lg" className="bg-transparent gap-2">
                                        Deep Dive
                                        <Code2 className="h-4 w-4" />
                                    </Button>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Testing Guide */}
                <section className="border-t border-border bg-muted/30 py-16" id="testing-guide">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-10">
                            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Testing Guide</h2>
                            <p className="mt-2 text-muted-foreground">
                                Use these credentials to explore the different roles in the application.
                            </p>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* Admin Portal */}
                            <div className="group rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/20">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 shadow-sm">
                                        <Shield className="h-6 w-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-foreground">Super Admin Portal</h3>
                                        <p className="text-sm text-muted-foreground">Control plane for managing tenants</p>
                                    </div>
                                </div>

                                <div className="space-y-2.5 mb-4 rounded-xl bg-muted/50 p-4">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Mail className="h-4 w-4 text-primary" />
                                        <span className="text-muted-foreground">Email:</span>
                                        <code className="ml-auto rounded-md bg-background px-2 py-0.5 font-mono text-foreground">
                                            superadmin@employeenest.com
                                        </code>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Key className="h-4 w-4 text-primary" />
                                        <span className="text-muted-foreground">Password:</span>
                                        <code className="ml-auto rounded-md bg-background px-2 py-0.5 font-mono text-foreground">
                                            password123
                                        </code>
                                    </div>
                                </div>

                                <div className="border-t border-border pt-4">
                                    <p className="text-xs font-medium text-muted-foreground mb-2">Features to Test:</p>
                                    <ul className="text-sm text-muted-foreground space-y-1">
                                        <li className="flex items-center gap-2">
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Tenant Management (Create/List)
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> System Health Monitoring
                                        </li>
                                    </ul>
                                </div>

                                <Link to="/auth/login" className="block mt-4">
                                    <Button className="w-full gap-2 transition-transform group-hover:scale-[1.01]">
                                        Login as Super Admin
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>
                                </Link>
                            </div>

                            {/* Client Portal */}
                            <div className="group rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/20">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
                                        <Building2 className="h-6 w-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-foreground">Tenant Portal</h3>
                                        <p className="text-sm text-muted-foreground">HR & Employee interactions</p>
                                    </div>
                                </div>

                                <div className="space-y-2.5 mb-4 rounded-xl bg-muted/50 p-4">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Mail className="h-4 w-4 text-accent" />
                                        <span className="text-muted-foreground">Email:</span>
                                        <code className="ml-auto rounded-md bg-background px-2 py-0.5 font-mono text-foreground">
                                            admin@acme.com
                                        </code>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Key className="h-4 w-4 text-accent" />
                                        <span className="text-muted-foreground">Password:</span>
                                        <code className="ml-auto rounded-md bg-background px-2 py-0.5 font-mono text-foreground">
                                            password123
                                        </code>
                                    </div>
                                </div>

                                <div className="border-t border-border pt-4">
                                    <p className="text-xs font-medium text-muted-foreground mb-2">Features to Test:</p>
                                    <ul className="text-sm text-muted-foreground space-y-1">
                                        <li className="flex items-center gap-2">
                                            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Employee Dashboard & Stats
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Attendance & Leave Tracking
                                        </li>
                                    </ul>
                                </div>

                                <Link to="/auth/login" className="block mt-4">
                                    <Button variant="outline" className="w-full gap-2 bg-transparent transition-transform group-hover:scale-[1.01]">
                                        Login as Tenant Admin
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Tech Deep Dive */}
                <section className="border-t border-border py-24" id="tech-deep-dive">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl font-bold text-foreground">Tech Stack Deep Dive</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                Built with modern web technologies for performance and scale.
                            </p>
                        </div>

                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
                                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                                    <Globe className="h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-xl font-semibold">Frontend Architecture</h3>
                                <p className="text-muted-foreground mb-4">
                                    Powered by <strong>React 19</strong> and <strong>Vite</strong> for lightning-fast builds.
                                    Routes are managed via <strong>React Router v7</strong> with route guards for secure access.
                                </p>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ExternalLink className="h-3 w-3" /> apps/web (Main application)
                                    </li>
                                </ul>
                            </Card>

                            <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
                                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-pink-500/10 text-pink-500">
                                    <Palette className="h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-xl font-semibold">Styling System</h3>
                                <p className="text-muted-foreground mb-4">
                                    Utilizing <strong>Tailwind CSS v4</strong> with a custom OKLCH color palette.
                                    Components are built using a compound component pattern for maximum reusability.
                                </p>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ExternalLink className="h-3 w-3" /> src/styles/globals.css
                                    </li>
                                </ul>
                            </Card>

                            <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
                                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                                    <Database className="h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-xl font-semibold">State Management</h3>
                                <p className="text-muted-foreground mb-4">
                                    Global state is handled by <strong>Zustand</strong>.
                                    Auth state, tenant context, and user preferences are persisted efficiently.
                                </p>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ExternalLink className="h-3 w-3" /> src/stores/auth.store.ts
                                    </li>
                                </ul>
                            </Card>

                            <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
                                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
                                    <Lock className="h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-xl font-semibold">Security & Auth</h3>
                                <p className="text-muted-foreground mb-4">
                                    Role-Based Access Control (RBAC) is baked into the core.
                                    <code>AuthGuard</code> and <code>RoleGuard</code> components protect sensitive routes.
                                </p>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ExternalLink className="h-3 w-3" /> src/features/auth
                                    </li>
                                </ul>
                            </Card>

                            <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
                                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                                    <Layout className="h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-xl font-semibold">Project Structure</h3>
                                <p className="text-muted-foreground mb-4">
                                    A <strong>Monorepo</strong> setup using Turborepo.
                                    Shared logic and types live in packages, while the web app consumes them.
                                </p>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ExternalLink className="h-3 w-3" /> packages/contracts
                                    </li>
                                </ul>
                            </Card>

                            <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
                                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-500">
                                    <Code2 className="h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-xl font-semibold">API Integration</h3>
                                <p className="text-muted-foreground mb-4">
                                    Robust integration with the backend using <strong>Axios</strong>.
                                    Features automatic JWT injection via interceptors and global error handling.
                                </p>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ExternalLink className="h-3 w-3" /> src/services/api.client.ts
                                    </li>
                                </ul>
                            </Card>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-border py-8 mt-12 bg-muted/20">
                    <div className="mx-auto max-w-7xl px-4 text-center text-sm text-muted-foreground sm:px-6 lg:px-8">
                        <p>© 2024 Employee Nest. Built for the modern workforce.</p>
                    </div>
                </footer>
            </main>
        </div>
    )
}
