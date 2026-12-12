import Icon from '../common/Icon'
import StatusBadge from '../common/StatusBadge'

function CandidateDetail({ candidate, onClose }) {
  if (!candidate) return null

  return (
    <div className="overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="detail-panel" role="dialog" aria-modal="true" aria-labelledby="candidate-name">
        <div className="panel-topline">
          <span className="panel-eyebrow"><Icon name="file" size={15} /> PERFIL DEL CANDIDATO</span>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Cerrar perfil">
            <Icon name="close" size={19} />
          </button>
        </div>

        <div className="detail-intro">
          <span className={`detail-avatar ${candidate.avatarColor}`}>{candidate.initials}</span>
          <h2 id="candidate-name">{candidate.name}</h2>
          <p>{candidate.role}</p>
          <StatusBadge status={candidate.status} />
        </div>

        <div className="detail-contact">
          <div><Icon name="mail" size={17} /><span>{candidate.email}</span></div>
          <div><Icon name="pin" size={17} /><span>{candidate.location}</span></div>
          <div><Icon name="clock" size={17} /><span>{candidate.experience} de experiencia</span></div>
        </div>

        <div className="detail-section">
          <h3>Acerca del perfil</h3>
          <p>{candidate.summary}</p>
        </div>

        <div className="detail-section">
          <h3>Habilidades destacadas</h3>
          <div className="skill-list">
            {candidate.skills.map((skill) => <span className="skill-tag" key={skill}>{skill}</span>)}
          </div>
        </div>

        <div className="detail-section interview-section">
          <div className="interview-section-heading">
            <h3>Entrevista realizada</h3>
            <span className="interview-complete"><Icon name="check" size={13} /> Completada</span>
          </div>
          <div className="interview-details">
            <span><strong>Fecha</strong>{candidate.interview.date}</span>
            <span><strong>Entrevistó</strong>{candidate.interview.interviewer}</span>
            <span><strong>Evaluación</strong>{candidate.interview.evaluation}</span>
          </div>
          <p className="interview-notes">{candidate.interview.notes}</p>
        </div>

        <div className="detail-section detail-education">
          <h3>Formación</h3>
          <strong>{candidate.education}</strong>
          <span>{candidate.educationDetail}</span>
        </div>

        <div className="detail-footer">
          <span><Icon name="file" size={17} /> {candidate.cvFile}</span>
          <span className="detail-updated">Actualizado {candidate.date}</span>
        </div>
      </section>
    </div>
  )
}

export default CandidateDetail
