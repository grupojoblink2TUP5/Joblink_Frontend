import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { getAllUsers } from '../../services/userServices';
import { normalizeRole, roleLabel } from '../../utils/enums';
import PageHeader from '../ui/PageHeader';
import UserItem from './UserItem';

const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await getAllUsers();
      setUsers(data || []);
    } catch (error) {
      toast.error(error.message || 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !term ||
        [user.firstName, user.lastName, user.email]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term));

      const matchesRole =
        !roleFilter || normalizeRole(user.role) === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando usuarios...</span>
      </div>
    );
  }

  return (
    <div className="jl-page">
      <PageHeader
        backTo="/dashboard"
        title="Gestión de usuarios"
        subtitle="Administrá roles y el estado de las cuentas de la plataforma."
        actions={
          <Button variant="primary" onClick={() => navigate('/manage/users/new')}>
            Nuevo usuario
          </Button>
        }
      />

      <div className="jl-search">
        <Form.Control
          placeholder="Buscar por nombre, apellido o email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Form.Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ maxWidth: 220 }}
        >
          <option value="">Todos los roles</option>
          <option value="Admin">{roleLabel('Admin')}</option>
          <option value="Candidate">{roleLabel('Candidate')}</option>
          <option value="Recruiter">{roleLabel('Recruiter')}</option>
        </Form.Select>
      </div>

      {filtered.length === 0 ? (
        <div className="jl-empty">
          <h4>No hay usuarios para mostrar</h4>
          <p className="mb-0">Probá con otro término de búsqueda.</p>
        </div>
      ) : (
        <div className="jl-grid">
          {filtered.map((user) => (
            <UserItem key={user.id} user={user} onChanged={load} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Users;
