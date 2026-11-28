import './PageStyles.css';

const values = [
  {
    title: 'Nuestra misión',
    text: 'Acercar el talento a las empresas y simplificar cada etapa de la búsqueda laboral.',
  },
  {
    title: 'Para candidatos',
    text: 'Un perfil profesional, postulaciones simples y seguimiento transparente de cada proceso.',
  },
  {
    title: 'Para empresas',
    text: 'Herramientas para publicar ofertas, gestionar postulantes y coordinar procesos de selección.',
  },
];

const AboutUs = () => (
  <div className="jl-public-page">
    <div className="jl-public-hero">
      <span className="jl-eyebrow">Sobre nosotros</span>
      <h1>Construimos puentes entre personas y oportunidades</h1>
      <p>
        JobLink es una plataforma de bolsa de trabajo pensada para conectar
        candidatos, reclutadores y empresas en un entorno claro, seguro y
        eficiente.
      </p>
    </div>

    <div className="jl-info-grid">
      {values.map((value) => (
        <article className="jl-info-card" key={value.title}>
          <h3>{value.title}</h3>
          <p>{value.text}</p>
        </article>
      ))}
    </div>

    <div className="jl-info-card mt-4">
      <h3>Nuestro compromiso</h3>
      <p>
        Creemos que una buena experiencia de búsqueda laboral cambia vidas.
        Por eso trabajamos para que cada oferta, postulación y actualización de
        estado sea fácil de entender y de gestionar, tanto para quienes buscan
        empleo como para quienes seleccionan talento.
      </p>
    </div>
  </div>
);

export default AboutUs;
