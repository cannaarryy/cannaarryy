import {test,expect} from '@playwright/test';
import {join} from 'node:path';
const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
const screenshotDir=process.env.QA_OUTPUT_DIR;
const capture=async(page:import('@playwright/test').Page,name:string)=>{if(screenshotDir)await page.screenshot({path:join(screenshotDir,name+'.png')});};

test('ES default redirect and English language switch',async({page})=>{
  await page.goto(base+'/');
  await expect(page).toHaveURL(new RegExp('/es/$'));
  await expect(page.locator('html')).toHaveAttribute('lang','es');
  await expect(page.getByRole('heading',{level:1})).toContainText('Canary');
  await page.getByRole('link',{name:'Cambiar idioma'}).click();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.getByRole('heading',{level:1})).toContainText('Creative developer');
  await expect(page.getByRole('link',{name:'Switch language'})).toHaveAttribute('href',base+'/es/');
});

test('three verified projects, keyboard dialog, focus restoration and no email',async({page})=>{
  await page.goto(base+'/es/');
  await expect(page.locator('.work-card')).toHaveCount(3);
  const links=await page.locator('.project-info a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
  expect(links).toEqual(['https://github.com/cannaarryy/clientflow','https://github.com/cannaarryy/Notyx-logs','https://github.com/cannaarryy/notyx-fps-booster']);
  const button=page.getByRole('button',{name:'ClientFlow',exact:true});
  await button.focus();
  await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'ClientFlow'});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link',{name:'Ver código · GitHub'})).toHaveAttribute('href',links[0]!);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(button).toBeFocused();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  expect(await page.locator('body').innerText()).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  await expect(page.locator('.work-card h3')).toHaveText(['ClientFlow','Notyx Logs','Notyx FPS Booster']);
  const projectVisuals=await page.locator('.work-section').innerText();
  expect(projectVisuals).not.toMatch(/\b(?:12|08|24|Studio North|Forma|Digital Lab|ULTRA BOOST|RAPID BOOST)\b/);
});

test('specialty accordion works with keyboard',async({page})=>{
  await page.goto(base+'/es/');
  const area=page.getByRole('button',{name:'Sistemas FiveM',exact:true});
  await area.focus();await page.keyboard.press('Enter');
  await expect(area).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('#specialty-1')).toBeVisible();
  await expect(page.locator('#specialty-0')).not.toBeVisible();
});

test('command palette is usable entirely by keyboard',async({page})=>{
  await page.goto(base+'/es/');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog',{name:'Comandos'})).toBeVisible();
  await page.locator('[cmdk-input]').fill('Stack');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog',{name:'Comandos'})).not.toBeVisible();
  await expect(page.locator('#stack')).toBeInViewport();
});

test('portrait scene fits the viewport in normal motion',async({page},info)=>{
  test.skip(info.project.name==='reduced');
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const failed:string[]=[];page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
  await page.goto(base+'/es/');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-ready','true',{timeout:30000});
  await expect(page.locator('.studio-canvas canvas')).toBeVisible();
  await expect(page.locator('.studio-canvas')).toHaveCSS('opacity','1');
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  await expect(page.getByRole('heading',{level:1})).toBeInViewport();
  expect(errors).toEqual([]);expect(failed).toEqual([]);
  await capture(page,info.project.name+'-hero');
});

test('the first portrait breathes automatically before any input',async({page},info)=>{
  test.skip(info.project.name==='reduced');
  await page.goto(base+'/es/');
  const canvas=page.locator('.studio-canvas canvas');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-ready','true',{timeout:30000});
  const chest=await canvas.getAttribute('data-chest-scale');
  expect(chest).not.toBeNull();
  await expect(canvas).not.toHaveAttribute('data-chest-scale',chest!);
  await expect(canvas).toHaveAttribute('data-progress','0.000');
});

test('cursor, camera, pose and horizontal scroll respond to actual input',async({page},info)=>{
  test.skip(info.project.name!=='desktop');
  test.setTimeout(90000);
  await page.goto(base+'/es/');
  const canvas=page.locator('.studio-canvas canvas');
  await expect(page.locator('main')).toHaveAttribute('data-reduced','false');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-ready','true',{timeout:30000});
  await page.mouse.move(80,400);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-head-yaw')),{timeout:15000}).toBeLessThan(-.10);
  await page.mouse.move(1350,400);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-head-yaw')),{timeout:15000}).toBeGreaterThan(.10);
  const openingZ=Number(await canvas.getAttribute('data-camera-z'));
  await page.locator('#specialties').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await expect.poll(async()=>Number(await canvas.getAttribute('data-camera-z'))).toBeGreaterThan(openingZ+2);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-desk-y'))).toBeGreaterThan(-.2);
  await page.mouse.move(80,400);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-head-yaw')),{timeout:15000}).toBeLessThan(-.14);
  await page.mouse.move(1350,400);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-head-yaw')),{timeout:15000}).toBeGreaterThan(-.08);
  await capture(page,'desktop-workstation');
  await page.locator('#projects').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await expect(page.locator('#projects')).toHaveClass(/is-pinned/);
  const before=await page.locator('.work-track').evaluate(el=>getComputedStyle(el).transform);
  await page.mouse.move(12,24);
  await page.mouse.wheel(0,600);
  await expect.poll(()=>page.locator('.work-track').evaluate(el=>getComputedStyle(el).transform)).not.toBe(before);
  await capture(page,'desktop-gallery-scroll');
  await page.getByRole('button',{name:'Siguiente proyecto'}).click();
  await expect.poll(()=>page.locator('.work-count').innerText()).toContain('03');
  await expect(page.getByRole('heading',{name:'Notyx FPS Booster'})).toBeInViewport();
  await capture(page,'desktop-gallery-final');
});

