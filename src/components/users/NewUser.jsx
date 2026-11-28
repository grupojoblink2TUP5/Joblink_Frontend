import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import {
  checkEmailExists,
  createUser,
  updateUserRole,
} from '../../services/userServices';
import { ROLE_IDS, ROLE_OPTIONS } from '../../utils/enums';
import { isBlank, isValidEmail } from '../../utils/validation';
import PageHeader from '../ui/PageHeader';
import FieldError from '../ui/FieldError';
import PasswordField from '../ui/PasswordField';

const NewUser = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: ROLE_IDS.Candidate,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const handleEmailBlur = async () => {
    const email = formData.email.trim();

    if (isBlank(email) || !isValidEmail(email)) return;

    try {
      const { exists } = await checkEmailExists(email);
      if (exists) {
        setErrors((current) => ({
          ...current,
          email: 'Ya existe un usuario con ese email.',
        }));
      }
    } catch {
      // Si falla la verificación, el backend validará al crear.
    }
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
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);

    try {
      const { exists } = await checkEmailExists(formData.email.trim());
      if (exists) {
        setErrors({ email: 'Ya existe un usuario con ese email.' });
        return;
      }

      const created = await createUser({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      if (Number(formData.role) !== ROLE_IDS.Candidate) {
        await updateUserRole(created.id, Number(formData.role));
      }

      toast.success('Usuario creado correctamente');
      navigate('/manage/users');
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/already exists|ya existe|duplicate/i.test(message)) {
        nextErrors.email = 'Ya existe un usuario con ese email.';
      } else if (/email/i.test(message)) {
        nextErrors.email = message || 'El email ingresado no es válido.';
      } else if (/password|contraseña/i.test(message)) {
        nextErrors.password = message;
      } else {
        nextErrors.general = message || 'No se pudo crear el usuario.';
      }

      setErrors(nextErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="jl-page jl-page-narrow">
      <PageHeader
        backTo="/manage/users"
        title="Nuevo usuario"
        subtitle="Creá una cuenta y asignale un rol."
      />

      <Form className="jl-form-card" onSubmit={handleSubmit} noValidate>
        <div className="jl-form-grid">
          <Form.Group>
            <Form.Label>Nombre *</Form.Label>
            <Form.Control
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Ingresá el nombre"
              isInvalid={Boolean(errors.firstName)}
              required
            />
            <FieldError message={errors.firstName} />
          </Form.Group>

          <Form.Group>
            <Form.Label>Apellido *</Form.Label>
            <Form.Control
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Ingresá el apellido"
              isInvalid={Boolean(errors.lastName)}
              required
            />
            <FieldError message={errors.lastName} />
          </Form.Group>

          <Form.Group className="full">
            <Form.Label>Email *</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleEmailBlur}
              isInvalid={Boolean(errors.email)}
              required
            />
            <FieldError message={errors.email} />
          </Form.Group>

          <Form.Group>
            <Form.Label>Contraseña *</Form.Label>
            <PasswordField
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Contraseña inicial"
              isInvalid={Boolean(errors.password)}
              required
            />
            <FieldError message={errors.password} />
          </Form.Group>

          <Form.Group>
            <Form.Label>Rol</Form.Label>
            <Form.Select name="role" value={formData.role} onChange={handleChange}>
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </div>

        {errors.general && (
          <div className="alert alert-danger py-2 mt-3 mb-0">{errors.general}</div>
        )}

        <div className="jl-alert jl-alert-info mt-3">
          El alta se realiza como candidato y luego se actualiza el rol
          seleccionado.
        </div>

        <div className="jl-form-actions">
          <Button variant="outline-secondary" onClick={() => navigate('/manage/users')}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Creando...' : 'Crear usuario'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default NewUser;
