import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase } from '@fortawesome/free-solid-svg-icons';
import { loginUser } from '../../services/authServices';
import { useAuth } from '../../hooks/useAuth.jsx';
import { isBlank, isValidEmail } from '../../utils/validation';
import FieldError from '../ui/FieldError';
import PasswordField from '../ui/PasswordField';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const validate = () => {
    const nextErrors = {};

    if (isBlank(formData.email)) {
      nextErrors.email = 'El email es obligatorio.';
    } else if (!isValidEmail(formData.email)) {
      nextErrors.email = 'Ingresá un email válido.';
    }

    if (isBlank(formData.password)) {
      nextErrors.password = 'La contraseña es obligatoria.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);

    try {
      const token = await loginUser(formData);
      await login(token);
      toast.success('Inicio de sesión exitoso');
      navigate('/dashboard');
    } catch (error) {
      const message = String(error.message || '');
      const isCredentialError =
        error.status === 401 || /invalid credentials|credencial/i.test(message);

      if (isCredentialError) {
        setErrors({
          email: 'Email o contraseña incorrectos.',
          password: 'Email o contraseña incorrectos.',
        });
      } else if (/inactiv/i.test(message)) {
        setErrors({ general: 'Tu cuenta está inactiva. Contactá a un administrador.' });
      } else {
        setErrors({ general: message || 'No se pudo iniciar sesión.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="jl-centered" style={{ minHeight: '72vh' }}>
      <div className="jl-form-card" style={{ width: '100%', maxWidth: '430px' }}>
        <div className="text-center mb-4">
          <div className="jl-brand-icon mx-auto mb-3" style={{ width: 52, height: 52 }}>
            <FontAwesomeIcon icon={faBriefcase} />
          </div>
          <h2 className="jl-page-title">Iniciar sesión</h2>
          <p className="jl-muted mb-0">
            Accedé a tu panel de JobLink y gestioná tus oportunidades.
          </p>
        </div>

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              name="email"
              placeholder="tu@email.com"
              value={formData.email}
              onChange={handleChange}
              isInvalid={Boolean(errors.email)}
            />
            <FieldError message={errors.email} />
          </Form.Group>

          <Form.Group className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <Form.Label className="mb-0">Contraseña</Form.Label>
              <Link to="/forgot-password" className="small fw-semibold">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <PasswordField
              name="password"
              placeholder="Tu contraseña"
              value={formData.password}
              onChange={handleChange}
              isInvalid={Boolean(errors.password)}
            />
            <FieldError message={errors.password} />
          </Form.Group>

          {errors.general && (
            <div className="alert alert-danger py-2 mb-3">{errors.general}</div>
          )}

          <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
            {submitting ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </Form>

        <div className="text-center mt-4">
          <p className="jl-muted mb-2">¿No tenés una cuenta?</p>
          <Link to="/register" className="fw-semibold">
            Crear una cuenta
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
