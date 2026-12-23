"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { roomOptions } from "@/lib/catalog";

function updateQuery(router: ReturnType<typeof useRouter>, pathname: string, current: URLSearchParams, key: string, value: string) {
  const next = new URLSearchParams(current.toString());
  if (value) next.set(key, value); else next.delete(key);
  const query = next.toString();
  router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
}

export function CatalogFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const room = searchParams.get("estancia") ?? "";
  const price = searchParams.get("max") ?? "";
  const available = searchParams.get("disponible") === "1";

  return (
    <div className="filters" aria-label="Filtros del catálogo">
      <label className="field compact-field">
        <span>Estancia</span>
        <select value={room} onChange={(event) => updateQuery(router, pathname, searchParams, "estancia", event.target.value)}>
          <option value="">Todas</option>
          {roomOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label className="field compact-field">
        <span>Precio máximo</span>
        <select value={price} onChange={(event) => updateQuery(router, pathname, searchParams, "max", event.target.value)}>
          <option value="">Cualquier precio</option>
          <option value="10000">Hasta 100 €</option>
          <option value="15000">Hasta 150 €</option>
          <option value="20000">Hasta 200 €</option>
        </select>
      </label>
      <label className="toggle-field">
        <input type="checkbox" checked={available} onChange={(event) => updateQuery(router, pathname, searchParams, "disponible", event.target.checked ? "1" : "")} />
        <span>Solo disponibles</span>
      </label>
    </div>
  );
}
