"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="page-shell empty-state"><span className="eyebrow">Algo se interrumpió</span><h1>La colección necesita un momento.</h1><p>Comprueba que PostgreSQL está arrancado y vuelve a intentarlo.</p><button className="button button-dark" type="button" onClick={() => reset()}>Reintentar</button></main>;
}
