'use client';
import {useEffect,useRef,useState} from 'react';
import type {Locale,Project} from '@/lib/project-schema';
const descriptions={
clientflow:{es:['01 / ORGANIZAR','02 / CONECTAR','03 / ENTREGAR'],en:['01 / ORGANIZE','02 / CONNECT','03 / DELIVER']},
'notyx-logs':{es:['01 / EVENTO','02 / REGISTRO','03 / DISCORD'],en:['01 / EVENT','02 / LOG','03 / DISCORD']},
'notyx-fps':{es:['01 / PRESET','02 / AJUSTE','03 / MONITOR'],en:['01 / PRESET','02 / ADJUST','03 / MONITOR']}
} as const;
const hues=['#a4e8d2','#b9b8ff','#f4bd80'];
function Illustration({id,mode}:{id:string;mode:number}){
const cf=id==='clientflow',logs=id==='notyx-logs';
return <div className={'journey-model model-'+(cf?'crm':logs?'logs':'fps')} aria-hidden="true">
<div className="journey-orbit orbit-a"/><div className="journey-orbit orbit-b"/><div className="journey-floor"/>
<div className="model-object" style={{'--mode':mode} as React.CSSProperties}>
{cf?<><div className="model-window"><div className="model-window-top"><i/><i/><i/><span>CLIENTFLOW</span></div><div className="model-workspace"><div className="model-side">{['CLIENTS','PROJECTS','TASKS'].map((v,i)=><span className={mode===i?'on':''} key={v}>{v}</span>)}</div><div className="model-main"><b>{['CLIENTS','PROJECTS','DELIVERY'][mode]}</b><div className="model-blocks">{Array.from({length:6},(_,i)=><i key={i} style={{opacity:i%3===mode?1:.45}}/>)}</div><div className="model-bars">{[.3,.65,.45,.82,.6,.9].map((h,i)=><i key={i} style={{height:(mode===1?(1-h/2):h)*100+'%'}}/>)}</div></div></div></div><div className="model-chip">CF / 0{mode+1}</div></>:logs?<div className="model-pipeline">{['SERVER','EVENT LOG','DISCORD'].map((v,i)=><div key={v} className={mode===i?'on':''}><span>0{i+1}</span><b>{v}</b><i/></div>)}</div>:<div className="model-meter"><div className="meter-ring" style={{transform:'rotate('+mode*35+'deg)'}}/><div className="meter-core"><span>{['PRESET','GRAPHICS','FPS'][mode]}</span><b>{['01','02','↗'][mode]}</b><small>NOTYX / PERFORMANCE</small></div></div>}
</div></div>
}
export default function ProjectJourney({projects,locale,reduced}:{projects:Project[];locale:Locale;reduced:boolean}){
 const es=locale==='es';const [active,setActive]=useState(0),[mode,setMode]=useState(0);
 const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),steps=useRef<(HTMLElement|null)[]>([]);
 const p=projects[active]??projects[0];
 useEffect(()=>{if(reduced||!section.current||matchMedia('(max-width: 900px)').matches)return;let raf=0;const update=()=>{raf=0;const rect=section.current!.getBoundingClientRect();const view=window.innerHeight;const progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-view)));stage.current?.style.setProperty('--journey-progress',String(progress));if(rect.top>view*.8||rect.bottom<view*.2)return;let index=0,min=Infinity;for(let i=0;i<steps.current.length;i++){const el=steps.current[i];if(!el)continue;const r=el.getBoundingClientRect(),distance=Math.abs(r.top+r.height/2-view*.52);if(distance<min){min=distance;index=i}}setActive(index);};const queue=()=>{if(!raf)raf=requestAnimationFrame(update)};window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);queue();return()=>{window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);if(raf)cancelAnimationFrame(raf)}},[reduced]);
 function choose(index:number){setActive(index);setMode(0);if(!reduced&&matchMedia('(min-width: 901px)').matches)steps.current[index]?.scrollIntoView({block:'center',behavior:'smooth'})}
 if(!p)return null;
 const labels=descriptions[p.id as keyof typeof descriptions]?.[locale]??['01','02','03'];
 return <section ref={section} className="journey" id="experience" aria-label={es?'Experiencia interactiva':'Interactive experience'}><div className="shell journey-intro"><p className="eyebrow">01 / INTERACTIVE EXPERIENCE</p><h2>{es?'Explora mi trabajo.':'Explore my work.'}</h2><p>{es?'Desplázate para cambiar de capítulo o selecciona un proyecto. Puedes interactuar con cada representación.':'Scroll to change chapters or select a project. Interact with each representation.'}</p></div><div className="shell journey-layout">
 <div ref={stage} className="journey-stage" style={{'--journey-accent':hues[active%hues.length]} as React.CSSProperties}>
 <div className="journey-frame"><div className="journey-topline"><span>CANARY / INTERACTIVE LAB</span><span>0{active+1} / 0{projects.length}</span></div><div className="journey-visual"><div className="journey-word" aria-hidden="true">{p.name}</div><Illustration id={p.id} mode={mode}/><div className="journey-model-label">{es?'REPRESENTACIÓN CONCEPTUAL':'CONCEPT REPRESENTATION'}</div></div><div className="journey-controls"><div role="group" aria-label={es?'Cambiar vista conceptual':'Change conceptual view'} className="journey-modes">{labels.map((v,i)=><button type="button" aria-pressed={mode===i} key={v} onClick={()=>setMode(i)}>{v}</button>)}</div><div className="journey-track" aria-hidden="true"><i/></div><div className="journey-switch"><button type="button" disabled={active===0} onClick={()=>choose(active-1)} aria-label={es?'Proyecto anterior':'Previous project'}>←</button><div role="group" aria-label={es?'Seleccionar proyecto':'Select project'}>{projects.map((q,i)=><button key={q.id} type="button" aria-pressed={active===i} onClick={()=>choose(i)} aria-label={q.name}>0{i+1}</button>)}</div><button type="button" disabled={active===projects.length-1} onClick={()=>choose(active+1)} aria-label={es?'Siguiente proyecto':'Next project'}>→</button></div></div></div></div>
 <div className="journey-steps">{projects.map((q,i)=><article ref={el=>{steps.current[i]=el}} className="journey-step" data-current={active===i} key={q.id} id={'chapter-'+q.id}><span className="eyebrow">0{i+1} — {q.category.toUpperCase()}</span><h3>{q.name}</h3><p>{q.summary[locale]}</p><div className="tags">{q.stack.map(s=><span key={s}>{s}</span>)}</div>{q.repo&&<a href={q.repo} className="cinema-link">{es?'Explorar repositorio':'Explore repository'} ↗</a>}</article>)}</div>
 </div></section>
}
