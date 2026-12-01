# Auditoría / Canary portfolio v4

- Base: main, commit 7b2557f. README ES/EN separados, banner y tarjeta ClientFlow locales; se mantienen. El generador stats/generate.py usa REST y datos públicos. No existían SETUP.md, CHECKLIST.md ni los servicios Vercel descritos en el encargo.
- ClientFlow, Notyx Logs y Notyx FPS Booster: repos públicos y documentación comprobada. El resto del catálogo se incluye por petición expresa, con TODO_VERIFY, sin URLs privadas ni relaciones inventadas. No se publica email por preferencia anterior.
- Monorepo: data/projects.json, lib/, app/, components/, scripts/, assets/, generated/, tests/, .github/workflows/. Un único JSON evita duplicación y permisos cruzados. Vercel debe usar la raíz.
- Riesgos: token GitHub sin alcance suficiente, rate limit, caché de GitHub, WebGL indisponible, movimiento reducido, dependencia npm y despliegue no configurado. No mostrar datos ficticios como reales. Conservar última imagen válida.
- GitHub README no ejecuta WebGL ni JS: imágenes locales y enlaces. Sin dominio verificado, no se muestra CTA externo falso. El formulario por email queda fuera hasta que se decida un canal de contacto; GitHub sigue disponible.
- Se trabaja en rama portfolio-v4 hasta que build y pruebas sean comprobados. No se afirma un despliegue ni métricas Lighthouse no medidas.
