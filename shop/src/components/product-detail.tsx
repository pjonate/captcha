"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useCart } from "@/components/cart-context";
import { Illustration } from "@/components/illustration";
import { formatMoney } from "@/lib/money";
import type { ProductView } from "@/lib/view-models";

export function ProductDetail({ product }: { product: ProductView }) {
  const { addItem } = useCart();
  const firstAvailable = product.variants.find((variant) => variant.stock > 0) ?? product.variants[0];
  const [selectedId, setSelectedId] = useState(firstAvailable.id);
  const selected = useMemo(() => product.variants.find((variant) => variant.id === selectedId) ?? firstAvailable, [firstAvailable, product.variants, selectedId]);

  return (
    <main className="page-shell detail-page">
      <Link className="back-link" href="/">← Volver al catálogo</Link>
      <div className="detail-grid">
        <div className="detail-art"><Illustration svg={selected.illustrationSvg} label={`${product.name}, ${selected.finishLabel}`} /></div>
        <section className="detail-copy">
          <div className="eyebrow">{product.collectionLabel}</div>
          <h1>{product.name}</h1>
          <p className="lede">{product.description}</p>
          <dl className="spec-list">
            <div><dt>Medidas</dt><dd>{product.measurements}</dd></div>
            <div><dt>Temperatura</dt><dd>{product.lightTemperature}</dd></div>
            <div><dt>Envío</dt><dd>Preparación en 2–4 días</dd></div>
          </dl>
          <div className="detail-purchase">
            <label className="field">
              <span>Acabado</span>
              <select aria-label={`Acabado de ${product.name}`} value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
                {product.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.finishLabel}{variant.stock === 0 ? " · agotado" : ""}</option>)}
              </select>
            </label>
            <div className="detail-price-row"><strong>{formatMoney(selected.priceCents)}</strong><span className={selected.stock > 0 ? "availability" : "availability unavailable"}>{selected.stock > 0 ? `Disponible · ${selected.stock} en stock` : "Agotado temporalmente"}</span></div>
            <button className="button button-dark button-large" type="button" disabled={selected.stock === 0} onClick={() => addItem({ variantId: selected.id, productSlug: product.slug, productName: product.name, finishLabel: selected.finishLabel, priceCents: selected.priceCents, stock: selected.stock, quantity: 1, illustrationSvg: selected.illustrationSvg })}>
              Añadir al carrito
            </button>
            <p className="microcopy">El precio final y la disponibilidad se comprueban de nuevo en el servidor al reservar.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
