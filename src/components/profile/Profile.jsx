import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Form, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import {
  checkEmailExists,
  getUserById,
  updateUser,
  updateUserPassword,
} from '../../services/userServices';
import { useAuth } from '../../hooks/useAuth';
import { roleBadge, roleLabel } from '../../utils/enums';
import { formatDateTime } from '../../utils/format';
import { isBlank, isValidEmail } from '../../utils/validation';
import PageHeader from '../ui/PageHeader';
import FieldError from '../ui/FieldError';
import PasswordField from '../ui/PasswordField';
import CvSection from './CvSection';
import EducationSection from './EducationSection';
import ExperienceSection from './ExperienceSection';

const Profile = () => {
  const { user: authUser, refreshUser, isCandidate } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
  });

  const [passwordData, setPasswordData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getUserById(authUser.id);
      setProfile(data);
      setFormData({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        email: data.email || '',
      });
    } catch (error) {
      toast.error(error.message || 'No se pudo cargar tu perfil');
    } finally {
      setLoading(false);
    }
  }, [authUser.id]);

  useEffect(() => {
    load();
  }, [load]);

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
      const { exists } = await checkEmailExists(email, profile?.id);
      if (exists) {
        setErrors((current) => ({
          ...current,
          email: 'Ya existe una cuenta con ese email.',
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
      const { exists } = await checkEmailExists(
        formData.email.trim(),
        profile.id
      );
      if (exists) {
        setErrors({ email: 'Ya existe una cuenta con ese email.' });
        return;
      }

      await updateUser(profile.id, {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
      });
      await refreshUser();
      await load();
      setEditing(false);
      setErrors({});
      toast.success('Perfil actualizado');
    } catch (error) {
      const message = String(error.message || '');
      const nextErrors = {};

      if (/already exists|ya existe|duplicate/i.test(message)) {
        nextErrors.email = 'Ya existe una cuenta con ese email.';
      } else if (/email/i.test(message)) {
        nextErrors.email = message || 'El email ingresado no es válido.';
      } else {
        nextErrors.general = message || 'No se pudo actualizar el perfil.';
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
      await updateUserPassword(profile.id, passwordData.password);
      toast.success('Contraseña actualizada');
      setPasswordData({ password: '', confirmPassword: '' });
      setPasswordErrors({});
      setShowPasswordForm(false);
      setEditing(true);
      setErrors({});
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
        <span className="ms-3">Cargando perfil...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="jl-page">
        <div className="jl-empty">
          <h4>No se pudo cargar el perfil</h4>
        </div>
      </div>
    );
  }

  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="jl-page">
      <PageHeader
        backTo="/dashboard"
        title="Mi perfil"
        subtitle="Mantené tus datos actualizados para mejorar tus postulaciones."
        actions={
          <Button
            variant={editing ? 'outline-secondary' : 'primary'}
            onClick={() => {
              setEditing((value) => !value);
              setErrors({});
            }}
          >
            {editing ? 'Cancelar edición' : 'Editar datos'}
          </Button>
        }
      />

      <section className="jl-detail-panel">
        <div className="jl-profile-header mb-4">
          <div className="jl-avatar">{initials || 'JL'}</div>
          <div>
            <h2 className="mb-1">
              {profile.firstName} {profile.lastName}
            </h2>
            <div className="jl-muted">{profile.email}</div>
            <div className="d-flex gap-2 mt-2">
              <Badge bg={roleBadge(profile.role)}>{roleLabel(profile.role)}</Badge>
              <Badge bg={profile.status ? 'success' : 'secondary'}>
                {profile.status ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
          </div>
        </div>

        {editing ? (
          <Form onSubmit={handleSubmit} noValidate>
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
            </div>

            {errors.general && (
              <div className="alert alert-danger py-2 mt-3 mb-0">{errors.general}</div>
            )}
            <div className="jl-form-actions">
              <Button
                variant="outline-secondary"
                onClick={() => setEditing(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </div>
          </Form>
        ) : (
          <div className="jl-detail-list">
            <div>
              <span>Nombre</span>
              <span>{profile.firstName}</span>
            </div>
            <div>
              <span>Apellido</span>
              <span>{profile.lastName}</span>
            </div>
            <div>
              <span>Email</span>
              <span>{profile.email}</span>
            </div>
            <div>
              <span>Fecha de registro</span>
              <span>{formatDateTime(profile.registrationDate)}</span>
            </div>
          </div>
        )}
      </section>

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

      {isCandidate && (
        <>
          <CvSection userId={profile.id} />
          <EducationSection userId={profile.id} />
          <ExperienceSection userId={profile.id} />
        </>
      )}
    </div>
  );
};

export default Profile;
