import { useEffect, useMemo, useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { getAllJobOffers, getOpenJobOffers } from '../../services/jobOfferServices';
import { getAllCompanies } from '../../services/companyServices';
import { useAuth } from '../../hooks/useAuth';
import { OFFER_TYPE_OPTIONS, offerTypeLabel } from '../../utils/enums';
import PageHeader from '../ui/PageHeader';
import JobOfferCard from './JobOfferCard';

const JobOffers = () => {
  const { user, isCandidate, isStaff } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [offerData, companyData] = await Promise.all([
          isCandidate ? getOpenJobOffers() : getAllJobOffers(),
          getAllCompanies(),
        ]);
        if (!active) return;
        setOffers(offerData || []);
        setCompanies(companyData || []);
      } catch (error) {
        if (active) toast.error(error.message || 'No se pudieron cargar las ofertas');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [isCandidate]);

  const companyMap = useMemo(
    () => new Map(companies.map((company) => [company.id, company])),
    [companies]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return offers.filter((offer) => {
      const company = companyMap.get(offer.companyId);
      const matchesSearch =
        !term ||
        [offer.jobTitle, offer.location, company?.businessName]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term));

      const matchesType =
        typeFilter === '' || Number(offer.offerType) === Number(typeFilter);

      return matchesSearch && matchesType;
    });
  }, [offers, companyMap, search, typeFilter]);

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
        title={isCandidate ? 'Ofertas disponibles' : 'Todas las ofertas'}
        subtitle={
          isCandidate
            ? 'Explorá las oportunidades abiertas y postulate a la que mejor se adapte a tu perfil.'
            : 'Revisá las ofertas publicadas en la plataforma.'
        }
        actions={
          isStaff && (
            <Button variant="primary" onClick={() => navigate('/manage/jobs')}>
              Gestionar ofertas
            </Button>
          )
        }
      />

      <div className="jl-search">
        <Form.Control
          placeholder="Buscar por puesto, empresa o ubicación"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Form.Select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{ maxWidth: 220 }}
        >
          <option value="">Todos los tipos</option>
          {OFFER_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Form.Select>
      </div>

      {filtered.length === 0 ? (
        <div className="jl-empty">
          <h4>No hay ofertas para mostrar</h4>
          <p className="mb-0">
            {user
              ? 'Probá con otro término de búsqueda o volvé más tarde.'
              : 'Iniciá sesión para ver las ofertas disponibles.'}
          </p>
        </div>
      ) : (
        <>
          <p className="jl-muted">
            {filtered.length} oferta{filtered.length === 1 ? '' : 's'} encontrada
            {filtered.length === 1 ? '' : 's'}
            {typeFilter && ` · ${offerTypeLabel(Number(typeFilter))}`}
          </p>
          <div className="jl-grid">
            {filtered.map((offer) => (
              <JobOfferCard
                key={offer.id}
                offer={offer}
                company={companyMap.get(offer.companyId)}
                showStatus={isStaff}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default JobOffers;
