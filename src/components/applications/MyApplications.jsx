import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Spinner } from 'react-bootstrap';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { getApplicationsByUser } from '../../services/applicationServices';
import { getAllJobOffers } from '../../services/jobOfferServices';
import { useAuth } from '../../hooks/useAuth';
import {
  applicationStatusBadge,
  applicationStatusLabel,
} from '../../utils/enums';
import { formatDate, formatSalary } from '../../utils/format';
import PageHeader from '../ui/PageHeader';

const MyApplications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const offersData = await getAllJobOffers();
        if (active) setOffers(offersData || []);

        try {
          const applicationsData = await getApplicationsByUser(user.id);
          if (active) setApplications(applicationsData || []);
        } catch (error) {
          if (error.status !== 404) throw error;
          if (active) setApplications([]);
        }
      } catch (error) {
        if (active) toast.error(error.message || 'No se pudieron cargar tus postulaciones');
      } finally {
        if (active) setLoading(false);
      }
    };

    if (user?.id) load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const offerMap = useMemo(
    () => new Map(offers.map((offer) => [offer.id, offer])),
    [offers]
  );

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando postulaciones...</span>
      </div>
    );
  }

  return (
    <div className="jl-page">
      <PageHeader
        backTo="/dashboard"
        title="Mis postulaciones"
        subtitle="Seguí el estado de cada oportunidad a la que te postulaste."
        actions={
          <Button variant="primary" as={Link} to="/jobs">
            Buscar ofertas
          </Button>
        }
      />

      {applications.length === 0 ? (
        <div className="jl-empty">
          <h4>Todavía no te postulaste a ninguna oferta</h4>
          <p className="mb-3">
            Explorá las ofertas abiertas y enviá tu primera postulación.
          </p>
          <Button variant="primary" as={Link} to="/jobs">
            Ver ofertas
          </Button>
        </div>
      ) : (
        <div className="jl-grid">
          {applications.map((application) => {
            const offer = offerMap.get(application.offerId);

            return (
              <article className="jl-offer-card" key={application.id}>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <h3>{offer?.jobTitle || 'Oferta no disponible'}</h3>
                    <p className="jl-offer-company mb-0">
                      {offer ? 'Empresa' : '—'}
                    </p>
                  </div>
                  <Badge bg={applicationStatusBadge(application.currentStatus)}>
                    {applicationStatusLabel(application.currentStatus)}
                  </Badge>
                </div>

                <div className="jl-meta mb-2">
                  <span>
                    <FontAwesomeIcon icon={faCalendarDays} /> Postulada el{' '}
                    {formatDate(application.appliedAt)}
                  </span>
                  {offer && (
                    <span>
                      <FontAwesomeIcon icon={faLocationDot} /> {offer.location}
                    </span>
                  )}
                </div>

                {offer && (
                  <p className="jl-offer-description">{offer.description}</p>
                )}

                <div className="jl-card-footer">
                  <div>
                    {offer && <span className="jl-price">{formatSalary(offer.salary)}</span>}
                  </div>
                  <Link
                    to={`/applications/${application.id}`}
                    className="btn btn-primary btn-sm"
                  >
                    Ver detalle
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
