import * as T from 'three';

// A small, locally painted light rig. Only reflective materials see this panorama.
export function createStudioReflection() {
  const panel = document.createElement('canvas');
  panel.width = 256;
  panel.height = 128;
  const ctx = panel.getContext('2d')!;
  const wall = ctx.createLinearGradient(0,0,0,128);
  wall.addColorStop(0,'#677776');
  wall.addColorStop(.42,'#233c41');
  wall.addColorStop(.53,'#657771');
  wall.addColorStop(.56,'#172728');
  wall.addColorStop(1,'#11191c');
  ctx.fillStyle = wall;
  ctx.fillRect(0,0,256,128);
  ctx.fillStyle = '#e9d4ad';
  ctx.fillRect(22,33,12,43);
  ctx.fillRect(36,33,4,43);
  ctx.fillStyle = '#dae5dd';
  ctx.fillRect(141,24,46,16);
  ctx.fillStyle = '#b4caca';
  ctx.fillRect(201,51,8,22);
  const texture = new T.CanvasTexture(panel);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
