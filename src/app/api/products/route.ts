import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  dbCreateProduct,
  dbGetAllProducts,
  dbGetProductsByWorkshopId,
  dbGetPublicProducts,
  dbGetUserById,
  dbGetWorkshopByIdOrSlug,
} from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/security";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const workshopId = searchParams.get("workshopId");
    const includeAll = searchParams.get("all") === "1";

    if (workshopId) {
      const products = await dbGetProductsByWorkshopId(workshopId);
      return NextResponse.json({ products });
    }
    if (includeAll) {
      const products = await dbGetAllProducts();
      return NextResponse.json({ products });
    }
    const products = await dbGetPublicProducts();
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Error cargando productos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (!session) {
      return NextResponse.json({ error: "Debes iniciar sesión para publicar." }, { status: 401 });
    }
    if (session.role !== "TECHNICIAN" && session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Solo Técnicos verificados pueden publicar componentes." },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.workshopId || !body.title || !body.brand) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios del componente." },
        { status: 400 }
      );
    }

    if (session.role === "TECHNICIAN") {
      const dbUser = await dbGetUserById(session.userId);
      if (dbUser?.workshopId && dbUser.workshopId !== body.workshopId) {
        return NextResponse.json(
          { error: "No puedes publicar componentes en un taller que no te pertenece." },
          { status: 403 }
        );
      }
    }

    // US-02 / US-05 server enforcement: only approved workshops can publish
    const workshop = await dbGetWorkshopByIdOrSlug(body.workshopId);
    if (!workshop || workshop.verificationStatus !== "APPROVED") {
      return NextResponse.json(
        { error: "El taller debe estar verificado y aprobado para publicar componentes." },
        { status: 403 }
      );
    }

    const created = await dbCreateProduct({
      title: String(body.title).trim(),
      category: body.category,
      brand: String(body.brand).trim(),
      model: String(body.model || body.title).trim(),
      socket: body.socket || undefined,
      formFactor: body.formFactor || undefined,
      grade: body.grade,
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : undefined,
      stock: Math.max(1, Number(body.stock || 1)),
      workshopId: workshop.id,
      distanceKm: Number(body.distanceKm || 2.5),
      healthReport: body.healthReport,
      specs: body.specs || {},
      featured: Boolean(body.featured),
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error publicando el componente." }, { status: 500 });
  }
}
