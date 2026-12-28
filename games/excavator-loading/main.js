'use strict';
(()=>{
const T=THREE, $=s=>document.querySelector(s), canvasHost=$('#game');
const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const mix=(x,y,t)=>x+(y-x)*t, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, easeOut=x=>1-(1-clamp(x))**3;
const rand=(a,b)=>mix(a,b,Math.random()), choose=a=>a[Math.floor(Math.random()*a.length)];
let seed=5817;
function seeded(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const lin=c=>new T.Color(c).convertSRGBToLinear(), colors=[0xff5449,0xff952b,0xffc518,0x73d947,0x22b9fa,0x9e6aff,0xff74b7];
const tire=0x383547, rubber=0x504c57,hub=0x9eacbd,cream=0xfff5d6,ivory=0xfffcf1;
const wood=0xc77b42,woodEdge=0xa35e33,oak=0xe5a55c, maple=0xffca80;
const gold=0xffbe16,sun=0xffd641, amber=0xe78b12, orange=0xff8715, windowBlue=0x89dcf9, gasket=0x37516a;
const blue=0x40b0eb,skyBlue=0x7bd6ff,deep=0x2675ad,navy=0x36516b;
let renderer;
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}
catch(e){$('#fail').hidden=false;return}
renderer.outputEncoding=T.sRGBEncoding;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const canvas=renderer.domElement;canvasHost.appendChild(canvas);
const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,6,-6,.1,100);
const controls=new T.OrbitControls(camera,canvas);
controls.enablePan=false;controls.enableZoom=false;controls.enableDamping=true;
controls.dampingFactor=.106;controls.rotateSpeed=.36;controls.enableRotate=true;
controls.touches.ONE=T.TOUCH.ROTATE;controls.touches.TWO=T.TOUCH.DOLLY_PAN;
const hemi=new T.HemisphereLight(0xf8fcff,0xffdbcf,.542);
scene.add(hemi);
const key=new T.DirectionalLight(0xfff0d9,.693);key.position.set(-10,17,5);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-12,right:12,bottom:-11,top:11,near:.5,far:44});
const shadowSize=Math.min(renderer.capabilities.maxTextureSize,window.innerWidth<630?1536:2048);
key.shadow.mapSize.set(shadowSize,shadowSize);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;key.shadow.bias=-.00019;key.shadow.normalBias=.025;scene.add(key);
const fill=new T.DirectionalLight(0xd1eaff,.253);fill.position.set(3,7,-7);scene.add(fill);
const rim=new T.DirectionalLight(0xffefd6,.128);rim.position.set(6,3,5);scene.add(rim);
function at(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(parent,x,y,z){return at(parent,new T.Group(),x,y,z)}
const mats=new Map(), geos=new Map();
function material(c){
 if(c.isMaterial)return c;
 if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:lin(c),specular:0x101010,shininess:28}));
 return mats.get(c)
}
function glow(c){return new T.MeshBasicMaterial({color:lin(c)})}
function geo(key,create){if(!geos.has(key))geos.set(key,create());return geos.get(key)}
function mesh(parent,g,c,x,y,z,shadow=true){
 const m=at(parent,new T.Mesh(g,material(c)),x,y,z);m.castShadow=shadow;m.receiveShadow=shadow;return m
}
function box(parent,c,x,y,z,w,h,d,r=.05){
 r=Math.min(r,w*.499,h*.499,d*.499);
 const g=geo(['b',w,h,d,r].join(),()=>{
  if(r<=.001)return new T.BoxGeometry(w,h,d);
  const b=new T.BoxGeometry(w,h,d,5,5,5),p=b.attributes.position,n=b.attributes.normal;
  const ax=w/2-r,ay=h/2-r,az=d/2-r;
  const remap=(a,s)=>{const k=Math.round(a/s*5+2.5);return [-s/2,-s/2+r*.55,-s/2+r,s/2-r,s/2-r*.55,s/2][k]};
  const v=V(),q=V();
  for(let i=0;i<p.count;i++){
   v.set(remap(p.getX(i),w),remap(p.getY(i),h),remap(p.getZ(i),d));
   q.set(clamp(v.x,-ax,ax),clamp(v.y,-ay,ay),clamp(v.z,-az,az));
   v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,r);p.setXYZ(i,q.x,q.y,q.z)
  }return b
 });return mesh(parent,g,c,x,y,z)
}
function oval(parent,c,x,y,z,a,b=a,d=a,quality=16){
 const g=geo('s'+quality,()=>new T.SphereGeometry(1,quality,Math.max(7,quality*.67|0)));
 const m=mesh(parent,g,c,x,y,z);m.scale.set(a,b,d);return m
}
function poly(parent,c,x,y,z,a,b=a,d=a,detail=0){
 const g=geo('p'+detail,()=>{const g=new T.DodecahedronGeometry(1,detail);g.computeVertexNormals();return g});
 const m=mesh(parent,g,c,x,y,z);m.scale.set(a,b,d);return m
}
function cyl(parent,c,x,y,z,r,h,axis='y',r2=r,n=24){
 const g=geo(['c',r,r2,h,n].join(),()=>new T.CylinderGeometry(r2,r,h,n));
 const m=mesh(parent,g,c,x,y,z);
 if(axis==='z')m.rotation.x=pi/2;if(axis==='x')m.rotation.z=-pi/2;return m
}
function rod(parent,c,a,b,r,r2=r,n=12){
 const h=a.distanceTo(b),v=b.clone().sub(a).normalize(),p=a.clone().lerp(b,.5);
 const g=geo(['rod',r2/r,n].join(),()=>new T.CylinderGeometry(r2/r,1,1,n));
 const m=mesh(parent,g,c,p.x,p.y,p.z);m.scale.set(r,h,r);
 m.quaternion.setFromUnitVectors(V(0,1,0),v);return m
}
function torus(parent,c,x,y,z,r,t,axis='y',segments=32){
 const g=geo(['t',r,t,segments].join(),()=>new T.TorusGeometry(r,t,9,segments));
 const m=mesh(parent,g,c,x,y,z);
 if(axis==='y')m.rotation.x=pi/2;if(axis==='x')m.rotation.y=pi/2;return m
}
function rounded(w,h,r){
 const s=new T.Shape(),x=w/2,y=h/2;
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-pi/2,0,false);
 s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,pi/2,false);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,pi/2,pi,false);
 s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,pi,pi*1.5,false);s.closePath();return s
}
function plate(parent,c,x,y,z,path,depth,bev=.04,flat=false){
 const isArray=Array.isArray(path),shape=isArray?new T.Shape(path.map(([x,y])=>new T.Vector2(x,y))):path;
 const make=()=>{const g=new T.ExtrudeGeometry(shape,{depth:depth-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:7});
 g.translate(0,0,-depth/2+bev);return g};
 const g=isArray?geo(JSON.stringify([path,depth,bev]),make):make();
 const m=mesh(parent,g,c,x,y,z);if(flat)m.rotation.x=-pi/2;return m
}
function texture(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);
 const t=new T.CanvasTexture(a);t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t
}
const blur=texture(128,128,(q,w,h)=>{
 const grd=q.createRadialGradient(64,64,0,64,64,64);grd.addColorStop(0,'#fff');grd.addColorStop(.4,'#ffffffba');grd.addColorStop(.75,'#ffffff45');grd.addColorStop(1,'#ffffff00');
 q.fillStyle=grd;q.fillRect(0,0,w,h)
});
const unitPlane=new T.PlaneGeometry(1,1);
function decal(p,t,x,y,z,w,h,col=0xffffff,opacity=1){
 const m=mesh(p,unitPlane,new T.MeshBasicMaterial({map:t,color:lin(col),transparent:true,opacity,depthWrite:false}),x,y,z,false);m.scale.set(w,h,1);return m
}
function shadow(p,x,y,z,w,d,opacity=.32,col=0x934b23){
 const m=decal(p,blur,x,y,z,w,d,col,opacity);m.rotation.x=-pi/2;return m
}
function sprite(p,t,x,y,z,w,h=w,col=0xffffff,opacity=1){
 const m=at(p,new T.Sprite(new T.SpriteMaterial({map:t,color:lin(col),transparent:true,opacity,depthWrite:false})),x,y,z);m.scale.set(w,h,1);return m
}
// 把固定在同一個零件上的彩色幾何合併，活動關節仍能各自轉動。
const paint=new T.MeshPhongMaterial({vertexColors:true,specular:0x0e0e0e,shininess:32});
function batch(parent){
 parent.updateWorldMatrix(true,true);
 const inv=parent.matrixWorld.clone().invert(),list=[];let count=0,verts=0;
 parent.traverse(o=>{
  if(o.isMesh&&o.material.isMeshPhongMaterial&&!o.material.map&&!o.material.vertexColors&&!o.material.transparent&&!o.userData.live){
   list.push(o);verts+=o.geometry.attributes.position.count;count+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count
  }
 });
 if(list.length<2)return parent;
 const pos=new Float32Array(3*verts),norm=new Float32Array(3*verts),colors=new Float32Array(3*verts),idx=verts>65535?new Uint32Array(count):new Uint16Array(count);
 let i=0,j=0;const v=V(),mat=new T.Matrix4(),normal=new T.Matrix3();
 for(const o of list){
  mat.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(mat);
  const a=o.geometry.attributes,index=o.geometry.index,c=o.material.color;
  for(let k=0;k<(index?index.count:a.position.count);k++)idx[j++]=i+(index?index.getX(k):k);
  for(let k=0;k<a.position.count;k++,i++){
   v.fromBufferAttribute(a.position,k).applyMatrix4(mat).toArray(pos,3*i);
   v.fromBufferAttribute(a.normal,k).applyMatrix3(normal).normalize().toArray(norm,3*i);c.toArray(colors,3*i)
  }
  o.parent.remove(o)
 }
 const b=new T.BufferGeometry();
 for(const [name,data] of [['position',pos],['normal',norm],['color',colors]])b.setAttribute(name,new T.BufferAttribute(data,3));
 b.setIndex(new T.BufferAttribute(idx,1));mesh(parent,b,paint,0,0,0);return parent
}
// 木紋與沙粒由固定種子製作，每次開啟的地形一致。
const woodTex=texture(1024,256,(q,w,h)=>{
 q.fillStyle='#fff7e2';q.fillRect(0,0,w,h);
 for(let i=0;i<80;i++){
  let u=seeded()*w,v=seeded()*h,len=30+seeded()*520;
  q.lineCap='round';q.beginPath();q.moveTo(u,v);q.bezierCurveTo(u+len*.3,v+10,u+len*.65,v-11,u+len,v);
  q.lineWidth=1+seeded()*4;q.strokeStyle=seeded()<.6?'#bc6a2335':'#ffffff9e';q.stroke()
 }
});
function woodMat(c){return new T.MeshPhongMaterial({map:woodTex,color:lin(c),specular:0x0a0a0a})}
const sandTex=texture(2048,1280,(q,w,h)=>{
 q.fillStyle='#fff9ed';q.fillRect(0,0,w,h);
 for(let i=0;i<46000;i++){
  const r=i%13===0?1.5+seeded()*3:seeded()*1.7;
  q.fillStyle=seeded()<.57?'rgba(192,123,46,'+(.05+seeded()*.26)+')':'#ffffffb3';
  q.beginPath();q.ellipse(seeded()*w,seeded()*h,r*1.3,r,r*.13,0,tau);q.fill()
 }
});
const board=group(scene),fixed=group(board);
const W=17.9,D=10.8,deck=.36;
const boardShadow=texture(1024,640,(q,w,h)=>{
 q.filter='blur(19px)';q.fillStyle='#fff';q.beginPath();q.moveTo(135,49);q.arcTo(w-53,49,w-53,h-49,82);q.arcTo(w-53,h-49,53,h-49,82);q.arcTo(53,h-49,53,49,82);q.arcTo(53,49,w-53,49,82);q.closePath();q.fill()
});
decal(board,boardShadow,.18,-.845,.04,W+2.3,D+2.05,0x497a9a,.32).rotation.x=-pi/2;
decal(board,boardShadow,.06,-.83,0,W+1.83,D+1.62,0x3989a4,.23).rotation.x=-pi/2;
function slab(y,w,d,r,h,c,b){
 const m=plate(board,c,0,y,0,rounded(w-2*b,d-2*b,r),h,b,true);
 const g=m.geometry,a=g.attributes.position,u=g.attributes.uv;
 for(let i=0;i<a.count;i++)u.setXY(i,(a.getX(i)+w/2)/w,(a.getY(i)+d/2)/d);
 return m
}
slab(-.674,W-.18,D-.18,1.12,.23,woodMat(0xbb6a33),.09);
slab(-.37,W,D,1.2,.54,woodMat(0xeaa05e),.08);
slab(-.133,W+.004,D+.004,1.2,.046,0xc07a44,.018);
slab(-.055,W-.06,D-.06,1.21,.118,woodMat(0xf0b270),.03);
for(let i=0;i<32;i++){
 const w=.18+seeded()*2.4,x=mix(-7.5+w/2,7.5-w/2,seeded());
 oval(fixed,choose([0xe49a5b,0xd58d51,0xffbd77]),x,-.52+seeded()*.32,D/2+.002,w/2,.007+seeded()*.01,.006,8)
}
const floor=slab(-.095,W-.28,D-.28,1.12,.19,new T.MeshPhongMaterial({map:sandTex,color:lin(0xf8cd80),specular:0x050505}),.05);
const pitCurve=new T.CatmullRomCurve3([[-7,-1.45],[-5.9,-2.4],[-3.4,-2.23],[-1.93,-2.02],[-.66,-1.18],[1.73,-.761],[4.5,-.528],[5.68,.55],[5.73,2.32],[5.15,3.95],[2.05,4.17],[.64,4.38],[-1.75,4.21],[-3.9,4.28],[-6.16,3.73],[-6.94,2.25],[-6.86,.65]].map(([x,z])=>V(x,0,z)),true);
const N=184,loop=pitCurve.getSpacedPoints(N);loop.pop();
const outward=loop.map((p,i)=>{const a=loop[(i+1)%N].clone().sub(loop[(i+N-1)%N]);return V(a.z,0,-a.x).normalize()});
const border=(d,y)=>loop.map((p,i)=>p.clone().addScaledVector(outward[i],d).setY(y));
const shore=border(.21,deck), sandFinish=new T.MeshPhongMaterial({map:sandTex,color:lin(0xffd998),specular:0x080808,side:T.DoubleSide});
const sandTop=rounded(W-.46,D-.46,1.07);
sandTop.holes.push(new T.Path(shore.map(v=>new T.Vector2(v.x,-v.z))));
function sandUV(g){
 const p=g.attributes.position,u=g.attributes.uv;
 for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/W+.5,p.getY(i)/D+.5);return g
}
const topLayer=mesh(board,sandUV(new T.ShapeGeometry(sandTop,12)),sandFinish,0,deck,0);
topLayer.rotation.x=-pi/2;
function strip(rows,palette){
 const verts=[],cols=[],uv=[],indices=[];
 rows.forEach((row,j)=>row.forEach((p,i)=>{
  verts.push(p.x,p.y,p.z);lin(palette[j]).toArray(cols,cols.length);uv.push(p.x/W+.5,-p.z/D+.5);
  if(j){const a=(j-1)*row.length+i,b=(j-1)*row.length+(i+1)%row.length;
   indices.push(a,a+row.length,b,b,a+row.length,b+row.length)}
 }));
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 const m=mesh(board,g,new T.MeshPhongMaterial({map:sandTex,vertexColors:true,side:T.DoubleSide,specular:0x060606}),0,0,0);return m
}
strip([border(-.42,-.008),border(-.26,.024),border(-.19,.074),border(.012,.301),border(.085,.351),shore],[0xf8cd80,0xefbd74,0xe8ad5e,0xffd187,0xffe6a8,0xffd998]);
const outline=rounded(W-.46,D-.46,1.07).getPoints(12).map(p=>V(p.x,deck,-p.y));
strip([outline,outline.map(p=>V(p.x*1.007,deck-.046,p.z*1.012)),outline.map(p=>V(p.x*1.009,-.008,p.z*1.015))],[0xffd998,0xffd492,0xebb46d]);
function fence(x,z,angle,len,n){
 const f=group(fixed,x,deck,z);f.rotation.y=angle;
 for(let i=0;i<=n;i++){
  const a=len*i/n-len/2;
  box(f,wood,a,.5,0,.26,1.06,.26,.052);box(f,oak,a,1.016,0,.26,.075,.26,.03);
  for(const y of [.31,.72])cyl(f,0x8d5436,a,y,.137,.034,.018,'z',.034,10);
  if(i<n)for(const y of [.31,.72]){
   box(f,0xda9256,a+len/n/2,y,0,len/n,.17,.124,.028);
   box(f,0xf0b06e,a+len/n/2,y+.065,.013,len/n,.048,.119,.018)
  }
 }
}
fence(-8.32,-.15,pi/2,3.26,2);fence(-6.462,4.881,0,2.967,2);
fence(-5.87,-4.85,0,3.43,2);fence(-2.42,-4.85,0,2.25,1);
fence(3.46,-4.85,0,4.42,3);fence(7.161,4.73,0,1.614,1);
const trees=[];
function tree(x,z,s,i){
 const p=group(fixed,x,deck,z);p.scale.setScalar(s);trees.push(p);
 shadow(p,0,.018,0,2.6,1.78,.32);
 cyl(p,0xa66139,0,.79,0,.205,1.63,'y',.106,9);
 for(const a of [-1,1])rod(p,0xb57144,V(0,.66,0),V(a*.58,1.42,.04),.126,.083,9);
 const shades=i%2?[0x84c43b,0xa6d84a,0x76bb40,0x63ae41]:[0x66b843,0x91cd46,0x52ae49,0x75c844];
 for(const [x,y,z,r,col] of [[.05,1.85,0,.87,0],[.02,2.25,-.09,.77,1],[-.61,1.58,.09,.57,3],[.67,1.57,0,.54,2],[-.26,1.69,.48,.48,0]]){
  const o=poly(p,shades[col],x,y,z,r,r*1.055,r,1);o.rotation.set(.2+i*.46,col*1.5,.17*i)
 }
 for(const a of [-1,1])oval(p,0x86bc39,a*.21,.1,.03,.2,.14,.24,9)
}
tree(-7.965,-2.239,.698,1);tree(-7.84,2.65,1.03,2);tree(-4.243,-4.366,.748,3);tree(7.934,3.239,.925,4);
function pebble(x,z,r,y=deck){
 const c=choose([0xd2ad87,0xb6a99d,0xe3c399,0xc2ad93]);
 const m=poly(fixed,c,x,y+r*.22,z,r*1.26,r*.75,r,0);m.rotation.y=seeded()*pi;
 shadow(fixed,x,y+.008,z,r*3.55,r*3,.3)
}
for(const [x,z,r] of [[-7.63,3.97,.25],[-7.12,4.14,.11],[-7.74,-2.31,.19],[-7.98,1.83,.13],[-6.07,-3.45,.29],[-5.59,-3.38,.105],[-2.9,-3.21,.16],[1.27,-4.52,.11],[5.42,4.83,.24],[5.01,4.8,.13],[7.99,1.69,.2],[6.82,2.88,.155],[-1.84,4.88,.12],[3.4,4.91,.125]])pebble(x,z,r);
for(let j=0;j<124;j++){
 const x=seeded()*16-8,z=seeded()*9.84-4.92,r=.018+seeded()**3*.055;
 const inner=x>-6.5&&x<5.2&&z>-.54&&z<3.95;
 const y=inner? .006:deck+.003;
 if(inner||z>4.66||z< -3.1||Math.abs(x)>7.33)oval(fixed,j%3?0xeab568:0xfff0b7,x,y,z,r*1.54,.009,r,7)
}
const targets=[];
function target(kind,parent,x,y,z,size,minimum,data){
 const o={kind,parent,loc:V(x,y,z),size,minimum,data};targets.push(o);return o
}
const gardens=[];
function grass(x,z,sz=1,y=deck,interactive=true){
 const p=group(fixed,x,y,z);p.scale.setScalar(sz);shadow(p,0,.012,0,1.32,.75,.24);
 for(let j=-2;j<=2;j++){
  const k=oval(p,[0x6ead3b,0x9ac82f,0x65ad38,0x98ce40,0x76b53c][j+2],j*.156,.24-Math.abs(j)*.044,Math.abs(j)*.04,.115,.32-.023*Math.abs(j),.105,9);
  k.rotation.z=-j*.48
 }
 if(!interactive)return;
 const surprise=group(board,x,y,z);surprise.visible=false;const blossom=group(surprise),shroom=group(surprise);
 cyl(blossom,0x51a642,0,.53,0,.046,.96,'y',.047,10);
 for(let i=0;i<6;i++)oval(blossom,0xff799e,.211*sin(i*pi/3),1.02+.211*cos(i*pi/3),0,.142,.146,.1,12);
 oval(blossom,gold,0,1.02,.088,.165,.169,.11);
 cyl(shroom,cream,0,.36,0,.166,.69,'y',.107,14);oval(shroom,0xff5145,0,.746,0,.4,.293,.383,16);
 for(let i=0;i<6;i++)oval(shroom,ivory,.284*cos(tau*i/6),.924,.26*sin(tau*i/6),.066,.061,.074,10);
 batch(blossom);batch(shroom);
 const item={surprise,blossom,shroom,start:-100};gardens.push(item);target('grass',p,0,.29,0,.55,24,item)
}
[[-7.93,3.5,1.13],[-7.72,-1.82,.91],[-6.99,-3.93,1.17],[-2.3,-3.99,1],[-2.028,-4.109,1.12],[5.94,-4.55,.8],[7.57,3.61,1.18],[6.4,2.38,1.22],[4.1,4.79,.94],[-2.35,4.8,1.02],[.2,4.92,.78]].forEach(p=>grass(...p));
const birds=[];
function bird(x,z,angle){
 const p=group(board,x,deck+1.06,z),body=group(p),wings=[];
 body.rotation.y=angle;
 oval(body,0xffd538,0,.259,0,.34,.302,.31);
 oval(body,0xffe047,0,.55,.092,.336,.312,.312);
 oval(body,0xfff3bf,0,.24,.156,.252,.24,.171);
 for(const k of [-1,1]){
  oval(body,0xff9324,k*.13,.04,.078,.1,.052,.144,12);
  oval(body,0x422933,k*.144,.585,.367,.036,.047,.035,12);
  oval(body,0xff8970,k*.211,.514,.322,.053,.036,.03,10)
 }
 oval(body,0xff8c1a,0,.499,.416,.102,.051,.093,10);
 oval(body,0xffb91a,-.04,.839,.053,.061,.14,.042,10).rotation.z=.6;
 batch(body);
 for(const k of [-1,1]){
  const w=group(body,k*.243,.394,0);oval(w,0xffb915,k*.063,-.079,-.01,.108,.176,.198,12);wings.push(w)
 }
 const b={p,body,wings,origin:p.position.clone(),angle,start:-100};birds.push(b);target('bird',p,0,.414,0,.56,28,b)
}
bird(-5.93,-4.85,.63);bird(6.354,4.73,-.46);
const rainbow=[0xff6262,0xffa82d,0xffdb45,0x6adf89,0x4dcdfa,0x9778ff];
const ramp=group(fixed,5.897,deck,-2.111),rampLen=2.76,rampHeight=.78, slope=Math.atan(rampHeight/rampLen);ramp.rotation.y=-.068;
for(const k of [-1,1]){
 plate(ramp,wood,.02,.025,k*1.37,[[0,0],[2.57,0],[2.57,.658]],.168,.022);
 box(ramp,oak,2.55,.341,k*1.21,.22,.72,.16,.03)
}
for(let i=0;i<6;i++){
 const z=(2.5-i)*.476;
 box(ramp,rainbow[i],rampLen/2,rampHeight/2+.047,z,Math.hypot(rampLen,rampHeight),.13,.485,.038).rotation.z=slope
}
for(const k of [-1,1])box(ramp,cream,rampLen/2,rampHeight/2+.056,k*1.466,2.875,.18,.108,.035).rotation.z=slope;
batch(fixed);
// 履帶、駕駛艙、旋轉平台與三個獨立鉸點。
const digger=group(scene,-3.97,0,.05),tracks=group(digger),turret=group(digger);
const pivotX=.88,pivotY=1.48,lane=-.48;
shadow(digger,0,.018,0,5.7,4.14,.57);
box(tracks,amber,0,.51,0,2.78,.48,2.11,.15);
for(const side of [-1,1]){
 const z=side*1.017;
 shadow(tracks,0,.022,z,4.4,1.36,.51,0x824426);
 plate(tracks,tire,0,.486,z,rounded(3.48,.837,.41),.568,.043);
 plate(tracks,rubber,0,.49,z+side*.269,rounded(3.29,.737,.364),.09,.02);
 plate(tracks,0x905736,0,.49,z+side*.317,rounded(3.06,.603,.3),.071,.015);
 for(let i=0;i<12;i++)for(const s of [-1,1])box(tracks,i%2?0x514d56:0x59545a,(i-5.5)*.22,.491+s*.443,z,.193,.083,.621,.028);
 for(const k of [-1,1]){
  for(let j=1;j<=7;j++){
   const a=(j/8-.5)*pi;
   box(tracks,j%2?rubber:0x5e5860,k*(1.31+.44*cos(a)),.49+.44*sin(a),z,.083,.15,.618,.024).rotation.z=k*a
  }
  cyl(tracks,amber,k*1.249,.482,z+side*.361,.284,.071,'z');
  cyl(tracks,0xffcd41,k*1.249,.482,z+side*.398,.21,.055,'z');
  cyl(tracks,0xbd7b2a,k*1.249,.482,z+side*.432,.079,.041,'z',.079,8)
 }
 for(let i=-2;i<=2;i++)cyl(tracks,oak,i*.399,.4,z+side*.357,.139,.054,'z',.139,16);
 box(tracks,gold,0,.543,z+side*.397,1.937,.246,.096,.056)
}
cyl(tracks,0x76503a,0,.946,0,1.146,.14,'y',1.08,38);cyl(tracks,amber,0,1.024,0,1.11,.106);
batch(tracks);
for(const x of [-1.092,0,1.092])target('track',digger,x,.484,1.227,.596,22);
const coach=group(turret);
box(coach,0xd57a0b,-.081,1.162,0,3.2,.313,2.29,.145);
box(coach,gold,-.107,1.298,0,3.181,.303,2.319,.136);
box(coach,gold,-1.01,1.711,0,1.361,.927,2.277,.192);
box(coach,sun,-1.028,2.086,-.014,1.251,.194,2.118,.09);
box(coach,rubber,-1.074,2.182,-.34,.73,.128,1.045,.044);
cyl(coach,0x595361,-1.183,2.432,-.677,.097,.512,'y',.093,14);
rod(coach,rubber,V(-1.183,2.659,-.677),V(-1.277,2.79,-.677),.095,.099);
for(const k of [-1,1]){
 for(let i=0;i<3;i++)box(coach,0x8f521d,-1.064,1.648+i*.133,k*1.145,.632,.056,.041,.02);
 box(coach,0xff603c,-1.702,1.481,k*.831,.054,.16,.347,.025);
 box(coach,gold,.912,1.537,k*.905,.994,.447,.456,.104);
 box(coach,0xa46925,1.414,1.528,k*.927,.056,.238,.311,.046);
 oval(coach,0xfff8c8,1.469,1.53,k*.927,.037,.088,.112,12)
}
const cab=group(coach,.303,1.407,.483);
box(cab,0xe69c11,0,.846,0,1.599,1.736,1.218,.145);
box(cab,gold,0,.919,0,1.602,1.682,1.241,.15);
box(cab,sun,-.021,1.768,0,1.716,.214,1.357,.105);
const glass=0x76c8ec,shine=0xbfefff;
for(const k of [-1,1]){
 plate(cab,gasket,0,0,k*.626,[[-.618,.558],[.141,.558],[.62,.917],[.62,1.523],[-.617,1.523]],.075,.042);
 plate(cab,glass,0,0,k*.669,[[-.532,.647],[.108,.647],[.534,.968],[.534,1.443],[-.532,1.443]],.037,.024);
 plate(cab,shine,0,0,k*.695,[[-.523,1.117],[-.23,1.444],[-.039,1.444],[-.521,.913]],.008,0);
 plate(cab,0x99e3fe,0,0,k*.696,[[-.411,.652],[.321,1.439],[.4,1.439],[-.329,.652]],.009,0);
 box(cab,0x88501d,-.423,.364,k*.644,.284,.075,.054,.026)
}
box(cab,gasket,.794,1.064,0,.109,1.099,1.006,.078);
box(cab,windowBlue,.852,1.064,0,.058,.935,.854,.04);
const frontStripe=group(cab,.886,1.07,0);frontStripe.rotation.y=pi/2;
plate(frontStripe,shine,0,0,0,[[-.41,.167],[-.169,.45],[.058,.45],[-.41,-.086]],.009,0);
cyl(cab,0x8d5629,0,1.913,0,.231,.092);
cyl(cab,0xffb52e,0,1.97,0,.211,.046);
batch(coach);
const beacon=group(turret,.303,3.38,.483),beaconMat=new T.MeshPhongMaterial({color:lin(0xff741b),specular:0x563315,shininess:30,emissive:lin(0xff6908),emissiveIntensity:.08});
cyl(beacon,beaconMat,0,.113,0,.174,.235,'y',.144);
oval(beacon,beaconMat,0,.23,0,.144,.066,.144);oval(beacon,0xffda62,.006,.142,.15,.052,.088,.021);
const lampGlow=sprite(beacon,blur,0,.158,0,1.44,1.44,0xffb72c,0);lampGlow.material.blending=T.AdditiveBlending;
target('digger',turret,.29,2.367,.512,1.16,41);target('digger',turret,-.878,1.876,.068,.82,31);
const boomAnchor=group(turret,pivotX,pivotY,lane),stickAnchor=group(turret,0,0,lane),scoop=group(turret,0,0,lane);
function pin(parent,x,y,width,r){
 cyl(parent,0xa76021,x,y,0,r,width,'z');
 for(const k of [-1,1]){
  cyl(parent,0xf0a62b,x,y,k*width/2,r*.779,.056,'z');
  cyl(parent,0xffe286,x,y,k*(width/2+.041),r*.52,.065,'z',r*.52,8);
  cyl(parent,0x9a764e,x,y,k*(width/2+.082),r*.29,.027,'z',r*.29,8)
 }
}
const boom=group(boomAnchor),stick=group(stickAnchor),bucket=group(scoop);
plate(boom,gold,0,0,0,[[-.09,-.129],[.75,.052],[2.319,-.168],[2.406,.102],[.789,.544],[.574,.484],[-.109,.139]],.452,.062);
for(const k of [-1,1]){
 plate(boom,sun,0,0,k*.235,[[.222,.112],[.716,.364],[2.205,.034],[.753,.211]],.023,.009);
 rod(boom,0x915126,V(.197,-.054,k*.254),V(.872,.028,k*.254),.047);
 rod(boom,0xffac04,V(.203,-.053,k*.257),V(.56,-.006,k*.257),.09)
}
rod(boom,0x96602c,V(.719,.527,0),V(2.365,.3,0),.052);
rod(boom,0xc8d3d8,V(1.43,.434,0),V(2.358,.318,0),.068);
rod(boom,0xe59310,V(.714,.53,0),V(1.629,.411,0),.108);
rod(boom,0xffce38,V(.709,.54,0),V(1.554,.43,0),.084);
rod(boom,gold,V(2.29,.012,0),V(2.37,.3,0),.106);
pin(boomAnchor,0,0,.63,.211);batch(boom);batch(boomAnchor);
plate(stick,0xffb819,0,0,0,[[-.209,-.19],[.031,-.225],[2.088,-.102],[2.085,.097],[-.31,.201]],.384,.048);
for(const k of [-1,1])box(stick,sun,.868,0,k*.2,1.469,.109,.039,.019).rotation.z=.019;
rod(stick,0x8a5c38,V(.123,.199,0),V(.266,.332,0),.081);
rod(stick,0xadb9c8,V(.259,.333,0),V(1.935,.266,0),.061);
rod(stick,0xf5a515,V(.307,.334,0),V(1.268,.291,0),.106);
rod(stick,0xc47819,V(1.931,.268,0),V(2.056,0,0),.052);
pin(stickAnchor,0,0,.631,.22);batch(stick);batch(stickAnchor);
const bucketOutline=[[-.556,-.29],[-.203,-.378],[.248,-.376],[.504,-.209],[.534,.084],[.404,.348],[.13,.56],[.014,.421],[.291,.169],[.32,-.104],[.134,-.266]];
plate(bucket,0xe5920b,0,0,0,bucketOutline,1.011,.034);
for(const k of [-1,1]){
 plate(bucket,gold,0,0,k*.519,[[-.562,-.301],[-.261,-.376],[.186,-.382],[.437,-.254],[.522,-.062],[.477,.212],[.159,.493],[-.039,.321],[-.116,.057]],.109,.03);
 plate(bucket,sun,0,0,k*.584,[[-.355,-.269],[.192,-.285],[.377,-.181],[.427,.014],[.275,.239],[.145,.303]],.022,.009)
}
for(let j=0;j<4;j++)box(bucket,0xffc332,-.574,-.301,(j-1.5)*.271,.295,.109,.168,.026).rotation.z=.094;
box(bucket,0xffc635,.164,.432,0,.228,.247,.484,.068);
pin(bucket,.133,.531,.65,.161);batch(bucket);
const home={a:.556,r:3.664,h:1.045,p:.037};
let pose={...home};
function putArm(a,r,h,p){
 pose={a,r,h,p};turret.rotation.y=-a;
 const x=Math.sqrt(Math.max(.01,r*r-lane*lane));
 scoop.position.set(x,h,lane);scoop.rotation.z=p;
 const dx=x+.133*cos(p)-.531*sin(p)-pivotX,dy=h+.133*sin(p)+.531*cos(p)-pivotY;
 const d=Math.max(.001,Math.hypot(dx,dy)),extension=Math.max(1,d/4.332);
 const l1=2.365*extension,l2=2.351*extension;
 const b=Math.atan2(dy,dx)+Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
 const c=Math.atan2(dy-l1*sin(b),dx-l1*cos(b));
 boomAnchor.rotation.z=b;stickAnchor.rotation.z=c;
 stickAnchor.position.set(pivotX+l1*cos(b),pivotY+l1*sin(b),lane);
 boom.scale.x=extension;stick.scale.x=l2/2.059
}
function aim(v,h,p){
 const x=v.x-digger.position.x,z=v.z-digger.position.z,r=Math.hypot(x,z);
 return {a:Math.atan2(z,x)-Math.asin(clamp(lane/r,-1,1)),r,h,p}
}
function armBetween(u,v,t,arc=0){
 t=smooth(t);
 const angle=Math.atan2(sin(v.a-u.a),cos(v.a-u.a));
 putArm(u.a+angle*t,mix(u.r,v.r,t),mix(u.h,v.h,t)+arc*sin(t*pi),mix(u.p,v.p,t))
}
putArm(home.a,home.r,home.h,home.p);
// 藍白卡車。輪軸、車斗、駕駛座與載物格共用行車座標。
const parking=V(1.356,deck,-2.423),truck=group(scene),bounce=group(truck),cabBounce=group(bounce,3.087,0,0);
truck.position.copy(parking);truck.rotation.y=-.068;
const base=group(bounce),tray=group(bounce,0,0,0),body=group(cabBounce),wheels=[];
const contactShadows=[];
const truckShade=shadow(truck,1.03,.012,0,8.15,3.93,.52,0x915520);
box(base,navy,1.006,.767,0,6.01,.395,1.94,.14);
box(base,0x8697ab,1.053,.99,0,5.973,.221,2.147,.072);
box(base,0x5a6677,-1.968,.723,0,.236,.24,2.212,.069);
for(const k of [-1,1]){
 box(base,0xff5753,-2.097,.737,k*.839,.062,.146,.258,.031);
 box(base,0x778794,1.176,.672,k*1.029,1.59,.469,.385,.088);
 box(base,0xaabac5,1.176,.7,k*1.15,1.414,.482,.21,.075);
 for(const x of [.773,1.589])box(base,0x677c8e,x,.7,k*1.259,.064,.461,.06,.025);
 for(const x of [-.915,3.146]){
  const w=group(truck,x,.62,k*1.053);wheels.push(w);
  cyl(w,tire,0,0,0,.611,.415,'z',.611,32);torus(w,rubber,0,0,k*.136,.487,.13,'z',32);
  cyl(w,0x343846,0,0,k*.228,.435,.062,'z');
  cyl(w,hub,0,0,k*.276,.373,.072,'z');
  cyl(w,0x62778b,0,0,k*.322,.291,.036,'z');
  cyl(w,0xd9e5ef,0,0,k*.358,.193,.067,'z',.193,16);
  for(let i=0;i<6;i++)cyl(w,cream,.244*sin(i*pi/3),.244*cos(i*pi/3),k*.357,.031,.043,'z',.03,7);
  batch(w);contactShadows.push(shadow(truck,x,.015,k*1.04,1.88,1.069,.42))
 }
}
batch(base);
const bedY=1.993,slotRoot=group(bounce,0,bedY,0);
box(tray,deep,0,1.431,0,4.095,.68,2.519,.128);
box(tray,0x418cc1,0,bedY-.138,0,4.007,.266,2.39,.042);
box(tray,0x4f9ed2,0,bedY-.031,0,3.964,.062,2.29,.023);
for(const k of [-1,1]){
 const z=k*1.241;
 plate(tray,blue,0,0,z,[[-2.183,2.097],[-1.811,1.125],[1.766,1.125],[2.004,2.102]],.178,.051);
 for(let j=0;j<4;j++){
  const u=(j-1.5)*.91;
  const panel=group(tray,u-.02,1.628,k*1.336);panel.rotation.z=.047*u;
  box(panel,deep,0,0,0,.771,.723,.051,.052);
  box(panel,0x359ddd,.006,.012,k*.029,.652,.607,.044,.033)
 }
 box(tray,skyBlue,-.043,2.138,k*1.255,4.414,.181,.239,.054);
 box(tray,0x29a1df,-.014,1.123,k*1.251,3.694,.122,.177,.037)
}
box(tray,blue,-1.999,1.637,0,.206,1.137,2.601,.059).rotation.z=.301;
box(tray,skyBlue,-2.185,2.123,0,.23,.19,2.704,.046);
box(tray,blue,1.961,1.686,0,.145,1.168,2.579,.038);
box(tray,skyBlue,1.97,2.217,0,.206,.173,2.707,.052);
batch(tray);
box(body,0xede2ca,.039,1.353,0,2.071,.873,2.354,.166);
box(body,ivory,.038,1.49,0,2.048,.844,2.398,.179);
plate(body,cream,0,0,0,[[-.864,1.603],[-.858,2.664],[-.731,2.827],[.492,2.827],[.669,2.737],[.939,1.714]],2.362,.087);
box(body,ivory,-.114,2.874,0,1.688,.15,2.369,.068);
const windshield=group(body,.859,2.201,0);windshield.rotation.z=.245;
box(windshield,gasket,0,0,0,.109,1.033,2.023,.088);
box(windshield,glass,.058,0,0,.08,.894,1.887,.061);
const glint=group(windshield,.104,0,0);glint.rotation.y=pi/2;
plate(glint,shine,0,0,0,[[-.89,.041],[-.517,.427],[-.184,.427],[-.884,-.319]],.011,.002);
plate(glint,0xa8e9fa,0,0,0,[[-.639,-.422],[.112,.427],[.236,.427],[-.516,-.422]],.011,.002);
box(body,0x728398,1.065,.831,0,.334,.328,2.594,.106);
box(body,0xacbfd1,1.13,.861,0,.258,.227,2.54,.071);
box(body,0xa1a1a5,1.09,1.312,0,.122,.53,1.038,.094);
box(body,0x34495b,1.153,1.307,0,.061,.404,.887,.042);
for(let i=-1;i<=1;i++)box(body,0xabbbbf,1.199,1.307+i*.116,0,.043,.041,.789,.018);
for(const k of [-1,1]){
 plate(body,gasket,0,0,k*1.18,[[-.69,1.864],[.69,1.864],[.463,2.659],[-.69,2.659]],.086,.044);
 plate(body,windowBlue,0,0,k*1.224,[[-.612,1.957],[.581,1.957],[.392,2.576],[-.612,2.576]],.041,.025);
 plate(body,shine,0,0,k*1.249,[[-.601,2.181],[-.25,2.569],[.029,2.569],[-.521,1.964],[-.601,1.964]],.011,0);
 box(body,0x788496,-.496,1.634,k*1.196,.338,.082,.081,.035);
 rod(body,navy,V(.637,2.176,k*1.202),V(.654,2.204,k*1.433),.048);
 box(body,navy,.661,2.253,k*1.437,.195,.349,.141,.061);
 cyl(body,0xb5925d,1.075,1.364,k*.835,.236,.132,'x');
 cyl(body,0xffd254,1.162,1.364,k*.835,.187,.089,'x');
 oval(body,0xfff8bc,1.224,1.364,k*.835,.046,.149,.149);
 box(body,0xffb52f,.359,2.99,k*.892,.223,.106,.278,.048);
 const arch=group(body,.059,.614,k*1.219);
 const a=new T.Shape();a.absarc(0,0,.826,.08,pi-.08,false);a.absarc(0,0,.69,pi-.08,.08,true);a.closePath();
 plate(arch,blue,0,0,0,a,.292,.031)
}
cyl(body,0x647689,-1.007,1.394,-1.078,.088,1.819);cyl(body,0x45516a,-1.007,2.294,-1.078,.117,.135);
batch(body);
target('truck',cabBounce,.152,1.744,.355,1.34,42);target('truck',cabBounce,.49,1.933,-.631,.783,29);
target('truck',cabBounce,.096,1.118,1.091,.833,26);
const sign=group(scene,-2.227,deck,-4.427);
sign.rotation.y=.265;
const frame=group(sign,0,2.131,0),post=group(sign);
box(post,woodEdge,0,1.02,0,.315,2.095,.241,.038);
box(post,oak,-.034,1.11,.038,.203,2.111,.245,.027);shadow(sign,0,.009,0,1.24,.68,.35);
batch(post);
box(frame,0xa9622e,0,0,0,2.258,2.102,.31,.146);
box(frame,woodMat(0xffbd70),0,.043,.09,2.211,2.045,.307,.137);
box(frame,woodMat(0xffda8e),0,.057,.17,2.023,1.831,.163,.079);
for(const x of [-.872,.872])for(const y of [-.679,.79]){
 cyl(frame,0xa85c28,x,y,.269,.068,.046,'z',.068,14);oval(frame,0xfadd9d,x-.013,y+.018,.298,.025,.022,.009)
}
batch(frame);
const digitShapes=[
'M9 4C1 4 1 24 9 24S17 4 9 4Z','M3 8L9 4V24','M3.5 8Q5 4 10 4C18 4 17 12 11 16L3 24H16','M4 6C15 0 20 12 9 13C20 13 17 28 3 22',
'M13 24V4L2 18H17','M15 4H5L4 13C17 5 22 29 3.5 22.5','M14 4Q4 3 3 16C3 27 16 26 16 18C16 10 6 10 3 16','M2 4H16L7 24','M9 13C1 13 2 4 9 4S17 13 9 13S1 24 9 24S17 13 9 13Z','M5 24Q15 25 16 12C16 1 3 2 3 10C3 18 13 18 16 12'
].map(d=>new Path2D(d));
function numberPaint(q,n,y,size,plus,strokes){
 const s=String(n),width=21*s.length-2+(plus?17:0)-(s[0]==='1'?4:0);
 q.save();q.translate(256,y);q.scale(size,size);q.translate(-width/2,-14);
 q.lineCap='round';q.lineJoin='round';
 const paths=new Path2D();
 let dx=0;
 if(plus){paths.moveTo(0,14);paths.lineTo(12,14);paths.moveTo(6,8);paths.lineTo(6,20);dx=18}
 for(const c of s){paths.addPath(digitShapes[+c],new DOMMatrix().translate(dx,0));dx+=c==='1'?17:21}
 for(const [color,w,d] of strokes){
  q.save();q.translate(0,d);q.lineWidth=w;q.strokeStyle=color;q.stroke(paths);q.restore()
 }
 q.restore()
}
const signMap=texture(512,512,()=>{});decal(frame,signMap,0,.068,.272,1.82,1.846);
function signNumber(n){
 const q=signMap.image.getContext('2d');q.clearRect(0,0,512,512);
 numberPaint(q,n,256,n>9?11.5:15.3,false,[['#fff0b4',6.25,.91],['#84431f',6.18,-.24],['#60351d',5.84,.12]]);
 signMap.needsUpdate=true
}
const bubbleMaker=group(scene,6.302,deck,.501),pump=group(bubbleMaker);
bubbleMaker.rotation.y=-.163;
shadow(bubbleMaker,0,.01,0,2.29,1.22,.39);
box(pump,wood,0,.208,0,1.337,.31,1.026,.118);
box(pump,oak,0,.557,0,1.171,.769,.912,.135);
box(pump,maple,0,.888,0,1.271,.135,1.013,.064);
cyl(pump,0x2cb8b3,0,1.063,0,.306,.309,'y',.416);
cyl(pump,0x207487,0,1.226,0,.349,.045);
torus(pump,0x84f1ec,0,1.242,0,.395,.084);
for(const [x,y,r] of [[-.179,.543,.142],[.092,.659,.093],[.216,.46,.065]]){
 cyl(pump,0xf8ffff,x,y,.46,r,.082,'z');
 cyl(pump,0x55cdea,x,y,.514,r*.72,.061,'z')
}
box(pump,0xe85135,.657,.68,0,.165,.291,.339,.078);
batch(pump);target('machine',bubbleMaker,0,.755,0,.862,32);
function digitSVG(s){
 s=String(s);let x=0,uses='';
 for(const c of s){uses+='<use href="#d'+c+'" x="'+x+'"/>';x+=c==='1'?15:c==='-'?19:21}
 return '<svg viewBox="-1 0 '+x+' 28" class="digit" style="aspect-ratio:'+x+'/28;--digit-width:'+(x*1.23/28)+'em" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="5.3" aria-hidden="true">'+uses+'</svg>'
}
const DIFF_KEYS=['easy','normal','hard'];
const DIFF_LABELS=(window.KPBDiffPicker&&KPBDiffPicker.labels)||{easy:'簡單',normal:'普通',hard:'困難'};
const store=window.KPBStorage?KPBStorage('excavator-loading'):null;
const savedDiff=store&&store.get('diff');
let difficulty=Math.max(0,DIFF_KEYS.indexOf(savedDiff)),goal=5,loaded=0,clock=0,worldScale=1,viewW=1,viewH=1;
if(difficulty<0)difficulty=0;
function paintDiff(){
 const name=DIFF_LABELS[DIFF_KEYS[difficulty]]||'簡單';
 const chip=$('#diffChip');
 chip.textContent=name;
 chip.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function meter(){
 $('#meter').innerHTML=digitSVG(loaded)+'<svg viewBox="0 0 10 28" class="sep"><path d="M8 3L2 25" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/></svg>'+digitSVG(goal);
 $('#progress').setAttribute('aria-label','已裝 '+loaded+' 顆，目標 '+goal+' 顆')
}
function resetDots(){
 const d=$('#dots');d.innerHTML='<i class="dot"></i>'.repeat(goal);
 d.style.setProperty('--n',Math.min(10,goal));$('#progress').classList.toggle('big',goal>10);meter()
}
const slotTexture=texture(256,256,(q,w,h)=>{
 const g=q.createRadialGradient(128,128,25,128,128,128);g.addColorStop(0,'#88eeff47');g.addColorStop(.59,'#fff69145');g.addColorStop(1,'#fffba200');
 q.fillStyle=g;q.fillRect(0,0,w,h);
 q.lineCap='round';q.lineWidth=15;q.strokeStyle='#fffed7';q.shadowColor='#ffea43';q.shadowBlur=18;
 for(let j=0;j<10;j++){q.beginPath();q.arc(128,128,96,tau*j/10,tau*(j+.54)/10);q.stroke()}
});
const slots=[];
for(let i=0;i<20;i++){
 const mark=decal(slotRoot,slotTexture,0,.012,0,1,1);
 mark.rotation.x=-pi/2;slots.push(mark)
}
function setupSlots(){
 const cols=goal>10?10:goal>5?5:goal,step=cols===10? .339:cols===5? .675:Math.min(.939,3.332/cols),r=step*.461;
 for(let i=0;i<slots.length;i++){
  const o=slots[i];o.visible=i<(goal>10?20:goal);o.material.opacity=i<goal?1:.19;
  o.scale.set(r*2.66,r*2.66,1);o.position.set(((i%cols)-(cols-1)/2)*step-.218,.012,goal>5?(i<cols?-.415:.432):-.027)
 }
}
function resize(){
 viewW=window.innerWidth;viewH=window.innerHeight;
 const aspect=viewW/viewH,portrait=aspect<.81;
 const yaw=portrait?1.521:.331,el=portrait? .979:.62;
 sign.rotation.y=portrait?1.523:.265;frame.rotation.x=portrait?-.44:-.107;
 sign.position.set(portrait?-2.097:-2.227,deck,portrait?-3.632:-4.427);
 bubbleMaker.rotation.y=portrait?1.16:.057;
 const hh=portrait?Math.max(20.91,11.86/aspect):Math.max(11.84,20.7/aspect),hw=hh*aspect;worldScale=viewH/hh;
 camera.zoom=1;camera.top=hh/2;camera.bottom=-hh/2;camera.left=-hw/2;camera.right=hw/2;
 controls.target.set(0,.546,0);camera.position.copy(controls.target).addScaledVector(V(cos(el)*sin(yaw),sin(el),cos(el)*cos(yaw)),32);
 controls.minPolarAngle=pi/2-el-(portrait? .07:.1);controls.maxPolarAngle=pi/2-el+.066;
 controls.minAzimuthAngle=yaw-(portrait? .09:.184);controls.maxAzimuthAngle=yaw+(portrait? .09:.161);
 camera.updateProjectionMatrix();controls.update();camera.updateMatrixWorld();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt(3125000/(viewW*viewH))));
 renderer.setSize(viewW,viewH)
}
window.addEventListener('resize',resize,{passive:true});resize();
// 石頭、寶藏和沙堆
function starPoints(r=1){
 return Array.from({length:10},(_,i)=>[r*(i%2? .54:1)*sin(i*pi/5),r*(i%2? .54:1)*cos(i*pi/5)])
}
const twinkle=texture(128,128,(q,w,h)=>{
 q.fillStyle='white';q.beginPath();q.moveTo(64,1);
 q.bezierCurveTo(73,53,79,55,122,64);q.bezierCurveTo(79,73,73,75,64,127);
 q.bezierCurveTo(55,75,49,73,6,64);q.bezierCurveTo(49,55,55,53,64,1);q.fill()
});
function stoneGeometry(prism=false){
 const rings=prism?[[.66,-.69],[.901,-.48],[.862,.437],[.12,1.24]]:[[.682,-.657],[.963,-.377],[1,-.115],[.814,.432],[.516,.739]];
 const n=prism?6:8,positions=[],rgb=[],rows=[];
 for(let j=0;j<rings.length;j++){
  const row=[],r=rings[j][0],y=rings[j][1];
  for(let i=0;i<n;i++){
   const a=(i+.21)*tau/n+j*(prism? .001:.09),rad=r*(prism?1:1+.055*sin(i*4+j));
   row.push(V(rad*sin(a)+.096*y,y+(j>0&&!prism? .051*sin(i*2.251+j*.73):0),rad*cos(a)))
  }rows.push(row)
 }
 const tri=(a,b,c,i,j)=>{
  for(const p of [a,b,c]){
   positions.push(p.x,p.y,p.z);
   if(prism){lin(rainbow[(i+(p.y>.25?1:0)+j)%6]).toArray(rgb,rgb.length)}
   else{const t=1+sin(i*1.939+j*2.767)*.071+j*.014;rgb.push(t,t,t)}
  }
 };
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const a=rows[j-1],b=rows[j],k=(i+1)%n;tri(a[i],a[k],b[i],i,j);tri(a[k],b[k],b[i],i+1,j)
 }
 for(let i=0;i<n;i++){
  const r=rows[rows.length-1];tri(r[i],r[(i+1)%n],V(.038,rings[rings.length-1][1]+.038,0),i,4);
  tri(rows[0][(i+1)%n],rows[0][i],V(0,-.657,0),i,0)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
 const p=g.attributes.position,norm=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const v=V().fromBufferAttribute(p,i);v.y*=1.4;
  const a=V().fromBufferAttribute(norm,i);a.lerp(v.normalize(),prism? .1:.347).normalize().toArray(norm.array,i*3)
 }return g
}
const gemShape=stoneGeometry(),rainbowShape=stoneGeometry(true),stonePaint=colors.map(c=>new T.MeshPhongMaterial({color:lin(c),vertexColors:true,specular:0x342c27,shininess:26,emissive:lin(c),emissiveIntensity:.08}));
const prismPaint=new T.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:22,specular:0x444444});
const specialModels={};
function special(kind){
 if(specialModels[kind])return specialModels[kind];
 const p=new T.Group();
 if(kind==='crystal'){
  mesh(p,rainbowShape,prismPaint,0,0,0).scale.set(.888,1.1,.888)
 }else if(kind==='star'){
  plate(p,0xff9d23,0,.125,0,starPoints(.996),.583,.099);
  plate(p,0xffdf36,0,.125,.27,starPoints(.893),.232,.08);
  p.rotation.set(-.361,.284,.135)
 }else{
  oval(p,0xffca27,0,.293,0,.784,1.083,.784,22);
  for(let i=0;i<11;i++){
   const a=i*2.4,y=-.308+i*.13,r=.777*Math.sqrt(1-((y-.293)/1.082)**2);
   oval(p,i%2?cream:0xff8336,r*cos(a),y,r*sin(a),.142,.159,.131,10)
  }batch(p)
 }
 specialModels[kind]=p;return p
}
const gems=[],piles=[],stock=[],queue=[],carried=[];
const field=[[-6.076,2.08,.543,0],[-4.472,3.142,.549,4],[-2.497,2.368,.507,2],[-1.372,3.588,.58,5],[.101,3.282,.57,3],[.676,1.251,.564,6],[1.987,3.327,.518,1],[1.85,.023,.534,4],[3.52,1.968,.541,0],[4.318,.164,.522,3],[4.125,3.31,.536,5]];
function makeRock(){
 const root=group(scene),wrap=group(root),model=mesh(wrap,gemShape,stonePaint[0],0,0,0);
 const sheen=sprite(root,twinkle,-.323,.592,.522,.364,.413,0xffffff,.943);
 const glowBall=sprite(root,blur,0,.17,0,3.66,3.66,0xffffff,.159);glowBall.material.blending=T.NormalBlending;
 const shade=shadow(scene,0,.017,0,1.75,1.247,.49);
 const o={root,wrap,model,sheen,glowBall,shade,magic:null};
 return o
}
function changeRock(o,kind,index){
 if(o.magic){o.wrap.remove(o.magic);o.magic=null}
 o.kind=kind;o.index=index;
 o.model.material=stonePaint[index];o.model.visible=!kind;
 if(kind){o.magic=special(kind).clone();o.wrap.add(o.magic)}
 o.glowBall.material.color.copy(lin(kind?0xffe87c:colors[index]));
 o.color=kind==='star'||kind==='egg'?0xffc525:colors[index]
}
function spawnRock(site,kind='',first=false){
 const [x,z,r,original]=site,idx=first?original:(original+1+Math.floor(rand(0,6)))%7;
 const o=stock.pop()||makeRock();
 Object.assign(o,{site,r,state:'free',born:first?clock-3:clock,base:r*(kind? .746:.651),time:rand(0,5)});
 changeRock(o,kind,idx);scene.add(o.root);o.root.position.set(x,o.base,z);
 o.root.scale.setScalar(first?r:.001);o.root.rotation.set(0,0,0);
 o.wrap.rotation.set(0,kind? .28:rand(-.44,.44),0);o.shade.position.set(x,.023,z);
 o.shade.visible=o.sheen.visible=o.glowBall.visible=true;
 o.root.visible=true;gems.push(o);return o
}
function recycleRock(o){
 o.root.parent.remove(o.root);o.shade.visible=false;stock.push(o)
}
function refill(first){
 gems.forEach(recycleRock);gems.length=0;queue.length=0;carried.length=0;
 field.forEach(site=>spawnRock(site,'',first));
 for(const p of piles){p.used=false;p.hill.visible=true;p.hill.scale.setScalar(p.size)}
}
function mound(x,z,r){
 const hill=group(scene,x,0,z),h=group(hill);
 const pile=poly(h,0xffc561,0,-.026,0,1.015,.806,.872,1);pile.rotation.y=1.43;
 poly(h,0xffd679,-.175,.128,.04,.676,.658,.616,1);
 poly(h,0xffcf69,.452,.02,.169,.62,.463,.54);
 for(let i=0;i<22;i++){
  const a=tau*seeded(),d=.232+.706*seeded(),s=.021+seeded()**3*.045;
  oval(h,i%3?0xe59838:0xfff1b8,d*cos(a),.806*Math.sqrt(1-d*d)-.017,d*sin(a)*.883,s,.025,s,8)
 }
 batch(h);shadow(hill,0,.016,0,2.77,2.39,.37);
 const star=sprite(hill,twinkle,.134,1.02,.127,.351,.41,0xfff8c1);
 const p={hill,star,size:r,site:[x,z,.555,2],used:false};piles.push(p);target('pile',hill,0,.307,0,.88,29,p)
}
mound(-3.128,3.617,.723);mound(2.020,1.761,.714);mound(5.142,1.882,.638);
// 所有音色都由第一次手勢解鎖的同一個 AudioContext 產生。
let audio=null,master,noiseBuffer,muted=false;
function unlock(){
 try{
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   audio=new AC();master=audio.createGain();master.gain.value=muted?0:.52;
   const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-13;limiter.ratio.value=6;
   master.connect(limiter);limiter.connect(audio.destination);
   noiseBuffer=audio.createBuffer(1,audio.sampleRate*1.4,audio.sampleRate);
   const buf=noiseBuffer.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1
  }
  if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
 }catch(e){audio=null}
}
function note(hz,dur=.24,vol=.12,type='sine',delay=0,to=hz,attack=.012,bend){
 if(!audio||muted)return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,t);
 if(bend)for(const [f,x] of bend)o.frequency.exponentialRampToValueAtTime(f,t+dur*x);
 o.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(master);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+dur+.012)
}
function noise(dur,f,vol,delay=0,end=350){
 if(!audio||muted)return;
 const t=audio.currentTime+delay,o=audio.createBufferSource(),g=audio.createGain(),b=audio.createBiquadFilter();
 o.buffer=noiseBuffer;b.type='bandpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(end,t+dur);b.Q.value=.74;
 o.connect(b);b.connect(g);g.connect(master);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.onended=()=>{o.disconnect();b.disconnect();g.disconnect()};o.start(t);o.stop(t+dur)
}
const pitches=[0,2,4,5,7,9,11];
function xylo(n,delay=0){
 const i=n-1,hz=261.625565*Math.pow(2,(pitches[i%7]+12*Math.floor(i/7))/12);
 note(hz,.79,.29,'sine',delay,hz,.004);note(hz*2.003,.31,.072,'sine',delay,hz*2,.003);
 note(hz*3.97,.15,.047,'sine',delay,hz*3.96,.002);
 noise(.083,700,.069,delay,280)
}
function motor(){
 noise(.89,177,.085,0,282);note(71,.89,.071,'triangle',0,85,.07,[[109,.51]]);
 note(135,.88,.026,'sine',0,163,.06)
}
function digSound(){noise(.49,1453,.183,0,394);noise(.27,2311,.082,.133,983);note(124,.154,.077,'triangle',.052,78)}
function honk(){
 for(const [delay,f] of [[0,333],[.232,416]]){
  note(f,.386,.201,'triangle',delay,f*.961,.024,[[f*1.053,.26]]);
  note(f*1.261,.33,.115,'triangle',delay,f*1.21,.023);
  note(f*2,.274,.067,'sine',delay,f*2.047,.019)
 }
}
function boing(){note(189,.938,.196,'triangle',0,167,.008,[[696,.13],[197,.29],[528,.456],[253,.584],[428,.692],[260,.821]]);note(936,.228,.069,'sine',.105,475)}
function sunny(){[5,8,10,12,13,15].forEach((i,k)=>xylo(i,.085*k))}
function chirp(){for(let i=0;i<3;i++)note(1210+i*115,.257,.066,'sine',i*.188,1153,.019,[[2147,.36]])}
function whistle(){note(622,.346,.11,'sine',0,1182,.046);note(1175,.368,.096,'sine',.192,764,.039)}
function pop(){note(332,.182,.145,'sine',0,1246,.007);note(1134,.119,.061,'sine',.032,1406)}
function fireSound(){noise(.744,565,.136,0,96);note(164,.296,.135,'sine',0,42);noise(.391,3471,.045,.143,1418)}
function soar(){noise(1.061,402,.105,0,3201);note(153,1.166,.154,'triangle',0,1443,.146);[1,3,5,8,10,12,15].forEach((i,k)=>xylo(i,.076*k))}
$('#sound').addEventListener('click',()=>{
 unlock();muted=!muted;$('#sound').setAttribute('aria-pressed',String(muted));
 $('#sound').setAttribute('aria-label',muted?'開啟音效':'靜音');
 if(audio){master.gain.cancelScheduledValues(audio.currentTime);master.gain.setTargetAtTime(muted?0:.52,audio.currentTime,.012)}
 if(!muted)xylo(6)
});
// 特效使用各自的存活時間，離場時移除節點，僅保留共用幾何與貼圖。
const effects=[],bubbles=[],numberMaps=new Map();
const bubbleGeometry=new T.SphereGeometry(1,22,14);
const bubbleShader=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{alpha:{value:1},phase:{value:0}},
 vertexShader:'varying vec3 vN; void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vN;
 uniform float alpha;
 uniform float phase;
 void main(){
 vec3 n=normalize(vN);
 float r=1.-max(n.z,0.);
 vec3 hue=vec3(.73,.84,.86)+vec3(.26,.158,.139)*cos(6.*n.x-4.*n.y+phase+vec3(0.,2.1,4.2));
 float flash=pow(max(0.,dot(n,normalize(vec3(-.46,.55,.68)))),76.);
 flash+=.92*pow(max(0.,dot(n,normalize(vec3(-.15,.75,.68)))),260.);
 float arc=.73*smoothstep(.68,.99,-n.y)*smoothstep(.2,.51,r);
 float edge=smoothstep(.48,.91,r);
 vec3 col=mix(hue,vec3(1.),clamp(flash+edge*.96+arc,0.,1.));
 gl_FragColor=vec4(col,alpha*clamp(.103+.89*pow(r,.9)+2.2*flash+arc,.05,.97));
 }`
});
const starGeo=geo('particleStar',()=>{
 const g=new T.ExtrudeGeometry(new T.Shape(starPoints().map(([x,y])=>new T.Vector2(x,y))),{depth:.162,bevelSize:.081,bevelThickness:.08,bevelSegments:2});
 g.center();return g
});
const heartGeo=geo('particleHeart',()=>{
 const s=new T.Shape();s.moveTo(0,-.8);s.bezierCurveTo(-2,.39,-.546,1.332,0,.437);s.bezierCurveTo(.546,1.332,2,.39,0,-.8);
 const g=new T.ExtrudeGeometry(s,{depth:.174,bevelThickness:.08,bevelSize:.071,bevelSegments:2});g.center();return g
});
const noteMap=texture(128,128,(q,w,h)=>{
 q.lineJoin='round';q.fillStyle='#fff';q.beginPath();q.moveTo(32,27);q.lineTo(105,10);q.lineTo(105,85);q.lineTo(94,85);q.lineTo(94,37);q.lineTo(43,49);q.lineTo(43,103);q.lineTo(32,103);q.fill();
 for(const [x,y] of [[25,101],[87,84]]){q.beginPath();q.ellipse(x,y,19,14,-.38,0,tau);q.fill()}
});
const featherMap=texture(128,128,q=>{
 q.beginPath();q.moveTo(23,109);q.quadraticCurveTo(9,37,110,13);q.quadraticCurveTo(115,94,23,109);
 q.shadowColor='#ffdd61';q.shadowBlur=12;q.fillStyle='#fffdbc';q.fill();q.beginPath();q.moveTo(14,119);q.lineTo(94,39);q.strokeStyle='white';q.lineWidth=5;q.stroke()
});
function world(o,x=0,y=0,z=0){o.updateWorldMatrix(true,false);return o.localToWorld(V(x,y,z))}
function addFx(obj,life,tick,dispose,tag=''){
 if(effects.length>=360)removeFx(0);
 const f={obj,life,tick,dispose,age:0,tag};effects.push(f);return f
}
function removeFx(i){
 if(i<0)return;
 const f=effects[i];effects.splice(i,1);if(f.obj.parent)f.obj.parent.remove(f.obj);
 if(f.dispose)f.dispose();else if(f.obj.material)f.obj.material.dispose()
}
function updateFx(dt){
 for(let i=effects.length-1;i>=0;i--){
  const e=effects[i];e.age+=dt;
  if(e.age>=e.life)removeFx(i);else e.tick(e.age/e.life,e.age)
 }
}
function burst(kind,pos,n=10,power=1){
 for(let i=0;i<n;i++){
  const dust=kind==='sand',star=kind==='star',heart=kind==='heart',fire=kind==='fire',feather=kind==='feather',music=kind==='music';
  const c=dust?choose([0xffc762,0xe39e45,0xffe6a0]):heart?choose([0xff4672,0xff7c9f]):star?0xffd631:feather?0xfff9af:kind==='shine'?choose([0xffe57d,0xffffff]):choose(rainbow);
  const v=V(rand(-1,1),rand(.2,1.27),rand(-1,1)).normalize();
  let obj,size=rand(.1,.208)*power,life=rand(.6,1.17),g=3.03;
  if(dust||fire||star||heart){
   const m=dust||fire?new T.MeshBasicMaterial({color:lin(c),transparent:true}):new T.MeshPhongMaterial({color:lin(c),emissive:lin(c),emissiveIntensity:.37,transparent:true});
   obj=mesh(scene,star?starGeo:heart?heartGeo:geo('fleck',()=>new T.IcosahedronGeometry(1,0)),m,0,0,0,false);
   obj.quaternion.copy(camera.quaternion)
  }else obj=sprite(scene,music?noteMap:feather?featherMap:twinkle,0,0,0,1,1,c);
  if(dust){size*=.43;life=rand(.329,.67);g=14.814;v.y+=.447}
  if(fire){size*=.525;v.y=rand(-.83,1.16);g=2.86;life=rand(.794,1.32)}
  if(heart||music){life=rand(1,1.72);size*=heart?1.3:3.4;g=.155;v.y=.8;v.x*=.704}
  if(feather){life=1.664;g=1.62;size*=2.1;v.y=.1}
  if(kind==='shine'){size*=2.15;g=1.006;life=rand(.345,.95)}
  v.multiplyScalar((dust?3.21:fire?3.64:rand(1.173,2.675))*power);
  const spin=rand(-4,4),rotation=rand(-.283,.283);obj.position.copy(pos);obj.scale.setScalar(.001);
  addFx(obj,life,(t,age)=>{
   const run=fire?(1-Math.exp(-2*age))*.793:age;
   obj.position.copy(pos).addScaledVector(v,run);obj.position.y-=.5*g*age*age;
   if(feather||heart)obj.position.x+=.24*sin(age*5+i);
   const s=size*Math.min(1,t*9)*Math.pow(1-t,.42);
   obj.scale.set(s,s,fire?s*2.39:s);
   if(obj.isSprite)obj.material.rotation=rotation+sin(age*spin)*.5;
   else if(fire)obj.quaternion.setFromUnitVectors(V(0,0,1),v.clone().normalize());
   else obj.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),rotation+spin*age*(heart? .145:1)));
   obj.material.opacity=1-smooth((t-.63)/.37)
  })
 }
}
function bubble(start,speed,life=rand(3.3,5.62),scale=rand(.174,.395)){
 if(bubbles.length>=48)return;
 const mat=bubbleShader.clone(),o=mesh(scene,bubbleGeometry,mat,0,0,0,false),phase=rand(0,tau);
 o.position.copy(start);o.scale.setScalar(.005);o.renderOrder=5;
 const f=addFx(o,life,(t,a)=>{
  o.position.copy(start).addScaledVector(speed,a);
  o.position.x+=.32*(sin(phase+a*1.94)-sin(phase));o.position.z+=.234*sin(2.4*a);
  const s=scale*Math.min(1,a*3.52)*(1+.046*sin(phase+a*3.748));
  o.scale.set(s,s*(1+.063*sin(phase+4*a)),s);mat.uniforms.phase.value=phase+a;
  mat.uniforms.alpha.value=1-smooth((t-.78)/.22)
 },()=>{mat.dispose();const j=bubbles.indexOf(f);if(j>=0)bubbles.splice(j,1)},'bubble');
 bubbles.push(f)
}
function popBubble(f){
 const p=f.obj.position.clone();removeFx(effects.indexOf(f));burst('shine',p,6,.649);pop()
}
function halo(){
 const g=group(scene,0,.577,0);
 for(let i=0;i<6;i++){
  const obj=torus(g,glow(rainbow[i]),0,0,0,1,.022,'y',86);obj.material.transparent=true;obj.material.depthWrite=false;obj.castShadow=obj.receiveShadow=false
 }
 addFx(g,1.537,t=>{
  g.children.forEach((o,i)=>{o.scale.setScalar(Math.max(.001,14*easeOut(t)-i*.387));o.material.opacity=.89*(1-smooth((t-.434)/.566))});
  g.position.y=.544+1.34*sin(pi*t)
 },()=>g.children.forEach(o=>o.material.dispose()));
 for(let i=0;i<8;i++)burst('shine',V(rand(-7,7),rand(1.1,3.141),rand(-3,4)),6)
}
function countPop(pos,n,small=false){
 if(!numberMaps.has(n)){
  numberMaps.set(n,texture(512,512,q=>numberPaint(q,n,256,n>9?8.04:11.565,true,[['#8f491c',10,1.81],['#ffffff',10.6,0],['#ff9d0a',6,0],['#ffc125',4.1,-.29]])))
 }
 const m=sprite(scene,numberMaps.get(n),pos.x,pos.y,pos.z,.001,.001);m.material.depthTest=false;m.renderOrder=20;
 const strength=small?1.383:2.388;
 addFx(m,1.063,(t,a)=>{
  const s=strength*(easeOut(t*5.8)+.146*sin(17*t)*Math.exp(-3*t));
  m.position.y=pos.y+(small? .537:1.044)*easeOut(t);m.scale.set(s,s,1);m.material.opacity=1-smooth((t-.639)/.361)
 })
}
function launchTrail(){
 const groupTrail=group(scene),count=42;
 for(let i=0;i<6;i++){
  const g=new T.BufferGeometry(),ix=[];
  for(let j=0;j<count;j++){const a=j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(new Float32Array((count+1)*6),3));
  const m=glow(rainbow[i]);m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide;
  const ribbon=mesh(groupTrail,g,m,0,0,0,false);ribbon.frustumCulled=false;ribbon.renderOrder=3
 }
 addFx(groupTrail,1.61,(t,a)=>{
  const back=world(tray,-1.72,1.427,0);
  const length=(3.74+Math.min(4.362,a*5.45))*(1-smooth((t-.635)/.365));
  groupTrail.children.forEach((m,i)=>{
   const v=m.geometry.attributes.position;
   for(let j=0;j<=count;j++){
    const u=j/count,x=back.x-length*(1-u),y=1.237+(back.y-1.237)*u*u+.231*sin(u*pi);
    const width=(.08+.92*easeOut(u*1.537))*easeOut(t*5.34);
    for(let k=0;k<=1;k++){
     const side=(i+k-3)*width;
     v.setXYZ(j*2+k,x,y+side*.187,back.z-.069*(back.x-x)-side*.195)
    }
   }
   v.needsUpdate=true;m.material.opacity=.939*(1-smooth((t-.559)/.441))
  })
 },()=>groupTrail.children.forEach(o=>{o.geometry.dispose();o.material.dispose()}))
}
function fireworks(x,y,z){
 const p=V(x,y,z);fireSound();burst('fire',p,27);burst('star',p,9);burst('shine',p,12)
}
// 只有石頭落到底部才計數。裝載、排隊、慶祝和新車進場共用同一條時間軸。
let phase='play',since=0,job=null,rest={...home},restAt=-5,blinkUntil=0,turnAt=-8,waveAt=-8,wavePending=false;
let hornAt=-8,boingAt=-8,loadedAt=-8,pumpUntil=-1,lastBubble=-1,jetAt=-2,fireStage=0;
let nextGoals=[],launchPose,refillLater=[];
const levels=[[1,5],[1,10],[11,20]];
function freshGoal(first){
 const [lo,hi]=levels[difficulty];
 if(first)nextGoals=[];
 if(nextGoals.length===0){
  for(let i=lo;i<=hi;i++)nextGoals.push(i);
  for(let i=nextGoals.length-1;i>0;i--){const j=Math.floor(rand(0,i+1));[nextGoals[i],nextGoals[j]]=[nextGoals[j],nextGoals[i]]}
  const k=nextGoals.length-1;
  if(first){const j=nextGoals.indexOf(hi);[nextGoals[k],nextGoals[j]]=[hi,nextGoals[k]]}
  else if(nextGoals[k]===goal)[nextGoals[0],nextGoals[k]]=[nextGoals[k],nextGoals[0]]
 }
 goal=nextGoals.pop();loaded=0;setupSlots();signNumber(goal);resetDots();loadedAt=-5
}
function resetVehicle(){
 truck.position.copy(parking);truck.rotation.set(0,-.068,0);truck.visible=true;
 bounce.scale.setScalar(1);bounce.position.set(0,0,0);bounce.rotation.set(0,0,0);
 cabBounce.position.y=0;cabBounce.rotation.z=0;truckShade.visible=true;
 for(const m of contactShadows)m.visible=true;
 for(const w of wheels)w.rotation.z=0;
 hornAt=boingAt=-8
}
function resetLevel(i){
 difficulty=i;phase='play';job=null;turnAt=-8;waveAt=-8;wavePending=false;blinkUntil=0;refillLater=[];
 for(let j=effects.length-1;j>=0;j--)removeFx(j);
 for(const b of birds)b.start=-100;
 for(const g of gardens)g.start=-100;
 pumpUntil=-1;rest={...home};restAt=-8;putArm(home.a,home.r,home.h,home.p);
 travelView(0);resetVehicle();refill(true);freshGoal(true);paintDiff()
}
$('#diffChip').addEventListener('click',()=>{
 unlock();if(window.KPBDiffPicker)KPBDiffPicker.open()
});
if(window.KPBDiffPicker)KPBDiffPicker.mount({
 getDiff:()=>DIFF_KEYS[difficulty]||'easy',
 setDiff:key=>{
  const i=DIFF_KEYS.indexOf(key);
  if(i<0||i===difficulty)return;
  store&&store.set('diff',key);resetLevel(i);xylo([3,5,8][i])
 }
});
function pick(o){
 if(phase==='full'||phase==='launch'&&clock-since<.39){overload();return}
 if(phase!=='play'||o.state!=='free'||loaded+queue.length+(job?1:0)>=goal)return;
 o.state='waiting';queue.push(o);
 burst('shine',o.root.position.clone().add(V(0,.347,0)),5,.68);
 if(!job)startDig()
}
function startDig(){
 if(!queue.length||phase!=='play'||job)return;
 const o=queue.shift(),spot=o.root.position.clone(),grab=aim(spot,spot.y,.017),slot=slots[loaded];
 const end=world(slotRoot,slot.position.x,0,slot.position.z);
 const pre={...grab,r:grab.r+.335,h:1.339,p:.451};
 const high={...grab,r:Math.max(2.78,Math.min(4.251,grab.r)),h:2.61,p:-.429};
 const pour=aim(end,bedY+deck+1.422,.993);pour.r+=.215;
 job={o,spot,slot,start:clock,from:{...pose},pre,grab,high,pour,carry:{...pour,p:-.39,h:pour.h+.106},picked:false,dropped:false,scrape:false};
 o.state='dig';motor();waveAt=-8;turnAt=-8
}
function intoBucket(j){
 const o=j.o;j.picked=true;o.shade.visible=false;o.state='carry';
 if(!o.kind&&Math.random()<.10){
  changeRock(o,Math.random()<.5?'egg':'crystal',o.index);
  burst('star',j.spot,6,.676);xylo(8);xylo(10,.086)
 }
 scoop.add(o.root);o.root.position.set(0,0,0);
 o.sheen.visible=false;o.glowBall.visible=!!o.kind;
 if(field.includes(o.site)&&goal-loaded>=7)refillLater.push({when:clock+.889,site:o.site});
 motor()
}
function release(j){
 const o=j.o;j.dropped=true;o.state='fall';
 const point=world(o.root);slotRoot.updateWorldMatrix(true,false);j.fallFrom=slotRoot.worldToLocal(point);
 slotRoot.add(o.root);o.root.position.copy(j.fallFrom);
 const limit=goal>10? .147:goal>4? .302:goal===4? .351:.422;
 j.finalSize=limit*(o.kind==='star'? .85:1);
 j.dropTo=V(j.slot.position.x,j.finalSize*.67+.034,j.slot.position.z)
}
function settle(j){
 const o=j.o;job=null;o.state='loaded';o.landTime=clock;o.endY=j.dropTo.y;
 o.root.position.copy(j.dropTo);o.root.scale.setScalar(j.finalSize);o.root.rotation.set(0,0,0);
 o.glowBall.visible=false;j.slot.visible=false;carried.push(o);
 loaded++;loadedAt=clock;const pos=world(o.root);
 const dot=$('#dots').children[loaded-1];dot.style.setProperty('--gem','#'+o.color.toString(16).padStart(6,'0'));dot.classList.add('filled');meter();
 xylo(loaded);burst('shine',pos,12,.856);countPop(world(slotRoot,0,.366,.197),loaded);
 countPop(world(frame,-1.37,-.373,.448),loaded,true);
 burst('shine',world(frame,.67,.176,.325),5,.545);
 if(o.kind){sunny();halo();burst('star',pos,11,1.04)}
 rest={...pose};restAt=clock;
 if(loaded===goal){celebrate();return}
 if(wavePending){wavePending=false;waveAt=clock;blinkUntil=clock+1.5}
 if(queue.length)startDig()
}
function animateDig(){
 const j=job,o=j.o,t=clock-j.start;
 if(t<.506)armBetween(j.from,j.pre,t/.506,1.167);
 else if(t<.846)armBetween(j.pre,j.grab,(t-.506)/.34);
 else if(t<1.191)armBetween(j.grab,j.high,(t-.846)/.345);
 else if(t<1.819)armBetween(j.high,j.carry,(t-1.191)/.628,.563);
 else armBetween(j.carry,j.pour,(t-1.819)/.297);
 if(!j.scrape&&t>=.71){j.scrape=true;digSound();burst('sand',j.spot,12,.65)}
 if(t>=.846&&!j.picked)intoBucket(j);
 if(j.picked&&!j.dropped){
  const u=smooth((t-.846)/.175);
  o.root.position.set(-.204*u,.126*u,0);o.root.scale.setScalar(mix(o.r,o.kind? .383:.467,u));
  o.root.rotation.z=-scoop.rotation.z*.72
 }
 if(t>=2.068&&!j.dropped)release(j);
 if(j.dropped){
  const u=clamp((t-2.068)/.395);
  o.root.position.lerpVectors(j.fallFrom,j.dropTo,smooth(u));o.root.position.y=mix(j.fallFrom.y,j.dropTo.y,u*u);
  o.root.rotation.z=.332*sin(pi*u);o.root.scale.setScalar(mix(o.kind? .383:.467,j.finalSize,smooth(u)));
  if(u>=1)settle(j)
 }
}
function idleArm(){
 const a=clock-waveAt,u=(clock-turnAt)/2.83;
 if(u>=0&&u<1){
  const lift=smooth(u/.191)*(1-smooth((u-.805)/.195));
  putArm(home.a+tau*smooth((u-.136)/.728),home.r-lift*1.201,home.h+lift*1.698,home.p-.48*lift);
  return
 }
 const wave=a<1.589?Math.max(0,sin(a*pi/1.589))*(1.75-.594*cos(3*pi*a)):0;
 const idle={...home,h:home.h+.061*sin(1.655*clock)+wave,r:home.r-.267*wave,p:home.p-.281*wave};
 armBetween(rest,idle,(clock-restAt)/.696,.428)
}
function vehicleHonk(hearts=true){
 hornAt=clock;honk();
 if(hearts)burst('heart',world(cabBounce,-1.026,2.435,-1.091),10,.891)
}
function overload(){
 if(clock-boingAt<.262)return;
 boingAt=clock;boing();burst('music',world(tray,.232,2.27,0),11,1.076)
}
function suspension(){
 const h=clock-hornAt,b=clock-boingAt;
 const honking=h<.82?Math.abs(sin(h*pi/.38))*Math.max(0,1-h/.82):0;
 const boinging=b<1?sin(19*b)*Math.exp(-3.56*b):0;
 cabBounce.position.y=honking*.258;cabBounce.rotation.z=.086*honking;
 bounce.position.y=.125*honking+.116*boinging;
 bounce.scale.set(1+.041*honking+.122*boinging,1-.076*honking+.212*boinging,1+.149*boinging);
 bounce.rotation.z=.08*boinging;bounce.rotation.x=.066*boinging
}
function celebrate(){
 phase='full';since=clock;launchPose={...pose};blinkUntil=clock+5.289;fireStage=0;jetAt=clock;
 vehicleHonk(false);burst('star',world(tray,0,2.374,0),14,.925)
}
function travelView(amount){
 const w=viewW/worldScale,h=viewH/worldScale,portrait=viewW/viewH<.81;
 const dx=(portrait? .141:3.957)*amount,dy=(portrait?-3.153:-.336)*amount;
 camera.left=-w/2+dx;camera.right=w/2+dx;camera.top=h/2+dy;camera.bottom=-h/2+dy;
 camera.zoom=1-.115*amount;camera.updateProjectionMatrix()
}
function drive(distance,fly){
 const d=distance,lift=fly?Math.max(0,(d-4.731)/15):0;
 truck.position.x=parking.x+d;truck.position.z=parking.z+d*.068;
 truck.position.y=parking.y+Math.min(.323,Math.max(0,(d-3.681)*.286))+(fly?Math.max(-.154,lift*(11.52-9.57*lift)):0);
 truck.rotation.z=fly?smooth((d-.95)/3.613)*.375-.664*lift:.124*sin(pi*clamp(d/7.5));
 truckShade.visible=d<1.935;
 for(const m of contactShadows)m.visible=d+m.position.x<4.46;
 for(const w of wheels)w.rotation.z=-d/.622
}
function nextTruck(){
 phase='arrive';since=clock;resetVehicle();freshGoal(false);refillLater=[];refill(false);drive(offscreen(),false);motor()
}
function offscreen(){return Math.max(18,viewW/worldScale*.681+8.21)}
function animateWin(){
 const t=clock-since;
 if(phase==='arrive'){
  idleArm();drive(offscreen()*(1-smooth(t/1.19)),false);
  if(t>=1.19){phase='play';resetVehicle();xylo(3);xylo(5,.141);burst('shine',world(frame,.091,.12,.453),9,.691)}
  return
 }
 const elapsed=phase==='full'?t:phase==='launch'?t+1.481:t+2.957;
 const poseCheer={a:.491+.088*sin(elapsed*5.67),r:3.196,h:2.719+.591*sin(7.513*elapsed),p:-.452+.445*sin(7.513*elapsed+.442)};
 armBetween(launchPose,poseCheer,elapsed/.589,.173);
 if(phase==='full'){
  if(clock>=jetAt){
   jetAt=clock+.074;
   bubble(world(tray,-1.85,2.31,.289),V(rand(-1.56,.995),rand(.7,2.2),rand(-.5,1.24)),rand(2.16,3.204))
  }
  if(t>=1.481){phase='launch';since=clock;soar();launchTrail();burst('rainbow',world(tray,-1.911,1.688,0),26,1.359)}
 }else if(phase==='launch'){
  const d=10.68*t*t+1.252*t;
  drive(d,true);travelView(smooth((t-.145)/.752)*(1-smooth((t-.965)/.511)));
  if(clock>=jetAt&&t<1.129){
   jetAt=clock+.044;
   const p=world(tray,-2,1.368,0);bubble(p,V(rand(-2,.3),rand(.41,1.939),rand(-.2,1.4)),rand(1.69,3.81));
   bubble(p,V(rand(-2.9,-1),rand(.23,1.943),rand(-.6,.806)),rand(1.38,2.86),rand(.111,.241));
   burst('rainbow',p,3,.895)
  }
  if(t>.458&&fireStage<1){fireworks(-4.965,4.737,1.232);fireStage=1}
  if(t>.892&&fireStage<2){fireworks(3.922,5.266,-.752);fireStage=2}
  if(t>1.25&&fireStage<3){fireworks(.186,4.374,2.205);fireStage=3}
  if(t>=1.476){
   travelView(0);truck.visible=false;phase='wait';since=clock
  }
 }else if(phase==='wait'){
  if(t>.434&&fireStage<4){fireStage=4;fireworks(5.07,4.812,3.79)}
  if(t>=2){rest={...pose};restAt=clock;nextTruck()}
 }
}
function gardenShow(g){
 g.start=clock;g.surprise.visible=true;g.blossom.visible=Math.random()<.5;g.shroom.visible=!g.blossom.visible;
 pop();xylo(g.blossom.visible?8:5,.066);burst('shine',world(g.surprise,0,.452,.055),7,.564)
}
function uncover(p){
 if(p.used||phase==='wait'||phase==='arrive')return;
 p.used=true;p.hill.visible=false;digSound();
 burst('sand',world(p.hill,0,.407,0),29,.883);
 burst('shine',world(p.hill,0,.623,0),12,1.083);
 spawnRock(p.site,Math.random()<.5?'star':'crystal');xylo(8,.041);xylo(12,.142)
}
function animateWorld(){
 for(const p of piles){
  const s=.32+.134*sin(clock*3.74+p.site[0]);p.star.scale.set(s,s*1.184,1)
 }
 for(const g of gardens){
  const t=clock-g.start;
  if(t>=5.496){g.surprise.visible=false;continue}
  g.surprise.visible=true;g.surprise.scale.setScalar(Math.max(.001,(1-Math.exp(-t*6.454)*cos(t*13.301))*(1-smooth((t-4.847)/.638))));
  g.surprise.rotation.z=.107*sin(t*5)
 }
 for(const b of birds){
  const t=clock-b.start,k=clamp(t/3.6),s=sin(k*pi),a=k*tau,side=b.origin.z<0?1:-1;
  b.p.position.copy(b.origin);
  if(k<1){
   b.p.position.add(V(side*2.168*sin(a),s*(2.077+.156*sin(3*a)),side*2.14*(1-cos(a))));
   b.body.rotation.y=b.angle-a*side;
   if(clock>b.feather){b.feather=clock+.165;burst('feather',world(b.p,0,.23,0),1,.869)}
   if(t>2.51&&!b.sang){b.sang=true;chirp()}
  }else{
   b.body.rotation.y=b.angle+.147*sin(clock*1.717)
  }
  b.body.position.y=.037*(1+sin(clock*2.853));
  b.body.rotation.z=.053*sin(clock*2.258)+s*.26*sin(a);
  b.wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(k>=1? .139:.795+sin(34.39*t)*.965))
 }
 const pumping=clock<pumpUntil;
 pump.scale.y=pumping?1+.083*sin(16*clock):1;
 if(pumping&&clock-lastBubble>.236){
  lastBubble=clock;bubble(world(bubbleMaker,0,1.393,0),V(rand(-1.663,.548),rand(.583,1.467),rand(-.425,.91)),rand(4.125,6.39),rand(.256,.539));
  note(rand(396,696),.164,.036,'sine',0,1117)
 }
 for(let i=refillLater.length-1;i>=0;i--){
  const r=refillLater[i];if(clock>=r.when){spawnRock(r.site);refillLater.splice(i,1)}
 }
 for(const o of gems){
  if(o.state==='loaded'){
   const t=clock-o.landTime;o.root.position.y=o.endY+Math.abs(sin(13.829*t))*Math.exp(-7.3*t)*.222;continue
  }
  if(o.state!=='free'&&o.state!=='waiting')continue;
  const a=clock-o.born,b=clock+o.time,bob=o.state==='waiting'? .183+.075*sin(clock*8.384):o.kind? .115+.047*sin(4*b):0;
  const s=o.r*(a<1.462?1-Math.exp(-a*5.18)*cos(a*10.731):1);
  o.root.scale.setScalar(Math.max(.001,s));
  o.root.position.y=o.base+bob+(a<.49? .454*sin(a*pi/.49):0);
  o.glowBall.material.opacity=(o.kind? .385:.158)+.067*sin(b*3.95);
  const f=.254+.136*(1+cos(b*2.054));o.sheen.scale.set(f,f*1.134,1);
  o.shade.material.opacity=.46-bob*.49;
  if(o.kind)o.wrap.rotation.y=.189+.296*sin(2*b)
 }
 for(let i=loaded;i<goal;i++)slots[i].material.opacity=(i===loaded? .91:.789)+.101*sin(clock*4-i*.447);
 const loadedAge=clock-loadedAt;
 frame.scale.setScalar(1+.172*sin(loadedAge*13.496)*Math.exp(-4.532*loadedAge));
 const blinking=clock<blinkUntil;
 beacon.rotation.y=clock*(blinking?10.917:1.365);
 const luminance=blinking? .55+.4*sin(13.707*clock):.074;
 lampGlow.material.opacity=luminance*.72;beaconMat.emissiveIntensity=luminance
}
// 以可見物件的螢幕中心提供加大的點擊範圍。相鄰目標重疊時，依相對距離判斷。
function project(v){
 v.project(camera);return {x:(v.x+1)*viewW*.5,y:(1-v.y)*viewH*.5}
}
function hit(x,y){
 let best=null,value=1.08;
 function test(point,radius,minPx,kind,data,weight=1){
  const p=project(point),distance=Math.hypot(x-p.x,y-p.y);
  const radiusPx=Math.max(minPx,worldScale*camera.zoom*radius);
  if(distance>radiusPx)return;
  const score=distance/radiusPx*weight;
  if(score<value){value=score;best={kind,data}}
 }
 for(const f of bubbles)if(f.age>.088&&f.age<f.life*.929)test(f.obj.position.clone(),f.obj.scale.x*1.24,21,'bubble',f,.72);
 if(best&&value<.503)return best;
 for(const o of gems)if(o.state==='free'||o.state==='waiting'||o.state==='dig')test(o.root.position.clone(),o.r*1.373,24,'rock',o,.805);
 for(const t of targets){
  if(t.kind==='pile'&&t.data.used||t.kind==='truck'&&!truck.visible)continue;
  const v=world(t.parent,t.loc.x,t.loc.y,t.loc.z);
  test(v,t.size,t.minimum,t.kind,t.data,t.kind==='grass'?1.056:1)
 }
 return best
}
function handle(t){
 if(!t)return;
 const d=t.data;
 switch(t.kind){
  case 'rock':pick(d);break;
  case 'pile':uncover(d);break;
  case 'bubble':if(bubbles.includes(d))popBubble(d);break;
  case 'grass':gardenShow(d);break;
  case 'machine':pumpUntil=clock+8.224;lastBubble=-2;pop();break;
  case 'bird':if(clock-d.start>=3.6){d.start=clock;d.feather=clock;d.sang=false;chirp()}break;
  case 'truck':if(clock-hornAt>.192)vehicleHonk(true);break;
  case 'track':
   if(!job&&phase==='play'&&clock-turnAt>=2.83){turnAt=clock;blinkUntil=clock+2.81;motor();whistle()}
   break;
  case 'digger':
   whistle();blinkUntil=clock+1.696;
   if(job)wavePending=true;else{if(clock-turnAt<2.83){rest={...pose};restAt=clock;turnAt=-8}waveAt=clock}
   burst('shine',world(beacon,0,.17,0),7,.754);break
 }
}
let pointer=null,hover=null;
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||pointer)return;
 unlock();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,pick:hit(e.clientX,e.clientY),moved:false};
 if(pointer.pick)controls.enabled=false;
 try{canvas.setPointerCapture(e.pointerId)}catch(err){}
},true);
canvas.addEventListener('pointermove',e=>{
 if(pointer&&pointer.id===e.pointerId){
  if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>(e.pointerType==='touch'?20:11))pointer.moved=true
 }else if(!pointer&&e.pointerType==='mouse')hover=[e.clientX,e.clientY]
});
function endPointer(e){
 if(!pointer||pointer.id!==e.pointerId)return;
 const p=pointer;pointer=null;
 if(e.type==='pointerup'&&!p.moved)handle(p.pick||hit(e.clientX,e.clientY));
 controls.enabled=true
}
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,endPointer);
canvas.addEventListener('pointerleave',()=>{hover=null;canvas.style.cursor='default'});
window.addEventListener('blur',()=>{pointer=null;controls.enabled=true});
let previous=performance.now(),lastShadow=-100,slowFrames=0;
document.addEventListener('visibilitychange',()=>{
 previous=performance.now();
 if(!audio)return;
 if(document.hidden)audio.suspend().catch(()=>{});else if(!muted)audio.resume().catch(()=>{})
});
function advance(dt){
 clock+=dt;
 controls.update();camera.updateMatrixWorld();
 suspension();
 if(phase==='play'){if(job)animateDig();else idleArm()}else animateWin();
 animateWorld();updateFx(dt)
}
function loopFrame(now){
 const step=Math.min(.225,Math.max(0,(now-previous)/1000));previous=now;
 if(!document.hidden){
  const updates=Math.max(1,Math.ceil(step/.041));
  for(let i=0;i<updates;i++)advance(step/updates);
  if(hover){canvas.style.cursor=hit(...hover)?'pointer':'grab';hover=null}
  const moving=job||phase!=='play'||clock-turnAt<2.83||clock-waveAt<1.65||clock-hornAt<.85||clock-restAt<.78;
  if(moving||clock-lastShadow>.086){renderer.shadowMap.needsUpdate=true;lastShadow=clock}
  if(step>.052)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
  if(slowFrames>23&&renderer.getPixelRatio()>.873){
   renderer.setPixelRatio(Math.max(.87,renderer.getPixelRatio()*.794));slowFrames=0
  }
  renderer.render(scene,camera)
 }
 requestAnimationFrame(loopFrame)
}
resetLevel(difficulty);advance(0);requestAnimationFrame(loopFrame);
})();
