import { NextResponse } from "next/server";
import { dbGetDemoUserByRole } from "@/lib/db";
import { getSessionCookieConfig, signSessionToken } from "@/lib/security";
import { UserRole } from "@/types/domain";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const role: UserRole =
      body.role === "ADMIN" || body.role === "TECHNICIAN" ? body.role : "BUYER";

    const user = await dbGetDemoUserByRole(role);
    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const res = NextResponse.json({ user });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch {
    return NextResponse.json({ error: "Error activando sesión demo." }, { status: 500 });
  }
}
