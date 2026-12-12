import Icon from '../common/Icon'
import StatusBadge from '../common/StatusBadge'

function CandidateTable({ candidates, onSelectCandidate }) {
  if (candidates.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon"><Icon name="search" size={23} /></span>
        <strong>No encontramos candidatos</strong>
        <p>Prueba con otro nombre, puesto o estado.</p>
      </div>
    )
  }

  return (
    <div className="table-scroll">
      <table className="candidate-table">
        <thead>
          <tr>
            <th scope="col">CANDIDATO</th>
            <th scope="col">PUESTO</th>
            <th scope="col">EXPERIENCIA</th>
            <th scope="col">ESTADO</th>
            <th scope="col">FECHA</th>
            <th scope="col"><span className="visually-hidden">Ver perfil</span></th>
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
              aria-label={`Ver perfil de ${candidate.name}`}
            >
              <td>
                <div className="candidate-person">
                  <span className={`candidate-avatar ${candidate.avatarColor}`}>{candidate.initials}</span>
                  <span className="candidate-person-copy">
                    <strong>{candidate.name}</strong>
                    <small>{candidate.email}</small>
                  </span>
                </div>
              </td>
              <td><span className="candidate-role">{candidate.role}</span></td>
              <td><span className="experience-value">{candidate.experience}</span></td>
              <td><StatusBadge status={candidate.status} /></td>
              <td><span className="date-value">{candidate.date}</span></td>
              <td><Icon name="chevron" size={17} className="row-chevron" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CandidateTable
