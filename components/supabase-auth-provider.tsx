"use client"

import { createContext, useContext, useEffect, useState } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { getServerSession } from "@/lib/supabase/session"

type SafeUser = {
    id: string
    email: string | undefined
    username: string | undefined
    isAuthenticated: boolean
} | null

type SupabaseContextType = {
    supabase: SupabaseClient
    user: SafeUser
    isLoading: boolean
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined)

export default function SupabaseProvider({ children }: { children: React.ReactNode }) {
    const [supabase] = useState(() => createClient())
    const [user, setUser] = useState<SafeUser>(null)
    const [isLoading, setIsLoading] = useState(true)

    const updateUserFromServer = async () => {
        try {
            const serverUser = await getServerSession()
            console.log('Server session result:', serverUser) // Debug log
            setUser(serverUser)
        } catch (error) {
            console.error('Error getting server session:', error)
            setUser(null)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        updateUserFromServer()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth state change:', event, session?.user?.id) // Debug log
            if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
                // Add a small delay to ensure cookies are set
                setTimeout(() => {
                    updateUserFromServer()
                }, 100)
            }
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [supabase])

    return (
        <SupabaseContext.Provider value={{ supabase, user, isLoading }}>
            {children}
        </SupabaseContext.Provider>
    )
}

export const useSupabase = () => {
    const context = useContext(SupabaseContext)
    if (context === undefined) {
        throw new Error("useSupabase must be used within a SupabaseProvider")
    }
    return context
}