'use strict';
const $=id=>document.getElementById(id);
function say(s,ms=1450){
 clearTimeout(say.t);$('message').textContent=s;$('message').className='on';
 if(ms)say.t=setTimeout(()=>$('message').className='',ms)
}
try{if(!window.THREE)throw Error('請連上網路載入 Three.js r128');
start()}catch(e){say(e.message,0);console.error(e)}
function start(){
const T=THREE,PI=Math.PI,tau=2*PI,{sin,cos,abs,atan2,hypot}=Math;
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),rnd=(a,b)=>a+Math.random()*(b-a);
let seed=37;
function rand(a,b){seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
const col=c=>new T.Color(c).convertSRGBToLinear(),canvas=$('view'),scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,14,-14,.1,120);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.outputEncoding=T.sRGBEncoding;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const sun=new T.DirectionalLight(0xfff1df,.65);
sun.position.set(-13,23,9);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-18,right:18,bottom:-18,top:18,near:1,far:64});
sun.shadow.mapSize.set(1536,1536);
sun.shadow.bias=-.00027;sun.shadow.normalBias=.023;
scene.add(new T.AmbientLight(0xffffff,.183),new T.HemisphereLight(0xeef8ff,0xffdfcf,.4),sun);
let W,H,unit,sa,ca,cy;
function resize(){
 W=innerWidth;H=Math.max(1,innerHeight);
 const a=clamp(1.17-W/H*.37,.5,.99);
 sa=sin(a);ca=cos(a);
 unit=Math.min(W*.0302,H/(sa*32+4.7));
 cy=H*.488;
 Object.assign(cam,{left:-W/unit/2,right:W/unit/2,top:cy/unit,bottom:(cy-H)/unit});
 cam.position.set(0,sa*56,ca*56);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(3300000/(W*H))));
 renderer.setSize(W,H,false)
}
addEventListener('resize',resize);resize();

const RED=0xe63946,CREAM=0xf1faee,COAL=0x2b2d42,GOLD=0xffb703,GLASS=0xa8dadc,
 SIL=0xc4ced6,DARK=0x556279,TRIM=0xa62536,WHITE=0xffffff;
