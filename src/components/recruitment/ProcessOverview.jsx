import Icon from '../common/Icon'

const stages = [
  { name: 'Postulación', count: '3 candidatos', className: 'stage-done' },
  { name: 'Revisión de CV', count: '3 candidatos', className: 'stage-done' },
  { name: 'Entrevista', count: '3 entrevistas realizadas', className: 'stage-done' },
  { name: 'Decisión final', count: '3 decisiones pendientes', className: 'stage-current' },
]

function ProcessOverview({ onClose }) {
  return (
    <div className="overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="process-panel" role="dialog" aria-modal="true" aria-labelledby="process-title">
        <div className="panel-topline">
          <span className="panel-eyebrow"><Icon name="sparkle" size={16} /> SUPERVISIÓN</span>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Cerrar supervisión">
            <Icon name="close" size={19} />
          </button>
        </div>
        <div className="process-heading">
          <span className="process-heading-icon"><Icon name="chart" size={21} /></span>
          <div>
            <h2 id="process-title">Proceso de selección</h2>
            <p>Selección en curso · Actualizado hoy</p>
          </div>
        </div>
        <div className="process-summary">
          <div><strong>3</strong><span>candidatos en proceso</span></div>
          <div><strong>3 de 3</strong><span>entrevistas realizadas</span></div>
        </div>
        <div className="process-section-heading">
          <h3>Etapas del proceso</h3>
          <span>4 etapas</span>
        </div>
        <div className="process-stages">
          {stages.map((stage, index) => (
            <div className={`process-stage ${stage.className}`} key={stage.name}>
              <span className="stage-marker">{stage.className === 'stage-done' ? <Icon name="check" size={13} /> : index + 1}</span>
              <div className="stage-copy"><strong>{stage.name}</strong><span>{stage.count}</span></div>
              {index < stages.length - 1 && <span className="stage-connector" />}
            </div>
          ))}
        </div>
        <div className="supervision-note">
          <span className="supervision-note-icon"><Icon name="check" size={17} /></span>
          <div>
            <strong>Entrevistas completadas</strong>
            <p>Los 3 candidatos ya fueron entrevistados. Falta registrar la decisión final de cada candidatura.</p>
          </div>
        </div>
        <button className="button button-primary process-done" type="button" onClick={onClose}>
          Listo
          <Icon name="arrowRight" size={17} />
        </button>
      </section>
    </div>
  )
}

export default ProcessOverview
