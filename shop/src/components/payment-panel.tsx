"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { formatMoney } from "@/lib/money";

export function PaymentPanel({ orderId, totalCents, status, stripeAvailable }: { orderId: string; totalCents: number; status: string; stripeAvailable: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function pay(outcome: "SUCCESS" | "REJECTED" | "CANCELLED") {
    setPending(outcome);
    setError("");
    const eventId = crypto.randomUUID();
    const response = await fetch("/api/payments/local", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, outcome, eventId }) });
    const body = (await response.json()) as { order?: { status: string }; error?: string };
    setPending(null);
    if (!response.ok || !body.order) {
      setError(body.error ?? "El simulador no respondió.");
      return;
    }
    router.push(`/pago/resultado?order=${encodeURIComponent(orderId)}&status=${encodeURIComponent(body.order.status.toLowerCase())}`);
  }

  async function openStripe() {
    setPending("STRIPE");
    setError("");
    const response = await fetch("/api/payments/stripe/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId }) });
    const body = (await response.json()) as { url?: string; error?: string };
    setPending(null);
    if (!response.ok || !body.url) {
      setError(body.error ?? "Stripe no está disponible.");
      return;
    }
    window.location.assign(body.url);
  }

  if (status !== "PENDING_PAYMENT") return null;

  return (
    <section className="payment-panel" aria-labelledby="payment-title">
      <div className="eyebrow">Proveedor local de pagos · simulación</div>
      <h2 id="payment-title">Elige un resultado para la demo</h2>
      <p>Esta pantalla no recoge tarjetas. El servidor confirma el evento y cambia el estado del pedido; puedes repetir el mismo evento en las pruebas sin descontar stock dos veces.</p>
      <div className="payment-total"><span>Total reservado</span><strong>{formatMoney(totalCents)}</strong></div>
      <div className="payment-actions">
        <button className="button button-accent" type="button" disabled={Boolean(pending)} onClick={() => void pay("SUCCESS")}>{pending === "SUCCESS" ? "Confirmando…" : "Simular éxito"}</button>
        <button className="button button-outline" type="button" disabled={Boolean(pending)} onClick={() => void pay("REJECTED")}>{pending === "REJECTED" ? "Procesando…" : "Simular rechazo"}</button>
        <button className="button button-quiet" type="button" disabled={Boolean(pending)} onClick={() => void pay("CANCELLED")}>{pending === "CANCELLED" ? "Cancelando…" : "Cancelar"}</button>
      </div>
      {stripeAvailable && <><div className="form-divider"><span>o, opcional</span></div><button className="button button-outline" type="button" disabled={Boolean(pending)} onClick={() => void openStripe()}>{pending === "STRIPE" ? "Abriendo Stripe…" : "Abrir Stripe Checkout de prueba"}</button></>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  );
}