test('reduced motion keeps full avatar animation and shows all projects',async({page},info)=>{
  test.skip(info.project.name!=='reduced');
  await page.goto(base+'/es/');
  await expect(page.locator('main')).toHaveAttribute('data-reduced','true');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-ready','true',{timeout:30000});
  const canvas=page.locator('.studio-canvas canvas');
  await expect(canvas).toBeVisible();
  const chest=await canvas.getAttribute('data-chest-scale');
  await expect(canvas).not.toHaveAttribute('data-chest-scale',chest!);
  await page.mouse.move(80,400);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-head-yaw'))).toBeLessThan(-.1);
  await page.mouse.move(1350,400);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-head-yaw'))).toBeGreaterThan(.1);
  const openingZ=Number(await canvas.getAttribute('data-camera-z'));
  await page.locator('#specialties').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await expect.poll(async()=>Number(await canvas.getAttribute('data-progress'))).toBeGreaterThan(.2);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-camera-z'))).toBeGreaterThan(openingZ+2);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-desk-y'))).toBeGreaterThan(-.2);
  await expect(page.locator('#projects')).not.toHaveClass(/is-pinned/);
  await page.locator('#projects').evaluate(el=>el.scrollIntoView());
  for(const name of ['ClientFlow','Notyx Logs','Notyx FPS Booster'])
    await expect(page.getByRole('heading',{name,exact:true})).toBeInViewport();
  await capture(page,'reduced-gallery');
});

test('portrait rendering pauses in hidden tabs and resumes when visible',async({page},info)=>{
  test.skip(info.project.name!=='desktop');
  await page.goto(base+'/es/');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-ready','true',{timeout:30000});
  const canvas=page.locator('.studio-canvas canvas');
  await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForTimeout(200);
  const hiddenYaw=await canvas.getAttribute('data-head-yaw');
  await page.waitForTimeout(250);
  await expect(canvas).toHaveAttribute('data-head-yaw',hiddenYaw!);
  await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'});document.dispatchEvent(new Event('visibilitychange'));});
  await page.mouse.move(80,400);
  await expect.poll(()=>canvas.getAttribute('data-head-yaw'),{timeout:5000}).not.toBe(hiddenYaw);
});

test('WebGL failure preserves human poster, navigation and project access',async({page},info)=>{
  test.skip(info.project.name!=='desktop');
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,...args:unknown[]){
      if(String(args[0]).includes('webgl'))return null;
      return Reflect.apply(original,this,args);
    } as typeof original;
  });
  await page.goto(base+'/es/');
  await expect(page.locator('main')).toHaveAttribute('data-reduced','false');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-fallback','webgl',{timeout:30000});
  await expect(page.locator('.studio-poster')).toBeVisible();
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await page.getByRole('link',{name:'Explorar proyectos'}).click();
  await expect(page.getByRole('heading',{name:'ClientFlow',exact:true})).toBeInViewport();
  await page.getByRole('button',{name:'ClientFlow',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'ClientFlow'})).toBeVisible();
});

test('mobile native gallery and small screens do not overflow',async({page},info)=>{
  test.skip(info.project.name!=='mobile');
  test.setTimeout(90000);
  await page.goto(base+'/es/');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-ready','true',{timeout:30000});
  for(const width of [320,390,768]){
    await page.setViewportSize({width,height:844});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
  await page.setViewportSize({width:390,height:844});
  const canvas=page.locator('.studio-canvas canvas');
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-ready','true',{timeout:30000});
  const openingZ=Number(await canvas.getAttribute('data-camera-z'));
  const openingTurn=Number(await canvas.getAttribute('data-turn'));
  await page.locator('#specialties').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await expect.poll(async()=>Number(await canvas.getAttribute('data-progress'))).toBeGreaterThan(.2);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-camera-z'))).toBeGreaterThan(openingZ+1.5);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-desk-y'))).toBeGreaterThan(-.2);
  await expect.poll(async()=>Number(await canvas.getAttribute('data-turn'))).toBeLessThan(openingTurn-.25);
  await capture(page,'mobile-workstation');
  await page.locator('#projects').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await expect(page.locator('#projects')).not.toHaveClass(/is-pinned/);
  await page.getByRole('button',{name:'Siguiente proyecto'}).click();
  await expect(page.getByRole('heading',{name:'Notyx Logs',exact:true})).toBeInViewport();
  await capture(page,'mobile-gallery');
});
