"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useSession } from "next-auth/react";

import { useCart } from "@/components/cart-context";
import { Illustration } from "@/components/illustration";
import { formatMoney } from "@/lib/money";

export function CartView() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, subtotalCents, hydrated, updateQuantity, updateStock, removeItem, clear } = useCart();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const keyRef = useRef<string>(crypto.randomUUID());

  async function checkout() {
    if (!session) {
      router.push("/acceso?callbackUrl=/carrito");
      return;
    }
    setPending(true);
    setError("");
    const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": keyRef.current }, body: JSON.stringify({ lines: items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })) }) });
    const body = (await response.json()) as { order?: { id: string }; error?: string; code?: string; conflicts?: Array<{ variantId: string; available: number }> };
    setPending(false);
    if (!response.ok || !body.order) {
      if (body.code === "STOCK_CONFLICT" && body.conflicts) {
        const conflictIds = body.conflicts.map((conflict) => conflict.variantId);
        const snapshots = await fetch(`/api/products?ids=${encodeURIComponent(conflictIds.join(","))}`).then((result) => result.json() as Promise<{ variants?: Array<{ id: string; stock: number }> }>);
        for (const conflict of body.conflicts) updateStock(conflict.variantId, snapshots.variants?.find((variant) => variant.id === conflict.variantId)?.stock ?? conflict.available);
        setError("Una variante cambió mientras reservabas. Hemos actualizado sus existencias; ajusta el carrito y vuelve a intentarlo.");
      } else {
        setError(body.error ?? "No se pudo crear la reserva. Inténtalo de nuevo.");
      }
      return;
    }
    clear();
    router.push(`/pago/${body.order.id}`);
  }

  if (!hydrated) return <main className="page-shell"><p className="loading-copy">Recuperando tu carrito…</p></main>;
  if (items.length === 0) return <main className="page-shell empty-state"><span className="eyebrow">Tu selección</span><h1>El carrito está en calma.</h1><p>Añade una pieza desde el catálogo para empezar a construir la escena.</p><Link className="button button-dark" href="/">Ver catálogo</Link></main>;

  return (
    <main className="page-shell cart-page">
      <div className="section-intro"><div><span className="eyebrow">Tu selección</span><h1>Antes de encenderla</h1></div><Link className="back-link" href="/">Seguir explorando →</Link></div>
      <div className="cart-grid">
        <section className="cart-list" aria-label="Artículos del carrito">
          {items.map((item) => (
            <article className="cart-row" key={item.variantId}>
              <Illustration svg={item.illustrationSvg} label={`${item.productName}, ${item.finishLabel}`} />
              <div className="cart-row-copy"><div className="eyebrow">{item.finishLabel}</div><h2>{item.productName}</h2><p>{formatMoney(item.priceCents)} · precio mostrado</p><div className="quantity-control" aria-label={`Cantidad de ${item.productName}`}><button type="button" onClick={() => updateQuantity(item.variantId, item.quantity - 1)} aria-label={`Reducir ${item.productName}`}>−</button><span>{item.quantity}</span><button type="button" onClick={() => updateQuantity(item.variantId, item.quantity + 1)} disabled={item.quantity >= item.stock} aria-label={`Aumentar ${item.productName}`}>+</button></div></div>
              <div className="cart-row-total"><strong>{formatMoney(item.priceCents * item.quantity)}</strong><button className="text-button" type="button" onClick={() => removeItem(item.variantId)}>Quitar</button></div>
            </article>
          ))}
          {error && <div className="notice notice-error" role="alert">{error}</div>}
        </section>
        <aside className="summary-card">
          <div className="eyebrow">Resumen</div>
          <div className="summary-line"><span>Subtotal estimado</span><strong>{formatMoney(subtotalCents)}</strong></div>
          <p className="microcopy">El servidor vuelve a leer los precios y el stock antes de reservar. Los precios de este navegador no son una fuente de verdad.</p>
          <button className="button button-dark button-large" type="button" onClick={() => void checkout()} disabled={pending}>{pending ? "Reservando…" : session ? "Reservar y pagar" : "Entrar para reservar"}</button>
          <p className="secure-note">Reserva de 15 minutos · pago simulado local</p>
        </aside>
      </div>
    </main>
  );
}
