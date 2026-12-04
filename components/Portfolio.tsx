'use client';
import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {Command} from 'cmdk';
import type {Locale, Project} from '@/lib/project-schema';
import {dictionaries} from '@/lib/i18n';
import AvatarStory from './avatar/AvatarStory';
import WorkGallery from './studio/WorkGallery';

const query='(prefers-reduced-motion: reduce)';
function subscribeMotion(listener:()=>void) {
  const media=window.matchMedia(query);
  media.addEventListener('change',listener);
  return ()=>media.removeEventListener('change',listener);
}
const readMotion=()=>window.matchMedia(query).matches;
const staticFirstPaint=()=>true;

const stack = [
  ['Interface', 'React / TypeScript / HTML / CSS'],
  ['Server', 'Node.js / Express / PHP / REST'],
  ['Data', 'SQL / MySQL / SQLite / Prisma'],
  ['FiveM', 'Lua / Qbox / QBCore / ESX / ox_lib'],
  ['Workflow', 'Git / GitHub / Vite / n8n'],
];
export default function Portfolio({locale, projects}: {locale: Locale; projects: Project[]}) {
  const es = locale === 'es', d = dictionaries[locale];
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '', other = es ? 'en' : 'es';
  const reduced=useSyncExternalStore(subscribeMotion,readMotion,staticFirstPaint);
  const [palette, setPalette] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const nav = [{id:'about', text:es?'Perfil':'About'}, {id:'projects', text:es?'Proyectos':'Work'}, {id:'contact', text:es?'Hablemos':'Connect'}];
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {e.preventDefault(); setPalette(v => !v);}
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (selected && !el.open) {returnFocus.current = document.activeElement as HTMLElement; el.showModal();}
    else if (!selected && el.open) {el.close(); returnFocus.current?.focus({preventScroll:true});}
  }, [selected]);
  function navigate(id: string) {
    setPalette(false);
    document.getElementById(id)?.scrollIntoView({behavior:reduced?'instant':'smooth'});
  }
  return <>
    <a className="skip" href="#projects">{es?'Saltar a los proyectos':'Skip to projects'}</a>
    <header className="nav">
      <a className="brand" href={base+'/'+locale+'/'} aria-label={es?'Canary · Inicio':'Canary · Home'}><span className="brand-mark" aria-hidden="true"/> canary<span className="brand-dot">.</span></a>
      <nav aria-label={es?'Navegación principal':'Main navigation'}>{nav.map(n=><a href={'#'+n.id} key={n.id}>{n.text}</a>)}</nav>
      <div className="nav-actions">
        <a href={base+'/'+other+'/'} lang={other} aria-label={d.lang}>{locale.toUpperCase()}<span className="muted"> / {other.toUpperCase()}</span></a>
        <button className="command-toggle" onClick={()=>setPalette(true)} aria-label={d.commands}>⌘ K</button>
      </div>
    </header>
    <main id="main" data-reduced={reduced}>
      <AvatarStory key={String(reduced)} locale={locale} reduced={reduced}/>
      <WorkGallery reduced={reduced} projects={projects} locale={locale} onOpen={setSelected}/>
      <section id="stack" className="stack-section shell">
        <div className="section-kicker">{es?'LA CAJA DE HERRAMIENTAS':'THE TOOLBOX'}</div>
        <div className="stack-layout"><h2>{es?<>Conectar.<br/>Construir.<br/><em>Aprender.</em></>:<>Connect.<br/>Build.<br/><em>Learn.</em></>}</h2><div className="stack-list">{stack.map(([a,b])=><div key={a}><span>{a}</span><p>{b}</p></div>)}<p className="stack-note">{es?'Cada proyecto es una oportunidad para entender una pieza más del sistema.':'Every project is a chance to understand another part of the system.'}</p></div></div>
      </section>
      <section id="contact" className="contact-section shell">
        <div className="section-kicker">{es?'EL SIGUIENTE PASO':'THE NEXT STEP'}<span>{es?'PRÁCTICAS / COLABORACIONES':'INTERNSHIPS / COLLABORATION'}</span></div>
        <p>{es?'¿Una idea que merece existir?':'An idea worth bringing to life?'}</p>
        <h2>{es?<>Hagamos<br/><em>que pase.</em></>:<>Let’s make<br/><em>it happen.</em></>}</h2>
        <a className="contact-link" href="https://github.com/cannaarryy">{es?'Encuéntrame en GitHub':'Find me on GitHub'}<span aria-hidden="true">✳</span></a>
        <footer><span>CANARY © 2026</span><a className="credit" href={base+'/licenses/snow-CC-BY.txt'}>{es?'Personaje y créditos':'Character credits'}</a><a href="#home">{d.back}</a></footer>
      </section>
    </main>
    <dialog ref={panel} className="project-dialog" aria-label={selected?.name} onCancel={()=>setSelected(null)} onClose={()=>{setSelected(null);returnFocus.current?.focus({preventScroll:true});}}>
      {selected&&<><button className="dialog-close" onClick={()=>setSelected(null)}>{d.close} <span aria-hidden="true">×</span></button><p className="eyebrow">{d.categories[selected.category]} / {es?'REPOSITORIO PÚBLICO':'PUBLIC REPOSITORY'}</p><h2>{selected.name}</h2><p>{selected.summary[locale]}</p><div className="tags">{selected.stack.map(s=><span key={s}>{s}</span>)}</div>{selected.highlights[locale].map(h=><p key={h}>{h}</p>)}<a className="solid-button" href={selected.repo!}>{d.code} · GitHub</a></>}
    </dialog>
    <Command.Dialog open={palette} onOpenChange={setPalette} label={d.commands}><Command.Input placeholder={d.search}/><Command.List><Command.Empty>{d.none}</Command.Empty>{[...nav,{id:'stack',text:d.stack}].map(n=><Command.Item key={n.id} onSelect={()=>navigate(n.id)}>{n.text}</Command.Item>)}<Command.Item onSelect={()=>{location.href=base+'/'+other+'/'}}>{d.lang}</Command.Item>{projects.map(p=><Command.Item key={p.id} onSelect={()=>{setPalette(false);setSelected(p);}}>{p.name}</Command.Item>)}</Command.List></Command.Dialog>
  </>;
}
