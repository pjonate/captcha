import Icon from '../common/Icon'
import StatusBadge from '../common/StatusBadge'

function CandidateDetail({ candidate, processTitle, onOpenResume, onClose }) {
  if (!candidate) return null

  return (
    <div className="overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="detail-panel audit-detail-panel" role="dialog" aria-modal="true" aria-labelledby="candidate-name">
        <div className="panel-topline">
          <span className="panel-eyebrow"><Icon name="file" size={15} /> AUDITORÍA DE CANDIDATURA</span>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Cerrar auditoría">
            <Icon name="close" size={19} />
          </button>
        </div>

        <div className="detail-intro audit-detail-intro">
          <span className={`detail-avatar ${candidate.avatarColor}`}>{candidate.initials}</span>
          <h2 id="candidate-name">{candidate.name}</h2>
          <p>{processTitle}</p>
          <StatusBadge status={candidate.status} />
        </div>

        <div className="detail-contact">
          <div><Icon name="pin" size={17} /><span>{candidate.location}</span></div>
          <div><Icon name="clock" size={17} /><span>{candidate.age} · {candidate.experience}</span></div>
        </div>

        <div className="detail-section">
          <h3>Resumen del perfil</h3>
          <p>{candidate.summary}</p>
        </div>

        <a
          className="resume-link"
          href={`#curriculum-${candidate.id}`}
          onClick={(event) => {
            event.preventDefault()
            onOpenResume(candidate)
          }}
        >
          <Icon name="file" size={16} />
          Abrir currículum completo
          <Icon name="arrowRight" size={15} />
        </a>

        <div className="detail-section adjustment-card">
          <span className="detail-card-eyebrow">AJUSTE DECLARADO · SIN ETIQUETAS</span>
          <p>“{candidate.adjustmentRequest}”</p>
        </div>

        <div className="detail-section ats-reason-card">
          <span className="detail-card-eyebrow">MOTIVO INDICADO POR EL ATS</span>
          <p>{candidate.atsReason}</p>
        </div>

        <div className="detail-section shield-response-card">
          <div className="shield-title">
            <span className="shield-icon"><Icon name="check" size={16} /></span>
            <div>
              <span className="detail-card-eyebrow">ESCUDO LABORAL</span>
              <h3>Respuesta preventiva</h3>
            </div>
          </div>
          <p className="shield-summary">{candidate.shieldResponse}</p>
          <ul className="shield-actions">
            {candidate.shieldActions.map((action) => <li key={action}>{action}</li>)}
          </ul>
        </div>

        <p className="audit-disclaimer">
          Esta revisión señala barreras potenciales; no determina la aptitud ni toma decisiones de contratación.
        </p>
      </section>
    </div>
  )
}

export default CandidateDetail
