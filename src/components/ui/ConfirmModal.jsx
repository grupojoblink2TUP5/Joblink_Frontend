import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

const ConfirmModal = ({
  show,
  onClose,
  onConfirm,
  title = 'Confirmar acción',
  message = '¿Querés continuar?',
  confirmLabel = 'Confirmar',
  variant = 'danger',
  busy = false,
}) => (
  <Modal show={show} onHide={onClose} centered>
    <Modal.Header closeButton>
      <Modal.Title>{title}</Modal.Title>
    </Modal.Header>
    <Modal.Body>{message}</Modal.Body>
    <Modal.Footer>
      <Button variant="secondary" onClick={onClose} disabled={busy}>
        Cancelar
      </Button>
      <Button variant={variant} onClick={onConfirm} disabled={busy}>
        {busy ? 'Procesando...' : confirmLabel}
      </Button>
    </Modal.Footer>
  </Modal>
);

export default ConfirmModal;
