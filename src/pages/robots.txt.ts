import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const texto = ["User-agent: *", "Allow: /", "", `Sitemap: ${new URL("sitemap.xml", site)}`, ""].join("\n");
  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
