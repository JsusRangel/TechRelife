import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  dbCreateWorkshop,
  dbGetAllWorkshops,
  dbGetApprovedWorkshops,
  dbLinkWorkshopToUser,
} from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/security";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "1";
    const workshops = includeAll
      ? await dbGetAllWorkshops()
      : await dbGetApprovedWorkshops();
    return NextResponse.json({ workshops });
  } catch {
    return NextResponse.json({ error: "Error cargando talleres." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (!session) {
      return NextResponse.json(
        { error: "Debes iniciar sesión como Técnico para registrar un taller." },
        { status: 401 }
      );
    }
    if (session.role !== "TECHNICIAN" && session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Solo cuentas con rol Técnico o Administrador pueden registrar talleres." },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.name || !body.address || !body.credentialsNote) {
      return NextResponse.json(
        { error: "Completa el nombre, dirección y nota de credenciales del taller." },
        { status: 400 }
      );
    }

    const created = await dbCreateWorkshop({
      name: String(body.name).trim(),
      technicianName: String(body.technicianName || "Técnico Responsable").trim(),
      neighborhood: body.neighborhood || "Centro",
      address: String(body.address).trim(),
      phone: body.phone ? String(body.phone).trim() : undefined,
      whatsapp: body.whatsapp ? String(body.whatsapp).trim() : undefined,
      bio: String(body.bio || "").trim(),
      credentialsNote: String(body.credentialsNote).trim(),
      specialties: Array.isArray(body.specialties) ? body.specialties : [],
      serviceIds: Array.isArray(body.serviceIds)
        ? body.serviceIds
        : ["srv-diag-01", "srv-maint-02", "srv-repot-03"],
      planType: body.planType || "EARLY_ADOPTER",
    });

    await dbLinkWorkshopToUser(session.userId, created.id);

    return NextResponse.json({ workshop: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error registrando el taller." }, { status: 500 });
  }
}
