import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router';

const Forbidden = () => {
  const navigate = useNavigate();

  return (
    <div className="jl-centered flex-column text-center">
      <span className="jl-eyebrow">Acceso restringido</span>
      <h2 className="mt-2">No tenés permisos para ver esta sección</h2>
      <p className="jl-muted mb-4">
        Iniciá sesión con un usuario con el rol adecuado o volvé al panel.
      </p>
      <div className="d-flex gap-2">
        <Button variant="primary" onClick={() => navigate('/dashboard')}>
          Ir a mi panel
        </Button>
        <Button variant="outline-secondary" onClick={() => navigate('/')}>
          Volver al inicio
        </Button>
      </div>
    </div>
  );
};

export default Forbidden;
