import Link from "next/link";
import { notFound } from "next/navigation";

import { PaymentPanel } from "@/components/payment-panel";
import { getCurrentUser } from "@/lib/auth";
import { getOrderForUser } from "@/lib/orders";
import { formatDate } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return <main className="page-shell empty-state"><h1>Inicia sesión para continuar.</h1><Link className="button button-dark" href="/acceso">Entrar</Link></main>;
  const { id } = await params;
  const order = await getOrderForUser(user.id, id);
  if (!order) notFound();
  const stripeAvailable = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
  return <main className="page-shell payment-page"><Link className="back-link" href="/pedidos">← Mis pedidos</Link><div className="payment-layout"><div><span className="eyebrow">Reserva de 15 minutos</span><h1>Confirma tu pedido.</h1><p>El stock queda reservado hasta {formatDate(order.expiresAt)}. El resultado de pago actualiza el pedido desde el servidor.</p></div><PaymentPanel orderId={order.id} totalCents={order.totalCents} status={order.status} stripeAvailable={stripeAvailable} /></div></main>;
}
