// Las capturas se muestran en 16:9 desde la esquina superior izquierda.
export const proyectos: {
  nombre: string;
  imagen: string;
  // Tamaño real del archivo de imagen, en píxeles.
  ancho: number;
  alto: number;
  alt: string;
  texto: string;
  tecnologias: string[];
  codigo?: string;
}[] = [
  {
    nombre: "Marketplace de Bucaramanga",
    imagen: "/proyectos/marketplace.webp",
    ancho: 1040,
    alto: 806,
    alt: "Inicio del marketplace del IMEBU: buscador, categorías y el título Impulsa tu negocio, descubre lo local",
    texto: "El marketplace del IMEBU pasa de WordPress a una plataforma propia. Trabajo en la reconstrucción con un equipo.",
    tecnologias: ["NestJS", "Next.js", "MySQL"],
  },
  {
    nombre: "CRM Avatelco",
    imagen: "/proyectos/crm.webp",
    ancho: 824,
    alto: 414,
    alt: "Panel del CRM Avatelco con menú lateral, clientes activos y casos activos",
    texto: "Un panel para que los abogados de Avatelco Legal Tech lleven sus clientes, sus casos y sus recordatorios en un solo lugar.",
    tecnologias: ["React", "TypeScript", "JavaScript", "Node.js", "MySQL", "HTML", "Tailwind CSS"],
  },
  {
    nombre: "Eventos UTS",
    imagen: "/proyectos/eventos.webp",
    ancho: 824,
    alto: 414,
    alt: "Página de Eventos UTS con la lista de eventos y botones para registrarse",
    texto: "Inscripción, asistencia y certificados para los eventos culturales y académicos de la universidad. Lo desarrollé en mis prácticas en el Centro de Innovación y Productividad.",
    tecnologias: ["PHP", "MySQL", "HTML", "CSS", "JavaScript"],
  },
  {
    nombre: "Notas & Ecos",
    imagen: "/proyectos/notas.webp",
    ancho: 924,
    alto: 448,
    alt: "Sección Kahoot del sitio Notas y Ecos",
    texto: "Un sitio sobre historia musical con quiz, juego rítmico, tres audios tipo podcast y un asistente que guía la visita. Los audios se grabaron con una app móvil hecha para el proyecto.",
    tecnologias: ["PHP", "MySQL", "HTML", "CSS"],
    codigo: "https://github.com/Gyuko00/notas-y-ecos",
  },
];
