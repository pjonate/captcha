import Icon from '../common/Icon'

function Topbar() {
  const today = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  return (
    <header className="topbar">
      <div className="breadcrumbs">
        <span>Escudo Laboral</span>
        <Icon name="chevron" size={15} />
        <strong>Auditoría preventiva</strong>
      </div>
      <div className="topbar-actions">
        <span className="today-label">{today.charAt(0).toLocaleUpperCase('es-AR') + today.slice(1)}</span>
        <button className="icon-button notification-button" type="button" aria-label="Notificaciones">
          <Icon name="bell" size={19} />
          <span className="notification-dot" />
        </button>
        <div className="topbar-avatar" aria-label="Perfil de María García">MG</div>
      </div>
    </header>
  )
}

export default Topbar
