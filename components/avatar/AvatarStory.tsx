'use client';
import {useEffect,useRef,useState} from 'react';
import dynamic from 'next/dynamic';
import type {Locale} from '@/lib/project-schema';
const AvatarScene = dynamic(()=>import('./AvatarScene'),{ssr:false});
const copy = {
  es:{hello:'DESARROLLO WEB & SOFTWARE',title:'De la curiosidad,',italic:'al código.',intro:'Construyo interfaces, herramientas y sistemas que conectan ideas con personas.',explore:'Explorar proyectos',scroll:'DESPLÁZATE PARA EXPLORAR',about:'La lógica importa.',aboutEm:'La experiencia, también.',aboutText:'Estudio segundo de Desarrollo de Aplicaciones Web. Me interesa lo que ocurre entre una buena idea y una herramienta que alguien disfruta usando.',aboutEnd:'Del ecosistema FiveM al desarrollo full-stack: aprendo construyendo, pruebo y vuelvo a iterar.',areas:['Aplicaciones web','Sistemas FiveM','Automatización'],details:['Interfaces claras, datos conectados y lógica de negocio. Del navegador al servidor con React, TypeScript, Node.js y SQL.','Recursos para comunidades: registro de eventos, herramientas y ajustes. Lua y el ecosistema Qbox, QBCore, ESX y ox_lib.','APIs, integraciones y flujos con n8n para conectar servicios y reducir tareas repetitivas.'],special:'Distintas piezas.',specialEm:'Un mismo sistema.',status:'Abierto a prácticas y colaboraciones',portrait:'Canary con capucha de orejas puntiagudas, lentes claras y capa en un estudio 3D',fallback:'Vista estática del estudio',mode:'Explora cada especialidad'},
  en:{hello:'WEB & SOFTWARE DEVELOPMENT',title:'From curiosity,',italic:'to code.',intro:'I build interfaces, tools and systems that connect ideas with people.',explore:'Explore projects',scroll:'SCROLL TO EXPLORE',about:'Logic matters.',aboutEm:'So does the experience.',aboutText:'I’m a second-year Web Application Development student. I’m interested in the space between a good idea and a tool someone enjoys using.',aboutEnd:'From the FiveM ecosystem to full-stack development: I learn by building, testing and iterating.',areas:['Web applications','FiveM systems','Automation'],details:['Clear interfaces, connected data and business logic. Browser to server with React, TypeScript, Node.js and SQL.','Resources for communities: event logging, tools and presets. Lua and the Qbox, QBCore, ESX and ox_lib ecosystem.','APIs, integrations and n8n workflows to connect services and reduce repetitive tasks.'],special:'Different pieces.',specialEm:'One connected system.',status:'Open to internships and collaboration',portrait:'Canary wearing a pointed cowl, pale lenses and cape in a 3D studio',fallback:'Static studio view',mode:'Explore each specialty'}
};
export default function AvatarStory({locale,reduced,motionPreferenceReady}:{locale:Locale;reduced:boolean;motionPreferenceReady:boolean}) {
  const c=copy[locale], base=process.env.NEXT_PUBLIC_BASE_PATH||'';
  const story=useRef<HTMLElement>(null), motion=useRef({progress:0,x:0,y:0});
  const storyInView=useRef(true);
  const [mode,setMode]=useState(0), [ready,setReady]=useState(false), [failed,setFailed]=useState(false), [active,setActive]=useState(true);
  useEffect(()=>{
    const el=story.current;
    if(!el)return;
    const syncActive=()=>setActive(storyInView.current&&document.visibilityState==='visible');
    const observer=new IntersectionObserver(([entry])=>{storyInView.current=entry.isIntersecting;syncActive();},{rootMargin:'100px'});
    observer.observe(el);
    document.addEventListener('visibilitychange',syncActive);
    syncActive();
    const revealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>entry.target.classList.toggle('is-in-view',entry.isIntersecting));
    },{rootMargin:'0px 0px -14% 0px',threshold:.12});
    const chapters=el.querySelectorAll('.about-chapter .chapter-copy, .specialties-chapter .chapter-copy');
    if(!reduced&&typeof IntersectionObserver!=='undefined'){
      el.dataset.motion='true';
      chapters.forEach(chapter=>revealObserver.observe(chapter));
    }
    let raf=0;
    const update=()=>{
      raf=0;
      const rect=el.getBoundingClientRect();
      motion.current.progress=reduced?0:Math.max(0,Math.min(1,-rect.top/Math.max(1,el.offsetHeight-innerHeight)));
      el.style.setProperty('--story-progress',String(motion.current.progress));
    };
    const schedule=()=>{if(!raf)raf=requestAnimationFrame(update);};
    const pointer=(e:PointerEvent)=>{
      if(reduced||e.pointerType!=='mouse')return;
      motion.current.x=e.clientX/innerWidth*2-1;
      motion.current.y=e.clientY/innerHeight*2-1;
    };
    const leave=()=>{motion.current.x=0;motion.current.y=0;};
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    window.addEventListener('pointermove',pointer,{passive:true});
    document.addEventListener('pointerleave',leave);
    return()=>{observer.disconnect();revealObserver.disconnect();document.removeEventListener('visibilitychange',syncActive);chapters.forEach(chapter=>chapter.classList.remove('is-in-view'));delete el.dataset.motion;cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('pointermove',pointer);document.removeEventListener('pointerleave',leave);};
  },[reduced]);
  return <section ref={story} className="avatar-story" id="home" aria-label={locale==='es'?'Presentación interactiva':'Interactive introduction'}>
    <div className="studio-stage" role="img" aria-label={c.portrait} data-ready={motionPreferenceReady&&!reduced&&ready&&!failed}>
      <div className="studio-halo"/>
      <div className="studio-poster" style={{backgroundImage:'url('+base+'/avatar/snow-poster.webp)'}}/>
      {!failed&&motionPreferenceReady&&!reduced&&<AvatarScene motion={motion} mode={mode} reduced={reduced} active={active} onReady={()=>setReady(true)} onFail={()=>setFailed(true)}/>}
      <div className="studio-shade"/>
    </div>
    <div className="studio-chapters">
      <div className="hero-chapter shell">
        <div className="hero-copy"><p className="hero-greeting">{locale==='es'?'Hola, soy':'Hi, I’m'}</p><h1>Canary<span className="sr-only"> · {locale==='es'?'Desarrollador creativo':'Creative developer'}</span></h1><p className="hero-intro">{c.intro}</p><a className="text-link" href="#projects">{c.explore}</a></div>
        <div className="hero-role"><p>{locale==='es'?'Desarrollo creativo':'Creative development'}</p><strong>WEB<span>& SOFTWARE</span></strong><p className="role-detail">{locale==='es'?'Interfaces. Lógica. Experiencias.':'Interfaces. Logic. Experiences.'}</p></div>
        <div className="hero-caption"><span className="availability">{c.status}</span><span className="hero-scroll">{c.scroll}<i/></span><span>CANARY / DIGITAL STUDIO</span></div>
      </div>
      <section id="about" className="about-chapter shell"><div className="chapter-copy"><p className="eyebrow">{locale==='es'?'MENTALIDAD DE CONSTRUCTOR':'A BUILDER’S MINDSET'}</p><h2>{c.about}<br/><em>{c.aboutEm}</em></h2><p>{c.aboutText}</p><p className="muted">{c.aboutEnd}</p><a className="text-link" href="#stack">{locale==='es'?'Dentro de mi stack':'Inside my stack'}</a></div></section>
      <section id="specialties" className="specialties-chapter shell"><div className="chapter-copy"><p className="eyebrow">{locale==='es'?'LO QUE CONSTRUYO':'WHAT I BUILD'}</p><h2>{c.special}<br/><em>{c.specialEm}</em></h2><div className="specialties" role="group" aria-label={c.mode}>{c.areas.map((a,i)=><div className="specialty" key={a}><button onClick={()=>setMode(i)} aria-expanded={mode===i} aria-controls={'specialty-'+i}><span className="specialty-symbol" aria-hidden="true">{['⌘','⌁','✳'][i]}</span>{a}<span aria-hidden="true">{mode===i?'−':'+'}</span></button><p id={'specialty-'+i} hidden={mode!==i}>{c.details[i]}</p></div>)}</div></div></section>
    </div>
  </section>;
}
