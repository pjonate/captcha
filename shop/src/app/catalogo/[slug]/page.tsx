import { notFound } from "next/navigation";

import { ProductDetail } from "@/components/product-detail";
import { getProductBySlug } from "@/lib/catalog";
import { toProductView } from "@/lib/view-models";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  return <ProductDetail product={toProductView(product)} />;
}
