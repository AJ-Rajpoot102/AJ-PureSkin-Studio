// auth.ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { NextAuthConfig } from "next-auth";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";

// Define our own role type instead of importing from Prisma
// Adjust the union if you know exact roles, e.g. "ADMIN" | "CUSTOMER"
type AppRole = string;

// ✅ Extend next-auth types (only "next-auth", NOT "next-auth/jwt")
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string | null;
      email: string;
      role: AppRole;
    };
  }

  interface User {
    id: string;
    name: string | null;
    email: string;
    role: AppRole;
  }
}

// Main NextAuth config
export const authConfig = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // ✅ Safety check so TS is happy
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing email or password");
        }

        // ✅ Cast to string, then normalize
        const email = String(credentials.email).toLowerCase().trim();
        const password = String(credentials.password);

        // ✅ Find user
        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.passwordHash) {
          throw new Error("Invalid email or password");
        }

        // ✅ Check password with bcryptjs
        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        // ✅ Minimal user object (goes into JWT)
        return {
          id: user.id,
          name: user.name ?? null,
          email: user.email,
          // we just treat DB role as string for TS purposes
          role: (user as any).role as AppRole,
        };
      },
    }),
  ],
  callbacks: {
    // Put role into JWT token (we just treat token as any to avoid extra TS setup)
    async jwt({ token, user }) {
      if (user) {
        (token as any).role = (user as any).role;
      }
      return token;
    },

    // Put id + role into session.user
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as any).id = token.sub;
      }
      if (session.user && (token as any).role) {
        (session.user as any).role = (token as any).role as AppRole;
      }
      return session;
    },
  },
  // trustHost: true, // uncomment if needed on Vercel with custom domain
} satisfies NextAuthConfig;

// Export helpers for app router
export const { auth, handlers, signIn, signOut } = NextAuth(authConfig);
