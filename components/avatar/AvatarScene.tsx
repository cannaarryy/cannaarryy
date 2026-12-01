'use client';
/* Three.js owns a mutable scene graph; frame updates deliberately mutate its objects. */
/* eslint-disable react-hooks/immutability */
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {Component,useEffect,useMemo,useRef,type ReactNode,type RefObject} from 'react';
import * as T from 'three';
import {createStudio} from './createStudio';

type Motion={progress:number;x:number;y:number};
type Props={motion:RefObject<Motion>;mode:number;reduced:boolean;active:boolean;onReady:()=>void;onFail:()=>void};
function Scene({motion,mode,reduced,onReady,onFail}:Omit<Props,'active'>){
  const model=useMemo(()=>createStudio(),[]);
  const {size,gl,invalidate}=useThree();
  const mobile=size.width<760;
  const painted=useRef(false);
  useEffect(()=>{
    const canvas=gl.domElement;
    const lost=(e:Event)=>{e.preventDefault();onFail();};
    canvas.addEventListener('webglcontextlost',lost);
    return()=>canvas.removeEventListener('webglcontextlost',lost);
  },[gl,onFail]);
  useEffect(()=>{invalidate();},[mode,reduced,size,invalidate]);
  // Fiber disposes primitive children only when explicitly requested.
  useEffect(()=>()=>{model.dispose();},[model]);
  useFrame(({camera,clock},delta)=>{
    const p=reduced||mobile?0:motion.current.progress;
    const turn=T.MathUtils.smoothstep(p,.04,.48),work=T.MathUtils.smoothstep(p,.48,.88);
    const k=reduced?1:1-Math.exp(-Math.min(delta,.05)*6);
    const lerp=T.MathUtils.lerp;
    model.studio.position.x=lerp(model.studio.position.x,mobile?0:1.12-turn*2.6,k);
    model.studio.position.y=mobile?-.05:0;
    model.studio.rotation.y=lerp(model.studio.rotation.y,-.12+turn*.47-work*.95,k);
    model.person.rotation.y=lerp(model.person.rotation.y,work*.13,k);
    model.person.position.y=reduced?0:Math.sin(clock.elapsedTime*1.35)*.008;
    model.head.rotation.y=lerp(model.head.rotation.y,reduced?-.1:motion.current.x*.22*(1-work)-work*.24,k);
    model.head.rotation.x=lerp(model.head.rotation.x,reduced?0:motion.current.y*.12*(1-work)+work*.11,k);
    for(let i=0;i<2;i++){
      model.arms[i].rotation.x=lerp(model.arms[i].rotation.x,work*.10,k);
      model.arms[i].rotation.z=lerp(model.arms[i].rotation.z,(i===0?-.13:.13)*(1-work)+(i===0?.28:-.28)*work,k);
      model.arms[i].position.z=lerp(model.arms[i].position.z,work*.25,k);
      model.forearms[i].rotation.x=lerp(model.forearms[i].rotation.x,-work*1.30,k);
    }
    model.desk.position.y=lerp(model.desk.position.y,-3.5+turn*3.5,k);
    model.screenMaterial.emissive.set(['#315653','#486648','#624c3e'][mode]);
    camera.position.set(0,lerp(camera.position.y,mobile?2.85:2.85+turn*.15,k),lerp(camera.position.z,mobile?5.8:5.9+turn*3.6,k));
    camera.lookAt(mobile?0:-turn*.05,mobile?2.8:2.8-turn*.85,0);
    // Expose measured scene state for regression tests, without a debug UI.
    gl.domElement.dataset.headYaw=model.head.rotation.y.toFixed(3);
    gl.domElement.dataset.cameraZ=camera.position.z.toFixed(3);
    gl.domElement.dataset.deskY=model.desk.position.y.toFixed(3);
    gl.domElement.dataset.progress=p.toFixed(3);
    if(!painted.current){painted.current=true;onReady();}
  });
  return <>
    <ambientLight intensity={.65}/>
    <hemisphereLight args={['#d7eae4','#171f22',1.6]}/>
    <directionalLight position={[1,7,5]} intensity={3.7} color="#ffe7cc" castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.001} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={7} shadow-camera-bottom={-3}/>
    <directionalLight position={[-5,4,0]} intensity={2.8} color="#b4d7de"/>
    <directionalLight position={[2,4,-3]} intensity={4.5} color="#d7fa6b"/>
    <primitive object={model.studio} dispose={null}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.2,0]} receiveShadow><planeGeometry args={[200,200]}/><shadowMaterial transparent opacity={.3}/></mesh>
  </>;
}
class SafeScene extends Component<{children:ReactNode;onFail:()=>void},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFail();}
  render(){return this.state.failed?null:this.props.children;}
}
export default function AvatarScene(props:Props){
  return <div className="studio-canvas" aria-hidden="true"><SafeScene onFail={props.onFail}><Canvas shadows dpr={[1,1.5]} frameloop={!props.active||props.reduced?'demand':'always'} camera={{position:[0,2.55,7.8],fov:36,near:.1,far:220}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}} onCreated={({gl})=>{gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;}}><Scene {...props}/></Canvas></SafeScene></div>;
}
