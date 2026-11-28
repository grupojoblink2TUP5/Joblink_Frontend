import { useEffect, useMemo, useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'react-toastify';
import {
  createJobOffer,
  getJobOfferById,
  updateJobOffer,
} from '../../services/jobOfferServices';
import { getAllCompanies } from '../../services/companyServices';
import { useAuth } from '../../hooks/useAuth';
import { OFFER_TYPE_OPTIONS } from '../../utils/enums';
import { toDateTimeLocal } from '../../utils/format';
import { isBlank, parseDateTimeLocal } from '../../utils/validation';
import PageHeader from '../ui/PageHeader';
import FieldError from '../ui/FieldError';

const defaultClosingDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return toDateTimeLocal(date);
};

const JobOfferForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    jobTitle: '',
    description: '',
    salary: '',
    offerType: 0,
    location: '',
    closingDate: defaultClosingDate(),
    companyId: '',
  });
  const [companies, setCompanies] = useState([]);
  const [offer, setOffer] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const companyData = await getAllCompanies();
        if (!active) return;
        setCompanies(companyData || []);

        if (isEdit) {
          const offerData = await getJobOfferById(id);
          if (!active) return;
          setOffer(offerData);
          setFormData({
            jobTitle: offerData.jobTitle || '',
            description: offerData.description || '',
            salary: offerData.salary ?? '',
            offerType: Number(offerData.offerType) || 0,
            location: offerData.location || '',
            closingDate: toDateTimeLocal(offerData.closingDate),
            companyId: String(offerData.companyId),
          });
        }
      } catch (error) {
        if (active) toast.error(error.message || 'No se pudo cargar la oferta');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const eligibleCompanies = useMemo(() => {
    if (isEdit) return companies;
    return companies.filter(
      (company) => company.status && company.createdByRecruiterId === user?.id
    );
  }, [companies, isEdit, user?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    const closingDate = parseDateTimeLocal(formData.closingDate);

    if (isBlank(formData.jobTitle)) {
      nextErrors.jobTitle = 'El título del puesto es obligatorio.';
    }

    if (!isEdit && isBlank(formData.companyId)) {
      nextErrors.companyId = 'Seleccioná una empresa aprobada.';
    }

    if (isBlank(formData.description)) {
      nextErrors.description = 'La descripción es obligatoria.';
    }

    const salary = Number(formData.salary);
    if (isBlank(formData.salary) || Number.isNaN(salary) || salary <= 0) {
      nextErrors.salary = 'El salario debe ser mayor a cero.';
    }

    if (isBlank(formData.location)) {
      nextErrors.location = 'La ubicación es obligatoria.';
    }

    if (!closingDate) {
      nextErrors.closingDate = 'Ingresá una fecha correcta (por ejemplo, 12/12/2025).';
    } else if (closingDate <= new Date()) {
      nextErrors.closingDate = 'La fecha de cierre debe ser futura.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const payload = {
      jobTitle: formData.jobTitle.trim(),
      description: formData.description.trim(),
      salary: Number(formData.salary),
      offerType: Number(formData.offerType),
      location: formData.location.trim(),
      closingDate: parseDateTimeLocal(formData.closingDate).toISOString(),
    };

    setSubmitting(true);

    try {
      if (isEdit) {
        await updateJobOffer(id, payload);
        toast.success('Oferta actualizada');
      } else {
        await createJobOffer({
          ...payload,
          companyId: Number(formData.companyId),
          createdByRecruiterId: user.id,
        });
        toast.success('Oferta creada');
      }
      navigate('/manage/jobs');
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/jobTitle|job title|título|titulo/i.test(message)) {
        nextErrors.jobTitle = 'El título del puesto es obligatorio.';
      } else if (/description|descripción|descripcion/i.test(message)) {
        nextErrors.description = 'La descripción es obligatoria.';
      } else if (/location|ubicación|ubicacion/i.test(message)) {
        nextErrors.location = 'La ubicación es obligatoria.';
      } else if (/salary|salario/i.test(message)) {
        nextErrors.salary = 'El salario debe ser mayor a cero.';
      } else if (/closingDate|closing date|fecha/i.test(message)) {
        nextErrors.closingDate = 'La fecha de cierre debe ser futura.';
      } else if (/company|empresa/i.test(message)) {
        nextErrors.companyId = message;
      } else {
        nextErrors.general = message || 'No se pudo guardar la oferta.';
      }

      setErrors(nextErrors);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando formulario...</span>
      </div>
    );
  }

  if (isEdit && !offer) {
    return (
      <div className="jl-page">
        <div className="jl-empty">
          <h4>Oferta no encontrada</h4>
          <Button variant="primary" className="mt-3" onClick={() => navigate('/manage/jobs')}>
            Volver
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="jl-page jl-page-narrow">
      <PageHeader
        backTo="/manage/jobs"
        title={isEdit ? 'Editar oferta' : 'Nueva oferta'}
        subtitle={
          isEdit
            ? 'Actualizá la información de la publicación.'
            : 'Completá los datos para publicar una nueva oportunidad.'
        }
      />

      {!isEdit && !isAdmin && eligibleCompanies.length === 0 && (
        <div className="jl-alert jl-alert-warning mb-4">
          Necesitás una empresa aprobada asociada a tu usuario para crear
          ofertas. <Link to="/manage/companies">Gestionar empresas</Link>
        </div>
      )}

      <Form className="jl-form-card" onSubmit={handleSubmit} noValidate>
        <div className="jl-form-grid">
          <Form.Group className="full">
            <Form.Label>Título del puesto *</Form.Label>
            <Form.Control
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleChange}
              placeholder="Ej. Desarrollador Full Stack"
              isInvalid={Boolean(errors.jobTitle)}
              required
            />
            <FieldError message={errors.jobTitle} />
          </Form.Group>

          {!isEdit && (
            <Form.Group className="full">
              <Form.Label>Empresa *</Form.Label>
              <Form.Select
                name="companyId"
                value={formData.companyId}
                onChange={handleChange}
                isInvalid={Boolean(errors.companyId)}
                required
              >
                <option value="">Seleccioná una empresa</option>
                {eligibleCompanies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.businessName}
                  </option>
                ))}
              </Form.Select>
              <FieldError message={errors.companyId} />
              <Form.Text className="jl-muted">
                Solo se muestran empresas aprobadas creadas por vos.
              </Form.Text>
            </Form.Group>
          )}

          {isEdit && (
            <Form.Group className="full">
              <Form.Label>Empresa</Form.Label>
              <Form.Control
                value={
                  companies.find((company) => company.id === offer?.companyId)
                    ?.businessName || '—'
                }
                disabled
              />
            </Form.Group>
          )}

          <Form.Group className="full">
            <Form.Label>Descripción *</Form.Label>
            <Form.Control
              as="textarea"
              rows={6}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describí las responsabilidades, requisitos y beneficios."
              isInvalid={Boolean(errors.description)}
              required
            />
            <FieldError message={errors.description} />
          </Form.Group>

          <Form.Group>
            <Form.Label>Salario (ARS) *</Form.Label>
            <Form.Control
              type="number"
              min="1"
              step="0.01"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              placeholder="Ej. 850000"
              isInvalid={Boolean(errors.salary)}
              required
            />
            <FieldError message={errors.salary} />
          </Form.Group>

          <Form.Group>
            <Form.Label>Tipo de oferta *</Form.Label>
            <Form.Select
              name="offerType"
              value={formData.offerType}
              onChange={handleChange}
            >
              {OFFER_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group>
            <Form.Label>Ubicación *</Form.Label>
            <Form.Control
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Ej. Rosario, Santa Fe (Híbrido)"
              isInvalid={Boolean(errors.location)}
              required
            />
            <FieldError message={errors.location} />
          </Form.Group>

          <Form.Group>
            <Form.Label>Fecha de cierre *</Form.Label>
            <Form.Control
              type="datetime-local"
              name="closingDate"
              value={formData.closingDate}
              onChange={handleChange}
              isInvalid={Boolean(errors.closingDate)}
              required
            />
            <FieldError message={errors.closingDate} />
          </Form.Group>
        </div>

        {errors.general && (
          <div className="alert alert-danger py-2 mt-3 mb-0">{errors.general}</div>
        )}

        <div className="jl-form-actions">
          <Button variant="outline-secondary" onClick={() => navigate('/manage/jobs')}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Publicar oferta'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default JobOfferForm;
