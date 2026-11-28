import './PageStyles.css';

const faqs = [
  {
    question: '¿Cómo creo mi cuenta?',
    answer:
      'Ingresá a Registrarse, completá tus datos y creá una contraseña. La cuenta se crea con rol de candidato.',
  },
  {
    question: '¿Cómo me postulo a una oferta?',
    answer:
      'Ingresá a Ofertas, elegí una oportunidad abierta y presioná Enviar postulación. Podés seguir el estado desde Mis postulaciones.',
  },
  {
    question: '¿Cómo cargo mi CV?',
    answer:
      'En Mi perfil encontrás la sección Currículum vitae. Aceptamos archivos PDF, DOC y DOCX.',
  },
  {
    question: '¿Cómo consigo el rol de reclutador?',
    answer:
      'Un administrador debe asignarte el rol desde la gestión de usuarios. Luego podrás crear empresas y publicar ofertas.',
  },
  {
    question: '¿Por qué mi empresa no aparece para publicar ofertas?',
    answer:
      'Las empresas deben ser aprobadas por un administrador antes de poder asociarles ofertas laborales.',
  },
];

const Inquiries = () => (
  <div className="jl-public-page">
    <div className="jl-public-hero">
      <span className="jl-eyebrow">Consultas</span>
      <h1>Preguntas frecuentes</h1>
      <p>Respuestas rápidas sobre el uso de JobLink.</p>
    </div>

    <div className="jl-faq">
      {faqs.map((faq) => (
        <details key={faq.question}>
          <summary>{faq.question}</summary>
          <p>{faq.answer}</p>
        </details>
      ))}
    </div>
  </div>
);

export default Inquiries;
