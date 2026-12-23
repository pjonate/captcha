import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-errors";
import { requireAdmin } from "@/lib/auth";
import { releaseExpiredReservations } from "@/lib/orders";

export async function POST() {
  try {
    await requireAdmin();
    return NextResponse.json({ released: await releaseExpiredReservations() });
  } catch (error) {
    return apiError(error);
  }
}
