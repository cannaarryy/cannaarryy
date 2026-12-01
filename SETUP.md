# Canary / portfolio — GitHub Pages

Node.js 22, npm y Git. Python 3 para estadísticas REST.

```bash
git clone https://github.com/cannaarryy/cannaarryy.git
cd cannaarryy
npm install
npm run dev
```
Abre http://localhost:3000/es/. Para probar exportación estática: npm run build && npm run start. Para validar: npm run validate, npm run lint, npm run typecheck, npm test, npx playwright install chromium, npm run test:e2e.

## Publicación
En Settings → Pages → Build and deployment → Source, selecciona GitHub Actions. El workflow Deploy portfolio to Pages publica la exportación estática de Next.js en https://cannaarryy.github.io/cannaarryy/ y se ejecuta en cada push a main o después de actualizar estadísticas. También se puede ejecutar manualmente desde Actions. No se necesita Vercel.

## Datos de actividad
El workflow Generate portfolio assets consulta el calendario público de GitHub sin token personal; si no está disponible, intenta GraphQL con el token de lectura del workflow. Guarda los datos reales en data/contributions.json y SVG en generated/. No fabrica cifras y conserva la última versión válida. El README muestra un enlace al calendario hasta que se generan los SVG. Los datos se actualizan semanalmente o mediante workflow_dispatch. Para ejecución local: node scripts/build-contributions.mjs; node scripts/build-assets.mjs; node scripts/build-stats.mjs.

## Límites de GitHub Pages
No ejecuta Node.js en el servidor. La web consume el JSON compilado, no expone secretos, y ofrece contacto a través de GitHub. El formulario con webhook requeriría hosting con backend independiente. Solo se muestran proyectos públicos verificados. Las versiones española e inglesa y las escenas WebGL funcionan en el navegador.

## Edición cinemática

La escena protagonista es un nudo toroidal metálico (geometría procedural Three.js) con aros orbitales. El movimiento al cursor y scroll es acotado. Parallax por tres capas SVG originales en public/cinema. GSAP ScrollTrigger solo se activa en escritorio con movimiento permitido; no se sustituye el scroll nativo. Las ilustraciones de las tarjetas son conceptuales, no capturas. Reemplázalas por capturas reales si las publicas. En pantallas pequeñas se reduce geometría y DPR y las escenas de datos usan alternativas estáticas. En movimiento reducido el hero utiliza SVG. No se publica email ni enlaces sociales sin confirmar.

Para Vercel (alternativa, no necesaria): importar el repositorio, framework Next.js, sin NEXT_PUBLIC_BASE_PATH, configurar NEXT_PUBLIC_SITE_URL con el dominio real. Build npm run build, output out. La publicación activa continúa en GitHub Pages.

## Galería interactiva

ProjectJourney presenta capítulos sincronizados con el scroll, selección directa y tres estados de representación por proyecto. Las ilustraciones son conceptuales y no simulan métricas ni una demo real. En movimiento reducido el recorrido es lineal y los controles siguen operativos. Las referencias TikTok no estuvieron disponibles para inspección; el diseño es una interpretación propia del objetivo de interacción.

## Canary Island

Inspiración de interacción: tutorial de JavaScript Mastery (https://www.youtube.com/watch?v=FkowOdMjvYo) y su repositorio público, consultados como documentación; no se reutilizaron sus modelos ni código. La isla volcánica es una escena procedural propia con seis estaciones, navegación por arrastre, flechas, clic y enlaces. El SVG original sustituye WebGL si no está disponible o se solicita movimiento reducido. La primera referencia de YouTube no pudo verificarse. No se midió Lighthouse.

## Creative systems / avatar edition

Referencia de interacción estudiada: Moncy Yohannan — https://github.com/MoncyDev/Portfolio-Website y https://www.moncy.dev/. Su PPL v1.0 solo permite aprendizaje e inspiración, no la réplica ni uso de assets originales. Esta edición usa un avatar robótico procedural propio, geometría y SVG originales, composición grafito/ámbar, scroll nativo con ScrollTrigger para pose y estación de trabajo, paneles de especialidades y galería horizontal manual con scroll snap. No se ha copiado código, avatar, diseño completo ni plugins de prueba. En movimiento reducido o móvil se mantiene una presentación lineal. Se conservan exclusivamente proyectos públicos verificados. La isla y la galería anterior quedan como código histórico, no como interfaz activa. La web de referencia no proporcionó un render visual inspeccionable; las decisiones se basan en su código público. Lighthouse aún no medido.
