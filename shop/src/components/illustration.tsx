export function Illustration({ svg, label, className = "" }: { svg: string; label: string; className?: string }) {
  return <div className={`illustration ${className}`} aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />;
}
