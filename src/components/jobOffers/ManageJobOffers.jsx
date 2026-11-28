import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import {
  closeJobOffer,
  deleteJobOffer,
  getAllJobOffers,
  pauseJobOffer,
  reopenJobOffer,
} from '../../services/jobOfferServices';
import { getAllCompanies } from '../../services/companyServices';
import { useAuth } from '../../hooks/useAuth';
import {
  offerStatusBadge,
  offerStatusLabel,
  offerTypeLabel,
} from '../../utils/enums';
import { formatDate, formatSalary } from '../../utils/format';
import PageHeader from '../ui/PageHeader';
import ConfirmModal from '../ui/ConfirmModal';

const ManageJobOffers = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [offerToDelete, setOfferToDelete] = useState(null);

  const load = useCallback(async () => {
    try {
      const [offerData, companyData] = await Promise.all([
        getAllJobOffers(),
        getAllCompanies(),
      ]);
      setOffers(offerData || []);
      setCompanies(companyData || []);
    } catch (error) {
      toast.error(error.message || 'No se pudieron cargar las ofertas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const companyMap = useMemo(
    () => new Map(companies.map((company) => [company.id, company])),
    [companies]
  );

  const visibleOffers = useMemo(() => {
    if (isAdmin) return offers;
    return offers.filter((offer) => offer.createdByRecruiterId === user?.id);
  }, [offers, isAdmin, user?.id]);

  const runAction = async (offer, action) => {
    setBusyId(offer.id);
    try {
      if (action === 'close') await closeJobOffer(offer.id);
      if (action === 'pause') await pauseJobOffer(offer.id);
      if (action === 'reopen') await reopenJobOffer(offer.id);
      toast.success('Estado actualizado');
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo actualizar la oferta');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!offerToDelete) return;
    setBusyId(offerToDelete.id);
    try {
      await deleteJobOffer(offerToDelete.id);
      toast.success('Oferta eliminada');
      setOfferToDelete(null);
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la oferta');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando ofertas...</span>
      </div>
    );
  }

  return (
    <div className="jl-page">
      <PageHeader
        backTo="/dashboard"
        title="Gestión de ofertas"
        subtitle={
          isAdmin
            ? 'Supervisá todas las ofertas de la plataforma.'
            : 'Administrá las ofertas de tus empresas.'
        }
        actions={
          !isAdmin && (
            <Button variant="primary" onClick={() => navigate('/manage/jobs/new')}>
              Nueva oferta
            </Button>
          )
        }
      />

      {visibleOffers.length === 0 ? (
        <div className="jl-empty">
          <h4>No hay ofertas creadas</h4>
          <p className="mb-3">
            {isAdmin
              ? 'Todavía no se publicaron ofertas en la plataforma.'
              : 'Creá tu primera oferta para empezar a recibir postulaciones.'}
          </p>
          {!isAdmin && (
            <Button variant="primary" onClick={() => navigate('/manage/jobs/new')}>
              Crear oferta
            </Button>
          )}
        </div>
      ) : (
        <div className="jl-table-wrap">
          <table className="jl-table">
            <thead>
              <tr>
                <th>Puesto</th>
                <th>Empresa</th>
                <th>Tipo</th>
                <th>Salario</th>
                <th>Cierre</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibleOffers.map((offer) => {
                const status = offerStatusLabel(offer.status);
                const canEdit = isAdmin || offer.createdByRecruiterId === user?.id;

                return (
                  <tr key={offer.id}>
                    <td>
                      <Link to={`/jobs/${offer.id}`} className="fw-semibold">
                        {offer.jobTitle}
                      </Link>
                      <div className="jl-muted small">{offer.location}</div>
                    </td>
                    <td>
                      {companyMap.get(offer.companyId)?.businessName || '—'}
                    </td>
                    <td>{offerTypeLabel(offer.offerType)}</td>
                    <td>{formatSalary(offer.salary)}</td>
                    <td>{formatDate(offer.closingDate)}</td>
                    <td>
                      <Badge bg={offerStatusBadge(offer.status)}>{status}</Badge>
                    </td>
                    <td>
                      <div className="jl-actions">
                        {canEdit && (
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => navigate(`/manage/jobs/${offer.id}/edit`)}
                          >
                            Editar
                          </Button>
                        )}
                        {status !== 'Pausada' && status !== 'Cerrada' && (
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            disabled={busyId === offer.id}
                            onClick={() => runAction(offer, 'pause')}
                          >
                            Pausar
                          </Button>
                        )}
                        {status !== 'Cerrada' && (
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            disabled={busyId === offer.id}
                            onClick={() => runAction(offer, 'close')}
                          >
                            Cerrar
                          </Button>
                        )}
                        {status !== 'Abierta' && (
                          <Button
                            size="sm"
                            variant="outline-success"
                            disabled={busyId === offer.id}
                            onClick={() => runAction(offer, 'reopen')}
                          >
                            Reabrir
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline-danger"
                          disabled={busyId === offer.id}
                          onClick={() => setOfferToDelete(offer)}
                        >
                          Eliminar
                        </Button>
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
        show={Boolean(offerToDelete)}
        onClose={() => setOfferToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar oferta"
        message={`¿Seguro que querés eliminar la oferta "${offerToDelete?.jobTitle}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        busy={busyId === offerToDelete?.id}
      />
    </div>
  );
};

export default ManageJobOffers;
