import { Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCalendarDays,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import {
  offerStatusBadge,
  offerStatusLabel,
  offerTypeLabel,
} from '../../utils/enums';
import { formatDate, formatSalary } from '../../utils/format';

const JobOfferCard = ({ offer, company, showStatus = false }) => (
  <article className="jl-offer-card">
    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
      <div>
        <h3>{offer.jobTitle}</h3>
        <p className="jl-offer-company mb-0">
          {company?.businessName || 'Empresa'}
        </p>
      </div>
      {showStatus && (
        <Badge bg={offerStatusBadge(offer.status)}>
          {offerStatusLabel(offer.status)}
        </Badge>
      )}
    </div>

    <div className="jl-meta mb-2">
      <span>
        <FontAwesomeIcon icon={faLocationDot} /> {offer.location}
      </span>
      <span>
        <FontAwesomeIcon icon={faCalendarDays} /> Cierre: {formatDate(offer.closingDate)}
      </span>
    </div>

    <p className="jl-offer-description">{offer.description}</p>

    <div className="jl-card-footer">
      <div>
        <span className="jl-chip">{offerTypeLabel(offer.offerType)}</span>
        <div className="jl-price mt-2">{formatSalary(offer.salary)}</div>
      </div>
      <Link to={`/jobs/${offer.id}`} className="btn btn-primary btn-sm">
        Ver oferta <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
      </Link>
    </div>
  </article>
);

export default JobOfferCard;
