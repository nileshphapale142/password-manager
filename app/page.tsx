"use client"

import type React from "react"
import { useState } from "react" // Remove useEffect if not needed
import LoadingScreen from "@/components/ui/loading"
import { useToast } from "@/hooks/use-toast"
import AuthForm from "@/components/ui/auth"
import PasswordDashboard from "@/components/ui/dashboard"
import { useSupabase } from "@/components/supabase-auth-provider"

interface AuthFormData {
    username: string
    email: string
    password: string
    confirmPassword: string
}


export default function PasswordManager() {
    const { user, supabase, isLoading: isSessionLoading } = useSupabase()

    const { toast } = useToast()
    const [isAuthLoading, setIsAuthLoading] = useState(false)

    const handleAuthSubmit = async (e: React.FormEvent, authForm: AuthFormData, authMode: "signin" | "signup") => {
        e.preventDefault()
        setIsAuthLoading(true)

        try {
            if (authMode === "signup") {
                if (
                    !authForm.username.trim() ||
                    !authForm.email.trim() ||
                    !authForm.password.trim() ||
                    !authForm.confirmPassword.trim()
                ) {
                    toast({ title: "Error", description: "Please fill in all fields.", variant: "destructive" })
                    return
                }
                if (authForm.password !== authForm.confirmPassword) {
                    toast({ title: "Error", description: "Passwords do not match.", variant: "destructive" })
                    return
                }


                const { error } = await supabase.auth.signUp({
                    email: authForm.email,
                    password: authForm.password,
                    options: {
                        // You can pass additional user metadata here
                        data: {
                            username: authForm.username,
                        },
                    },
                })


                if (error) {
                    toast({ title: "Sign-up Error", description: error.message, variant: "destructive" })
                } else {
                    toast({ title: "Success", description: "Account created! Please check your email to verify.", variant: "success" })
                }
            } else {
                // Sign-in logic
                if (!authForm.email.trim() || !authForm.password.trim()) {
                    toast({ title: "Error", description: "Please fill in all fields.", variant: "destructive" })
                    return
                }

                const { error } = await supabase.auth.signInWithPassword({
                    email: authForm.email,
                    password: authForm.password,
                })

                if (error) {
                    toast({ title: "Sign-in Error", description: "Invalid credentials.", variant: "destructive" })
                } else {
                    toast({ title: "Success", description: "Signed in successfully!", variant: "success" })
                }
            }
        } finally {
            setIsAuthLoading(false)
        }
    }

    if (isSessionLoading) {
        return <LoadingScreen />
    }

    if (user?.isAuthenticated) {
        return <PasswordDashboard />
    }

    return <AuthForm onAuthSubmit={handleAuthSubmit} isLoading={isAuthLoading} />
}