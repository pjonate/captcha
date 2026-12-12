import Icon from '../common/Icon'

const stages = [
  { name: 'Postulación', count: '128', className: 'stage-done' },
  { name: 'Revisión', count: '24', className: 'stage-current' },
  { name: 'Entrevista', count: '8', className: '' },
  { name: 'Finalistas', count: '3', className: '' },
  { name: 'Contratación', count: '—', className: '' },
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
            <p>Diseñadora de Producto · Actualizado hoy</p>
          </div>
        </div>
        <div className="process-summary">
          <div><strong>128</strong><span>postulaciones recibidas</span></div>
          <div><strong>19 días</strong><span>tiempo promedio de cobertura</span></div>
        </div>
        <div className="process-section-heading">
          <h3>Etapas del proceso</h3>
          <span>5 etapas</span>
        </div>
        <div className="process-stages">
          {stages.map((stage, index) => (
            <div className={`process-stage ${stage.className}`} key={stage.name}>
              <span className="stage-marker">{stage.className === 'stage-done' ? <Icon name="check" size={13} /> : index + 1}</span>
              <div className="stage-copy"><strong>{stage.name}</strong><span>{stage.count} candidatos</span></div>
              {index < stages.length - 1 && <span className="stage-connector" />}
            </div>
          ))}
        </div>
        <div className="supervision-note">
          <span className="supervision-note-icon"><Icon name="check" size={17} /></span>
          <div>
            <strong>Todo en orden</strong>
            <p>Las etapas y los candidatos están actualizados. No hay tareas vencidas.</p>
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
