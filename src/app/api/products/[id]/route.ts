import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbGetProductByIdOrSlug, dbUpdateProduct } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/security";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await dbGetProductByIdOrSlug(id);
    if (!product) {
      return NextResponse.json({ error: "Componente no encontrado." }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: "Error consultando el componente." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const cookieStore = await cookies();
    const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (!session) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }
    if (session.role !== "TECHNICIAN" && session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Solo Técnicos o Administradores pueden modificar inventario." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const updated = await dbUpdateProduct(id, {
      stock: body.stock !== undefined ? Number(body.stock) : undefined,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      toggleActive: Boolean(body.toggleActive),
    });
    if (!updated) {
      return NextResponse.json({ error: "Componente no encontrado." }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: "Error actualizando el componente." }, { status: 500 });
  }
}
