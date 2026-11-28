import { NextResponse } from "next/server";
import { dbRegisterUser, dbRecordAnalyticsEvent } from "@/lib/db";
import { getSessionCookieConfig, signSessionToken } from "@/lib/security";
import { UserRole } from "@/types/domain";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const role = (body.role as UserRole) || "BUYER";
    const acceptedTerms = Boolean(body.acceptedTerms);

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Completa tu nombre y un correo electrónico válido." },
        { status: 400 }
      );
    }

    const result = await dbRegisterUser({
      name,
      email,
      password,
      role,
      acceptedTerms,
    });

    if (!result.user) {
      return NextResponse.json(
        { error: result.error || "No se pudo completar el registro." },
        { status: 400 }
      );
    }

    await dbRecordAnalyticsEvent({
      eventName: "sign_up",
      path: "/acceso",
      metadata: { role: result.user.role },
    });

    const token = signSessionToken({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
    });

    const res = NextResponse.json({ user: result.user }, { status: 201 });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch {
    return NextResponse.json({ error: "Error creando la cuenta." }, { status: 500 });
  }
}
