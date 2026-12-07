import { NextResponse, type NextRequest } from "next/server";
import { getSetupIssues } from "./scripts/setup-config.cjs";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/setup" || !getSetupIssues().length) return NextResponse.next();
  if (request.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ code: "SETUP_REQUIRED", message: "Store setup is incomplete. Open /setup and follow the instructions." }, { status: 503 });
  return NextResponse.redirect(new URL("/setup", request.url));
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"] };
