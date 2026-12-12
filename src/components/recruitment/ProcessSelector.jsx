function ProcessSelector({ processes, activeProcess, onSelectProcess, disabled = false }) {
  return (
    <div className="process-selector" role="tablist" aria-label="Seleccionar proceso de contratación">
      {processes.map((process) => (
        <button
          className={`process-select-card ${activeProcess?.id === process.id ? 'selected' : ''}`}
          type="button"
          role="tab"
          aria-selected={activeProcess?.id === process.id}
          aria-controls="active-process"
          disabled={disabled}
          onClick={() => onSelectProcess(process.id)}
          key={process.id}
        >
          <span className="process-select-number">ESCENARIO {process.number}</span>
          <strong>{process.title}</strong>
          <span className="process-select-footer">
            <span>{process.applicantsCount} postulantes · {process.department}</span>
            <span className="process-risk-count">{process.auditFindings.length} señales</span>
          </span>
        </button>
      ))}
    </div>
  )
}

export default ProcessSelector
