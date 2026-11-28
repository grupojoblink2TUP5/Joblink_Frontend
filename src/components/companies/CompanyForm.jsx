import { useEffect, useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'react-toastify';
import {
  createCompany,
  getCompanyById,
  updateCompany,
  uploadCompanyLogo,
} from '../../services/companyServices';
import { useAuth } from '../../hooks/useAuth';
import { isBlank } from '../../utils/validation';
import PageHeader from '../ui/PageHeader';
import FieldError from '../ui/FieldError';

const initialForm = {
  businessName: '',
  cuit: '',
  sector: '',
  description: '',
  website: '',
};

const CompanyForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [formData, setFormData] = useState(initialForm);
  const [company, setCompany] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [logoError, setLogoError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;

    const load = async () => {
      try {
        const data = await getCompanyById(id);
        if (!active) return;
        setCompany(data);
        setFormData({
          businessName: data.businessName || '',
          cuit: data.cuit || '',
          sector: data.sector || '',
          description: data.description || '',
          website: data.website || '',
        });
      } catch (error) {
        if (active) toast.error(error.message || 'No se pudo cargar la empresa');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    const website = formData.website.trim();

    if (isBlank(formData.businessName)) {
      nextErrors.businessName = 'La razón social es obligatoria.';
    }

    if (!isEdit && isBlank(formData.cuit)) {
      nextErrors.cuit = 'El CUIT es obligatorio.';
    } else if (!isEdit && !/^\d{11}$/.test(formData.cuit.trim())) {
      nextErrors.cuit = 'El CUIT debe tener 11 dígitos.';
    }

    if (isBlank(formData.sector)) {
      nextErrors.sector = 'El sector es obligatorio.';
    }

    if (isBlank(formData.description)) {
      nextErrors.description = 'La descripción es obligatoria.';
    }

    if (isBlank(website)) {
      nextErrors.website = 'El sitio web es obligatorio.';
    } else {
      try {
        new URL(website);
      } catch {
        nextErrors.website = 'Ingresá una URL válida (ej. https://www.empresa.com).';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const payload = {
      businessName: formData.businessName.trim(),
      sector: formData.sector.trim(),
      description: formData.description.trim(),
      website: formData.website.trim(),
    };

    setSubmitting(true);

    try {
      if (isEdit) {
        await updateCompany(id, payload);
        toast.success('Empresa actualizada');
      } else {
        await createCompany({
          ...payload,
          cuit: formData.cuit.trim(),
          createdByRecruiterId: user.id,
        });
        toast.success('Empresa creada. Queda pendiente de aprobación.');
      }
      navigate('/manage/companies');
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/cuit/i.test(message)) {
        nextErrors.cuit = 'El CUIT debe tener 11 dígitos.';
      } else if (/website|url|web/i.test(message)) {
        nextErrors.website = 'Ingresá una URL válida (ej. https://www.empresa.com).';
      } else if (/businessName|business name|razón social|razon social/i.test(message)) {
        nextErrors.businessName = 'La razón social es obligatoria.';
      } else if (/sector/i.test(message)) {
        nextErrors.sector = 'El sector es obligatorio.';
      } else if (/description|descripción|descripcion/i.test(message)) {
        nextErrors.description = 'La descripción es obligatoria.';
      } else {
        nextErrors.general = message || 'No se pudo guardar la empresa.';
      }

      setErrors(nextErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoUpload = async () => {
    if (!logoFile) {
      setLogoError('Seleccioná una imagen primero.');
      return;
    }

    setLogoError('');
    setUploadingLogo(true);
    try {
      await uploadCompanyLogo(id, logoFile);
      toast.success('Logo actualizado');
      const updated = await getCompanyById(id);
      setCompany(updated);
      setLogoFile(null);
    } catch (error) {
      setLogoError(error.message || 'No se pudo subir el logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando empresa...</span>
      </div>
    );
  }

  const canEdit = !isEdit || isAdmin || company?.createdByRecruiterId === user?.id;

  return (
    <div className="jl-page jl-page-narrow">
      <PageHeader
        backTo="/manage/companies"
        title={isEdit ? 'Editar empresa' : 'Nueva empresa'}
        subtitle={
          isEdit
            ? 'Actualizá los datos de la empresa.'
            : 'Registrá tu empresa. Un administrador deberá aprobarla para publicar ofertas.'
        }
      />

      {!canEdit && (
        <div className="jl-alert jl-alert-warning mb-4">
          Esta empresa pertenece a otro reclutador. Solo un administrador puede
          editarla.
        </div>
      )}

      <Form className="jl-form-card" onSubmit={handleSubmit} noValidate>
        <div className="jl-form-grid">
          <Form.Group>
            <Form.Label>Razón social *</Form.Label>
            <Form.Control
              name="businessName"
              value={formData.businessName}
              onChange={handleChange}
              placeholder="Ej. Tecnología del Sur S.A."
              disabled={!canEdit}
              isInvalid={Boolean(errors.businessName)}
              required
            />
            <FieldError message={errors.businessName} />
          </Form.Group>

          <Form.Group>
            <Form.Label>CUIT *</Form.Label>
            <Form.Control
              name="cuit"
              value={formData.cuit}
              onChange={handleChange}
              placeholder="11 dígitos"
              maxLength={11}
              disabled={isEdit || !canEdit}
              isInvalid={Boolean(errors.cuit)}
              required={!isEdit}
            />
            <FieldError message={errors.cuit} />
            {isEdit && (
              <Form.Text className="jl-muted">
                El CUIT no se puede modificar una vez creada la empresa.
              </Form.Text>
            )}
          </Form.Group>

          <Form.Group>
            <Form.Label>Sector *</Form.Label>
            <Form.Control
              name="sector"
              value={formData.sector}
              onChange={handleChange}
              placeholder="Ej. Tecnología"
              disabled={!canEdit}
              isInvalid={Boolean(errors.sector)}
              required
            />
            <FieldError message={errors.sector} />
          </Form.Group>

          <Form.Group>
            <Form.Label>Sitio web *</Form.Label>
            <Form.Control
              name="website"
              type="url"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://www.empresa.com"
              disabled={!canEdit}
              isInvalid={Boolean(errors.website)}
              required
            />
            <FieldError message={errors.website} />
          </Form.Group>

          <Form.Group className="full">
            <Form.Label>Descripción *</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Contá a qué se dedica la empresa."
              disabled={!canEdit}
              isInvalid={Boolean(errors.description)}
              required
            />
            <FieldError message={errors.description} />
          </Form.Group>
        </div>

        {errors.general && (
          <div className="alert alert-danger py-2 mt-3 mb-0">{errors.general}</div>
        )}

        {isEdit && canEdit && (
          <>
            <hr className="jl-divider" />
            <h3 className="jl-section-title">Logo de la empresa</h3>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              {company?.imageUrl ? (
                <img src={company.imageUrl} alt="Logo" className="jl-logo" />
              ) : (
                <div className="jl-logo-placeholder">JL</div>
              )}
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) => {
                  setLogoFile(e.target.files?.[0] || null);
                  setLogoError('');
                }}
                isInvalid={Boolean(logoError)}
                style={{ maxWidth: 320 }}
              />
              <Button
                variant="outline-primary"
                onClick={handleLogoUpload}
                disabled={uploadingLogo}
              >
                {uploadingLogo ? 'Subiendo...' : 'Subir logo'}
              </Button>
            </div>
            <FieldError message={logoError} />
          </>
        )}

        <div className="jl-form-actions">
          <Button variant="outline-secondary" onClick={() => navigate('/manage/companies')}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={submitting || !canEdit}>
            {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear empresa'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default CompanyForm;
