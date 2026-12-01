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
