import * as T from 'three';
import {createScreen} from './createScreen';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
type V=[number,number,number];
export function createWorkstation(){
  const desk=new T.Group(),geometries:T.BufferGeometry[]=[],materials:T.Material[]=[];
  const mat=(color:string,roughness=.5,metalness=0)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});materials.push(m);return m;};
  const black=mat('#0c0d12',.4),surface=mat('#1e202b',.5,.4),metal=mat('#626b80',.25,.8);
  const box=(m:T.Material,at:V,size:V,r=.03)=>{const g=new RoundedBoxGeometry(...size,1,r);geometries.push(g);const o=new T.Mesh(g,m);o.position.set(...at);o.castShadow=true;o.receiveShadow=true;desk.add(o);return o;};
  box(surface,[0,1.12,1.25],[3.25,.12,1.22],.05);
  for(const x of [-1.4,1.4])box(black,[x,.42,1.25],[.075,1.35,.85],.025);
  const screenStart=desk.children.length;
  box(black,[.1,1.8,1.56],[1.69,1.03,.095],.055);
  const screen=createScreen();
  const screenMaterial=new T.MeshBasicMaterial({map:screen.texture,toneMapped:false});
  const screenPlane=new T.PlaneGeometry(1.55,.88);
  geometries.push(screenPlane);materials.push(screenMaterial);
  const pixels=new T.Mesh(screenPlane,screenMaterial);
  pixels.position.set(.1,1.8,1.611);
  desk.add(pixels);
  const display=new T.Group();
  display.position.set(.1,1.8,1.56);
  desk.add(display);
  for(const part of desk.children.slice(screenStart,-1))display.attach(part);
  display.rotation.y=1.65;
  display.position.x=-.26;
  box(metal,[-.26,1.4,1.58],[.09,.48,.09],.02);box(black,[-.26,1.2,1.55],[.55,.045,.30],.02);
  box(black,[0,1.21,.8],[1.2,.055,.34],.02);
  const keyGeometry=new T.BoxGeometry(.068,.022,.048);
  geometries.push(keyGeometry);
  const keys=new T.InstancedMesh(keyGeometry,metal,40);
  const keyMatrix=new T.Matrix4();
  for(let i=0;i<keys.count;i++){
    keys.setMatrixAt(i,keyMatrix.makeTranslation(-.43+(i%10)*.095,1.245,.69+Math.floor(i/10)*.072));
  }
  desk.add(keys);
  box(black,[.76,1.25,.92],[.17,.08,.23],.06);
  box(black,[0,1.40,-.47],[1.08,1.24,.15],.15);box(black,[0,.9,0],[1.1,.13,.9],.05);
  const white=mat('#c5c6cf',.7);
  const mugGeo=new T.CylinderGeometry(.11,.095,.24,32);geometries.push(mugGeo);const mug=new T.Mesh(mugGeo,white);mug.position.set(1.18,1.3,1.26);desk.add(mug);
  const handleGeo=new T.TorusGeometry(.075,.018,8,24);geometries.push(handleGeo);const handle=new T.Mesh(handleGeo,white);handle.position.set(1.3,1.3,1.26);handle.rotation.y=Math.PI/2;desk.add(handle);
  desk.position.y=-3.5;
  return {desk,screenMaterial,selectScreen:screen.select,dispose:()=>{screen.texture.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
