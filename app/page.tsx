"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Trash2, Edit, Eye, EyeOff, Plus, LogOut, Loader2 } from "lucide-react"

import { useToast } from "@/hooks/use-toast"
import {
    signUp,
    getPasswordEntries,
    createPasswordEntry,
    updatePasswordEntry,
    deletePasswordEntry,
} from "./actions"

interface PasswordEntry {
    id: string  
    name: string
    password: string
}

interface User {
    id: string
    username: string
    email: string
}

export default function PasswordManager() {
    const { data: session, status } = useSession() // Use the session hook
    const isAuthenticated = status === "authenticated"

    const [authMode, setAuthMode] = useState<"signin" | "signup">("signin")
    const [authForm, setAuthForm] = useState({ username: "", email: "", password: "", confirmPassword: "" })
    const [showAuthPassword, setShowAuthPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const [entries, setEntries] = useState<PasswordEntry[]>([])
    const [editingId, setEditingId] = useState<string | null>(null)
    const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({})
    const [showFormPassword, setShowFormPassword] = useState(false)
    const [formData, setFormData] = useState({ name: "", password: "" })
    const { toast } = useToast()

    useEffect(() => {
        if (isAuthenticated && session?.user?.id) {
            getPasswordEntries(session.user.id).then(setEntries)
        }
    }, [isAuthenticated, session])

    const handleAuthSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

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
                toast({ title: "Success", description: "Account created! Please sign in.", variant: "success" })
                setAuthMode("signin") // Switch to sign-in form
            }
        } else {
            // Use NextAuth's signIn function
            const result = await signIn("credentials", {
                redirect: false, // Don't redirect, handle result manually
                email: authForm.email,
                password: authForm.password,
            })

            if (result?.error) {
                toast({ title: "Error", description: "Invalid credentials.", variant: "destructive" })
            } else {
                toast({ title: "Success", description: "Signed in successfully!", variant: "success" })
            }
        }

        setAuthForm({ username: "", email: "", password: "", confirmPassword: "" })
        setShowAuthPassword(false)
        setShowConfirmPassword(false)
    }

    const handleSignOut = () => {
        signOut() // Use NextAuth's signOut function
        toast({
            title: "Success",
            description: "Signed out successfully!",
            variant: "success",
        })
    }


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.name.trim() || !formData.password.trim()) {
            toast({
                title: "Error",
                description: "Please fill in both name and password fields.",
                variant: "destructive",
            })
            return
        }

        if (!isAuthenticated || !session?.user?.id) {
            toast({ title: "Error", description: "You must be logged in.", variant: "destructive" })
            return
        }

        try {
            if (editingId) {
                await updatePasswordEntry(editingId, formData)
                setEditingId(null)
                toast({
                    title: "Success",
                    description: "Password entry updated successfully.",
                    variant: "success",
                })
            } else {
                await createPasswordEntry(formData, session.user.id)
                toast({
                    title: "Success",
                    description: "Password entry created successfully.",
                    variant: "success",
                })
            }
            // Refetch entries after submission
            const updatedEntries = await getPasswordEntries(session.user.id)
            setEntries(updatedEntries)
        } catch (error) {
            toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
        }

        setFormData({ name: "", password: "" })
        setShowFormPassword(false)
    }


    const handleEdit = (entry: PasswordEntry) => {
        setFormData({ name: entry.name, password: entry.password })
        setEditingId(entry.id)
    }

    const handleDelete = async (id: string) => {
        if (!isAuthenticated || !session?.user?.id) return
        await deletePasswordEntry(id)
        // Refetch entries after deletion
        const updatedEntries = await getPasswordEntries(session.user.id)
        setEntries(updatedEntries)
        setShowPasswords((prev) => {
            const updated = { ...prev }
            delete updated[id]
            return updated
        })
        toast({
            title: "Success",
            description: "Password entry deleted successfully.",
            variant: "success",
        })
    }


    const togglePasswordVisibility = (id: string) => {
        setShowPasswords((prev) => ({
            ...prev,
            [id]: !prev[id],
        }))
    }

    const cancelEdit = () => {
        setEditingId(null)
        setFormData({ name: "", password: "" })
        setShowFormPassword(false)
    }

    if (status === "loading") {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
                {/* Animated background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 animate-pulse" />

                {/* Floating particles */}
                <div className="absolute inset-0 overflow-hidden">
                    <div
                        className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary/20 rounded-full animate-bounce"
                        style={{ animationDelay: "0s", animationDuration: "2s" }}
                    />
                    <div
                        className="absolute top-1/3 right-1/4 w-1 h-1 bg-accent/30 rounded-full animate-bounce"
                        style={{ animationDelay: "0.5s", animationDuration: "2.5s" }}
                    />
                    <div
                        className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-primary/15 rounded-full animate-bounce"
                        style={{ animationDelay: "1s", animationDuration: "3s" }}
                    />
                    <div
                        className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-accent/25 rounded-full animate-bounce"
                        style={{ animationDelay: "1.5s", animationDuration: "2.2s" }}
                    />
                </div>

                {/* Main loading content */}
                <div className="relative z-10 flex flex-col items-center gap-6">
                    {/* Enhanced spinner with pulsing ring */}
                    <div className="relative">
                        <div className="absolute inset-0 w-16 h-16 border-2 border-primary/20 rounded-full animate-ping" />
                        <div className="relative w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        <Loader2
                            className="absolute inset-0 m-auto h-6 w-6 text-primary animate-spin"
                            style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
                        />
                    </div>

                    {/* Animated text with typewriter effect */}
                    <div className="flex flex-col items-center gap-2">
                        <div className="flex items-center gap-1 text-foreground font-medium">
                            <span className="animate-pulse">Loading session</span>
                            <span className="flex gap-1">
                                <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
                                <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                                <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.4s" }} />
                            </span>
                        </div>

                        {/* Progress bar */}
                        <div className="w-48 h-1 bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-primary to-accent rounded-full animate-pulse"
                                style={{
                                    animation: "loading-progress 2s ease-in-out infinite",
                                    width: "60%",
                                }}
                            />
                        </div>

                        <p className="text-sm text-muted-foreground animate-pulse">Please wait while we prepare your experience</p>
                    </div>
                </div>

                <style jsx>{`
          @keyframes loading-progress {
            0% { width: 0%; }
            50% { width: 70%; }
            100% { width: 60%; }
          }
        `}</style>
            </div>
        )
    }


    if (!isAuthenticated) {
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
                            <form onSubmit={handleAuthSubmit} className="space-y-4">
                                {authMode === "signup" && (
                                    <div className="space-y-2">
                                        <Label htmlFor="username">Username</Label>
                                        <Input
                                            id="username"
                                            type="text"
                                            placeholder="Enter your username"
                                            value={authForm.username}
                                            onChange={(e:any) => setAuthForm((prev) => ({ ...prev, username: e.target.value }))}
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
                                        onChange={(e:any) => setAuthForm((prev) => ({ ...prev, email: e.target.value }))}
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
                                            onChange={(e:any) => setAuthForm((prev) => ({ ...prev, password: e.target.value }))}
                                            className="flex-1"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setShowAuthPassword(!showAuthPassword)}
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
                                                onChange={(e:any) => setAuthForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                                                className="flex-1"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            >
                                                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                                <Button type="submit" className="w-full">
                                    {authMode === "signin" ? "Sign In" : "Sign Up"}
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

    return (
        <div className="min-h-screen bg-background p-4">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div className="text-center space-y-2">
                        <h1 className="text-3xl font-bold">Password Manager</h1>
                        <p className="text-muted-foreground">Welcome back, {session?.user?.username}</p>
                    </div>
                    <Button variant="outline" onClick={handleSignOut}>
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign Out
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5" />
                            {editingId ? "Edit Password Entry" : "Add New Password Entry"}
                        </CardTitle>
                        <CardDescription>
                            {editingId ? "Update the details below" : "Enter the name and password for your new entry"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        id="name"
                                        placeholder="e.g., Gmail, Facebook, Work Email"
                                        value={formData.name}
                                        onChange={(e:any) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="password"
                                            type={showFormPassword ? "text" : "password"}
                                            placeholder="Enter password"
                                            value={formData.password}
                                            onChange={(e:any) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                                            className="flex-1"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setShowFormPassword(!showFormPassword)}
                                        >
                                            {showFormPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button type="submit">{editingId ? "Update Entry" : "Add Entry"}</Button>
                                {editingId && (
                                    <Button type="button" variant="outline" onClick={cancelEdit}>
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Your Password Entries ({entries.length})</h2>

                    {entries.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="text-muted-foreground mb-2">No password entries yet</div>
                                <p className="text-sm text-muted-foreground">Add your first password entry using the form above</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4">
                            {entries.map((entry) => (
                                <Card key={entry.id}>
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1 space-y-2">
                                                <div className="font-medium">{entry.name}</div>
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        type={showPasswords[entry.id] ? "text" : "password"}
                                                        value={entry.password}
                                                        readOnly
                                                        className="font-mono text-sm"
                                                    />
                                                    <Button variant="outline" size="sm" onClick={() => togglePasswordVisibility(entry.id)}>
                                                        {showPasswords[entry.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 ml-4">
                                                <Button variant="outline" size="sm" onClick={() => handleEdit(entry)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="outline" size="sm" onClick={() => handleDelete(entry.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
