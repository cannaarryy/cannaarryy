'use client';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import {Component,useEffect,useRef,type ReactNode,type RefObject} from 'react';
import * as THREE from 'three';
type Vec=[number,number,number];
type Motion={progress:number;x:number;y:number};
const shell='#c3c4c6',dark='#20242b',metal='#5c626e',copper='#e6ac72';
function Panel({at,size,color=dark,radius=.07,rotation=[0,0,0],glow=false}:{at:Vec;size:Vec;color?:string;radius?:number;rotation?:Vec;glow?:boolean}){
return <RoundedBox position={at} args={size} radius={radius} smoothness={3} rotation={rotation}><meshStandardMaterial color={color} metalness={glow?.15:.48} roughness={glow?.5:.38} emissive={glow?color:'#000000'} emissiveIntensity={glow?1.4:0}/></RoundedBox>
}
function Joint({at,radius=.13}:{at:Vec;radius?:number}){return <mesh position={at}><sphereGeometry args={[radius,16,12]}/><meshStandardMaterial color={metal} roughness={.5} metalness={.65}/></mesh>}
function Avatar({motion,mobile,mode}:{motion:RefObject<Motion>;mobile:boolean;mode:number}){
const body=useRef<THREE.Group>(null),head=useRef<THREE.Group>(null),desk=useRef<THREE.Group>(null),leftArm=useRef<THREE.Group>(null),rightArm=useRef<THREE.Group>(null);const colors=['#e6ac72','#8bcfca','#c4a4ef'];
useFrame(({clock,camera},dt)=>{const {progress:p,x,y}=motion.current;const k=1-Math.exp(-dt*5);const about=THREE.MathUtils.smoothstep(p,.09,.38);const work=THREE.MathUtils.smoothstep(p,.39,.79);const t=clock.elapsedTime;
if(body.current){body.current.position.x=THREE.MathUtils.lerp(body.current.position.x,(mobile?0:about*1.1-work*2.15),k);body.current.position.y=THREE.MathUtils.lerp(body.current.position.y,-.35+work*.24+Math.sin(t*1.35)*.025,k);body.current.rotation.y=THREE.MathUtils.lerp(body.current.rotation.y,-about*.3+work*.7,k);}
if(head.current){head.current.rotation.y=THREE.MathUtils.lerp(head.current.rotation.y,x*.43*(1-work)-work*.24,k);head.current.rotation.x=THREE.MathUtils.lerp(head.current.rotation.x,-y*.21*(1-work)+work*.15,k);}
if(leftArm.current)leftArm.current.rotation.x=THREE.MathUtils.lerp(leftArm.current.rotation.x,-work*.75,k);
if(rightArm.current)rightArm.current.rotation.x=THREE.MathUtils.lerp(rightArm.current.rotation.x,-work*.65,k);
if(desk.current){desk.current.position.y=THREE.MathUtils.lerp(desk.current.position.y,-2.8+work*2.8,k);desk.current.scale.setScalar(Math.max(.001,work));}
camera.position.setZ(THREE.MathUtils.lerp(camera.position.z,(mobile?7.4:7.1)+work*1.6,k));
});
return <><ambientLight intensity={1.45}/><directionalLight position={[4,5,6]} color="#fff4e3" intensity={3.5}/><directionalLight position={[-5,2,-3]} color="#8ab8dd" intensity={2.2}/><pointLight position={[1,-1,3]} intensity={8} color="#ffc18a"/>
<group ref={body} position={[0,-.35,0]}>
<Panel at={[0,-1.34,0]} size={[1.15,.42,.59]} color={dark} radius={.13}/><Panel at={[0,-.72,0]} size={[1.42,.97,.72]} color={dark} radius={.2}/><Panel at={[0,-.53,.39]} size={[1.12,.64,.18]} color={shell} radius={.12}/><Panel at={[0,-.52,.5]} size={[.43,.34,.06]} color="#353c45" radius={.06}/><Panel at={[0,-.52,.543]} size={[.28,.034,.025]} color={copper} radius={.012} glow/><Panel at={[0,-1.02,.37]} size={[.83,.22,.13]} color={metal}/>{[-.35,0,.35].map(x=><Panel key={x} at={[x,-1.12,.375]} size={[.16,.045,.06]} color="#11171c" radius={.01}/>)}
<Joint at={[0,.045,0]} radius={.24}/><Panel at={[0,.08,0]} size={[.39,.31,.36]} color={metal}/>
<group ref={head} position={[0,.26,0]}>
<Panel at={[0,.49,0]} size={[.99,1.08,.91]} color={shell} radius={.25}/><Panel at={[0,.61,.41]} size={[.86,.52,.22]} color="#13191f" radius={.13}/><Panel at={[0,.65,.53]} size={[.69,.035,.025]} color={copper} radius={.012} glow/>
{[-.22,.22].map(x=><Panel key={x} at={[x,.55,.53]} size={[.15,.08,.026]} color="#fff0d6" radius={.025} glow/>)}
<Panel at={[0,.24,.43]} size={[.64,.19,.15]} color={dark} radius={.06}/><Panel at={[0,.93,.01]} size={[.39,.11,.63]} color={metal} radius={.04}/>
{[-1,1].map(s=><group key={s} position={[s*.51,.47,0]}><mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.21,.21,.17,24]}/><meshStandardMaterial color={dark} metalness={.5} roughness={.43}/></mesh><mesh position={[s*.095,0,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.135,.018,6,24]}/><meshBasicMaterial color={copper}/></mesh></group>)}
<Panel at={[.38,1.06,-.12]} size={[.045,.23,.05]} color={metal} radius={.01}/><Joint at={[.38,1.19,-.12]} radius={.04}/>
</group>
{[-1,1].map(s=><group key={s} ref={s<0?leftArm:rightArm} position={[s*.85,-.37,0]} rotation={[0,0,s*.14]}><Joint at={[0,0,0]} radius={.29}/><Panel at={[0,-.11,0]} size={[.48,.5,.56]} color={shell} radius={.15}/><Panel at={[s*.05,-.51,0]} size={[.32,.48,.39]} color={dark} radius={.09}/><Joint at={[s*.05,-.77,0]} radius={.16}/><Panel at={[s*.05,-1.02,.02]} size={[.36,.41,.38]} color={shell} radius={.1}/><Panel at={[s*.05,-1.29,.02]} size={[.23,.19,.26]} color={metal} radius={.065}/></group>)}
<mesh position={[0,-1.78,0]}><cylinderGeometry args={[.85,.94,.13,48]}/><meshStandardMaterial color="#272d34" metalness={.55} roughness={.48}/></mesh><mesh position={[0,-1.707,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.77,.8,48]}/><meshBasicMaterial color={copper} side={THREE.DoubleSide}/></mesh>
</group>
<group ref={desk} position={[0,-2.8,0]} scale={.001}>
<Panel at={[0,-1.28,.63]} size={[2.8,.12,1.2]} color="#39434d"/><Panel at={[1.02,-.58,.22]} size={[1.68,1.04,.12]} color="#303a46" radius={.09} rotation={[0,-.17,0]}/><Panel at={[1.02,-.58,.30]} size={[1.49,.85,.025]} color="#12202c" radius={.04} rotation={[0,-.17,0]}/>
<group position={[1.02,-.58,.33]} rotation={[0,-.17,0]}>{Array.from({length:6},(_,i)=><Panel key={i} at={[-.38+(i%2)*.5,.28-Math.floor(i/2)*.17,0]} size={[.44,.034,.025]} radius={.008} color={colors[mode]} glow/>)}<Panel at={[0,-.29,0]} size={[1.16,.07,.025]} color={colors[mode]} glow radius={.01}/></group>
<Panel at={[1.03,-1.17,.23]} size={[.16,.27,.12]} color={metal}/><Panel at={[.42,-1.18,.92]} size={[1.08,.055,.34]} color="#a6aeb2" radius={.02}/>{Array.from({length:10},(_,i)=><Panel key={i} at={[.02+(i%5)*.19,-1.145,.84+Math.floor(i/5)*.13]} size={[.13,.02,.08]} radius={.007} color={dark}/>)}
</group></>
}
class SafeScene extends Component<{children:ReactNode;onFail:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}componentDidCatch(){this.props.onFail()}render(){return this.state.failed?null:this.props.children}}
function ContextLoss({onFail}:{onFail:()=>void}){const {gl}=useThree();useEffect(()=>{const lost=(e:Event)=>{e.preventDefault();onFail()};gl.domElement.addEventListener('webglcontextlost',lost);return()=>gl.domElement.removeEventListener('webglcontextlost',lost)},[gl,onFail]);return null}
export default function AvatarScene({motion,mobile,mode,onFail}:{motion:RefObject<Motion>;mobile:boolean;mode:number;onFail:()=>void}){return <SafeScene onFail={onFail}><Canvas dpr={mobile?1:[1,1.5]} camera={{position:[0,.2,7.1],fov:36,near:.1,far:35}} gl={{alpha:true,antialias:!mobile,powerPreference:'low-power'}} onCreated={({camera})=>{camera.lookAt(0,-.42,0)}}><ContextLoss onFail={onFail}/><Avatar motion={motion} mobile={mobile} mode={mode}/></Canvas></SafeScene>}
