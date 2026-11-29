# AGENTS.md

Guía para agentes y colaboradores de **NoriumX**. Léela antes de tocar el proyecto.

## Qué es

Landing de una sola pantalla de NoriumX: logo, nombre y un botón de contacto. Solo blanco y negro, sin texto de relleno. Tiene selector de idioma (ES/EN) y de tema (oscuro/claro).

## Stack

- [Astro 7](https://astro.build/) con salida estática y TypeScript en modo estricto.
- i18n integrado de Astro: español en `/` e inglés en `/en/`. Cada idioma es una página real, así que el contenido se ve aunque no haya JavaScript.
- Fuente Archivo (eje de ancho) alojada en el propio sitio con `@fontsource-variable/archivo`. No se carga nada de terceros.
- El logo es un SVG en línea (`src/components/Logo.astro`) que toma el color del texto. Un solo archivo sirve para los dos temas.
- Node 22 (ver `.nvmrc`; Astro 7 pide 22.23.4 o superior), también en CI.

## Estructura

```
astro.config.mjs               Configuración: dirección del sitio, base e i18n
src/pages/index.astro          Página en español (/)
src/pages/en/index.astro       Página en inglés (/en/)
src/pages/404.astro            Rutas inexistentes: redirige al inicio
src/layouts/Base.astro         <head>: metadatos, hreflang, Open Graph y script previo al pintado
src/components/Landing.astro   La pantalla: controles, logo, nombre y botón
src/components/Logo.astro      Logo vectorial
src/i18n/ui.ts                 Textos de cada idioma
src/scripts/controls.ts        Cambio de tema y recordar idioma
src/styles/global.css          Estilos y variables de color
public/                        favicon.svg, apple-touch-icon.png, og.png (se copian tal cual)
.github/workflows/deploy.yml   Despliegue a GitHub Pages
.github/dependabot.yml         Avisos mensuales de dependencias y acciones
```

## Comandos

```bash
npm ci            # instalar dependencias
npm run dev       # servidor local
npm run check     # revisión de tipos
npm run build     # revisión de tipos y compilación a dist/
npm run preview   # ver dist/ en local
```

Antes de subir cambios, ejecuta `npm run build` y confirma que no hay errores. Si `npm audit` reporta vulnerabilidades, actualiza la dependencia en vez de ignorarlas.

## Diseño

- **Solo blanco y negro.** Nada de colores de acento. Los grises salen de `--muted`, `--faint` y `--rule`.
- **Todo color va en variables CSS** (`--bg`, `--fg`, …) definidas en `:root` y en `:root[data-tema="claro"]`. No pongas colores sueltos en los componentes.
- **El trazo del logo manda.** La línea diagonal y el cambio de tema usan el ángulo del trazo del logo (`-44.2deg`, centro `49.6% / 50.7%` de la caja del SVG). Está en `global.css` y en `controls.ts`; si cambia el logo, vuelve a medirlo en los dos.
- **Nada de elementos gigantes.** La línea diagonal mide `--slash-length` (el doble de ancho más alto de la pantalla). Valores como `400vmax` hacen que Safari en iPhone no dibuje la página.
- **Sin texto de relleno.** Si dudas entre añadir una frase o no, no la añadas.
- Respeta `prefers-reduced-motion`: toda animación debe tener su versión instantánea.
- Debe verse bien desde 400 px de ancho, sin scroll horizontal.
- Cada elemento interactivo necesita un foco visible y una etiqueta accesible.

## Idiomas (i18n)

- Idiomas: `es` (predeterminado, en `/`) y `en` (en `/en/`).
- Los textos viven en `src/i18n/ui.ts`. TypeScript obliga a que cada idioma tenga **las mismas claves** que el español.
- Para añadir un texto: añade la clave en `es` y en `en` y úsala con `ui[lang].clave`. No dejes texto fijo en un solo idioma.
- Los enlaces entre idiomas se generan con `getRelativeLocaleUrl()` de `astro:i18n`; no escribas rutas a mano, porque la base cambia según el dominio.
- En la primera visita a `/`, si el navegador no está en español, se pasa a `/en/`. Cuando alguien elige idioma se guarda en `localStorage` como `noriumx-idioma` y se respeta en las siguientes visitas.
- El cambio de idioma usa transiciones de vista entre páginas (`@view-transition`) donde el navegador las soporta; donde no, es una navegación normal.

## Tema

- El tema claro se activa con `data-tema="claro"` en `<html>`; el oscuro es el predeterminado. Se guarda como `noriumx-tema`.
- El script en línea de `Base.astro` aplica tema e idioma antes del primer pintado, para que no parpadee. Debe quedarse en el `<head>` y con `is:inline`.
- El cambio de tema corta una copia congelada de la pantalla por el trazo del logo. Si cambias el marcado de `.stage`, comprueba que la animación sigue funcionando.
- Envuelve siempre el acceso a `localStorage` en `try/catch`.

## Pruebas

- Prueba en Chromium **y en WebKit** (el motor de Safari) con perfil de iPhone: tema, cambio de idioma, que se recuerde la elección y que la página se vea sin JavaScript.
- Sirve `dist/` bajo `/noriumx/` para probar igual que en GitHub Pages.

## Git

- **Autor de los commits:** `JavierGaMa <39348026+JavierGaMa@users.noreply.github.com>`.
  ```bash
  git config user.name "JavierGaMa"
  git config user.email "39348026+JavierGaMa@users.noreply.github.com"
  ```
- **No añadas líneas `Co-Authored-By` ni `Claude-Session`** a los mensajes de commit, ni firmas de herramientas en los commits o en los pull requests.
- **Rama principal: `main`.** Cada push a `main` despliega la web.
- Mensajes de commit en inglés, en modo imperativo, con un título de menos de 72 caracteres (`Add theme switch`, `Fix logo size on phones`). Si hace falta contexto, una línea en blanco y un párrafo corto.
- Un commit por cambio con sentido. No mezcles diseño, despliegue y dependencias en el mismo commit.
- No reescribas el historial ni hagas force-push a `main` sin que lo pida el dueño del repo.
- No subas `node_modules`, `dist`, `.astro` ni archivos con secretos.

## Despliegue

- Se publica en **GitHub Pages** con GitHub Actions al hacer push a `main` (también se puede lanzar a mano con *Run workflow*).
- El flujo pide a Pages la dirección pública del sitio (`configure-pages`) y se la pasa a Astro como `PAGES_URL`. Así las rutas, el canonical y Open Graph se ajustan solos cuando cambie el dominio. Sin esa variable (en local) se usa `https://noriumx.github.io/noriumx`.
- Pages está configurado con la fuente **GitHub Actions**, y el entorno `github-pages` permite desplegar desde cualquier rama.
- URL actual: https://noriumx.github.io/noriumx/
- Dominio previsto: `noriumx.com`, registrado en Squarespace Domains. Necesita registros DNS: cuatro `A` hacia `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`, y un `CNAME` de `www` hacia `noriumx.github.io`. Mientras el dominio no resuelva en DNS, GitHub no puede verificarlo.

## Pendiente

- Enlace real del botón **Contáctame** (hay un `TODO` en `src/components/Landing.astro`): WhatsApp, correo u otro.
- Verificar el dominio `noriumx.com` y activar **Enforce HTTPS** cuando resuelva.

## Seguridad y buenas prácticas

- Nunca guardes claves, tokens ni correos privados en el repositorio.
- Los enlaces externos llevan `rel="noopener noreferrer"`.
- No cargues recursos de terceros (fuentes, scripts, analíticas) sin justificarlo en el commit.
- Prefiere cambios pequeños y fáciles de revisar. Si algo no está claro, pregunta antes de decidir.
