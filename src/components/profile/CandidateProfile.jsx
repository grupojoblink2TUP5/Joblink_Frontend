import { useCallback, useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { getCvByUser } from '../../services/cvServices';
import { getEducationsByUser } from '../../services/educationServices';
import { getExperiencesByUser } from '../../services/experienceServices';
import { formatDate } from '../../utils/format';

const CandidateProfile = ({ userId }) => {
  const [cv, setCv] = useState(null);
  const [educations, setEducations] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cvResult, educationResult, experienceResult] = await Promise.all([
        getCvByUser(userId).catch((error) => {
          if (error.status !== 404) {
            toast.error(error.message || 'No se pudo cargar el CV del candidato');
          }
          return null;
        }),
        getEducationsByUser(userId).catch(() => []),
        getExperiencesByUser(userId).catch(() => []),
      ]);

      setCv(cvResult);
      setEducations(educationResult || []);
      setExperiences(experienceResult || []);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <section className="jl-detail-panel jl-section">
        <div className="jl-centered">
          <Spinner animation="border" size="sm" variant="primary" />
          <span className="ms-3">Cargando perfil del candidato...</span>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="jl-detail-panel jl-section">
        <h2 className="jl-section-title">Currículum vitae</h2>
        {cv?.url ? (
          <div>
            <a href={cv.url} target="_blank" rel="noreferrer" className="fw-semibold">
              Ver CV del candidato
            </a>
          </div>
        ) : (
          <p className="jl-muted mb-0">El candidato todavía no cargó un CV.</p>
        )}
      </section>

      <section className="jl-detail-panel jl-section">
        <h2 className="jl-section-title">Formación académica</h2>
        {educations.length === 0 ? (
          <p className="jl-muted mb-0">El candidato no cargó formación académica.</p>
        ) : (
          educations.map((education) => (
            <div className="jl-item-row" key={education.id}>
              <div>
                <h4>{education.degree || 'Formación'}</h4>
                <div className="jl-muted">{education.institutionName}</div>
                <div className="jl-muted small">
                  {formatDate(education.startDate)} —{' '}
                  {education.endDate ? formatDate(education.endDate) : 'Actualidad'}
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="jl-detail-panel jl-section">
        <h2 className="jl-section-title">Experiencia laboral</h2>
        {experiences.length === 0 ? (
          <p className="jl-muted mb-0">El candidato no cargó experiencia laboral.</p>
        ) : (
          experiences.map((experience) => (
            <div className="jl-item-row" key={experience.id}>
              <div>
                <h4>{experience.position || 'Puesto'}</h4>
                <div className="jl-muted">{experience.companyName}</div>
                <div className="jl-muted small">
                  {formatDate(experience.startDate)} —{' '}
                  {experience.endDate ? formatDate(experience.endDate) : 'Actualidad'}
                </div>
                {experience.description && (
                  <p className="jl-muted small mt-2 mb-0">{experience.description}</p>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
};

export default CandidateProfile;