const memo=new Map(),cache=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)};
const std=(c,extra={})=>new T.MeshStandardMaterial({color:col(c),flatShading:true,roughness:.7,...extra});
const mat=c=>typeof c==='number'?cache('m'+c,()=>std(c)):c;
const basic=(c,opt={})=>new T.MeshBasicMaterial({color:col(c),...opt});
function at(p,o,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 p.add(o);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o
}
const group=(p,...s)=>at(p,new T.Group(),...s);
function shape(p,g,c,...s){
 let o=at(p,new T.Mesh(g,mat(c)),...s);
 o.castShadow=o.receiveShadow=!o.material.transparent;return o
}
// 將盒子的角點投影至圓角表面，保留玩具切面。
function round(w,h,d,r){
 return cache(['b',w,h,d,r].join(),()=>{
  r=Math.min(r,w*.49,h*.49,d*.49);
  if(!r)return new T.BoxGeometry(w,h,d);
  let g=new T.BoxGeometry(1,1,1,3,3,3),a=g.attributes.position,half=[w/2,h/2,d/2];
  for(let i=0;i<a.count;i++){
   const f=[a.getX(i),a.getY(i),a.getZ(i)],n=v(...f.map(t=>abs(t)>.4?Math.sign(t):0)).normalize();
   a.setXYZ(i,...f.map((t,j)=>Math.sign(t)*(half[j]-r)+r*n.getComponent(j)))
  }
  g.computeVertexNormals();return g
 })
}
const box=(p,c,w,h,d,r,...s)=>shape(p,round(w,h,d,r),c,...s);
const cylinder=(r,h,n=16,b=r)=>cache(['c',r,h,n,b].join(),()=>new T.CylinderGeometry(r,b,h,n));
const cyl=(p,c,r,h,...s)=>shape(p,cylinder(r,h),c,...s);
const ico=new T.DodecahedronGeometry(1),ballG=new T.SphereGeometry(1,14,10);
function orb(p,c,x,y,z,w,h=w,d=w,g=ico){
 let o=shape(p,g,c,x,y,z);o.scale.set(w,h,d);return o
}
function ring(p,c,r,t,x,y,z,rx=PI/2,ry=0){
 return shape(p,cache('tor'+r+','+t,()=>new T.TorusGeometry(r,t,8,40)),c,x,y,z,rx,ry)
}
function bar(p,c,a,b,r){
 let u=v(...a),d=v(...b).sub(u),o=cyl(p,c,r,d.length(),...u.addScaledVector(d,.5).toArray());
 o.quaternion.setFromUnitVectors(v(0,1),d.normalize());return o
}
const paint=std(WHITE,{vertexColors:true});
// 將靜態零件合成一份帶頂點色的幾何，活動零件獨立保留。
function bake(p){
 const pos=[],colors=[],q=v();p.updateMatrixWorld(true);
 const inverse=p.matrixWorld.clone().invert(),mx=new T.Matrix4();
 p.traverse(o=>{
  if(!o.isMesh)return;
  mx.multiplyMatrices(inverse,o.matrixWorld);
  const g=o.geometry,a=g.attributes.position,k=g.index,c=o.material.color;
  for(let j=0;j<(k?k.count:a.count);j++){
   q.fromBufferAttribute(a,k?k.getX(j):j).applyMatrix4(mx);
   pos.push(q.x,q.y,q.z);colors.push(c.r,c.g,c.b)
  }
 });
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 p.clear();return shape(p,g,paint)
}
function fadeMap(){
 let node=document.createElement('canvas');node.width=node.height=128;
 const ctx=node.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 ['#fff','#ffffffaa','#ffffff44','#ffffff00'].forEach((c,i)=>g.addColorStop(i/3,c));
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(node)
}
const fade=fadeMap(),plane=new T.PlaneGeometry(1,1);
function shade(p,x,z,w,d,opacity=.48,y=.038){
 let o=shape(p,plane,basic(0x483220,{map:fade,transparent:true,opacity,depthWrite:false}),x,y,z,-PI/2);
 o.scale.set(w,d,1);return o
}
function halo(p,c,x,y,z,s){
 let o=at(p,new T.Sprite(new T.SpriteMaterial({map:fade,color:col(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);
 o.scale.setScalar(s);return o
}
const ground=group(scene);
shade(scene,0,0,42,39,.34,-1.75);
shade(scene,.4,.25,37,36,.33,-1.52);
shape(ground,cylinder(15.71,.93,96),0x999781,0,-.58,0);
shape(ground,cylinder(15,.47,96),0x9ace5c,0,-.24,0);
for(let i=0;i<44;i++){
 const a=i*tau/44,g=round(2.16,1.22,1.23,.13).clone(),p=g.attributes.position;
 for(let j=0;j<p.count;j++){
  const u=p.getX(j)/15.38+a,r=15.385+p.getZ(j);
  p.setXYZ(j,r*sin(u),p.getY(j),r*cos(u))
 }
 shape(ground,g,[0xd6d6c8,0xc8cbbe,0xd4cfc1,0xe3dfd1,0xcacac2][(i*7+i%3)%5],0,rand(-.51,-.43),0)
}
const radii=Array.from({length:96},(_,i)=>7.25+sin(i*.39)*.43+cos(i*.8)*.23+rand(-.15,.15));
function soil(y,r,c){
 const s=new T.Shape();
 radii.forEach((m,i)=>{const a=tau*i/96;s[i?'lineTo':'moveTo']((m+r)*cos(a),(m+r)*sin(a))});
 shape(ground,new T.ShapeGeometry(s),c,0,y,0,-PI/2)
}
soil(.004,.67,0xb5d66e);soil(.011,.24,0xd4ce8d);soil(.019,0,0xe6c99e);
const plants=group(scene);
function bush(x,z,r){
 for(let i=-1;i<=1;i++){
  const k=r*(i?.64:1);
  orb(plants,[0x66aa47,0x89c846,0x579545][i+1],x+i*r*.69,k*.59,z+rand(-.17,.17),k,k*.92,k*.89).rotation.y=rand(0,5)
 }
}
function tree(x,z,s){
 let p=group(plants,x,0,z);p.scale.setScalar(s);
 shape(p,cylinder(.24,3,8,.47),0x9c5936,0,1.49,0);
 for(let a of [-1,1]){
  bar(p,0x915332,[0,1.24,0],[a*1.03,2.82,0],.185);
  bar(p,0x985837,[0,.48,0],[a*.56,.05,.22],.16)
 }
 for(let [x,y,z,w,h,c] of [[0,3.68,0,1.49,1.7,0x85c741],[-1,3,.25,1.08,1.22,0x6fba3d],[1,2.91,.17,1.02,1.14,0x63a93a],[.12,4.42,0,1.05,1.04,0xa9d74e],[-.2,3.26,.88,.88,.85,0x91cb43]])
  orb(p,c,x,y,z,w,h,w*.9).rotation.y=rand(0,6);
 bush(x-.45,z+.77,.52)
}
for(let i of [-1,1]){
 tree(12.77*i,-3.52,i===1?1:.94);tree(8.28*i,-10.36,.76);
 bush(11.18*i,7.67,.84);bush(12.5*i,-5.84,.77);bush(i*4.4,-12.99,.69)
}
for(let j=0;j<250;j++){
 const a=rand(0,tau),r=rand(4.5,14.4),x=cos(a)*r,z=sin(a)*r,k=rand(.085,.29);
 if(r<7.65){
  orb(ground,r<6.76?(j%3?0xdabd95:0xf1d7ad):0xabc965,x,.024,z,k*1.45,.009,k*.73);
  if(j%9===0)orb(plants,0xc2b29c,x,.063,z,.41,.13,.29);
 }else if(j%8===0){
  for(let i=0;i<3;i++)orb(plants,i?0xbcb9a6:0xdddbca,x+i*.29,k*.21,z+rand(-.22,.22),k*1.43,k*.89,k)
 }else if(j%4===0){
  for(let i=-1;i<=1;i++)shape(plants,cylinder(.006,.4+k,4,.085),i?0x65a438:0x589532,x+i*.13,.19,z,0,0,-i*.58);
  if(j%3===0)for(let i=0;i<5;i++)orb(plants,i===4?0xffae18:(j%2?0xfffaf0:0xffde37),x+(i===4?0:cos(i*PI/2)*.115),i===4?.42:.37,z+(i===4?0:sin(i*PI/2)*.115),.106,.09,.106)
 }else orb(ground,j%2?0x91cb53:0xb1df64,x,.006,z,k*1.76,.008,k)
}
bake(ground).castShadow=false;bake(plants);

// 原型長 3.8、寬 2.2、高約 2.6。外層等比放大，對應設定板中的車體占比。
const model=group(scene),body=group(model),truck=group(body),zoom=2.56,heading=.753;
model.scale.setScalar(zoom);body.rotation.y=heading;
const pad=shade(model,0,0,4.9,2.94,.69,.016);pad.rotation.z=heading;
const warm=std(0xfff8b3,{emissive:col(0xffdc6c),emissiveIntensity:.48}),lamps=[];
box(truck,COAL,3.52,.24,1.82,.07,0,.53,0);
box(truck,RED,3.59,.85,1.82,.11,0,.93,0);
box(truck,CREAM,3.57,.215,1.849,.034,0,1.117,0);
box(truck,RED,3.6,.223,1.85,.055,0,1.32,0);
box(truck,RED,.79,.266,1.8,.067,-1.39,1.29,0,0,0,.09);
box(truck,0xef4449,.7,.06,1.08,.03,-1.415,1.41,0,0,0,.09);
box(truck,RED,.99,.85,1.84,.065,-.533,1.633,0);
box(truck,RED,.25,.84,1.837,.045,-1.006,1.627,0,0,0,-.246);
box(truck,RED,1.035,.126,1.88,.059,-.547,2.013,0);
box(truck,0xf96157,.94,.035,1.785,.017,-.55,2.066,0);
box(truck,COAL,.076,.616,1.711,.037,-1.108,1.695,0,0,0,-.246);
box(truck,GLASS,.068,.549,1.622,.033,-1.127,1.694,0,0,0,-.246);
function pane(p,c,pts){
 const s=new T.Shape();pts.forEach(([a,b],i)=>s[i?'lineTo':'moveTo'](a,b));s.closePath();
 return shape(p,new T.ShapeGeometry(s),c)
}
const gleam=group(truck,-1.167,1.693,0,0,0,-.246);gleam.rotateY(-PI/2);
for(let [z,w] of [[-.62,.22],[-.33,.068]])pane(gleam,0xe2fbf5,[[z,-.244],[z+w,-.244],[z+w+.36,.244],[z+.36,.244]]);
box(truck,RED,.122,.732,1.79,.046,-1.767,.981,0);
box(truck,SIL,.093,.423,.944,.045,-1.819,.984,0);
for(let h of [.877,.982,1.087])box(truck,COAL,.05,.064,.783,.023,-1.864,h,0);
const arch=new T.Shape();
arch.absarc(0,0,.59,0,PI,false);arch.absarc(0,0,.508,PI,0,true);arch.closePath();
const archG=new T.ExtrudeGeometry(arch,{depth:.143,bevelThickness:.019,bevelSize:.018,bevelSegments:2,curveSegments:16});
box(truck,CREAM,1.57,.545,1.36,.096,.852,1.596,0);
box(truck,TRIM,1.74,.56,1.22,.061,.864,1.637,0);
box(truck,RED,1.72,.133,1.31,.055,.869,1.887,0);
box(truck,0xfe6652,1.63,.038,1.19,.019,.856,1.947,0);
for(let s of [-1,1]){
 box(truck,COAL,.219,.294,1.993,.062,s*1.783,.614,0);
 box(truck,SIL,.191,.247,1.944,.048,s*1.805,.64,0);
 cyl(truck,DARK,.045,.018,-1.9,.637,s*.599,0,0,PI/2);
 const lensZ=s*.703;
 for(let [r,x,c] of [[.178,-1.827,COAL],[.156,-1.852,SIL],[.126,-1.871,0xffe091]])cyl(truck,c,r,.047,x,.998,lensZ,0,0,PI/2);
 orb(body,warm,-1.882,.998,lensZ,.039,.119,.119,ballG);
 halo(body,0xffd95c,-1.945,1,lensZ,.39).material.opacity=.46;
 box(truck,0xffb827,.14,.08,.21,.019,1.775,1.229,s*.682);
 cyl(truck,SIL,.115,.05,1.802,.947,s*.739,0,0,PI/2);
 cyl(truck,RED,.083,.054,1.818,.947,s*.739,0,0,PI/2);
 box(truck,DARK,.125,.071,.28,.02,-1.03,1.49,s*.959,0,0,-.2);
 box(truck,COAL,.117,.302,.137,.04,-1.082,1.558,s*1.025);
 box(truck,0x80909e,.024,.223,.088,.009,-1.029,1.567,s*1.025);
 const win=group(truck,-.581,1.707,s*.926,0,s===1?0:PI);
 const poly=[[-.464,-.25],[.4,-.25],[.4,.245],[-.326,.245]];
 function windowLayer(c,points,k,d){
  const w=pane(win,c,points.map(([a,b])=>[a*k*s,b*k]));
  if(s<0)w.geometry.index.array.reverse();
  w.position.z=d
 }
 windowLayer(COAL,poly,1.085,0);windowLayer(GLASS,poly,.954,.006);
 windowLayer(0xe0f8ef,[[-.366,-.204],[-.214,-.204],[.106,.2],[-.046,.2]],1,.011);
 box(truck,TRIM,.018,.77,.022,0,-.056,1.433,s*.924);
 box(truck,SIL,.205,.058,.057,.02,-.239,1.326,s*.928);
 box(truck,SIL,.42,.1,.224,.025,-.144,.544,s*.905);
 for(let x of [-1.572,1.571])box(truck,GOLD,.174,.08,.042,.019,x,1.305,s*.926);
 box(truck,0xb96a37,.89,.065,.079,.018,.604,1.83,s*.716);
 for(let x of [.22,.49,.76,1.03])box(truck,0xe6a057,.058,.375,.055,.011,x,1.627,s*.722);
 box(truck,0xb26c42,.297,.248,.209,.025,.277,1.545,s*.777);
 box(truck,0xefaf61,.294,.054,.221,.011,.277,1.655,s*.777);
 box(truck,GOLD,.083,.065,.046,.009,.279,1.569,s*.881);
 for(let i=-3;i<=3;i++)cyl(truck,abs(i)===3?SIL:0xe4bb86,abs(i)===3?.129:.095,.049,.764+i*.057,1.555,s*.82,0,0,PI/2);
 for(let x of [-1,1]){
  const wheel=group(truck,x,.476,s*.9,0,s===1?0:PI);
  shape(wheel,archG,0xf6433f,0,0,-.05);
  shape(wheel,cylinder(.449,.323,32),COAL,0,0,0,PI/2);
  ring(wheel,0x373846,.367,.086,0,0,.089,0);
  for(let i=0;i<20;i++){
   const a=i*tau/20;
   box(wheel,0x393a46,.085,.052,.284,.012,.444*cos(a),.444*sin(a),0,0,0,a+PI/2)
  }
  for(let [r,d,c] of [[.31,.163,0x1c2536],[.272,.17,0xc8781c],[.241,.178,GOLD],[.124,.184,0xce7a17],[.095,.195,0xffcc39]])cyl(wheel,c,r,.031,0,0,d,PI/2);
  ring(wheel,0xffdb5b,.242,.017,0,0,.189,0);
  for(let a=0;a<6;a++)cyl(wheel,0xb76c18,.021,.023,.179*sin(a*PI/3),.179*cos(a*PI/3),.198,PI/2);
  shade(body,x,s*.865,1.25,.72,.65,.019)
 }
 const z=s*.555,c=s<0?0xff2129:0x059bff;
 cyl(truck,DARK,.177,.06,-.729,2.1,z);cyl(truck,SIL,.153,.037,-.729,2.143,z);
 let lamp=std(c,{emissive:col(c),roughness:.22});
 shape(body,cylinder(.104,.179,14,.136),lamp,-.729,2.24,z);
 orb(body,lamp,-.729,2.323,z,.105,.052,.105,ballG);
 orb(body,basic(0xfffaff),-.821,2.279,z+.039,.023,.042,.023);
 lamps.push([lamp,halo(body,c,-.785,2.28,z+.07,.83)])
}
const tube=group(body,1.389,1.437,.749);
for(let y of [0,.503])cyl(truck,SIL,.166,.069,1.389,1.437+y,.749);
const waterMat=std(0x18cafa,{emissive:col(0x09b6ff),emissiveIntensity:.44});
const level=cyl(tube,waterMat,.129,.429,0,.25,0);
cyl(tube,std(0x8feaff,{transparent:true,opacity:.35,roughness:.13,depthWrite:false}),.15,.47,0,.252,0);
box(truck,0xebffff,.023,.354,.022,.006,1.31,1.674,.876);
for(let i=-5;i<=5;i++)cyl(truck,abs(i)===5?DARK:SIL,abs(i)===5?.192:.15,.046,1.52,2.056,i*.052,PI/2);
for(let s of [-1,1])box(truck,SIL,.308,.13,.055,.015,1.52,1.983,s*.262);
cyl(truck,COAL,.352,.079,.585,1.984,0);
cyl(truck,SIL,.321,.087,.585,2.046,0);
bake(truck);
const pivot=group(body,.585,2.344,0),fork=group(pivot),tilt=group(pivot),breech=group(tilt);
box(fork,GOLD,.552,.129,.451,.042,0,-.192,0);
for(let s of [-1,1]){
 box(fork,0xffbc20,.103,.35,.313,.034,s*.226,-.061,0);
 cyl(fork,0xc47e13,.098,.035,s*.284,0,0,0,0,PI/2);
 cyl(fork,SIL,.067,.049,s*.298,0,0,0,0,0,PI/2)
}
bake(fork);
box(breech,GOLD,.379,.336,.533,.053,0,0,0);
for(let s of [-1,1])bar(breech,DARK,[.14*s,0,-.198],[.14*s,.128,-.423],.029);
bar(breech,SIL,[-.14,.128,-.423],[.14,.128,-.423],.032);
for(let [z,r,l,c] of [[.295,.149,.16,GOLD],[.398,.144,.078,DARK],[.577,.121,.325,SIL],[.74,.135,.06,0x8993a2],[.898,.099,.286,0xd5dce0],[1.046,.121,.065,DARK],[1.085,.113,.04,SIL],[1.109,.081,.012,COAL]])
 cyl(breech,c,r,l,0,0,z,PI/2);
bake(breech);
const tip=group(breech,0,0,1.12),pulse=ring(scene,basic(0x77fcff,{transparent:true,depthWrite:false}),4.82,.089,0,.08,0);

function starPath(r,inner=.51){
 let s=new T.Shape();
 for(let i=0;i<10;i++){
  const a=i*PI/5,k=i%2?r*inner:r;
  s[i?'lineTo':'moveTo'](sin(a)*k,cos(a)*k)
 }
 s.closePath();return s
}
function stamped(s,r=.024,depth=.085){
 return new T.ExtrudeGeometry(s,{depth,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:8})
}
const mark=stamped(starPath(.126),.008,.009);
for(let s of [-1,1])shape(body,mark,GOLD,-.469,1.116,s*.936,0,s===1?0:PI);
function template(kind){
 const p=new T.Group();
 if(kind===0){
  box(p,0x914925,1.83,1.83,1.83,.068,0,0,0);
  for(let j=0;j<5;j++){
   const face=group(p,0,0,0,j===4?-PI/2:0,j===4?0:j*PI/2);
   for(let i=-2;i<=2;i++)box(face,i%2?0xce8341:0xe79c53,.329,1.69,.054,.014,i*.344,0,.921);
   for(let i of [-1,1]){
    box(face,0xf1ae62,1.956,.185,.108,.022,0,i*.863,.946);
    box(face,0xe39952,.185,1.581,.105,.022,i*.863,0,.946);
    for(let a of [-1,1])cyl(face,0x96562d,.037,.034,i*.852,a*.857,1,PI/2)
   }
   box(face,0xac592a,.302,1.992,.069,.012,0,0,.952,0,0,-PI/4);
   box(face,0xf5b062,.227,1.997,.062,.013,0,0,.983,0,0,-PI/4)
  }
 }else if(kind===1){
  shape(p,cylinder(.907,2.34,24),0x2685d5,0,0,0);
  for(let y of [-1.075,-.46,.46,1.075]){
   cyl(p,0x135299,.968,.141,0,y,0);
   cyl(p,0x62c6ff,.975,.083,0,y+.045,0)
  }
  cyl(p,0x11487a,.874,.09,0,1.154,0);
  cyl(p,0x72e3ff,.806,.076,0,1.193,0);
  ring(p,0x9adbff,.879,.074,0,1.196,0);
  ring(p,0xdaffff,.433,.021,0,1.236,0);
  for(let i=0;i<5;i++)orb(p,0xecffff,.507*cos(i*1.25),1.235,.507*sin(i*1.25),i%2?.099:.156,.103,.133,ballG);
  orb(p,0xd4f7ff,0,-.089,.904,.255,.247,.049,ballG);
  shape(p,cylinder(.015,.387,12,.23),0xd4f7ff,0,.135,.905).scale.z=.21
 }else{
  cyl(p,0x6d7381,.805,.196,0,-1.839,0);
  cyl(p,SIL,.732,.147,0,-1.702,0);
  cyl(p,GOLD,.099,1.085,0,-1.171,0);
  cyl(p,0xff9400,.201,.127,0,-1.618,0);
  function rim(r,t,c,z,b){
   const s=starPath(r,.573);s.holes.push(starPath(t,.573));
   shape(p,stamped(s,b,.112),c,0,0,z,-.24)
  }
  rim(1.205,.757,0xf4860d,-.074,.066);
  rim(1.169,.852,0xffde16,.029,.044);
  rim(1.143,1.056,0xfff789,.157,.012)
 }
 return bake(p)
}
const templates=[0,1,2].map(template);
function flameGeometry(){
 let pts=[],idx=[];
 const rows=[[0,.27,0],[.117,.437,-.019],[.29,.473,.032],[.482,.35,.058],[.65,.206,.037],[.83,.108,-.065],[1,.002,-.019]];
 rows.forEach(([y,r,x],j)=>{
  for(let i=0;i<12;i++){
   let a=i*tau/12,b=j*12+i,d=j*12+(i+1)%12;
   pts.push(x+r*cos(a),y,r*sin(a));
   if(j)idx.push(b-12,b,d,d,d-12,b-12)
  }
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g
}
const tongue=flameGeometry(),fireMats=[0xff4c18,0xff8611,0xffc915,0xfff38b].map(c=>basic(c,{side:T.DoubleSide}));
function bonfire(parent){
 let g=group(parent,0,1,0);
 for(let [i,x,y,z,w,h,angle] of [[0,0,0,0,1.46,2.02,0],[0,-.295,.01,0,.84,1.34,.34],[0,.344,.01,0,.808,1.54,-.31],[1,0,.042,.22,1.31,1.78,0],[2,.043,.05,.423,1,1.38,-.094],[3,0,.065,.587,.72,.912,.038]]){
  const f=shape(g,tongue,fireMats[i],x,y,z,0,0,angle);
  f.scale.set(w,h,w*.77);f.castShadow=false;f.userData={h,angle}
 }
 halo(g,0xff9121,0,.71,.33,3.31).material.opacity=.53;
 return g
}
const targets=[],spare=[[],[],[]],screen=$('fx');
let time=0,wave=0,total=0,combo=0,points=0,lastHit=-10,remaining=0,between=0,charge=0;
const store=window.KPBStorage('starlight-fire-truck');
const DIFFS={easy:{label:'簡單',keep:0.55,stack:1},normal:{label:'普通',keep:1,stack:1},hard:{label:'困難',keep:1,stack:2}};
let diff=DIFFS[store.get('diff')]?store.get('diff'):'easy';
// 每個點依序存放地面 X、Z 和木箱層數，B 代表泡泡桶，S 代表星環。
const patterns=[
 [[-11.26,.36],[-6.72,-3.7],[-3.63,-10.72],[6.55,-6.86],[11.42,4.48],[6.45,9.73],[-1.31,11.83],
  [-9.42,-4.18,'B'],[9.31,.22,'B'],[-5.41,9.93,'B'],
  [-9.47,6.71,'S'],[1.89,-12.31,'S'],[2.71,11.93,'S']],
 [[-9.74,1.19,3],[9.53,.47,3],[-4.36,10.36,2],[4.74,10.56,2],
  [-6.53,1.83,'B'],[6.27,1.4,'B'],[-.15,11.16,'B'],[-5.41,-8.13,'S'],[5.49,-8.51,'S'],[.04,-12.22,'S']],
 [[-10,0],[-7.22,0],[10,0],[7.22,0],[-2.36,-11.86],[2.36,-11.86],[-2.56,11.71],[2.56,11.71],
  [-9.52,3.81,'B'],[9.52,-3.71,'B'],[0,9.18,'B'],[-6.32,-6.99,'S'],[6.43,7.78,'S'],[-6.38,7.82,'S']]
];
function recycle(o){
 scene.remove(o.root,o.shadow);spare[o.kind].push(o)
}
function spawn(kind,x,z,n=0){
 let o=spare[kind].pop();
 if(!o){
  const root=group(scene),mesh=templates[kind].clone(),shadow=shade(scene,x,z,3.46,3.06,.52);
  root.add(mesh);o={root,mesh,shadow,kind,fire:kind?null:bonfire(root),velocity:v(),spin:v()}
 }
 scene.add(o.root,o.shadow);
 const h=[1,1.197,1.946][kind]+2*n;
 Object.assign(o,{x,z,n,h,base:h,vy:0,age:-targets.length*.019,active:true,life:0,phase:rnd(0,tau),cool:0});
 o.root.visible=true;o.root.position.set(x,h,z);o.root.rotation.set(0,0,0);o.root.scale.setScalar(.001);
 o.mesh.rotation.y=kind===0?(x>0?-.51:.58):0;
 o.shadow.position.set(x,.034,z);o.shadow.visible=false;
 if(!kind){remaining++;o.fire.visible=true}
 targets.push(o)
}
function nextWave(){
 targets.splice(0).forEach(recycle);wave++;between=0;remaining=0;
 const k=(wave-1)%3,mirror=Math.floor((wave-1)/3)%2?-1:1;
 const cfg=DIFFS[diff],spots=patterns[k],keep=Math.max(4,Math.round(spots.length*cfg.keep));
 for(let i=0;i<keep;i++){
  const [x,z,t=1]=spots[i];
  if(typeof t==='number')for(let j=0;j<t*cfg.stack;j++)spawn(0,x*mirror,z,j);
  else spawn(t==='B'?1:2,x*mirror,z)
 }
 if(wave>1)say(['環形陣','積木高塔','十字陣'][k]+'　'+points+' 分',1050)
}
function refreshDiffBar(){
 $('diffLabel').textContent=DIFFS[diff].label;
 $('diffChip').setAttribute('aria-label','目前難度'+DIFFS[diff].label+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function setDiff(key){
 if(!DIFFS[key]||key===diff)return;
 diff=key;store.set('diff',key);refreshDiffBar();
 wave=0;points=0;combo=0;$('out').textContent='0';$('combo').textContent='×0';
 nextWave()
}
$('diffChip').onclick=()=>{unlock();if(window.KPBDiffPicker)KPBDiffPicker.open()};
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>diff,setDiff});
refreshDiffBar();

let ctx,master,jet,noise,muted=false,held=null;
function gain(dest,vol){
 const g=ctx.createGain();g.gain.value=vol;g.connect(dest);return g
}
function spray(on){
 if(jet)jet.gain.setTargetAtTime(on?.176:0,ctx.currentTime,on?.06:.032)
}
function unlock(){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 if(!ctx){
  ctx=new AC();master=gain(ctx.destination,muted?0:.64);jet=gain(master,0);
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd(-1,1);
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=2160;filter.Q.value=.61;
  src.connect(filter);filter.connect(jet);src.start()
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function tone(f,d=.25,vol=.1,delay=0,end=f,type='sine'){
 if(!ctx||muted)return;
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=gain(master,.0001);
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.01)
}
let knockAt=-10;
function knock(){
 if(time-knockAt<.066)return;
 knockAt=time;tone(rnd(135,182),.14,.164,0,57,'triangle');tone(464,.062,.049,0,115,'square')
}
function chord(){
 [523.25,659.26,783.99,1046.5,1318.5].forEach((f,i)=>tone(f,.83,.117,i*.073))
}
$('sound').onclick=()=>{
 muted=!muted;unlock();
 $('sound').classList.toggle('mute',muted);
 $('sound').setAttribute('aria-pressed',String(muted));$('sound').setAttribute('aria-label',muted?'開啟音效':'靜音');
 if(ctx)master.gain.setTargetAtTime(muted?0:.64,ctx.currentTime,.015);
 if(!muted)tone(785,.16)
};
const heart=new T.Shape();
heart.moveTo(0,-.88);
heart.bezierCurveTo(-2,.26,-.63,1.61,0,.73);heart.bezierCurveTo(.63,1.61,2,.26,0,-.88);
const bubbleMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec3 n; void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 n; void main(){vec3 q=normalize(n);float r=1.-abs(q.z);float s=smoothstep(.93,.99,dot(q,normalize(vec3(-.53,.55,.72)))); float b=smoothstep(.982,.999,dot(q,normalize(vec3(.45,-.62,.59))));vec3 c=mix(vec3(.46,.87,1.),vec3(.98,.8,1.),smoothstep(.29,.8,r));gl_FragColor=vec4(mix(c,vec3(1.),min(1.,s+b+.62*r)),min(1.,.22+1.02*r+s+b));}'
});
const streams={},tmp=new T.Object3D(),palette=new Map();
// r128 依目前 count 建立 instanceColor，所以先配置顏色，再歸零。
function pool(name,geom,material,capacity){
 const o=new T.InstancedMesh(geom,material,capacity);
 if(name!=='bubble')o.setColorAt(0,col(WHITE));o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
 scene.add(o);streams[name]=o
}
pool('puff',ico,std(WHITE),720);
pool('spark',new T.OctahedronGeometry(1),basic(WHITE),700);
pool('drop',new T.SphereGeometry(1,9,7),std(WHITE,{roughness:.2}),350);
pool('heart',stamped(heart,.052),std(WHITE),90);
pool('star',stamped(starPath(1),.049),std(WHITE),176);
pool('bubble',ballG,bubbleMat,242);
pool('wave',new T.TorusGeometry(1,.023,6,68),basic(WHITE),14);
function draw(k,x,y,z,r,c,w=r,d=r,ax=0,ay=0,az=0){
 const m=streams[k];if(m.count>=m.instanceMatrix.count||r<=.00001)return;
 tmp.position.set(x,y,z);tmp.scale.set(r,w,d);tmp.rotation.set(ax,ay,az,k==='drop'?'YXZ':'XYZ');
 tmp.updateMatrix();m.setMatrixAt(m.count,tmp.matrix);
 if(k!=='bubble'){
  if(!palette.has(c))palette.set(c,col(c));
  m.setColorAt(m.count,palette.get(c))
 }
 m.count++
}
const colors=[0xff5776,0xff9528,0xffde36,0x46ed96,0x2ecaff,0x9971ff,0xff81d8],live=[],free=[];
function particle(k,x,y,z,vx,vy,vz,size,life,c=WHITE,gravity=9){
 if(live.length>=1400)return;
 live.push(Object.assign(free.pop()||{},{k,x,y,z,vx,vy,vz,size,life,c,gravity,t:0,a:rnd(0,tau)}))
}
function particles(dt){
 for(let i=live.length-1;i>=0;i--){
  const p=live[i],f=(p.t+=dt)/p.life;
  if(f>=1||p.y<-.33){live[i]=live[live.length-1];live.pop();free.push(p);continue}
  p.vy-=p.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
  const r=p.size*(1-f*f),k=p.k;
  if(k==='wave'){
   const radius=p.size*(1-(1-f)**3);draw(k,p.x,p.y,p.z,radius,p.c,radius,.5,PI/2)
  }else if(k==='heart'||k==='star'){
   draw(k,p.x,p.y,p.z,r,p.c,r,r,-Math.asin(sa),sin(p.a+f*7)*.54,k==='star'?f*5:sin(p.a+f*6)*.33)
  }else if(k==='spark')draw(k,p.x,p.y,p.z,r,p.c,r*2.05,r,0,0,atan2(-p.vx,p.vy));
  else if(k==='bubble')draw(k,p.x,p.y,p.z,r*(.67+f),WHITE);
  else draw(k,p.x,p.y,p.z,r*(k==='puff'?.56+f:1),p.c)
 }
}
function burst(x,y,z,n=45){
 for(let i=0;i<n;i++){
  let a=rnd(0,tau),s=rnd(2,8),b=rnd(-.65,1.2);
  particle(i%6?'spark':'star',x,y,z,s*cos(a),3+s*b,s*sin(a),rnd(.08,.197),rnd(.56,1.29),colors[i%7],10)
 }
}
function splash(x,y,z,n=6){
 for(let i=0;i<n;i++){
  const a=rnd(0,tau),s=rnd(1,5);
  particle('drop',x,y,z,s*sin(a),rnd(1,5),s*cos(a),rnd(.049,.15),rnd(.184,.49),i%3?0x60d8ff:0xe8fdff,15)
 }
}
function pop(x,y,z,value){
 points+=value;
 const e=document.createElement('span');e.textContent='+'+value;
 e.style.left=clamp(W/2+x*unit,35,W-35)+'px';
 e.style.top=clamp(cy+(z*sa-y*ca)*unit,84,H-10)+'px';
 screen.appendChild(e);setTimeout(()=>e.remove(),875)
}
function reward(o,by,base){
 combo+=by;lastHit=time;$('combo').textContent='×'+combo;
 const note=488*2**(Math.min(16,combo-1)/12);
 tone(note,.31,.144);tone(note*1.5,.32,.073,.061);
 pop(o.x,o.h+1.76,o.z,base*combo)
}
function push(o,dx,dz,s){
 const k=s/(hypot(dx,dz)||1);
 o.velocity.set(dx*k,rnd(4,6)+s*.28,dz*k);
 o.spin.set(rnd(3.9,7.2),rnd(1.8,4.6),rnd(-6,6));o.life=1.84
}
function blast(x,z,r,superBall=false){
 particle('wave',x,.18,z,0,0,0,r,.51,0x95f1ff,0);
 for(let o of targets){
  let dx=o.x-x,dz=o.z-z;
  if(dx*dx+dz*dz>r*r+.0001)continue;
  if(o.active)hit(o,x,z,superBall?13:9);
  else if(!o.kind&&o.life>0)push(o,dx,dz,9)
 }
}
function hit(o,sx,sz,force=6){
 if(!o.active)return;o.active=false;
 const {x,z,h,kind}=o;
 if(!kind){
  remaining--;$('out').textContent=++total;
  o.fire.visible=false;push(o,x-sx,z-sz,force);knock();reward(o,1,100);
  for(let i=0;i<12;i++)particle('puff',x+rnd(-.53,.53),h+1,z+rnd(-.36,.36),rnd(-1.3,1.3),rnd(1.6,3.9),rnd(-1,1),rnd(.31,.64),rnd(.51,1.11),WHITE,1);
  for(let i=0;i<10;i++)particle(i%2?'star':'heart',x,h+1,z,rnd(-4,4),rnd(3,7),rnd(-2.7,2.7),rnd(.16,.32),rnd(.73,1.24),i%2?0xffcf27:0xff547d,8)
 }else{
  o.root.visible=o.shadow.visible=false;
  if(kind===1){
   tone(214,.56,.44,0,43);
   for(let j=0;j<7;j++)tone(292+j*58,.15,.086,j*.044,712+j*88);
   for(let j=0;j<78;j++){
    const a=rnd(0,tau),s=rnd(.2,7.3);
    particle(j%4?'bubble':'puff',x,h,z,s*cos(a),rnd(.3,6.6),s*sin(a),rnd(.164,.64),rnd(.58,1.39),j%4?WHITE:0xeaffff,3.3)
   }
   blast(x,z,5)
  }else{reward(o,3,150);burst(x,h,z,69);tone(1318,.43,.08,.16)}
 }
}

function tickTargets(dt){
 for(let i=targets.length-1;i>=0;i--){
  let o=targets[i],{x,z,root,shadow,kind,fire,mesh}=o;
  const a=o.age+=dt,b=time*4+o.phase;
  if(!o.active){
   if(kind||((o.life-=dt)<=0)){
    recycle(o);targets.splice(i,1);continue
   }
   let p=root.position,u=o.velocity;
   u.y-=21*dt;p.addScaledVector(u,dt);
   const r=hypot(p.x,p.z),s=clamp(o.life*2.22);
   if(r>14){
    const n=v(p.x,0,p.z).normalize();
    if(u.dot(n)>0){u.addScaledVector(n,-1.57*u.dot(n));knock()}
    p.x=n.x*14;p.z=n.z*14
   }
   const q=o.spin;
   root.rotation.x+=q.x*dt;root.rotation.y+=q.y*dt;root.rotation.z+=q.z*dt;
   if(p.y<s){
    p.y=s;if(u.y<-3)knock();u.y=abs(u.y)*.39;
    u.x*=.76;u.z*=.76;q.multiplyScalar(.68)
   }
   root.scale.setScalar(s);shadow.position.set(p.x,.034,p.z);shadow.material.opacity=.49*s/(p.y+.12);
   o.x=p.x;o.z=p.z;continue
  }
  root.visible=a>=0;
  if(a<0)continue;
  const f=clamp(a/.49),spring=1+(f-1)**2*(2.9*f-.999);
  root.scale.setScalar(spring);
  if(!kind){
   let support=1;
   for(let other of targets){
    if(other.active&&other.x===x&&other.z===z&&other.n<o.n)support=Math.max(support,other.h+2)
   }
   if(o.h>support+.001||o.vy){
    o.h+=(o.vy-=21*dt)*dt;
    if(o.h<=support){o.h=support;if(o.vy<-3)knock();o.vy=0}
   }
   let covered=targets.some(t=>t.active&&t.n>o.n&&t.x===x&&t.z===z&&t.h-o.h<2.25);
   fire.visible=!covered;
   if(!covered){
    const scale=1+.017*Math.min(a,26);
    fire.scale.set(scale*(1+.032*sin(b*2)),scale*(1+.068*sin(b*3)),scale);
    for(let j=0;j<6;j++){
     const part=fire.children[j];
     part.rotation.z=part.userData.angle+.088*sin(b*2.37+j*.91);
     part.scale.y=part.userData.h*(1+.1*cos(b*2.5+j*1.23))
    }
    if(a>.34&&(o.cool-=dt)<0){
     particle('spark',x+rnd(-.44,.44),o.h+1.6,z+rnd(-.32,.32),rnd(-.69,.69),rnd(2.4,4.2),0,rnd(.045,.098),rnd(.35,.66),0xffb10d,-.33);
     o.cool=rnd(.068,.175)
    }
   }
  }else if(kind===1){
   if(a>.3&&(o.cool-=dt)<0){
    particle('bubble',x+rnd(-.59,.59),2.39,z+rnd(-.38,.38),.26,1.35,0,rnd(.113,.326),rnd(.87,1.68),WHITE,.05);
    o.cool=rnd(.245,.42)
   }
  }else{
   mesh.position.y=.22*abs(sin(b*.78));
   mesh.rotation.y=.24*sin(b*.85);
   if((o.cool-=dt)<0){
    particle('spark',x+rnd(-1.08,1.08),o.h+rnd(0,1.11),z+.26,0,1.09,0,.102,.51,0xffef8f,0);
    o.cool=.35
   }
  }
  root.position.y=o.h*spring+sin(PI*f)*.38;
  shadow.visible=o.h<2.1;shadow.material.opacity=spring*.49
 }
 if(combo&&time-lastHit>3.25){combo=0;$('combo').textContent='×0'}
 if(remaining===0&&!between){
  between=time+2.33;chord();say('這一陣滅完了　'+points+' 分',1670);
  for(let x of [-7,0,7])burst(x,x?4.69:6.93,-3.9,72)
 }
 if(between&&time>=between){reclaimShots();nextWave()}
}
const reticle=group(scene),aqua=basic(0x2ceaff),frost=basic(WHITE);
ring(reticle,aqua,1.35,.062,0,.088,0);
ring(reticle,frost,1.47,.027,0,.09,0);
for(let j=0;j<4;j++){
 const a=j*PI/2;box(reticle,frost,.104,.05,.33,.021,1.384*sin(a),.105,1.384*cos(a),0,a)
}
const cursor=group(reticle);
orb(cursor,aqua,0,.388,0,.27,.26,.27,ballG);
shape(cursor,cylinder(.009,.497,12,.244),aqua,0,.74,0);
orb(cursor,frost,-.089,.426,.193,.081,.089,.087,ballG);
halo(cursor,0x64f9ff,0,.43,0,1.79);
reticle.visible=false;
const pointer={x:0,y:0},aim=v(-10,0,4),pivotPos=v(),muzzle=v(),focus=v();
let lock=null,yaw=-1.053,pitch=.111,recoil=0,squash=0,velocity=0,shake=0,waiting=false,flight=null;
// 把畫面座標投射到地面，指到物件時也接受火苗和高塔上層。
function locate(){
 const u=(pointer.x-W/2)/unit,d=(pointer.y-cy)/unit;
 let best=Infinity;lock=null;
 for(let o of targets){
  if(!o.active||o.age<.04)continue;
  const bottom=o.z*sa-(o.h-1)*ca,top=o.z*sa-(o.h+(o.kind?1.2:o.fire.visible?2.41:.97))*ca;
  const gap=abs(d-clamp(d,top,bottom)),dx=u-o.x;
  const dist=hypot(dx,gap);
  const weight=dist+.084*abs(d-(o.z*sa-o.h*ca));
  if(dist<Math.max(1.39,17/unit)&&weight<best){lock=o;best=weight}
 }
 if(lock){
  aim.set(lock.x,lock.h+(lock.kind===2?.13:.72),lock.z)
 }else{
  aim.set(u,.025,d/sa);const s=Math.min(1,14.6/hypot(aim.x,aim.z));
  aim.x*=s;aim.z*=s
 }
 reticle.position.set(aim.x,0,aim.z);cursor.position.z=lock?1.46:0
}
function track(e){pointer.x=e.clientX;pointer.y=e.clientY;locate()}
canvas.onpointerdown=e=>{
 if(held!==null||e.button!==0)return;
 e.preventDefault();held=e.pointerId;canvas.setPointerCapture(held);velocity=-.89;track(e);unlock();spray(true)
};
canvas.onpointermove=e=>{if(e.pointerId===held)track(e)};
function release(e){
 if(e&&held!==e.pointerId)return;
 held=null;spray(false);reticle.visible=false
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
addEventListener('blur',()=>release());
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){release();if(ctx)ctx.suspend().catch(()=>{})}
 else if(ctx)ctx.resume().catch(()=>{})
});
canvas.oncontextmenu=e=>e.preventDefault();
function updateCharge(n){
 const was=charge;charge=clamp(n);
 $('arc').setAttribute('stroke-dashoffset',320.44*(1-charge));
 $('power').classList.toggle('ready',charge===1);
 $('powerLabel').textContent=charge===1?'發射！':'蓄力水球';
 $('power').setAttribute('aria-label',charge===1?'發射彩虹高壓水球':'水壓 '+Math.floor(charge*100)+'%');
 if(was<1&&charge===1){tone(784);tone(1175,.31,.11,.085);tone(1568,.46,.1,.18)}
}
function ultimate(){
 unlock();
 if(charge<1){say('按住拖曳噴水　'+Math.floor(charge*100)+'%',1030);return}
 if(between||waiting||flight)return;
 let pick=targets.filter(o=>o.active&&!o.kind).sort((a,b)=>
  hypot(a.x-aim.x,a.z-aim.z)-hypot(b.x-aim.x,b.z-aim.z))[0];
 if(!pick)return;
 focus.set(pick.x,pick.h,pick.z);waiting=true;updateCharge(0);tone(215,.38,.15,0,961)
}
$('power').onclick=ultimate;
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&e.target!==$('sound')){e.preventDefault();ultimate()}});
const shots=[],spent=[];
function reclaimShots(){while(shots.length)spent.push(shots.pop())}
// 依實際砲口、仰角與目標高度求解拋物線，每 8 毫秒送出一顆水滴。
function launch(dt,delay){
 const dx=aim.x-pivotPos.x,dz=aim.z-pivotPos.z,dist=Math.max(1.09,hypot(dx,dz)-hypot(muzzle.x-pivotPos.x,muzzle.z-pivotPos.z));
 const duration=.195+dist*.0177,speed=dist/duration;
 const vy=speed*Math.tan(pitch);
 const o=spent.pop()||{};
 Object.assign(o,{x:muzzle.x,y:muzzle.y,z:muzzle.z,vx:sin(yaw)*speed,vz:cos(yaw)*speed,vy,
  g:2*(muzzle.y-aim.y+vy*duration)/(duration*duration),life:.89,t:0,delay});
 shots.push(o);
 if(Math.random()<dt*34)particle('drop',o.x,o.y,o.z,o.vx*.92+rnd(-1.9,1.9),vy+rnd(.67,3.65),o.vz*.92+rnd(-1.9,1.9),rnd(.043,.129),duration,0x8eeaff,o.g)
}
let nextShot=0,splashTimer=0;
function jets(dt,on){
 if(on){
  nextShot-=dt;
  while(nextShot<=0){launch(.008,dt+nextShot);nextShot+=.008}
 }else nextShot=0;
 splashTimer-=dt;
 for(let i=shots.length-1;i>=0;i--){
  const q=shots[i];let stop=false;
  let t=dt-q.delay;q.delay=0;while(t>0&&!stop){
   const s=Math.min(t,.012);t-=s;
   q.x+=q.vx*s;q.z+=q.vz*s;q.y+=q.vy*s-.5*q.g*s*s;q.vy-=q.g*s;q.t+=s;
   for(let o of targets){
    if(!o.active||o.age<.06)continue;
    const dx=q.x-o.x,dz=q.z-o.z,dy=q.y-o.h;
    if(o.kind===2){
     if(dx*dx+dz*dz<1.83&&abs(dy)<1.38)hit(o,0,0);
    }else if(dx*dx+dz*dz<1.27&&dy>=-1.07&&dy<=(o.kind?1.28:o.fire.visible?2.31:1.012)){
     hit(o,pivotPos.x,pivotPos.z);splash(q.x,q.y,q.z,17);stop=true;break
    }
   }
   if(q.y<.085){
    if(splashTimer<=0){
     splash(q.x,.14,q.z,7);particle('wave',q.x,.093,q.z,0,0,0,rnd(.42,1.08),.32,0x9fefff,0);splashTimer=.049
    }
    stop=true
   }
  }
  if(stop||q.t>q.life){shots[i]=shots[shots.length-1];shots.pop();spent.push(q);continue}
  const a=atan2(q.vx,q.vz),b=-atan2(q.vy,hypot(q.vx,q.vz)),r=.169+.021*sin(q.t*24+time*17);
  draw('drop',q.x,q.y,q.z,r,0x33bfff,r,.29+.003*abs(q.vy),b,a);
  draw('drop',q.x-.037,q.y+.107,q.z+.047,r*.48,0xb4f7ff,r*.48,.281,b,a)
 }
}

