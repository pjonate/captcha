import Link from "next/link";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { getOrderForUser } from "@/lib/orders";
import { formatDate, formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return <main className="page-shell empty-state"><h1>Inicia sesión para ver el pedido.</h1><Link className="button button-dark" href="/acceso">Entrar</Link></main>;
  const { id } = await params;
  const order = await getOrderForUser(user.id, id);
  if (!order) notFound();
  return <main className="page-shell order-detail-page"><Link className="back-link" href="/pedidos">← Mis pedidos</Link><div className="order-detail-card"><span className="eyebrow">Pedido {order.id.slice(-8).toUpperCase()}</span><h1>{order.status === "PAID" ? "Tu luz está reservada." : "Tu reserva está lista."}</h1><p>Creado el {formatDate(order.createdAt)} · estado <strong>{order.status}</strong></p><div className="order-lines">{order.lines.map((line) => <div className="order-line" key={line.id}><div><strong>{line.productName}</strong><span>{line.finishLabel} · {line.quantity} × {formatMoney(line.unitPriceCents)}</span></div><strong>{formatMoney(line.lineTotalCents)}</strong></div>)}</div><div className="summary-line total-line"><span>Total</span><strong>{formatMoney(order.totalCents)}</strong></div><Link className="button button-dark" href={`/pago/${order.id}`}>Ver estado de pago</Link></div></main>;
}
