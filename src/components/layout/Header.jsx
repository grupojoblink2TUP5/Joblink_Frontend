import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { Badge, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faBriefcase,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth';
import { roleBadge, roleLabel } from '../../utils/enums';
import {
  getUnreadNotificationCount,
  NOTIFICATIONS_CHANGED_EVENT,
} from '../../services/notificationServices';
import './header.css';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    if (!user?.id) {
      setUnreadCount(0);
      return;
    }

    try {
      setUnreadCount(await getUnreadNotificationCount());
    } catch {
      // Si falla la consulta conservamos el último valor conocido.
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      setUnreadCount(0);
      return undefined;
    }

    loadUnreadCount();

    const interval = window.setInterval(loadUnreadCount, 30000);
    const handleChanged = () => loadUnreadCount();
    const handleFocus = () => loadUnreadCount();

    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, handleChanged);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, handleChanged);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user?.id, loadUnreadCount]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="jl-header">
      <div className="jl-header-inner">
        <Link to="/" className="jl-brand">
          <span className="jl-brand-icon">
            <FontAwesomeIcon icon={faBriefcase} />
          </span>
          JobLink
        </Link>

        <nav className="jl-nav">
          <NavLink to="/" end>
            Inicio
          </NavLink>
          {user && <NavLink to="/jobs">Ofertas</NavLink>}
          {user && <NavLink to="/dashboard">Mi panel</NavLink>}
          {user && <NavLink to="/profile">Mi perfil</NavLink>}
          <NavLink to="/about-us">Nosotros</NavLink>
          <NavLink to="/contact">Contacto</NavLink>
        </nav>

        <div className="jl-auth">
          {!user && (
            <>
              <Button
                variant="outline-primary"
                onClick={() => navigate('/login')}
              >
                Iniciar sesión
              </Button>
              <Button variant="primary" onClick={() => navigate('/register')}>
                Registrarse
              </Button>
            </>
          )}

          {user && (
            <>
              <Link
                to="/notifications"
                className="jl-notification-link"
                title={`Notificaciones${unreadCount > 0 ? ` (${unreadCount} sin leer)` : ''}`}
                aria-label={`Notificaciones${unreadCount > 0 ? `, ${unreadCount} sin leer` : ''}`}
              >
                <FontAwesomeIcon icon={faBell} />
                {unreadCount > 0 && (
                  <span className="jl-notification-badge">
                    {unreadCount > 99 ? '+99' : unreadCount}
                  </span>
                )}
              </Link>
              <div className="jl-user">
                <div className="jl-user-info">
                  <span className="jl-user-name">
                    {user.firstName} {user.lastName}
                  </span>
                </div>
                <Badge bg={roleBadge(user.role)}>{roleLabel(user.role)}</Badge>
              </div>
              <Button variant="outline-secondary" onClick={handleLogout}>
                <FontAwesomeIcon icon={faRightFromBracket} className="me-2" />
                Salir
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
