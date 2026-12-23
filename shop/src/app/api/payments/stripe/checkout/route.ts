import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-errors";
import { requireCurrentUser } from "@/lib/auth";
import { getOrderForUser } from "@/lib/orders";
import { createStripeCheckoutSession } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  try {
    const user = await requireCurrentUser();
    const body = (await request.json()) as { orderId?: unknown };
    if (typeof body.orderId !== "string") return NextResponse.json({ error: "Falta el pedido.", code: "INVALID_INPUT" }, { status: 422 });
    const order = await getOrderForUser(user.id, body.orderId);
    if (!order) return NextResponse.json({ error: "Pedido no encontrado.", code: "NOT_FOUND" }, { status: 404 });
    const session = await createStripeCheckoutSession({ orderId: order.id, totalCents: order.totalCents, email: user.email, origin: new URL(request.url).origin });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    return apiError(error);
  }
}
