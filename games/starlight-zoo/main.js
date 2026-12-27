'use strict';
const $=id=>document.getElementById(id);
const icon=(s,v=24)=>'<svg viewBox="0 0 '+v+' '+v+'" aria-hidden="true">'+s+'</svg>';
const line=d=>icon('<path d="'+d+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" fill="none"/>');
$('plus').innerHTML=line('M5 12h14M12 5v14');
$('minus').innerHTML=line('M5 12h14');
$('size').innerHTML=line('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5');
$('hint').innerHTML=line('M6 9V8a6 6 0 0 1 12 0v8a6 6 0 0 1-12 0ZM12 6v4')+'拖曳旋轉 · 滾輪縮放';
const dot=(x,y,r,c='inherit')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(d,c="inherit")=>'<path d="'+d+'" fill="'+c+'"/>';
const pair=(x,y,r,c)=>dot(x,y,r,c)+dot(48-x,y,r,c);
const face=pair(17,26,2.2,'#23354a')+pair(12,31,2.4,'#ff9991');
const art=[
path('M2 12L16 6 32 12 46 6V37L32 43 16 37 2 43Z','#67bd88')+path('M16 6L32 12V43L16 37Z','#a7e58b')+path('M2 33L17 21 31 31 46 17V24L32 37 16 28 2 40Z','#ffe49c')+path('M24 32Q3 12 18 4A12 12 0 0 1 34 19Z','#ff694c')+dot(24,13,5,'white'),
pair(17,41,5,'#f8a323')+path('M5 33Q2 3 24 3T43 33Q42 44 24 44T5 33','#263d56')+pair(17,25,10,'white')+dot(24,31,12,'white')+face+path('M17 30Q24 25 31 30L24 35Z','#ffae13'),
pair(11,23,11,'#7399ba')+pair(10,23,7,'#ffb6ac')+dot(24,22,17,'#a4c5de')+pair(16,35,4,'#fff')+face+path('M20 27H28V37Q34 39 35 34L41 37Q36 50 24 44Q20 42 20 37Z','#86abce'),
pair(9,25,9,'#8f4e32')+pair(9,25,5,'#ffcc97')+dot(24,24,19,'#995733')+pair(17,24,9,'#ffe0b1')+dot(24,31,11,'#ffe0b1')+face+path('M19 33Q24 36 29 33Q24 41 19 33','#7a3c2b'),
path('M16 19L13 4H18L21 19H27L31 4H36L32 20Z','#e59938')+pair(15,6,4,'#865038')+pair(8,19,7,'#ffb935')+dot(24,26,17,'#ffbf42')+dot(24,15,4,'#b66534')+face+path('M10 37C10 26 38 26 38 37S10 48 10 37','#ffe6ae')+pair(19,36,2,'#8b5d37'),
path('M4 8H25V34H4ZM30 12H40V25H30Z','#38536a')+path('M2 4H27V10H2ZM24 22H44V36H3V31H24Z','#ed574c')+path('M8 13H20V25H8ZM28 10H42V14H28Z','#ffc447')+pair(13,37,7,'#243c54')+pair(13,37,3,'#ffae34')
];
const titles=['全園導覽','極地企鵝冰原','熱帶大象草原','猴群樹屋森林','自由動物花園區','遊園小火車'];
let focusOn;
const buttons=['全園導覽','企鵝冰原','大象草原','樹屋森林','動物花園','遊園火車'].map((s,k)=>{
 const b=document.createElement('button');
 b.innerHTML=icon(art[k],48)+s;b.title=titles[k];
 b.style.setProperty('--bg',['#ffe595','#c7efff','#ffe5ac','#cef2c4','#ffdcdf','#ffd4bc'][k]);
 b.onclick=()=>focusOn(k);$('dock').append(b);return b;
});
try{
 if(!window.THREE||!THREE.OrbitControls)throw Error('無法載入 Three.js 或 OrbitControls，請檢查網路連線。');
 start();
}catch(e){$('status').textContent='無法啟動動物園。'+e.message;console.error(e)}
function start(){
const T=THREE,V=T.Vector3,P=Math.PI,D=P*2,{cos,sin,abs}=Math;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,400);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
const canvas=renderer.domElement;
$('world').append(canvas);
renderer.outputEncoding=T.sRGBEncoding;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const orbit=new T.OrbitControls(camera,canvas);
orbit.enableDamping=true;orbit.dampingFactor=.1;orbit.enablePan=false;
orbit.minPolarAngle=.12;orbit.maxPolarAngle=1.37;
const sun=new T.DirectionalLight(0xfff2db,.63);
sun.position.set(-36,62,25);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-47,right:47,bottom:-47,top:47,near:1,far:150});
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.045;sun.shadow.bias=-.00018;
scene.add(sun,new T.HemisphereLight(0xe6f7ff,0xffe2d5,.59));
const rim=new T.DirectionalLight(0xd8eaff,.23);rim.position.set(15,12,-22);scene.add(rim);
let seed=373;
const rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)];
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const G=(p,...a)=>add(p,new T.Group(),...a);
const land=G(scene),live=G(scene),anim=[],mats=new Map();
const color=c=>new T.Color(c).convertSRGBToLinear();
function mat(c){
 if(c.isMaterial)return c;
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:color(c),flatShading:true,roughness:.84}));
 return mats.get(c);
}
function glass(c,a){
 const m=mat(c).clone();m.transparent=true;m.opacity=a;m.depthWrite=false;return m;
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10),poly=new T.DodecahedronGeometry(1),geos={};
function mesh(p,g,c,x,y,z,w=1,h=1,d=1){
 const m=add(p,new T.Mesh(g,mat(c)),x,y,z);
 m.scale.set(w,h,d);m.receiveShadow=true;m.castShadow=!m.material.transparent;return m;
}
const B=(p,c,x,y,z,w,h,d)=>mesh(p,cube,c,x,y,z,w,h,d);
const S=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,sphere,c,x,y,z,w,h,d);
const R=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,poly,c,x,y,z,w,h,d);
function C(p,c,x,y,z,r,h,a=r,n=12){
 const k=a/r+'_'+n;
 return mesh(p,geos[k]??=new T.CylinderGeometry(a/r,1,1,n),c,x,y,z,r,h,r);
}
function rod(p,c,a,b,r){
 const v=new V(...b).sub(new V(...a)),m=C(p,c,0,0,0,r,v.length(),r,8);
 m.position.set(...a).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return m;
}
function ring(p,c,x,y,z,r,w,n=64){
 const m=mesh(p,new T.TorusGeometry(r,w,8,n),c,x,y,z);m.rotation.x=P/2;return m;
}
function slab(p,c,s,y,h,b=.1){
 const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});
 const m=mesh(p,g,c,0,y,0);m.rotation.x=-P/2;return m;
}
function rounded(c,a,y,h,r){
 const s=new T.Shape(),b=a-r;
 s.moveTo(-b,-a);s.lineTo(b,-a);s.quadraticCurveTo(a,-a,a,-b);s.lineTo(a,b);s.quadraticCurveTo(a,a,b,a);
 s.lineTo(-b,a);s.quadraticCurveTo(-a,a,-a,b);s.lineTo(-a,-b);s.quadraticCurveTo(-a,-a,-b,-a);
 slab(land,c,s,y,h,.18);
}
const wood=0x965338,honey=0xd58b48,oak=0xf6bb67,cream=0xfff2d5,white=0xfffdf5,ink=0x243247,red=0xf64c49,gold=0xffbd25,teal=0x16b6ac;
const pink=0xff849c,green=0x63bd49,leaf=0x279964,water=0x48cee1,ice=0xb3e9fb;
const signs=[-1,1];

