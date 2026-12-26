import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  // Netlify define URL con el dominio principal del sitio en cada build;
  // en local se usa la dirección del servidor de desarrollo.
  site: process.env.URL || "http://localhost:4321",
});
