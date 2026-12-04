'use client';
/* Three.js owns a mutable scene graph; frame updates deliberately mutate its objects. */
/* eslint-disable react-hooks/immutability */
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {useGLTF} from '@react-three/drei';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {Component,Suspense,useEffect,useMemo,useRef,type ReactNode,type RefObject} from 'react';
import * as T from 'three';
import {createStudioReflection} from './createStudioReflection';
import {createHood} from './createHood';
import {createWorkstation} from './createWorkstation';

type Motion={progress:number;x:number;y:number};
type Props={motion:RefObject<Motion>;mode:number;active:boolean;onReady:()=>void;onFail:()=>void};
const Y=new T.Vector3(0,1,0);
function Portrait({motion,mode,onReady,onFail}:Omit<Props,'active'>){
  const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
  const gltf=useGLTF(base+'/avatar/snow-web.glb',base+'/draco/');
  const character=useMemo(()=>{
    const scene=clone(gltf.scene);scene.updateMatrixWorld(true);
    const bones:Record<string,T.Bone>={},rest:Record<string,T.Quaternion>={};
    const detailGeometries:T.BufferGeometry[]=[];
    scene.traverse(o=>{
      if(o instanceof T.Bone){bones[o.name]=o;rest[o.name]=o.getWorldQuaternion(new T.Quaternion());}
      if(o instanceof T.Mesh){
        o.castShadow=true;o.receiveShadow=true;
        if(o.name.startsWith('Pleated')){
          // Lift the mantle clear of the moving upper-arm sleeves.
          const cloth=o.geometry.clone();
          const positions=cloth.getAttribute('position');
          for(let i=0;i<positions.count;i++){
            const x=positions.getX(i), y=positions.getY(i);
            const hem=1-T.MathUtils.smoothstep(y,.62,.87);
            const sweep=Math.atan2(x,-positions.getZ(i));
            const scallop=.095*hem*Math.pow(Math.abs(Math.cos(sweep*7)),.72);
            const shoulder=T.MathUtils.smoothstep(Math.abs(x),.08,.22)*T.MathUtils.smoothstep(y,1.26,1.38);
            positions.setXYZ(i,x*(1+.22*shoulder+.12*hem),y+.035*shoulder-scallop,positions.getZ(i)*(1+.12*shoulder));
          }
          cloth.computeVertexNormals();
          o.geometry=cloth;detailGeometries.push(cloth);
        }
        const old=o.material as T.MeshStandardMaterial;
        if(!Array.isArray(old)){
          const mat=old.clone();mat.envMapIntensity=.6;
          if(old.name==='Cape - midnight twill'){mat.color.set('#0d0e10');mat.roughness=.94;mat.metalness=.02;}
          if(old.name==='Armor - ballistic graphite'){mat.color.set('#191b1e');mat.roughness=.36;mat.metalness=.52;}
          if(old.name==='Snow_Shirt'){mat.color.set('#111214');mat.roughness=.78;}
          if(old.name==='Snow_BodySkin'){mat.color.set('#151618');mat.roughness=.86;}
          if(old.name==='Snow_Skin'){mat.color.setRGB(1.38,1.26,1.16);mat.roughness=.72;mat.metalness=0;}
          if(old.name==='Snow_Lips'){mat.color.set('#714141');mat.roughness=.74;}
          if(old.name==='Snow_Eyes')mat.roughness=.17;
          o.material=mat;
        }
      }
    });
    const hood=createHood();
    scene.add(hood);
    bones.Head.attach(hood);
    hood.traverse(part=>{if(part instanceof T.Mesh)detailGeometries.push(part.geometry);});
    const plateMaterial=new T.MeshStandardMaterial({color:'#25272a',metalness:.52,roughness:.38,side:T.DoubleSide});
    const inlayMaterial=new T.MeshStandardMaterial({color:'#414347',metalness:.58,roughness:.34,side:T.DoubleSide});
    const grooveMaterial=new T.MeshStandardMaterial({color:'#141517',metalness:.42,roughness:.48,side:T.DoubleSide});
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
      bones.Chest.attach(mesh);
    };
    const plateOutline:[number,number][]=[
      [-.028,.018],[.032,.053],[.103,.045],[.132,.014],[.107,-.015],[.027,-.045],[-.024,-.024]
    ];
    const plateInlay:[[number,number],[number,number],[number,number],[number,number]]=[
      [.033,.043],[.099,.036],[.112,.022],[.057,.029]
    ];
    const plateGrooves:[number,number][][]=[
      [[.041,.014],[.056,.02],[.054,.015],[.04,.009]],
      [[.037,.001],[.052,.007],[.05,.002],[.036,-.004]]
    ];
    for(const side of [-1,1] as const){
      addPlate(side,plateOutline,plateMaterial,.012);
      addPlate(side,plateInlay,inlayMaterial,.003,1.37,.172);
      plateGrooves.forEach(points=>addPlate(side,points,grooveMaterial,.002,1.37,.172));
    }
    // Three overlapping, brushed lamellae follow the rib cage below the collar.
    for(const side of [-1,1] as const){
      for(let i=0;i<3;i++){
        addPlate(side,[[.002,.015],[.092,.031],[.105,.012],[.056,-.009],[.002,-.016]],
          i%2===0?plateMaterial:grooveMaterial,.006,1.306-i*.028,.146-i*.003);
      }
    }
    const belt=new T.Group();
    const bandGeometry=new T.CylinderGeometry(1,1,1,40);
    detailGeometries.push(bandGeometry);
    const band=new T.Mesh(bandGeometry,grooveMaterial);
    band.position.set(0,.985,.012);band.scale.set(.151,.04,.116);
    belt.add(band);
    const pocketGeometry=new T.BoxGeometry(.045,.054,.03);
    detailGeometries.push(pocketGeometry);
    const beltMetal=new T.MeshStandardMaterial({color:'#937958',metalness:.5,roughness:.48});
    for(const angle of [-1.25,-.78,-.40,0,.40,.78,1.25]){
      const pocket=new T.Mesh(pocketGeometry,beltMetal);
      pocket.position.set(.147*Math.sin(angle),.984,.014+.117*Math.cos(angle));
      pocket.rotation.y=angle;
      if(angle===0)pocket.scale.set(1.3,.73,.85);
      belt.add(pocket);
    }
    scene.add(belt);bones.Root.attach(belt);
    // The swept fins ride the forearm bones in both the standing and seated poses.
    for(const [side,joint] of [[1,'ForearmL'],[-1,'ForearmR']] as const){
      const guards=new T.Group();
      for(let i=0;i<3;i++){
        const x=.49+i*.045;
        const fin=new T.Shape();
        fin.moveTo(0,0);fin.lineTo(.027,.001);fin.lineTo(-.013,.075-i*.012);fin.closePath();
        const geometry=new T.ExtrudeGeometry(fin,{depth:.009,bevelEnabled:false});
        geometry.rotateX(-Math.PI/2);geometry.scale(side,1,1);
        detailGeometries.push(geometry);
        const mesh=new T.Mesh(geometry,plateMaterial);
        mesh.position.set(side*x,1.346,-.043);guards.add(mesh);
      }
      scene.add(guards);bones[joint].attach(guards);
    }
    return {scene,bones,rest,detailGeometries};
  },[gltf.scene]);
  const workstation=useMemo(()=>createWorkstation(),[]);
  const group=useRef<T.Group>(null),body=useRef<T.Group>(null),painted=useRef(false);
  const pose=useRef({yaw:0,pitch:0,work:-1,progress:-1});
  const slowFrames=useRef(0);
  const headRest=useMemo(()=>character.rest.Neck.clone().invert().multiply(character.rest.Head),[character]);
  const headRotation=useMemo(()=>new T.Quaternion(),[]);
  const headAngles=useMemo(()=>new T.Euler(),[]);
  const {size,gl,invalidate,scene}=useThree();
  useEffect(()=>{
    const reflection=createStudioReflection();
    scene.environment=reflection;
    scene.environmentIntensity=.78;
    return ()=>{scene.environment=null;reflection.dispose();};
  },[scene]);
  const mobile=size.width<760;
  useEffect(()=>{
    const lost=(e:Event)=>{e.preventDefault();onFail();};
    gl.domElement.addEventListener('webglcontextlost',lost);
    return()=>gl.domElement.removeEventListener('webglcontextlost',lost);
  },[gl,onFail]);
  useEffect(()=>{
    gl.shadowMap.enabled=!mobile;
    gl.shadowMap.autoUpdate=false;
    gl.shadowMap.needsUpdate=!mobile;
    slowFrames.current=0;
    gl.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1:1.25));
    invalidate();
  },[size,invalidate,gl,mobile]);
  useEffect(()=>{workstation.selectScreen(mode);invalidate();},[workstation,mode,invalidate]);
  useEffect(()=>()=>{workstation.dispose();character.detailGeometries.forEach(geometry=>geometry.dispose());character.scene.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material))o.material.dispose();});},[workstation,character]);
  useFrame(({camera,clock},delta)=>{
    if(!group.current||!body.current)return;
    // Reduce only the drawing buffer after sustained slow frames. Text stays at native resolution.
    slowFrames.current=delta>.05 ? slowFrames.current+1 : 0;
    if(slowFrames.current>=10){
      const density=gl.getPixelRatio();
      if(density>.75)gl.setPixelRatio(Math.max(.75,density-.25));
      slowFrames.current=0;
    }
    const p=motion.current.progress;
    const turn=T.MathUtils.smoothstep(p,.035,.43),work=T.MathUtils.smoothstep(p,.30,.68);
    const monitor=T.MathUtils.smoothstep(p,.68,1);
    const k=mobile?1:1-Math.exp(-delta*6),lerp=T.MathUtils.lerp;
    group.current.position.x=mobile?turn*.25:-turn*1.23;
    const idleTime=clock.elapsedTime;
    const idleTurn=Math.sin(idleTime*.24)*.045*(1-work);
    group.current.rotation.y=-.29+turn*.42-work*1.02+idleTurn;
    const breath=Math.sin(idleTime*1.45);
    body.current.position.y=-work*.88+breath*.009;
    character.bones.Chest.scale.set(1+breath*.007,1+breath*.006,1+breath*.014);
    body.current.position.z=work*.30;
    body.current.scale.setScalar(2.2);
    if(work!==pose.current.work){
      pose.current.work=work;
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
    }
    const idleYaw=Math.sin(idleTime*.42)*.09;
    const idlePitch=Math.sin(idleTime*.31+.8)*.03;
    const cursorYaw=lerp(.32,.20,work),cursorPitch=lerp(.16,.12,work);
    pose.current.yaw=lerp(pose.current.yaw,motion.current.x*cursorYaw-work*.12+idleYaw,k);
    pose.current.pitch=lerp(pose.current.pitch,motion.current.y*cursorPitch+work*.10+idlePitch,k);
    const head=character.bones.Head;
    head.quaternion.copy(headRest).multiply(headRotation.setFromEuler(headAngles.set(pose.current.pitch,pose.current.yaw,0)));
    head.scale.setScalar(1.035);
    if(p!==pose.current.progress){
      gl.shadowMap.needsUpdate=!mobile;
      pose.current.progress=p;
    }
    workstation.desk.visible=turn>.01;
    workstation.desk.position.y=-3.5+turn*3.5;
    workstation.screenMaterial.color.setScalar(.32+work*.68);
    const orbit=Math.sin(T.MathUtils.smoothstep(p,.08,.58)*Math.PI);
    const cameraX=orbit*(mobile ? .24 : .92)+Math.sin(idleTime*.17)*.055*(1-work);
    const cameraY=mobile?3.62-turn*.18:3.58-turn*.65;
    const cameraZ=mobile?3.3-T.MathUtils.smoothstep(p,0,.18)*.25+T.MathUtils.smoothstep(p,.15,.55)*3.65:3.5-T.MathUtils.smoothstep(p,0,.18)*.7+T.MathUtils.smoothstep(p,.15,.55)*6.2;
    camera.position.set(cameraX-monitor*(mobile ? .42 : .8),cameraY-monitor*.64,cameraZ-monitor*(mobile ? .42 : 1.6));
    camera.lookAt(mobile?-turn*.61:-turn*.42,mobile?3.55-turn*1.47:3.55-turn*1.65,0);
    gl.domElement.dataset.chestScale=character.bones.Chest.scale.z.toFixed(4);
    gl.domElement.dataset.turn=group.current.rotation.y.toFixed(3);
    gl.domElement.dataset.headYaw=pose.current.yaw.toFixed(3);
    gl.domElement.dataset.cameraZ=camera.position.z.toFixed(3);
    gl.domElement.dataset.deskY=workstation.desk.position.y.toFixed(3);
    gl.domElement.dataset.progress=p.toFixed(3);
    if(!painted.current){painted.current=true;onReady();}
  });
  return <>
    <ambientLight intensity={.22}/>
    <hemisphereLight args={['#d9dfe8','#17191c',.76]}/>
    <directionalLight position={[-2.8,5.2,4.8]} intensity={2.75} color="#eceff3" castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.001} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={7} shadow-camera-bottom={-3}/>
    <directionalLight position={[-4,3.8,1]} intensity={1.05} color="#aebed4"/>
    <directionalLight position={[2,4.4,-3]} intensity={3.1} color="#cbd9ed"/>
    <group ref={group}><group ref={body} scale={2.2}><primitive object={character.scene} dispose={null}/></group><primitive object={workstation.desk} dispose={null}/></group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.2,0]} receiveShadow><planeGeometry args={[200,200]}/><shadowMaterial transparent opacity={.35}/></mesh>
  </>;
}
class SafeScene extends Component<{children:ReactNode;onFail:()=>void},{failed:boolean}>{
  state={failed:false};static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFail();}render(){return this.state.failed?null:this.props.children;}
}
export default function AvatarScene(props:Props){
  return <div className="studio-canvas" aria-hidden="true"><SafeScene onFail={props.onFail}><Canvas shadows dpr={[1,1.5]} frameloop={props.active?'always':'demand'} camera={{position:[0,3.58,3.5],fov:32,near:.1,far:220}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}} onCreated={({gl})=>{gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;}}><Suspense fallback={null}><Portrait {...props}/></Suspense></Canvas></SafeScene></div>;
}
