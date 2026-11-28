import { useCallback, useEffect, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { deleteCv, getCvByUser, uploadCv } from '../../services/cvServices';
import ConfirmModal from '../ui/ConfirmModal';
import FieldError from '../ui/FieldError';

const CvSection = ({ userId }) => {
  const [cv, setCv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getCvByUser(userId);
      setCv(data);
    } catch (error) {
      if (error.status !== 404) {
        toast.error(error.message || 'No se pudo cargar el CV');
      }
      setCv(null);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async () => {
    if (!file) {
      setFileError('Seleccioná un archivo PDF o Word.');
      return;
    }

    setFileError('');
    setUploading(true);
    try {
      await uploadCv(file);
      toast.success('CV actualizado correctamente');
      setFile(null);
      await load();
    } catch (error) {
      setFileError(error.message || 'No se pudo subir el CV.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCv();
      toast.success('CV eliminado');
      setCv(null);
      setConfirmDelete(false);
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar el CV');
    }
  };

  return (
    <section className="jl-detail-panel jl-section">
      <h2 className="jl-section-title">Currículum vitae</h2>

      {loading ? (
        <p className="jl-muted mb-0">Cargando CV...</p>
      ) : cv ? (
        <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-3">
          <div>
            <a href={cv.url} target="_blank" rel="noreferrer" className="fw-semibold">
              Ver CV actual
            </a>
          </div>
          <Button variant="outline-danger" onClick={() => setConfirmDelete(true)}>
            Eliminar CV
          </Button>
        </div>
      ) : (
        <p className="jl-muted">
          Todavía no cargaste un CV. Subí un archivo PDF o Word para compartirlo
          con los reclutadores.
        </p>
      )}

      <div className="d-flex align-items-center gap-3 flex-wrap">
        <Form.Control
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setFileError('');
          }}
          isInvalid={Boolean(fileError)}
          style={{ maxWidth: 340 }}
        />
        <Button variant="primary" onClick={handleUpload} disabled={uploading}>
          {uploading ? 'Subiendo...' : cv ? 'Reemplazar CV' : 'Subir CV'}
        </Button>
      </div>
      <FieldError message={fileError} />

      <ConfirmModal
        show={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Eliminar CV"
        message="¿Seguro que querés eliminar tu CV? Los reclutadores no podrán acceder a él."
        confirmLabel="Eliminar"
      />
    </section>
  );
};

export default CvSection;
