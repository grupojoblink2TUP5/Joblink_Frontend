import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Form, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'react-toastify';
import {
  deleteApplication,
  getApplicationById,
} from '../../services/applicationServices';
import {
  createApplicationHistory,
  deleteApplicationHistory,
  getApplicationHistoriesByApplication,
  updateApplicationHistory,
} from '../../services/applicationHistoryServices';
import { getJobOfferById } from '../../services/jobOfferServices';
import { getCompanyById } from '../../services/companyServices';
import { getUserById } from '../../services/userServices';
import { useAuth } from '../../hooks/useAuth';
import {
  APPLICATION_STATUSES,
  applicationStatusBadge,
  applicationStatusLabel,
  toApplicationStatusValue,
} from '../../utils/enums';
import { formatDateTime, fullName } from '../../utils/format';
import PageHeader from '../ui/PageHeader';
import ConfirmModal from '../ui/ConfirmModal';
import CandidateProfile from '../profile/CandidateProfile';

const ApplicationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStaff } = useAuth();

  const [application, setApplication] = useState(null);
  const [offer, setOffer] = useState(null);
  const [company, setCompany] = useState(null);
  const [applicant, setApplicant] = useState(null);
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingHistoryId, setEditingHistoryId] = useState(null);
  const [editDescription, setEditDescription] = useState('');
  const [editVisible, setEditVisible] = useState(true);
  const [historyToDelete, setHistoryToDelete] = useState(null);
  const [confirmDeleteApplication, setConfirmDeleteApplication] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [historyEditError, setHistoryEditError] = useState('');
  const [statusForm, setStatusForm] = useState({
    status: 0,
    description: '',
    visibleToCandidate: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const applicationData = await getApplicationById(id);
      setApplication(applicationData);
      setStatusForm((current) => ({
        ...current,
        status: toApplicationStatusValue(applicationData.currentStatus),
      }));

      const [offerResult, applicantResult, historyResult] = await Promise.all([
        getJobOfferById(applicationData.offerId).catch(() => null),
        getUserById(applicationData.userId).catch(() => null),
        getApplicationHistoriesByApplication(applicationData.id).catch(() => []),
      ]);

      setOffer(offerResult);
      setApplicant(applicantResult);
      setHistories(
        [...(historyResult || [])].sort(
          (a, b) => new Date(b.changedAt) - new Date(a.changedAt)
        )
      );

      if (offerResult) {
        try {
          setCompany(await getCompanyById(offerResult.companyId));
        } catch {
          setCompany(null);
        }
      }
    } catch (error) {
      toast.error(error.message || 'No se pudo cargar la postulación');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isOwner = useMemo(
    () => application && user?.id === application.userId,
    [application, user?.id]
  );

  const visibleHistories = useMemo(
    () => (isStaff ? histories : histories.filter((history) => history.visibleToCandidate)),
    [histories, isStaff]
  );

  const latestHistoryId = isStaff ? histories[0]?.id : undefined;

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setStatusError('');
    setSubmitting(true);

    try {
      await createApplicationHistory(application.id, {
        changedByRecruiterId: user.id,
        status: Number(statusForm.status),
        description: statusForm.description.trim() || null,
        visibleToCandidate: statusForm.visibleToCandidate,
      });
      toast.success('Estado de la postulación actualizado');
      setStatusForm((current) => ({ ...current, description: '' }));
      await load();
    } catch (error) {
      setStatusError(error.message || 'No se pudo actualizar el estado.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEditHistory = (history) => {
    setEditingHistoryId(history.id);
    setEditDescription(history.description || '');
    setEditVisible(Boolean(history.visibleToCandidate));
    setHistoryEditError('');
  };

  const handleUpdateHistory = async (historyId) => {
    setHistoryEditError('');
    setSubmitting(true);
    try {
      await updateApplicationHistory(historyId, {
        description: editDescription.trim() || null,
        visibleToCandidate: editVisible,
      });
      toast.success('Comentario actualizado');
      setEditingHistoryId(null);
      await load();
    } catch (error) {
      setHistoryEditError(error.message || 'No se pudo actualizar el comentario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteHistory = async () => {
    if (!historyToDelete) return;
    setSubmitting(true);
    try {
      await deleteApplicationHistory(historyToDelete.id);
      toast.success('Registro eliminado');
      setHistoryToDelete(null);
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar el registro');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteApplication = async () => {
    setSubmitting(true);
    try {
      await deleteApplication(application.id);
      toast.success('Postulación eliminada');
      setConfirmDeleteApplication(false);
      navigate('/applications');
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la postulación');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando postulación...</span>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="jl-page">
        <div className="jl-empty">
          <h4>Postulación no encontrada</h4>
          <Button
            variant="primary"
            className="mt-3"
            onClick={() => navigate(isStaff ? '/applications' : '/my-applications')}
          >
            Volver
          </Button>
        </div>
      </div>
    );
  }

  if (!isStaff && !isOwner) {
    return (
      <div className="jl-page">
        <div className="jl-empty">
          <h4>No podés ver esta postulación</h4>
          <p className="mb-3">La postulación pertenece a otro candidato.</p>
          <Button variant="primary" as={Link} to="/my-applications">
            Ir a mis postulaciones
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="jl-page">
      <PageHeader
        backTo={isStaff ? '/applications' : '/my-applications'}
        title="Postulación"
        subtitle={
          offer
            ? `${offer.jobTitle}${company ? ` · ${company.businessName}` : ''}`
            : null
        }
        actions={
          isStaff && (
            <Button
              variant="outline-danger"
              onClick={() => setConfirmDeleteApplication(true)}
            >
              Eliminar postulación
            </Button>
          )
        }
      />

      <div className="jl-detail-grid">
        <div className="d-flex flex-column gap-4">
          <section className="jl-detail-panel">
            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
              <div>
                <span className="jl-eyebrow">Estado actual</span>
                <h2 className="mt-1 mb-0">
                  {applicationStatusLabel(application.currentStatus)}
                </h2>
              </div>
              <Badge
                bg={applicationStatusBadge(application.currentStatus)}
                className="px-3 py-2"
              >
                {applicationStatusLabel(application.currentStatus)}
              </Badge>
            </div>

            <div className="jl-detail-list mt-4">
              <div>
                <span>Candidato</span>
                <span>{fullName(applicant)}</span>
              </div>
              <div>
                <span>Email</span>
                <span>{applicant?.email || '—'}</span>
              </div>
              <div>
                <span>Oferta</span>
                <span>
                  {offer ? (
                    <Link to={`/jobs/${offer.id}`}>{offer.jobTitle}</Link>
                  ) : (
                    '—'
                  )}
                </span>
              </div>
              <div>
                <span>Empresa</span>
                <span>{company?.businessName || '—'}</span>
              </div>
              <div>
                <span>Fecha de postulación</span>
                <span>{formatDateTime(application.appliedAt)}</span>
              </div>
            </div>
          </section>

          {isStaff && <CandidateProfile userId={application.userId} />}

          <section className="jl-detail-panel">
            <h2 className="jl-section-title">Historial del proceso</h2>

            {visibleHistories.length === 0 ? (
              <p className="jl-muted mb-0">Todavía no hay cambios registrados.</p>
            ) : (
              <ul className="jl-timeline">
                {visibleHistories.map((history) => (
                  <li key={history.id}>
                    <div className="jl-timeline-date">
                      {formatDateTime(history.changedAt)}
                    </div>
                    <div className="jl-timeline-title">
                      {applicationStatusLabel(history.status)}
                      {!history.visibleToCandidate && (
                        <Badge bg="secondary" className="ms-2">
                          Interno
                        </Badge>
                      )}
                    </div>

                    {editingHistoryId === history.id ? (
                      <div className="mt-2">
                        <Form.Control
                          as="textarea"
                          rows={3}
                          value={editDescription}
                          onChange={(e) => {
                            setEditDescription(e.target.value);
                            setHistoryEditError('');
                          }}
                          placeholder="Comentario del cambio de estado"
                          isInvalid={Boolean(historyEditError)}
                        />
                        {historyEditError && (
                          <div className="invalid-feedback d-block">
                            {historyEditError}
                          </div>
                        )}
                        <Form.Check
                          className="mt-2"
                          type="checkbox"
                          label="Visible para el candidato"
                          checked={editVisible}
                          onChange={(e) => setEditVisible(e.target.checked)}
                        />
                        <div className="jl-actions mt-2">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={submitting}
                            onClick={() => handleUpdateHistory(history.id)}
                          >
                            Guardar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => setEditingHistoryId(null)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {history.description && (
                          <p className="jl-timeline-text mb-1">{history.description}</p>
                        )}
                        {isStaff && (
                          <div className="jl-muted small">
                            Registrado por reclutador
                          </div>
                        )}
                        {isStaff && (
                          <div className="jl-actions mt-2">
                            {history.id === latestHistoryId && (
                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => startEditHistory(history)}
                              >
                                Editar comentario
                              </Button>
                            )}
                            {histories.length > 1 && (
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => setHistoryToDelete(history)}
                              >
                                Eliminar
                              </Button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="jl-detail-panel">
          {isStaff ? (
            <>
              <h2 className="jl-section-title">Actualizar estado</h2>
              <Form onSubmit={handleStatusSubmit} noValidate>
                <Form.Group className="mb-3">
                  <Form.Label>Nuevo estado</Form.Label>
                  <Form.Select
                    value={statusForm.status}
                    onChange={(e) =>
                      setStatusForm({ ...statusForm, status: Number(e.target.value) })
                    }
                  >
                    {APPLICATION_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Comentario</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={statusForm.description}
                    onChange={(e) => {
                      setStatusForm({ ...statusForm, description: e.target.value });
                      setStatusError('');
                    }}
                    placeholder="Detalle opcional del cambio"
                    isInvalid={Boolean(statusError)}
                  />
                  {statusError && (
                    <div className="invalid-feedback d-block">{statusError}</div>
                  )}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Visible para el candidato"
                    checked={statusForm.visibleToCandidate}
                    onChange={(e) =>
                      setStatusForm({
                        ...statusForm,
                        visibleToCandidate: e.target.checked,
                      })
                    }
                  />
                </Form.Group>

                <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
                  {submitting ? 'Guardando...' : 'Registrar cambio'}
                </Button>
              </Form>
            </>
          ) : (
            <>
              <h2 className="jl-section-title">Tu postulación</h2>
              <p className="jl-muted">
                El reclutador actualizará el estado a medida que avance el proceso.
                Podés revisar los comentarios visibles en el historial.
              </p>
              {offer && (
                <Button variant="outline-primary" className="w-100" as={Link} to={`/jobs/${offer.id}`}>
                  Ver oferta
                </Button>
              )}
            </>
          )}
        </aside>
      </div>

      <ConfirmModal
        show={Boolean(historyToDelete)}
        onClose={() => setHistoryToDelete(null)}
        onConfirm={handleDeleteHistory}
        title="Eliminar registro del historial"
        message="¿Seguro que querés eliminar este registro? El estado actual de la postulación no se recalculará."
        confirmLabel="Eliminar"
        busy={submitting}
      />

      <ConfirmModal
        show={confirmDeleteApplication}
        onClose={() => setConfirmDeleteApplication(false)}
        onConfirm={handleDeleteApplication}
        title="Eliminar postulación"
        message={`¿Seguro que querés eliminar la postulación de ${fullName(applicant)}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        busy={submitting}
      />
    </div>
  );
};

export default ApplicationDetails;
