import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Form, Spinner } from 'react-bootstrap';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import { getAllApplications } from '../../services/applicationServices';
import { getAllJobOffers } from '../../services/jobOfferServices';
import { getAllCompanies } from '../../services/companyServices';
import { getUserById } from '../../services/userServices';
import {
  APPLICATION_STATUSES,
  applicationStatusBadge,
  applicationStatusLabel,
  toApplicationStatusValue,
} from '../../utils/enums';
import { formatDate, fullName } from '../../utils/format';
import PageHeader from '../ui/PageHeader';

const ManageApplications = () => {
  const [applications, setApplications] = useState([]);
  const [offers, setOffers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = useCallback(async () => {
    try {
      const [applicationData, offerData, companyData] = await Promise.all([
        getAllApplications(),
        getAllJobOffers(),
        getAllCompanies(),
      ]);

      const uniqueUserIds = [
        ...new Set((applicationData || []).map((application) => application.userId)),
      ];

      const userEntries = await Promise.all(
        uniqueUserIds.map(async (userId) => {
          try {
            return [userId, await getUserById(userId)];
          } catch {
            return [userId, null];
          }
        })
      );

      setApplications(applicationData || []);
      setOffers(offerData || []);
      setCompanies(companyData || []);
      setUsers(Object.fromEntries(userEntries));
    } catch (error) {
      toast.error(error.message || 'No se pudieron cargar las postulaciones');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const offerMap = useMemo(
    () => new Map(offers.map((offer) => [offer.id, offer])),
    [offers]
  );

  const companyMap = useMemo(
    () => new Map(companies.map((company) => [company.id, company])),
    [companies]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return applications.filter((application) => {
      const applicant = users[application.userId];
      const offer = offerMap.get(application.offerId);
      const company = offer ? companyMap.get(offer.companyId) : null;

      const matchesSearch =
        !term ||
        [
          fullName(applicant),
          applicant?.email,
          offer?.jobTitle,
          company?.businessName,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term));

      const matchesStatus =
        statusFilter === '' ||
        toApplicationStatusValue(application.currentStatus) === Number(statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [applications, users, offerMap, companyMap, search, statusFilter]);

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
        title="Postulaciones"
        subtitle="Revisá los candidatos y actualizá el estado de cada proceso."
      />

      <div className="jl-search">
        <Form.Control
          placeholder="Buscar por candidato, email, puesto o empresa"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Form.Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ maxWidth: 240 }}
        >
          <option value="">Todos los estados</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </Form.Select>
      </div>

      {filtered.length === 0 ? (
        <div className="jl-empty">
          <h4>No hay postulaciones para mostrar</h4>
          <p className="mb-0">Probá ajustando los filtros de búsqueda.</p>
        </div>
      ) : (
        <div className="jl-table-wrap">
          <table className="jl-table">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>Oferta</th>
                <th>Empresa</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((application) => {
                const applicant = users[application.userId];
                const offer = offerMap.get(application.offerId);
                const company = offer ? companyMap.get(offer.companyId) : null;

                return (
                  <tr key={application.id}>
                    <td>
                      <div className="fw-semibold">{fullName(applicant)}</div>
                      <div className="jl-muted small">{applicant?.email}</div>
                    </td>
                    <td>
                      {offer ? (
                        <Link to={`/jobs/${offer.id}`}>{offer.jobTitle}</Link>
                      ) : (
                        'Oferta no disponible'
                      )}
                    </td>
                    <td>
                      {company?.businessName || '—'}
                    </td>
                    <td>{formatDate(application.appliedAt)}</td>
                    <td>
                      <Badge bg={applicationStatusBadge(application.currentStatus)}>
                        {applicationStatusLabel(application.currentStatus)}
                      </Badge>
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline-primary"
                        as={Link}
                        to={`/applications/${application.id}`}
                      >
                        Ver detalle
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageApplications;
