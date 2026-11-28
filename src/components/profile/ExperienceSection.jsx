import { useCallback, useEffect, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import {
  createExperience,
  deleteExperience,
  getExperiencesByUser,
  updateExperience,
} from '../../services/experienceServices';
import { formatDate, toDateInput } from '../../utils/format';
import { isBlank, parseDateInput } from '../../utils/validation';
import ConfirmModal from '../ui/ConfirmModal';
import FieldError from '../ui/FieldError';

const emptyForm = {
  companyName: '',
  position: '',
  startDate: '',
  endDate: '',
  description: '',
};

const ExperienceSection = ({ userId }) => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getExperiencesByUser(userId);
      setExperiences(data || []);
    } catch (error) {
      toast.error(error.message || 'No se pudo cargar la experiencia');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setFormData(emptyForm);
    setErrors({});
    setEditingId(null);
    setShowForm(false);
  };

  const startCreate = () => {
    setFormData(emptyForm);
    setErrors({});
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (experience) => {
    setFormData({
      companyName: experience.companyName || '',
      position: experience.position || '',
      startDate: toDateInput(experience.startDate),
      endDate: toDateInput(experience.endDate),
      description: experience.description || '',
    });
    setErrors({});
    setEditingId(experience.id);
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    const startDate = parseDateInput(formData.startDate);
    const endDate = isBlank(formData.endDate)
      ? null
      : parseDateInput(formData.endDate);

    if (isBlank(formData.companyName)) {
      nextErrors.companyName = 'La empresa es obligatoria.';
    }

    if (isBlank(formData.position)) {
      nextErrors.position = 'El puesto es obligatorio.';
    }

    if (isBlank(formData.startDate)) {
      nextErrors.startDate = 'La fecha de inicio es obligatoria.';
    } else if (!startDate) {
      nextErrors.startDate = 'Ingresá una fecha correcta (por ejemplo, 12/12/2025).';
    }

    if (!isBlank(formData.endDate) && !endDate) {
      nextErrors.endDate = 'Ingresá una fecha correcta (por ejemplo, 12/12/2025).';
    } else if (startDate && endDate && endDate <= startDate) {
      nextErrors.endDate = 'La fecha de fin debe ser posterior a la fecha de inicio.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const payload = {
      companyName: formData.companyName.trim(),
      position: formData.position.trim(),
      startDate: parseDateInput(formData.startDate).toISOString(),
      endDate: isBlank(formData.endDate)
        ? null
        : parseDateInput(formData.endDate).toISOString(),
      description: formData.description.trim(),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateExperience(editingId, payload);
        toast.success('Experiencia actualizada');
      } else {
        await createExperience({ ...payload, userId });
        toast.success('Experiencia agregada');
      }
      resetForm();
      await load();
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/end date|fecha de fin|greater than|posterior/i.test(message)) {
        nextErrors.endDate = 'La fecha de fin debe ser posterior a la fecha de inicio.';
      } else if (/company|empresa/i.test(message)) {
        nextErrors.companyName = message;
      } else if (/position|puesto/i.test(message)) {
        nextErrors.position = message;
      } else {
        nextErrors.general = message || 'No se pudo guardar la experiencia.';
      }

      setErrors(nextErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteExperience(toDelete.id);
      toast.success('Experiencia eliminada');
      setToDelete(null);
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la experiencia');
    }
  };

  return (
    <section className="jl-detail-panel jl-section">
      <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-2">
        <h2 className="jl-section-title mb-0">Experiencia laboral</h2>
        <Button size="sm" variant="outline-primary" onClick={startCreate}>
          Agregar experiencia
        </Button>
      </div>

      {showForm && (
        <Form onSubmit={handleSubmit} className="jl-form-card my-3" noValidate>
          <div className="jl-form-grid">
            <Form.Group>
              <Form.Label>Empresa *</Form.Label>
              <Form.Control
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                isInvalid={Boolean(errors.companyName)}
                required
              />
              <FieldError message={errors.companyName} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Puesto *</Form.Label>
              <Form.Control
                name="position"
                value={formData.position}
                onChange={handleChange}
                isInvalid={Boolean(errors.position)}
                required
              />
              <FieldError message={errors.position} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Fecha de inicio *</Form.Label>
              <Form.Control
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                isInvalid={Boolean(errors.startDate)}
                required
              />
              <FieldError message={errors.startDate} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Fecha de fin</Form.Label>
              <Form.Control
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                isInvalid={Boolean(errors.endDate)}
              />
              <FieldError message={errors.endDate} />
            </Form.Group>
            <Form.Group className="full">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tareas y logros principales"
                isInvalid={Boolean(errors.description)}
              />
              <FieldError message={errors.description} />
            </Form.Group>
          </div>
          {errors.general && (
            <div className="alert alert-danger py-2 mb-3">{errors.general}</div>
          )}
          <div className="jl-form-actions">
            <Button variant="outline-secondary" size="sm" onClick={resetForm}>
              Cancelar
            </Button>
            <Button variant="primary" size="sm" type="submit" disabled={submitting}>
              {submitting ? 'Guardando...' : 'Guardar'}
            </Button>
          </div>
        </Form>
      )}

      {loading ? (
        <p className="jl-muted mb-0">Cargando experiencia...</p>
      ) : experiences.length === 0 ? (
        <p className="jl-muted mb-0">No cargaste experiencia laboral todavía.</p>
      ) : (
        experiences.map((experience) => (
          <div className="jl-item-row" key={experience.id}>
            <div>
              <h4>{experience.position || 'Puesto'}</h4>
              <div className="jl-muted">{experience.companyName}</div>
              <div className="jl-muted small">
                {formatDate(experience.startDate)} —{' '}
                {experience.endDate ? formatDate(experience.endDate) : 'Actualidad'}
              </div>
              {experience.description && (
                <p className="jl-muted small mt-2 mb-0">{experience.description}</p>
              )}
            </div>
            <div className="jl-actions">
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => startEdit(experience)}
              >
                Editar
              </Button>
              <Button
                size="sm"
                variant="outline-danger"
                onClick={() => setToDelete(experience)}
              >
                Eliminar
              </Button>
            </div>
          </div>
        ))
      )}

      <ConfirmModal
        show={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar experiencia"
        message="¿Seguro que querés eliminar este registro de experiencia?"
        confirmLabel="Eliminar"
      />
    </section>
  );
};

export default ExperienceSection;
