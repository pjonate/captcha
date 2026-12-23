"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useCart } from "@/components/cart-context";
import { Illustration } from "@/components/illustration";
import { formatMoney } from "@/lib/money";
import type { ProductView } from "@/lib/view-models";

export function ProductCard({ product }: { product: ProductView }) {
  const { addItem } = useCart();
  const firstAvailable = product.variants.find((variant) => variant.stock > 0) ?? product.variants[0];
  const [selectedId, setSelectedId] = useState(firstAvailable.id);
  const selected = useMemo(() => product.variants.find((variant) => variant.id === selectedId) ?? firstAvailable, [firstAvailable, product.variants, selectedId]);

  return (
    <article className="product-card">
      <Link className="card-art-link" href={`/catalogo/${product.slug}`} aria-label={`Ver ${product.name}`}>
        <Illustration svg={selected.illustrationSvg} label={`${product.name}, ${selected.finishLabel}`} />
      </Link>
      <div className="product-card-body">
        <div className="eyebrow">{product.collectionLabel}</div>
        <div className="card-title-row">
          <h2><Link href={`/catalogo/${product.slug}`}>{product.name}</Link></h2>
          <span className="price">{formatMoney(selected.priceCents)}</span>
        </div>
        <p>{product.description}</p>
        <div className="card-meta"><span>{product.measurements}</span><span>{product.lightTemperature}</span></div>
        <label className="field">
          <span>Acabado</span>
          <select aria-label={`Acabado de ${product.name}`} value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
            {product.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.finishLabel}{variant.stock === 0 ? " · agotado" : ""}</option>)}
          </select>
        </label>
        <div className="card-buy-row">
          <span className={selected.stock > 0 ? "availability" : "availability unavailable"}>
            {selected.stock > 0 ? `${selected.stock} ${selected.stock === 1 ? "unidad" : "unidades"}` : "Agotado"}
          </span>
          <button className="button button-dark" type="button" disabled={selected.stock === 0} onClick={() => addItem({ variantId: selected.id, productSlug: product.slug, productName: product.name, finishLabel: selected.finishLabel, priceCents: selected.priceCents, stock: selected.stock, quantity: 1, illustrationSvg: selected.illustrationSvg })}>
            Añadir
          </button>
        </div>
      </div>
    </article>
  );
}
