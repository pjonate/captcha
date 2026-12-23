import { NextResponse } from "next/server";
import Stripe from "stripe";
import { PaymentOutcome } from "@prisma/client";

import { getStripeClient, getStripeWebhookSecret } from "@/lib/payments/stripe";
import { processPayment } from "@/lib/orders";

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const secret = getStripeWebhookSecret();
  const signature = request.headers.get("stripe-signature");
  if (!stripe || !secret || !signature) return NextResponse.json({ error: "Webhook Stripe no configurado." }, { status: 400 });

  try {
    const payload = await request.text();
    const event = stripe.webhooks.constructEvent(payload, signature, secret);
    if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.expired") return NextResponse.json({ received: true });

    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (!orderId) return NextResponse.json({ error: "El evento no contiene pedido." }, { status: 422 });
    if (event.type === "checkout.session.completed" && session.payment_status !== "paid") return NextResponse.json({ received: true });
    await processPayment({
      orderId,
      provider: "stripe-checkout",
      outcome: event.type === "checkout.session.completed" ? PaymentOutcome.SUCCESS : PaymentOutcome.CANCELLED,
      externalEventId: event.id,
      payload: { stripeEventId: event.id, type: event.type, sessionId: session.id },
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Firma o evento Stripe inválido." }, { status: 400 });
  }
}
