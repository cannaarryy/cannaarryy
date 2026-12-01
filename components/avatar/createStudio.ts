import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// All geometry is authored here. No imported avatar, textures, or third-party models.
type V = [number, number, number];
export function createStudio() {
  const studio = new T.Group(), person = new T.Group(), head = new T.Group(), desk = new T.Group();
  const materials: T.Material[] = [], geometries: T.BufferGeometry[] = [];
  const mat = (color:string, roughness=.65, metalness=0) => {
    const m=new T.MeshStandardMaterial({color,roughness,metalness}); materials.push(m); return m;
  };
  const skin=mat('#bd805f',.55), inner=mat('#995840'), lip=mat('#783f36'), hair=mat('#202628',.4);
  const jacket=mat('#bd7843',.85), seam=mat('#945735',.9);
  const shirt=mat('#172c2a',.9), pants=mat('#202830',.86), rubber=mat('#d6d4c7',.85);
  const white=mat('#eee9dc',.38), iris=mat('#52685b',.36), black=mat('#11171a',.27);
  const metal=mat('#8c9995',.32,.8), lime=mat('#d7fa6b',.4), deskMat=mat('#303e3c',.68);
  const mesh=(g:T.BufferGeometry,m:T.Material,parent:T.Object3D,at:V=[0,0,0],scale:V=[1,1,1])=>{
    geometries.push(g); const o=new T.Mesh(g,m); o.position.set(...at);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
  };
  const ell=(m:T.Material,p:T.Object3D,at:V,s:V)=>mesh(new T.SphereGeometry(1,40,28),m,p,at,s);
  const box=(m:T.Material,p:T.Object3D,at:V,size:V,r=.05)=>mesh(new RoundedBoxGeometry(...size,4,r),m,p,at);
  const line=(m:T.Material,p:T.Object3D,points:V[],radius=.012)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),32,radius,8,false),m,p);
  const capsule=(m:T.Material,p:T.Object3D,at:V,r:number,len:number)=>mesh(new T.CapsuleGeometry(r,len,8,24),m,p,at);
  studio.add(person,desk);
  person.add(head);head.position.set(0,2.48,0);
  // Sculpted silhouette: wide cheeks, tapered jaw, forehead, neck, ears.
  ell(skin,person,[0,2.37,0],[.22,.3,.22]);
  const faceGeometry=new T.SphereGeometry(1,64,48);
  const pos=faceGeometry.getAttribute('position');
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
    const jaw=1-.18*T.MathUtils.smoothstep(-y,.1,.95);
    pos.setXYZ(i,x*.61*jaw,y*.76,z*.51+(z>0?.035*Math.exp(-Math.pow((y+.22)*3,2)):0));
  }
  faceGeometry.computeVertexNormals();
  mesh(faceGeometry,skin,head,[0,.64,0]);
  for(const s of [-1,1]){
    ell(skin,head,[s*.61,.61,0],[.145,.225,.115]);
    ell(inner,head,[s*.663,.62,.074],[.065,.125,.049]);
    line(skin,head,[[s*.67,.69,.1],[s*.64,.72,.12],[s*.63,.59,.13]],.026);
    // Inset eyes, upper lids, iris, pupil, and tiny catchlights.
    ell(inner,head,[s*.236,.70,.443],[.199,.153,.069]);
    ell(white,head,[s*.236,.715,.474],[.167,.116,.048]);
    ell(iris,head,[s*.223,.715,.516],[.069,.079,.016]);
    ell(black,head,[s*.221,.716,.53],[.037,.049,.008]);
    ell(white,head,[s*.204,.75,.539],[.015,.018,.006]);
    line(skin,head,[[s*.08,.77,.49],[s*.22,.827,.5],[s*.38,.76,.46]],.025);
    line(hair,head,[[s*.08,.94,.46],[s*.23,.99,.47],[s*.39,.95,.415]],.041);
    // Fine circular glasses with temples, separate from the face.
    const pts:V[]=Array.from({length:65},(_,i)=>[s*.237+Math.cos(i/64*Math.PI*2)*.215,.713+Math.sin(i/64*Math.PI*2)*.175,.555]);
    line(black,head,pts,.019);
    line(black,head,[[s*.447,.76,.552],[s*.54,.76,.3],[s*.59,.7,.035]],.018);
    ell(inner,head,[s*.37,.43,.423],[.045,.02,.007]);
  }
  line(metal,head,[[-.024,.72,.565],[0,.75,.584],[.024,.72,.565]],.018);
  // Nose bridge and soft tip, nostrils, smile and lower lip.
  ell(skin,head,[0,.62,.487],[.09,.19,.09]);
  ell(skin,head,[0,.495,.572],[.127,.095,.105]);
  ell(inner,head,[-.072,.45,.587],[.025,.014,.017]);ell(inner,head,[.072,.45,.587],[.025,.014,.017]);
  line(lip,head,[[-.19,.28,.465],[-.10,.248,.497],[0,.24,.509],[.10,.257,.494],[.19,.296,.459]],.018);
  line(skin,head,[[-.11,.212,.48],[0,.197,.496],[.1,.222,.478]],.021);
  // A continuous swept scalp surface, with a shaped hairline and fine ridges.
  const hairVertices:number[]=[],hairIndices:number[]=[],rows=40,cols=80;
  for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
    const phi=col/cols*Math.PI*2,front=Math.max(0,Math.sin(phi));
    const theta=row/rows*(1.85-front*.42+Math.cos(phi)*.08);
    const ridge=.004*Math.cos(phi*16+theta*5)*Math.sin(theta);
    const x=Math.sin(theta)*Math.cos(phi)*(.64+ridge);
    const z=Math.sin(theta)*Math.sin(phi)*(.55+ridge)-.035;
    const y=1.00+Math.cos(theta)*.51+front*.12*Math.sin(theta)*(.5+.5*Math.cos(phi+.8));
    hairVertices.push(x,y,z);
    if(row<rows&&col<cols){const a=row*(cols+1)+col,b=a+cols+1;hairIndices.push(a,a+1,b,b,a+1,b+1);}
  }
  const scalp=new T.BufferGeometry();scalp.setAttribute('position',new T.Float32BufferAttribute(hairVertices,3));scalp.setIndex(hairIndices);scalp.computeVertexNormals();
  mesh(scalp,hair,head);
  for(const s of [-1,1])ell(hair,head,[s*.53,.85,-.055],[.075,.26,.27]);
  const earRing=mesh(new T.TorusGeometry(.065,.012,8,24),metal,head,[-.67,.43,.045]);earRing.rotation.y=.3;
  // Tailored overshirt, tee, collar, placket, pockets, stitching and buttons.
  const profile=[[0,1.01],[.45,1.01],[.58,1.09],[.63,1.4],[.65,1.86],[.66,2.04],[.53,2.18],[.32,2.29],[.21,2.30],[0,2.30]];
  const torsoCurve=new T.CatmullRomCurve3(profile.map(([r,y])=>new T.Vector3(r,y,0)));
  mesh(new T.LatheGeometry(torsoCurve.getPoints(100).map(v=>new T.Vector2(Math.max(0,v.x),v.y)),64),jacket,person,[0,0,0],[1,1,.62]);
  ell(shirt,person,[0,2.13,.37],[.275,.24,.049]);
  box(shirt,person,[0,1.62,.393],[.18,.92,.035],.015);
  for(const s of [-1,1]){
    const lapel=new T.Shape();lapel.moveTo(0,.1);lapel.lineTo(s*.19,.01);lapel.lineTo(s*.14,-.24);lapel.lineTo(-s*.045,-.04);lapel.closePath();
    mesh(new T.ExtrudeGeometry(lapel,{depth:.025,bevelEnabled:true,bevelThickness:.012,bevelSize:.014,bevelSegments:3,steps:1}),jacket,person,[s*.15,2.18,.40]);
    line(seam,person,[[s*.32,1.94,.39],[s*.52,1.91,.37],[s*.5,1.65,.39],[s*.33,1.64,.405],[s*.32,1.94,.39]],.009);
    box(jacket,person,[s*.415,1.92,.403],[.22,.074,.025],.013);
    line(seam,person,[[s*.55,1.12,.28],[s*.48,1.07,.33],[s*.23,1.07,.37]],.008);
  }
  for(let i=0;i<5;i++)ell(metal,person,[.075,2.04-i*.205,.421],[.018,.018,.009]);
  line(seam,person,[[.11,2.09,.414],[.12,1.6,.416],[.12,1.11,.36]],.006);
  const badge=box(shirt,person,[-.42,1.86,.427],[.12,.12,.012],.012);badge.rotation.z=.12;
  line(lime,person,[[-.45,1.85,.442],[-.42,1.89,.442],[-.39,1.85,.442]],.007);
  const arms:T.Group[]=[], forearms:T.Group[]=[];
  for(const s of [-1,1]){
    const arm=new T.Group();arm.position.set(s*.73,2.08,0);arm.rotation.z=s*.13;person.add(arm);arms.push(arm);
    capsule(jacket,arm,[0,-.29,0],.213,.43);
    const forearm=new T.Group();forearm.position.set(0,-.62,0);arm.add(forearm);forearms.push(forearm);
    capsule(jacket,forearm,[0,-.24,0],.178,.32);
    const cuff=box(seam,forearm,[0,-.45,0],[.32,.11,.31],.04);cuff.rotation.z=s*.06;
    ell(skin,forearm,[0,-.62,.015],[.145,.20,.09]);
    ell(skin,forearm,[-s*.12,-.57,.06],[.06,.12,.057]);
    for(let i=0;i<3;i++)line(inner,forearm,[[s*(.035+i*.03),-.68,.098],[s*(.035+i*.03),-.76,.075]],.003);
    line(seam,arm,[[s*.15,-.11,.10],[s*.17,-.35,.10],[s*.13,-.52,.1]],.007);
  }
  // Seated lower body and studio chair, visible in the wide shots.
  box(pants,person,[0,.96,-.02],[1.04,.34,.65],.15);
  for(const s of [-1,1]){
    const thigh=capsule(pants,person,[s*.29,.83,.43],.24,.57);thigh.rotation.x=Math.PI/2;
    capsule(pants,person,[s*.30,.37,.87],.185,.53);
    box(shirt,person,[s*.3,-.03,1.02],[.43,.24,.69],.10);
    box(rubber,person,[s*.3,-.14,1.045],[.45,.075,.71],.035);
    for(let i=0;i<3;i++)box(rubber,person,[s*.3,.09,.96+i*.07],[.22,.015,.022],.006);
  }
  box(shirt,person,[0,1.55,-.49],[1.14,1.22,.17],.16);
  box(shirt,person,[0,.8,-.01],[1.12,.14,.95],.07);
  mesh(new T.CylinderGeometry(.065,.065,.63,20),metal,person,[0,.4,-.17]);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;line(metal,person,[[0,.17,-.17],[Math.cos(a)*.5,.1,Math.sin(a)*.5-.17]],.028);ell(black,person,[Math.cos(a)*.5,.055,Math.sin(a)*.5-.17],[.07,.07,.07]);}
  // Workstation is independent so it can enter and orbit with the camera.
  box(deskMat,desk,[0,1.12,1.25],[3.25,.12,1.22],.05);
  for(const x of [-1.4,1.4])box(black,desk,[x,.42,1.25],[.075,1.35,.85],.025);
  const monitor=new T.Group();desk.add(monitor);monitor.position.set(.10,1.8,1.56);monitor.rotation.y=Math.PI;
  box(black,monitor,[0,0,0],[1.69,1.03,.095],.055);
  const screenMaterial=new T.MeshStandardMaterial({color:'#162e2c',emissive:'#315653',emissiveIntensity:.6,roughness:.5});materials.push(screenMaterial);
  box(screenMaterial,monitor,[0,0,.053],[1.55,.88,.012],.02);
  for(let i=0;i<7;i++)box(i%3===0?lime:metal,monitor,[-.3+(i%3)*.12,.25-i*.075,.065],[.40+(i%3)*.1,.015,.005],.002);
  box(metal,desk,[.1,1.4,1.58],[.09,.48,.09],.02);
  box(black,desk,[.1,1.2,1.55],[.55,.045,.30],.02);
  box(black,desk,[0,1.21,.80],[1.2,.055,.34],.02);
  for(let i=0;i<40;i++)box(i===12?lime:metal,desk,[-.43+(i%10)*.095,1.245,.69+Math.floor(i/10)*.072],[.068,.022,.048],.005);
  ell(black,desk,[.52,1.24,1.02],[.10,.06,.15]);
  mesh(new T.CylinderGeometry(.11,.095,.24,32),rubber,desk,[1.15,1.3,1.31]);
  const handle=mesh(new T.TorusGeometry(.075,.018,8,24),rubber,desk,[1.27,1.3,1.31]);handle.rotation.y=Math.PI/2;
  mesh(new T.CylinderGeometry(.17,.13,.23,32),deskMat,desk,[-1.2,1.3,1.5]);
  for(let i=0;i<7;i++){const a=i*2.4;const leaf=ell(lime,desk,[-1.2+Math.cos(a)*.09,1.50+(i%3)*.08,1.5+Math.sin(a)*.08],[.045,.18,.018]);leaf.rotation.z=Math.cos(a)*.5;leaf.rotation.y=a;}
  desk.position.y=-3.5;
  return {studio,person,head,desk,arms,forearms,screenMaterial,dispose:()=>{geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
