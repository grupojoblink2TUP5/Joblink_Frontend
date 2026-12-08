import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Link } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase, faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { forgotPassword } from '../../services/authServices';
import { isBlank, isValidEmail } from '../../utils/validation';
import FieldError from '../ui/FieldError';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isBlank(email)) {
      setErrors({ email: 'El email es obligatorio.' });
      return;
    }

    if (!isValidEmail(email)) {
      setErrors({ email: 'Ingresá un email válido.' });
      return;
    }

    setSubmitting(true);

    try {
      await forgotPassword({ email: email.trim() });
      setSent(true);
    } catch (error) {
      setErrors({
        general: error.message || 'No se pudo enviar el correo. Intentá de nuevo.',
      });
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
          <h2 className="jl-page-title">Restablecer contraseña</h2>
          <p className="jl-muted mb-0">
            Ingresá el email de tu cuenta y te enviaremos un enlace para elegir
            una nueva contraseña.
          </p>
        </div>

        {sent ? (
          <>
            <div className="jl-alert jl-alert-info">
              Si el correo <strong>{email.trim()}</strong> está registrado, vas a
              recibir un enlace para restablecer tu contraseña. Revisá también la
              carpeta de spam.
            </div>

            <Button
              as={Link}
              to="/login"
              variant="primary"
              className="w-100 mt-3"
            >
              Volver al inicio de sesión
            </Button>
          </>
        ) : (
          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-4">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="tu@email.com"
                value={email}
                onChange={handleChange}
                isInvalid={Boolean(errors.email)}
                autoFocus
              />
              <FieldError message={errors.email} />
            </Form.Group>

            {errors.general && (
              <div className="alert alert-danger py-2 mb-3">{errors.general}</div>
            )}

            <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
              <FontAwesomeIcon icon={faPaperPlane} className="me-2" />
              {submitting ? 'Enviando...' : 'Enviar enlace'}
            </Button>
          </Form>
        )}

        {!sent && (
          <div className="text-center mt-4">
            <Link to="/login" className="fw-semibold">
              Volver al inicio de sesión
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
