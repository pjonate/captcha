import Link from "next/link";
import { redirect } from "next/navigation";

import { InventoryTable } from "@/components/inventory-table";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  try {
    await requireAdmin();
  } catch {
    redirect("/acceso?callbackUrl=/admin/inventario");
  }
  const variants = await prisma.productVariant.findMany({ include: { product: { select: { name: true, slug: true } } }, orderBy: [{ product: { name: "asc" } }, { finishLabel: "asc" }] });
  return <main className="page-shell inventory-page"><div className="section-intro"><div><span className="eyebrow">Solo administración</span><h1>Inventario</h1></div><Link className="back-link" href="/">Volver al catálogo →</Link></div><p className="page-lede">Edita las unidades disponibles por acabado. Cada mutación vuelve a comprobar el rol ADMIN en el servidor.</p><InventoryTable initialRows={variants} /></main>;
}
