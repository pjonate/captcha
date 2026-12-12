import { useEffect, useState } from 'react'
import Icon from '../common/Icon'
import { downloadCandidateResume, loadResumePdfGenerator } from '../../services/resumePdfService'

function CandidateResume({ candidate, processTitle, onClose }) {
  const [pdfState, setPdfState] = useState({ candidateId: '', generator: null, error: '' })
  const pdfGenerator = candidate?.id === pdfState.candidateId ? pdfState.generator : null
  const downloadError = candidate?.id === pdfState.candidateId ? pdfState.error : ''

  useEffect(() => {
    if (!candidate) return undefined

    let isMounted = true

    loadResumePdfGenerator()
      .then((generator) => {
        if (isMounted) setPdfState({ candidateId: candidate.id, generator, error: '' })
      })
      .catch((error) => {
        console.error('No se pudo cargar el generador de PDF.', error)
        if (isMounted) {
          setPdfState({
            candidateId: candidate.id,
            generator: null,
            error: 'No se pudo preparar el PDF. Intenta nuevamente.',
          })
        }
      })

    return () => {
      isMounted = false
    }
  }, [candidate])

  if (!candidate) return null

  function handleDownload() {
    if (!pdfGenerator) return
    setPdfState((current) => ({ ...current, error: '' }))
    try {
      downloadCandidateResume(candidate, processTitle, pdfGenerator)
    } catch (error) {
      console.error('No se pudo generar el currículum en PDF.', error)
      setPdfState({
        candidateId: candidate.id,
        generator: pdfGenerator,
        error: 'No se pudo generar el PDF. Intenta nuevamente.',
      })
    }
  }

  return (
    <div className="overlay resume-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="resume-modal" role="dialog" aria-modal="true" aria-labelledby="resume-name">
        <header className="resume-modal-header">
          <div>
            <span className="panel-eyebrow"><Icon name="file" size={15} /> VISTA DE CURRÍCULUM</span>
            <span className="resume-demo-label">Perfil sintético de demostración</span>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Cerrar currículum">
            <Icon name="close" size={19} />
          </button>
        </header>

        <article className="resume-paper">
          <div className="resume-brand">ESCUDO LABORAL <span>·</span> PERFIL PROFESIONAL</div>
          <h2 id="resume-name">{candidate.name}</h2>
          <p className="resume-target-role">{processTitle}</p>
          <div className="resume-meta">
            <span><Icon name="pin" size={15} /> {candidate.location}</span>
            <span><Icon name="clock" size={15} /> {candidate.experience}</span>
          </div>

          <section className="resume-section">
            <h3>Perfil profesional</h3>
            <p>{candidate.cvSummary}</p>
          </section>

          <section className="resume-section">
            <h3>Experiencia profesional</h3>
            <div className="resume-entry-list">
              {candidate.professionalHistory.map((item) => (
                <article className="resume-entry" key={`${item.title}-${item.period}`}>
                  <div className="resume-entry-heading">
                    <div>
                      <h4>{item.title}</h4>
                      <span>{item.company}</span>
                    </div>
                    <time>{item.period}</time>
                  </div>
                  <ul>
                    {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="resume-section">
            <h3>Formación académica</h3>
            <div className="resume-entry-list">
              {candidate.educationHistory.map((item) => (
                <article className="resume-entry education-entry" key={`${item.title}-${item.period}`}>
                  <div className="resume-entry-heading">
                    <div>
                      <h4>{item.title}</h4>
                      <span>{item.institution}</span>
                    </div>
                    <time>{item.period}</time>
                  </div>
                  {item.detail && <p>{item.detail}</p>}
                </article>
              ))}
            </div>
          </section>

          <section className="resume-section resume-skills-section">
            <h3>Competencias</h3>
            <div className="resume-skills">
              {candidate.technicalSkills.map((skill) => <span key={skill}>{skill}</span>)}
            </div>
          </section>
          <p className="resume-disclaimer">Historial sintético creado para ilustrar el proceso. No representa una postulación real.</p>
        </article>

        <footer className="resume-modal-footer">
          <span>El PDF contiene solo información curricular; no incluye ajustes ni motivos del ATS.</span>
          <button
            className="button button-primary"
            type="button"
            onClick={handleDownload}
            disabled={!pdfGenerator}
          >
            <Icon name="download" size={16} />
            {pdfGenerator ? 'Descargar PDF' : 'Preparando PDF…'}
          </button>
        </footer>
        {downloadError && <p className="resume-download-error" role="alert">{downloadError}</p>}
      </section>
    </div>
  )
}

export default CandidateResume
