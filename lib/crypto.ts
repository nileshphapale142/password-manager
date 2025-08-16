import crypto from "crypto"

const algorithm = "aes-256-gcm"
const secretKey = process.env.ENCRYPTION_KEY

// This check ensures the key is loaded correctly.
if (!secretKey || secretKey.length !== 64) {
    throw new Error("ENCRYPTION_KEY environment variable must be a 64-character hex string.")
}

const key = Buffer.from(secretKey, "hex")

/**
 * Encrypts a plain text string.
 * @param text The text to encrypt.
 * @returns An object containing the iv, authTag, and encrypted content.
 */
export function encrypt(text: string) {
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

/**
 * Decrypts an encrypted hash.
 * @param hash An object containing the iv, authTag, and encrypted content.
 * @returns The decrypted plain text string.
 */
export function decrypt(hash: { iv: string; content: string; authTag: string }) {
    const decipher = crypto.createDecipheriv(algorithm, key, Buffer.from(hash.iv, "hex"))
    decipher.setAuthTag(Buffer.from(hash.authTag, "hex"))
    const decrypted = Buffer.concat([decipher.update(Buffer.from(hash.content, "hex")), decipher.final()])
    return decrypted.toString()
}