import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbGetWorkshopByIdOrSlug, dbUpdateWorkshopStatus } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/security";
import { WorkshopVerificationStatus } from "@/types/domain";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const workshop = await dbGetWorkshopByIdOrSlug(id);
    if (!workshop) {
      return NextResponse.json({ error: "Taller no encontrado." }, { status: 404 });
    }
    return NextResponse.json({ workshop });
  } catch {
    return NextResponse.json({ error: "Error consultando el taller." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const cookieStore = await cookies();
    const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (!session) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Solo un Administrador puede aprobar o rechazar talleres." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const status = body.status as WorkshopVerificationStatus;
    if (!["PENDING", "APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Estado de verificación inválido." }, { status: 400 });
    }

    const updated = await dbUpdateWorkshopStatus(
      id,
      status,
      body.rejectionReason ? String(body.rejectionReason).trim() : undefined
    );
    if (!updated) {
      return NextResponse.json({ error: "Taller no encontrado." }, { status: 404 });
    }
    return NextResponse.json({ workshop: updated });
  } catch {
    return NextResponse.json({ error: "Error actualizando el taller." }, { status: 500 });
  }
}
