'use client';
import {useEffect,useRef,useState} from 'react';
import type {Locale,Project} from '@/lib/project-schema';
import ProjectVisual from './ProjectVisual';

export default function WorkGallery({projects,locale,reduced,onOpen}:{reduced:boolean;projects:Project[];locale:Locale;onOpen:(project:Project)=>void}){
  const section=useRef<HTMLElement>(null),track=useRef<HTMLDivElement>(null);
  const progress=useRef<HTMLDivElement>(null),current=useRef(0);
  const [index,setIndex]=useState(0);
  const [pinned,setPinned]=useState(false);
  const es=locale==='es';
  useEffect(()=>{
    const el=section.current,rail=track.current;if(!el||!rail)return;
    const media=matchMedia('(min-width: 1000px) and (min-height: 700px)');
    let raf=0;
    const measure=()=>{
      const pin=media.matches&&!reduced;
      setPinned(pin);
      if(!pin){el.style.removeProperty('height');rail.style.removeProperty('transform');return;}
      const distance=Math.max(0,rail.scrollWidth-innerWidth);
      el.style.height=innerHeight+distance+'px';
      update();
    };
    const update=()=>{
      raf=0;
      if(!media.matches||reduced)return;
      const distance=Math.max(0,rail.scrollWidth-innerWidth);
      const x=Math.max(0,Math.min(distance,-el.getBoundingClientRect().top));
      rail.style.transform='translate3d(-'+x+'px,0,0)';
      const p=distance?x/distance:0;
      progress.current?.style.setProperty('--progress',String(p));
      const next=Math.round(p*(projects.length-1));
      if(current.current!==next){current.current=next;setIndex(next);}
    };
    const schedule=()=>{if(!raf)raf=requestAnimationFrame(update);};
    const swipe=()=>{
      if(media.matches)return;
      const card=rail.firstElementChild as HTMLElement|null;
      if(!card)return;
      const next=Math.max(0,Math.min(projects.length-1,Math.round(el.querySelector('.work-viewport')!.scrollLeft/(card.offsetWidth+22))));
      current.current=next;setIndex(next);
    };
    const viewport=el.querySelector('.work-viewport');
    viewport?.addEventListener('scroll',swipe,{passive:true});
    const observer=new ResizeObserver(measure);observer.observe(rail);
    measure();media.addEventListener('change',measure);
    window.addEventListener('resize',measure);
    window.addEventListener('scroll',schedule,{passive:true});
    return()=>{observer.disconnect();cancelAnimationFrame(raf);viewport?.removeEventListener('scroll',swipe);media.removeEventListener('change',measure);window.removeEventListener('resize',measure);window.removeEventListener('scroll',schedule);el.style.removeProperty('height');rail.style.removeProperty('transform');};
  },[projects.length,reduced]);
  function go(next:number){
    const target=Math.max(0,Math.min(projects.length-1,next));
    const el=section.current,rail=track.current;if(!el||!rail)return;
    if(pinned){
      const distance=Math.max(0,rail.scrollWidth-innerWidth);
      window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+distance*target/(projects.length-1),behavior:reduced?'instant':'smooth'});
    }else{
      rail.children[target]?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'nearest',inline:'start'});
      current.current=target;setIndex(target);
    }
  }
  return <section id="projects" className={'work-section '+(pinned?'is-pinned':'')} ref={section}>
    <div className="work-sticky">
      <div className="work-heading shell"><div><p className="eyebrow">{es?'SELECCIÓN':'PORTFOLIO'} / 2026</p><h2>{es?'Proyectos':'Selected work'}</h2></div><div className="work-controls"><span className="work-count">{String(index+1).padStart(2,'0')}<span> / 03</span></span><button aria-label={es?'Proyecto anterior':'Previous project'} disabled={index===0} onClick={()=>go(index-1)}>{es?'Anterior':'Previous'}</button><button aria-label={es?'Siguiente proyecto':'Next project'} disabled={index===projects.length-1} onClick={()=>go(index+1)}>{es?'Siguiente':'Next'}</button></div></div>
      <div className="work-viewport"><div className="work-track" ref={track}>{projects.map((p,i)=><article className={'work-card work-'+p.id} key={p.id} onFocus={()=>{if(index!==i)go(i);}}>
        <button className="project-preview" onClick={()=>onOpen(p)} aria-label={(es?'Explorar ':'Explore ')+p.name}><ProjectVisual id={p.id} locale={locale}/><span className="preview-label">{es?'VISTA CONCEPTUAL':'CONCEPT VIEW'}</span><span className="preview-open" aria-hidden="true">✳</span></button>
        <div className="project-info"><div><p className="project-category">{p.category==='web'?(es?'APLICACIÓN WEB / FULL-STACK':'WEB APPLICATION / FULL-STACK'):(es?'FIVEM / COMUNIDAD':'FIVEM / COMMUNITY')}</p><h3><button onClick={()=>onOpen(p)}>{p.name}</button></h3></div><a href={p.repo!} aria-label={(es?'Código de ':'Source for ')+p.name}>GitHub</a></div>
        <p className="project-summary">{p.summary[locale]}</p><div className="project-stack">{p.stack.slice(0,4).map(s=><span key={s}>{s}</span>)}</div>
      </article>)}</div></div>
      <div className="work-bottom shell"><span>{es?'TRES PROYECTOS. CÓDIGO PÚBLICO.':'THREE PROJECTS. PUBLIC SOURCE.'}</span><div className="work-progress" ref={progress}><i/></div><span>{pinned?(es?'SIGUE DESPLAZÁNDOTE':'KEEP SCROLLING'):(es?'EXPLORA LOS PROYECTOS':'EXPLORE THE PROJECTS')}</span></div>
    </div>
  </section>;
}
