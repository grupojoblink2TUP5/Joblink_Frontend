import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding, faGlobe } from '@fortawesome/free-solid-svg-icons';
import {
  approveCompany,
  deleteCompany,
  getCompanyById,
} from '../../services/companyServices';
import { getJobOffersByCompany } from '../../services/jobOfferServices';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/format';
import PageHeader from '../ui/PageHeader';
import ConfirmModal from '../ui/ConfirmModal';
import JobOfferCard from '../jobOffers/JobOfferCard';

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isStaff } = useAuth();
  const [company, setCompany] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    try {
      const companyData = await getCompanyById(id);
      setCompany(companyData);
      try {
        const offerData = await getJobOffersByCompany(id);
        setOffers(offerData || []);
      } catch {
        setOffers([]);
      }
    } catch (error) {
      toast.error(error.message || 'No se pudo cargar la empresa');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async () => {
    setBusy(true);
    try {
      await approveCompany(company.id, user.id);
      toast.success('Empresa aprobada');
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo aprobar la empresa');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteCompany(company.id);
      toast.success('Empresa eliminada');
      navigate('/manage/companies');
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la empresa');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando empresa...</span>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="jl-page">
        <div className="jl-empty">
          <h4>Empresa no encontrada</h4>
          <Button
            variant="primary"
            className="mt-3"
            onClick={() => navigate(isStaff ? '/manage/companies' : '/jobs')}
          >
            Volver
          </Button>
        </div>
      </div>
    );
  }

  const canEdit = isStaff && (isAdmin || company.createdByRecruiterId === user?.id);

  return (
    <div className="jl-page">
      <PageHeader
        backTo={isStaff ? '/manage/companies' : '/jobs'}
        title={company.businessName}
        subtitle={company.sector}
        actions={
          <>
            {canEdit && (
              <Button
                variant="outline-primary"
                onClick={() => navigate(`/manage/companies/${company.id}/edit`)}
              >
                Editar empresa
              </Button>
            )}
            {isAdmin && !company.status && (
              <Button variant="success" onClick={handleApprove} disabled={busy}>
                Aprobar empresa
              </Button>
            )}
            {isAdmin && (
              <Button variant="outline-danger" onClick={() => setConfirmDelete(true)}>
                Eliminar
              </Button>
            )}
          </>
        }
      />

      <div className="jl-detail-grid">
        <section className="jl-detail-panel">
          <div className="d-flex align-items-center gap-3 mb-4">
            {company.imageUrl ? (
              <img src={company.imageUrl} alt={company.businessName} className="jl-logo" />
            ) : (
              <div className="jl-logo-placeholder">
                <FontAwesomeIcon icon={faBuilding} />
              </div>
            )}
            <div>
              <h2 className="mb-1">{company.businessName}</h2>
              {isStaff ? (
                <Badge bg={company.status ? 'success' : 'warning'}>
                  {company.status ? 'Aprobada' : 'Pendiente de aprobación'}
                </Badge>
              ) : (
                <Badge bg="success">Empresa verificada</Badge>
              )}
            </div>
          </div>

          <p className="jl-prose">{company.description || 'Sin descripción.'}</p>

          <hr className="jl-divider" />

          <div className="jl-detail-list">
            <div>
              <span>CUIT</span>
              <span>{company.cuit}</span>
            </div>
            <div>
              <span>Sector</span>
              <span>{company.sector}</span>
            </div>
            <div>
              <span>Sitio web</span>
              <span>
                {company.website ? (
                  <a href={company.website} target="_blank" rel="noreferrer">
                    <FontAwesomeIcon icon={faGlobe} className="me-1" />
                    {company.website}
                  </a>
                ) : (
                  '—'
                )}
              </span>
            </div>
            <div>
              <span>Creada</span>
              <span>{formatDate(company.createdAt)}</span>
            </div>
            {isStaff && (
              <>
                <div>
                  <span>Aprobada</span>
                  <span>{company.approvedAt ? formatDate(company.approvedAt) : '—'}</span>
                </div>
              </>
            )}
          </div>
        </section>

        <aside className="jl-detail-panel">
          <h2 className="jl-section-title">Ofertas publicadas</h2>
          {offers.length === 0 ? (
            <p className="jl-muted mb-0">Esta empresa todavía no publicó ofertas.</p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {offers.map((offer) => (
                <Link
                  key={offer.id}
                  to={`/jobs/${offer.id}`}
                  className="jl-card p-3"
                >
                  <strong>{offer.jobTitle}</strong>
                  <div className="jl-muted small">{offer.location}</div>
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>

      {offers.length > 0 && (
        <section className="jl-section">
          <h2 className="jl-section-title">Detalle de ofertas</h2>
          <div className="jl-grid">
            {offers.map((offer) => (
              <JobOfferCard key={offer.id} offer={offer} company={company} showStatus />
            ))}
          </div>
        </section>
      )}

      <ConfirmModal
        show={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Eliminar empresa"
        message={`¿Seguro que querés eliminar "${company.businessName}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        busy={busy}
      />
    </div>
  );
};

export default CompanyDetails;
