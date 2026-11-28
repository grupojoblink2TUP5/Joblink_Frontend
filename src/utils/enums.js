export const ROLE_IDS = {
  Admin: 0,
  Candidate: 1,
  Recruiter: 2,
};

export const ROLE_LABELS = {
  Admin: 'Administrador',
  Candidate: 'Candidato',
  Recruiter: 'Reclutador',
};

export const ROLE_OPTIONS = [
  { value: ROLE_IDS.Candidate, label: ROLE_LABELS.Candidate },
  { value: ROLE_IDS.Recruiter, label: ROLE_LABELS.Recruiter },
  { value: ROLE_IDS.Admin, label: ROLE_LABELS.Admin },
];

export const normalizeRole = (role) => {
  if (role === null || role === undefined || role === '') return null;
  if (typeof role === 'number') {
    return Object.keys(ROLE_IDS).find((key) => ROLE_IDS[key] === role) || null;
  }

  const value = String(role).toLowerCase();
  if (value === '0' || value === 'admin') return 'Admin';
  if (value === '1' || value === 'candidate' || value === 'client') return 'Candidate';
  if (value === '2' || value === 'recruiter' || value === 'worker') return 'Recruiter';
  return null;
};

export const roleLabel = (role) => ROLE_LABELS[normalizeRole(role)] || 'Sin rol';

export const roleBadge = (role) => {
  const normalized = normalizeRole(role);
  if (normalized === 'Admin') return 'dark';
  if (normalized === 'Recruiter') return 'primary';
  return 'success';
};

export const OFFER_TYPE_LABELS = {
  0: 'Empleo',
  1: 'Pasantía',
  Job: 'Empleo',
  Internship: 'Pasantía',
};

export const OFFER_TYPE_OPTIONS = [
  { value: 0, label: 'Empleo' },
  { value: 1, label: 'Pasantía' },
];

export const offerTypeLabel = (value) =>
  OFFER_TYPE_LABELS[value] ?? OFFER_TYPE_LABELS[String(value)] ?? 'Sin definir';

export const OFFER_STATUS_LABELS = {
  0: 'Abierta',
  1: 'Cerrada',
  2: 'Pausada',
  Open: 'Abierta',
  Closed: 'Cerrada',
  Paused: 'Pausada',
};

export const offerStatusLabel = (value) =>
  OFFER_STATUS_LABELS[value] ?? OFFER_STATUS_LABELS[String(value)] ?? 'Sin definir';

export const offerStatusBadge = (value) => {
  const label = offerStatusLabel(value);
  if (label === 'Abierta') return 'success';
  if (label === 'Pausada') return 'warning';
  return 'secondary';
};

export const APPLICATION_STATUSES = [
  { value: 0, label: 'Aplicada', badge: 'primary' },
  { value: 1, label: 'CV leído', badge: 'info' },
  { value: 2, label: 'En revisión', badge: 'warning' },
  { value: 3, label: 'Entrevista agendada', badge: 'info' },
  { value: 4, label: 'Prueba técnica', badge: 'warning' },
  { value: 5, label: 'Aceptada', badge: 'success' },
  { value: 6, label: 'Rechazada', badge: 'danger' },
];

const APPLICATION_STATUS_BY_NAME = {
  Applied: 0,
  CvRead: 1,
  InReview: 2,
  InterviewScheduled: 3,
  TechnicalTest: 4,
  Accepted: 5,
  Rejected: 6,
};

export const toApplicationStatusValue = (status) => {
  if (typeof status === 'number') return status;
  if (typeof status === 'string' && status in APPLICATION_STATUS_BY_NAME) {
    return APPLICATION_STATUS_BY_NAME[status];
  }
  const numeric = Number(status);
  return Number.isNaN(numeric) ? 0 : numeric;
};

export const applicationStatusLabel = (status) => {
  const value = toApplicationStatusValue(status);
  return APPLICATION_STATUSES.find((item) => item.value === value)?.label || 'Sin estado';
};

export const applicationStatusBadge = (status) => {
  const value = toApplicationStatusValue(status);
  return APPLICATION_STATUSES.find((item) => item.value === value)?.badge || 'secondary';
};
