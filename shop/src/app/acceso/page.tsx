import { LoginForm } from "@/components/login-form";

export default function AccessPage() {
  return <main className="page-shell access-page"><div className="access-intro"><span className="eyebrow">Atelier Lumen · demo</span><h1>Entra a tu pequeño ritual de luz.</h1><p>El comprador demo te permite completar el recorrido sin correo externo ni tarjeta. El pedido queda visible solo para la sesión que lo creó.</p></div><LoginForm /></main>;
}
