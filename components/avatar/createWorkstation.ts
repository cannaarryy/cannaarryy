import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
type V=[number,number,number];
export function createWorkstation(){
  const desk=new T.Group(),geometries:T.BufferGeometry[]=[],materials:T.Material[]=[];
  const mat=(color:string,roughness=.5,metalness=0)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});materials.push(m);return m;};
  const black=mat('#0c0d12',.4),surface=mat('#1e202b',.5,.4),metal=mat('#626b80',.25,.8),accent=mat('#9a8bff',.4);
  const box=(m:T.Material,at:V,size:V,r=.03)=>{const g=new RoundedBoxGeometry(...size,4,r);geometries.push(g);const o=new T.Mesh(g,m);o.position.set(...at);o.castShadow=true;o.receiveShadow=true;desk.add(o);return o;};
  box(surface,[0,1.12,1.25],[3.25,.12,1.22],.05);
  for(const x of [-1.4,1.4])box(black,[x,.42,1.25],[.075,1.35,.85],.025);
  const monitor=box(black,[.1,1.8,1.56],[1.69,1.03,.095],.055);
  box(surface,[.1,1.79,1.607],[1.44,.78,.038],.045);
  for(let i=0;i<18;i++)box(black,[-.39+i*.058,2.095,1.630],[.034,.015,.006],.003);
  const screenMaterial=new T.MeshStandardMaterial({color:'#111726',emissive:'#4d4a84',emissiveIntensity:.7,roughness:.5});materials.push(screenMaterial);
  box(screenMaterial,[.1,1.8,1.632],[1.55,.88,.008],.02);
  const screenRows:T.Mesh[]=[];
  for(let i=0;i<7;i++)screenRows.push(box(i%3===0?accent:metal,[.4-(i%3)*.12,2.05-i*.075,1.64],[.40+(i%3)*.1,.015,.005],.002));
  const screenDashboard=new T.Group();screenDashboard.position.set(.1,1.8,1.64);desk.add(screenDashboard);
  const dashboardBox=(m:T.Material,x:number,y:number,w:number,h:number)=>{
    const item=box(m,[.1+x,1.8+y,1.646],[w,h,.006],.008);
    screenDashboard.attach(item);
    return item;
  };
  dashboardBox(black,-.52,0,.12,.58);
  for(const x of [-.25,.12,.49]){
    dashboardBox(surface,x,.20,.30,.22);
    dashboardBox(accent,x-.075,.21,.08,.025);
    dashboardBox(metal,x+.045,.21,.12,.018);
    dashboardBox(metal,x,.13,.22,.012);
    dashboardBox(metal,x,.08,.16,.012);
  }
  dashboardBox(surface,-.06,-.22,.72,.16);
  dashboardBox(accent,-.30,-.22,.13,.02);
  dashboardBox(metal,-.05,-.22,.28,.015);
  screenDashboard.scale.setScalar(.001);
  box(metal,[.1,1.4,1.58],[.09,.48,.09],.02);box(black,[.1,1.2,1.55],[.55,.045,.30],.02);
  box(black,[0,1.21,.8],[1.2,.055,.34],.02);
  for(let i=0;i<40;i++)box(i===12?accent:metal,[-.43+(i%10)*.095,1.245,.69+Math.floor(i/10)*.072],[.068,.022,.048],.005);
  box(black,[.76,1.25,.92],[.17,.08,.23],.06);
  box(black,[0,1.40,-.47],[1.08,1.24,.15],.15);box(black,[0,.9,0],[1.1,.13,.9],.05);
  const white=mat('#c5c6cf',.7);
  const mugGeo=new T.CylinderGeometry(.11,.095,.24,32);geometries.push(mugGeo);const mug=new T.Mesh(mugGeo,white);mug.position.set(1.18,1.3,1.26);desk.add(mug);
  const handleGeo=new T.TorusGeometry(.075,.018,8,24);geometries.push(handleGeo);const handle=new T.Mesh(handleGeo,white);handle.position.set(1.3,1.3,1.26);handle.rotation.y=Math.PI/2;desk.add(handle);
  monitor.userData.original=true;desk.position.y=-3.5;
  return {desk,screenMaterial,screenRows,screenDashboard,dispose:()=>{geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
