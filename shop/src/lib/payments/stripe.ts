import Stripe from "stripe";

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? new Stripe(key) : null;
}

export function getStripeWebhookSecret(): string | null {
  return process.env.STRIPE_WEBHOOK_SECRET || null;
}

export async function createStripeCheckoutSession(input: { orderId: string; totalCents: number; email: string; origin: string }) {
  const stripe = getStripeClient();
  if (!stripe) throw new Error("Stripe Checkout no está configurado en este entorno.");

  return stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.email,
    line_items: [{ price_data: { currency: "eur", product_data: { name: `Pedido Atelier Lumen ${input.orderId}` }, unit_amount: input.totalCents }, quantity: 1 }],
    metadata: { orderId: input.orderId },
    success_url: process.env.STRIPE_SUCCESS_URL?.replace("{ORDER_ID}", encodeURIComponent(input.orderId)) ?? `${input.origin}/pago/resultado?order=${encodeURIComponent(input.orderId)}&status=success`,
    cancel_url: process.env.STRIPE_CANCEL_URL?.replace("{ORDER_ID}", encodeURIComponent(input.orderId)) ?? `${input.origin}/pago/resultado?order=${encodeURIComponent(input.orderId)}&status=cancelled`,
  });
}
