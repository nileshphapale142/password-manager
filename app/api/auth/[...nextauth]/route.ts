import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

export const authOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email or Username", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials.password) {
                    return null
                }

                const user = await prisma.user.findFirst({
                    where: {
                        OR: [{ email: credentials.email }, { username: credentials.email }],
                    },
                })

                if (!user) {
                    return null
                }

                const isPasswordValid = await bcrypt.compare(credentials.password, user.password)

                if (!isPasswordValid) {
                    return null
                }

                // Return user object without the password
                return {
                    id: user.id,
                    email: user.email,
                    username: user.username,
                }
            },
        }),
    ],
    session: {
        strategy: "jwt" as const,
        maxAge: 24 * 60 * 60,
    },
    callbacks: {
        async jwt({ token, user }: any) {
            // Add user id and username to the token
            if (user) {
                token.id = user.id
                token.username = user.username
            }
            return token
        },
        async session({ session, token }: any) {
            // Add user id and username to the session
            if (session.user) {
                session.user.id = token.id
                session.user.username = token.username
            }
            return session
        },
    },
    // pages: {
    //     signIn: "/",
    //     signOut: "/" // Redirect to home page for sign-in
    // },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }