import { useCallback, useEffect, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import {
  createEducation,
  deleteEducation,
  getEducationsByUser,
  updateEducation,
} from '../../services/educationServices';
import { formatDate, toDateInput } from '../../utils/format';
import { isBlank, parseDateInput } from '../../utils/validation';
import ConfirmModal from '../ui/ConfirmModal';
import FieldError from '../ui/FieldError';

const emptyForm = {
  institutionName: '',
  degree: '',
  startDate: '',
  endDate: '',
};

const EducationSection = ({ userId }) => {
  const [educations, setEducations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getEducationsByUser(userId);
      setEducations(data || []);
    } catch (error) {
      toast.error(error.message || 'No se pudo cargar la formación');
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

  const startEdit = (education) => {
    setFormData({
      institutionName: education.institutionName || '',
      degree: education.degree || '',
      startDate: toDateInput(education.startDate),
      endDate: toDateInput(education.endDate),
    });
    setErrors({});
    setEditingId(education.id);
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

    if (isBlank(formData.institutionName)) {
      nextErrors.institutionName = 'La institución es obligatoria.';
    }

    if (isBlank(formData.degree)) {
      nextErrors.degree = 'El título o carrera es obligatorio.';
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
      institutionName: formData.institutionName.trim(),
      degree: formData.degree.trim(),
      startDate: parseDateInput(formData.startDate).toISOString(),
      endDate: isBlank(formData.endDate)
        ? null
        : parseDateInput(formData.endDate).toISOString(),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateEducation(editingId, payload);
        toast.success('Formación actualizada');
      } else {
        await createEducation({ ...payload, userId });
        toast.success('Formación agregada');
      }
      resetForm();
      await load();
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/end date|fecha de fin|greater than|posterior/i.test(message)) {
        nextErrors.endDate = 'La fecha de fin debe ser posterior a la fecha de inicio.';
      } else if (/institution|institución/i.test(message)) {
        nextErrors.institutionName = message;
      } else if (/degree|título|titulo/i.test(message)) {
        nextErrors.degree = message;
      } else {
        nextErrors.general = message || 'No se pudo guardar la formación.';
      }

      setErrors(nextErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteEducation(toDelete.id);
      toast.success('Formación eliminada');
      setToDelete(null);
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la formación');
    }
  };

  return (
    <section className="jl-detail-panel jl-section">
      <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-2">
        <h2 className="jl-section-title mb-0">Formación académica</h2>
        <Button size="sm" variant="outline-primary" onClick={startCreate}>
          Agregar formación
        </Button>
      </div>

      {showForm && (
        <Form onSubmit={handleSubmit} className="jl-form-card my-3" noValidate>
          <div className="jl-form-grid">
            <Form.Group>
              <Form.Label>Institución *</Form.Label>
              <Form.Control
                name="institutionName"
                value={formData.institutionName}
                onChange={handleChange}
                isInvalid={Boolean(errors.institutionName)}
                required
              />
              <FieldError message={errors.institutionName} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Título / carrera *</Form.Label>
              <Form.Control
                name="degree"
                value={formData.degree}
                onChange={handleChange}
                isInvalid={Boolean(errors.degree)}
                required
              />
              <FieldError message={errors.degree} />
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
        <p className="jl-muted mb-0">Cargando formación...</p>
      ) : educations.length === 0 ? (
        <p className="jl-muted mb-0">No cargaste formación académica todavía.</p>
      ) : (
        educations.map((education) => (
          <div className="jl-item-row" key={education.id}>
            <div>
              <h4>{education.degree || 'Formación'}</h4>
              <div className="jl-muted">{education.institutionName}</div>
              <div className="jl-muted small">
                {formatDate(education.startDate)} —{' '}
                {education.endDate ? formatDate(education.endDate) : 'Actualidad'}
              </div>
            </div>
            <div className="jl-actions">
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => startEdit(education)}
              >
                Editar
              </Button>
              <Button
                size="sm"
                variant="outline-danger"
                onClick={() => setToDelete(education)}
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
        title="Eliminar formación"
        message="¿Seguro que querés eliminar este registro de formación?"
        confirmLabel="Eliminar"
      />
    </section>
  );
};

export default EducationSection;
