import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { dbCreateOrder, dbGetAllOrders, dbRecordAnalyticsEvent } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/security";
import { PaymentStatus } from "@/types/domain";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const buyerEmail = searchParams.get("buyerEmail") || undefined;
    const orders = await dbGetAllOrders(buyerEmail);
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({ error: "Error consultando pedidos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (
      !body.buyerName ||
      !body.buyerEmail ||
      !body.buyerPhone ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { error: "Completa los datos del comprador y verifica que tu carrito tenga ítems." },
        { status: 400 }
      );
    }

    if (!body.acceptedTerms) {
      return NextResponse.json(
        { error: "Debes aceptar la Política de Protección de Datos (Ley 1581) y los Términos." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (!session) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para realizar una compra protegida con Escrow." },
        { status: 401 }
      );
    }

    const simulationOutcome: PaymentStatus =
      body.simulationOutcome === "PENDING" || body.simulationOutcome === "REJECTED"
        ? body.simulationOutcome
        : "APPROVED";

    const order = await dbCreateOrder({
      buyerUserId: session?.userId || body.buyerUserId,
      buyerName: body.buyerName,
      buyerEmail: body.buyerEmail,
      buyerPhone: body.buyerPhone,
      buyerAddress: body.buyerAddress,
      deliveryMethod: body.deliveryMethod,
      safePointId: body.safePointId,
      paymentMethod: body.paymentMethod,
      simulationOutcome,
      acceptedTerms: Boolean(body.acceptedTerms),
      items: body.items.map(
        (i: {
          type: "product" | "service";
          productId?: string;
          serviceId?: string;
          title?: string;
          product?: { title: string; grade?: string; socket?: string };
          service?: { name: string };
          quantity: number;
          unitPrice: number;
          workshopId: string;
          workshopName: string;
        }) => ({
          type: i.type,
          productId: i.productId,
          serviceId: i.serviceId,
          title: i.title || i.product?.title || i.service?.name || "Ítem de hardware",
          quantity: Number(i.quantity || 1),
          unitPrice: Number(i.unitPrice || 0),
          workshopId: i.workshopId,
          workshopName: i.workshopName,
          grade: i.product?.grade,
          socket: i.product?.socket,
        })
      ),
    });

    await dbRecordAnalyticsEvent({
      eventName:
        simulationOutcome === "APPROVED"
          ? "purchase"
          : simulationOutcome === "PENDING"
          ? "payment_pending"
          : "payment_rejected",
      path: "/checkout",
      metadata: {
        orderId: order.id,
        total: order.total,
        paymentMethod: order.paymentMethod,
      },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Error creating order:", err);
    return NextResponse.json(
      { error: "Ocurrió un error al procesar la orden en el servidor." },
      { status: 500 }
    );
  }
}