const sea=add(scene,new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:.15})),0,-3.95,0);
sea.rotation.x=-P/2;sea.receiveShadow=true;
$('world').style.background='radial-gradient(ellipse at 45% 75%,#b6f4eb,#79d3e7)';
for(let i=0;i<540;i++){
 let x=rand()*180-90,z=rand()*180-90;
 if(Math.max(abs(x),abs(z))<33)continue;
 const g=G(land,x,-3.93,z);g.rotation.y=.48;
 const m=R(g,pick([0x92e2ed,0xb5f3f3,0x9ce1e8]),0,0,0,.32+rand()*1.12,.026,.14);
 m.castShadow=false;
}
rounded(0x884931,31.65,-3.84,1.3,4);
rounded(0xd68a55,31.77,-2.52,1.91,4);
rounded(0x88cb53,31.82,-.59,.47,4);
rounded(0xffda95,30.5,-.13,.12,3.4);
const zones=[land];
for(let k=1;k<=4;k++){
 const x=k%2?-1:1,z=k<3?-1:1,s=new T.Shape();
 s.moveTo(14,2.3);s.lineTo(23.6,2.3);s.quadraticCurveTo(27.7,2.3,27.7,6.6);
 s.lineTo(27.7,23.4);s.quadraticCurveTo(27.7,27.7,23.4,27.7);
 s.lineTo(6.6,27.7);s.quadraticCurveTo(2.3,27.7,2.3,23.4);s.lineTo(2.3,14);
 s.quadraticCurveTo(2.3,11.5,5,10.6);s.quadraticCurveTo(8.9,8.9,10.6,5);s.quadraticCurveTo(11.5,2.3,14,2.3);
 const tile=G(land);tile.rotation.y=[0,P/2,0,P,-P/2][k];
 slab(tile,[0,0xe6f8ff,0xefd16b,0x63b958,0x94de68][k],s,.17,.21,.14);
 const a=G(land,15*x,.52,15*z);
 zones.push(a);
 for(let i=0;i<72;i++){
  let u=rand()*21-10.5,v=rand()*21-10.5;
  if(u*x+v*z<-13)continue;
  R(a,[0,0xfaffff,0xf8df7a,0x82ca53,0xa4e961][k],u,0,v,.25+rand()*.7,.045,.4);
 }
}
function fence(g,a,b,n,h=1.3){
 const [x,z]=a,dx=(b[0]-x)/n,dz=(b[1]-z)/n;
 for(let j=0;j<=n;j++){
  const u=x+dx*j,v=z+dz*j;
  B(g,wood,u,h/2,v,.28,h,.28);
  B(g,oak,u,h,v,.33,.14,.33);
 }
 for(let t of [.3,.73])rod(g,honey,[x,h*t,z],[b[0],h*t,b[1]],.108);
}
function bush(g,x,z,r=1){
 for(let j=0;j<4;j++)R(g,pick([leaf,green,0x93cc40,0x48ae60]),x+r*cos(j*2),.46*r,z+r*sin(j*2),r*.85,r*(.7+rand()*.5),r*.86);
}
function flowers(g,x,z,c){
 for(let j=0;j<6;j++){
  let u=x+cos(2.4*j)*j*.26,v=z+sin(j*2.4)*j*.26;
  R(g,leaf,u,.24,v,.34,.51,.3);
  for(let a=0;a<D;a+=D/5)R(g,c,u+.21*cos(a),.68,v+.21*sin(a),.19);
  R(g,gold,u,.8,v,.145);
 }
}
function pine(g,x,z,h,snow=false){
 C(g,wood,x,h*.22,z,h*.069,h*.44,h*.05);
 for(let j=0;j<3;j++){
  const a=h*(.43+j*.195),r=h*(.31-.05*j);
  C(g,[0x197e69,0x2da771,0x77c749][j],x,a,z,r,h*.47,.028,9);
  if(snow)C(g,white,x,a+.08*h,z,.93*r,.36*h,.02,9);
 }
}
for(let j=0;j<4;j++){
 const g=G(land);g.rotation.y=P/2*j;
 for(let i=-10;i<=10;i++){
  B(g,0xedbe80,i*2.7,.181,29.1,.045,.025,2.36);
  if(i%2===0)R(g,0xb7643c,i*2.7,-1.68,31.83,.38,.23,.085);
 }
 for(let x=12;x<28;x+=2)B(g,0xf3c886,0,.18,x,4.18,.021,.055);
 for(let a of signs){
  fence(g,[a*4,30.94],[a*28,30.94],9);
  if(a>0)fence(g,[28,30.94],[30.94,28],2);
  fence(g,[a*3,27.48],[a*24,27.48],7,.99);
  if(j!==0)fence(g,[0,30.94],[4*a,30.94],2);
  bush(g,a*28.7,28.65,.87);
  const l=G(g,2*a,.18,20);
  C(l,ink,0,1.44,0,.105,2.88);C(l,ink,0,.2,0,.27,.45,.18);
  S(l,cream,0,3,0,.425,.55,.425);C(l,ink,0,3.54,0,.52,.47,.02,8);
 }
 for(let a=0;a<7;a++)B(g,pick([0xffe5ae,0xffeac0]),rand()*2.8-1.4,.186,12+a*2,.48,.02,.3);
}
for(let a of signs){
 B(land,wood,a*3.66,2.2,30.7,.55,4.4,.63);
 C(land,honey,a*3.66,4.9,30.7,.07,2.8);
 B(land,a>0?teal:red,a*4.41,5.98,30.7,1.5,.84,.12);
 pine(land,a*6,30.2,4.1);flowers(land,a*7.8,30.2,pink);
}
B(land,wood,0,4.34,30.7,8.26,1.9,.48);
B(land,red,0,5.37,30.7,8.7,.29,1.02);
for(let y of [3.83,4.87])B(land,gold,-1.76,y,31.01,1.23,.23,.17);
B(land,gold,-1.76,4.35,31.01,.24,1.49,.17).rotation.z=-.78;
for(let x of [0,1.76])ring(land,x?teal:cream,x,4.35,31.01,.54,.145,18).rotation.x=0;
C(land,0xdba76a,0,.2,0,10.84,.09,10.84,96);
C(land,0xffe6b1,0,.27,0,8.99,.13,8.99,96);
for(let i=0;i<72;i++){
 const a=D*i/72;
 B(land,wood,sin(a)*10,.32,cos(a)*10,.35,.18,1.99).rotation.y=a;
}
for(let r of [9.39,10.61])ring(land,0x515363,0,.48,0,r,.108,128);
const f=G(land,-2.6,.33,1.85);
C(f,0x77bccc,0,.34,0,3.51,.68,3.64,36);
C(f,water,0,.69,0,3.38,.16,3.38,36);
ring(f,cream,0,.79,0,3.51,.24);
C(f,cream,0,1.61,0,.74,1.66,.36);
C(f,0x5fbed6,0,2.43,0,.66,.58,1.75,28);
ring(f,cream,0,2.74,0,1.65,.14);
C(f,water,0,2.71,0,1.64,.1,1.64,28);
for(let j=0;j<8;j++){
 const a=j*P/4;
 for(let i=0;i<12;i++){
  const drop=S(live,j%2?ice:water,0,0,0,.115,.16,.115);
  anim.push(t=>{
   const u=(i/12+t*.78)%1,d=.13+2.56*u;
   drop.position.set(-2.6+d*cos(a),3.1+u*(10.4-12.4*u),1.85+d*sin(a));
  });
 }
}
const shop=G(land,2.04,.34,-3.4);shop.rotation.y=.45;
B(shop,honey,0,1.87,0,4.73,3.74,3.71);
for(let i=0;i<8;i++)B(shop,oak,0,.24+i*.45,0,4.84,.4,3.77);
for(let a of signs){
 B(shop,wood,a*2.27,1.9,1.94,.29,3.8,.29);
 B(shop,red,a*1.37,4.37,0,3.14,.34,4.86).rotation.z=-a*.45;
}
B(shop,0x473339,0,2.04,1.95,3.86,1.86,.26);
B(shop,cream,0,1.36,2.28,4.46,.28,.86);
for(let i=-4;i<=4;i++){
 const c=i%2?red:cream;
 B(shop,c,i*.51,3.27,2.37,.51,.22,1.38).rotation.x=.24;
 S(shop,c,i*.51,3.07,3.01,.256,.3,.16);
 if(i%2){C(shop,oak,.42*i,1.79,2.4,.058,.5,.21);S(shop,pick([pink,ice,white]),.42*i,2.08,2.4,.26)}
}
C(shop,0xf9ab46,0,5.9,0,.35,1.9,.96);
for(let j=0;j<3;j++)S(shop,[pink,cream,pink][j],0,6.96+j*.49,0,1.1-.24*j,.65,1.09-.24*j);
S(shop,red,.14,8.59,0,.32);
const balloons=G(live,5,.52,-1.18);
C(land,wood,5,1.35,-1.18,.104,2.18);
for(let i=0;i<7;i++){
 const x=cos(i*2.4)*(i?1.12:0),z=sin(i*2.4)*(i?1:0),h=5.3+(i?i%3*.76:2.35);
 rod(balloons,cream,[0,1.15,0],[x,h,z],.031);
 S(balloons,[red,teal,gold,pink,0x9486ee,0x59cafa,0xff8152][i],x,h,z,.71,.91,.71);
}
anim.push(t=>{balloons.rotation.z=sin(t*1.42)*.078;balloons.rotation.x=.065*cos(t);balloons.position.y=.52+cos(t*2)*.13});
const actors=[],train=[];
function actor(k,g,name,state,height){
 const a={k,g,name,state,height};
 g.userData.actor=a;actors.push(a);return a;
}
for(let j=0;j<3;j++){
 const g=G(live),c=[red,0xffae17,teal][j];train.push(g);
 B(g,ink,0,.71,0,2.12,.35,3.66);
 B(g,wood,0,.63,-2.01,.24,.2,.86);
 for(let a of signs)for(let b of signs){
  const w=G(g,1.01*a,.46,b*1.13);
  C(w,ink,0,0,0,.47,.28).rotation.z=P/2;
  C(w,red,.16*a,0,0,.33,.13).rotation.z=P/2;
  B(w,cream,.25*a,0,0,.09,.13,.58);anim.push(t=>w.rotation.x=t*2.62);
 }
 if(!j){
  B(g,red,0,1.47,-1.04,2.04,1.28,1.45);
  for(let a of signs)for(let b of [-1.67,-.35])B(g,gold,a*.91,2.5,b,.16,1.68,.16);
  B(g,red,0,3.35,-1,2.51,.38,2.02);
  C(g,0xde3836,0,1.52,.74,.79,2.22).rotation.x=P/2;
  C(g,ink,0,1.52,1.89,.67,.16).rotation.x=P/2;
  S(g,gold,0,1.61,2.02,.36,.36,.14);
  C(g,ink,0,2.61,1.08,.29,1.1,.47);C(g,gold,0,3.19,1.08,.54,.21);
  B(g,red,0,.82,1.98,2.4,.31,.39);
 }else{
  for(let a of signs){
   B(g,c,a*.98,1.28,0,.21,.93,3.5);
   B(g,cream,a*.98,1.77,0,.23,.13,3.54);
   B(g,c,0,1.31,a*1.62,1.93,.94,.24);
   B(g,wood,0,1.21,a*.84,1.8,.52,.35);
  }
 }
}
const engine=actor(5,train[0],'星光號','環繞中央廣場',2);
function mist(x,z,n,smoke){
 const fog=glass(white,.37);
 for(let i=0;i<n;i++){
  const g=S(live,fog,0,0,0,1),j=rand(),o=rand()*D;
  anim.push(t=>{
   const u=(t*(smoke ? .65 : .32)+j)%1,a=.06+.126*(t-1.54*u)+.108;
   g.position.set(smoke?10*sin(a):x+cos(o)*1.95,(smoke?3.73:1)+u*3.7,smoke?10*cos(a):z+sin(o)*1.85);
   g.position.x+=.48*u*cos(t+o);
   g.scale.setScalar((smoke ? .59 : .46)*sin(P*u));g.scale.y*=smoke?1:1.75;
  });
 }
}
mist(0,0,13,true);
anim.push(t=>train.forEach((g,j)=>{
 const a=.06+.126*t-.423*j;
 g.position.set(10*sin(a),.569,10*cos(a));g.rotation.y=a+P/2;
}));
function pond(g,x,z,w,d,c){
 const p=G(g,x,0,z);
 C(p,c,0,.034,0,1,.08,1,32).scale.set(w,.08,d);
 for(let j=0;j<12;j++){
  const a=j*2.4;
  R(p,c===water?0x95f3fd:cream,.71*w*cos(a),.081,.74*d*sin(a),.16+rand()*.38,.02,.075);
 }
 return p;
}
const [,snow,plain,forest,garden]=zones;
pond(snow,1.7,3,6.45,4.62,0x6bcef2);
C(snow,glass(0xc1faff,.48),1.7,.091,3,6.42,.038,6.42,36).scale.z=4.59;
for(let [x,z,h] of [[-8,-9,3],[-3,-9,6],[2,-8,4],[6,-8,2.5]]){
 for(let j=0;j<h;j+=1.5){
  const r=3-j*.23;
  C(snow,ice,x,j+.72,z,r,1.52,r-.27,7);
  C(snow,white,x,j+1.52,z,r-.13,.19,r-.22,7);
 }
}
for(let [x,z,h] of [[-10,-6,6],[-10,2,5],[-8,9,4],[9,-8,5]])pine(snow,x,z,h,true);
for(let j=1;j<=6;j++)B(snow,j%2?ice:0x92d5fb,-7+j,j*.33,-5.7,1,.66*j,2.5);
const slope=z=>3.96*(1+cos(P*Math.min(1,Math.max(0,(z+5.7)/6.7))))/2;
for(let i=0;i<20;i++){
 const z=-5.7+i*.335,dh=slope(z+.335)-slope(z),y=slope(z)+dh/2;
 B(snow,ice,-1,y/2-.08,z+.168,2.42,y+.18,.36);
 const m=G(snow,-1,y+.03,z+.168);m.rotation.x=-Math.atan(dh/.335);
 B(m,0x7ad8ff,0,0,0,2.45,.14,Math.hypot(dh,.335)+.04);
 for(let a of signs)B(m,white,a*1.19,.19,0,.18,.4,.54);
}
for(let i=0;i<11;i++){
 const a=i*.53;
 R(snow,white,1.7+6.26*cos(a),.139,3+4.66*sin(a),.58,.25,.46);
}
pond(plain,2,-.5,4.62,3.25,0xbf8953);
pond(plain,2.12,-.49,3.9,2.72,0xd79c60).position.y=.035;
const canopies=[];
function crown(g,x,y,z,r,palette){
 const top=G(scene,g.position.x+x,g.position.y+y,g.position.z+z);
 canopies.push({top,r});
 for(let j=0;j<7;j++){
  let u=j?r*.63:0;
  R(top,glass(pick(palette),1),u*cos(j),j?rand()*.75:1.1,u*sin(j),r*.67,1.11+r*.14,r*.61).material.depthWrite=true;
 }
}
for(let x of [-7,8]){
 let z=x<0?-7:-6;
 C(plain,wood,x,2.27,z,.69,4.55,.32,8);
 for(let a of signs)rod(plain,wood,[x,2.76,z],[x+2*a,5.65,z+a],.32);
 crown(plain,x,5.83,z,4,[0x93b632,0xc3ce40,0x87aa35]);
}
for(let [x,z,r] of [[-9,-5,1.8],[4,-10,2.3],[9,-2,1.5],[9.7,10.2,1.47],[-2,9,1.2]]){
 R(plain,0xb08061,x,r*.59,z,r*1.35,r,r);R(plain,0xd2a585,x-1.4,r*.3,z+1,r*.72,r*.5,r*.9);
 bush(plain,x+1,z,.68);
}
for(let j=0;j<55;j++){
 const x=rand()*21-10.5,z=rand()*20-10;
 if(x*x+z*z<40||x-z<-12)continue;
 for(let a of [-1,0,1])C(plain,0xd9a933,x+a*.18,.33,z,.14,.69,0,5).rotation.z=-a*.35;
}
function banana(g,x,z){
 const p=G(g,x,0,z);
 C(p,honey,0,2.18,0,.38,4.36,.22,8);
 for(let i=0;i<9;i++){
  const a=G(p,0,4.25,0);a.rotation.y=i*2.4;
  R(a,i%2?green:leaf,0,i%2 ? .7 : .18,1.35,.68,.24,1.91).rotation.x=i%2 ? -.47 : .15;
 }
 for(let j=0;j<6;j++)S(p,0xffda21,.26*(j%3),3.21+.53*Math.floor(j/3),.53,.16,.47,.22).rotation.z=.54;
}
for(let [x,z,h] of [[-9,-8,8],[-4,-4.6,9.6],[4,-1,11],[1,-8,8],[-10,-1,6]]){
 C(forest,wood,x,h/2,z,.83,h,.52,9);
 crown(forest,x,h,z,3.16,[0x1d8450,0x3fa341,0x80c836]);
}
for(let [x,z] of [[8,7],[-10,6.8],[7,-6],[-5,10]])banana(forest,x,z);
function deck(x,y,z){
 for(let i=-4;i<=4;i++)B(forest,i%2?honey:oak,x+i*.66,y-.16,z,.64,.32,4.44);
 for(let a of signs){
  B(forest,wood,x+a*2.34,y-.56,z,.34,.47,4.66);
  rod(forest,wood,[x,y-2.8,z],[x+a*2.37,y-.62,z],.18);
  fence(G(forest,x,y,z),[2.73*a,-1.96],[2.73*a,1.96],3,1.02);
 }
}
deck(-4,3.6,-3);deck(4,6,0);
for(let a of signs){
 rod(forest,wood,[-4+a*.75,0,.5],[-4+a*.75,4,-.96],.125);
 rod(forest,0x755231,[-1,4.64,-2+a*.69],[1,7,a*.69],.07);
}
for(let i=0;i<9;i++){
 rod(forest,oak,[-4.77,.36+i*.41,.4-i*.15],[-3.23,.36+i*.41,.4-i*.15],.091);
 B(forest,honey,-1.25+i*.31,3.52+i*.3,-2+i*.25,1.61,.14,.43).rotation.y=.85;
}
rod(forest,wood,[-10,7,1],[-5.8,7,1],.22);
rod(forest,wood,[-5.8,7,1],[-4,6,-4.6],.2);
C(forest,wood,-10,3.5,1,.19,7);
for(let j=0;j<4;j++){
 const x=1.4*j-9;
 for(let i=0;i<9;i++)rod(forest,0x4e6f25,[x,6-i*.5,-5+sin(i)*.13],[x,5.5-i*.5,-5+sin(i+1)*.13],.08);
}
for(let x of [-9,-3,3,9])bush(forest,x,9,.9);
const creek=z=>1.63*sin(.34*z);
function stream(w,c,y){
 const s=new T.Shape();
 s.moveTo(creek(-12)-w,12);
 for(let i=-24;i<=24;i++)s.lineTo(creek(i/2)-w,-i/2);
 for(let i=24;i>=-24;i--)s.lineTo(creek(i/2)+w,-i/2);
 slab(garden,c,s,y,.048,0);
}
stream(1.94,0xf6d591,.01);stream(1.52,water,.069);
for(let i=0;i<44;i++){
 const z=rand()*23-11.5,x=creek(z);
 R(garden,0xa3f2f7,x+rand()*2-1,.124,z,.14,.018,.33);
 if(abs(z)>2.2)R(garden,0xc8b698,x+pick(signs)*1.89,.12,z,.39,.27,.43);
}
const bridge=x=>.24+1.21*cos(x*P/8);
for(let j=-7;j<=7;j++){
 let x=j*.54,y=bridge(x);
 B(garden,j%2?oak:honey,x,y,0,.54,.24,3.41).rotation.z=-.44*sin(x*P/8);
 for(let a of signs){
  if(j%2)C(garden,wood,x,y+.52,a*1.56,.13,1.58);
  if(j<7)rod(garden,wood,[x,y+1.22,a*1.56],[x+.54,bridge(x+.54)+1.22,a*1.56],.1);
 }
}
pond(garden,7,-6.5,3.7,3.17,water).position.y=.19;
for(let i=0;i<18;i++){
 const a=D*i/18;
 R(garden,pick([0xb6aaa0,0x9b9590,0xe1c9a8]),7+3.58*cos(a),.42,-6.5+3.07*sin(a),.87,.64+rand()*.46,.84);
}
mist(22,8.5,16,false);
for(let [x,z] of [[-9,8],[10,9],[-6.7,-5.6],[10,1]]){
 C(garden,wood,x,2.16,z,.43,4.32,.24);
 crown(garden,x,4.25,z,2.15,[pink,0xffadc4,0xffc0ca]);
}
for(let [x,z] of [[-8,-4],[6,9],[9,6],[-6,8],[-8,2],[10,-3],[4,-10],[-3,-9],[-3,10],[5,4],[8,-10]]){
 flowers(garden,x,z,pick([white,red,gold,0xa584ff]));
}
function batch(){
 land.updateMatrixWorld(true);
 const sets=new Map(),remove=[];
 land.traverse(m=>{
  if(!m.isMesh||m.material.transparent||!(m.geometry===cube||m.geometry===sphere||m.geometry===poly||m.geometry.type==='CylinderGeometry'))return;
  if(!sets.has(m.geometry))sets.set(m.geometry,[]);
  sets.get(m.geometry).push(m);
 });
 for(const [g,list] of sets){
  if(list.length<3)continue;
  const inst=new T.InstancedMesh(g,mat(0xffffff),list.length);
  list.forEach((m,i)=>{inst.setMatrixAt(i,m.matrixWorld);inst.setColorAt(i,m.material.color);remove.push(m)});
  inst.frustumCulled=false;inst.castShadow=inst.receiveShadow=true;scene.add(inst);
 }
 remove.forEach(m=>m.parent.remove(m));
}
batch();
const names=['小雪','波波','芝麻','麻糬','可可','豆豆','阿栗','奇奇','桃子','皮皮','小麥','蜜糖'];
const dark=0x231d29,beige=0xffdbab,orange=0xff9523,brown=0x9b5833;
function eyes(g,x,y,z,r){
 for(let a of signs){
  S(g,dark,x*a,y,z,r,1.19*r,r);
  S(g,white,x*a-r*.22,y+r*.45,z+r*.82,r*.33);
 }
}
const blend=(a,b,w)=>a+(b-a)*w,smooth=u=>u*u*(3-2*u);
function route(a,keys,offset,draw){
 const g=a.g,span=keys[keys.length-1][0];
 let yaw;
 anim.push((t,dt)=>{
  const time=(t+offset)%span;
  let i=1;while(time>=keys[i][0])i++;
  const [start,x,z]=keys[i-1],[end,X,Z,act='漫步中',jump=0]=keys[i];
  const u=(time-start)/(end-start),w=smooth(u),walk=Math.min(1,Math.hypot(X-x,Z-z))*sin(P*u);
  g.position.set(blend(x,X,w),4*jump*u*(1-u),blend(z,Z,w));
  if(x!==X||z!==Z){
   const angle=Math.atan2(X-x,Z-z);
   if(yaw===undefined)yaw=angle;
   yaw+=Math.atan2(sin(angle-yaw),cos(angle-yaw))*(1-Math.exp(-9*dt));
  }
  g.rotation.y=yaw||0;a.state=act;
  draw(t+offset,i,u,w,walk,act);
 });
}
function critter(k,index,size,h){
 const g=G(live,...zones[k].position.toArray()),root=G(g);
 root.scale.setScalar(size);
 const a=actor(k,root,names[index],titles[k],h*size);
 a.body=G(root);return a;
}
function penguin(j,path){
 const a=critter(1,j,1.07,1.33),b=a.body,fins=[],feet=[];
 S(b,ink,0,1.14,0,.92,1.13,.82);
 S(b,white,0,1.06,.36,.784,.96,.61);
 S(b,ink,0,2.01,.04,.884,.851,.828);
 for(let d of signs){
  S(b,white,.312*d,1.95,.58,.411,.506,.31);
  S(b,pink,.53*d,1.87,.829,.131,.064,.05);
  fins.push(S(b,ink,d*.928,1.26,0,.246,.657,.31));
  feet.push(S(b,orange,.424*d,.195,.34,.39,.184,.549));
 }
 eyes(b,.327,2.11,.86,.114);S(b,orange,0,1.871,.96,.31,.113,.302);
 route(a,path,[1.2,5.4,1.8,.25][j],(t,i,u,w,v,act)=>{
  let swim=0,tilt=0;
  if(act==='爬冰階')a.g.position.y=3.96*w+.32*abs(sin(6*P*w));
  if(act==='溜滑梯'){a.g.position.y=slope(a.g.position.z)+.12*sin(P*u);tilt=sin(u*P)*.76;swim=smooth(Math.max(0,4*u-3))}
  if(act==='跳水')swim=w;
  if(act==='整理羽毛')tilt=.31*sin(P*u)*(1+.33*sin(t*9));
  if(act==='游泳')swim=1;
  if(act==='上岸')swim=1-w;
  const step=sin(t*9);
  b.position.y=(.145*v*abs(step)+.048*sin(t*3))*(1-swim)-swim*(1.05+.088*sin(t*6));
  b.rotation.x=.42*swim+tilt+.034*sin(t*2);
  b.rotation.z=.047*sin(t*2.6)+.16*v*step;
  fins.forEach((m,k)=>{m.rotation.z=signs[k]*(.33+swim+.18*sin(t*5));feet[k].position.z=.34+signs[k]*.24*v*step});
 });
}
penguin(0,[[0,-7,-5.7],[3,-1,-5.7,'爬冰階'],[4.6,-1,1,'溜滑梯'],[8,-3,4,'游泳'],[9.2,-5.6,4,'上岸',.63],[12,-7,1],[16,-7,-5.7]]);
penguin(1,[[0,8,-4],[3.5,6.7,-.25],[4.6,4,2,'跳水',1.15],[8.5,2,5,'游泳'],[11,5,5,'游泳'],[12.1,7.6,5.5,'上岸',.68],[16,9,1],[19,8,-4]]);
penguin(2,[[0,-6,7],[4,-1,9],[6,-1,9,'曬太陽'],[10,-4,10],[13,-6,7]]);
penguin(3,[[0,2,-4],[3,5,-3],[5,5,-3,'整理羽毛'],[8,2,-2],[10,2,-4]]);
function elephant(j,path){
 const a=critter(2,4+j,j ? .83 : 1.18,2.1),b=a.body,h=G(b,0,2.61,1.43);
 const grey=j?0x9aaec0:0x91a2b7,legs=[],ears=[],nose=[];
 S(b,grey,0,2.09,-.14,1.66,1.56,2.04);
 S(h,grey,0,.21,.31,1.51,1.44,1.31);
 for(let d of signs){
  const ear=G(h,d,0,0);ears.push(ear);
  S(ear,grey,d*.72,.116,.14,1.16,1.34,.48);
  S(ear,0xd89799,d*.83,.11,.34,.827,.966,.325);
  S(h,cream,d*.63,-.66,1.51,.19,.204,.66).rotation.x=-.26;
  for(let z of [-1.16,1.02]){
   const foot=G(b,d*.94,.67,z);legs.push(foot);
   C(foot,grey,0,.07,0,.584,1.47,.515);
   for(let x of [-.24,0,.24])S(foot,0xded6cc,x,-.49,.49,.135,.154,.112);
  }
 }
 eyes(h,.715,.32,1.47,.151);
 let p=h;
 for(let i=0;i<7;i++){
  p=G(p,0,i?-.365:-.18,i?0:1.51);
  nose.push(p);S(p,grey,0,-.16,0,.44-i*.03,.415,.423-i*.033);
 }
 const tail=G(b,0,2.21,-2);
 rod(tail,grey,[0,0,0],[0,-1.38,-.42],.099);R(tail,ink,0,-1.45,-.45,.19,.3,.169);
 route(a,path,j?13.8:1,(t,i,u,w,v,act)=>{
  const drink=act==='池邊喝水'?sin(P*u):0;
  b.position.y=.086*v*abs(sin(4*t))+.05*sin(2*t);
  h.rotation.x=.056*sin(2*t)+.242*drink;
  ears.forEach((m,k)=>m.rotation.y=signs[k]*(.18+.29*sin(t*2.5)));
  legs.forEach((m,k)=>m.position.y=.67+v*Math.max(0,sin(t*4+(k===1||k===2?P:0)))*.38);
  nose.forEach((m,k)=>{m.rotation.x=k?(-.23-.108*sin(2*t-k*.38))*(1-drink):-.32-.38*drink;m.rotation.z=.068*sin(t*2-k*.22)*(1-drink)});
  tail.rotation.z=.51*sin(t*2);
 });
}
elephant(0,[[0,-8,-1.6],[3,-5.66,-.63],[8,-5.66,-.63,'池邊喝水'],[12,-6,3],[16,-3,5],[21,-8,-1.6]]);
elephant(1,[[0,7,6.8],[3,4,6],[6,3,4.5],[11,3,4.5,'池邊喝水'],[15,2,7],[20,7,6.8]]);
function monkey(j,path){
 const a=critter(3,j+6,1.01,1.45),b=a.body,limbs=[],tail=G(b,0,1,-.42),fur=j%2?0x804428:brown;
 S(b,fur,0,1,0,.61,.79,.51);S(b,beige,0,1,.3,.449,.54,.29);
 S(b,fur,0,2,.05,.934,.9,.82);
 for(let d of signs){
  S(b,fur,.889*d,2,.02,.414);S(b,beige,.916*d,2,.193,.299);
  S(b,beige,d*.32,2.036,.626,.47,.53,.272);
  limbs.push(S(b,fur,d*.646,1.151,0,.218,.639,.237));
  S(b,fur,d*.32,.34,.012,.286,.36,.356);
 }
 eyes(b,.325,2.11,.9,.119);
 S(b,beige,0,1.81,.801,.49,.318,.26);S(b,dark,0,1.93,1.058,.129,.078,.061);
 const curl=u=>[.51+.085*u,.27+.103*u-.48*cos(u),-1.31-.46*sin(u)];
 rod(tail,fur,[0,0,0],curl(0),.118);
 for(let k=0;k<16;k++)rod(tail,fur,curl(k*.33),curl((k+1)*.33),.113);
 const rope=j===2?C(live,0x827138,0,0,0,.056,1):null;
 route(a,path,[8.1,3.3,.4,3.2][j],(t,i,u,w,v,act)=>{
  a.g.position.y+=blend(path[i-1][5]||0,path[i][5]||0,w);
  const swing=act==='盪藤蔓',climb=act==='爬梯子';
  if(swing){
   const angle=.45*sin(t*1.9);
   a.g.position.set(-7.96+2.7*sin(angle),7-2.7*cos(angle)-2.41,1);
   a.g.rotation.y=.54;b.rotation.z=angle*.16;
   rope.position.set(-22.96+1.35*sin(angle),7.52-1.35*cos(angle),16);
   rope.scale.y=2.72;rope.rotation.z=angle;
  }else b.rotation.z=.064*sin(t*4);
  b.position.y=.053*sin(3*t)+v*.199*abs(sin(6*t));
  tail.rotation.y=.42*sin(t*3);
  limbs.forEach((m,k)=>{
   m.position.y=swing?2.34:climb?1.99:1.16;
   m.rotation.z=signs[k]*(swing ? .32 : act==='跳躍'?1.43:.29);
   m.rotation.x=swing ? .12*sin(t*2) : (climb ? .67 : 0)+signs[k]*.48*sin(6*t);
  });
 });
}
monkey(0,[[0,-4,4],[2,-4,.72],[5,-4,-.81,'爬梯子',0,3.6],[7,-3,-1.46,'看風景',0,3.6],[8.4,-1,2,'跳躍',1.92],[12,-4,4]]);
monkey(1,[[0,-2.2,-2,'休息',0,3.6],[1.8,2.6,.56,'跳躍',1.94,6],[5,5.36,1.12,'散步',0,6],[7,2.7,1.1,'看風景',0,6],[9,-2.2,-2,'跳躍',2.02,3.6],[12,-2.2,-2,'休息',0,3.6]]);
monkey(2,[[0,0,0],[10,0,0,'盪藤蔓']]);
monkey(3,[[0,1,4],[2.6,5,6,'跳躍',1.04],[5,5,6,'看香蕉'],[8,1,7],[10,1,4,'跳躍',1.47]]);
function giraffe(j,path){
 const a=critter(4,j+10,j ? .865 : 1,3.94),b=a.body,legs=[],coat=0xffbc36,spot=0xb9622c;
 S(b,coat,0,2.84,0,1.14,1.18,1.789);
 for(let d of signs){
  for(let z of [-1.03,1.05]){
   const l=G(b,d*.61,2.52,z);legs.push(l);
   C(l,coat,0,-1.15,0,.236,2.37,.335);
   C(l,0x693c31,0,-2.32,0,.303,.39);
  }
  for(let [y,z,r] of [[2.75,0,.448],[3.36,-.58,.318],[2.63,-1.07,.29],[3.28,.52,.37],[2.36,.61,.22]]){
   R(b,spot,d*1.09*Math.sqrt(1-((y-2.84)/1.18)**2-(z/1.79)**2),y,z,.139,r,r);
  }
 }
 const neck=G(b,0,3.17,1.07),h=G(neck,0,3.62,0);
 C(neck,coat,0,1.86,0,.656,3.84,.409);
 for(let i=0;i<6;i++){
  const r=.613-i*.031;
  R(neck,spot,0,.29+i*.58,-r,.266,.38,.298);
  for(let d of signs)R(neck,spot,d*r,.5+i*.54,(i%2-.5)*.33,.109,.25,.236);
 }
 S(h,coat,0,.37,.266,.86,.923,.949);
 S(h,0xffda91,0,.183,1.106,.755,.504,.63);
 for(let d of signs){
  S(h,coat,d*.929,.707,.151,.514,.243,.251).rotation.z=d*.49;
  S(h,dark,d*.32,.31,1.68,.086);
  C(h,spot,d*.398,1.392,.167,.101,.691);S(h,brown,d*.398,1.74,.167,.195);
 }
 eyes(h,.56,.62,.95,.146);
 route(a,path,1+j*1.4,(t,i,u,w,v,act)=>{
  const eat=act==='低頭吃草'?smooth(Math.min(1,u*4,4-u*4)):0;
  neck.rotation.x=.169+.046*sin(t*2)+2.013*eat;neck.rotation.z=.056*sin(t*1.4);
  h.rotation.x=-.12-1.6*eat+.067*sin(t*4);
  b.position.y=.083*abs(sin(t*3.7))*v+.031*sin(2*t);
  legs.forEach((m,k)=>m.rotation.x=(k===1||k===2?1:-1)*.29*sin(t*3.7)*v);
 });
}
giraffe(0,[[0,-5.4,-3],[4,-6,1.5],[9,-6,1.5,'低頭吃草'],[13,-4.7,4.6],[17,-4,1],[21,-5.4,-3]]);
giraffe(1,[[0,6,-1.4],[5,6.65,2.1],[10,6.65,2.1,'低頭吃草'],[14,5.4,6.6],[18,8,3],[23,6,-1.4]]);
$('stats').innerHTML=icon('<g fill="#ec8752">'+dot(5,9,3)+dot(10,5,3)+dot(16,5,3)+dot(20,10,3)+path('M3 18Q12 1 21 18Q21 25 12 21Q3 25 3 18')+'</g>')+(actors.length-1)+' 隻動物<i></i>'+icon(art[0],48)+'4 座棲地';
let zone=0,track=null,goal=null,home=1,paused=false,rate=1,sim=0,last=performance.now(),small=false;
const center=new V(0,-.3,0),target=new V(),temp=new V(),offset=new V(),up=new V(0,1,0);
function resize(){
 const w=innerWidth,h=innerHeight;
 small=w<=790||h<=600;
 const pad=small?92:120,unit=Math.max(90/(w-25),56/Math.max(165,h-pad-16));
 const shift=small&&w<h?0:-pad*.45;
 Object.assign(camera,{left:-w*unit/2,right:w*unit/2,top:h*unit/2,bottom:-h*unit/2});
 camera.setViewOffset(w,h,0,-shift,w,h);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(w,h);
 home=unit*Math.min(w/90,Math.max(145,h-pad-30)/(w<h?72:51.5));orbit.minZoom=home*.73;orbit.maxZoom=unit*Math.min(w,h)*.13;
 if(goal)goal.zoom=zoom();
}
function zoom(){
 return Math.min(orbit.maxZoom,home*(track?(track===engine?3.72:zone===4?4.15:5.03):zone?2.46:1));
}
function look(){
 if(track){track.g.getWorldPosition(target);target.y+=track.height}
 else if(zone){target.copy(zones[zone].position);target.y=zone===3?3.9:2.8}
 else target.copy(center);
}
function fly(yaw,tilt,z){
 offset.copy(camera.position).sub(orbit.target);
 const angle=Math.atan2(offset.x,offset.z);
 goal={start:performance.now(),point:orbit.target.clone(),angle,diff:Math.atan2(sin(yaw-angle),cos(yaw-angle)),tilt,prev:Math.asin(offset.y/offset.length()),from:camera.zoom,zoom:z};
}
function move(yaw,tilt){
 camera.position.set(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(105).add(orbit.target);
}
focusOn=(k,a=null)=>{
 zone=k;track=k===5?engine:a;
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
 $('info').hidden=!k;
 $('name').textContent=track?track.name:titles[k];
 const group=actors.filter(o=>o.k===zone);
 $('next').innerHTML=(k===5?'返回全園':track?'觀察下一隻':'近距離觀察')+line('M4 12h15m-6-6 6 6-6 6');
 $('next').onclick=()=>k===5?focusOn(0):focusOn(k,group[(group.indexOf(track)+1)%group.length]);
 if(!track)$('action').textContent=group.length+' 隻'+['','企鵝','大象','猴子','長頸鹿'][zone]+' · 點選動物即可跟隨';
 const yaw=track?track.g.rotation.y+(k===2?-.71:.74):.48;
 fly(yaw,track ? .54 : zone ? .64 : overview(),zoom());
};
function overview(){return innerWidth<innerHeight ? .92 : .59}
function changeZoom(n){
 goal=null;camera.zoom=T.MathUtils.clamp(camera.zoom*n,orbit.minZoom,orbit.maxZoom);camera.updateProjectionMatrix();
}
$('north').onclick=()=>fly(0,.78,camera.zoom);
$('plus').onclick=()=>changeZoom(1.25);$('minus').onclick=()=>changeZoom(.8);
function play(){
 $('pause').innerHTML=icon(path(paused?'M6 3L21 12 6 21Z':'M5 4H10V20H5ZM14 4H19V20H14Z','currentColor'));
 $('pause').title=paused?'繼續':'暫停';$('pause').setAttribute('aria-label',$('pause').title);
}
$('pause').onclick=()=>{paused=!paused;play()};
$('speed').onclick=()=>{rate=rate===4?1:rate*2;$('speed').textContent=rate+'×'};
if(!document.fullscreenEnabled)$('size').hidden=true;
$('size').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
addEventListener('keydown',e=>{
 if(e.key==='Escape')focusOn(0);
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('pause').click()}
});
const mouse=new T.Vector2(),ray=new T.Raycaster(),tip=$('tip');
function hit(e){
 mouse.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);ray.setFromCamera(mouse,camera);
 for(const item of ray.intersectObjects(live.children,true)){
  let m=item.object;
  while(m){if(m.userData.actor)return m.userData.actor;if(train.includes(m))return engine;m=m.parent}
 }
}
let down=null;
orbit.addEventListener('start',()=>{goal=null;tip.hidden=true});
canvas.onpointerdown=e=>{down=e.isPrimary?[e.clientX,e.clientY]:null};
canvas.onpointermove=e=>{
 if(e.buttons||e.pointerType!=='mouse')return;
 const a=hit(e);canvas.style.cursor=a?'pointer':'grab';tip.hidden=!a;
 if(a){tip.textContent=a.name+' · '+a.state;tip.style.left=Math.max(90,Math.min(innerWidth-90,e.clientX))+'px';tip.style.top=Math.max(64,e.clientY)+'px'}
};
canvas.onpointerleave=()=>tip.hidden=true;
canvas.onpointerup=e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
 const a=hit(e);tip.hidden=true;down=null;
 if(a)focusOn(a.k,a);
 else if(track)focusOn(zone===5?0:zone);
 else if(zone)focusOn(0);
 else if(ray.ray.intersectPlane(new T.Plane(up,-.52),temp)){
  const {x,z}=temp;
  if(abs(x)>2.3&&abs(z)>2.3&&Math.max(abs(x),abs(z))<27.7&&Math.hypot(x,z)>11.6)focusOn((x<0?1:2)+(z>0?2:0));
 }
};
function frame(now){
 const dt=paused?0:T.MathUtils.clamp((now-last)/1000,0,.1)*rate;last=now;sim+=dt;
 anim.forEach(fn=>fn(sim,dt));
 const minutes=540+Math.floor(sim/4)%540;
 $('time').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
 if(track)$('action').textContent=(track===engine?'遊園火車':['','企鵝','大象','猴子','長頸鹿'][zone])+' · '+track.state;
 look();
 if(goal){
  const u=smooth(T.MathUtils.clamp((now-goal.start)/950,0,1));
  orbit.target.lerpVectors(goal.point,target,u);
  move(goal.angle+goal.diff*u,blend(goal.prev,goal.tilt,u));
  camera.zoom=blend(goal.from,goal.zoom,u);camera.updateProjectionMatrix();
  if(u>=1)goal=null;
 }else if(track){
  offset.copy(camera.position).sub(orbit.target);
  if(track===engine)offset.applyAxisAngle(up,.126*dt);
  orbit.target.copy(target);camera.position.copy(target).add(offset);
 }
 orbit.update();
 camera.updateMatrixWorld();
 for(const {top,r} of canopies){
  temp.copy(top.position).applyMatrix4(camera.matrixWorldInverse);
  const cover=track&&temp.z>-104&&abs(temp.x)<r+1&&abs(temp.y)<(zone===4?5:3.4);
  const alpha=blend(top.children[0].material.opacity,cover ? .13 : 1,cover ? .52 : .19);
  top.children.forEach(m=>{m.material.opacity=alpha;m.material.depthWrite=alpha>.95});
 }
 $('north').firstElementChild.style.transform='rotate('+(-orbit.getAzimuthalAngle())+'rad)';
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
resize();play();orbit.target.copy(center);move(.48,overview());camera.zoom=home;camera.updateProjectionMatrix();orbit.update();
focusOn(0);goal=null;
addEventListener('resize',()=>{resize();focusOn(zone,track)});
frame(performance.now());$('status').hidden=true;
}
