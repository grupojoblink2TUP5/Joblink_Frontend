import { Link, useNavigate } from 'react-router';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBriefcase,
  faBuilding,
  faFileLines,
  faUserTie,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth';
import './HomePage.css';

const features = [
  {
    icon: faBriefcase,
    title: 'Ofertas actualizadas',
    text: 'Explorá oportunidades laborales y pasantías publicadas por empresas verificadas.',
  },
  {
    icon: faUserTie,
    title: 'Postulaciones simples',
    text: 'Aplicá con tu perfil y tu CV en pocos pasos, y seguí el estado de cada postulación.',
  },
  {
    icon: faBuilding,
    title: 'Empresas y reclutadores',
    text: 'Gestioná empresas, publicá ofertas y acompañá a los candidatos en cada etapa.',
  },
  {
    icon: faFileLines,
    title: 'Perfil profesional',
    text: 'Cargá tu CV, formación y experiencia para destacar frente a los reclutadores.',
  },
];

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <section className="jl-hero">
        <div className="jl-hero-inner">
          <div>
            <span className="jl-eyebrow">Bolsa de trabajo</span>
            <h1>Conectamos talento con oportunidades reales</h1>
            <p>
              JobLink reúne ofertas laborales, empresas y candidatos en un solo
              lugar. Creá tu perfil, postulate y seguí cada etapa del proceso
              desde tu panel.
            </p>
            <div className="jl-hero-actions">
              {!user && (
                <>
                  <Button variant="success" onClick={() => navigate('/register')}>
                    Crear mi cuenta
                    <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
                  </Button>
                  <Button variant="outline-light" onClick={() => navigate('/login')}>
                    Iniciar sesión
                  </Button>
                </>
              )}
              {user && (
                <>
                  <Button variant="success" onClick={() => navigate('/jobs')}>
                    Ver ofertas
                    <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
                  </Button>
                  <Button variant="outline-light" onClick={() => navigate('/dashboard')}>
                    Ir a mi panel
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="jl-hero-card">
            <h2>¿Cómo funciona?</h2>
            <div className="jl-hero-step">
              <span className="jl-hero-step-number">1</span>
              <div>
                <strong>Creá tu cuenta</strong>
                <span>Registrate como candidato en segundos.</span>
              </div>
            </div>
            <div className="jl-hero-step">
              <span className="jl-hero-step-number">2</span>
              <div>
                <strong>Completá tu perfil</strong>
                <span>Sumá tu CV, formación y experiencia.</span>
              </div>
            </div>
            <div className="jl-hero-step">
              <span className="jl-hero-step-number">3</span>
              <div>
                <strong>Postulate</strong>
                <span>Enviá tu postulación y seguí su estado.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="jl-home-section">
        <div className="jl-home-section-head">
          <span className="jl-eyebrow">Todo en un solo lugar</span>
          <h2>Herramientas para candidatos y empresas</h2>
          <p>
            Una plataforma pensada para simplificar la búsqueda laboral y la
            gestión de procesos de selección.
          </p>
        </div>

        <div className="jl-feature-grid">
          {features.map((feature) => (
            <article className="jl-feature" key={feature.title}>
              <div className="jl-feature-icon">
                <FontAwesomeIcon icon={feature.icon} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="jl-home-section">
        <div className="jl-home-cta">
          <div>
            <h2>¿Listo para dar el próximo paso?</h2>
            <p>
              {user
                ? 'Explorá las ofertas disponibles y encontrá tu próxima oportunidad.'
                : 'Creá tu cuenta gratuita y empezá a postularte hoy mismo.'}
            </p>
          </div>
          {user ? (
            <Button variant="light" size="lg" onClick={() => navigate('/jobs')}>
              Explorar ofertas
            </Button>
          ) : (
            <Link to="/register" className="btn btn-light btn-lg">
              Registrarme
            </Link>
          )}
        </div>
      </section>
    </>
  );
};

export default HomePage;
