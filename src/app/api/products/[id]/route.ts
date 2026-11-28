import { NextResponse } from "next/server";
import { dbGetProductByIdOrSlug, dbUpdateProduct } from "@/lib/db";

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
