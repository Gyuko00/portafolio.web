// Cada herramienta crece según el número de proyectos en "en".
// "planta": maiz | girasol | mora | cafe | tomate | pina | repollo
const MARKET = "Marketplace",
  CRM = "CRM Avatelco",
  EVENTOS = "Eventos UTS",
  NOTAS = "Notas & Ecos";

export const herramientas = [
  { nombre: "MySQL", planta: "maiz", en: [MARKET, CRM, EVENTOS, NOTAS] },
  { nombre: "HTML", planta: "girasol", en: [CRM, EVENTOS, NOTAS] },
  { nombre: "PHP", planta: "mora", en: [EVENTOS, NOTAS] },
  { nombre: "JavaScript", planta: "cafe", en: [CRM, EVENTOS] },
  { nombre: "CSS", planta: "tomate", en: [EVENTOS, NOTAS] },
  { nombre: "React", planta: "pina", en: [CRM] },
  { nombre: "TypeScript", planta: "repollo", en: [CRM] },
  { nombre: "Node.js", planta: "cafe", en: [CRM] },
  { nombre: "Tailwind CSS", planta: "girasol", en: [CRM] },
  { nombre: "NestJS", planta: "tomate", en: [MARKET] },
  { nombre: "Next.js", planta: "pina", en: [MARKET] },
];
