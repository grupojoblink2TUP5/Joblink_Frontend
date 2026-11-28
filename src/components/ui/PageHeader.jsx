import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

const PageHeader = ({ title, subtitle, backTo, actions, children }) => {
  const navigate = useNavigate();

  return (
    <div className="jl-page-header">
      <div className="jl-page-header-left">
        {backTo !== false && (
          <Button
            variant="light"
            className="jl-back-btn"
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Volver</span>
          </Button>
        )}
        <div>
          <h1 className="jl-page-title">{title}</h1>
          {subtitle && <p className="jl-page-subtitle">{subtitle}</p>}
        </div>
      </div>
      <div className="jl-page-header-actions">
        {actions}
        {children}
      </div>
    </div>
  );
};

export default PageHeader;
