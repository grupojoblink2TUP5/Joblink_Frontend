import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock,
  faEnvelope,
  faLocationDot,
  faPhone,
} from '@fortawesome/free-solid-svg-icons';
import './PageStyles.css';

const Contact = () => (
  <div className="jl-public-page">
    <div className="jl-public-hero">
      <span className="jl-eyebrow">Contacto</span>
      <h1>¿Necesitás ayuda con JobLink?</h1>
      <p>
        Comunicate con nuestro equipo para consultas sobre cuentas, empresas,
        ofertas o postulaciones.
      </p>
    </div>

    <div className="jl-info-grid">
      <article className="jl-info-card">
        <h3>Canales de contacto</h3>
        <div className="jl-contact-row">
          <div className="jl-contact-icon">
            <FontAwesomeIcon icon={faEnvelope} />
          </div>
          <div>
            <div className="jl-muted small">Email</div>
            <strong>contacto@joblink.com</strong>
          </div>
        </div>
        <div className="jl-contact-row">
          <div className="jl-contact-icon">
            <FontAwesomeIcon icon={faPhone} />
          </div>
          <div>
            <div className="jl-muted small">Teléfono</div>
            <strong>+54 9 341 555-0123</strong>
          </div>
        </div>
        <div className="jl-contact-row">
          <div className="jl-contact-icon">
            <FontAwesomeIcon icon={faLocationDot} />
          </div>
          <div>
            <div className="jl-muted small">Oficina</div>
            <strong>Rosario, Santa Fe, Argentina</strong>
          </div>
        </div>
      </article>

      <article className="jl-info-card">
        <h3>Horarios de atención</h3>
        <div className="jl-contact-row">
          <div className="jl-contact-icon">
            <FontAwesomeIcon icon={faClock} />
          </div>
          <div>
            <div className="jl-muted small">Lunes a viernes</div>
            <strong>9:00 a 18:00 hs</strong>
          </div>
        </div>
        <p className="jl-muted mt-3 mb-0">
          Para consultas sobre una postulación puntual, incluí el número de
          postulación y el email de tu cuenta.
        </p>
      </article>
    </div>
  </div>
);

export default Contact;
