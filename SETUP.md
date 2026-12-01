# Canary / portfolio — configuración

## Local (Windows, macOS, Linux)

Requisitos: Node.js 22 LTS, npm, Git. Python 3 para las estadísticas del perfil.

```bash
git clone https://github.com/cannaarryy/cannaarryy.git
cd cannaarryy
git switch portfolio-v4
npm install
npm run validate
npm run assets
npm run dev
```
Abre http://localhost:3000/es o /en. Sin token la ciudad es ilustrativa, marcada como tal. Para datos reales copia .env.example a .env.local y configura GITHUB_TOKEN (token de solo lectura y visibilidad pública) sin subirlo al repo. NEXT_PUBLIC_SITE_URL debe ser una URL válida cuando se publique. No hace falta token para instalar ni compilar.

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Perfil y assets

```bash
node scripts/build-header.mjs
node scripts/build-ecosystem.mjs
node scripts/build-stats.mjs
node scripts/build-contributions.mjs
```
El último comando exige GITHUB_TOKEN o CONTRIBUTIONS_TOKEN en el entorno. En el repositorio se conservan placeholders explícitos hasta tener contribuciones reales. No se inventan resultados. El perfil usa el JSON raíz, y las descripciones del README se actualizarán cuando se modifique el catálogo (revisar ambos idiomas). Para añadir proyecto, comprobar primero su repositorio público y documentación, editar data/projects.json, validar y regenerar SVG. Declarar relaciones solo si confirmadas.

## Vercel

Importar el repositorio en Vercel con raíz '.', preset Next.js y rama portfolio-v4 para preview. No hay despliegue creado todavía. Variables: GITHUB_TOKEN (opcional, solo servidor) y NEXT_PUBLIC_SITE_URL (URL pública real). Tras validar CI, cambiar rama de producción a main y añadir la URL verificada a ambos README y al Website del perfil. No se publica email. El formulario es opcional: configura CONTACT_WEBHOOK_URL como URL HTTPS privada para activarlo, o usa solo GitHub. El destino debe aceptar JSON con name, reply, message. Para Discord utiliza un webhook/proxy que traduzca este JSON al formato Discord. El límite en memoria es básico por instancia; añade rate limiting persistente antes de producción.

## GitHub Actions

El workflow de perfil usa contents: write únicamente en su job de commit. Settings → Actions → General → Workflow permissions, habilitar Read and write permissions si la organización lo exige. Secret opcional CONTRIBUTIONS_TOKEN, de lectura pública, para GraphQL. Los fallos de red conservan las imágenes anteriores. Las tareas semanales solo se ejecutan en la rama por defecto; no fusionar esta rama hasta revisar CI. El CI de la web usa permisos de lectura. Dependencias usan rangos semver; generar y revisar package-lock.json tras la primera instalación antes de cambiar npm install a npm ci.

## Decisiones

Next.js App Router para SEO y rutas; React Three Fiber/drei para WebGL y controles; Three para instancias y GLSL; Tailwind para estilos y utilidades; cmdk para navegación por teclado; Zod para datos; Vitest/Playwright para pruebas. Se evita GSAP en esta fase: no hay cámara global guiada por scroll, solo controles y transición de grafo, reduciendo peso. CSS estático es fallback accesible. El formulario opcional usa un webhook privado, sin correo del autor. No se incluye CV ni LinkedIn sin datos confirmados.
