import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { TenantHydrationResponse, TenantSettings } from '@employee-nest/contracts'

interface TenantState {
    tenant: TenantHydrationResponse['tenant'] | null
    settings: TenantSettings | null
    features: string[]
    limits: TenantHydrationResponse['limits'] | null
    isHydrated: boolean

    // Actions
    hydrate: (data: TenantHydrationResponse) => void
    clear: () => void
}

export const useTenantStore = create<TenantState>()(
    devtools(
        (set) => ({
            tenant: null,
            settings: null,
            features: [],
            limits: null,
            isHydrated: false,

            hydrate: (data) =>
                set({
                    tenant: data.tenant,
                    settings: data.settings,
                    features: data.features,
                    limits: data.limits,
                    isHydrated: true,
                }),

            clear: () =>
                set({
                    tenant: null,
                    settings: null,
                    features: [],
                    limits: null,
                    isHydrated: false,
                }),
        }),
        { name: 'Tenant Store' }
    )
)
