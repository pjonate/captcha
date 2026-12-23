import { NextResponse } from "next/server";

import { ForbiddenError, NotAuthenticatedError } from "@/lib/auth";
import { OrderInputError, OrderNotFoundError, StockConflictError } from "@/lib/orders";

export function apiError(error: unknown): NextResponse {
  if (error instanceof NotAuthenticatedError) return NextResponse.json({ error: error.message, code: "UNAUTHENTICATED" }, { status: 401 });
  if (error instanceof ForbiddenError) return NextResponse.json({ error: error.message, code: "FORBIDDEN" }, { status: 403 });
  if (error instanceof OrderNotFoundError) return NextResponse.json({ error: error.message, code: "NOT_FOUND" }, { status: 404 });
  if (error instanceof StockConflictError) return NextResponse.json({ error: error.message, code: "STOCK_CONFLICT", conflicts: error.conflicts }, { status: 409 });
  if (error instanceof OrderInputError) return NextResponse.json({ error: error.message, code: "INVALID_ORDER" }, { status: 422 });
  console.error(error);
  return NextResponse.json({ error: "No se pudo completar la operación.", code: "INTERNAL_ERROR" }, { status: 500 });
}
