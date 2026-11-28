import { NextResponse } from "next/server";
import { dbGetOrderById, dbRecordAnalyticsEvent, dbUpdateOrder } from "@/lib/db";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const order = await dbGetOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Orden no encontrada." }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Error consultando la orden." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const updated = await dbUpdateOrder(id, {
      escrowStatus: body.escrowStatus,
      paymentStatus: body.paymentStatus,
      disputeReason: body.disputeReason,
      disputeResolution: body.disputeResolution,
      dualReview: body.dualReview,
    });

    if (!updated) {
      return NextResponse.json({ error: "Orden no encontrada." }, { status: 404 });
    }

    if (body.escrowStatus === "DISPUTED") {
      await dbRecordAnalyticsEvent({
        eventName: "dispute_opened",
        path: `/pedido/${id}`,
        metadata: { orderId: id, total: updated.total },
      });
    } else if (body.escrowStatus === "PAID_IN_ESCROW") {
      await dbRecordAnalyticsEvent({
        eventName: "purchase",
        path: `/pedido/${id}`,
        metadata: { orderId: id, total: updated.total, source: "pse_confirmation" },
      });
    }

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Error actualizando la orden." }, { status: 500 });
  }
}
