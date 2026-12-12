import Icon from '../common/Icon'

const riskLabels = {
  alto: 'Riesgo alto',
  medio: 'Riesgo medio',
  bajo: 'Riesgo bajo',
}

function AuditReport({ process, result, onClose }) {
  if (!process || !result) return null

  const { report } = result
  const generatedAt = new Date(result.generatedAt).toLocaleString('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <div className="overlay audit-report-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        className="audit-report-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-report-title"
      >
        <div className="audit-report-header">
          <div>
            <span className="panel-eyebrow"><Icon name="sparkle" size={15} /> INFORME DE AUDITORÍA</span>
            <h2 id="audit-report-title">{process.title}</h2>
            <p>Generado por {result.model} · {generatedAt}</p>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Cerrar informe">
            <Icon name="close" size={19} />
          </button>
        </div>

        <div className={`audit-report-risk risk-${report.overallRisk}`}>
          <strong>{riskLabels[report.overallRisk]}</strong>
          <span>Orientativo. No es una puntuación ni una decisión de contratación.</span>
        </div>

        <section className="audit-report-section">
          <h3>Resumen ejecutivo</h3>
          <p>{report.executiveSummary}</p>
        </section>

        <section className="audit-report-section">
          <h3>Hallazgos y acciones recomendadas</h3>
          {report.findings.length > 0 ? (
            <div className="audit-report-findings">
              {report.findings.map((finding, index) => (
                <article className="audit-report-finding" key={`${finding.title}-${index}`}>
                  <div className="audit-finding-heading">
                    <div>
                      <span className="finding-category">{finding.category}</span>
                      <h4>{finding.title}</h4>
                    </div>
                    <span className={`finding-severity severity-${finding.severity}`}>Severidad {finding.severity}</span>
                  </div>
                  <blockquote>{finding.evidence}</blockquote>
                  <p>{finding.analysis}</p>
                  <div className="audit-recommendation">
                    <strong>Recomendación</strong>
                    <p>{finding.recommendation}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>No se identificaron hallazgos específicos en el texto analizado.</p>
          )}
        </section>

        <section className="audit-report-section audit-report-dimensions">
          <h3>Evaluación por dimensión</h3>
          <article><h4>Justicia e igualdad de oportunidades</h4><p>{report.fairness}</p></article>
          <article><h4>Transparencia</h4><p>{report.transparency}</p></article>
          <article><h4>Accesibilidad</h4><p>{report.accessibility}</p></article>
          <article><h4>Impacto socioeconómico</h4><p>{report.socioeconomicImpact}</p></article>
        </section>

        <section className="audit-report-section">
          <h3>Redacción alternativa sugerida</h3>
          <p className="audit-suggested-rewrite">{report.suggestedRewrite}</p>
        </section>

        <section className="audit-report-section">
          <h3>Lista de revisión humana</h3>
          <ul className="audit-report-list">
            {report.reviewChecklist.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        </section>

        <section className="audit-report-section">
          <h3>Contexto de postulantes · solo local</h3>
          <p className="audit-local-note">Estos antecedentes se muestran desde los datos de la página y no se enviaron a Gemini.</p>
          <div className="audit-local-candidates">
            {process.candidates.map((candidate) => (
              <article key={candidate.id}>
                <h4>{candidate.name} · {candidate.role}</h4>
                <p><strong>Motivo informado por el ATS:</strong> {candidate.atsReason}</p>
                <p><strong>Ajuste declarado:</strong> {candidate.adjustmentRequest}</p>
                <p><strong>Respuesta preventiva:</strong> {candidate.shieldResponse}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="audit-report-section">
          <h3>Alcances y limitaciones</h3>
          <ul className="audit-report-list">
            {report.limitations.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        </section>

        <p className="audit-report-disclaimer">
          Informe preventivo generado con IA. Verifica los hallazgos con una persona responsable y asesórate sobre la normativa aplicable. No usar como criterio automatizado para contratar o descartar.
        </p>
        <button className="button button-primary audit-report-close" type="button" onClick={onClose}>
          Cerrar informe
          <Icon name="arrowRight" size={17} />
        </button>
      </section>
    </div>
  )
}

export default AuditReport
