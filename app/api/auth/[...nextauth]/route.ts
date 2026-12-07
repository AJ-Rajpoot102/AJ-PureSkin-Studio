// app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/auth";

export const runtime = "nodejs"; // required for bcrypt/Prisma
export const { GET, POST } = handlers;
