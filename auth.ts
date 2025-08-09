import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/prisma"
import { isEmailWhitelisted } from "./lib/auth-utils"

export const { handlers, signIn, signOut, auth } = NextAuth({
    adapter: PrismaAdapter(prisma),
    providers: [Google],
    callbacks: {
        async signIn({ user, account, profile }) {
            // Only check whitelist for OAuth sign-ins (not for credential sign-ins during the flow)
            if (account?.provider && user?.email) {
                if (!isEmailWhitelisted(user.email)) {
                    console.log(`Access denied for email: ${user.email}`)
                    return false // This will redirect to error page
                }
            }
            return true
        },
        async session({ session }) {
            return session
        },
    },
    // pages: {
    //     error: '/auth/error', // Optional: create a custom error page
    // },
})