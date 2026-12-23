"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("sofia@atelier.test");
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const callbackUrl = searchParams.get("callbackUrl")?.startsWith("/") ? searchParams.get("callbackUrl")! : "/";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const result = await signIn("credentials", { email, password, redirect: false, callbackUrl });
    setPending(false);
    if (!result?.ok) {
      setError("No hemos podido validar ese acceso. Prueba con el comprador demo.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  function demoLogin() {
    setEmail("sofia@atelier.test");
    setPassword("demo");
    setError("");
    void signIn("credentials", { email: "sofia@atelier.test", password: "demo", callbackUrl });
  }

  return (
    <form className="login-form" onSubmit={(event) => void submit(event)}>
      <button className="demo-card" type="button" onClick={demoLogin}>
        <span className="demo-card-label">Acceso recomendado</span>
        <strong>Entrar como comprador demo</strong>
        <span>Explora el catálogo, reserva una pieza y consulta tu pedido sin crear una cuenta.</span>
      </button>
      <div className="form-divider"><span>o usa tus credenciales</span></div>
      <label className="field"><span>Correo</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
      <label className="field"><span>Contraseña</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark button-large" type="submit" disabled={pending}>{pending ? "Comprobando…" : "Entrar"}</button>
      <p className="microcopy">Demo comprador: <strong>sofia@atelier.test</strong> / <strong>demo</strong>. El acceso de administrador está documentado para pruebas, no se muestra como flujo de compra.</p>
    </form>
  );
}