const orbiter=group(scene);
const globe=new T.SphereGeometry(1.09,36,26),hues=[];
for(let i=0;i<globe.attributes.position.count;i++){
 const q=v().fromBufferAttribute(globe.attributes.position,i);
 const color=new T.Color().setHSL(.42-.36*q.y+.035*sin(3*q.x),.98,.59).convertSRGBToLinear();
 hues.push(color.r,color.g,color.b)
}
globe.setAttribute('color',new T.Float32BufferAttribute(hues,3));
shape(orbiter,globe,std(WHITE,{vertexColors:true,roughness:.23,emissive:col(0x112838)}));
halo(orbiter,0x55eaff,0,0,0,3.96);orbiter.visible=false;
function rainbow(dt){
 if(!flight)return;
 const f=clamp((flight.t+=dt)/.655),p=orbiter.position;
 p.copy(flight.start).lerp(focus,f);p.y+=11.8*f*(1-f);
 orbiter.scale.setScalar(.53+.74*Math.min(1,f*4));
 orbiter.rotation.set(-.26,0,f*3.8);
 draw('bubble',p.x,p.y,p.z,1.131*orbiter.scale.x,WHITE);
 for(let i=0;i<7;i++)particle('spark',p.x+sin(i+f*8)*.73,p.y+cos(i+f*8)*.73,p.z,rnd(-1.8,1.8),1,rnd(-1.8,1.8),.218,.427,colors[i],3);
 if(f===1){
  orbiter.visible=false;flight=null;shake=.24;
  tone(163,.73,.46,0,32);burst(p.x,2,p.z,98);splash(p.x,2,p.z,46);
  for(let i=0;i<7;i++)particle('wave',p.x,.29,p.z,0,0,0,8.7-i*.477,.588,colors[i],0);
  blast(p.x,p.z,8.7,true)
 }
}
function engine(dt){
 const on=held!==null&&!waiting;
 if(held!==null)locate();
 reticle.visible=held!==null;reticle.rotation.y=.064*sin(time*4);
 cursor.position.y=.092*sin(time*7);
 pivot.getWorldPosition(pivotPos);
 const target=waiting?focus:aim;
 if(on||waiting){
  let x=target.x-pivotPos.x,z=target.z-pivotPos.z;
  const delta=atan2(x,z)-yaw,turn=atan2(sin(delta),cos(delta));
  yaw+=turn*(1-Math.exp(-17*dt));
  pitch+=((waiting?.414:.079+.015*hypot(x,z)+.032*target.y)-pitch)*(1-Math.exp(-12*dt));
  if(on&&charge<1)updateCharge(charge+dt/5.2)
 }else pitch+=(.105+.032*sin(time*1.61)-pitch)*(1-Math.exp(-4*dt));
 if(on){
  recoil=.112+.032*sin(time*34);
 }else recoil*=Math.exp(-14*dt);
 const load=on?-.027-.012*sin(time*31):0;
 velocity+=((load-squash)*183-velocity*16)*dt;squash+=velocity*dt;
 const bounce=.005*sin(time*4)+squash;
 model.scale.set(zoom*(1-bounce*.49),zoom*(1+bounce),zoom*(1-bounce*.49));
 body.position.set(-sin(yaw)*recoil*.36,0,-cos(yaw)*recoil*.36);
 pivot.rotation.y=yaw-heading;tilt.rotation.x=-pitch;breech.position.z=-recoil;
 tip.getWorldPosition(muzzle);
 const fill=.039+charge*.961;
 level.scale.y=fill;level.position.y=.039+.2145*fill;
 waterMat.emissiveIntensity=.18+charge*.78;
 pulse.visible=charge===1;pulse.material.opacity=.59+.35*sin(time*6);
 pulse.scale.setScalar(1.043+.053*sin(time*6));
 lamps.forEach(([m,h],j)=>{
  const a=(Math.floor(time*3.6)+j)%2;
  m.emissiveIntensity=a?1.09:.06;h.material.opacity=a?.84:.049
 });
 if(waiting&&abs(sin((atan2(focus.x-pivotPos.x,focus.z-pivotPos.z)-yaw)/2))<.023){
  flight={start:muzzle.clone(),t:0};waiting=false;orbiter.visible=true;
  recoil=.249;velocity=-2.76;tone(310,.31,.19,0,82,'triangle')
 }
 jets(dt,on);rainbow(dt)
}
nextWave();
let previous=performance.now();
function frame(now){
 const dt=clamp((now-previous)*.001,0,.069);previous=now;time+=dt;
 for(const m of Object.values(streams))m.count=0;
 tickTargets(dt);engine(dt);particles(dt);
 for(const m of Object.values(streams)){
  m.visible=m.count>0;
  if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 shake=Math.max(0,shake-dt);
 cam.position.set(shake*sin(time*162),sa*56+shake*cos(time*119),ca*56);
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
frame(previous)
}
