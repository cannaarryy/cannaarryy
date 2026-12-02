'use client';
/* Three.js owns a mutable scene graph; frame updates deliberately mutate its objects. */
/* eslint-disable react-hooks/immutability */
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {useGLTF} from '@react-three/drei';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {Component,Suspense,useEffect,useMemo,useRef,type ReactNode,type RefObject} from 'react';
import * as T from 'three';
import {createWorkstation} from './createWorkstation';

type Motion={progress:number;x:number;y:number};
type Props={motion:RefObject<Motion>;mode:number;reduced:boolean;active:boolean;onReady:()=>void;onFail:()=>void};
const Y=new T.Vector3(0,1,0);
const screenPalette=['#4d4a84','#275d76','#6b426d'].map(color=>new T.Color(color));
function Portrait({motion,mode,reduced,onReady,onFail}:Omit<Props,'active'>){
  const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
  const gltf=useGLTF(base+'/avatar/snow-web.glb',base+'/draco/');
  const character=useMemo(()=>{
    const scene=clone(gltf.scene);scene.updateMatrixWorld(true);
    const bones:Record<string,T.Bone>={},rest:Record<string,T.Quaternion>={};
    const detailGeometries:T.BufferGeometry[]=[];
    scene.traverse(o=>{
      if(o.name==='Canary bat insignia'||o.name==='Canary chest badge')o.visible=false;
      if(o instanceof T.Bone){bones[o.name]=o;rest[o.name]=o.getWorldQuaternion(new T.Quaternion());}
      if(o instanceof T.Mesh){
        o.castShadow=true;o.receiveShadow=true;
        const old=o.material as T.MeshStandardMaterial;
        if(!Array.isArray(old)){
          if(old.name==='Canary insignia graphite'||old.name==='Canary insignia brass')o.visible=false;
          const mat=old.clone();mat.envMapIntensity=.6;
          if(old.name==='Cowl - graphite ceramic'){mat.color.set('#252c3b');mat.roughness=.4;mat.metalness=.34;}
          if(old.name==='Cape - midnight twill'){mat.color.set('#0b1019');mat.roughness=.9;mat.metalness=.08;}
          if(old.name==='Smoked silver lenses'){mat.color.set('#d6e0ef');mat.roughness=.18;mat.metalness=.2;mat.emissive.set('#192238');mat.emissiveIntensity=.08;}
          if(old.name==='Armor - ballistic graphite'){mat.color.set('#30394a');mat.roughness=.36;mat.metalness=.52;}
          if(old.name==='Canary insignia graphite'){mat.color.set('#141925');mat.roughness=.32;mat.metalness=.48;}
          if(old.name==='Canary insignia brass'){mat.color.set('#9da6b6');mat.roughness=.36;mat.metalness=.66;}
          if(old.name==='Snow_Shirt'){mat.color.set('#171a21');mat.roughness=.78;}
          if(old.name==='Snow_BodySkin'){mat.color.set('#dfc5b4');mat.roughness=.78;mat.emissive.set('#24150f');mat.emissiveIntensity=.08;}
          if(old.name==='Snow_Skin'){mat.color.setRGB(1.38,1.26,1.16);mat.roughness=.72;mat.metalness=0;}
          if(old.name==='Snow_Lips'){mat.color.set('#714141');mat.roughness=.74;}
          if(old.name==='Snow_Eyes')mat.roughness=.17;
          o.material=mat;
        }
      }
    });
    const plateMaterial=new T.MeshStandardMaterial({color:'#30394a',metalness:.52,roughness:.38,side:T.DoubleSide});
    const inlayMaterial=new T.MeshStandardMaterial({color:'#596477',metalness:.58,roughness:.34,side:T.DoubleSide});
    const grooveMaterial=new T.MeshStandardMaterial({color:'#202633',metalness:.42,roughness:.48,side:T.DoubleSide});
    const addPlate=(side:-1|0|1,points:[number,number][],material:T.Material,depth=.009,centerY=1.37,centerZ=.158)=>{
      const shape=new T.Shape();
      points.forEach(([x,y],i)=>i===0?shape.moveTo(x,y):shape.lineTo(x,y));
      shape.closePath();
      const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.0025,bevelThickness:.0025});
      geometry.scale(side||1,1,1);
      const positions=geometry.getAttribute('position');
      for(let i=0;i<positions.count;i++){
        const x=side*.035+positions.getX(i);
        positions.setZ(i,positions.getZ(i)-.038*Math.pow(Math.abs(x)/.15,2));
      }
      positions.needsUpdate=true;
      geometry.computeVertexNormals();
      detailGeometries.push(geometry);
      const mesh=new T.Mesh(geometry,material);
      mesh.position.set(side*.035,centerY,centerZ);
      mesh.castShadow=true;mesh.receiveShadow=true;
      mesh.name='Canary segmented chest plate';
      scene.add(mesh);
    };
    const plateOutline:[[number,number],[number,number],[number,number],[number,number],[number,number],[number,number],[number,number]]=[
      [.008,.046],[.035,.051],[.064,.032],[.062,.004],[.045,-.026],[.02,-.033],[.009,-.008]
    ];
    const plateInlay:[[number,number],[number,number],[number,number],[number,number]]=[
      [.013,.041],[.036,.044],[.051,.03],[.027,.032]
    ];
    const plateGrooves:[number,number][][]=[
      [[.041,.014],[.056,.02],[.054,.015],[.04,.009]],
      [[.037,.001],[.052,.007],[.05,.002],[.036,-.004]]
    ];
    for(const side of [-1,1] as const){
      addPlate(side,plateOutline,plateMaterial,.012);
      addPlate(side,plateInlay,inlayMaterial,.003);
      plateGrooves.forEach(points=>addPlate(side,points,grooveMaterial,.002));
    }
    const crestShape=new T.Shape();
    crestShape.moveTo(0,.03);
    crestShape.lineTo(.018,.008);
    crestShape.lineTo(.014,-.014);
    crestShape.lineTo(0,-.03);
    crestShape.lineTo(-.014,-.014);
    crestShape.lineTo(-.018,.008);
    crestShape.closePath();
    const crestGeometry=new T.ShapeGeometry(crestShape);
    const crestMaterial=new T.MeshStandardMaterial({color:'#d0d5e4',metalness:.46,roughness:.3,emissive:'#29235d',emissiveIntensity:.12,side:T.DoubleSide});
    const crest=new T.Mesh(crestGeometry,crestMaterial);
    crest.name='Canary night-beacon crest';
    crest.position.set(0,1.338,.172);
    scene.add(crest);
    return {scene,bones,rest,crestGeometry,crestMaterial,detailGeometries};
  },[gltf.scene]);
  const workstation=useMemo(()=>createWorkstation(),[]);
  const group=useRef<T.Group>(null),body=useRef<T.Group>(null),painted=useRef(false);
  const pose=useRef({yaw:0,pitch:0});
  const {size,gl,invalidate}=useThree();
  const mobile=size.width<760;
  useEffect(()=>{
    const lost=(e:Event)=>{e.preventDefault();onFail();};
    gl.domElement.addEventListener('webglcontextlost',lost);
    return()=>gl.domElement.removeEventListener('webglcontextlost',lost);
  },[gl,onFail]);
  useEffect(()=>{
    gl.shadowMap.enabled=!mobile;
    gl.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1:1.25));
    invalidate();
  },[size,reduced,mode,invalidate,gl,mobile]);
  useEffect(()=>{
    let pending=0;
    const scroll=()=>{
      if(pending)cancelAnimationFrame(pending);
      pending=requestAnimationFrame(()=>{pending=requestAnimationFrame(invalidate);});
    };
    window.addEventListener('scroll',scroll,{passive:true});
    return()=>{cancelAnimationFrame(pending);window.removeEventListener('scroll',scroll);};
  },[invalidate]);
  useEffect(()=>()=>{workstation.dispose();character.crestGeometry.dispose();character.detailGeometries.forEach(geometry=>geometry.dispose());character.scene.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material))o.material.dispose();});},[workstation,character]);
  useFrame(({camera,clock},delta)=>{
    if(!group.current||!body.current)return;
    const p=reduced?0:motion.current.progress;
    const turn=T.MathUtils.smoothstep(p,.02,.22),work=T.MathUtils.smoothstep(p,.32,.49);
    const k=reduced||mobile?1:1-Math.exp(-Math.min(delta,.05)*6),lerp=T.MathUtils.lerp;
    group.current.position.x=mobile?turn*.28:-turn*1.55;
    const idleTime=reduced?0:clock.elapsedTime;
    const idleTurn=Math.sin(idleTime*.24)*.045*(1-work);
    group.current.rotation.y=-.06+turn*.12-work*1.17+idleTurn;
    body.current.position.y=-work*.88+(!reduced?Math.sin(clock.elapsedTime*1.25)*.007:0);
    body.current.position.z=work*.30;
    body.current.scale.setScalar(2.2);
    character.scene.updateMatrixWorld(true);
    const rootQ=character.scene.getWorldQuaternion(new T.Quaternion());
    const aim=(name:string,dir:T.Vector3)=>{
      const bone=character.bones[name];if(!bone)return;
      const rest=character.rest[name];
      const restWorld=rootQ.clone().multiply(rest);
      const oldDir=Y.clone().applyQuaternion(restWorld);
      const target=dir.normalize().applyQuaternion(rootQ);
      const targetWorld=new T.Quaternion().setFromUnitVectors(oldDir,target).multiply(restWorld);
      const parentQ=bone.parent!.getWorldQuaternion(new T.Quaternion()).invert();
      bone.quaternion.copy(parentQ.multiply(targetWorld));bone.updateMatrixWorld(true);
    };
    for(const [suffix,s] of [['L',1],['R',-1]] as const){
      aim('UpperArm'+suffix,new T.Vector3(s*(.12-work*.22),-.98,work*.14));
      aim('Forearm'+suffix,new T.Vector3(s*(.08-work*.48),-.98+work*.53,work*.79));
      aim('Hand'+suffix,new T.Vector3(s*(.05-work*.08),-.98+work*.78,work*.98));
      const a=work*1.48;
      aim('Thigh'+suffix,new T.Vector3(s*.015,-Math.cos(a),Math.sin(a)));
      aim('Shin'+suffix,new T.Vector3(0,-1,0));
      aim('Foot'+suffix,new T.Vector3(0,-.34,.94));
    }
    const idleYaw=Math.sin(idleTime*.42)*.09;
    const idlePitch=Math.sin(idleTime*.31+.8)*.03;
    const cursorYaw=lerp(.32,.20,work),cursorPitch=lerp(.16,.12,work);
    character.crestMaterial.emissiveIntensity=.12+Math.sin(idleTime*1.1)*.025;
    pose.current.yaw=lerp(pose.current.yaw,reduced?-.035:motion.current.x*cursorYaw-work*.12+idleYaw,k);
    pose.current.pitch=lerp(pose.current.pitch,reduced?0:motion.current.y*cursorPitch+work*.10+idlePitch,k);
    const head=character.bones.Head;
    head.quaternion.copy(character.rest.Head).premultiply(character.rest.Neck.clone().invert());
    head.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(pose.current.pitch,pose.current.yaw,0)));
    head.scale.setScalar(1.13);
    workstation.desk.position.y=-3.5+turn*3.5;
    workstation.screenDashboard.scale.setScalar(Math.max(.001,work));
    workstation.screenRows.forEach((row,i)=>{
      const fade=T.MathUtils.smoothstep(p,.31+i*.014,.53+i*.014);
      row.scale.x=lerp(row.scale.x,1-fade,k);
    });
    workstation.screenMaterial.emissive.copy(screenPalette[mode]).lerp(screenPalette[(mode+1)%screenPalette.length],work*.72);
    workstation.screenMaterial.emissiveIntensity=.62+work*.56;
    const orbit=Math.sin(T.MathUtils.smoothstep(p,.08,.58)*Math.PI);
    const cameraX=orbit*(mobile ? .24 : .92)+Math.sin(idleTime*.17)*.055*(1-work);
    const cameraY=mobile?3.62-turn*.18:3.58-turn*.65;
    const cameraZ=mobile?3.3-T.MathUtils.smoothstep(p,0,.18)*.25+T.MathUtils.smoothstep(p,.15,.55)*2.8:3.5-T.MathUtils.smoothstep(p,0,.18)*.7+T.MathUtils.smoothstep(p,.15,.55)*6.2;
    camera.position.set(cameraX,cameraY,cameraZ);
    camera.lookAt(mobile?-turn*.07:-turn*.10,mobile?3.60-turn*.18:3.55-turn*1.65,0);
    gl.domElement.dataset.headYaw=pose.current.yaw.toFixed(3);
    gl.domElement.dataset.cameraZ=camera.position.z.toFixed(3);
    gl.domElement.dataset.deskY=workstation.desk.position.y.toFixed(3);
    gl.domElement.dataset.progress=p.toFixed(3);
    if(!painted.current){painted.current=true;onReady();}
  });
  return <>
    <ambientLight intensity={.22}/>
    <hemisphereLight args={['#d8dcf0','#040509',.68]}/>
    <directionalLight position={[0,4.8,5.5]} intensity={3.2} color="#ffe7d7" castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.001} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={7} shadow-camera-bottom={-3}/>
    <directionalLight position={[-4,3.8,1]} intensity={1.35} color="#8fa9ff"/>
    <directionalLight position={[2,4.4,-3]} intensity={3.6} color="#b188ff"/>
    <group ref={group}><group ref={body} scale={2.2}><primitive object={character.scene} dispose={null}/></group><primitive object={workstation.desk} dispose={null}/></group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.2,0]} receiveShadow><planeGeometry args={[200,200]}/><shadowMaterial transparent opacity={.35}/></mesh>
  </>;
}
class SafeScene extends Component<{children:ReactNode;onFail:()=>void},{failed:boolean}>{
  state={failed:false};static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFail();}render(){return this.state.failed?null:this.props.children;}
}
export default function AvatarScene(props:Props){
  return <div className="studio-canvas" aria-hidden="true"><SafeScene onFail={props.onFail}><Canvas shadows dpr={[1,1.5]} frameloop={!props.active||props.reduced?'demand':'always'} camera={{position:[0,3.58,3.5],fov:32,near:.1,far:220}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}} onCreated={({gl})=>{gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;}}><Suspense fallback={null}><Portrait {...props}/></Suspense></Canvas></SafeScene></div>;
}
