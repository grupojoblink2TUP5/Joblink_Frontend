import { useEffect, useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'react-toastify';
import {
  checkEmailExists,
  getUserById,
  updateUser,
  updateUserPassword,
  updateUserRole,
} from '../../services/userServices';
import {
  ROLE_IDS,
  ROLE_OPTIONS,
  normalizeRole,
} from '../../utils/enums';
import { isBlank, isValidEmail } from '../../utils/validation';
import PageHeader from '../ui/PageHeader';
import FieldError from '../ui/FieldError';
import PasswordField from '../ui/PasswordField';

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: ROLE_IDS.Candidate,
  });
  const [originalRole, setOriginalRole] = useState(ROLE_IDS.Candidate);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [passwordData, setPasswordData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const user = await getUserById(id);
        if (!active) return;
        const role = ROLE_IDS[normalizeRole(user.role)] ?? ROLE_IDS.Candidate;
        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          role,
        });
        setOriginalRole(role);
      } catch (error) {
        if (active) toast.error(error.message || 'No se pudo cargar el usuario');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({ ...passwordData, [name]: value });
    setPasswordErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const handleEmailBlur = async () => {
    const email = formData.email.trim();

    if (isBlank(email) || !isValidEmail(email)) return;

    try {
      const { exists } = await checkEmailExists(email, id);
      if (exists) {
        setErrors((current) => ({
          ...current,
          email: 'Ya existe un usuario con ese email.',
        }));
      }
    } catch {
      // Si falla la verificación, el backend validará al guardar.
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

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validatePassword = () => {
    const nextErrors = {};

    if (isBlank(passwordData.password)) {
      nextErrors.password = 'Ingresá la nueva contraseña.';
    } else if (passwordData.password.length < 6) {
      nextErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    if (isBlank(passwordData.confirmPassword)) {
      nextErrors.confirmPassword = 'Repetí la contraseña.';
    } else if (passwordData.password !== passwordData.confirmPassword) {
      nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setPasswordErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);

    try {
      const { exists } = await checkEmailExists(formData.email.trim(), id);
      if (exists) {
        setErrors({ email: 'Ya existe un usuario con ese email.' });
        return;
      }

      await updateUser(id, {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
      });

      if (Number(formData.role) !== originalRole) {
        await updateUserRole(id, Number(formData.role));
      }

      toast.success('Usuario actualizado');
      navigate(`/manage/users/${id}`);
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/already exists|ya existe|duplicate/i.test(message)) {
        nextErrors.email = 'Ya existe un usuario con ese email.';
      } else if (/email/i.test(message)) {
        nextErrors.email = message || 'El email ingresado no es válido.';
      } else {
        nextErrors.general = message || 'No se pudo actualizar el usuario.';
      }

      setErrors(nextErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!validatePassword()) return;

    setChangingPassword(true);

    try {
      await updateUserPassword(id, passwordData.password);
      toast.success('Contraseña actualizada');
      setPasswordData({ password: '', confirmPassword: '' });
      setPasswordErrors({});
      setShowPasswordForm(false);
      navigate(`/manage/users/${id}/edit`);
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/password|contraseña/i.test(message)) {
        nextErrors.password = message;
      } else {
        nextErrors.general = message || 'No se pudo actualizar la contraseña.';
      }

      setPasswordErrors(nextErrors);
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="jl-centered">
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">Cargando usuario...</span>
      </div>
    );
  }

  return (
    <div className="jl-page jl-page-narrow">
      <PageHeader
        backTo={`/manage/users/${id}`}
        title="Editar usuario"
        subtitle="Actualizá los datos y el rol de la cuenta."
      />

      <Form className="jl-form-card" onSubmit={handleSubmit} noValidate>
        <div className="jl-form-grid">
          <Form.Group>
            <Form.Label>Nombre *</Form.Label>
            <Form.Control
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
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

        <div className="jl-form-actions">
          <Button
            variant="outline-secondary"
            onClick={() => navigate(`/manage/users/${id}`)}
          >
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </div>
      </Form>

      <section className="jl-detail-panel jl-section">
        <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
          <h2 className="jl-section-title mb-0">Contraseña</h2>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => {
              setShowPasswordForm((value) => !value);
              setPasswordErrors({});
            }}
          >
            {showPasswordForm ? 'Cancelar' : 'Cambiar contraseña'}
          </Button>
        </div>

        {showPasswordForm && (
          <Form onSubmit={handlePasswordSubmit} noValidate className="mt-3">
            <div className="jl-form-grid">
              <Form.Group>
                <Form.Label>Nueva contraseña *</Form.Label>
                <PasswordField
                  name="password"
                  value={passwordData.password}
                  onChange={handlePasswordChange}
                  placeholder="Ingresá la nueva contraseña"
                  isInvalid={Boolean(passwordErrors.password)}
                  required
                />
                <FieldError message={passwordErrors.password} />
              </Form.Group>

              <Form.Group>
                <Form.Label>Repetir contraseña *</Form.Label>
                <PasswordField
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Repetí la contraseña"
                  isInvalid={Boolean(passwordErrors.confirmPassword)}
                  required
                />
                <FieldError message={passwordErrors.confirmPassword} />
              </Form.Group>
            </div>

            {passwordErrors.general && (
              <div className="alert alert-danger py-2 mt-3 mb-0">
                {passwordErrors.general}
              </div>
            )}

            <div className="jl-form-actions">
              <Button
                type="submit"
                variant="primary"
                disabled={changingPassword}
              >
                {changingPassword ? 'Guardando...' : 'Guardar contraseña'}
              </Button>
            </div>
          </Form>
        )}
      </section>
    </div>
  );
};

export default EditUser;
