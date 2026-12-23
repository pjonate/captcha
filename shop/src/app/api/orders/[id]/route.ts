import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-errors";
import { requireCurrentUser } from "@/lib/auth";
import { getOrderForUser } from "@/lib/orders";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireCurrentUser();
    const { id } = await params;
    const order = await getOrderForUser(user.id, id);
    if (!order) return NextResponse.json({ error: "Pedido no encontrado.", code: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ order });
  } catch (error) {
    return apiError(error);
  }
}
