// src/app/context/AuthContext.tsx
'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'

interface User {
    id: string
    name: string
    email: string
    role: string
    profilePicture?: string | null
    authProvider?: string
}

interface AuthContextType {
    user: User | null
    isLoading: boolean
    checkAuth: () => Promise<boolean>
    logout: () => void
    loginWithGoogle: (idToken: string, role: 'student' | 'instructor') => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ── Storage key helpers ────────────────────────────────────────────────────
// Keeps student and instructor tokens separate so both can be active at once
// in different browser tabs (same behaviour as before Google auth).
const TOKEN_KEY = {
    student:    'student_token',
    instructor: 'instructor_token',
} as const

const DATA_KEY = {
    student:    'student_data',
    instructor: 'instructor_data',
} as const

function getStoredToken(): string | null {
    // Check both keys; prefer whichever is present
    return (
        localStorage.getItem(TOKEN_KEY.student) ||
        localStorage.getItem(TOKEN_KEY.instructor) ||
        null
    )
}

function storeSession(role: 'student' | 'instructor', token: string, user: User) {
    const tKey = role === 'student' ? TOKEN_KEY.student : TOKEN_KEY.instructor
    const dKey = role === 'student' ? DATA_KEY.student : DATA_KEY.instructor
    localStorage.setItem(tKey, token)
    localStorage.setItem(dKey, JSON.stringify(user))
}

function clearSession() {
    Object.values(TOKEN_KEY).forEach(k => localStorage.removeItem(k))
    Object.values(DATA_KEY).forEach(k => localStorage.removeItem(k))
}

// ── Provider ───────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser]         = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const router   = useRouter()
    const pathname = usePathname()

    // ── Verify current token with backend ──────────────────────────────────
    const checkAuth = async (): Promise<boolean> => {
        const token = getStoredToken()

        if (!token) {
            setUser(null)
            setIsLoading(false)
            return false
        }

        try {
            const response = await fetch('http://localhost:3000/api/verify', {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (response.ok) {
                const data = await response.json()
                setUser(data.user)
                return true
            } else {
                clearSession()
                setUser(null)
                return false
            }
        } catch {
            clearSession()
            setUser(null)
            return false
        } finally {
            setIsLoading(false)
        }
    }

    // ── Google login ───────────────────────────────────────────────────────
    // Call this with the idToken you receive from Google's JS SDK / @react-oauth/google
    const loginWithGoogle = async (
        idToken: string,
        role: 'student' | 'instructor'
    ): Promise<{ success: boolean; error?: string }> => {
        try {
            const response = await fetch('http://localhost:3000/api/auth/google', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ idToken, role })
            })

            const data = await response.json()

            if (response.ok) {
                storeSession(role, data.token, data.user)
                setUser(data.user)
                return { success: true }
            } else {
                return { success: false, error: data.error || 'Google authentication failed' }
            }
        } catch {
            return { success: false, error: 'Network error. Please try again.' }
        }
    }

    // ── Logout ─────────────────────────────────────────────────────────────
    const logout = () => {
        clearSession()
        setUser(null)
        router.push('/login')
    }

    useEffect(() => {
        checkAuth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname])

    return (
        <AuthContext.Provider value={{ user, isLoading, checkAuth, logout, loginWithGoogle }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}