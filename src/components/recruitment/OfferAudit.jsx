function OfferAudit({ process }) {
  return (
    <section className="offer-audit-card" aria-labelledby="offer-audit-title">
      <div className="offer-copy">
        <div className="offer-heading">
          <span className="offer-icon">“</span>
          <div>
            <span className="section-eyebrow">OFERTA LABORAL SINTÉTICA</span>
            <h2 id="offer-audit-title">Texto recibido para auditar</h2>
          </div>
        </div>
        <blockquote>{process.offer}</blockquote>
      </div>
      <div className="audit-findings">
        <div className="audit-findings-heading">
          <div>
            <span className="section-eyebrow">AUDITORÍA PREVENTIVA</span>
            <h3>{process.auditFindings.length} señales para revisar</h3>
          </div>
          <span className="audit-findings-count">{process.auditFindings.length}</span>
        </div>
        <ul>
          {process.auditFindings.map((finding) => (
            <li key={finding.title}>
              <span className="finding-dot" />
              <span>
                <span className="finding-category">{finding.category}</span>
                <strong>{finding.title}</strong>
                <small>{finding.detail}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default OfferAudit
