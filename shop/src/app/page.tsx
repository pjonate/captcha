import { Room } from "@prisma/client";
import Link from "next/link";

import { CatalogFilters } from "@/components/catalog-filters";
import { ProductCard } from "@/components/product-card";
import { getCatalog } from "@/lib/catalog";
import { toProductView } from "@/lib/view-models";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const roomParam = first(params.estancia);
  const room = roomParam && Object.values(Room).includes(roomParam as Room) ? roomParam as Room : undefined;
  const maxParam = Number(first(params.max));
  const maxPriceCents = Number.isInteger(maxParam) && maxParam > 0 ? maxParam : undefined;
  const availableOnly = first(params.disponible) === "1";
  const products = await getCatalog({ room, maxPriceCents, availableOnly });

  return (
    <main>
      <section className="hero page-shell">
        <div className="hero-copy"><span className="eyebrow">Colección doméstica · 2026</span><h1>La luz que hace que una habitación <em>respire.</em></h1><p>Doce luminarias de autor para interiores que no necesitan alzar la voz. Materia, proporción y una temperatura cálida para vivir mejor.</p><a className="button button-accent" href="#catalogo">Descubrir la colección</a></div>
        <div className="hero-note"><span className="hero-number">12</span><span>modelos originales</span><span className="hero-rule" /><span>4 acabados por pieza</span></div>
      </section>
      <section className="catalog-section page-shell" id="catalogo">
        <div className="section-intro"><div><span className="eyebrow">La colección</span><h2>Objetos de luz, sin ruido</h2></div><p>Selecciona un acabado para ver cómo cambian la imagen, el precio y las unidades disponibles.</p></div>
        <CatalogFilters />
        {products.length === 0 ? <div className="empty-state compact-empty"><span className="eyebrow">Sin coincidencias</span><h2>Prueba otra combinación.</h2><p>No encontramos piezas con esos filtros.</p><Link className="button button-outline" href="/">Limpiar filtros</Link></div> : <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={toProductView(product)} />)}</div>}
      </section>
    </main>
  );
}
