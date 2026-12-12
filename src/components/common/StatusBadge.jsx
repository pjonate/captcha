const statusClassNames = {
  'Descarte ATS a revisar': 'status-review',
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
