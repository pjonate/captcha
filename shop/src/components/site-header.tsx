"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

import { useCart } from "@/components/cart-context";

export function SiteHeader() {
  const { itemCount } = useCart();
  const { data: session, status } = useSession();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" href="/" aria-label="Atelier Lumen, catálogo">
          <span className="wordmark-mark">AL</span>
          <span>Atelier Lumen</span>
        </Link>
        <nav className="main-nav" aria-label="Navegación principal">
          <Link href="/">Catálogo</Link>
          <Link href="/pedidos">Mis pedidos</Link>
          {session?.user.role === "ADMIN" && <Link href="/admin/inventario">Inventario</Link>}
        </nav>
        <div className="header-actions">
          <Link className="cart-link" href="/carrito" aria-label={`Carrito, ${itemCount} artículos`}>
            Carrito <span className="cart-count">{itemCount}</span>
          </Link>
          {status === "loading" ? <span className="muted small">…</span> : session ? (
            <button className="button button-quiet" type="button" onClick={() => void signOut({ callbackUrl: "/" })}>
              Salir
            </button>
          ) : (
            <button className="button button-dark" type="button" onClick={() => void signIn(undefined, { callbackUrl: "/" })}>
              Entrar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
