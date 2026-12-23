import { Prisma, Room } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const roomLabels: Record<Room, string> = {
  LIVING: "Salón",
  DINING: "Comedor",
  BEDROOM: "Dormitorio",
  OFFICE: "Despacho",
  ENTRY: "Recibidor",
  TERRACE: "Terraza",
};

export const roomOptions = (Object.keys(roomLabels) as Room[]).map((value) => ({ value, label: roomLabels[value] }));

export type CatalogFilters = {
  room?: Room;
  maxPriceCents?: number;
  availableOnly?: boolean;
};

export const productInclude = { variants: { orderBy: { priceCents: "asc" as const } } } satisfies Prisma.ProductInclude;
export type CatalogProduct = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export async function getCatalog(filters: CatalogFilters = {}): Promise<CatalogProduct[]> {
  const variantWhere: Prisma.ProductVariantWhereInput = {};
  if (filters.maxPriceCents !== undefined) variantWhere.priceCents = { lte: filters.maxPriceCents };
  if (filters.availableOnly) variantWhere.stock = { gt: 0 };

  const where: Prisma.ProductWhereInput = {
    ...(filters.room ? { room: filters.room } : {}),
    ...(Object.keys(variantWhere).length > 0 ? { variants: { some: variantWhere } } : {}),
  };

  return prisma.product.findMany({ where, include: productInclude, orderBy: [{ collectionLabel: "asc" }, { name: "asc" }] });
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  return prisma.product.findUnique({ where: { slug }, include: productInclude });
}

export async function getVariantSnapshot(ids: string[]) {
  return prisma.productVariant.findMany({
    where: { id: { in: ids } },
    include: { product: true },
  });
}
