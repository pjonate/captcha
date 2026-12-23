import { NextResponse } from "next/server";
import { z } from "zod";

import { getVariantSnapshot } from "@/lib/catalog";

const querySchema = z.object({ ids: z.string().min(1) });

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({ ids: url.searchParams.get("ids") });
  if (!parsed.success) return NextResponse.json({ error: "Faltan variantes." }, { status: 400 });

  const ids = parsed.data.ids.split(",").filter(Boolean).slice(0, 100);
  const variants = await getVariantSnapshot(ids);
  return NextResponse.json({ variants });
}
