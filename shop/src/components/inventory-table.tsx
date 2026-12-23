"use client";

import { useState } from "react";

type InventoryRow = { id: string; finishLabel: string; stock: number; product: { name: string; slug: string } };

export function InventoryTable({ initialRows }: { initialRows: InventoryRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");

  async function save(row: InventoryRow, value: number) {
    setSaved("");
    setError("");
    const response = await fetch("/api/admin/inventory", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ variantId: row.id, stock: value }) });
    const body = (await response.json()) as { variant?: InventoryRow; error?: string };
    if (!response.ok || !body.variant) {
      setError(body.error ?? "No se pudo guardar el stock.");
      return;
    }
    setRows((current) => current.map((item) => item.id === row.id ? { ...item, stock: body.variant!.stock } : item));
    setSaved(row.id);
  }

  return (
    <div className="inventory-wrap">
      {saved && <p className="notice notice-success" role="status">Stock actualizado.</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="table-scroll"><table><thead><tr><th>Modelo</th><th>Acabado</th><th>Unidades disponibles</th><th>Acción</th></tr></thead><tbody>{rows.map((row) => <InventoryRowEditor key={row.id} row={row} onSave={(value) => void save(row, value)} />)}</tbody></table></div>
      <p className="microcopy">Las comprobaciones de rol también están en `PATCH /api/admin/inventory`; ocultar esta pantalla no es el control de seguridad.</p>
    </div>
  );
}

function InventoryRowEditor({ row, onSave }: { row: InventoryRow; onSave: (value: number) => void }) {
  const [value, setValue] = useState(String(row.stock));
  return <tr><td><strong>{row.product.name}</strong><span className="table-subline">{row.product.slug}</span></td><td>{row.finishLabel}</td><td><label className="sr-only" htmlFor={`stock-${row.id}`}>Stock de {row.product.name}, {row.finishLabel}</label><input id={`stock-${row.id}`} className="stock-input" type="number" min="0" max="999" value={value} onChange={(event) => setValue(event.target.value)} /></td><td><button className="button button-outline" type="button" onClick={() => onSave(Number(value))}>Guardar</button></td></tr>;
}
