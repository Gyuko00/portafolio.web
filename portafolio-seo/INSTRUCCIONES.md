# Imágenes OG, favicon y etiquetas SEO

1. Copia `public/` y `src/` sobre la raíz del proyecto Astro. `public/favicon.svg` reemplaza al que ya existe.
2. En `astro.config.mjs` define el dominio real: `export default defineConfig({ site: "https://EL-DOMINIO" });`
3. En `src/layouts/Layout.astro`:
   - importa `Seo from "../components/Seo.astro"`;
   - dentro de `<head>` borra `<title>`, la `description`, `theme-color`, los `og:*` y el `<link rel="icon">` actuales;
   - pon en su lugar `<Seo title={title} description={description} />`.
4. `og/og-1280x640-github.png` no va en el código: se sube en GitHub, en Settings > Social preview del repositorio.
5. `favicon-alternativo/` trae la carita. Para usarla, copia sus archivos sobre `public/`. Si no, bórrala.
