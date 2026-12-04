import * as T from 'three';

type Point = [number, number, number];

// Rest-space costume for the existing Snow head. AvatarScene binds the group to Head.
export function createHood() {
  const hood = new T.Group();
  const graphite = new T.MeshStandardMaterial({color:'#131519', roughness:.61, metalness:.13, side:T.DoubleSide});
  const edge = new T.MeshStandardMaterial({color:'#282a2d', roughness:.48, metalness:.24, side:T.DoubleSide});
  const seal = new T.MeshStandardMaterial({color:'#090a0d', roughness:.82, side:T.DoubleSide});
  const lens = new T.MeshStandardMaterial({color:'#c1d9d5', emissive:'#95bcbb', emissiveIntensity:.34, roughness:.23, metalness:.24, side:T.DoubleSide});

  function shell(rows: Point[][], material: T.Material) {
    const width = rows[0].length;
    const indices: number[] = [];
    for (let r=1; r<rows.length; r++) {
      for (let i=0; i<width; i++) {
        const a=(r-1)*width+i, b=(r-1)*width+(i+1)%width;
        indices.push(a,b,a+width,b,b+width,a+width);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry,material);
    mesh.castShadow = true;
    hood.add(mesh);
  }

  // The lower edge follows the nose, rises above the mouth and drops along the jaw.
  function jaw(t: number) {
    return 1.488 + .11*Math.exp(-((t/.67)**4)) - .026*Math.exp(-((t/.16)**2));
  }
  const profile = [
    {y:0,rx:.116,rz:.151,nose:.057}, {y:.008,rx:.12,rz:.156,nose:.056},
    {y:1.617,rx:.14,rz:.157,nose:.034}, {y:1.657,rx:.145,rz:.151,nose:.011},
    {y:1.694,rx:.147,rz:.145,nose:0}, {y:1.733,rx:.136,rz:.137,nose:0},
    {y:1.761,rx:.114,rz:.12,nose:0}, {y:1.781,rx:.083,rz:.09,nose:0},
    {y:1.792,rx:.043,rz:.05,nose:0}, {y:1.795,rx:.001,rz:.001,nose:0},
  ];
  const rings = profile.map(({y,rx,rz,nose},r)=>Array.from({length:80},(_,i):Point=>{
    const t=-Math.PI+2*Math.PI*i/80;
    const front=Math.cos(t);
    return [rx*Math.sin(t),r<2?jaw(t)+y:y,
      .027+rz*front+nose*Math.exp(-((t/.29)**2))];
  }));
  shell(rings,graphite);

  for (const side of [-1,1]) {
    // Separate swept fins grow from the crown. The spine gives each tip two lit faces.
    const fin=(height:number,x:number,z:number,rx:number,rz:number):Point[]=>
      Array.from({length:12},(_,i)=>{
        const t=(i/12)*Math.PI*2;
        return [side*(x+rx*Math.cos(t)),height,z+rz*Math.sin(t)];
      });
    shell([fin(1.685,.102,.008,.043,.072),fin(1.726,.119,.001,.039,.065),
      fin(1.776,.131,-.016,.025,.048),fin(1.846,.144,-.036,.012,.026),
      fin(1.904,.15,-.052,.0008,.001)],graphite);

    // Low-relief patches conform to the dome, including the bridge of the nose.
    const front=(x:number)=>.029+.158*Math.sqrt(Math.max(.04,1-(x/.147)**2))
      +.027*Math.exp(-((x/.042)**2));
    function patch(points: [number,number][], material:T.Material, offset:number, relief:number) {
      const cx=points.reduce((n,p)=>n+p[0],0)/points.length;
      const cy=points.reduce((n,p)=>n+p[1],0)/points.length;
      const row=(scale:number,lift:number):Point[]=>points.map(([x,y])=>{
        const u=cx+(x-cx)*scale;
        return [side*u,cy+(y-cy)*scale,front(u)+offset+lift];
      });
      shell([row(1,0),row(.86,relief),row(.01,relief*1.12)],material);
    }
    patch([[.012,1.639],[.046,1.652],[.093,1.661],[.123,1.654],
      [.096,1.623],[.057,1.613],[.026,1.62]],seal,.004,.003);
    patch([[.023,1.633],[.063,1.642],[.112,1.655],[.089,1.635],
      [.061,1.627],[.039,1.627]],lens,.010,.003);
    patch([[.006,1.643],[.033,1.661],[.087,1.683],[.127,1.675],
      [.101,1.655],[.057,1.647],[.018,1.631]],graphite,.014,.006);
    patch([[.081,1.609],[.118,1.638],[.126,1.635],[.112,1.601],
      [.092,1.562],[.095,1.595]],edge,.002,.003);
  }
  return hood;
}
