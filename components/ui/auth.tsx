"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, Loader2 } from "lucide-react" // Add Loader2


interface AuthFormData {
    username: string
    email: string
    password: string
    confirmPassword: string
}
interface AuthFormProps {
    onAuthSubmit: (e: React.FormEvent, authForm: AuthFormData, authMode: "signin" | "signup") => Promise<void>
    isLoading: boolean // Add this prop
}



export default function AuthForm({ onAuthSubmit, isLoading }: AuthFormProps) {
    const [authMode, setAuthMode] = useState<"signin" | "signup">("signin")
    const [authForm, setAuthForm] = useState<AuthFormData>({ username: "", email: "", password: "", confirmPassword: "" })
    const [showAuthPassword, setShowAuthPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        onAuthSubmit(e, authForm, authMode)
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold">Password Manager</h1>
                    <p className="text-muted-foreground">Secure access to your password vault</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>{authMode === "signin" ? "Sign In" : "Sign Up"}</CardTitle>
                        <CardDescription>
                            {authMode === "signin"
                                ? "Enter your credentials to access your passwords"
                                : "Create a new account to start managing your passwords"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {authMode === "signup" && (
                                <div className="space-y-2">
                                    <Label htmlFor="username">Username</Label>
                                    <Input
                                        id="username"
                                        type="text"
                                        placeholder="Enter your username"
                                        value={authForm.username}
                                        onChange={(e) => setAuthForm((prev) => ({ ...prev, username: e.target.value }))}
                                        disabled={isLoading}
                                    />
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="email">{authMode === "signin" ? "Email or Username" : "Email"}</Label>
                                <Input
                                    id="email"
                                    type={authMode === "signin" ? "text" : "email"}
                                    placeholder={authMode === "signin" ? "Enter your email or username" : "Enter your email"}
                                    value={authForm.email}
                                    onChange={(e) => setAuthForm((prev) => ({ ...prev, email: e.target.value }))}
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="auth-password">Password</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="auth-password"
                                        type={showAuthPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={authForm.password}
                                        onChange={(e) => setAuthForm((prev) => ({ ...prev, password: e.target.value }))}
                                        className="flex-1"
                                        disabled={isLoading}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowAuthPassword(!showAuthPassword)}
                                        disabled={isLoading}
                                    >
                                        {showAuthPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>
                            {authMode === "signup" && (
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-password">Confirm Password</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="confirm-password"
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="Confirm your password"
                                            value={authForm.confirmPassword}
                                            onChange={(e) => setAuthForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                                            className="flex-1"
                                            disabled={isLoading}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            disabled={isLoading}
                                        >
                                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                            )}
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {authMode === "signin" ? "Signing In..." : "Signing Up..."}
                                    </>
                                ) : (
                                    authMode === "signin" ? "Sign In" : "Sign Up"
                                )}
                            </Button>
                        </form>

                        <div className="mt-4 text-center">
                            <Button
                                variant="link"
                                onClick={() => {
                                    setAuthMode(authMode === "signin" ? "signup" : "signin")
                                    setAuthForm({ username: "", email: "", password: "", confirmPassword: "" })
                                    setShowAuthPassword(false)
                                    setShowConfirmPassword(false)
                                }}
                                disabled={isLoading}
                            >
                                {authMode === "signin" ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}