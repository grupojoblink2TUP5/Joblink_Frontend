import { Navigate } from 'react-router';
import { Spinner } from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth.jsx';

const ProtectedRoute = ({ children, roles = [] }) => {
  const { user, token, loading } = useAuth();

  if (!token) return <Navigate to="/login" replace />;

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando sesión...</span>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (roles.length && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
