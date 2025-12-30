import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'
import type { LoginResponse, User } from '@employee-nest/contracts'

interface AuthState {
    accessToken: string | null
    refreshToken: string | null
    user: User | null
    isAuthenticated: boolean

    // Actions
    login: (response: LoginResponse) => void
    logout: () => void
    updateUser: (user: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
    devtools(
        persist(
            (set) => ({
                accessToken: null,
                refreshToken: null,
                user: null,
                isAuthenticated: false,

                login: (response) =>
                    set({
                        accessToken: response.accessToken,
                        refreshToken: response.refreshToken,
                        user: response.user,
                        isAuthenticated: true,
                    }),

                logout: () =>
                    set({
                        accessToken: null,
                        refreshToken: null,
                        user: null,
                        isAuthenticated: false,
                    }),

                updateUser: (userData) =>
                    set((state) => ({
                        user: state.user ? { ...state.user, ...userData } : null,
                    })),
            }),
            { name: 'auth-store' }
        ),
        { name: 'Auth Store' }
    )
)
