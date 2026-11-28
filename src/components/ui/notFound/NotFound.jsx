import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="jl-centered flex-column text-center">
      <span className="jl-eyebrow">Error 404</span>
      <h2 className="mt-2">La página que buscás no existe</h2>
      <p className="jl-muted mb-4">
        Puede que el enlace haya cambiado o que la página se haya eliminado.
      </p>
      <div className="d-flex gap-2">
        <Button variant="primary" onClick={() => navigate('/')}>
          Volver al inicio
        </Button>
        <Button variant="outline-secondary" onClick={() => navigate(-1)}>
          Página anterior
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
