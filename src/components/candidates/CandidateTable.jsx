import Icon from '../common/Icon'
import StatusBadge from '../common/StatusBadge'

function CandidateTable({ candidates, onSelectCandidate }) {
  if (candidates.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon"><Icon name="search" size={23} /></span>
        <strong>No encontramos postulantes</strong>
        <p>Prueba con otro nombre, ajuste o motivo de descarte.</p>
      </div>
    )
  }

  return (
    <div className="table-scroll">
      <table className="candidate-table">
        <thead>
          <tr>
            <th scope="col">POSTULANTE</th>
            <th scope="col">SEÑAL PARA REVISAR</th>
            <th scope="col">ESTADO</th>
            <th scope="col"><span className="visually-hidden">Ver auditoría</span></th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr
              key={candidate.id}
              className="candidate-row"
              onClick={() => onSelectCandidate(candidate)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelectCandidate(candidate)
                }
              }}
              tabIndex={0}
              aria-label={`Auditar candidatura de ${candidate.name}`}
            >
              <td>
                <div className="candidate-person">
                  <span className={`candidate-avatar ${candidate.avatarColor}`}>{candidate.initials}</span>
                  <span className="candidate-person-copy">
                    <strong>{candidate.name}</strong>
                    <small>{candidate.age} · {candidate.experience}</small>
                  </span>
                </div>
              </td>
              <td><span className="audit-signal">{candidate.auditLabel}</span></td>
              <td><StatusBadge status={candidate.status} /></td>
              <td><Icon name="chevron" size={17} className="row-chevron" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CandidateTable
