import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Form, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding } from '@fortawesome/free-solid-svg-icons';
import {
  approveCompany,
  deleteCompany,
  getAllCompanies,
} from '../../services/companyServices';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/format';
import PageHeader from '../ui/PageHeader';
import ConfirmModal from '../ui/ConfirmModal';

const ManageCompanies = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [companyToDelete, setCompanyToDelete] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getAllCompanies();
      setCompanies(data || []);
    } catch (error) {
      toast.error(error.message || 'No se pudieron cargar las empresas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visibleCompanies = useMemo(() => {
    const base = isAdmin
      ? companies
      : companies.filter((company) => company.createdByRecruiterId === user?.id);

    const term = search.trim().toLowerCase();
    if (!term) return base;

    return base.filter((company) =>
      [company.businessName, company.cuit, company.sector]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [companies, isAdmin, user?.id, search]);

  const handleApprove = async (company) => {
    setBusyId(company.id);
    try {
      await approveCompany(company.id, user.id);
      toast.success('Empresa aprobada');
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo aprobar la empresa');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!companyToDelete) return;
    setBusyId(companyToDelete.id);
    try {
      await deleteCompany(companyToDelete.id);
      toast.success('Empresa eliminada');
      setCompanyToDelete(null);
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la empresa');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando empresas...</span>
      </div>
    );
  }

  return (
    <div className="jl-page">
      <PageHeader
        backTo="/dashboard"
        title="Empresas"
        subtitle={
          isAdmin
            ? 'Aprobá empresas y administrá su información.'
            : 'Gestioná las empresas que representás como reclutador.'
        }
        actions={
          !isAdmin && (
            <Button variant="primary" onClick={() => navigate('/manage/companies/new')}>
              Nueva empresa
            </Button>
          )
        }
      />

      <div className="jl-search">
        <Form.Control
          placeholder="Buscar por nombre, CUIT o sector"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {visibleCompanies.length === 0 ? (
        <div className="jl-empty">
          <h4>No hay empresas para mostrar</h4>
          <p className="mb-3">
            {isAdmin
              ? 'Todavía no se registraron empresas.'
              : 'Creá tu empresa para poder publicar ofertas.'}
          </p>
          {!isAdmin && (
            <Button variant="primary" onClick={() => navigate('/manage/companies/new')}>
              Crear empresa
            </Button>
          )}
        </div>
      ) : (
        <div className="jl-table-wrap">
          <table className="jl-table">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>CUIT</th>
                <th>Sector</th>
                <th>Creada</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibleCompanies.map((company) => {
                const canEdit = isAdmin || company.createdByRecruiterId === user?.id;

                return (
                  <tr key={company.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {company.imageUrl ? (
                          <img
                            src={company.imageUrl}
                            alt={company.businessName}
                            className="jl-logo"
                            style={{ width: 40, height: 40 }}
                          />
                        ) : (
                          <div
                            className="jl-logo-placeholder"
                            style={{ width: 40, height: 40, fontSize: '0.9rem' }}
                          >
                            <FontAwesomeIcon icon={faBuilding} />
                          </div>
                        )}
                        <div>
                          <Link
                            to={`/manage/companies/${company.id}`}
                            className="fw-semibold"
                          >
                            {company.businessName}
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td>{company.cuit}</td>
                    <td>{company.sector}</td>
                    <td>{formatDate(company.createdAt)}</td>
                    <td>
                      <Badge bg={company.status ? 'success' : 'warning'}>
                        {company.status ? 'Aprobada' : 'Pendiente'}
                      </Badge>
                    </td>
                    <td>
                      <div className="jl-actions">
                        <Button
                          size="sm"
                          variant="outline-primary"
                          as={Link}
                          to={`/manage/companies/${company.id}`}
                        >
                          Ver
                        </Button>
                        {canEdit && (
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            as={Link}
                            to={`/manage/companies/${company.id}/edit`}
                          >
                            Editar
                          </Button>
                        )}
                        {isAdmin && !company.status && (
                          <Button
                            size="sm"
                            variant="success"
                            disabled={busyId === company.id}
                            onClick={() => handleApprove(company)}
                          >
                            Aprobar
                          </Button>
                        )}
                        {isAdmin && (
                          <Button
                            size="sm"
                            variant="outline-danger"
                            disabled={busyId === company.id}
                            onClick={() => setCompanyToDelete(company)}
                          >
                            Eliminar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        show={Boolean(companyToDelete)}
        onClose={() => setCompanyToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar empresa"
        message={`¿Seguro que querés eliminar la empresa "${companyToDelete?.businessName}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        busy={busyId === companyToDelete?.id}
      />
    </div>
  );
};

export default ManageCompanies;
