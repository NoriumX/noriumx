# AGENTS.md

Guía para agentes y colaboradores de **NoriumX**. Léela antes de tocar el proyecto.

## Qué es

Landing de una sola pantalla de NoriumX: logo, nombre y un botón de contacto. Solo blanco y negro, sin texto de relleno. Tiene selector de idioma (ES/EN) y de tema (oscuro/claro).

## Stack

- HTML y CSS a mano, JavaScript sin framework (una sola página).
- [Vite 8](https://vite.dev/) solo para compilar. El proyecto es ESM (`"type": "module"`), así que `vite.config.js` usa `export default`.
- `base: './'` en Vite: las rutas son relativas para que la web funcione desde cualquier carpeta o dominio. No las cambies a rutas absolutas.
- Node 22 (ver `.nvmrc`; Vite 8 pide Node 20.19 o superior) también en CI (`.github/workflows/deploy.yml`).

## Estructura

```
index.html        Marcado y scripts (i18n y cambio de tema)
style.css         Estilos y tokens de color
public/           Logos y favicon (se copian tal cual al compilar)
vite.config.js    Configuración de Vite
.nvmrc            Versión de Node
.github/workflows/deploy.yml   Despliegue a GitHub Pages
.github/dependabot.yml         Avisos mensuales de dependencias y acciones
```

## Comandos

```bash
npm ci            # instalar dependencias
npm run dev       # servidor local
npm run build     # compilar a dist/
npm run serve     # ver dist/ en local
```

Antes de subir cambios, ejecuta `npm run build` y confirma que compila. Si `npm audit` reporta vulnerabilidades, actualiza la dependencia en vez de ignorarlas.

## Diseño

- **Solo blanco y negro.** Nada de colores de acento. Los grises salen de `--muted`, `--faint` y `--rule`.
- **Todo color va en variables CSS** (`--bg`, `--fg`, …) definidas en `:root` y en `:root[data-tema="claro"]`. No pongas colores sueltos en los componentes.
- **El trazo del logo manda.** La diagonal de la animación y del cambio de tema usa el ángulo del trazo del logo (`-44.2deg`, centro `49.7% / 50.5%`). Si cambia el logo, vuelve a medirlo.
- **Dos logos:** `logo-blanco.png` (tema oscuro) y `logo-negro.png` (tema claro). Se alternan con CSS.
- **Sin texto de relleno.** Si dudas entre añadir una frase o no, no la añadas.
- Respeta `prefers-reduced-motion`: toda animación debe tener su versión instantánea.
- Debe verse bien desde 400 px de ancho, sin scroll horizontal.
- Cada elemento interactivo necesita un foco visible y una etiqueta accesible.

## Idiomas (i18n)

- Idiomas: `es` y `en`. El primero que se usa es el del navegador; después, el guardado.
- Los textos viven en el objeto `TEXT` del script de `index.html`. Cada idioma debe tener **las mismas claves**.
- En el HTML, el texto traducible lleva `data-i18n="clave"` y las etiquetas de accesibilidad `data-i18n-label="clave"`.
- Para añadir un texto: añade la clave en `es` y en `en`, y usa el atributo. No dejes texto fijo en un solo idioma.
- Se guarda en `localStorage` con la clave `noriumx-idioma`. Envuelve siempre el acceso a `localStorage` en `try/catch`.

## Tema

- El tema claro se activa con `data-tema="claro"` en `<html>`; el oscuro es el predeterminado. Se guarda como `noriumx-tema`.
- Un script en línea al inicio de `<body>` aplica tema e idioma antes del primer pintado, para que no parpadee. No lo muevas al final.
- El cambio de tema corta una copia congelada de la pantalla por el trazo del logo. Si cambias el marcado de `.stage`, comprueba que la animación sigue funcionando.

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
- No subas `node_modules`, `dist` ni archivos con secretos.

## Despliegue

- Se publica en **GitHub Pages** con GitHub Actions al hacer push a `main` (también se puede lanzar a mano con *Run workflow*).
- El flujo compila con `npm ci` y `npm run build` y publica `dist/`.
- Pages está configurado con la fuente **GitHub Actions**, y el entorno `github-pages` permite desplegar desde cualquier rama.
- URL actual: https://noriumx.github.io/noriumx/
- Dominio previsto: `noriumx.com`. Necesita registros DNS en su zona: cuatro `A` hacia `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`, y un `CNAME` de `www` hacia `noriumx.github.io`. Mientras el dominio no resuelva en DNS, GitHub no puede verificarlo.

## Pendiente

- Enlace real del botón **Contáctame** (hay un `TODO` en `index.html`): WhatsApp, correo u otro.
- Verificar el dominio `noriumx.com` y activar **Enforce HTTPS** cuando resuelva.

## Seguridad y buenas prácticas

- Nunca guardes claves, tokens ni correos privados en el repositorio.
- Los enlaces externos llevan `rel="noopener noreferrer"`.
- Las fuentes se cargan de Google Fonts; si algún día se vuelve a cargar algo externo, justifícalo en el commit.
- Prefiere cambios pequeños y fáciles de revisar. Si algo no está claro, pregunta antes de decidir.
