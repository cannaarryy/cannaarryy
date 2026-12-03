import * as T from 'three';

const files = [
  {name: 'interface.tsx', lines: ['function Studio() {', '  return (', '    <main>', '      <Projects />', '    </main>', '  );', '}']},
  {name: 'client.lua', lines: ['local studio = {}', '', 'function studio.ready()', '  return true', 'end', '', 'return studio']},
  {name: 'workflow.ts', lines: ['async function run(input) {', '  const tasks = prepare(input);', '', '  for (const task of tasks) {', '    await task();', '  }', '}']},
];

export function createScreen() {
  const panel = document.createElement('canvas');
  panel.width = 512;
  panel.height = 288;
  const ctx = panel.getContext('2d')!;
  const texture = new T.CanvasTexture(panel);
  texture.colorSpace = T.SRGBColorSpace;
  function select(index: number) {
    const file = files[index];
    ctx.fillStyle = '#172d30';
    ctx.fillRect(0,0,512,288);
    ctx.fillStyle = '#294044';
    ctx.fillRect(0,0,512,40);
    ctx.fillStyle = '#d4af7e';
    ctx.fillRect(15,13,4,15);
    ctx.font = '17px monospace';
    ctx.fillText(file.name,32,27);
    file.lines.forEach((line,i)=>{
      const y = 73+i*28;
      ctx.fillStyle = '#82908b';
      ctx.fillText(String(i+1),18,y);
      ctx.fillStyle = i%3===0 ? '#e5c494' : '#c1e0cf';
      ctx.fillText(line,53,y);
    });
    texture.needsUpdate = true;
  }
  select(0);
  return {texture,select};
}
