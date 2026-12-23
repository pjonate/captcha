import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";
import { CartProvider } from "@/components/cart-context";
import { AuthProvider } from "@/components/session-provider";

import "./globals.css";

export const metadata: Metadata = {
  title: "Atelier Lumen · luz para interiores",
  description: "Catálogo editorial de luminarias ficticias para una experiencia de compra demostrable.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <CartProvider>
            <SiteHeader />
            {children}
            <footer className="site-footer"><div><strong>Atelier Lumen</strong><span>Luz doméstica, con pausa.</span></div><span>Demo local · sin tarjetas reales</span></footer>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
