# Canary portfolio v4

Sitio Next.js y perfil GitHub en el mismo repositorio. Datos compartidos en data/projects.json. Documentación y ejecución: SETUP.md. Estado de validación: CHECKLIST.md. Decisiones y riesgos: AUDIT.md.

El horizonte representa actividad real solo si la API devuelve un calendario válido. En ausencia de token o fallo, se marca claramente como ilustrativo. El catálogo excluye proyectos no publicados o no verificados. El grafo usa posiciones deterministas precalculadas y solo relaciones declaradas. La escena usa InstancedMesh y GLSL; los controles visuales tienen equivalente textual. Contacto vía GitHub, sin email público. La versión GitHub Pages usa exportación estática, datos de actividad generados por CI y no requiere servidor.

## Cinematic edition

components/cinematic contiene HeroScene, Parallax, ProjectCard y useCinematicScroll. Assets originales en public/cinema. Solo se muestran los tres repositorios verificados. No se han medido métricas Lighthouse de esta edición.
