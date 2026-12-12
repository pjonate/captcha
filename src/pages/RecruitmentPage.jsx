import { useState } from 'react'
import CandidateDetail from '../components/candidates/CandidateDetail'
import CandidateResume from '../components/candidates/CandidateResume'
import CandidateTable from '../components/candidates/CandidateTable'
import Icon from '../components/common/Icon'
import AuditReport from '../components/recruitment/AuditReport'
import OfferAudit from '../components/recruitment/OfferAudit'
import ProcessOverview from '../components/recruitment/ProcessOverview'
import ProcessSelector from '../components/recruitment/ProcessSelector'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import useAudit from '../hooks/useAudit'
import useRecruitmentProcesses from '../hooks/useRecruitmentProcesses'

function RecruitmentPage() {
  const {
    processes,
    activeProcess,
    filteredCandidates,
    isLoading,
    error,
    query,
    setQuery,
    selectProcess,
  } = useRecruitmentProcesses()
  const { isAuditing, error: auditError, runAudit, clearError } = useAudit()
  const [selectedCandidate, setSelectedCandidate] = useState(null)
  const [resumeCandidate, setResumeCandidate] = useState(null)
  const [isProcessOpen, setIsProcessOpen] = useState(false)
  const [auditReport, setAuditReport] = useState(null)

  function handleSelectProcess(processId) {
    selectProcess(processId)
    setSelectedCandidate(null)
    setAuditReport(null)
    clearError()
  }

  async function handleRunAudit() {
    const processToAudit = activeProcess
    setAuditReport(null)
    const result = await runAudit(processToAudit)
    if (result) setAuditReport({ process: processToAudit, result })
  }

  return (
    <div className="app-shell">
      <Sidebar onOpenProcess={() => setIsProcessOpen(true)} />
      <main className="main-area">
        <Topbar />
        <div className="page-content audit-page-content">
          <section className="welcome-row">
            <div>
              <div className="page-kicker"><span className="kicker-line" /> ESCUDO LABORAL · PERSONAS</div>
              <h1>Auditoría preventiva</h1>
              <p className="page-subtitle">Revisa barreras de selección antes de que excluyan talento.</p>
            </div>
            <button
              className="button button-outline"
              type="button"
              onClick={() => setIsProcessOpen(true)}
              disabled={!activeProcess}
            >
              <Icon name="chart" size={17} />
              Supervisar proceso
            </button>
          </section>

          {error ? (
            <div className="error-state" role="alert">{error}</div>
          ) : isLoading ? (
            <div className="loading-state">Cargando procesos de selección...</div>
          ) : activeProcess ? (
            <>
              <ProcessSelector
                processes={processes}
                activeProcess={activeProcess}
                onSelectProcess={handleSelectProcess}
                disabled={isAuditing}
              />

              <section className="active-process" id="active-process" aria-live="polite">
                <div className="active-process-heading">
                  <div>
                    <span className="section-eyebrow">ESCENARIO {activeProcess.number} · {activeProcess.department.toUpperCase()}</span>
                    <h2>{activeProcess.title}</h2>
                  </div>
                  <div className="active-process-actions">
                    <span className="review-state"><span className="review-state-dot" /> Revisión humana requerida</span>
                    <button
                      className="button button-primary audit-trigger"
                      type="button"
                      onClick={handleRunAudit}
                      disabled={isAuditing}
                      aria-busy={isAuditing}
                    >
                      <Icon name="sparkle" size={16} />
                      {isAuditing ? 'Analizando oferta...' : 'Realizar auditoría'}
                    </button>
                  </div>
                </div>
                {auditError && <div className="audit-request-error" role="alert">{auditError}</div>}

                <section className="stats-grid audit-stats" aria-label="Resumen de auditoría">
                  <article className="stat-card">
                    <div className="stat-card-top"><span>Postulantes</span><span className="stat-icon stat-icon-lilac"><Icon name="users" size={18} /></span></div>
                    <div className="stat-value">{activeProcess.applicantsCount}</div>
                    <div className="stat-caption">en este proceso</div>
                    <span className="stat-decoration decoration-lilac" />
                  </article>
                  <article className="stat-card">
                    <div className="stat-card-top"><span>Descartes del ATS</span><span className="stat-icon stat-icon-peach"><Icon name="filter" size={18} /></span></div>
                    <div className="stat-value">{activeProcess.autoRejections}</div>
                    <div className="stat-caption">requieren revisión</div>
                    <span className="stat-decoration decoration-peach" />
                  </article>
                  <article className="stat-card">
                    <div className="stat-card-top"><span>Señales en la oferta</span><span className="stat-icon stat-icon-blue"><Icon name="file" size={18} /></span></div>
                    <div className="stat-value">{activeProcess.auditFindings.length}</div>
                    <div className="stat-caption">criterios para evaluar</div>
                    <span className="stat-decoration decoration-blue" />
                  </article>
                  <article className="stat-card">
                    <div className="stat-card-top"><span>Respuestas preventivas</span><span className="stat-icon stat-icon-green"><Icon name="check" size={18} /></span></div>
                    <div className="stat-value">{activeProcess.candidates.length}</div>
                    <div className="stat-caption">ajustes revisados</div>
                    <span className="stat-decoration decoration-green" />
                  </article>
                </section>

                <OfferAudit process={activeProcess} />

                <section className="candidates-card audit-candidates-card" id="curriculums">
                  <div className="list-heading">
                    <div>
                      <h2>Postulantes afectados por el filtro</h2>
                      <p>Abre cada candidatura para ver el ajuste declarado y la respuesta preventiva.</p>
                    </div>
                    <span className="last-updated"><span className="live-dot" /> Proceso {activeProcess.number} de 2</span>
                  </div>

                  <div className="list-toolbar audit-list-toolbar">
                    <span className="audit-table-note">Descarte automático detectado · sin decisión final</span>
                    <label className="search-field">
                      <Icon name="search" size={17} />
                      <input
                        type="search"
                        placeholder="Buscar postulante o señal..."
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        aria-label="Buscar postulantes y señales"
                      />
                    </label>
                  </div>

                  <CandidateTable
                    candidates={filteredCandidates}
                    onSelectCandidate={setSelectedCandidate}
                  />

                  <div className="table-footer">
                    <span>Mostrando <strong>{filteredCandidates.length}</strong> de <strong>{activeProcess.candidates.length}</strong> postulantes</span>
                    <span className="table-readonly"><Icon name="check" size={14} /> Revisión, no puntuación</span>
                  </div>
                </section>
              </section>
            </>
          ) : (
            <div className="empty-state">No hay procesos de selección para mostrar.</div>
          )}

          <div className="privacy-note">
            <span className="privacy-icon"><Icon name="check" size={14} /></span>
            <span>Los ajustes se registran sin pedir diagnósticos. La auditoría no puntúa personas ni decide contrataciones.</span>
          </div>
        </div>
      </main>
      <CandidateDetail
        candidate={selectedCandidate}
        processTitle={activeProcess?.title}
        onOpenResume={setResumeCandidate}
        onClose={() => setSelectedCandidate(null)}
      />
      <CandidateResume
        candidate={resumeCandidate}
        processTitle={activeProcess?.title}
        onClose={() => setResumeCandidate(null)}
      />
      {isProcessOpen && activeProcess && (
        <ProcessOverview process={activeProcess} onClose={() => setIsProcessOpen(false)} />
      )}
      {auditReport && (
        <AuditReport
          process={auditReport.process}
          result={auditReport.result}
          onClose={() => setAuditReport(null)}
        />
      )}
    </div>
  )
}

export default RecruitmentPage
