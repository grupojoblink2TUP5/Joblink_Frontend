import { Link } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faBriefcase,
  faBuilding,
  faClipboardList,
  faFileLines,
  faUser,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { Badge } from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';
import { roleBadge, roleLabel } from '../../utils/enums';

const candidateLinks = [
  {
    to: '/jobs',
    icon: faBriefcase,
    title: 'Buscar ofertas',
    text: 'Explorá las ofertas abiertas y postulate.',
  },
  {
    to: '/my-applications',
    icon: faClipboardList,
    title: 'Mis postulaciones',
    text: 'Revisá el estado de cada postulación.',
  },
  {
    to: '/profile',
    icon: faUser,
    title: 'Mi perfil',
    text: 'Actualizá tus datos, CV, formación y experiencia.',
  },
  {
    to: '/notifications',
    icon: faBell,
    title: 'Notificaciones',
    text: 'Enterate de las novedades de tus procesos.',
  },
];

const recruiterLinks = [
  {
    to: '/manage/jobs',
    icon: faBriefcase,
    title: 'Gestionar ofertas',
    text: 'Creá, editá y administrá el estado de tus ofertas.',
  },
  {
    to: '/manage/companies',
    icon: faBuilding,
    title: 'Empresas',
    text: 'Gestioná las empresas que representás.',
  },
  {
    to: '/applications',
    icon: faClipboardList,
    title: 'Postulaciones',
    text: 'Revisá candidatos y actualizá sus estados.',
  },
  {
    to: '/notifications',
    icon: faBell,
    title: 'Notificaciones',
    text: 'Consultá tus avisos y actualizaciones.',
  },
];

const adminLinks = [
  {
    to: '/manage/users',
    icon: faUsers,
    title: 'Usuarios',
    text: 'Activá usuarios y asigná roles.',
  },
  {
    to: '/manage/companies',
    icon: faBuilding,
    title: 'Empresas',
    text: 'Aprobá empresas y administrá su información.',
  },
  {
    to: '/manage/jobs',
    icon: faBriefcase,
    title: 'Ofertas',
    text: 'Supervisá las ofertas publicadas.',
  },
  {
    to: '/applications',
    icon: faClipboardList,
    title: 'Postulaciones',
    text: 'Seguí los procesos de selección.',
  },
  {
    to: '/notifications',
    icon: faBell,
    title: 'Notificaciones',
    text: 'Enviá avisos y revisá los existentes.',
  },
];

const DashboardMain = () => {
  const { user, isAdmin, isRecruiter, isCandidate } = useAuth();

  const links = isAdmin
    ? adminLinks
    : isRecruiter
      ? recruiterLinks
      : isCandidate
        ? candidateLinks
        : [];

  return (
    <div className="jl-page">
      <section className="jl-welcome">
        <span className="jl-eyebrow">Panel de control</span>
        <h1>
          Hola, {user?.firstName || 'bienvenido'} 👋
        </h1>
        <p>
          {isCandidate &&
            'Este es tu espacio para encontrar oportunidades y seguir tus postulaciones.'}
          {isRecruiter &&
            'Administrá tus empresas, publicá ofertas y gestioná a los candidatos.'}
          {isAdmin &&
            'Supervisá usuarios, empresas, ofertas y postulaciones de la plataforma.'}
        </p>
        <div className="mt-3">
          <Badge bg={roleBadge(user?.role)} className="px-3 py-2">
            {roleLabel(user?.role)}
          </Badge>
        </div>
      </section>

      <div className="jl-dashboard-grid">
        {links.map((link) => (
          <Link to={link.to} className="jl-dashboard-card" key={link.to}>
            <div className="jl-dashboard-icon">
              <FontAwesomeIcon icon={link.icon} />
            </div>
            <h3>{link.title}</h3>
            <p>{link.text}</p>
          </Link>
        ))}
      </div>

      {(isCandidate || isRecruiter) && (
        <section className="jl-section">
          <div className="jl-detail-panel">
            <h2 className="jl-section-title">
              <FontAwesomeIcon icon={faFileLines} className="me-2" />
              ¿Necesitás ayuda?
            </h2>
            <p className="jl-muted mb-0">
              Recordá que los administradores gestionan los roles y la
              aprobación de empresas. Si tu cuenta aún no tiene el rol
              adecuado, contactá al equipo de JobLink.
            </p>
          </div>
        </section>
      )}
    </div>
  );
};

export default DashboardMain;
