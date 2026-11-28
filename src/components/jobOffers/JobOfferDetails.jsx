import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'react-toastify';
import {
  faBuilding,
  faCalendarDays,
  faLocationDot,
  faMoneyBillWave,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  getJobOfferById,
} from '../../services/jobOfferServices';
import { getCompanyById } from '../../services/companyServices';
import {
  createApplication,
  getApplicationByUserAndOffer,
  getApplicationsByOffer,
} from '../../services/applicationServices';
import { getUserById } from '../../services/userServices';
import { useAuth } from '../../hooks/useAuth';
import {
  applicationStatusBadge,
  applicationStatusLabel,
  offerStatusBadge,
  offerStatusLabel,
  offerTypeLabel,
} from '../../utils/enums';
import { formatDate, formatSalary, fullName } from '../../utils/format';
import PageHeader from '../ui/PageHeader';

const JobOfferDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isCandidate, isStaff } = useAuth();
  const [offer, setOffer] = useState(null);
  const [company, setCompany] = useState(null);
  const [existingApplication, setExistingApplication] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  const loadApplicants = useCallback(async (offerId) => {
    const applications = await getApplicationsByOffer(offerId);

    const withUsers = await Promise.all(
      (applications || []).map(async (application) => {
        try {
          const applicant = await getUserById(application.userId);
          return { ...application, applicant };
        } catch {
          return { ...application, applicant: null };
        }
      })
    );

    setApplicants(withUsers);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const offerData = await getJobOfferById(id);
      setOffer(offerData);

      try {
        const companyData = await getCompanyById(offerData.companyId);
        setCompany(companyData);
      } catch {
        setCompany(null);
      }

      if (isCandidate && user?.id) {
        try {
          const application = await getApplicationByUserAndOffer(user.id, Number(id));
          setExistingApplication(application);
        } catch (error) {
          if (error.status !== 404) throw error;
          setExistingApplication(null);
        }
      }

      if (isStaff) {
        await loadApplicants(offerData.id);
      }
    } catch (error) {
      if (error.status !== 404) {
        toast.error(error.message || 'No se pudo cargar la oferta');
      }
    } finally {
      setLoading(false);
    }
  }, [id, isCandidate, isStaff, user?.id, loadApplicants]);

  useEffect(() => {
    load();
  }, [load]);

  const isOwner = useMemo(
    () => isStaff && offer && offer.createdByRecruiterId === user?.id,
    [isStaff, offer, user?.id]
  );

  const handleApply = async () => {
    setApplying(true);
    try {
      const application = await createApplication(offer.id);
      setExistingApplication(application);
      toast.success('Postulación enviada correctamente');
    } catch (error) {
      toast.error(error.message || 'No se pudo enviar la postulación');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando oferta...</span>
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="jl-page">
        <div className="jl-empty">
          <h4>Oferta no encontrada</h4>
          <Button variant="primary" className="mt-3" onClick={() => navigate('/jobs')}>
            Volver a las ofertas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="jl-page">
      <PageHeader
        backTo="/jobs"
        title={offer.jobTitle}
        subtitle={company?.businessName || 'Empresa'}
        actions={
          isStaff && (
            <>
              {(isOwner || user?.role === 'Admin') && (
                <Button
                  variant="outline-primary"
                  onClick={() => navigate(`/manage/jobs/${offer.id}/edit`)}
                >
                  Editar oferta
                </Button>
              )}
              <Button variant="primary" onClick={() => navigate('/applications')}>
                Ver postulaciones
              </Button>
            </>
          )
        }
      />

      <div className="jl-detail-grid">
        <div className="jl-detail-panel">
          <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
            <div>
              <span className="jl-chip">{offerTypeLabel(offer.offerType)}</span>
              <div className="jl-meta mt-3">
                <span>
                  <FontAwesomeIcon icon={faLocationDot} /> {offer.location}
                </span>
                <span>
                  <FontAwesomeIcon icon={faMoneyBillWave} /> {formatSalary(offer.salary)}
                </span>
                <span>
                  <FontAwesomeIcon icon={faCalendarDays} /> Publicada el{' '}
                  {formatDate(offer.publicationDate)}
                </span>
              </div>
            </div>
            <Badge bg={offerStatusBadge(offer.status)} className="px-3 py-2">
              {offerStatusLabel(offer.status)}
            </Badge>
          </div>

          <hr className="jl-divider" />

          <h2 className="jl-section-title">Descripción del puesto</h2>
          <p className="jl-prose">{offer.description}</p>

          <hr className="jl-divider" />

          <div className="jl-detail-list">
            <div>
              <span>Fecha de cierre</span>
              <span>{formatDate(offer.closingDate)}</span>
            </div>
            <div>
              <span>Tipo de oferta</span>
              <span>{offerTypeLabel(offer.offerType)}</span>
            </div>
            <div>
              <span>Empresa</span>
              <span>{company?.businessName || '—'}</span>
            </div>
            <div>
              <span>Publicada por</span>
              <span>Reclutador</span>
            </div>
          </div>
        </div>

        <aside className="jl-detail-panel">
          {isCandidate && (
            <>
              <h2 className="jl-section-title">Postulate</h2>
              {existingApplication ? (
                <>
                  <div className="jl-alert jl-alert-info">
                    Ya enviaste tu postulación a esta oferta.
                  </div>
                  <div className="jl-detail-list mt-3">
                    <div>
                      <span>Estado actual</span>
                      <Badge bg={applicationStatusBadge(existingApplication.currentStatus)}>
                        {applicationStatusLabel(existingApplication.currentStatus)}
                      </Badge>
                    </div>
                    <div>
                      <span>Fecha</span>
                      <span>{formatDate(existingApplication.appliedAt)}</span>
                    </div>
                  </div>
                  <Button
                    variant="outline-primary"
                    className="w-100 mt-3"
                    onClick={() => navigate('/my-applications')}
                  >
                    Ver mis postulaciones
                  </Button>
                </>
              ) : (
                <>
                  <p className="jl-muted">
                    Tu perfil y tu CV serán compartidos con el reclutador a cargo.
                  </p>
                  <Button
                    variant="success"
                    className="w-100"
                    onClick={handleApply}
                    disabled={applying || offerStatusLabel(offer.status) !== 'Abierta'}
                  >
                    {applying ? 'Enviando...' : 'Enviar postulación'}
                  </Button>
                  {offerStatusLabel(offer.status) !== 'Abierta' && (
                    <div className="jl-alert jl-alert-warning mt-3 mb-0">
                      Esta oferta no está abierta para postulaciones.
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {isStaff && (
            <>
              <h2 className="jl-section-title">Candidatos postulados</h2>
              {applicants.length === 0 ? (
                <p className="jl-muted mb-0">Todavía no hay postulaciones.</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {applicants.map((application) => (
                    <Link
                      key={application.id}
                      to={`/applications/${application.id}`}
                      className="jl-card p-3 d-flex justify-content-between align-items-center"
                    >
                      <div>
                        <strong>{fullName(application.applicant)}</strong>
                        <div className="jl-muted small">
                          {formatDate(application.appliedAt)}
                        </div>
                      </div>
                      <Badge bg={applicationStatusBadge(application.currentStatus)}>
                        {applicationStatusLabel(application.currentStatus)}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {company && (
            <>
              <hr className="jl-divider" />
              <div className="d-flex align-items-center gap-3">
                {company.imageUrl ? (
                  <img src={company.imageUrl} alt={company.businessName} className="jl-logo" />
                ) : (
                  <div className="jl-logo-placeholder">
                    <FontAwesomeIcon icon={faBuilding} />
                  </div>
                )}
                <div>
                  <strong>{company.businessName}</strong>
                  <div className="jl-muted small">{company.sector}</div>
                </div>
              </div>
              <Button
                variant="outline-secondary"
                className="w-100 mt-3"
                onClick={() =>
                  navigate(
                    isStaff
                      ? `/manage/companies/${company.id}`
                      : `/companies/${company.id}`
                  )
                }
              >
                Ver empresa
              </Button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default JobOfferDetails;
