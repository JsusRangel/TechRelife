import { NextResponse } from "next/server";
import { dbGetWorkshopByIdOrSlug, dbUpdateWorkshopStatus } from "@/lib/db";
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
