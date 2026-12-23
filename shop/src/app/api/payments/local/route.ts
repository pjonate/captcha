import { NextResponse } from "next/server";
import { PaymentOutcome } from "@prisma/client";
import { z } from "zod";

import { apiError } from "@/lib/api-errors";
import { requireCurrentUser } from "@/lib/auth";
import { processPayment } from "@/lib/orders";

const paymentSchema = z.object({
  orderId: z.string().min(1),
  outcome: z.enum(["SUCCESS", "REJECTED", "CANCELLED"]),
  eventId: z.string().min(1).max(160).optional(),
});

export async function POST(request: Request) {
  try {
    const user = await requireCurrentUser();
    const parsed = paymentSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "La simulación no es válida.", code: "INVALID_INPUT" }, { status: 422 });
    const outcome = PaymentOutcome[parsed.data.outcome];
    const order = await processPayment({
      userId: user.id,
      orderId: parsed.data.orderId,
      provider: "local-simulator",
      outcome,
      externalEventId: parsed.data.eventId ?? crypto.randomUUID(),
      payload: { simulator: true, outcome },
    });
    return NextResponse.json({ order, simulated: true });
  } catch (error) {
    return apiError(error);
  }
}
