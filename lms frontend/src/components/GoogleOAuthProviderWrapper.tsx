// src/components/GoogleOAuthProviderWrapper.tsx
// Wraps children with @react-oauth/google's GoogleOAuthProvider.
// Import this in your root layout.tsx so all pages can use Google auth.
'use client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { ReactNode } from 'react'

interface Props {
    children: ReactNode
}

export default function GoogleOAuthProviderWrapper({ children }: Props) {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

    if (!clientId) {
        // In production a missing client ID is a hard error.
        // In development log a warning so the rest of the app still renders.
        console.warn(
            '[GoogleOAuthProviderWrapper] NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set. ' +
            'Google Sign-In will not work.'
        )
    }

    return (
        <GoogleOAuthProvider clientId={clientId ?? ''}>
            {children}
        </GoogleOAuthProvider>
    )
}