import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Form, Spinner } from 'react-bootstrap';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faBriefcase,
  faBuilding,
  faCheck,
  faTrash,
  faUserPlus,
} from '@fortawesome/free-solid-svg-icons';
import {
  createNotification,
  deleteNotification,
  getAllNotifications,
  getMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  NOTIFICATIONS_CHANGED_EVENT,
} from '../../services/notificationServices';
import { getAllUsers } from '../../services/userServices';
import { useAuth } from '../../hooks/useAuth';
import { formatDateTime, fullName } from '../../utils/format';
import PageHeader from '../ui/PageHeader';
import ConfirmModal from '../ui/ConfirmModal';
import FieldError from '../ui/FieldError';
import { isBlank } from '../../utils/validation';

const TYPE_META = {
  ApplicationStatus: { icon: faBriefcase, label: 'Postulación' },
  NewApplication: { icon: faUserPlus, label: 'Nueva postulación' },
  NewCompanyPending: { icon: faBuilding, label: 'Empresa pendiente' },
  CompanyApproved: { icon: faCheck, label: 'Empresa aprobada' },
  General: { icon: faBell, label: 'General' },
};

const getTypeMeta = (type) => TYPE_META[type] || TYPE_META.General;

const notifyChanged = () =>
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));

const Notifications = () => {
  const { user, isAdmin, isStaff } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    userId: '',
  });

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);

    try {
      const data =
        isAdmin && showAll
          ? await getAllNotifications()
          : await getMyNotifications();
      setNotifications(data || []);
    } catch (error) {
      toast.error(error.message || 'No se pudieron cargar las notificaciones');
    } finally {
      setLoading(false);
    }
  }, [user?.id, isAdmin, showAll]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!isAdmin) return;
    getAllUsers()
      .then((data) => setUsers(data || []))
      .catch(() => setUsers([]));
  }, [isAdmin]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications]
  );

  const visibleNotifications = useMemo(
    () =>
      onlyUnread
        ? notifications.filter((notification) => !notification.isRead)
        : notifications,
    [notifications, onlyUnread]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: '', general: '' }));
  };

  const validate = () => {
    const nextErrors = {};

    if (isBlank(formData.userId)) {
      nextErrors.userId = 'Seleccioná un destinatario.';
    }

    if (isBlank(formData.title)) {
      nextErrors.title = 'El título es obligatorio.';
    }

    if (isBlank(formData.message)) {
      nextErrors.message = 'El mensaje es obligatorio.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    try {
      await createNotification({
        title: formData.title.trim(),
        message: formData.message.trim(),
        userId: Number(formData.userId),
      });
      toast.success('Notificación enviada');
      setFormData({ title: '', message: '', userId: '' });
      setErrors({});
      setShowForm(false);
      notifyChanged();
      await load();
    } catch (error) {
      setErrors({ general: error.message || 'No se pudo enviar la notificación.' });
    } finally {
      setSubmitting(false);
    }
  };

  const markAsRead = async (notification) => {
    try {
      await markNotificationAsRead(notification.id);
      notifyChanged();
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo actualizar la notificación');
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      let updated = 0;

      if (isAdmin && showAll) {
        const pending = notifications.filter((notification) => !notification.isRead);
        await Promise.all(
          pending.map((notification) => markNotificationAsRead(notification.id))
        );
        updated = pending.length;
      } else {
        const result = await markAllNotificationsAsRead();
        updated = Number(result?.updated ?? 0);
      }

      toast.success(
        updated > 0
          ? `${updated} notificación${updated === 1 ? '' : 'es'} marcada${updated === 1 ? '' : 's'} como leída${updated === 1 ? '' : 's'}`
          : 'No había notificaciones sin leer'
      );
      notifyChanged();
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudieron marcar las notificaciones');
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteNotification(toDelete.id);
      toast.success('Notificación eliminada');
      setToDelete(null);
      notifyChanged();
      await load();
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la notificación');
    }
  };

  return (
    <div className="jl-page">
      <PageHeader
        backTo="/dashboard"
        title="Notificaciones"
        subtitle={
          isAdmin && showAll
            ? 'Todas las notificaciones de la plataforma.'
            : 'Tus avisos y novedades de JobLink.'
        }
        actions={
          <>
            {unreadCount > 0 && (
              <Button variant="outline-primary" onClick={markAllAsRead}>
                <FontAwesomeIcon icon={faCheck} className="me-1" />
                Marcar todas como leídas
              </Button>
            )}
            {isAdmin && (
              <Button
                variant="outline-secondary"
                onClick={() => setShowAll((value) => !value)}
              >
                {showAll ? 'Ver solo las mías' : 'Ver todas'}
              </Button>
            )}
            {isStaff && (
              <Button
                variant="primary"
                onClick={() => {
                  setShowForm((value) => !value);
                  setErrors({});
                }}
              >
                {showForm ? 'Cerrar formulario' : 'Enviar notificación'}
              </Button>
            )}
          </>
        }
      />

      {showForm && isStaff && (
        <Form className="jl-form-card mb-4" onSubmit={handleCreate} noValidate>
          <h2 className="jl-section-title">Nueva notificación</h2>
          <div className="jl-form-grid">
            <Form.Group>
              <Form.Label>Destinatario *</Form.Label>
              {isAdmin ? (
                <Form.Select
                  name="userId"
                  value={formData.userId}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.userId)}
                  required
                >
                  <option value="">Seleccioná un usuario</option>
                  {users.map((item) => (
                    <option key={item.id} value={item.id}>
                      {fullName(item)} ({item.email})
                    </option>
                  ))}
                </Form.Select>
              ) : (
                <Form.Control
                  type="number"
                  name="userId"
                  min="1"
                  value={formData.userId}
                  onChange={handleChange}
                  placeholder="ID del usuario destinatario"
                  isInvalid={Boolean(errors.userId)}
                  required
                />
              )}
              <FieldError message={errors.userId} />
            </Form.Group>

            <Form.Group>
              <Form.Label>Título *</Form.Label>
              <Form.Control
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Ej. Actualización de tu postulación"
                isInvalid={Boolean(errors.title)}
                required
              />
              <FieldError message={errors.title} />
            </Form.Group>

            <Form.Group className="full">
              <Form.Label>Mensaje *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="message"
                value={formData.message}
                onChange={handleChange}
                isInvalid={Boolean(errors.message)}
                required
              />
              <FieldError message={errors.message} />
            </Form.Group>
          </div>
          {errors.general && (
            <div className="alert alert-danger py-2 mt-3 mb-0">{errors.general}</div>
          )}
          <div className="jl-form-actions">
            <Button
              variant="outline-secondary"
              onClick={() => {
                setShowForm(false);
                setErrors({});
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Enviando...' : 'Enviar'}
            </Button>
          </div>
        </Form>
      )}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div className="jl-muted small">
          {unreadCount > 0
            ? `Tenés ${unreadCount} notificación${unreadCount === 1 ? '' : 'es'} sin leer.`
            : 'Estás al día con tus notificaciones.'}
        </div>
        <Form.Check
          type="switch"
          id="only-unread"
          label="Solo no leídas"
          checked={onlyUnread}
          onChange={(e) => setOnlyUnread(e.target.checked)}
        />
      </div>

      {loading ? (
        <div className="jl-centered">
          <Spinner animation="border" variant="primary" />
          <span className="ms-3">Cargando notificaciones...</span>
        </div>
      ) : visibleNotifications.length === 0 ? (
        <div className="jl-empty">
          <h4>
            {onlyUnread ? 'No tenés notificaciones sin leer' : 'No tenés notificaciones'}
          </h4>
          <p className="mb-0">Cuando haya novedades, las vas a ver acá.</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {visibleNotifications.map((notification) => {
            const typeMeta = getTypeMeta(notification.type);

            return (
              <article
                className={`jl-notification ${notification.isRead ? '' : 'unread'}`}
                key={notification.id}
              >
                <div className="jl-notification-icon">
                  <FontAwesomeIcon icon={typeMeta.icon} />
                </div>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                    <div>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <h4>{notification.title || 'Notificación'}</h4>
                        <Badge bg="secondary">{typeMeta.label}</Badge>
                      </div>
                      <p>{notification.message}</p>
                      <div className="jl-muted small mt-2">
                        {formatDateTime(notification.createdAt)}
                      </div>
                    </div>
                    <Badge bg={notification.isRead ? 'secondary' : 'primary'}>
                      {notification.isRead ? 'Leída' : 'Nueva'}
                    </Badge>
                  </div>

                  <div className="jl-actions mt-3">
                    {!notification.isRead && (
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => markAsRead(notification)}
                      >
                        <FontAwesomeIcon icon={faCheck} className="me-1" />
                        Marcar como leída
                      </Button>
                    )}
                    {notification.link && (
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        as={Link}
                        to={notification.link}
                      >
                        Ver detalle
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => setToDelete(notification)}
                    >
                      <FontAwesomeIcon icon={faTrash} className="me-1" />
                      Eliminar
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        show={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar notificación"
        message="¿Seguro que querés eliminar esta notificación?"
        confirmLabel="Eliminar"
      />
    </div>
  );
};

export default Notifications;
