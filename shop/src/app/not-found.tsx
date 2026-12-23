import Link from "next/link";

export default function NotFound() {
  return <main className="page-shell empty-state"><span className="eyebrow">404</span><h1>Esta pieza no está en la colección.</h1><p>Quizá cambió el enlace o la edición ya no está disponible.</p><Link className="button button-dark" href="/">Volver al catálogo</Link></main>;
}
