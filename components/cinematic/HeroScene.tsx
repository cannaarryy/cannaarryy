'use client';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {Float} from '@react-three/drei';
import {Component,useEffect,useRef,type ReactNode} from 'react';
import * as THREE from 'three';
function Sculpture({reduced,mobile}:{reduced:boolean;mobile:boolean}){
 const group=useRef<THREE.Group>(null),core=useRef<THREE.Mesh>(null);
 const {camera}=useThree();
 useFrame(({pointer,clock},dt)=>{if(!group.current||!core.current)return;const t=clock.elapsedTime;const scroll=Math.min(1,Math.max(0,window.scrollY/Math.max(1,window.innerHeight)));const k=1-Math.exp(-dt*3);
 group.current.rotation.x=THREE.MathUtils.lerp(group.current.rotation.x,reduced?-.1:-.1+pointer.y*.15+scroll*.12,k);
 group.current.rotation.y=THREE.MathUtils.lerp(group.current.rotation.y,reduced?.35:.35+pointer.x*.28+Math.sin(t*.2)*.10,k);
 core.current.rotation.z=reduced?0:t*.045;
 camera.position.z=THREE.MathUtils.lerp(camera.position.z,reduced?7:7-scroll*.55,k);
 });
 return <><ambientLight intensity={.7}/><directionalLight position={[4,5,4]} color="#dbe9ff" intensity={3.1}/><pointLight position={[-3,1,1]} color="#86e4d3" intensity={25}/><pointLight position={[3,-3,-2]} color="#8497ff" intensity={16}/>
 <group ref={group} rotation={[-.1,.35,0]}>
 <Float speed={reduced?0:1.15} rotationIntensity={reduced?0:.12} floatIntensity={reduced?0:.23}>
 <mesh ref={core} rotation={[.22,-.25,0]}><torusKnotGeometry args={[1.15,.32,mobile?72:128,mobile?8:16,2,3]}/><meshStandardMaterial color="#a6b8bf" metalness={.78} roughness={.23}/></mesh>
 <mesh rotation={[Math.PI/2.5,.1,.4]}><torusGeometry args={[1.94,.014,6,mobile?48:96]}/><meshBasicMaterial color="#7ce1c9" transparent opacity={.75}/></mesh>
 <mesh rotation={[.3,1.05,-.2]}><torusGeometry args={[2.06,.009,5,mobile?48:96]}/><meshBasicMaterial color="#a2b6ce" transparent opacity={.33}/></mesh>
 <mesh position={[0,0,0]}><icosahedronGeometry args={[.36,0]}/><meshStandardMaterial color="#70d8bd" emissive="#43c9aa" emissiveIntensity={1.3} metalness={.3}/></mesh>
 </Float></group></>;
}
class SceneBoundary extends Component<{children:ReactNode;onFail:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}componentDidCatch(){this.props.onFail()}render(){return this.state.failed?null:this.props.children}}
function ContextLoss({onFail}:{onFail:()=>void}){const {gl}=useThree();useEffect(()=>{const lost=(e:Event)=>{e.preventDefault();onFail()};gl.domElement.addEventListener('webglcontextlost',lost);return()=>gl.domElement.removeEventListener('webglcontextlost',lost)},[gl,onFail]);return null}
export default function HeroScene({reduced,mobile,onFail}:{reduced:boolean;mobile:boolean;onFail:()=>void}){return <SceneBoundary onFail={onFail}><Canvas dpr={mobile?[1,1]:[1,1.5]} camera={{position:[0,0,7],fov:38}} gl={{alpha:true,antialias:!mobile,powerPreference:'low-power'}} frameloop={reduced?'demand':'always'}><ContextLoss onFail={onFail}/><Sculpture reduced={reduced} mobile={mobile}/></Canvas></SceneBoundary>}
