'use strict';
(()=>{
const $=id=>document.getElementById(id);
let renderer;
try{
  if(!window.THREE || THREE.REVISION!=='128') throw Error('Three.js r128 required');
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
}catch(e){$('failure').style.display='flex';console.error(e);return}
const T=THREE, PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>(t=clamp(t,0,1),t*t*(3-2*t)), diff=(a,b)=>1-Math.exp(-a*b);
let seed=10777;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const random=(a,b)=>mix(a,b,rnd()),pick=a=>a[Math.floor(rnd()*a.length)];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.09,460);
const surface=renderer.domElement;
document.body.insertBefore(surface,$('hud'));
surface.setAttribute('aria-label','積木樂園警車追逐賽');
renderer.outputEncoding=T.sRGBEncoding;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const UP=V(0,1,0), white=0xF8F9FA,blue=0x1D4ED8,gold=0xFFB703,coal=0x2B2D42,red=0xFF2A2A,azure=0x1D8CF8;
const black=0x172338,light=0xeaf7ff,steel=0x8da8bf,chrome=0xc1d4df,sky=0x4acfff,leaf=0x29a966,grass=0x63c85c,orange=0xff781c,lemon=0xffd126,teal=0x13c6c0,pink=0xfb4d8e,purple=0x8b57ef;
const bricks=[red,orange,gold,leaf,azure,blue,teal], jewels=[0x00dcff,0xff3693,0xffc30a,0x9652ff,0x1fee97];
const srgb=c=>new T.Color(c).convertSRGBToLinear();
const matCache=new Map(),geoCache=new Map();
function paint(c){
  if(c&&c.isMaterial)return c;
  if(!matCache.has(c))matCache.set(c,new T.MeshStandardMaterial({color:srgb(c),flatShading:true,roughness:.59,metalness:.035}));
  return matCache.get(c)
}
function glowing(c,k=.5){return new T.MeshStandardMaterial({color:srgb(c),emissive:srgb(c),emissiveIntensity:k,flatShading:true,roughness:.3})}
function glass(c,opacity,bright=0){return new T.MeshStandardMaterial({color:srgb(c),emissive:srgb(c),emissiveIntensity:bright,roughness:.25,transparent:true,opacity,depthWrite:false,flatShading:true})}
function basic(c,opacity=1){return new T.MeshBasicMaterial({color:srgb(c),opacity,transparent:opacity<1,depthWrite:opacity>=1})}
function cached(key,build){if(!geoCache.has(key))geoCache.set(key,build());return geoCache.get(key)}
function group(parent,x=0,y=0,z=0){let g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g}
function mesh(p,g,c,x=0,y=0,z=0,shadow=true){
  const m=new T.Mesh(g,paint(c));if(p)p.add(m);m.position.set(x,y,z);m.castShadow=shadow&&!m.material.transparent;m.receiveShadow=!m.material.transparent;return m
}
const unitBox=new T.BoxGeometry(1,1,1);
function box(p,c,w,h,d,x=0,y=0,z=0,round=0,shadow=true){
  if(round<=.001||Math.min(w,h,d)<.056){let m=mesh(p,unitBox,c,x,y,z,shadow);m.scale.set(w,h,d);return m}
  const r=Math.min(round,w*.49,h*.49,d*.49);
  const g=cached([w,h,d,r].join('/'),()=>{
    let g=new T.BoxGeometry(w,h,d,3,3,3),a=g.attributes.position;
    const inner=V(w/2-r,h/2-r,d/2-r),v=V(),n=V(),q=V();
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i);
      for(const k of ['x','y','z'])if(Math.abs(v[k])<[w,h,d]['xyz'.indexOf(k)]*.45)v[k]=Math.sign(v[k])*inner[k];
      q.copy(v).clamp(inner.clone().negate(),inner);
      n.copy(v).sub(q).normalize();v.copy(q).addScaledVector(n,r);
      a.setXYZ(i,v.x,v.y,v.z)
    }
    g.computeVertexNormals();return g
  });
  return mesh(p,g,c,x,y,z,shadow)
}
function cyl(p,c,rt,rb,h,x,y,z,n=12,shadow=true){
  let g=cached('c'+[rt/rb,n].join('/'),()=>new T.CylinderGeometry(rt/rb,1,1,n));
  let m=mesh(p,g,c,x,y,z,shadow);m.scale.set(rb,h,rb);return m
}
function ball(p,c,x,y,z,w,h=w,d=w,detail=0,shadow=true){
  const m=mesh(p,cached('ball'+detail,()=>new T.IcosahedronGeometry(1,detail)),c,x,y,z,shadow);m.scale.set(w,h,d);return m
}
function stud(p,c,x,y,z,r=.16,h=.11){return cyl(p,c,r*.96,r,h,x,y+h*.48,z,12,false)}
function toyBrick(p,c,w,h,d,x,y,z,r=.25){
  const b=box(p,c,w,h,d,x,y,z,.055);
  const nx=Math.min(7,Math.max(1,Math.floor(w/(r*3.2)))),nz=Math.min(6,Math.max(1,Math.floor(d/(r*3.2))));
  for(let i=0;i<nx;i++)for(let k=0;k<nz;k++)stud(p,c,x+w*((i+.5)/nx-.5),y+h*.5,z+d*((k+.5)/nz-.5),r,r*.55);
  return b
}
function shape3(p,coords,depth,c,x,y,z,b=.025){
  let s=new T.Shape();coords.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));s.closePath();
  let g=new T.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:b>0,bevelSegments:1,bevelThickness:b,bevelSize:b});
  g.translate(0,0,-depth*.5);return mesh(p,g,c,x,y,z)
}
function star(p,c,x,y,z,r){
  let a=[];for(let i=0;i<10;i++){let k=i*PI/5,rr=r*(i%2?.53:1);a.push([sin(k)*rr,cos(k)*rr])}
  return shape3(p,a,.02,c,x,y,z,.008)
}
function bar(p,c,a,b,r,n=10){let v=b.clone().sub(a),m=cyl(p,c,r,r,v.length(),0,0,0,n);m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(UP,v.normalize());return m}
function torus(p,c,r,t,x,y,z,n=24){return mesh(p,cached('o'+[r,t,n],()=>new T.TorusGeometry(r,t,6,n)),c,x,y,z)}
// 合併同一座模型內的固定零件，保留每個面的色彩與陰影。
const bakedMats=new Map();
function bake(root,cell=0){
  root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),sets=new Map(),old=[];
  root.traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh||m.material.transparent||!m.material.isMeshStandardMaterial||m.material.emissive.getHex()!==0||(!cell&&m.material.vertexColors))return;
    const e=m.matrixWorld.elements;
    const cellIndex=cell?Math.floor((e[12]+80)/cell)+Math.floor((e[14]+80)/cell)*12:0;
    const k=+m.castShadow+2*(+m.receiveShadow)+cellIndex*4;
    if(!sets.has(k))sets.set(k,[]);sets.get(k).push(m);old.push(m)
  });
  for(const [k,ms] of sets){
    let count=0,ic=0;
    for(const m of ms){const g=m.geometry;count+=g.attributes.position.count;ic+=g.index?g.index.count:g.attributes.position.count}
    const pos=new Float32Array(count*3),norm=new Float32Array(count*3),col=new Float32Array(count*3),ids=count>65534?new Uint32Array(ic):new Uint16Array(ic);
    let ip=0,ii=0;const M=new T.Matrix4(),N=new T.Matrix3(),v=V();
    for(const m of ms){
      M.multiplyMatrices(inv,m.matrixWorld);N.getNormalMatrix(M);
      const {position:a,normal:n,color:attr}=m.geometry.attributes,ix=m.geometry.index,c=m.material.color;
      for(let i=0;i<(ix?ix.count:a.count);i++)ids[ii++]=ip+(ix?ix.getX(i):i);
      for(let i=0;i<a.count;i++,ip++){
        v.fromBufferAttribute(a,i).applyMatrix4(M).toArray(pos,ip*3);v.fromBufferAttribute(n,i).applyNormalMatrix(N).toArray(norm,ip*3);if(attr)v.fromBufferAttribute(attr,i).toArray(col,ip*3);else c.toArray(col,ip*3)
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(norm,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(ids,1));
    if(!bakedMats.has(k&3))bakedMats.set(k&3,new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.59,metalness:.035}));
    let out=mesh(root,g,bakedMats.get(k&3));out.castShadow=!!(k&1);out.receiveShadow=!!(k&2)
  }
  for(let m of old)m.parent.remove(m);
  if(cell){
    function prune(g){
      for(let i=g.children.length-1;i>=0;i--){
        const part=g.children[i];if(!part.isGroup)continue;
        prune(part);if(!part.children.length)g.remove(part)
      }
    }
    prune(root)
  }
  return root
}
// 白晝打光與遠景
scene.add(new T.AmbientLight(0xfffaf3,.23));
scene.add(new T.HemisphereLight(0xe6f7ff,0xffe0cd,.42));
const sun=new T.DirectionalLight(0xfff3da,.74);
sun.position.set(-36,69,32);sun.castShadow=true;
const sh=sun.shadow;sh.mapSize.set(2048,2048);
Object.assign(sh.camera,{left:-65,right:65,bottom:-61,top:61,near:1,far:178});sh.camera.updateProjectionMatrix();
sh.normalBias=.032;sh.bias=-.00016;sh.radius=2;scene.add(sun);
scene.background=srgb(0xb6edff);scene.fog=new T.Fog(srgb(0xd0f5ff),32,108);
const skyDome=new T.Mesh(new T.SphereGeometry(320,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{},
  vertexShader:'varying vec3 vDir; void main(){vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);}',
  fragmentShader:'varying vec3 vDir;void main(){ float h=normalize(vDir).y;vec3 low=vec3(.86,.97,1.);vec3 zenith=vec3(.17,.68,.99);gl_FragColor=vec4(mix(low,zenith,pow(smoothstep(-.09,.58,h),.56)),1.);}'
}));skyDome.renderOrder=-10;skyDome.frustumCulled=false;scene.add(skyDome);
const far=group(scene);
for(let i=0;i<36;i++){
  let a=TAU*i/36,r=random(80,100),s=random(8,18),y=random(5,19);
  ball(far,pick([0x5edbb3,0x80e7c2,0x65cfac,0x5ec6b3]),r*sin(a),-7,r*cos(a),s,y,s,1,false);
  if(i%2===0){
    const cl=group(far,sin(a)*73,random(8,18),cos(a)*73);cl.rotation.y=a;
    for(const [x,h,w] of [[-5,0,4],[-1,1.3,4.7],[3,0,3.5],[6,-.4,2]])ball(cl,0xffffff,x,h,0,w,w*.72,w*.84,1,false)
  }
}
bake(far);
const table=mesh(scene,new T.PlaneGeometry(550,550),basic(0xb7e8fa),0,-1.85,0,false);table.rotation.x=-PI/2;
table.material.fog=true;
const matGrid=new T.ShaderMaterial({
  uniforms:{amount:{value:0}},transparent:true,depthWrite:false,
  vertexShader:'varying vec3 p; void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec3 p;uniform float amount;void main(){vec2 q=abs(p.xz-vec2(.34,-.36))-vec2(52.,35.);float d=length(max(q,vec2(0.)))-4.;vec2 uv=abs(fract(p.xz/3.5)-.5);float g=1.-smoothstep(.004,.024,min(uv.x,uv.y));float shade=1.-smoothstep(-.9,3.6,d);gl_FragColor=vec4(mix(vec3(.88,.98,1.),vec3(.19,.43,.62),shade),(.26+.38*g+.07*shade)*amount);}'
});
const grid=mesh(scene,new T.PlaneGeometry(550,550),matGrid,0,-1.823,0,false);
grid.rotation.x=-PI/2;
const layout=group(scene),earth=group(layout),decor=group(layout);
const W=112,D=78;
function plate(w,d,b,h,y,c){
  const s=new T.Shape(),x=w*.5,z=d*.5;
  s.moveTo(b-x,-z);s.lineTo(x-b,-z);s.quadraticCurveTo(x,-z,x,b-z);s.lineTo(x,z-b);s.quadraticCurveTo(x,z,x-b,z);s.lineTo(b-x,z);s.quadraticCurveTo(-x,z,-x,z-b);s.lineTo(-x,b-z);s.quadraticCurveTo(-x,-z,b-x,-z);
  let g=new T.ExtrudeGeometry(s,{depth:h,bevelThickness:.115,bevelSize:.115,bevelSegments:2,curveSegments:6});g.rotateX(-PI/2);mesh(earth,g,c,0,y,0)
}
plate(W,D,4,1.08,-1.72,0xf2b654);plate(W+.06,D+.06,4,.50,-.615,0x57b848);
// 以弧長參數取得連續軌道座標系，局部 -Z 是前進方向。
const nodes=[[0,7.55,0],[11,5.1,-15],[21,.83,-24],[32,.42,-23],[40,.42,-13],[40,.42,8],[34,.42,21],[23,.42,24],[13,.42,16],[0,.42,0],[-14,.42,-16],[-25,.42,-23],[-36,.42,-19],[-41,.42,-7],[-41,.42,10],[-34,.42,22],[-22,.85,24],[-12,4.65,16]];
const curve=new T.CatmullRomCurve3(nodes.map(a=>V(...a)),true,'centripetal');
curve.arcLengthDivisions=4096;
const L=curve.getLength(),mod=s=>((s%L)+L)%L,dist=(a,b)=>mod(a-b+L/2)-L/2;
const FNUM=2048,tableF=[];
for(let i=0;i<=FNUM;i++){
  const t=i/FNUM;
  tableF.push({p:curve.getPointAt(t),f:curve.getTangentAt(t)})
}
const matrix=new T.Matrix4();
function frame(s){
  const t=mod(s)/L*FNUM,i=Math.floor(t),a=tableF[i],b=tableF[i+1],d=t-i;
  const p=a.p.clone().lerp(b.p,d),f=a.f.clone().lerp(b.f,d).normalize(),r=f.clone().cross(UP).normalize(),u=r.clone().cross(f);
  const q=new T.Quaternion().setFromRotationMatrix(matrix.makeBasis(r,u,f.clone().negate()));
  return {p,f,r,u,q}
}
function point(s,x=0,h=0){let a=frame(s);return a.p.addScaledVector(a.r,x).addScaledVector(a.u,h)}
function place(o,s,x=0,h=0){let a=frame(s);o.position.copy(a.p).addScaledVector(a.r,x).addScaledVector(a.u,h);o.quaternion.copy(a.q);return o}
function along(p,s,x=0,h=0){return place(group(p),s,x,h)}
function inArea(s,start,end){return mod(s-start)<end-start}
function crosses(a,b,at){return b>a&&mod(at-a)>0&&mod(at-a)<=b-a+1e-7}
const half=5.24,edge=half+.27,limit=half-1.27;
function geo(v,indices){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals();return g}
function strip(p,c,s,t,x1,x2,h1,h2=h1,steps=Math.ceil((t-s)*1.8),shadow=false){
  let v=[],ix=[];
  for(let i=0;i<=steps;i++){
    let a=mix(s,t,i/steps);
    v.push(...point(a,x1,h1).toArray(),...point(a,x2,h2).toArray());
    let j=i*2;if(i)ix.push(j-2,j-1,j,j,j-1,j+1)
  }
  return mesh(p,geo(v,ix),c,0,0,0,shadow)
}
function beam(p,c,s,t,x1,x2,lo,hi){
  const vs=[],is=[],n=Math.max(1,Math.ceil((t-s)/.75));
  for(let i=0;i<=n;i++){
    let a=mix(s,t,i/n);
    for(let [x,h] of [[x1,hi],[x2,hi],[x2,lo],[x1,lo]])vs.push(...point(a,x,h).toArray());
    if(i)for(let j=0;j<4;j++){
      let k=4*(i-1),a=k+j,b=k+(j+1)%4;is.push(a,b,a+4,a+4,b,b+4)
    }
  }
  let a=4*n;is.push(0,3,2,0,2,1,a,a+1,a+2,a,a+2,a+3);
  return mesh(p,geo(vs,is),c)
}
const road=group(layout),bridge=group(layout),tunnel=group(layout);
const asphalt=0x576477;
for(let [s,t,g] of [[-11,11,bridge],[11,L-11,road]]){
  beam(g,0x35485d,s,t,-5.77,5.77,-.65,-.094);
  for(let i=0;i<5;i++)strip(g,asphalt,s,t,-5.3+2.12*i,-5.3+2.12*(i+1),.001);
  for(let side of [-1,1]){
    strip(g,0xe4ebef,s,t,4.90*side-.072,4.90*side+.072,.017);
    let x=edge*side;
    beam(g,0xb7c7ce,s,t,x-.255,x+.255,-.27,.145)
  }
}
for(let i=0;i<58;i++){
  let s=i*L/58+.3;
  if(!inArea(s,112,123)&&!inArea(s,201,211)&&!inArea(s,121,132)&&!inArea(s,237,246)&&!inArea(s,0,9))
    strip(Math.abs(dist(s,0))<11?bridge:road,0xfaf8e9,s,s+2.45,-.144,.144,.021)
}
for(let side of [-1,1]){
  const x=side*edge;
  for(let [s,t] of [[-11,11],[11,L-11]]){
    let n=Math.round((t-s)/1.66);
    for(let j=0;j<n;j++){
      let a=mix(s,t,j/n),b=mix(s,t,(j+1)/n),isHigh=Math.abs(dist(a,0))<31;
      let c=(j%2===0)?white:(isHigh?azure:0xf94441);
      beam(s===-11?bridge:road,c,a+.009,b-.009,x-.275,x+.275,.112,.285)
    }
  }
  for(const [s,t,g] of [[-31,-11,road],[-11,11,bridge],[11,31,road]]){
    beam(g,0xf3fbff,s,t,x-.125,x+.125,.85,1.06);
    beam(g,0x718fae,s,t,x-.13,x+.13,.43,.54);
    for(let j=s;j<t;j+=2.5){let b=along(g,j,x,.5);box(b,0x335676,.26,.99,.27);box(b,gold,.29,.2,.3,0,.24,0)}
  }
}
for(let a of [-29,-22,-15,-9.4,9.4,15,22,29]){
  const f=frame(a);
  for(let sign of [-1,1]){
    let pos=point(a,sign*3.9),g=group(earth,pos.x,0,pos.z);g.rotation.y=Math.atan2(-f.f.x,-f.f.z);
    let h=pos.y-.41,n=Math.ceil(h/1.03);box(g,0x445875,2.8,.42,2.2,0,.2,0,.1);
    for(let j=0;j<n;j++)box(g,[azure,gold,red,teal,lemon,blue,orange][j%7],2,h/n-.014,1.43,0,(j+.5)*h/n,0,.054);
    box(g,0xa5b9ca,2.33,.62,1.95,0,h-.37,0,.09)
  }
}
bake(road);bake(bridge);
// 底板與凸點。只繪製路外和高架下方能看見的凸點。
const groundPath=Array.from({length:280},(_,i)=>point(i*L/280));
function closest(x,z,below=100){
  let d=Infinity;
  for(const v of groundPath)if(v.y<=below)d=Math.min(d,(x-v.x)**2+(z-v.z)**2);
  return Math.sqrt(d)
}
const tiles=[],posts=[];
for(let ix=-40;ix<=40;ix++)for(let iz=-27;iz<=27;iz++){
  let x=ix*1.38,z=iz*1.4;
  if((Math.max(0,Math.abs(x)-51.9)**2+Math.max(0,Math.abs(z)-34.9)**2)>13)continue;
  const d=closest(x,z,1.5);if(d<4.63)continue;
  const sand=(Math.abs(x)<17&&Math.abs(z)<27+2*sin(x*.23))||(Math.abs(z+5*sin(x*.2))<12&&Math.abs(x)<29)||(Math.abs(z)>22&&Math.abs(z)<33&&Math.abs(x)>23&&Math.abs(x)<36);
  const c=sand?pick([0xf2cc7c,0xf8d78c,0xf4d48b]):pick([0x65c955,0x6ed356,0x68cd55,0x78d659]);
  tiles.push([x,.008,z,c]);if(d>=5.65)posts.push([x,.127,z,c])
}
// 地表按區塊合併，讓視錐裁剪能略過鏡頭後方的數千顆凸點。
{
  const cells=new Map(),groundMat=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.72});
  for(const data of [tiles,posts])for(const [x,y,z,c] of data){
    const key=Math.floor(x/22)+12*Math.floor(z/22);
    if(!cells.has(key))cells.set(key,{v:[],ix:[],color:[]});
    const {v,ix,color}=cells.get(key),k=v.length/3,tint=srgb(c);
    if(data===tiles){
      for(let [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
        v.push(x+a*.692,y+.028,z+b*.702);color.push(tint.r,tint.g,tint.b)
      }
      ix.push(k,k+1,k+2,k+2,k+3,k)
    }else{
      const n=9;
      for(let j=0;j<n;j++){
        const a=j*TAU/n,t=cos(a),w=sin(a),i=k+2*j,b=k+2*((j+1)%n);
        v.push(x+t*.394,y-.105,z+w*.394,x+t*.354,y+.095,z+w*.354);
        color.push(.86*tint.r,.86*tint.g,.86*tint.b,tint.r,tint.g,tint.b);
        ix.push(i,i+1,b,b,i+1,b+1);
        if(j>0&&j<n-1)ix.push(k+1,b+1,i+1)
      }
    }
  }
  for(let a of cells.values()){
    const g=geo(a.v,a.ix);g.setAttribute('color',new T.Float32BufferAttribute(a.color,3));
    const patch=mesh(earth,g,groundMat,0,0,0,false);patch.receiveShadow=true
  }
}
function pine(g,x,y,z,s){
  let p=group(g,x,y,z);p.scale.setScalar(s);
  cyl(p,0x995335,.4,.55,2,0,.98,0,8);
  let palette=pick([[0x16805c,0x1ca966,0x54cb65],[0x16835b,0x239d5f,0x32bd75],[0x188668,0x1fa479,0x4ac780]]);
  for(let i=0;i<3;i++)cyl(p,palette[i],i===2?.14:.55,1.88-i*.32,2.1,0,2.08+i*1.24,0,9);
  stud(p,palette[2],0,5.62,0,.125,.08)
}
function broad(g,x,y,z,s){
  let p=group(g,x,y,z);p.scale.setScalar(s);
  cyl(p,0x9a542e,.32,.43,2.25,0,1.12,0,9);
  const c=pick([0x82d638,0x4ab844,0x4dc24c,0x79c937]);
  toyBrick(p,c,2.86,2.45,2.75,0,2.96,0,.34);
  toyBrick(p,0x8cdc40,2.24,1.35,2.27,0,4.65,0,.35);
  box(p,0x28a044,2.55,.58,2.48,0,1.72,0,.13)
}
function flower(x,z,s){
  let p=group(decor,x,.18,z);p.scale.setScalar(s);cyl(p,0x2b973d,.08,.09,.64,0,.32,0,6);
  let c=pick([white,pink,0xf45535,lemon]);
  for(let k=0;k<5;k++)ball(p,c,.24*sin(k*TAU/5),.65,.24*cos(k*TAU/5),.195,.13,.19,0,false);
  stud(p,lemon,0,.66,0,.179,.15)
}
const reserved=[[26,3,6],[-26,4,7],[-31,-16,13],[41,0,12],[5,19,6],[48,13,6],[14,19,6],[22,-5,6]];
const trees=[];
for(let j=0;j<880;j++){
  let x=random(-53.3,53.3),z=random(-36,36);
  if(closest(x,z)<8.7||reserved.some(([a,b,r])=>(a-x)**2+(b-z)**2<r*r))continue;
  if(j<430&&!trees.some(([a,b])=>(a-x)**2+(b-z)**2<19)){
    if(Math.abs(x)<9&&Math.abs(z)<27)continue;
    trees.push([x,z]);(rnd()<.7?pine:broad)(decor,x,0,z,random(.58,1.34))
  }else if(j%4===0)flower(x,z,random(.7,1.18));
  else if(j%6===1){let s=random(.6,1.46);ball(decor,pick([0x419c36,0x87c832,0x24ac5e]),x,.48,z,s,.92*s,s,0)}
}
// 彩色積木風車
const mill=group(decor,25,0,3);mill.rotation.y=1.35;
for(let i=0;i<6;i++){
  const w=5-i*.45;
  box(mill,[blue,azure,teal,lemon,orange,red][i],w,1.2,w,0,.6+1.19*i,0,.12)
}
cyl(mill,0xf3433b,.38,2.48,2.3,0,8,0,8);
box(mill,0x8b5033,1.3,2.35,.18,0,1.24,2.54,.12);
let rotor=group(scene,25,7.32,3);rotor.rotation.y=mill.rotation.y;
const blades=group(rotor,0,0,2.36);
for(let i=0;i<4;i++){
  let a=group(blades);a.rotation.z=TAU*i/4;
  box(a,0xfff0c7,.48,5,.45,0,2.45,0,.09);
  box(a,[red,sky,grass,lemon][i],1.52,4.2,.48,.49,3.33,0,.125);
  box(a,[orange,blue,teal,orange][i],.43,4.24,.52,.98,3.33,.015,.07);
  for(let j=0;j<5;j++)stud(a,[red,sky,grass,lemon][i],.25,1.78+j*.79,.31,.245,.14).rotation.x=PI/2
}
cyl(blades,coal,.86,.86,.72,0,0,.34,14).rotation.x=PI/2;
cyl(blades,gold,.57,.6,.45,0,0,.82,12).rotation.x=PI/2;
bake(blades);
// 彩虹洗車門
const washS=81,arch=along(decor,washS);
for(let i of [-1,1]){
  toyBrick(arch,0xf8fcff,2.5,1.51,2.77,6.52*i,.41,0,.35);
  box(arch,azure,2.62,.38,2.85,6.52*i,-.05,0,.05)
}
const arcColors=[0xa558f6,0x25abff,0x42d476,0xffdd20,0xff8932,0xff3e4b];
for(let j=0;j<6;j++){
  let r=5.41+j*.431,c=arcColors[j];
  for(let i of [-1,1])box(arch,c,.427,1.98,1.37,i*r,2.04,0,.028);
  for(let i=0;i<28;i++){
    let a=PI*(i+.5)/28;
    let b=box(arch,c,2*r*Math.tan(PI/56)+.002,.434,1.38,-cos(a)*r,3+sin(a)*r,0,.019);
    b.rotation.z=PI/2-a
  }
}
for(let j=0;j<15;j++){
  let a=(j+.5)*PI/15;
  let x=-cos(a)*7.68,y=3+sin(a)*7.68;
  for(let d of [-.34,.34])stud(arch,0xff4544,x,y,d,.195,.15).rotation.z=PI/2-a
}
for(let side of [-1,1]){
  let g=group(arch,side*5.48,1.25,.81);
  for(let [x,y,r] of [[-.54,0,.59],[0,.29,.88],[.71,.08,.55],[.12,-.09,.63]])ball(g,0xf7fdff,x,y,0,r,r,r,1)
}
// 彎道隧道以多段拱券堆砌，內壁跟隨路線轉彎。
const enter=173,exit=194;
const archFaces=[0,3,2,0,2,1,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7];
function wedge(a,b,ang1,ang2,ri,ro,c){
  const v=[];
  for(let s of [a,b])for(const [angle,r] of [[ang2,ro],[ang1,ro],[ang1,ri],[ang2,ri]])
    v.push(...point(s,r*cos(angle),r*sin(angle)+2.78).toArray());
  mesh(tunnel,geo(v,archFaces),c)
}
const rocks=[0xe36e30,0xe3ae42,0x7384b2,0x30ae6b,0x2b99d6,0xf06440,0xffca42,0x82c539];
for(let k=0;k<7;k++){
  let a=enter+k*3,b=a+3;
  for(let j=0;j<11;j++)wedge(a,b,j*PI/11,(j+1)*PI/11,5.72,7.38,pick([0x657797,0x748bb1,0x8297b0]));
  for(let dir of [-1,1]){
    beam(tunnel,0x577392,a,b,dir*6.02-.36,dir*6.02+.36,-.4,2.83);
    for(let j=0;j<6;j++){
      let w=4-j*.22,x=dir*(7.65-Math.max(0,j-2)*.74);
      beam(tunnel,pick(rocks),a+.015,b-.015,x-w*.5,x+w*.5,-.45+j*1.54,1.07+j*1.54)
    }
    for(let h of [0,1,2]){
      const p=along(tunnel,a+1.4,dir*(9-h*.55),h*1.58+.42);
      toyBrick(p,pick(rocks),2.4,1.55,2.98,0,0,0,.34)
    }
  }
  let top=along(tunnel,a+1.5,0,8.9);
  box(top,pick(rocks),11,2.82,4,0,0,0,.13);
  toyBrick(top,k%3===0?0x78c542:0x5eb448,10,1.26,3.2,0,1.6,0,.37);
  if(k>0&&k<6)toyBrick(top,k===2||k===4?0xe5b447:0x93ce42,7,1.39,3.22,0,2.87,0,.39);
  if(k%2===1){let l=along(tunnel,a+1.5,0,8.16);box(l,glowing(0xfff7bc,.9),3,.19,.58)}
}
for(const s of [enter,exit]){
  for(let i=0;i<13;i++){
    let a=PI*i/13,b=a+PI/13;
    wedge(s-.58,s+.58,a+.001,b-.001,5.62,i===6?7.51:7.08,i===6?gold:(i%2?0xedf0ee:0xc6d8e6))
  }
  for(let side of [-1,1]){
    let p=along(tunnel,s,side*6.33);
    for(let i=0;i<3;i++)box(p,i===2?0xe4eced:0x98b0c3,1.57,1.12,1.26,0,i*1.13-.05,0,.036);
    for(let j=0;j<4;j++){let b=box(p,j%2?gold:coal,.9,.45,1.3,0,.7+j*.42,0);b.rotation.z=side*.12}
    box(p,glowing(0xffd668,.72),.38,.56,1.49,0,2.65,0,.05)
  }
}
pine(tunnel,-32.3,12.3,-21.6,.8);pine(tunnel,-35.5,12.3,-19.35,.55);
bake(tunnel);
// 斜坡與發光加速帶
const rampIn=203,rampOut=210,jumpHeight=1.40;
function rampY(s){return inArea(s,rampIn,rampOut)?jumpHeight*(mod(s)-rampIn)/(rampOut-rampIn):0}
const neon=glowing(0x71faff,1.15),boostZones=[3.6,126,241];
for(let i=0;i<7;i++){
  let a=rampIn+i,b=a+1;
  strip(decor,i%2?0x166dda:0xffc411,a,b,-4.84,4.84,.04+i*.2,.04+(i+1)*.2,3);
  for(let k of [-1,1]){
    let x=k*4.82;
    beam(decor,0x235bbe,a,b,x-.18,x+.18,0,(i+.54)*.2);
    strip(decor,white,a,b,x-.17,x+.17,.13+i*.2,.13+(i+1)*.2,3)
  }
}
beam(decor,0x1558ab,209.88,210,-4.84,4.84,0,1.4);
function chevron(s,w,d,h,c){
  const pts=[[-w,-.4*d],[0,.59*d],[w,-.4*d],[w,0],[0,d],[-w,0]];
  let v=[];for(let [x,z] of pts)v.push(...point(s+z,x,h+rampY(s+z)).toArray());
  mesh(decor,geo(v,[0,1,5,5,1,4,1,2,4,2,3,4]),c,0,0,0,false)
}
for(let s of boostZones){
  strip(decor,0x157adf,s-3.1,s+3.1,-3.03,3.03,.048);
  strip(decor,0x1750c3,s-3,s+3,-2.76,2.76,.066);
  for(let k of [-1,1]){
    strip(decor,neon,s-3,s+3,k*2.88-.055,k*2.88+.055,.092);
    chevron(s+k*1.4-.56,2.32,1.67,.092,neon)
  }
}
for(let z of [204.6,207.4])chevron(z,2.54,1.53,.104,white);
// 綠色史萊姆
const slimeS=98.5,slimeX=1.28;
const slimeMat=glass(0xa3f20a,.88,.27),goo=group(scene);
for(const [off,x,w,d] of [[0,1.28,3.43,3.72],[2.57,.26,1.62,2],[-2.43,3,1.62,1.86],[-2.1,-1.1,1.3,.82],[4.23,2.5,.65,.55],[-4.2,.67,.63,.43],[2.4,-2.5,.54,.5]]){
  let p=along(goo,slimeS+off,x,.074);
  ball(p,slimeMat,0,0,0,w,.14,d,1,false)
}
let gelBumps=[];
for(let i=0;i<16;i++){
  let a=random(0,TAU),r=random(.3,2.95),g=along(goo,slimeS+cos(a)*r,slimeX+sin(a)*r,.135);
  const b=ball(g,0xd8ff4f,0,0,0,.14+random(0,.16),.15,.19,1,false);gelBumps.push(b)
}
// 斑馬線、活動柵欄與小鴨
const crossS=116.8,ducks=[],gates=[],warnRed=glowing(0xff2d18,.8),warnGreen=glowing(0x22ee8a,.4);
strip(decor,0x39475b,crossS-3,crossS+3,-5.19,5.19,.042);
for(let i=-4;i<=4;i++)strip(decor,white,crossS-2.12,crossS+2.12,i*1.09-.34,i*1.09+.34,.062);
for(let sign of [-1,1]){
  let s=crossS+sign*3;
  strip(decor,white,s-.085,s+.085,-5.2,5.2,.066);
  const p=along(decor,crossS,sign*7.56,-.24);
  box(p,0xcedae0,3.85,.37,5.44,0,0,0,.124);
  let pole=along(decor,crossS-3.32,sign*5.77);
  box(pole,0xaabacc,1.32,.47,1.24,0,.02,0,.12);
  box(pole,coal,.77,2.1,.8,0,.99,0,.11);box(pole,gold,.85,.55,.87,0,1.29,0,.08);
  cyl(pole,steel,.15,.15,2.7,0,2.39,0,8);
  box(pole,coal,.95,1.64,.68,0,3.55,0,.17);
  for(let i=0;i<2;i++)cyl(pole,i?warnRed:warnGreen,.3,.3,.19,0,3.19+i*.7,.39,12).rotation.x=PI/2;
  let pivot=along(scene,crossS-3.23,sign*5.58,1.43);
  let arm=group(pivot);
  for(let j=0;j<8;j++)box(arm,j%2?white:0xe91f38,.673,.33,.32,-sign*(.334+.669*j),0,0,.025);
  bake(arm);gates.push({arm,sign})
}
for(let i=0;i<3;i++){
  let root=group(scene),p=group(root);
  let k=i===0?1.09:.9;p.scale.setScalar(k);
  box(p,0xffc400,1.36,.86,.99,0,.51,0,.28);
  box(p,lemon,.91,.89,.9,.38,1.11,0,.22);
  stud(p,lemon,.36,1.55,0,.19,.095);
  box(p,orange,.52,.2,.61,.98,1.03,0,.08);
  let tail=box(p,gold,.45,.31,.76,-.63,.8,0,.1);tail.rotation.z=-.39;
  for(let z of [-1,1]){
    ball(p,black,.54,1.23,z*.45,.093,.095,.043,1);
    box(p,0xffdd36,.77,.37,.16,-.13,.63,z*.51,.075)
  }
  bake(p);ducks.push(root)
}
// 觀眾席、賽道旗與彎道指示板
function stand(x,z,yaw){
  let p=group(decor,x,0,z);p.rotation.y=yaw;
  for(let i=0;i<3;i++){
    box(p,0xf3f7fa,11,.84,1.92,0,.45+i*.8,2-i*1.8,.08);
    box(p,azure,11.1,.33,1.82,0,.26+i*.8,2.12-i*1.8);
    for(let k=-3;k<=3;k++){
      if(rnd()<.15)continue;
      const m=group(p,k*1.44,.86+i*.8,1.98-i*1.82),c=pick(bricks),hat=pick([coal,gold,red,orange,blue,white]);
      box(m,pick([coal,blue,0x7b4334]),.73,.38,.65,0,.19,.11,.05);
      box(m,c,.83,.83,.61,0,.74,0,.08);
      cyl(m,0xffca5c,.39,.39,.65,0,1.46,0,12);
      cyl(m,hat,.39,.44,.25,0,1.82,0,10);
      stud(m,hat,0,1.95,0);
      for(let side of [-1,1]){
        let arm=box(m,c,.26,.57,.43,side*.52,.84,0,.08);arm.rotation.z=side*.3;
        ball(m,lemon,side*.6,rnd()<.3?1.28:.54,0,.19);
        ball(m,black,side*.147,1.47,.355,.044,.061,.039)
      }
    }
  }
  for(let sign of [-1,1])box(p,azure,.24,3.76,5.45,5.61*sign,1.88,.24,.07)
}
stand(50,-3,-PI/2);stand(-25,3,-1.47);
function checker(p,x,y,z,sign){
  cyl(p,0xf1f2fe,.073,.1,5.2,x,y+2.55,z,8);
  ball(p,gold,x,y+5.16,z,.176);
  for(let a=0;a<6;a++)for(let b=0;b<4;b++)
    box(p,(a+b)%2?black:white,.39,.39,.095,x+sign*(.21+a*.385),y+4.8-b*.385+.11*sin(a*1.25),z+.11*sin(a*1.33))
}
for(let s of [42,155,225,254])for(let sign of [-1,1]){
  let p=along(decor,s,sign*5.64);checker(p,0,0,0,sign)
}
for(let s of [28,34,47,53,87,93,102,108,164,170,221,228,235,247]){
  let right=frame(s).r.dot(frame(s+3).f)>0,sign=right?-1:1;
  let g=along(decor,s,sign*6.35,.75);g.rotation.order='YXZ';g.rotateY(-sign*.58);
  box(g,coal,.18,2.72,.18,0,.03,0);
  box(g,0xffcc11,1.76,1.68,.28,0,1.27,0,.09);
  for(let k of [-1,1])box(g,black,1.01,.32,.11,0,1.26+k*.31,.155,.025).rotation.z=k*sign*.7
}
function tires(s,x,n){
  for(let i=0;i<n;i++){
    let pos=point(s+1.73*i,x);
    for(let k=0;k<2;k++)torus(decor,coal,.57,.268,pos.x,.45+.55*k,pos.z,12).rotation.x=PI/2
  }
}
tires(56,6.68,5);tires(84,-7.44,5);tires(109,6.7,2);tires(199,-7.55,4);tires(223,-7.65,4);
function cone(){
  const p=group();
  box(p,0xff6513,1.06,.18,1.06,0,.1,0,.072);
  cyl(p,orange,.107,.46,1.16,0,.74,0,12);
  cyl(p,white,.194,.28,.27,0,.93,0,12);
  cyl(p,0xb5431d,.066,.066,.02,0,1.324,0,10);
  return bake(p)
}
function crate(){
  const p=group();box(p,0xd79448,1.5,1.42,1.5,0,.745,0,.09);
  for(let i=0;i<4;i++){
    let a=group(p);a.rotation.y=i*PI/2;
    for(let k of [-1,1]){
      box(a,0xa25626,.112,1.36,.064,.655*k,.746,.756);
      box(a,0xf2b961,1.54,.138,.086,0,.74+.632*k,.761,.024)
    }
    box(a,0xeba856,1.6,.16,.06,0,.75,.762,.022).rotation.z=.745;
  }
  for(let z of [-.5,0,.5])box(p,0xe9ab61,1.48,.09,.477,0,1.47,z,.029);
  return bake(p)
}
function banana(){
  let p=group();
  for(let j=0;j<4;j++){
    let b=group(p);b.rotation.y=j*PI/2+.35;
    const s=shape3(b,[[0,.54],[.24,.6],[.53,.27],[.91,.16],[1.23,.43],[1.13,.13],[.83,.035],[.43,.055],[0,.21]],.28,0xffd300,0,0,0,.045);
    s.scale.x=.96
  }
  bar(p,0xffd219,V(0,.23,0),V(-.18,1.05,.05),.19,7);
  bar(p,0x996122,V(-.17,1.02,.05),V(-.21,1.16,.05),.144,7);
  return bake(p)
}
const models={cone:cone(),box:crate(),banana:banana()};
for(let [s,x] of [[41,-7.86],[52,8.37],[64,-6.91],[90,-7.36],[121,-7.38],[167,8.55],[197,8.78],[215,6.63],[229,-7.2]]){
  let pt=point(s,x);
  for(let [kind,dx,dz,h] of [['box',0,0,0],['box',1.7,0,0],['box',.85,0,1.55],['cone',-.7,1.68,0],['cone',1.42,1.61,0]]){
    let m=models[kind].clone();m.position.set(pt.x+dx,.2+h,pt.z+dz);m.rotation.y=random(-.2,.27);decor.add(m)
  }
}
bake(decor,26);bake(earth);
// 立體切面寶石
const gemGeometry=(()=>{
  const v=[],ix=[];
  for(let [r,y] of [[.52,.52],[1,.04],[.09,-.83]])for(let j=0;j<7;j++){
    let a=j*TAU/7;v.push(r*cos(a),y,r*sin(a))
  }
  for(let i=0;i<7;i++){
    let n=(i+1)%7;
    if(i>0&&i<6)ix.push(0,n,i);
    for(let k of [0,7])ix.push(i+k,n+k,i+7+k,n+k,n+7+k,i+7+k)
  }
  return geo(v,ix)
})();
const gemMats=jewels.map(c=>glowing(c,.22));
function crystal(p,i,x,y,z,r){let m=mesh(p,gemGeometry,gemMats[i%5],x,y,z);m.scale.setScalar(r);return m}
// 玩具車以輪軸、懸吊車殼、車頂和貨袋分開驅動。
function wheel(side,c){
  const g=group();
  cyl(g,coal,.464,.464,.385,0,0,0,24).rotation.z=PI/2;
  for(let i=0;i<18;i++){
    let a=TAU*i/18;
    box(g,0x1e2536,.393,.047,.113,0,.451*cos(a),.451*sin(a),.013).rotation.x=a
  }
  cyl(g,black,.38,.38,.408,0,0,0,20).rotation.z=PI/2;
  cyl(g,c,.307,.336,.068,side*.222,0,0,16).rotation.z=-side*PI/2;
  cyl(g,0x536075,.246,.246,.075,side*.23,0,0,16).rotation.z=PI/2;
  for(let i=0;i<5;i++){
    let a=i*TAU/5;
    box(g,c,.062,.181,.066,side*.265,.154*cos(a),.154*sin(a),.016).rotation.x=a
  }
  cyl(g,chrome,.123,.135,.086,side*.279,0,0,10).rotation.z=PI/2;
  return bake(g)
}
function fender(g,c,side,z){
  const pts=[];
  for(let i=0;i<=16;i++){let a=i*PI/16;pts.push([.613*cos(a),.613*sin(a)])}
  for(let i=16;i>=0;i--){let a=i*PI/16;pts.push([.528*cos(a),.528*sin(a)])}
  const f=shape3(g,pts,.18,c,side*1.028,.471,z,.02);f.rotation.y=PI/2;
  for(let k of [-1,1])box(g,c,.21,.16,.115,side*1.028,.423,z+k*.568,.025)
}
function cab(g,z1,z2,z3,z4,h,top,frameColor,windowColor){
  const z=(z2+z1)*.5,l=z2-z1,zz=(z4+z3)*.5,w=z4-z3;
  const verts=[-.94,h,z1, .94,h,z1, .94,h,z2, -.94,h,z2,-.82,top,z3, .82,top,z3, .82,top,z4, -.82,top,z4];
  mesh(g,geo(verts,[0,4,1,4,5,1,1,5,2,5,6,2,2,6,3,6,7,3,3,7,0,7,4,0,4,7,6,6,5,4]),windowColor);
  for(let side of [-1,1]){
    for(let [a,b] of [[z1,z3],[z2,z4]]){
      bar(g,frameColor,V(side*.93,h,a),V(side*.813,top,b),.062,7)
    }
    bar(g,0x23344b,V(side*.952,h,z),V(side*.838,top,zz),.056,6);
    let x=side*.95;
    box(g,coal,.25,.112,.15,x,1.31,z1+.18,.028);
    box(g,steel,.168,.286,.242,side*1.118,1.42,z1+.165,.053);
    box(g,0x294666,.136,.231,.052,side*1.12,1.42,z1+.302,.021)
  }
  box(g,0x28364d,1.931,.069,l+.03,0,h+.016,z,.031);
  box(g,frameColor,1.82,.11,w+.15,0,top,zz,.05);
  const glint=0xbaeeff;
  for(let [a,b] of [[z1,z3],[z2,z4]]){
    const sign=Math.sign(a-z),y=mix(h,top,.78);
    bar(g,glint,V(-.74,y,mix(a,b,.78)+sign*.012),V(.11,y,mix(a,b,.78)+sign*.012),.016,5);
    for(let i=0;i<2;i++)bar(g,glint,V(.24+i*.14,h+.14,mix(a,b,.18)+sign*.015),V(.55+i*.14,top-.12,mix(a,b,.85)+sign*.015),i?.02:.045,5)
  }
}
function buildVehicle(cop){
  let root=group(scene),shell=group(root),g=group(shell),axles=[],flames=[],bag,cap,capMat;
  const base=cop?white:0x7c2a26,stripColor=cop?blue:0x29202a,trim=cop?chrome:0x66413b;
  const chassis=group(root);
  box(chassis,coal,1.953,.3,3.77,0,.449,0,.088);
  box(g,base,2.002,.655,3.873,0,.813,0,.112);
  box(g,stripColor,2.045,.24,3.921,0,1.07,0,.079);
  box(g,base,1.306,.185,1.3,0,1.136,-1.259,.077);
  for(let side of [-1,1]){
    for(let z of [-1.197,1.344]){
      let tire=wheel(side,cop?chrome:0x9896a0);tire.position.set(side*1.037,.481,z);root.add(tire);axles.push(tire);
      fender(g,cop?white:0x3d3136,side,z)
    }
    box(g,coal,.187,.153,1.18,side*1.012,.354,0,.053);
    box(g,trim,.22,.077,1.14,side*1.015,.435,0,.031);
    box(g,cop?white:0xb5352a,.075,.699,.94,side*1.01,.84,-.059,.036);
    box(g,cop?gold:0xd23c26,.078,.143,.29,side*1.031,1.089,.535,.029);
    if(cop){
      const badge=group(g,side*1.062,.839,-.07);badge.rotation.y=side*PI/2;
      shape3(badge,[[-.226,.205],[0,.27],[.226,.205],[.201,-.088],[0,-.251],[-.201,-.088]],.025,blue,0,0,0,.01);
      star(badge,gold,0,.022,.03,.161)
    }else box(g,steel,.06,.08,.234,side*1.071,.981,.22,.027)
  }
  for(let sign of [-1,1]){
    box(g,coal,2.213,.362,.321,0,.525,sign*1.909,.085);
    box(g,cop?0xa7bcd0:0x625762,1.994,.24,.12,0,.555,sign*2.061,.046)
  }
  box(g,coal,1.4,.415,.135,0,.823,-1.944,.052);
  for(let j=0;j<3;j++)box(g,steel,1.29,.048,.021,0,.693+j*.132,-2.023,.011);
  for(let side of [-1,1]){
    box(g,coal,.136,.713,.15,side*.452,.672,-2.129,.05);
    cyl(g,coal,.204,.216,.143,side*.82,.846,-1.948,16).rotation.x=PI/2;
    cyl(g,gold,.176,.182,.169,side*.82,.846,-1.955,16).rotation.x=PI/2;
    cyl(g,glowing(0xffed8d,.45),.14,.15,.095,side*.82,.846,-2.021,16).rotation.x=PI/2;
    stud(g,base,side*.345,1.225,-1.21,.114,.075)
  }
  box(g,white,.627,.2,.05,0,.492,-2.139,.022);
  box(g,coal,2.001,.448,.153,0,.808,1.928,.054);
  box(g,white,.69,.322,.079,0,.817,2.016,.032);
  box(g,cop?blue:coal,.57,.239,.035,0,.818,2.066,.02);
  if(cop)star(g,gold,0,.825,2.09,.101);else for(let j=-1;j<=1;j++)box(g,orange,.083,.169,.027,.163*j,.819,2.093).rotation.z=-.29;
  for(let side of [-1,1]){
    box(g,0x86152b,.339,.367,.12,.811*side,.836,2.015,.056);
    box(g,glowing(0xff2445,.37),.266,.27,.075,.806*side,.845,2.082,.043);
    box(g,0xff8d03,.216,.322,.082,.497*side,.836,2.038,.024);
    box(g,0xffec88,.155,.174,.04,.497*side,.861,2.082,.013);
    cyl(g,0x536477,.118,.13,.235,side*.697,.386,2,12).rotation.x=PI/2;
    cyl(g,black,.083,.083,.033,side*.697,.386,2.123,12).rotation.x=PI/2;
    if(cop){
      let flame=group(shell,side*.697,.386,2.13);flames.push(flame);
      for(let k=0;k<3;k++){
        let h=[1.63,1.15,.66][k],r=[.195,.151,.106][k];
        let f=cyl(flame,basic([0x146bff,0x29ebff,0xf4ffff][k],k===0?.49:k===1?.67:1),.003,r,h,0,0,h*.492,9,false);f.rotation.x=PI/2;f.renderOrder=4-k;f.material.blending=T.AdditiveBlending
      }
    }
  }
  if(cop){
    cab(g,-.867,1.319,-.534,1.037,1.175,1.962,white,0x62bbdf);
    box(g,white,1.241,.156,.696,0,1.156,1.605,.06);
    for(let i=-1;i<=1;i++)stud(g,white,.443*i,1.23,1.592,.111,.08);
    box(g,white,1.854,.181,1.778,0,2.024,.254,.081);
    for(let z of [-.315,.814])for(let i=-1;i<=1;i++)stud(g,white,i*.476,2.113,z,.139,.09);
    box(g,coal,1.61,.094,.431,0,2.174,.252,.04);
    box(g,chrome,1.532,.189,.401,0,2.274,.25,.048);
    box(g,white,.399,.201,.414,0,2.291,.25,.047)
  }else{
    cab(g,-1.083,.333,-.813,.239,1.18,1.854,0x342b31,0x52434c);
    box(g,0xb72e29,1.06,.182,.81,0,1.184,-1.49,.064);
    box(g,0x241e27,1.89,.18,1.35,0,1.954,-.299,.07);
    for(let side of [-1,1])box(g,0x52312a,.135,.48,1.592,.948*side,1.238,1.12,.04);
    box(g,0x603525,1.94,.309,.172,0,1.183,1.923,.043);
    box(g,0xc68039,1.96,.054,.182,0,1.272,1.925,.022);
    bag=group(shell,0,1.182,1.141);
    ball(bag,0xe9ae5b,0,.716,0,1.032,.988,.858,1);
    cyl(bag,0xd79c51,.54,.906,.607,0,1.241,0,11);
    cyl(bag,0x884924,.612,.66,.137,0,1.494,0,12);
    cyl(bag,0xf0be65,.847,.503,.328,0,1.687,0,10);
    torus(bag,0xffda85,.75,.103,0,1.821,0,12).rotation.x=PI/2;
    for(let j=0;j<7;j++){
      let a=j*TAU/7;let m=crystal(bag,j,.528*sin(a),1.898+.119*sin(a*4),.533*cos(a),.345);
      m.rotation.set(.3*sin(a),a,.47*cos(a))
    }
    crystal(bag,1,0,2.188,0,.421).rotation.z=-.279;
    for(let d of [-1,1])bar(bag,0x884924,V(0,1.53,.614),V(.22*d,1.104,.816),.046,7);
    bake(bag);
    capMat=paint(0x27242c).clone();
    cap=group(shell,0,2.03,-.295);
    box(cap,capMat,1.561,.149,1.118,0,.036,0,.073);
    for(let s of [-1,1])for(let k of [-1,0,1])stud(cap,capMat,k*.466,.116,s*.271,.123,.101)
  }
  bake(g);return{root,shell,axles,flames,bag,cap,capMat}
}
const police=buildVehicle(true),thief=buildVehicle(false);
const beacons=[];
for(let side of [-1,1]){
  const c=side<0?red:azure,mat=glowing(c,.55);
  box(police.shell,mat,.597,.249,.466,side*.502,2.315,.25,.074);
  const glow=mesh(police.shell,new T.SphereGeometry(.34,12,7),basic(c,.19),side*.502,2.35,.25,false);
  glow.material.blending=T.AdditiveBlending;glow.scale.set(1.28,.77,1.11);
  beacons.push({mat,glow})
}
function disguise(){
  const c=thief.capMat.color;
  const choices=[0x51da45,0xff4767,0xffb703,0xab48f6,0x03cedd,0x27242c].filter(k=>!srgb(k).equals(c));
  c.copy(srgb(choices[Math.floor(Math.random()*choices.length)]));thief.cap.rotation.y=random(-.16,.16)
}
// 短音在結束時主動斷開節點，引擎只使用一組常駐振盪器。
let audio,master,motor,engineGain,muted=false;
function enableAudio(){
  if(muted)return;
  try{
    if(!audio){
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      audio=new Audio();master=audio.createGain();master.gain.value=.5;master.connect(audio.destination);
      motor=audio.createOscillator();engineGain=audio.createGain();engineGain.gain.value=.001;
      const low=audio.createBiquadFilter();low.type='lowpass';low.frequency.value=275;
      motor.type='sawtooth';motor.frequency.value=49;motor.connect(low);low.connect(engineGain);engineGain.connect(master);motor.start()
    }
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch(e){muted=true;updateMute()}
}
function note(a,b,dur,amp,type='sine',delay=0){
  if(!audio||muted||audio.state!=='running')return;
  const t=audio.currentTime+delay,v=audio.createGain(),osc=audio.createOscillator();
  osc.type=type;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+dur);
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+Math.min(.014,dur*.18));
  v.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(v);v.connect(master);osc.onended=()=>{osc.disconnect();v.disconnect()};osc.start(t);osc.stop(t+dur+.01)
}
function sound(k){
  if(!audio||muted)return;
  switch(k){
    case 'horn':
      for(let f of [393,494]){note(f,f*1.055,.44,.13,'triangle');note(f*1.04,f,.23,.086,'sine',.13)}
      note(152,940,.28,.046);break;
    case 'bump':note(184,40,.21,.34,'triangle');note(656,84,.125,.16,'square');note(356,56,.21,.18,'triangle',.072);break;
    case 'brick':note(307,113,.079,.2,'triangle');note(190,52,.13,.18,'square',.05);break;
    case 'pop':{let f=random(440,930);note(f,f*2,.076,.069);break}
    case 'jewel':note(988,1109,.17,.18);note(1480,1568,.24,.15,'sine',.084);break;
    case 'launch':note(160,696,.45,.18,'triangle');break;
    case 'cheer':
      note(335,41,.32,.35,'square');
      [523,659,784,1047,1319,1568].forEach((f,i)=>note(f,f*1.004,.48,.159,'triangle',i*.087));
      [523,659,784,1047].forEach(f=>note(f,f,1.35,.096,'sine',.52));break;
    case 'duck':for(let k=0;k<3;k++)note(1020,586,.194,.133,'triangle',.13*k);break;
    case 'fire':note(166,38,.4,.17,'triangle');note(802,110,.095,.053,'square');break;
  }
}
function updateMute(){
  $('sound').classList.toggle('muted',muted);$('sound').setAttribute('aria-label',muted?'開啟聲音':'靜音');
  if(master)master.gain.setTargetAtTime(muted?0:.5,audio.currentTime,.018)
}
function toggleMute(){muted=!muted;if(!muted)enableAudio();updateMute()}
// 固定數量上限的回收池。每種特效重用幾何、材質與物件。
const cacheFX=new Map(),active=[],drops=[],waves=[],objects=[],pieces=[],foam=[];
const speck=new T.IcosahedronGeometry(1,0),orb=new T.SphereGeometry(1,12,9);
const bubbleMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec3 normalV;void main(){normalV=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying vec3 normalV;void main(){vec3 n=normalize(normalV);float edge=pow(1.-max(0.,n.z),1.38);float light=pow(max(0.,dot(n,normalize(vec3(-.4,.56,.8)))),38.);float fleck=pow(max(0.,dot(n,normalize(vec3(.6,-.5,.56)))),60.);vec3 c=mix(vec3(.57,.92,1.),vec3(1.,.8,1.),smoothstep(.1,.8,n.x));gl_FragColor=vec4(c+vec3(.43)*edge+light+fleck,.17+edge*1.4+light*.97+fleck);}'
});
const heartGeom=shape3(null,[[-.93,.27],[-.93,.59],[-.75,.85],[-.39,.91],[0,.56],[.39,.91],[.75,.85],[.93,.59],[.93,.27],[.79,-.13],[0,-.94],[-.79,-.13]],.14,red,0,0,0,.049).geometry;
const sparkGeom=shape3(null,[[0,1],[.18,.23],[.8,0],[.18,-.23],[0,-1],[-.18,-.23],[-.8,0],[-.18,.23]],.024,white,0,0,0,.014).geometry;
const ringGeom=new T.RingGeometry(.948,1,42);
const waveMats=c=>{let m=basic(c,.63);m.side=T.DoubleSide;m.blending=T.AdditiveBlending;return m};
const basicMap=new Map();
function bright(c){if(!basicMap.has(c))basicMap.set(c,basic(c));return basicMap.get(c)}
function obtain(type,create,p=scene){
  if(!cacheFX.has(type))cacheFX.set(type,[]);
  const obj=cacheFX.get(type).pop()||create();
  obj.userData.pool=type;obj.position.set(0,0,0);obj.rotation.set(0,0,0);obj.scale.setScalar(1);obj.visible=true;p.add(obj);return obj
}
function recycle(o){
  if(o.parent)o.parent.remove(o);
  const bucket=cacheFX.get(o.userData.pool);
  if(bucket)bucket.push(o)
}
function fx(kind,position,v,life,size,c,gravity=0){
  if(active.length>=335)return;
  let m=obtain(kind,()=>{
    return mesh(null,kind==='heart'?heartGeom:kind==='shine'?sparkGeom:kind==='bubble'?orb:kind==='brick'?unitBox:speck,kind==='bubble'?bubbleMat:white,0,0,0,false)
  });
  if(kind!=='bubble')m.material=(kind==='shine'||kind==='light'||kind==='trail')?bright(c):paint(c);
  m.position.copy(position);m.scale.setScalar(size);m.rotation.set(rnd()*PI,rnd()*PI,rnd()*PI);
  active.push({m,v,life,size,kind,gravity,age:0,spin:random(-5,5)})
}
function burst(pos,n,c,energy=1){
  for(let j=0;j<n;j++){
    let a=random(0,TAU),r=random(1.2,4.6)*energy;
    fx(j%3===1?'shine':'light',pos,V(cos(a)*r,random(1,5)*energy,sin(a)*r),random(.3,.62),random(.077,.205),j%3?c:0xfffbd1,7)
  }
}
function fireworks(s,h=0){
  let p=point(s,random(-5.8,5.8),random(4.88,6.21)+h),c=pick([0xff425c,0x3bedff,0xffd528,0xfe6fff,0x4aff9a]);
  for(let j=0;j<40;j++){
    let a=j*2.39996,k=(j+.5)/20-1,u=Math.sqrt(1-k*k),speed=random(3.5,6.4);
    let v=V(u*cos(a),k,u*sin(a)).multiplyScalar(speed);v.y+=1.6;
    fx(j%5?'light':'shine',p,v,random(.76,1.3),random(.098,.24),j%7?c:0xffffe6,4.1)
  }
  sound('fire')
}
function stepParticles(dt){
  for(let i=active.length-1;i>=0;i--){
    const p=active[i],m=p.m;p.age+=dt;
    let t=p.age/p.life;
    if(t>=1){recycle(m);active.splice(i,1);continue}
    p.v.y-=dt*p.gravity;m.position.addScaledVector(p.v,dt);
    let r=p.size*(1-ease((t-.48)/.52));
    if(p.kind==='bubble'||p.kind==='smoke')r*=.43+1.09*ease(t*2);
    m.scale.setScalar(r);
    if(p.kind==='shine'||p.kind==='heart'){m.quaternion.copy(camera.quaternion);m.rotateZ(.2*sin(p.spin*p.age))}
    else if(p.kind==='trail'){m.quaternion.copy(police.root.quaternion);m.scale.z*=9}
    else{m.rotation.z+=dt*p.spin;m.rotation.x+=dt*3}
  }
}
function sprinkleFoam(vehicle){
  for(let i=0;i<32;i++){
    const m=obtain('suds',()=>mesh(null,orb,bubbleMat,0,0,0,false),vehicle.shell);
    let z=random(-1.9,1.98),h=z<-.78||z>1.26?1.25:2.12;
    let x=random(-.914,.914);
    if(i%3===0){z=1.93;x=random(-.96,.96);h=random(.588,1.21)}
    if(i%4===1){x=(rnd()<.5?-1:1)*.984;h=random(.92,1.38)}
    m.position.set(x,h,z);const r=random(.118,.364);m.scale.setScalar(r);
    foam.push({m,r,age:0,life:random(1.48,3.53)})
  }
}
function foamStep(dt){
  for(let i=foam.length-1;i>=0;i--){
    const b=foam[i];b.age+=dt;
    if(b.age>=b.life){let p=b.m.getWorldPosition(V());fx('shine',p,V(0,1,0),.32,.185,white);recycle(b.m);foam.splice(i,1);if(i%6===0)sound('pop')}
    else b.m.scale.setScalar(b.r*(1+.115*sin(b.age*9+i))*(1-ease((b.age/b.life-.84)/.16)))
  }
}
function dropGem(s,x,index,leap=0,duration=12){
  if(drops.length>60){recycle(drops[0].m);drops.shift()}
  let m=obtain('gem',()=>mesh(null,gemGeometry,gemMats[0]));m.material=gemMats[index%5];m.scale.setScalar(.42);
  let a=leap?random(-.8,.8):0;
  place(m,s,x,leap?2.92:.75);drops.push({m,s,x,index,startX:x+a,leap,age:0,duration})
}
function popFour(s,x){
  for(let i=0;i<4;i++){
    const d=4.4+2.3*i,tx=clamp(x+(i-1.5)*1.07,-limit,limit);
    dropGem(s+d,tx,(i+state.hits+state.level)%5,d,15);
    drops[drops.length-1].startX=x
  }
}
function pulse(id,style){let m=$(id);m.classList.remove(style);void m.offsetWidth;m.classList.add(style)}
function pickupGem(d){
  state.gems++;$('gems').textContent=state.gems;pulse('loot','collect');sound('jewel');burst(d.m.position,8,jewels[d.index],.9);
  state.energy=Math.min(1,state.energy+.073)
}
function stepGems(dt){
  for(let i=drops.length-1;i>=0;i--){
    let d=drops[i];d.age+=dt;
    let t=d.leap?clamp(d.age/.66,0,1):1,s=d.s-d.leap*(1-t),x=mix(d.startX,d.x,ease(t));
    let y=.73+.115*sin(5*clock+d.index)+rampY(s);
    if(t<1)y+=2.06*(1-t)+7.6*t*(1-t);
    else if(d.leap&&d.age<1.17)y+=.41*Math.abs(sin((d.age-.66)*12.3))*(1-(d.age-.66)/.51);
    place(d.m,s,x,y);d.m.rotateY(clock*2.57+i);d.m.rotateZ(.13*sin(clock*4+i));
    d.m.scale.setScalar(.44*clamp((d.duration-d.age)*2,0,1));
    if(rnd()<dt*1.8)fx('shine',d.m.position.clone().add(V(.21,.18,.06)),V(0,.68,0),.34,.134,white);
    let picked=Math.abs(dist(s,player.s))<2.03&&Math.abs(x-player.x)<1.46&&Math.abs(y-player.y-.7)<1.47&&t>.35;
    if(picked||d.age>d.duration){if(picked)pickupGem(d);recycle(d.m);drops.splice(i,1)}
  }
}
// 障礙物沿著目前這一層道路產生與碰撞。
function obstacle(kind,s,x,stack=0,toss=false){
  let m=obtain('prop-'+kind,()=>models[kind].clone());
  let op={kind,m,s,x,h:stack*1.53,age:0,toss,spin:random(-.15,.15),flying:false};
  place(m,s,x,op.h);objects.push(op)
}
const lanes=[[16,2.4,'cone'],[17.3,3.38,'cone'],[35,-2.94,'box'],[72,3.27,'cone'],[74,3.78,'cone'],[77,-3.62,'box'],[87,2.87,'cone'],[105,-2.88,'box'],[150,-2.91,'cone'],[152,-3.69,'cone'],[159,3.47,'box'],[181,-3.71,'cone'],[232,2.83,'box'],[247,-2.47,'cone'],[249,-3.47,'cone'],[263,.82,'box']];
function addObstacle(i){
  let [s,x,k]=lanes[i];obstacle(k,s,x);
  if(k==='box'&&i%2===0){obstacle(k,s,x-Math.sign(x)*1.59);obstacle(k,s,x-Math.sign(x)*.79,1)}
}
function blast(op,sonic){
  if(op.flying)return;
  op.flying=true;op.age=0;
  const a=frame(op.s);
  op.v=a.r.multiplyScalar((op.x>player.x?1:-1)*random(4,9)).addScaledVector(a.f,random(5,12));op.v.y+=random(8,14);
  op.rot=random(5.5,10);burst(op.m.position,sonic?9:5,0xffcc18);sound('brick')
}
function stepObstacles(dt){
  for(let i=objects.length-1;i>=0;i--){
    let a=objects[i],m=a.m;a.age+=dt;
    if(a.flying){
      m.position.addScaledVector(a.v,dt);a.v.y-=19*dt;
      m.rotation.x+=a.rot*dt;m.rotation.z+=dt*3.6;m.scale.setScalar(1-ease((a.age-1.03)/.42));
      if(a.age>1.45||m.position.y<-.5){recycle(m);objects.splice(i,1)}continue
    }
    const d=dist(a.s,player.s);
    if((a.toss&&a.age>9)||d< -17&&d> -33){recycle(m);objects.splice(i,1);continue}
    const t=a.toss?clamp(a.age/.535,0,1):1;
    const height=a.h+(1-t)*(1.77+5*t);
    place(m,a.s,a.x,height+rampY(a.s));m.rotateY(a.spin+(1-t)*8);
    if(t===1&&!state.win&&Math.abs(d)<2.18&&Math.abs(player.x-a.x)<(a.kind==='cone'?1.49:1.79)&&player.y<height+1.04){
      blast(a,false);
      if(state.stagger<=0){state.stagger=a.kind==='banana'?.83:.36;state.wobble=a.kind==='banana'?1:.36;player.speed*=a.kind==='banana'?.62:.8;shake=.135}
    }
  }
}
// 頂部大聲公與三層往前推進的音波。
const horn=group(police.shell,0,2.32,-.328);
cyl(horn,coal,.12,.15,.36,0,-.089,.01,9);
cyl(horn,0xf4f8ff,.337,.17,.561,0,.13,-.11,16).rotation.x=-PI/2;
cyl(horn,red,.366,.376,.103,0,.13,-.41,16).rotation.x=-PI/2;
cyl(horn,coal,.294,.304,.073,0,.13,-.464,16).rotation.x=-PI/2;
cyl(horn,gold,.111,.139,.145,0,.13,-.514,12).rotation.x=-PI/2;
bake(horn);horn.visible=false;
function honk(){
  state.hornCooldown=.76;state.hornTime=.645;sound('horn');
  for(let i=0;i<3;i++){
    let m=obtain('ring'+i,()=>mesh(null,ringGeom,waveMats(i===1?white:0x43dfff),0,0,0,false));
    m.visible=false;waves.push({m,s:player.s+1.74,x:player.x,y:player.y,age:-i*.078})
  }
  if(Math.abs(dist(crossS,player.s))<16)duckReward()
}
function waveStep(dt){
  for(let i=waves.length-1;i>=0;i--){
    const w=waves[i],m=w.m;w.age+=dt;if(w.age<0)continue;
    const t=w.age/.57;
    if(t>1){recycle(m);waves.splice(i,1);continue}
    m.visible=true;
    let s=w.s+t*22.45,r=.46+4.8*Math.pow(t,.72);
    place(m,s,w.x*(1-t*.65),1.16+w.y*(1-t)+rampY(s));m.scale.set(r,r*.87,r);m.material.opacity=.9*(1-t**1.35);
    for(const o of objects){
      if(!o.flying&&Math.abs(dist(o.s,s))<1.34&&Math.abs(o.x-w.x*(1-t*.65))<r+2.04)blast(o,true)
    }
  }
}
let duckTime=19.78,duckJoy=0,duckCool=0,gateAngle=1.48;
function duckReward(){
  if(duckCool>0)return;
  duckJoy=1.37;duckCool=5;state.energy=Math.min(1,state.energy+.47);state.bonus=Math.max(state.bonus,1.56);
  sound('duck');
  for(let i=0;i<3;i++){
    for(let k=0;k<6;k++){
      const p=ducks[i].position.clone();p.y+=1.35;
      fx('heart',p,V(random(-1.74,1.74),random(2.69,5.78),random(-1.7,1.7)),random(1.04,1.79),random(.17,.38),pick([0xff4261,0xff4392,0xff8598]),2.1)
    }
  }
}
function stepDucks(dt){
  duckTime=(duckTime+dt)%22;duckCool=Math.max(0,duckCool-dt);duckJoy=Math.max(0,duckJoy-dt);
  const phase=duckTime%11,dir=duckTime<11?1:-1;
  let nearP=dist(crossS,player.s),nearB=dist(crossS,robber.s);
  let crossing=phase<5.33||phase>10.41;
  let gateBusy=[nearB,nearP].some(d=>d<17&&d> -3);
  gateAngle=mix(gateAngle,crossing&&!gateBusy&&duckJoy<=0?0:1.52,diff(10,dt));
  for(let obj of gates)obj.arm.rotation.z=-obj.sign*gateAngle;
  warnRed.emissiveIntensity=crossing&&!gateBusy?1+sin(clock*16):.03;
  warnGreen.emissiveIntensity=gateBusy?.9:.07;
  for(let i=0;i<3;i++){
    let u=clamp((phase-.515*i)/4.19,0,1);
    let x=dir*mix(-7.29,7.29,u),row=(1-i)*1.38*(1-Math.min(1,Math.min(u,1-u)*7));
    let hop=Math.abs(sin(clock*9-i*.92))*(u>0&&u<1?.179:.047);
    const avoid=(delta,lane,h)=>ease((8.4-Math.abs(delta+row))/5.5)*ease((4.88-Math.abs(x-lane))/2.93)*h;
    const clearance=Math.max(avoid(nearB,robber.x,3.82),avoid(nearP,player.x,3.23));
    const y=hop+Math.max(clearance,duckJoy>0?1.83*Math.abs(sin(duckJoy*5.3+i*.11)):0);
    const d=ducks[i];
    place(d,crossS+row,x,.127+y);d.rotateZ(.137*sin(clock*9-i));d.rotateY((dir===1?0:PI)+.04*sin(clock*3.45+i)+PI*ease((phase-9.5)/1.5));
    if(duckJoy>0&&rnd()<dt*3)fx('heart',d.position.clone().add(V(0,1.7,0)),V(0,1.6,0),.85,.36,pink)
  }
}
// 逮捕時的磁吸積木：散開、彈跳、歸位。
const flag=group(scene),cloth=group(flag,0,3.55,0);
cyl(flag,0x8c5737,.078,.09,3.84,0,1.92,0,10);
ball(flag,gold,0,3.91,0,.15);
box(cloth,white,1.87,1.17,.102,.95,-.47,0,.045);
box(cloth,0xe2ebf9,.095,1.19,.132,.103,-.48,0,.024);
flag.visible=false;
const kit=bricks.concat([0x58372c,coal,0xa13428,white,0xc59054]).map((c,i)=>{
  const g=group();let w=i%3===1?.59:1.096;
  toyBrick(g,c,w,.46,.578,0,0,0,.145);return bake(g)
});
function arrest(){
  state.win=true;state.winTime=0;state.fireAt=.11;state.finalS=player.s;state.hornTime=0;
  thief.root.visible=false;
  state.flagS=robber.s;flag.visible=true;place(flag,robber.s,robber.x,.06);
  $('message').classList.add('show');$('message').querySelector('span').textContent='逮捕成功！';
  sound('cheer');shake=.235;
  for(let j=0;j<39;j++){
    let idx=Math.floor(rnd()*kit.length),m=obtain('block'+idx,()=>kit[idx].clone());
    const x=robber.x+random(-.7,.7),s=robber.s+random(-1.04,1.04),y=random(.48,2.2)+robber.y;
    let q={m,x,y,s,vx:random(-6,6),vy:random(3.5,9.6),vs:random(-2.18,5.68),spin:random(-8,8),target:point(s,x,y)};
    place(m,s,x,y);pieces.push(q)
  }
}
function arrestStep(dt){
  state.winTime+=dt;const t=state.winTime;
  for(let c of [player,robber]){
    c.y=mix(c.y,rampY(c.s),diff(8.5,dt));c.tilt=mix(c.tilt,0,diff(11,dt));
    c.vy=0;c.vx*=.9;c.air=false;c.squash=0
  }
  state.wobble=0;
  player.s=state.finalS+.67*ease(t/.4);player.speed=0;robber.speed=0;
  if(t>state.fireAt&&t<2.41){fireworks(robber.s+random(4,10));state.fireAt+=.38}
  const magnet=ease((t-2.12)/.736);
  for(let i=0;i<pieces.length;i++){
    const a=pieces[i],m=a.m;
    if(t<2.13){
      a.vy-=17.5*dt;a.y+=a.vy*dt;a.x+=dt*a.vx;a.s+=dt*a.vs;
      if(Math.abs(a.x)>4.73){a.x=clamp(a.x,-4.73,4.73);a.vx*=-.618}
      if(a.y<.28+rampY(a.s)){
        a.y=.28+rampY(a.s);a.vy=Math.abs(a.vy)*.46;a.vs*=.56;a.vx*=.59;a.spin*=.62
      }
      place(m,a.s,a.x,a.y);m.rotateX(a.spin*t);m.rotateY(1.22*t*a.spin)
    }else{
      m.position.copy(point(a.s,a.x,a.y)).lerp(a.target,magnet);
      m.position.y+=sin(PI*magnet)*(1.16+.37*sin(i*4));m.scale.setScalar(1-.98*magnet);m.rotateY(dt*9)
    }
  }
  flag.scale.setScalar((.25+.75*ease(t/.26))*(1-ease((t-2.16)/.47)));cloth.rotation.y=.17*sin(t*10);
  thief.root.visible=t>2.49;thief.root.scale.setScalar(ease((t-2.49)/.394)+.114*sin(ease((t-2.49)/.51)*PI));
  if(t>=3-1e-7){
    for(let a of pieces)recycle(a.m);
    pieces.length=0;flag.visible=false;thief.root.visible=true;thief.root.scale.setScalar(1);
    state.win=false;state.hits=0;state.level++;state.energy=1;state.recover=1.43;state.locked=false;state.banana=3.2;
    player.speed=9.15;robber.speed=17.2;
    $('message').classList.remove('show');pulse('wanted','bump');updateLights();
    note(660,987,.223,.18,'triangle')
  }
}
// 輸入與遊戲狀態
let clock=0,shake=0,camMode=0,camMix=0,viewW=0,viewH=0,zoom=0,roll=0,pointer=null,turboPointer=null;
const keys=new Set(),held=()=>turboPointer!==null||keys.has('Space');
const start=55.72;
const player={s:start,x:-.61,target:-.61,speed:9.7,vx:0,vy:0,y:0,air:false,squash:0,tilt:0};
const robber={s:start+11.3,x:.85,target:.85,speed:10.6,vx:0,vy:0,y:0,air:false,squash:0,tilt:0};
const store=window.KPBStorage('brick-chase');
const DIFFS={easy:{label:'簡單',curve:2},normal:{label:'普通',curve:6},hard:{label:'困難',curve:11}};
let tier=DIFFS[store.get('diff')]?store.get('diff'):'easy';
const state={hits:0,gems:0,level:1,energy:1,locked:false,tap:0,bonus:0,pad:0,slime:0,stagger:0,boost:false,win:false,recover:0,hornCooldown:0,hornTime:0,wobble:0,banana:2.96,turn:1.23,evade:0,hint:true};
function refreshDiffBar(){
  $('diffLabel').textContent=DIFFS[tier].label;
  $('wanted').setAttribute('aria-label','目前難度'+DIFFS[tier].label+'，點一下選擇難度');
  if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function setDiff(key){
  if(!DIFFS[key]||key===tier)return;
  tier=key;store.set('diff',key);refreshDiffBar()
}
$('wanted').onclick=()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()};
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>tier,setDiff});
refreshDiffBar();
const lamps=Array.from($('lamps').children);
function updateLights(){
  lamps.forEach((el,i)=>el.classList.toggle('on',i<state.hits));
  $('lamps').setAttribute('aria-valuenow',state.hits);$('lamps').setAttribute('aria-valuetext',state.hits+' / 3')
}
function interact(){enableAudio();if(state.hint){state.hint=false;$('hint').classList.remove('show')}}
function turboDown(){
  interact();
  if(state.win)return;
  state.tap=Math.max(.58,state.tap);
  if(state.hornCooldown<.18)honk();
  else if(Math.abs(dist(crossS,player.s))<16)duckReward()
}
function toggleCamera(){
  interact();camMode=1-camMode;lockedYaw=null;
  $('camera').classList.toggle('iso',camMode===1);
  $('camera').setAttribute('aria-label',camMode?'切換追尾視角':'切換等距俯視')
}
$('camera').addEventListener('click',toggleCamera);
$('sound').addEventListener('click',toggleMute);
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(!['ArrowLeft','ArrowRight','KeyA','KeyD','Space','KeyC','KeyM'].includes(e.code))return;
  e.preventDefault();if(e.repeat)return;
  keys.add(e.code);
  if(e.code==='KeyM')toggleMute();
  else if(e.code==='KeyC')toggleCamera();
  else if(e.code==='Space')turboDown();
  else interact()
});
window.addEventListener('keyup',e=>keys.delete(e.code));
surface.addEventListener('pointerdown',e=>{
  if(pointer!==null||e.button!==0)return;
  interact();surface.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,cx:e.clientX,x:player.target}
});
surface.addEventListener('pointermove',e=>{
  if(pointer&&pointer.id===e.pointerId){
    const a=(e.clientX-pointer.cx)*10.8/Math.min(viewW*.77,570);
    player.target=clamp(pointer.x+a,-limit,limit)
  }
});
$('turbo').addEventListener('pointerdown',e=>{
  if(turboPointer!==null||e.button!==0)return;
  e.preventDefault();turboPointer=e.pointerId;$('turbo').setPointerCapture(turboPointer);turboDown()
});
$('turbo').addEventListener('click',e=>{if(e.detail===0)turboDown()});
function pointerUp(e){
  if(e.pointerId===turboPointer)turboPointer=null;
  if(pointer&&e.pointerId===pointer.id)pointer=null
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,pointerUp,true);
function clearInput(){keys.clear();pointer=null;turboPointer=null;state.tap=0}
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearInput();if(audio&&audio.state==='running')audio.suspend().catch(()=>{})}
  else{last=performance.now();if(audio&&!muted)enableAudio()}
});
window.addEventListener('contextmenu',e=>e.preventDefault());
function worldStart(){
  lanes.forEach(([s],i)=>{const d=dist(s,player.s);if(d>=-6&&d<64)addObstacle(i)});
  for(let i=0;i<3;i++)dropGem(start+4+i*2.3,-.39+.24*i,[1,0,2][i],0,9);
  for(let i=0;i<25;i++)fx('bubble',point(washS+random(-1.12,1.12),random(-5.1,5.1),random(.6,6.68)),V(random(-.35,.35),random(.36,1.1),0),random(1.6,3.24),random(.19,.63),white)
}
const lines=[[13,1],[45,-1.72],[82,-1.7],[135,1.53],[165,.42],[217,-1.6],[254,1.55]];
function landing(c,isCop){
  c.air=false;c.vy=0;c.y=0;c.squash=.412;
  if(isCop){shake=.136;sound('brick')}
  for(let j=0;j<18;j++){
    let pos=point(c.s+random(-1.52,1.33),c.x+(j%2?1:-1)*.86,.2);
    fx('smoke',pos,V(random(-2.8,2.8),random(.6,2.3),random(-2.2,2.2)),random(.38,.75),random(.17,.36),pick([0xf7ecd7,white,0xe8cf9a]),1.4)
  }
}
function roadMotion(c,before,dt,isCop){
  if(crosses(before,c.s,rampOut)){
    c.air=true;c.vy=6.65+Math.min(1.5,c.speed*.051);c.y=jumpHeight;
    if(isCop)sound('launch')
  }
  if(c.air){
    c.vy-=18.9*dt;c.y+=c.vy*dt;
    if(c.y<=0)landing(c,isCop)
  }else c.y=rampY(c.s);
  c.squash=Math.max(0,c.squash-dt);
  const pitch=c.air?clamp(c.vy*.039,-.31,.29):c.y>0?.199:0;
  c.tilt=mix(c.tilt,pitch,diff(17,dt));
  if(crosses(before,c.s,washS)){
    sprinkleFoam(isCop?police:thief);if(isCop){sound('pop');note(726,1600,.384,.104)}
  }
  if(!isCop&&crosses(before,c.s,exit+.35)){disguise();burst(point(c.s,c.x,2.25),12,gold)}
  if(!isCop)return;
  for(let s of boostZones)if(crosses(before,c.s,s-2.64)&&Math.abs(c.x)<3.36){
    state.pad=1.53;state.energy=Math.min(1,state.energy+.235);sound('launch');burst(point(c.s,c.x,.437),13,sky,1.44)
  }
  if(Math.abs(dist(c.s,slimeS))<3.88&&Math.abs(c.x-slimeX)<3.55&&!c.air){
    if(!state.slime){sound('pop');c.speed*=.74}
    state.slime=.96;
    if(rnd()<dt*33)fx('smoke',point(c.s-.89,c.x+random(-.93,.93),.49),V(random(-1.5,1.5),random(1.61,3.45),random(-1.3,1.3)),.63,random(.098,.219),pick([0xd2ff33,0x98ef13,0xa3ed11]),1.7)
  }
  for(let i=0;i<lanes.length;i++)if(crosses(before,c.s,lanes[i][0]-64))addObstacle(i);
  for(const [s,x] of lines)if(crosses(before,c.s,s-47)){
    for(let j=0;j<3;j++)dropGem(s+j*2.22,clamp(x+.28*j,-limit,limit),Math.floor(rnd()*5),0,10)
  }
}
function catchTruck(){
  state.hits++;updateLights();pulse('wanted','bump');
  popFour(robber.s,robber.x);burst(point(player.s+1.84,player.x,1.1),23,gold,1.67);
  state.recover=1.37;state.stagger=.24;shake=.216;player.speed*=.8;
  robber.target=clamp(robber.x+(rnd()<.5?-1:1)*random(1.24,2.78),-2.95,2.95);
  if(state.hits===3)arrest();else sound('bump')
}
function drive(dt){
  const p=player,b=robber,old=p.s,oldB=b.s;
  for(const key of ['tap','pad','slime','bonus','stagger','recover','hornCooldown','hornTime','wobble','evade'])state[key]=Math.max(0,state[key]-dt);
  const direction=+(keys.has('ArrowRight')||keys.has('KeyD'))-+(keys.has('ArrowLeft')||keys.has('KeyA'));
  p.target=clamp(p.target+direction*8.65*dt,-limit,limit);
  const x0=p.x;
  p.x=mix(p.x,p.target,diff(12.74,dt));p.vx=mix(p.vx,(p.x-x0)/dt,diff(15,dt));
  const push=held()||state.tap>0;
  if(state.locked&&state.energy>=.36)state.locked=false;
  const turbo=push&&!state.locked;
  if(push&&state.hornCooldown<=0)honk();
  if(turbo)state.energy=Math.max(0,state.energy-dt*.225);
  else state.energy=Math.min(1,state.energy+dt*.204);
  if(state.energy<=0)state.locked=true;
  state.boost=turbo||state.bonus>0||state.pad>0;
  const difficulty=DIFFS[tier].curve,cruise=12.53+difficulty*.212;
  let target=cruise+(turbo?7.84:0)+(state.bonus?4.05:0)+(state.pad?7.19:0);
  target=Math.min(target,25.8)*(state.slime?.53:1)*(state.stagger?.64:1);
  p.speed=mix(p.speed,target,diff(state.boost?5:3.83,dt));
  p.s+=p.speed*dt;
  let gap=b.s-old;
  state.turn-=dt;
  if(state.turn<=0&&gap>5){
    b.target=clamp(random(-2.37,2.37)*(1+.021*difficulty),-3.34,3.34);state.turn=random(1.38,2.63)-.032*difficulty
  }
  let lastX=b.x;
  b.x=mix(b.x,b.target,diff(1.46+difficulty*.074,dt));b.vx=mix(b.vx,(b.x-lastX)/dt,diff(11,dt));
  let want=cruise-.82+.17*difficulty+.92*sin(clock*1.51)-Math.max(0,gap-12)*.87;
  if(inArea(b.s,slimeS-3,slimeS+4)&&b.x>-2)want*=.7;
  if(state.recover>0)want=p.speed+7.8;
  else if(state.evade>0)want=p.speed+5.35;
  else if(gap<=4.12&&(Math.abs(p.x-b.x)>1.95||Math.abs(b.y-p.y)>1.8)){
    state.evade=.76;want=p.speed+6;b.target=clamp(p.x*.5,-2.78,2.78)
  }
  b.speed=mix(b.speed,clamp(want,7.3,34),diff(state.recover||state.evade?18:4,dt));
  b.s=Math.max(p.s+3.58,b.s+dt*b.speed);
  roadMotion(p,old,dt,true);roadMotion(b,oldB,dt,false);
  state.banana-=dt;
  if(state.banana<0&&b.s-p.s>7.34&&state.recover<.56&&Math.abs(dist(crossS,b.s))>9){
    obstacle('banana',b.s-1.85,b.x,0,true);state.banana=random(3.44,5.05)-difficulty*.114
  }
  if(b.s-p.s<4.003&&Math.abs(p.x-b.x)<1.96&&Math.abs(p.y-b.y)<1.81&&state.recover===0&&state.evade===0)catchTruck();
}
function contact(){
  const shadow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 tc;void main(){vec2 p=abs(tc*2.-1.);float d=pow(p.x,3.)+pow(p.y,4.);gl_FragColor=vec4(.045,.083,.15,.61*(1.-smoothstep(.072,1.,d)));}'
  });
  const p=group(scene);let m=mesh(p,new T.PlaneGeometry(3.46,5.37),shadow,0,0,0,false);
  m.rotation.x=-PI/2;return p
}
police.contact=contact();thief.contact=contact();
function poseVehicle(v,c,dt,isCop){
  v.contact.visible=isCop||!state.win;
  place(v.contact,c.s,c.x,.106+rampY(c.s));
  if(rampY(c.s))v.contact.rotateX(.197);
  v.contact.scale.setScalar(1-.066*Math.max(0,c.y-rampY(c.s)));
  const f=frame(c.s);place(v.root,c.s,c.x,c.y+.037);v.root.rotateX(c.tilt);
  let flex=c.squash>0?sin((.412-c.squash)*TAU/.412)*c.squash/.412:0;
  let lean=f.r.dot(frame(c.s+2.78).f)*(.26+c.speed*.007)+clamp(c.vx*.015,-.135,.135);
  if(isCop){
    roll=mix(roll,lean,diff(8.7,dt));lean=roll;
    if(state.wobble>.02)lean+=sin(clock*32)*.165*state.wobble
  }
  v.shell.rotation.z=clamp(lean,-.25,.25);
  v.shell.position.y=.011*sin(clock*16)-.086*flex;
  v.root.rotateY(clamp(-c.vx*.025,-.217,.217)+(isCop?state.wobble*sin(clock*19)*.284:0));
  if(!state.win||isCop)v.root.scale.set(1+.132*flex,1-.197*flex,1+.075*flex);
  for(let tire of v.axles)tire.rotation.x-=dt*c.speed/.472;
  if(!isCop){
    v.bag.rotation.z=.12*sin(6.33*clock)+lean*.9;v.bag.rotation.x=.096*cos(5*clock);
    v.bag.position.y=1.168+.071*Math.abs(sin(clock*6.71));
    return
  }
  horn.visible=state.hornTime>0&&!state.win;
  if(horn.visible)horn.scale.setScalar(Math.min(1,state.hornTime*10));
  for(let m of v.flames){m.visible=state.boost&&!state.win;m.scale.set(.95+.18*rnd(),.9+.16*rnd(),.76+.49*rnd())}
  const rapid=robber.s-player.s<7.54;
  const phase=sin(clock*(rapid?42:18))>0;
  beacons.forEach(({mat,glow},i)=>{
    const active=!!i===phase;
    mat.emissiveIntensity=active?1.78:.043;glow.visible=active;
    glow.material.opacity=active?(rapid?.46:.34):0
  })
}
function ambientFX(dt){
  if(Math.abs(dist(washS,player.s))<43||camMix>.1){
    if(rnd()<dt*17.5){
      const side=rnd()>.5?1:-1;
      fx('bubble',point(washS+random(-.86,.86),side*random(.57,5.07),random(.087,5.17)),V(random(-.41,.41),random(.72,1.86),random(-.5,.5)),random(1.37,3.05),random(.113,.523),white)
    }
  }
  for(let i=0;i<gelBumps.length;i++)gelBumps[i].scale.y=.155+.093*sin(clock*3.34+i*2.4);
  if(Math.abs(dist(slimeS,player.s))<27&&rnd()<dt*5.3)
    fx('smoke',point(slimeS+random(-2.26,2.28),slimeX+random(-2.4,2.6),.14),V(0,1.1,0),1.04,.18,0xc6f633);
  if(state.boost&&!state.win){
    let a=frame(player.s);
    if(rnd()<dt*55)for(let side of [-1,1]){
      fx('trail',point(player.s-1.61,player.x+.67*side,player.y+.353),a.f.clone().multiplyScalar(-random(3.3,8)),random(.16,.372),random(.047,.102),pick([0x42eeff,0x76beff,0x0c9fff,white]))
    }
  }
}
function step(dt){
  clock+=dt;shake=Math.max(0,shake-dt*.82);
  if(state.hint&&clock>5.14){state.hint=false;$('hint').classList.remove('show')}
  if(state.win)arrestStep(dt);else drive(dt);
  poseVehicle(police,player,dt,true);poseVehicle(thief,robber,dt,false);
  blades.rotation.z-=dt*.86;
  stepDucks(dt);waveStep(dt);stepObstacles(dt);stepGems(dt);foamStep(dt);ambientFX(dt);stepParticles(dt);
}
// 追尾到等距投影的連續變換，在焦點平面保持相同的縮放比例。
const ortho=new T.OrthographicCamera(-1,1,1,-1,.1,430);
let activeCamera=camera,lastYaw=NaN,lockedYaw=null;
const playerPin=document.createElementNS('http://www.w3.org/2000/svg','svg');
playerPin.setAttribute('viewBox','0 0 34 25');
playerPin.innerHTML='<path d="m2 3 15 6L32 3 17 22Z" fill="#147aff" stroke="white" stroke-linejoin="round" stroke-width="3.5"/>';
playerPin.style.cssText='display:none;position:absolute;left:0;top:0;width:27px;height:20px;filter:drop-shadow(0 2px 2px #17255977)';
$('hud').appendChild(playerPin);
function resize(){
  viewW=Math.max(1,window.innerWidth);viewH=Math.max(1,window.innerHeight);
  const ratio=Math.min(window.devicePixelRatio||1,1.85,Math.sqrt(2900000/(viewW*viewH)));
  renderer.setPixelRatio(ratio);
  renderer.setSize(viewW,viewH,false);camera.aspect=viewW/viewH;camera.updateProjectionMatrix()
}
window.addEventListener('resize',resize,{passive:true});
function screenMarker(el,pt,scale,visible){
  if(!visible){el.style.display='none';return}
  let p=pt.clone().project(activeCamera);
  if(p.z>1||p.z< -1||Math.abs(p.x)>1.1||Math.abs(p.y)>1.15){el.style.display='none';return}
  el.style.display='block';
  el.style.transformOrigin='50% 100%';el.style.transform='translate('+((p.x*.5+.5)*viewW)+'px,'+((.5-.5*p.y)*viewH)+'px) translate(-50%,-100%) scale('+scale+')'
}
function cameraStep(dt,snap=false){
  const a=viewW/viewH;
  camMix=clamp(camMix+(camMode?1:-1)*dt*1.06,0,1);
  const k=ease(camMix),s=player.s,f=frame(s),mobile=clamp((1.28-a)/.81,0,1);
  const boost=(state.pad>0?1:state.boost?.52:0);
  zoom=mix(zoom,boost,diff(5.62,dt));
  const win=state.win?Math.min(ease(state.winTime/.61),ease((3-state.winTime)/.5)):0;
  const under=ease((17.4-Math.abs(dist(s,144)))/5.55);
  const tunnelCam=ease((23.8-Math.abs(dist(s,189)))/6.35);
  const narrow=Math.max(under,tunnelCam),jump=Math.max(0,player.y-rampY(s));
  const back=9.66+mobile*1.2-.4*zoom-1.03*narrow-.76*win;
  const camHeight=5.36+mobile*1.27-.25*zoom-1.27*narrow+.41*jump;
  const behind=frame(s-back);
  const offset=player.x*(.68+.2*mobile)+.27+win*2.24;
  const pos=behind.p.clone().addScaledVector(behind.r,offset);
  const tangent=f.p.clone().addScaledVector(f.f,-back).addScaledVector(f.r,offset);
  tangent.y=behind.p.y;
  pos.lerp(tangent,(.52+.19*mobile)*(1-narrow));
  pos.y+=camHeight;
  const target=point(s+4.81-.93*mobile,player.x*.59+.16,.98+.58*player.y+.59*win);
  target.y=mix(target.y,f.p.y+1.27+.53*player.y+.54*win,.56);
  target.y+=.32*mobile;
  const delta=pos.clone().sub(target),distance=delta.length(),dir=delta.normalize();
  const isoYaw=.492,isoPitch=Math.asin(1/Math.sqrt(3));
  let yaw=Math.atan2(dir.x,dir.z);
  if(Number.isNaN(lastYaw)||snap||camMix===0)lastYaw=yaw;
  while(yaw-lastYaw>PI)yaw-=TAU;
  while(yaw-lastYaw< -PI)yaw+=TAU;
  lastYaw=yaw;
  if(camMix===1)lastYaw=isoYaw+Math.atan2(sin(yaw-isoYaw),cos(yaw-isoYaw));
  if(lockedYaw===null||camMix===0||camMix===1)lockedYaw=isoYaw+Math.round((lastYaw-isoYaw)/TAU)*TAU;
  const aim=lockedYaw;
  const angle=mix(lastYaw,aim,k),pitch=mix(Math.asin(clamp(dir.y,-1,1)),isoPitch,k);
  const vector=V(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch));
  const baseSize=Math.max(38.7,69.3/a);
  const span=Math.min(baseSize,Math.max(30,37/a),56);
  const isoSize=a>1.17?baseSize:span;
  let destination=V(0,2.34,0);
  if(a<=1.17){
    const follow=a<.8?.86:.63;
    destination=destination.lerp(point(s+4.8,0,1.3),follow)
  }
  const focus=target.lerp(destination,k);
  const d=mix(distance,155,k);
  const fov=54.7+12.7*mobile-2.8*zoom+3.9*win;
  const hh=mix(Math.tan(fov*PI/360)*distance,isoSize,k);
  activeCamera=k===1?ortho:camera;
  const cam=activeCamera;
  cam.position.copy(focus).addScaledVector(vector,d);
  cam.position.x+=shake*(rnd()-.5)*(1-k);cam.position.y+=shake*(rnd()-.5)*(1-k);
  cam.lookAt(focus);cam.updateMatrixWorld();
  const near=.185,farClip=450;
  if(k===1){
    ortho.left=-hh*a;ortho.right=hh*a;ortho.top=hh;ortho.bottom=-hh;ortho.updateProjectionMatrix()
  }else{
    const wN=(1-k)*near/d+k,wF=(1-k)*farClip/d+k,A=-(wF+wN)/(farClip-near),B=-wN+A*near;
    camera.projectionMatrix.set(1/(hh*a),0,0,0,0,1/hh,0,0,0,0,A,B,0,0,-(1-k)/d,k);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  matGrid.uniforms.amount.value=ease((k-.38)/.62);grid.visible=k>.38;
  skyDome.position.copy(cam.position);far.visible=k<.42;skyDome.visible=k<.53;
  scene.fog.near=mix(29,257,k);scene.fog.far=mix(106,395,k);
  let mark=thief.root.position.clone();mark.y+=3.69+.075*sin(clock*4.17)+k*1.57;
  screenMarker($('mark'),mark,1-k*.32,!state.win);
  let p=police.root.position.clone();p.y+=3.57;
  screenMarker(playerPin,p,1,camMix>.72);
  if(state.win){
    const toCam=cam.position.clone().sub(flag.position);
    flag.rotation.set(0,Math.atan2(toCam.x,toCam.z),0)
  }
}
function updateHud(){
  $('charge').setAttribute('stroke-dasharray',(state.energy*100).toFixed(2)+' 100');
  $('charge').setAttribute('stroke',state.locked?'#ffd143':'#5cf7ff');
  $('turbo').classList.toggle('held',(held()||state.tap>0)&&!state.win);
  if(audio&&audio.state==='running'){
    const tm=audio.currentTime;
    motor.frequency.setTargetAtTime(39+player.speed*3.32+sin(clock*14)*1.31,tm,.09);
    engineGain.gain.setTargetAtTime(state.win?.004:state.boost?.056:.024,tm,.065)
  }
}
let last=performance.now(),paused=false;
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;$('failure').style.display='flex'});
surface.addEventListener('webglcontextrestored',()=>{paused=false;last=performance.now();$('failure').style.display='none'});
function draw(dt){
  cameraStep(dt);updateHud();renderer.render(scene,activeCamera)
}
function animate(now){
  requestAnimationFrame(animate);
  let dt=clamp((now-last)/1000,0,state.win?3:.35);last=now;
  if(document.hidden||paused)return;
  let n=Math.max(1,Math.ceil(dt*90));
  for(let i=0;i<n;i++)if(dt>0)step(dt/n);
  draw(dt)
}
resize();worldStart();step(.001);draw(0);last=performance.now();
requestAnimationFrame(animate);
})();
