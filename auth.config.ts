/* eslint-disable @typescript-eslint/no-explicit-any */
// auth.config.ts
import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login", // we'll create /login later
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      // runs when JWT is created/updated
      if (user) {
        token.role = (user as any).role ?? "USER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).role = (token as any).role ?? "USER";
      }
      return session;
    },
  },
  providers: [], // we’ll add Credentials in auth.ts
} satisfies NextAuthConfig;
