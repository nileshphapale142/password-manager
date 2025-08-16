"use server"

import { PrismaClient } from "@prisma/client"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"
import { encrypt, decrypt } from "@/lib/crypto"

const prisma = new PrismaClient()

// User Actions
export async function signUp(formData: any) {
    const { username, email, password } = formData

    const existingUser = await prisma.user.findFirst({
        where: { OR: [{ email }, { username }] },
    })

    if (existingUser) {
        return { error: "User with this email or username already exists." }
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
        data: {
            username,
            email,
            password: hashedPassword,
        },
    })

    return { user }
}

export async function signIn(formData: any) {
    const { email, password } = formData

    const user = await prisma.user.findFirst({
        where: { OR: [{ email: email }, { username: email }] },
    })

    if (!user) {
        return { error: "Invalid credentials." }
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return { error: "Invalid credentials." }
    }

    return { user }
}

// Password Entry Actions
export async function getPasswordEntries(userId: string) {
    if (!userId) return []
    const entries = await prisma.password.findMany({
        where: { userId },
        orderBy: { name: "asc" },
    })

    // Decrypt passwords before sending to client
    return entries.map((entry) => {
        // This assumes your 'iv' column stores both iv and authTag, separated by a colon.
        // Let's adjust the schema and encryption logic for that.
        const [iv, authTag] = entry.iv.split(":")
        const decryptedPassword = decrypt({ iv, authTag, content: entry.password })
        return { ...entry, password: decryptedPassword }
    })
}

export async function createPasswordEntry(formData: any, userId: string) {
    const { name, password } = formData
    const encrypted = encrypt(password)

    await prisma.password.create({
        data: {
            name,
            password: encrypted.content,
            iv: `${encrypted.iv}:${encrypted.authTag}`, // Store IV and AuthTag together
            userId,
        },
    })
    revalidatePath("/")
}

export async function updatePasswordEntry(id: string, formData: any) {
    const { name, password } = formData
    const encrypted = encrypt(password)

    await prisma.password.update({
        where: { id },
        data: {
            name,
            password: encrypted.content,
            iv: `${encrypted.iv}:${encrypted.authTag}`, // Store IV and AuthTag together
        },
    })
    revalidatePath("/")
}


export async function deletePasswordEntry(id: string) {
    await prisma.password.delete({
        where: { id },
    })
    revalidatePath("/")
}