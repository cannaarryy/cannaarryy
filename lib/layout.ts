import type {Project} from './project-schema';import {categories} from './project-schema';
export type NodePosition={id:string;position:[number,number,number]};
export function graphLayout(projects:Project[]):NodePosition[]{return categories.flatMap((category,c)=>{const group=projects.filter(p=>p.category===category);const theta=c*Math.PI/3;const cx=4.2*Math.cos(theta),cz=4.2*Math.sin(theta);return group.map((p,i)=>{const a=i*2.399963;const r=.65+Math.sqrt(i)*.67;return {id:p.id,position:[cx+Math.cos(a)*r,0.25+(i%3)*.65,cz+Math.sin(a)*r] as [number,number,number]}})})}
