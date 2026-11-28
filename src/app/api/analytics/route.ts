import { NextResponse } from "next/server";
import { dbGetAnalyticsSummary, dbRecordAnalyticsEvent } from "@/lib/db";
import { AnalyticsEventName } from "@/types/domain";

export async function GET() {
  try {
    const summary = await dbGetAnalyticsSummary();
    return NextResponse.json({ summary });
  } catch {
    return NextResponse.json({ error: "Error cargando analítica." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.eventName) {
      return NextResponse.json({ error: "eventName requerido." }, { status: 400 });
    }
    await dbRecordAnalyticsEvent({
      eventName: body.eventName as AnalyticsEventName,
      path: String(body.path || "/"),
      metadata: body.metadata || {},
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
