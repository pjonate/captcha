import type { CatalogProduct } from "@/lib/catalog";

export type VariantView = {
  id: string;
  sku: string;
  finish: string;
  finishLabel: string;
  colorHex: string;
  priceCents: number;
  stock: number;
  illustrationSvg: string;
};

export type ProductView = {
  id: string;
  slug: string;
  name: string;
  description: string;
  room: string;
  measurements: string;
  lightTemperature: string;
  collectionLabel: string;
  variants: VariantView[];
};

export function toProductView(product: CatalogProduct): ProductView {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    room: product.room,
    measurements: product.measurements,
    lightTemperature: product.lightTemperature,
    collectionLabel: product.collectionLabel,
    variants: product.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      finish: variant.finish,
      finishLabel: variant.finishLabel,
      colorHex: variant.colorHex,
      priceCents: variant.priceCents,
      stock: variant.stock,
      illustrationSvg: variant.illustrationSvg,
    })),
  };
}
