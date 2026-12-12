import Icon from '../common/Icon'

function ProcessOverview({ process, onClose }) {
  if (!process) return null

  return (
    <div className="overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="process-panel audit-process-panel" role="dialog" aria-modal="true" aria-labelledby="process-title">
        <div className="panel-topline">
          <span className="panel-eyebrow"><Icon name="sparkle" size={16} /> SUPERVISIÓN PREVENTIVA</span>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Cerrar supervisión">
            <Icon name="close" size={19} />
          </button>
        </div>

        <div className="process-heading">
          <span className="process-heading-icon"><Icon name="chart" size={21} /></span>
          <div>
            <span className="section-eyebrow">ESCENARIO {process.number}</span>
            <h2 id="process-title">{process.title}</h2>
          </div>
        </div>

        <div className="process-summary">
          <div><strong>{process.applicantsCount}</strong><span>postulantes en el escenario</span></div>
          <div><strong>{process.autoRejections}</strong><span>descartes automáticos a revisar</span></div>
        </div>

        <div className="process-section-heading">
          <h3>Criterios detectados</h3>
          <span>{process.auditFindings.length} señales</span>
        </div>
        <div className="process-audit-list">
          {process.auditFindings.map((finding) => (
            <article className="process-audit-item" key={finding.title}>
              <span className="finding-dot" />
              <div>
                <span className="finding-category">{finding.category}</span>
                <strong>{finding.title}</strong>
                <p>{finding.detail}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="process-section-heading response-heading">
          <h3>Respuestas de Escudo Laboral</h3>
          <span>{process.candidates.length} postulantes</span>
        </div>
        <div className="process-response-list">
          {process.candidates.map((candidate) => (
            <article className="process-response-item" key={candidate.id}>
              <div className={`mini-avatar ${candidate.avatarColor}`}>{candidate.initials}</div>
              <div>
                <strong>{candidate.name}</strong>
                <p>{candidate.shieldResponse}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="audit-disclaimer">
          La auditoría identifica riesgos para revisión humana; no decide quién debe ser contratado.
        </p>
        <button className="button button-primary process-done" type="button" onClick={onClose}>
          Cerrar supervisión
          <Icon name="arrowRight" size={17} />
        </button>
      </section>
    </div>
  )
}

export default ProcessOverview
