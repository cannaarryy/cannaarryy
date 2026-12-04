# Recursos del estudio de Canary

| Recurso servido | Procedencia y modificaciones |
| --- | --- |
| `public/avatar/snow-web.glb` | Adaptación para tiempo real de Snow v3 de Blender Foundation; conserva su base, rostro, rig y texturas. Incluye geometría, materiales y vestuario originales del portfolio. [Obra original](https://studio.blender.org/characters/snow/v3/) · [Atribución CC BY 4.0](../public/licenses/snow-CC-BY.txt) |
| Capucha, lentes, brazales y placas | Geometría propia en `components/avatar/createHood.ts` y `AvatarScene.tsx`. La reflexión se genera en `createStudioReflection.ts`. |
| `public/avatar/snow-poster.webp` | Retrato del encuadre inicial de la misma escena 3D y con la misma atribución. |
| Mesa y equipo | Geometría local en `createWorkstation.ts`; `createScreen.ts` genera el editor ilustrativo que cambia al seleccionar una especialidad. |
| Tarjetas de proyectos y dirección gráfica | Ilustraciones propias en `components/studio/ProjectVisual.tsx`; el halo y los fondos se dibujan en CSS. |
| Tipografías y Draco | Manrope e Instrument Serif se sirven desde Fontsource. Draco se distribuye con Three.js. Sus licencias están en `public/licenses/`. |

## Referencias

La web y el repositorio de Moncy Yohannan se consultaron como referencias de composición y recorrido. Su implementación y su avatar pertenecen al autor. [Web](https://www.moncy.dev/) · [Repositorio y condiciones](https://github.com/MoncyDev/Portfolio-Website) · [Vídeo compartido](https://www.youtube.com/watch?v=QtfpAclIqqk)

El portfolio no incluye el modelo ni los recursos de Sketchfab compartidos como referencia. La figura representa a Batman (DC) sobre la base de Snow v3. La máscara, las aletas de los brazales y las placas negras son geometría del portfolio. La capa se ensancha en los hombros y termina en un borde festoneado. La atribución CC BY 4.0 cubre la base Snow y su adaptación; no concede derechos sobre personajes de terceros.

## Presentación

El retrato 3D respira desde la carga y sigue el ratón en escritorio. El desplazamiento gira el cuerpo, cambia la pose y acerca la cámara al monitor. Con movimiento reducido, el navegador presenta el retrato estático y los tres proyectos en una cuadrícula. Se pausa fuera de pantalla y en pestañas ocultas. La densidad de renderizado se limita en móvil para reducir el coste.

El retrato WebP cubre la carga inicial y el fallo de WebGL. En escritorio con espacio suficiente, la galería se vincula al desplazamiento vertical nativo; en pantallas compactas ofrece desplazamiento horizontal y botones.

El catálogo público contiene ClientFlow, Notyx Logs y Notyx FPS Booster. Los enlaces a sus repositorios son la fuente del contenido.
