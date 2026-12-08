import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase } from '@fortawesome/free-solid-svg-icons';
import { resetPassword } from '../../services/authServices';
import { isBlank } from '../../utils/validation';
import FieldError from '../ui/FieldError';
import PasswordField from '../ui/PasswordField';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const validate = () => {
    const nextErrors = {};

    if (isBlank(formData.newPassword)) {
      nextErrors.newPassword = 'La nueva contraseña es obligatoria.';
    } else if (formData.newPassword.length < 6) {
      nextErrors.newPassword = 'La contraseña debe tener al menos 6 caracteres.';
    }

    if (isBlank(formData.confirmPassword)) {
      nextErrors.confirmPassword = 'Repetí la contraseña.';
    } else if (formData.newPassword !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);

    try {
      await resetPassword({
        token,
        newPassword: formData.newPassword,
      });
      toast.success('Contraseña actualizada. Ya podés iniciar sesión.');
      navigate('/login');
    } catch (error) {
      setErrors({
        general:
          error.message || 'El enlace no es válido o expiró. Solicitá uno nuevo.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="jl-centered" style={{ minHeight: '72vh' }}>
        <div className="jl-form-card" style={{ width: '100%', maxWidth: '430px' }}>
          <div className="text-center mb-4">
            <div className="jl-brand-icon mx-auto mb-3" style={{ width: 52, height: 52 }}>
              <FontAwesomeIcon icon={faBriefcase} />
            </div>
            <h2 className="jl-page-title">Enlace inválido</h2>
            <p className="jl-muted mb-0">
              Falta el token de restablecimiento o el enlace está incompleto.
            </p>
          </div>

          <Button as={Link} to="/forgot-password" variant="primary" className="w-100">
            Solicitar un nuevo enlace
          </Button>

          <div className="text-center mt-4">
            <Link to="/login" className="fw-semibold">
              Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="jl-centered" style={{ minHeight: '72vh' }}>
      <div className="jl-form-card" style={{ width: '100%', maxWidth: '430px' }}>
        <div className="text-center mb-4">
          <div className="jl-brand-icon mx-auto mb-3" style={{ width: 52, height: 52 }}>
            <FontAwesomeIcon icon={faBriefcase} />
          </div>
          <h2 className="jl-page-title">Nueva contraseña</h2>
          <p className="jl-muted mb-0">
            Elegí una contraseña nueva para tu cuenta de JobLink.
          </p>
        </div>

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3">
            <Form.Label>Nueva contraseña</Form.Label>
            <PasswordField
              name="newPassword"
              placeholder="Nueva contraseña"
              value={formData.newPassword}
              onChange={handleChange}
              isInvalid={Boolean(errors.newPassword)}
              autoFocus
            />
            <FieldError message={errors.newPassword} />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Repetir contraseña</Form.Label>
            <PasswordField
              name="confirmPassword"
              placeholder="Repetí la contraseña"
              value={formData.confirmPassword}
              onChange={handleChange}
              isInvalid={Boolean(errors.confirmPassword)}
            />
            <FieldError message={errors.confirmPassword} />
          </Form.Group>

          {errors.general && (
            <div className="alert alert-danger py-2 mb-3">
              {errors.general}{' '}
              <Link to="/forgot-password" className="alert-link">
                Solicitar otro enlace
              </Link>
            </div>
          )}

          <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
            {submitting ? 'Actualizando...' : 'Cambiar contraseña'}
          </Button>
        </Form>

        <div className="text-center mt-4">
          <Link to="/login" className="fw-semibold">
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
