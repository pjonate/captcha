import Icon from '../common/Icon'

function Sidebar({ onOpenProcess }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#inicio" aria-label="Nexo, inicio">
        <span className="brand-mark">n</span>
        <span>nexo<span className="brand-period">.</span></span>
      </a>

      <div className="workspace-switcher">
        <span className="workspace-avatar">A</span>
        <span className="workspace-copy">
          <strong>Acme Studio</strong>
          <small>Espacio de trabajo</small>
        </span>
        <Icon name="down" size={16} />
      </div>

      <nav className="side-nav" aria-label="Navegación principal">
        <p className="nav-label">AUDITORÍA</p>
        <a className="nav-link active" href="#curriculums" aria-current="page">
          <Icon name="briefcase" size={19} />
          <span>Procesos</span>
          <span className="nav-count">2</span>
        </a>
        <button className="nav-link nav-button" type="button" onClick={onOpenProcess}>
          <Icon name="briefcase" size={19} />
          <span>Supervisar proceso</span>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-card">
          <div className="profile-avatar">MG</div>
          <div className="profile-copy">
            <strong>María García</strong>
            <small>Equipo de Personas</small>
          </div>
          <button className="icon-button profile-menu" type="button" aria-label="Opciones de perfil">
            <span>···</span>
          </button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
