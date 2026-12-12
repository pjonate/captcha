import { useState } from 'react'
import CandidateDetail from '../components/candidates/CandidateDetail'
import CandidateTable from '../components/candidates/CandidateTable'
import Icon from '../components/common/Icon'
import ProcessOverview from '../components/recruitment/ProcessOverview'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import useCandidates from '../hooks/useCandidates'

const filters = ['Todos', 'Entrevista realizada']

function RecruitmentPage() {
  const {
    candidates,
    filteredCandidates,
    isLoading,
    error,
    query,
    setQuery,
    activeFilter,
    setActiveFilter,
  } = useCandidates()
  const [selectedCandidate, setSelectedCandidate] = useState(null)
  const [isProcessOpen, setIsProcessOpen] = useState(false)

  const countForStatus = (status) => (
    status === 'Todos'
      ? candidates.length
      : candidates.filter((candidate) => candidate.status === status).length
  )

  return (
    <div className="app-shell">
      <Sidebar onOpenProcess={() => setIsProcessOpen(true)} />
      <main className="main-area">
        <Topbar />
        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="page-kicker"><span className="kicker-line" /> TALENTO &amp; PERSONAS</div>
              <h1>Currículums</h1>
              <p className="page-subtitle">Encuentra el próximo talento que hará crecer al equipo.</p>
            </div>
            <button className="button button-outline" type="button" onClick={() => setIsProcessOpen(true)}>
              <Icon name="chart" size={17} />
              Supervisar proceso
            </button>
          </section>

          <section className="stats-grid" aria-label="Resumen de candidatos">
            <article className="stat-card">
              <div className="stat-card-top"><span>Candidatos en proceso</span><span className="stat-icon stat-icon-lilac"><Icon name="users" size={18} /></span></div>
              <div className="stat-value">{isLoading ? '—' : candidates.length}</div>
              <div className="stat-caption">postulantes activos</div>
              <span className="stat-decoration decoration-lilac" />
            </article>
            <article className="stat-card">
              <div className="stat-card-top"><span>Entrevistas realizadas</span><span className="stat-icon stat-icon-blue"><Icon name="check" size={18} /></span></div>
              <div className="stat-value">{isLoading ? '—' : countForStatus('Entrevista realizada')}<span className="stat-change">de 3</span></div>
              <div className="stat-caption">todas completadas</div>
              <span className="stat-decoration decoration-blue" />
            </article>
            <article className="stat-card">
              <div className="stat-card-top"><span>Pendientes de entrevista</span><span className="stat-icon stat-icon-peach"><Icon name="clock" size={18} /></span></div>
              <div className="stat-value">{isLoading ? '—' : candidates.length - countForStatus('Entrevista realizada')}</div>
              <div className="stat-caption">no quedan entrevistas por hacer</div>
              <span className="stat-decoration decoration-peach" />
            </article>
            <article className="stat-card">
              <div className="stat-card-top"><span>Decisiones pendientes</span><span className="stat-icon stat-icon-green"><Icon name="briefcase" size={18} /></span></div>
              <div className="stat-value">{isLoading ? '—' : countForStatus('Entrevista realizada')}</div>
              <div className="stat-caption">siguiente paso del proceso</div>
              <span className="stat-decoration decoration-green" />
            </article>
          </section>

          <section className="candidates-card" id="curriculums">
            <div className="list-heading">
              <div>
                <h2>Bandeja de currículums</h2>
                <p>Revisa y organiza los perfiles de tus postulantes.</p>
              </div>
              <span className="last-updated"><span className="live-dot" /> Actualizado hace unos minutos</span>
            </div>

            <div className="list-toolbar">
              <div className="filter-tabs" role="tablist" aria-label="Filtrar candidatos por estado">
                {filters.map((filter) => (
                  <button
                    className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === filter}
                    onClick={() => setActiveFilter(filter)}
                    key={filter}
                  >
                    {filter}
                    <span className="filter-count">{countForStatus(filter)}</span>
                  </button>
                ))}
              </div>
              <label className="search-field">
                <Icon name="search" size={17} />
                <input
                  type="search"
                  placeholder="Buscar candidato..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Buscar candidatos"
                />
                <kbd>⌘ K</kbd>
              </label>
            </div>

            {error ? (
              <div className="error-state" role="alert">{error}</div>
            ) : isLoading ? (
              <div className="loading-state">Cargando currículums...</div>
            ) : (
              <CandidateTable candidates={filteredCandidates} onSelectCandidate={setSelectedCandidate} />
            )}

            <div className="table-footer">
              <span>Mostrando <strong>{filteredCandidates.length}</strong> de <strong>{candidates.length}</strong> currículums recientes</span>
              <button className="text-button" type="button" onClick={() => {
                setActiveFilter('Todos')
                setQuery('')
              }}>
                Ver todos <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </section>

          <div className="privacy-note">
            <span className="privacy-icon"><Icon name="check" size={14} /></span>
            <span>La información de los candidatos es confidencial y solo visible para el equipo de Personas.</span>
          </div>
        </div>
      </main>
      <CandidateDetail candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />
      {isProcessOpen && <ProcessOverview onClose={() => setIsProcessOpen(false)} />}
    </div>
  )
}

export default RecruitmentPage
