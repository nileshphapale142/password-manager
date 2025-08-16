"use client"

import type React from "react"
import { useState } from "react" // Remove useEffect if not needed
import { useSession, signIn } from "next-auth/react"
import LoadingScreen from "@/components/ui/loading"
import { useToast } from "@/hooks/use-toast"
import { signUp } from "./actions"
import AuthForm from "@/components/ui/auth"
import PasswordDashboard from "@/components/ui/dashboard"

export default function PasswordManager() {
    const { status } = useSession()
    const { toast } = useToast()
    const [isAuthLoading, setIsAuthLoading] = useState(false)

    const handleAuthSubmit = async (e: React.FormEvent, authForm: any, authMode: "signin" | "signup") => {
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

                const result = await signUp(authForm)

                if (result.error) {
                    toast({ title: "Error", description: result.error, variant: "destructive" })
                } else if (result.user) {
                    toast({ title: "Success", description: "Account created successfully!", variant: "success" })
                    // Automatically sign in the user after successful sign-up
                    const signInResult = await signIn("credentials", {
                        redirect: false,
                        email: authForm.email,
                        password: authForm.password,
                    })

                    if (signInResult?.error) {
                        toast({ title: "Error", description: "Error signing in after account creation.", variant: "destructive" })
                    }
                }
            } else {
                const result = await signIn("credentials", {
                    redirect: false,
                    email: authForm.email,
                    password: authForm.password,
                })

                if (result?.error) {
                    toast({ title: "Error", description: "Invalid credentials.", variant: "destructive" })
                } else {
                    toast({ title: "Success", description: "Signed in successfully!", variant: "success" })
                }
            }
        } finally {
            setIsAuthLoading(false)
        }
    }

    if (status === "loading") {
        return <LoadingScreen />
    }

    if (status === "authenticated") {
        return <PasswordDashboard />
    }

    return <AuthForm onAuthSubmit={handleAuthSubmit} isLoading={isAuthLoading} />
}