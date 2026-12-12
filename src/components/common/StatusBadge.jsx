const statusClassNames = {
  'Nuevo': 'status-new',
  'En revisión': 'status-review',
  'Entrevista realizada': 'status-complete',
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${statusClassNames[status] || ''}`}>
      <span className="status-dot" />
      {status}
    </span>
  )
}

export default StatusBadge
