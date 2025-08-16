"use server"

import { PrismaClient } from "@prisma/client"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"
import crypto from "crypto"

const prisma = new PrismaClient()

// --- Encryption Setup ---
const algorithm = "aes-256-gcm"
const secretKey = process.env.ENCRYPTION_KEY

if (!secretKey || secretKey.length !== 64) {
    throw new Error("ENCRYPTION_KEY environment variable must be a 64-character hex string.")
}

const key = Buffer.from(secretKey, "hex")

function encrypt(text: string) {
    const iv = crypto.randomBytes(16)
    const cipher = crypto.createCipheriv(algorithm, key, iv)
    const encrypted = Buffer.concat([cipher.update(text), cipher.final()])
    const authTag = cipher.getAuthTag()
    return {
        iv: iv.toString("hex"),
        content: encrypted.toString("hex"),
        authTag: authTag.toString("hex"),
    }
}

function decrypt(hash: { iv: string; content: string; authTag: string }) {
    const decipher = crypto.createDecipheriv(algorithm, key, Buffer.from(hash.iv, "hex"))
    decipher.setAuthTag(Buffer.from(hash.authTag, "hex"))
    const decrypted = Buffer.concat([decipher.update(Buffer.from(hash.content, "hex")), decipher.final()])
    return decrypted.toString()
}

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