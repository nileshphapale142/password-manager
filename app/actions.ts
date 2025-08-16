"use server"


import { revalidatePath } from "next/cache"
import { encrypt, decrypt } from "@/lib/crypto"
import { createSupabaseServerClient } from "@/lib/supabase/server"


interface PasswordFormData {
    name: string
    password: string
}

// Fetches and decrypts password entries for the currently authenticated user
export async function getPasswordEntries() {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error("User not authenticated.")
    }

    const { data: entries, error } = await supabase
        .from("Password")
        .select("id, name, password, iv")
        .eq("userId", user.id) // This should work if userId references auth.users

    if (error) {
        throw new Error(error.message)
    }

    // Decrypt password before sending to the client
    return entries.map((entry) => {
        const [iv, authTag] = entry.iv.split(":")
        const decryptedPassword = decrypt({ iv, authTag, content: entry.password })
        return { id: entry.id, name: entry.name, password: decryptedPassword }
    })
}

// Creates a new, encrypted password entry
export async function createPasswordEntry(formData: PasswordFormData) {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error("User not authenticated.")
    }

    const { name, password } = formData
    const encrypted = encrypt(password)

    const { error } = await supabase.from("Password").insert({
        id: crypto.randomUUID(),
        name,
        password: encrypted.content,
        iv: `${encrypted.iv}:${encrypted.authTag}`,
        userId: user.id, // This is the Supabase Auth user ID
    })

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath("/")
}

// Updates an existing password entry
export async function updatePasswordEntry(id: string, formData: PasswordFormData) {
    const supabase = await createSupabaseServerClient()
    const { name, password } = formData
    const encrypted = encrypt(password)

    const { error } = await supabase
        .from("Password")
        .update({
            name,
            password: encrypted.content,
            iv: `${encrypted.iv}:${encrypted.authTag}`,
        })
        .eq("id", id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath("/")
}

// Deletes a password entry
export async function deletePasswordEntry(id: string) {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.from("Password").delete().eq("id", id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath("/")
}