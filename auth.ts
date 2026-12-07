import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

type AppRole = string;
declare module "next-auth" {
  interface Session {
    user: { id: string; name: string | null; email: string; role: AppRole };
  }
  interface User { id: string; name: string | null; email: string; role: AppRole; }
}


export const authConfig = {
  adapter: PrismaAdapter(prisma) as NextAuthConfig["adapter"],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [Credentials({
    name: "Credentials",
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
    async authorize(credentials) {
      if (typeof credentials?.email !== "string" || typeof credentials.password !== "string") return null;
      const user = await prisma.user.findUnique({ where: { email: credentials.email.trim().toLowerCase() } });
      if (!user?.passwordHash || !await bcrypt.compare(credentials.password, user.passwordHash)) return null;
      return { id: user.id, name: user.name, email: user.email, role: user.role };
    },
  })],
  callbacks: {
    async jwt({ token, user }) { if (user) token.role = user.role; return token; },
    async session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      if (typeof token.role === "string") session.user.role = token.role;
      return session;
    },
  },
} satisfies NextAuthConfig;

export const { auth, handlers, signIn, signOut } = NextAuth(authConfig);
