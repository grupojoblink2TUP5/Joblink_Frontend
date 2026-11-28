import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Form, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'react-toastify';
import {
  activateUser,
  deactivateUser,
  getUserById,
  updateUserRole,
} from '../../services/userServices';
import {
  ROLE_IDS,
  ROLE_OPTIONS,
  normalizeRole,
  roleBadge,
  roleLabel,
} from '../../utils/enums';
import { formatDateTime } from '../../utils/format';
import PageHeader from '../ui/PageHeader';
import FieldError from '../ui/FieldError';
import CandidateProfile from '../profile/CandidateProfile';

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [roleId, setRoleId] = useState('');
  const [roleError, setRoleError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getUserById(id);
      setUser(data);
      setRoleId(ROLE_IDS[normalizeRole(data.role)] ?? ROLE_IDS.Candidate);
    } catch (error) {
      toast.error(error.message || 'No se pudo cargar el usuario');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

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
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo cambiar el estado');
    } finally {
      setBusy(false);
    }
  };

  const changeRole = async () => {
    setRoleError('');
    setBusy(true);
    try {
      await updateUserRole(user.id, Number(roleId));
      toast.success('Rol actualizado');
      await load();
    } catch (error) {
      setRoleError(error.message || 'No se pudo actualizar el rol.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando usuario...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="jl-page">
        <div className="jl-empty">
          <h4>Usuario no encontrado</h4>
          <Button variant="primary" className="mt-3" onClick={() => navigate('/manage/users')}>
            Volver
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="jl-page jl-page-narrow">
      <PageHeader
        backTo="/manage/users"
        title={`${user.firstName} ${user.lastName}`}
        subtitle={user.email}
        actions={
          <Button
            variant="outline-primary"
            onClick={() => navigate(`/manage/users/${user.id}/edit`)}
          >
            Editar usuario
          </Button>
        }
      />

      <section className="jl-detail-panel">
        <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-4">
          <div className="d-flex gap-2">
            <Badge bg={roleBadge(user.role)}>{roleLabel(user.role)}</Badge>
            <Badge bg={user.status ? 'success' : 'secondary'}>
              {user.status ? 'Activo' : 'Inactivo'}
            </Badge>
          </div>
          <Button
            variant={user.status ? 'outline-danger' : 'outline-success'}
            onClick={toggleStatus}
            disabled={busy}
          >
            {user.status ? 'Desactivar usuario' : 'Activar usuario'}
          </Button>
        </div>

        <div className="jl-detail-list">
          <div>
            <span>Nombre</span>
            <span>{user.firstName}</span>
          </div>
          <div>
            <span>Apellido</span>
            <span>{user.lastName}</span>
          </div>
          <div>
            <span>Email</span>
            <span>{user.email}</span>
          </div>
          <div>
            <span>Fecha de registro</span>
            <span>{formatDateTime(user.registrationDate)}</span>
          </div>
        </div>

        <hr className="jl-divider" />

        <h2 className="jl-section-title">Cambiar rol</h2>
        <div className="d-flex gap-2 flex-wrap align-items-end">
          <Form.Group style={{ minWidth: 240 }}>
            <Form.Label>Rol del usuario</Form.Label>
            <Form.Select
              value={roleId}
              onChange={(e) => {
                setRoleId(e.target.value);
                setRoleError('');
              }}
              isInvalid={Boolean(roleError)}
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
            <FieldError message={roleError} />
          </Form.Group>
          <Button
            variant="primary"
            onClick={changeRole}
            disabled={busy || Number(roleId) === (ROLE_IDS[normalizeRole(user.role)] ?? -1)}
          >
            Guardar rol
          </Button>
        </div>

        <div className="jl-alert jl-alert-info mt-4 mb-0">
          Solo un administrador puede gestionar roles. No es posible desactivar
          ni quitar el rol al último administrador del sistema.
        </div>
      </section>

      {normalizeRole(user.role) === 'Candidate' && (
        <CandidateProfile userId={user.id} />
      )}
    </div>
  );
};

export default UserDetails;
