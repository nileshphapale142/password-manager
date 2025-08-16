"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { useSupabase } from "@/components/supabase-auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Trash2, Edit, Eye, EyeOff, Plus, LogOut } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
    getPasswordEntries,
    createPasswordEntry,
    updatePasswordEntry,
    deletePasswordEntry,
} from "@/app/actions"

interface PasswordEntry {
    id: string
    name: string
    password: string
}

export default function PasswordDashboard() {
    const { user, supabase } = useSupabase()
    const { toast } = useToast()

    const [entries, setEntries] = useState<PasswordEntry[]>([])
    const [editingId, setEditingId] = useState<string | null>(null)
    const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({})
    const [showFormPassword, setShowFormPassword] = useState(false)
    const [formData, setFormData] = useState({ name: "", password: "" })

    const fetchEntries = useCallback(async () => {
        try {
            const fetchedEntries = await getPasswordEntries()
            setEntries(fetchedEntries)
        } catch (error) {
            const message = error instanceof Error ? error.message : "Could not fetch entries."
            toast({ title: "Error", description: message, variant: "destructive" })
        }
    }, [toast])

    useEffect(() => {
        if (user) {
            fetchEntries()
        }
    }, [user, fetchEntries])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        toast({ title: "Success", description: "Signed out successfully!", variant: "success" })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.name.trim() || !formData.password.trim()) {
            toast({ title: "Error", description: "Please fill in all fields.", variant: "destructive" })
            return
        }

        try {
            if (editingId) {
                await updatePasswordEntry(editingId, formData)
                toast({ title: "Success", description: "Entry updated.", variant: "success" })
            } else {
                await createPasswordEntry(formData)
                toast({ title: "Success", description: "Entry created.", variant: "success" })
            }
            await fetchEntries() // Re-fetch data after mutation
            cancelEdit()
        } catch (error) {
            const message = error instanceof Error ? error.message : "An unexpected error occurred."
            toast({ title: "Error", description: message, variant: "destructive" })
        }
    }

    const handleEdit = (entry: PasswordEntry) => {
        setFormData({ name: entry.name, password: entry.password })
        setEditingId(entry.id)
    }

    const handleDelete = async (id: string) => {
        try {
            await deletePasswordEntry(id)
            await fetchEntries() // Re-fetch data after mutation
            setShowPasswords((prev) => {
                const updated = { ...prev }
                delete updated[id]
                return updated
            })
            toast({ title: "Success", description: "Entry deleted.", variant: "success" })
        } catch (error) {
            const message = error instanceof Error ? error.message : "Could not delete entry."
            toast({ title: "Error", description: message, variant: "destructive" })
        }
    }

    const togglePasswordVisibility = (id: string) => {
        setShowPasswords((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    const cancelEdit = () => {
        setEditingId(null)
        setFormData({ name: "", password: "" })
        setShowFormPassword(false)
    }

    return (
        <div className="min-h-screen bg-background p-4">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div className="text-center space-y-2">
                        <h1 className="text-3xl font-bold">Password Manager</h1>
                        <p className="text-muted-foreground">Welcome back, {user?.username || user?.email}</p>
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
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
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
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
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