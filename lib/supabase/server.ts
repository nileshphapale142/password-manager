import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

// Helper function to create a server-side Supabase client
export const createSupabaseServerClient = async () => {
    const cookieStore = await cookies()

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!, // Changed from SUPABASE_URL
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, // Changed from SUPABASE_ANON_KEY
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll()
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        )
                    } catch {
                        // The `setAll` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
            },
        }
    )
}