import type { APIRoute } from "astro";
import { proyectos } from "../data/proyectos";

const escapar = (texto: string) =>
  texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

// Solo la portada: las anclas (#) no son URL indexables.
export const GET: APIRoute = ({ site }) => {
  const absoluta = (ruta: string) => escapar(new URL(ruta, site).href);
  const fecha = new Date().toISOString().slice(0, 10);
  const imagenes = proyectos
    .map(({ imagen }) => `    <image:image>\n      <image:loc>${absoluta(imagen)}</image:loc>\n    </image:image>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${absoluta("/")}</loc>
    <lastmod>${fecha}</lastmod>
${imagenes}
  </url>
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
