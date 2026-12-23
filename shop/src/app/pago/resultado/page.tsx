import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import { getOrderForUser } from "@/lib/orders";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const messages: Record<string, { title: string; body: string }> = {
  paid: { title: "Pago confirmado.", body: "La reserva se convirtió en pedido pagado y el stock quedó confirmado." },
  payment_rejected: { title: "Pago rechazado.", body: "No se ha cobrado nada y las unidades volvieron al catálogo." },
  cancelled: { title: "Pago cancelado.", body: "La reserva se liberó una sola vez. Puedes volver a empezar cuando quieras." },
  expired: { title: "La reserva caducó.", body: "El pago llegó tarde: no cambia el pedido y las unidades ya están disponibles de nuevo." },
};

export const dynamic = "force-dynamic";

export default async function PaymentResultPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const orderId = Array.isArray(params.order) ? params.order[0] : params.order;
  let status = rawStatus ?? "pending_payment";
  if (orderId) {
    const user = await getCurrentUser();
    if (user) {
      const order = await getOrderForUser(user.id, orderId);
      if (order) status = order.status.toLowerCase();
    }
  }
  const message = messages[status] ?? { title: "Estado recibido.", body: "Puedes consultar el pedido para ver la información más reciente." };
  return <main className="page-shell result-page"><div className="result-mark">{status === "paid" ? "✓" : "·"}</div><span className="eyebrow">Atelier Lumen · estado del pago</span><h1>{message.title}</h1><p>{message.body}</p><div className="result-actions"><Link className="button button-dark" href={orderId ? `/pedidos/${orderId}` : "/pedidos"}>Ver pedido</Link><Link className="button button-outline" href="/">Volver al catálogo</Link></div></main>;
}
