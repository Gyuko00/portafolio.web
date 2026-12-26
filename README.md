# Portafolio de Josué Hernández

Mi portafolio web: quién soy, dónde he trabajado, qué he construido y con qué herramientas. Está hecho con [Astro](https://astro.build/), CSS propio y dibujos en canvas, sin framework de UI ni librerías de animación.

## Qué tiene

- **Portada**: cuando hay ráfaga, el viento cruza hojas por detrás del nombre.
- **Sobre mí**: un paisaje en píxeles, conmigo sentado bajo un guayacán.
- **Trabajos**: una lista que se despliega y una comanda que se imprime al llegar.
- **Proyectos**: Marketplace de Bucaramanga, CRM Avatelco, Eventos UTS y Notas & Ecos.
- **La huerta**: cada semilla es una tecnología. Al regarla crece según en cuántos de esos proyectos la usé.
- **Contacto**: correo, redes y un montón de hojas que se levantan al pasar.

### Cómo se riega la huerta

| Dispositivo | Gesto |
| --- | --- |
| Computador | Mueve el cursor sobre las semillas |
| Celular | Toca una semilla, o desliza el dedo de lado y muévelo por el surco |
| Teclado | `Tab` hasta la semilla y `Enter` |

En el celular también sirve dejar el dedo quieto un momento para tomar la regadera. Deslizar en vertical sigue moviendo la página. Si nadie riega, a los diez segundos llueve y todo crece igual.

## Correrlo en local

Necesitas Node.js 22 o posterior (también sirven 18.17.1+ y 20.3+).

```bash
git clone https://github.com/Gyuko00/portafolio.web.git
cd portafolio.web
npm install
npm run dev
```

Queda en `http://localhost:4321`.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera el sitio en `dist/` |
| `npm run preview` | Sirve lo generado en `dist/` |

## Dónde se cambia cada cosa

| Archivo | Contenido |
| --- | --- |
| `src/data/trabajos.ts` | Lista de trabajos |
| `src/data/proyectos.ts` | Proyectos, textos y capturas |
| `src/data/herramientas.ts` | La huerta: cada mata crece según los proyectos de `en` |
| `src/data/iconos.ts` | Logos, que dibuja `Icono.astro` |
| `src/components/` | Una sección por archivo |
| `src/scripts/sitio.js` | Paisaje, huerta, hojas y animaciones |
| `src/styles/sitio.css` | Colores (arriba, en `.cartel`) y estilos |
| `public/proyectos/` | Capturas de los proyectos |

## Publicación

El repositorio está conectado a Netlify: cada push a `main` publica el sitio. El comando de build es `npm run build` y la carpeta publicada es `dist`.

`netlify.toml` fija esos valores y la versión de Node.

## SEO

- `src/layouts/Layout.astro`: título, descripción, canonical, Open Graph y datos estructurados.
- `src/pages/robots.txt.ts` y `src/pages/sitemap.xml.ts`: se generan en cada build con el dominio que da Netlify (`URL`).
- `public/og/`: imágenes para compartir. La de 1200 × 630 es la principal, la cuadrada es la alternativa y la de 1600 × 900 es para X.
- `public/favicon.*`, `public/icon-*.png` y `public/site.webmanifest`: íconos del sitio.
