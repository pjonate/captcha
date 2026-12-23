import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import { listOrdersForUser } from "@/lib/orders";
import { formatDate, formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = { PENDING_PAYMENT: "Pendiente de pago", PAID: "Pagado", PAYMENT_REJECTED: "Pago rechazado", CANCELLED: "Cancelado", EXPIRED: "Reserva caducada", FULFILLING: "En preparación", SHIPPED: "Enviado" };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) return <main className="page-shell empty-state"><span className="eyebrow">Área privada</span><h1>Consulta tus pedidos.</h1><p>Inicia sesión para ver únicamente los pedidos de tu cuenta.</p><Link className="button button-dark" href="/acceso?callbackUrl=/pedidos">Entrar como comprador</Link></main>;
  const orders = await listOrdersForUser(user.id);

  return <main className="page-shell orders-page"><div className="section-intro"><div><span className="eyebrow">{user.name}</span><h1>Mis pedidos</h1></div><Link className="back-link" href="/">Volver al catálogo →</Link></div>{orders.length === 0 ? <div className="empty-state compact-empty"><h2>Aún no hay pedidos.</h2><p>Cuando reserves una pieza, aparecerá aquí.</p><Link className="button button-outline" href="/">Explorar catálogo</Link></div> : <div className="orders-list">{orders.map((order) => <Link className="order-card" href={`/pago/${order.id}`} key={order.id}><div><span className="eyebrow">{formatDate(order.createdAt)}</span><h2>Pedido {order.id.slice(-8).toUpperCase()}</h2><p>{order.lines.reduce((sum, line) => sum + line.quantity, 0)} artículos · {statusLabels[order.status] ?? order.status}</p></div><strong>{formatMoney(order.totalCents)}</strong><span className="arrow">→</span></Link>)}</div>}</main>;
}
