import { NextResponse } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api-errors";
import { requireCurrentUser } from "@/lib/auth";
import { createOrder, listOrdersForUser } from "@/lib/orders";

const createOrderSchema = z.object({
  lines: z.array(z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(20) })).min(1).max(50),
});

export async function GET() {
  try {
    const user = await requireCurrentUser();
    return NextResponse.json({ orders: await listOrdersForUser(user.id) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCurrentUser();
    const body: unknown = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "El carrito no es válido.", code: "INVALID_INPUT" }, { status: 422 });

    const idempotencyKey = request.headers.get("Idempotency-Key") ?? "";
    const order = await createOrder(user.id, idempotencyKey, parsed.data.lines);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
