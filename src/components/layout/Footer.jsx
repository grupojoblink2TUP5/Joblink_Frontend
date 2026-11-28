import { Link } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBriefcase,
  faEnvelope,
  faLocationDot,
  faPhone,
} from '@fortawesome/free-solid-svg-icons';
import './footer.css';

const Footer = () => (
  <footer className="jl-footer">
    <div className="jl-footer-inner">
      <div>
        <div className="jl-footer-brand">
          <span className="jl-brand-icon">
            <FontAwesomeIcon icon={faBriefcase} />
          </span>
          JobLink
        </div>
        <p>
          La plataforma que conecta candidatos, reclutadores y empresas para
          encontrar la oportunidad laboral ideal.
        </p>
      </div>

      <div>
        <h3>Accesos rápidos</h3>
        <ul>
          <li>
            <Link to="/">Inicio</Link>
          </li>
          <li>
            <Link to="/jobs">Ofertas laborales</Link>
          </li>
          <li>
            <Link to="/about-us">Sobre nosotros</Link>
          </li>
          <li>
            <Link to="/contact">Contacto</Link>
          </li>
        </ul>
      </div>

      <div className="jl-footer-contact">
        <h3>Contacto</h3>
        <span>
          <FontAwesomeIcon icon={faEnvelope} /> contacto@joblink.com
        </span>
        <span>
          <FontAwesomeIcon icon={faPhone} /> +54 9 341 555-0123
        </span>
        <span>
          <FontAwesomeIcon icon={faLocationDot} /> Rosario, Santa Fe, Argentina
        </span>
      </div>
    </div>

    <div className="jl-footer-bottom">
      &copy; {new Date().getFullYear()} JobLink. Todos los derechos reservados.
    </div>
  </footer>
);

export default Footer;
