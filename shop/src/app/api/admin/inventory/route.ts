import { NextResponse } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api-errors";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const inventorySchema = z.object({ variantId: z.string().min(1), stock: z.number().int().min(0).max(999) });

export async function GET() {
  try {
    await requireAdmin();
    const variants = await prisma.productVariant.findMany({ include: { product: { select: { name: true, slug: true } } }, orderBy: [{ product: { name: "asc" } }, { finishLabel: "asc" }] });
    return NextResponse.json({ variants });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const parsed = inventorySchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "El stock debe ser un entero entre 0 y 999.", code: "INVALID_INPUT" }, { status: 422 });
    const activeReservations = await prisma.stockReservation.count({ where: { variantId: parsed.data.variantId, status: "ACTIVE" } });
    if (activeReservations > 0) return NextResponse.json({ error: "No edites una variante mientras tiene una reserva activa.", code: "ACTIVE_RESERVATION" }, { status: 409 });
    const variant = await prisma.productVariant.update({ where: { id: parsed.data.variantId }, data: { stock: parsed.data.stock }, include: { product: true } });
    return NextResponse.json({ variant });
  } catch (error) {
    return apiError(error);
  }
}
