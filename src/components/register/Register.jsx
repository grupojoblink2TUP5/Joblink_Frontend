import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router';
import { registerUser } from '../../services/authServices';
import { checkEmailExists } from '../../services/userServices';
import { isBlank, isValidEmail } from '../../utils/validation';
import FieldError from '../ui/FieldError';
import PasswordField from '../ui/PasswordField';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const Register = () => {
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const validate = () => {
    const nextErrors = {};

    if (isBlank(formData.firstName)) {
      nextErrors.firstName = 'El nombre es obligatorio.';
    }

    if (isBlank(formData.lastName)) {
      nextErrors.lastName = 'El apellido es obligatorio.';
    }

    if (isBlank(formData.email)) {
      nextErrors.email = 'El email es obligatorio.';
    } else if (!isValidEmail(formData.email)) {
      nextErrors.email = 'Ingresá un email válido.';
    }

    if (isBlank(formData.password)) {
      nextErrors.password = 'La contraseña es obligatoria.';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    if (isBlank(formData.confirmPassword)) {
      nextErrors.confirmPassword = 'Repetí la contraseña.';
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleEmailBlur = async () => {
    const email = formData.email.trim();

    if (isBlank(email) || !isValidEmail(email)) return;

    try {
      const { exists } = await checkEmailExists(email);
      if (exists) {
        setErrors((current) => ({
          ...current,
          email: 'Ya existe una cuenta con ese email.',
        }));
      }
    } catch {
      // Si falla la verificación, el backend validará al enviar el formulario.
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);

    try {
      const { exists } = await checkEmailExists(formData.email.trim());
      if (exists) {
        setErrors({ email: 'Ya existe una cuenta con ese email.' });
        return;
      }

      await registerUser({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      toast.success('Cuenta creada correctamente. Ya podés iniciar sesión.');
      navigate('/login');
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/already exists|ya existe|duplicate/i.test(message)) {
        nextErrors.email = 'Ya existe una cuenta con ese email.';
      } else if (/email/i.test(message)) {
        nextErrors.email = message || 'El email ingresado no es válido.';
      } else {
        nextErrors.general = message || 'No se pudo crear la cuenta.';
      }

      setErrors(nextErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="jl-centered" style={{ minHeight: '72vh' }}>
      <div className="jl-form-card" style={{ width: '100%', maxWidth: '480px' }}>
        <div className="text-center mb-4">
          <span className="jl-eyebrow">Registro de candidato</span>
          <h2 className="jl-page-title">Crear una cuenta</h2>
          <p className="jl-muted mb-0">
            Completá tus datos para empezar a postularte a las ofertas.
          </p>
        </div>

        <Form onSubmit={handleSubmit} noValidate>
          <div className="jl-form-grid">
            <Form.Group>
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                name="firstName"
                placeholder="Tu nombre"
                value={formData.firstName}
                onChange={handleChange}
                isInvalid={Boolean(errors.firstName)}
              />
              <FieldError message={errors.firstName} />
            </Form.Group>

            <Form.Group>
              <Form.Label>Apellido</Form.Label>
              <Form.Control
                name="lastName"
                placeholder="Tu apellido"
                value={formData.lastName}
                onChange={handleChange}
                isInvalid={Boolean(errors.lastName)}
              />
              <FieldError message={errors.lastName} />
            </Form.Group>

            <Form.Group className="full">
              <Form.Label>Email</Form.Label>
              <Form.Control
                name="email"
                type="email"
                placeholder="tu@email.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleEmailBlur}
                isInvalid={Boolean(errors.email)}
              />
              <FieldError message={errors.email} />
            </Form.Group>

            <Form.Group>
              <Form.Label>Contraseña</Form.Label>
              <PasswordField
                name="password"
                placeholder="Creá una contraseña"
                value={formData.password}
                onChange={handleChange}
                isInvalid={Boolean(errors.password)}
              />
              <FieldError message={errors.password} />
            </Form.Group>

            <Form.Group>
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
          </div>

          {errors.general && (
            <div className="alert alert-danger py-2 mt-3 mb-0">{errors.general}</div>
          )}

          <div className="jl-alert jl-alert-info mt-3">
            El registro crea una cuenta de <strong>candidato</strong>. Un
            administrador puede asignarte otro rol desde la gestión de usuarios.
          </div>

          <Button type="submit" variant="primary" className="w-100 mt-3" disabled={submitting}>
            {submitting ? 'Creando cuenta...' : 'Registrarme'}
          </Button>
        </Form>

        <div className="text-center mt-4">
          <p className="jl-muted mb-2">¿Ya tenés una cuenta?</p>
          <Link to="/login" className="fw-semibold">
            Iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
