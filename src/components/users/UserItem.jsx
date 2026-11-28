import { useState } from 'react';
import { Badge, Button, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import {
  activateUser,
  deactivateUser,
} from '../../services/userServices';
import { roleBadge, roleLabel } from '../../utils/enums';
import { formatDate } from '../../utils/format';

const UserItem = ({ user, onChanged }) => {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const toggleStatus = async () => {
    setBusy(true);
    try {
      if (user.status) {
        await deactivateUser(user.id);
        toast.success('Usuario desactivado');
      } else {
        await activateUser(user.id);
        toast.success('Usuario activado');
      }
      onChanged?.();
    } catch (error) {
      toast.error(error.message || 'No se pudo cambiar el estado');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="jl-card h-100" style={{ border: '1px solid var(--jl-border)' }}>
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          <Badge bg={roleBadge(user.role)}>{roleLabel(user.role)}</Badge>
          <Badge bg={user.status ? 'success' : 'secondary'}>
            {user.status ? 'Activo' : 'Inactivo'}
          </Badge>
        </div>

        <Card.Title className="h5 mb-1">
          {user.firstName} {user.lastName}
        </Card.Title>
        <Card.Subtitle className="mb-3 text-muted">{user.email}</Card.Subtitle>

        <div className="jl-muted small mb-3">
          Registrado el {formatDate(user.registrationDate)}
        </div>

        <div className="mt-auto d-flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline-primary"
            onClick={() => navigate(`/manage/users/${user.id}`)}
          >
            Ver
          </Button>
          <Button
            size="sm"
            variant="outline-secondary"
            onClick={() => navigate(`/manage/users/${user.id}/edit`)}
          >
            Editar
          </Button>
          <Button
            size="sm"
            variant={user.status ? 'outline-danger' : 'outline-success'}
            onClick={toggleStatus}
            disabled={busy}
          >
            {user.status ? 'Desactivar' : 'Activar'}
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default UserItem;
