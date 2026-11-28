import { NextResponse } from "next/server";
import { dbAuthenticateUser } from "@/lib/db";
import { getSessionCookieConfig, signSessionToken } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Ingresa tu correo electrónico y contraseña." },
        { status: 400 }
      );
    }

    const result = await dbAuthenticateUser(email, password);
    if (!result.user) {
      return NextResponse.json(
        { error: result.error || "Credenciales inválidas." },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
    });

    const res = NextResponse.json({ user: result.user });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch {
    return NextResponse.json({ error: "Error procesando el inicio de sesión." }, { status: 500 });
  }
}
