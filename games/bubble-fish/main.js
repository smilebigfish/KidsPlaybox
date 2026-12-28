'use strict';
(()=>{
// A 1600 by 900 stage. Only the surrounding ocean grows on wide or tall displays.
const canvas=document.getElementById('ocean'), display=canvas.getContext('2d',{alpha:false});
let g=display, L, T=0, prev=0, bg, sand, wheelArt, orb, questionOrb, speck, buttonOrb, pearl, fins=[], bodies=[];
const PI=Math.PI, TAU=2*PI, {sin,cos,abs,max,min,hypot,sqrt,pow}=Math;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)), lerp=(x,y,u)=>x+(y-x)*u;
const ease=x=>1-(1-clamp(x))**3, smooth=x=>(x=clamp(x),x*x*(3-2*x));
const rnd=(a=0,b=1)=>a+(b-a)*Math.random(), pick=a=>a[Math.floor(Math.random()*a.length)];
const mod=(x,m=TAU)=>(x%m+m)%m;
const pt=(x,y)=>({x,y}), near=(x,y,p,r)=>hypot(x-p.x,y-p.y)<=r;
const at=(x,y,rot=0,sx=1,sy=sx)=>{g.save();g.translate(x,y);if(rot)g.rotate(rot);if(sx!==1||sy!==1)g.scale(sx,sy)};
const end=()=>g.restore(), fade=a=>{g.globalAlpha*=clamp(a)};
const W='#fff', ice='#effeff', rainbow=['#ff788a','#ffb14b','#ffe970','#97fda0','#5bf5ff','#91a7ff','#e599ff'];
function stops(d,cs){cs.forEach((c,i)=>Array.isArray(c)?d.addColorStop(...c):d.addColorStop(i/(cs.length-1),c));return d}
const lin=(x,y,X,Y,...cs)=>stops(g.createLinearGradient(x,y,X,Y),cs);
const rad=(x,y,r,...cs)=>stops(g.createRadialGradient(x,y,0,x,y,r),cs);
function shadow(c='transparent',blur=0,y=0,x=0){
  const s=g.getTransform(),k=hypot(s.a,s.b);
  g.shadowColor=c;g.shadowBlur=blur*k;g.shadowOffsetY=y*k;g.shadowOffsetX=x*k;
}
const clean=()=>{g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=g.shadowOffsetX=0};
function paint(f,s,w=1,p){
  if(f){g.fillStyle=f;p?g.fill(p):g.fill()}
  if(s){g.strokeStyle=s;g.lineWidth=w;p?g.stroke(p):g.stroke()}
}
const paths=new Map();
function path(d,f,s,w){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}paint(f,s,w,p);return p}
function ell(x,y,a,b,f,s,w=1,rot=0){g.beginPath();g.ellipse(x,y,max(.01,a),max(.01,b),rot,0,TAU);paint(f,s,w)}
const circ=(x,y,r,f,s,w)=>ell(x,y,r,r,f,s,w);
function arc(x,y,r,a,b,c,w){g.beginPath();g.arc(x,y,max(.01,r),a,b);paint(null,c,w)}
function rect(x,y,w,h,r,f,s,l=1){g.beginPath();g.roundRect(x,y,w,h,r);paint(f,s,l)}
function glint(x,y,w,h,a=-.53,alpha=.85){at(x,y,a);fade(alpha);ell(0,0,w,h,W);end()}
function glow(x,y,r,c){circ(x,y,r,rad(x,y,r,c,'#ffffff00'))}
function star(x,y,r,c,n=5,inner=.51){
  g.beginPath();for(let i=0;i<2*n;i++){let a=i*PI/n-PI/2,b=i%2?r*inner:r;g.lineTo(x+b*cos(a),y+b*sin(a))}g.closePath();paint(c)
}
function heart(x,y,r,c){at(x,y,0,r/12);path('M0 10 C-22 -2 -9 -16 0 -6 C9 -16 22 -2 0 10Z',c);end()}
// Cache paint-heavy work at display density. No bitmaps or web fonts are loaded.
function layer(w,h,d,draw){
  let c=document.createElement('canvas'),old=g;c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);
  g=c.getContext('2d');g.scale(c.width/w,c.height/h);g.lineCap=g.lineJoin='round';g.imageSmoothingQuality='high';
  draw();g=old;return c
}
const stamp=(c,x,y,w,h=w)=>g.drawImage(c,x-w/2,y-h/2,w,h);
function seedRandom(seed){return (a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return lerp(a,b,seed/4294967296)}}
const DIFFS={
  easy:{label:'簡單',cols:3,rows:2,gentle:true,sharks:1,shells:1},
  normal:{label:'普通',cols:4,rows:3,gentle:false,sharks:2,shells:1},
  hard:{label:'困難',cols:4,rows:4,gentle:false,sharks:3,shells:2}
};
const store=window.KPBStorage('bubble-fish');
let diff=DIFFS[store.get('diff',null)]?store.get('diff',null):'easy';
const bubbleCount=()=>DIFFS[diff].cols*DIFFS[diff].rows;
function layout(){
  const w=innerWidth||1600,h=innerHeight||900,ratio=w/h,portrait=ratio<1.13;
  const d=min(devicePixelRatio||1,2),vw=portrait?920:1600,vh=portrait?1320:900;
  let scale=min(w/vw,h/vh),sw=w/scale,sh=h/scale;
  const x0=(vw-sw)/2,y0=(vh-sh)/2,extra=(sh-vh)/2;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  const wpt=portrait?pt(237,377-extra*.34):pt(265,445);
  const bpt=portrait?pt(678,394-extra*.34):pt(1335,480);
  const gp=portrait?pt(460,888+extra*.28):pt(790,445);
  const cols=DIFFS[diff].cols,rows=DIFFS[diff].rows;
  const gap=portrait?(cols<=3?210:190):(cols<=3?176:150);
  const dy=portrait?(rows<=2?210:rows===3?179:148):(rows<=2?176:rows===3?150:126);
  const cells=Array.from({length:cols*rows},(_,i)=>pt(gp.x+(i%cols-(cols-1)/2)*gap,gp.y+(Math.floor(i/cols)-(rows-1)/2)*dy));
  const right=x0+sw,bottom=y0+sh;
  const topY=y0+(portrait?62:71),hudX=right-79;
  const ctrls=[0,1,2].map(i=>pt(hudX-(2-i)*(portrait?104:94),topY));
  const tubeX=right-155;
  L={w,h,sw,sh,vw,vh,scale,d,px:d*scale,x0,y0,bottom,right,portrait,wpt,bpt,gp,cells,ctrls,
    gridR:portrait?(cols<=3?78:rows>3?58:72):(cols<=3?68:rows>3?50:60),pip:pt(gp.x,gp.y-dy-(portrait?132:139)),
    pill:pt(bpt.x,bpt.y-(portrait?253:285)),replay:pt(vw/2,portrait?gp.y:456),
    tubes:[[-76,77,-.39],[-37,114,-.19],[1,88,-.08],[38,126,.085],[77,96,.29]].map(([u,h,a])=>({x:tubeX+u,y:bottom-25+8*cos(u),h,a})),
    flowers:[{x:x0+159,y:bottom-51,k:1},{x:x0+226,y:bottom-30,k:.63}],
    weeds:[{x:x0+308,y:bottom+8,k:.88},{x:right-81,y:bottom-31,k:1.39},{x:x0+21,y:bottom-64,k:.94}]
  };
}
const slot=i=>pt((i%3-1)*103,(i<3?-33:68)+(i%3===1?19:0));
const gridPos=i=>{
  let a=T*1.6+i*1.83,p=L.cells[i],u=clamp((T-deck[i].born)/.67);
  return pt(p.x+sin(a*.69)*2.3+(1-u)*sin(7*u+i)*24,p.y+4.8*sin(a)+(L.bottom+85-p.y)*(1-u)**3)
};

// Reef fish. All species point right in local coordinates. Fins have their own pivots.
const SHARK=-1, SHELL=-2;
// Palette order: clown, yellow tang, royal, rose, mint puffer, angel, butterfly, shark.
const fishPal=[
 ['#904122','#ffb52e','#ff771f','#e34813','#ffdf88'],
 ['#b37419','#fff675','#ffdb27','#f69d0c','#fff6a4'],
 ['#234984','#69caff','#3479ed','#2445bd','#b1f7ff'],
 ['#a83962','#ffa6bd','#ff729e','#eb416d','#ffd7b4'],
 ['#237f7e','#abf59b','#51d3aa','#21a59c','#f4ffbd'],
 ['#24678b','#72f8f1','#27c6dd','#228be1','#ccfff6'],
 ['#643c9e','#efb6ff','#c582f6','#8756ce','#ffe2fa'],
 ['#294d70','#a5cce2','#709fbf','#4b77a4','#e3f7fc']
];
function fishEye(x,y,r,ink){
  circ(x,y,r*1.19,'#fff9dd',ink,1.45);
  circ(x+.7,y+.2,r,rad(x-1,y-2,r,'#315676','#123456','#081f38'));
  arc(x+.6,y,r*.82,.44,2.1,'#6192ae',1.2);
  circ(x-r*.22,y-r*.39,r*.34,W);circ(x+r*.44,y+r*.22,r*.14,'#c4f6fd');
}
function tailArt(id){
  let [ink,hi,mid,lo,belly]=fishPal[id],gold=id===2;
  let f=lin(0,-25,-2,25,gold?'#fff36a':hi,gold?'#ffc72b':mid,gold?'#ffa831':lo);
  const outline=[
    'M5 -9 C-13 -15 -23 -28 -31 -18 C-39 -8 -38 16 -28 20 C-17 24 -9 12 5 10Z',
    'M6 -10 Q-25 -34 -29 -21 Q-29 -9 -23 0 Q-29 12 -28 21 Q-24 31 6 10Z',
    'M4 -7 Q-18 -12 -32 -26 Q-39 -25 -34 -14 Q-23 1 -34 15 Q-39 25 -31 25 Q-16 12 5 8Z',
    'M6 -7 C-6 -11 -26 -32 -29 -15 Q-31 -5 -24 0 C-34 18 -26 28 -14 20 L6 9Z',
    'M5 -12 Q-29 -27 -29 0 Q-28 29 5 12Z',
    'M5 -7 Q-10 -17 -28 -29 Q-24 -6 -30 3 Q-25 11 -30 26 Q-8 16 6 6Z',
    'M7 -7 C-34 -45 -34 -8 -24 0 C-36 21 -17 33 7 7Z',
    'M8 -10 C-8 -17 -13 -34 -38 -37 Q-29 -17 -28 -3 Q-26 14 -35 26 Q-19 28 -7 13 L10 9Z'
  ][id];
  path(outline,f,ink,2.25);
  g.save();g.clip(paths.get(outline));
  if(id===0){
    path('M-31 -30 Q-42 0 -27 30 L-21 26 Q-31 1 -22 -25Z','#37495a');
    path('M-15 -20 Q-22 0 -15 21 L-6 14 Q-14 1 -7 -15Z','#fffde9',ink,1.8);
  }
  if(id===2||id===5)path('M-40 -30 Q-23 2 -42 28 L-26 28 Q-12 3 -27 -29Z',id===2?'#263f78':'#126892');
  if(id===7)path('M-39 -36 Q-16 -25 -12 -15 Q-22 -30 -38 -39Z','#e0f8ff');
  for(let j=-2;j<=2&&id!==7;j++){g.beginPath();g.moveTo(-5,j*2);g.quadraticCurveTo(-14,j*3,-27,j*7);paint(null,'#81372755',1.1)}
  g.restore()
}
function sharkArt(){
  const ink=fishPal[7][0],skin=lin(4,-28,-3,29,'#b9def2','#80accd','#6694b8','#447a9e');
  path('M-21 -14 Q-17 -31 -26 -45 Q-7 -46 14 -22Z',skin,ink,2.2);
  path('M-22 -42 Q-13 -41 1 -29 Q-15 -38 -22 -36Z','#e3faffab');
  path('M17 19 Q17 31 24 36 Q40 32 43 17Z',skin,ink,2);
  path('M-41 7 Q-50 15 -47 20 Q-34 21 -29 16Z',skin,ink,2);
  const outline='M-56 -8 C-31 -13 -16 -29 20 -28 C41 -27 73 -19 76 -10 C80 3 55 22 36 26 Q8 34 -25 19 Q-43 10 -56 9Z';
  path(outline,skin,ink,2.35);
  g.save();g.clip(paths.get(outline));
  path('M-46 10 Q-7 17 14 6 C41 -3 62 -1 79 -12 L83 33 L-39 34Z',lin(23,-5,25,31,'#f8ffff','#b6deef'));
  path('M-34 -12 C-3 -26 33 -34 70 -15 C48 -21 15 -28 -8 -18Z','#e0f9ff99');
  g.restore();
  path('M6 8 Q-8 30 -28 35 Q-24 24 -21 13',lin(1,5,-10,32,'#79a4c8','#5988b4','#9ccbe2'),ink,2);
  path('M7 -4 Q1 1 6 10 M1 -5 Q-5 0 0 9 M-5 -6 Q-11 -1 -6 7',null,'#365b80',1.4);
  path('M28 5 Q47 19 68 1 Q52 33 28 5Z','#733e5b','#384969',1.5);
  path('M38 14 Q48 11 56 16 Q47 21 38 14Z','#ff9299');
  path('M33 8 L39 15 L42 11 L48 17 L51 10 L57 14 L59 7 L63 9 L66 3 Q50 15 33 8Z','#faffff','#415677',.8);
  ell(63,-9,1.55,1.8,ink);fishEye(26,-9,5.8,ink);ell(19,1,6.2,2.2,'#ffadab98');
  glint(14,-23,12,2,-.04,.59);glint(30,-22,2.6,1.5,.2,.63)
}
function bodyArt(id){
  if(id===7){sharkArt();return}
  let [ink,hi,mid,lo,belly]=fishPal[id],clown=id===0;
  const royal=id===2,puff=id===4,angel=id===5,violet=id===6;
  const dorsal=angel?'M-32 -12 Q-28 -28 -35 -52 Q-6 -42 17 -21Z':royal?'M-36 -13 Q-2 -60 32 -23 L9 -13Z':
    violet?'M-39 -12 Q-30 -47 -11 -39 Q17 -45 35 -17Z':'M-29 -17 C-32 -30 -15 -45 2 -40 Q12 -47 26 -24Z';
  const fin=lin(0,-42,0,-15,royal?'#fff77d':hi,royal?'#ffcc29':mid,royal?'#e78d27':lo);
  path(dorsal,fin,ink,2.1);
  g.save();g.clip(paths.get(dorsal));
  for(let i=-27;i<=18;i+=6){g.beginPath();g.moveTo(i-6,-46);g.quadraticCurveTo(i+2,-31,i+5,-21);paint(null,ink+'70',1.1)}
  if(clown)path('M-32 -24 Q-13 -49 21 -32 L17 -50 L-40 -51Z','#3c404d');
  g.restore();
  const lowFin=lin(0,15,0,41,lo,mid,hi);
  path(angel?'M-28 17 Q-15 34 -28 51 Q4 42 15 20Z':'M-31 17 Q-29 40 -6 32 L10 21Z',lowFin,ink,2.1);
  path('M-2 21 Q-5 47 10 40 Q22 37 25 20Z',royal?'#ffda32':lowFin,ink,2);
  path('M3 29 Q4 35 8 37 M9 29 L13 35 M-25 24 L-20 30',null,ink+'88',1.25);
  let form=[
    'M-41 -12 C-21 -32 8 -41 34 -25 C46 -18 52 -9 55 1 Q61 6 53 8 C42 21 24 30 5 30 Q-20 30 -41 13 Q-47 1 -41 -12Z',
    'M-42 -10 C-20 -37 7 -39 27 -27 C41 -20 43 -5 52 -1 Q64 3 53 8 C36 29 13 37 -9 30 Q-32 22 -42 11 Q-47 1 -42 -10Z',
    'M-41 -9 C-16 -39 19 -37 39 -18 C48 -8 47 -3 54 0 Q61 4 52 9 Q26 37 -4 30 Q-29 23 -41 11 Q-45 0 -41 -9Z',
    'M-42 -12 C-19 -35 13 -40 40 -17 Q48 -9 52 -1 Q62 5 53 7 Q40 24 20 29 Q-12 37 -42 11Z',
    'M-42 -10 Q-31 -36 0 -36 Q39 -38 47 -4 Q58 1 49 8 C41 38 7 44 -17 33 Q-33 27 -42 11Z',
    'M-42 -8 C-22 -18 -21 -38 1 -37 Q26 -36 44 -11 Q48 -4 52 -1 Q60 3 53 7 C34 22 14 38 -2 37 C-19 36 -25 18 -42 8Z',
    'M-42 -11 Q-19 -40 1 -35 Q27 -35 45 -9 Q48 -4 55 1 Q63 6 54 9 Q16 35 4 34 Q-22 37 -42 12Z'
  ][id];
  if(puff)for(let j=0;j<9;j++){at(2,0,j*.59-.25);path('M-27 -12 L-44 -5 L-29 1Z',mid,ink,1.6);end()}
  const body=rad(9,-16,52,hi,[.5,mid],[.86,lo],mid);
  path(form,body,ink,2.3);g.save();g.clip(paths.get(form));
  if(clown){
    for(let a of ['M-28 -28 Q-20 -5 -27 26 L-15 31 Q-3 9 -11 -35Z','M-4 -38 Q-11 -21 4 -5 Q10 9 3 32 L16 31 C28 4 8 -10 12 -33Z','M35 -29 Q13 -9 32 27 L42 23 Q23 -3 45 -23Z']){
      path(a,'#fffced','#523d37',2.3)
    }
    path('M-43 5 Q-22 20 3 18 Q29 20 56 4 L57 43 L-51 40Z','#973e251d');
  } else if(royal){
    path('M-45 -11 Q-23 -29 13 -27 Q-19 -13 5 2 Q13 12 -23 19 Q-11 10 -28 5 L-46 5Z','#183d95');
    ell(-19,-7,11,6,'#4b9af6');
  } else if(angel||violet) {
    for(let i of [-25,-5,18]){at(i,0);path('M-5 -40 C11 -17 -14 5 -1 39 L11 39 Q0 20 6 2 Q15 -29 7 -40Z',angel?'#237ba9':'#ffdb90');end()}
  } else if(puff){
    path('M-43 9 Q17 16 51 0 L49 43 L-42 40Z','#fff4ad');
    for(let k=0;k<7;k++)circ(-28+k*7,-11+9*(k%2),2.9,'#238e83');
  } else {
    for(let k=0;k<3;k++){at(-26+7*k,-8+4*(k%2));path('M0 -3 Q-7 1 0 5',null,ink+'44',1.6);end()}
  }
  path('M-46 10 Q10 35 53 6 L36 41 L-28 44Z',lin(0,10,0,34,'#fffafa00',belly+'cb'));
  path('M-34 -17 Q0 -36 32 -21 Q11 -19 -8 -13 Q-22 -9 -34 -17Z',lin(0,-30,0,-12,'#fffde99c','#fff9d900'));
  g.restore();
  if(!clown)path('M22 -16 Q12 1 23 14',null,ink+'a0',1.65);
  const wing=royal?'#ffdc35':lin(-3,-4,5,19,hi,mid,lo);
  path('M12 5 Q-14 -12 -12 5 C-11 19 5 22 12 5Z',wing,ink,1.85);
  path('M7 6 Q-2 5 -8 1 M7 9 Q1 13 -6 10',null,ink+'80',1.2);
  fishEye(puff?29:37,-6,puff?8:6.5,ink);
  path(puff?'M34 7 Q42 13 49 6':'M43 6 Q49 11 55 5',null,ink,1.85);
  ell(puff?22:32,5,5.9,2.35,'#ff927b9c');
  glint(-5,-23,8,2.7,-.27,.67);glint(7,-24,2.7,1.9,.2,.83)
}
function fish(id,x,y,size,dir=1,a=0,t=T){
  let k=id===SHARK?7:id,scale=size/(k===7?171:130);
  at(x,y,a,scale*dir,scale);
  g.translate(k===7?9:9,0);
  const sw=sin(t*6.4+k*1.81);
  at(k===7?-49:-37,0,.125*sw,.94+.125*cos(t*6.4+k*1.81),1+sw*.044);
  stamp(fins[k],-18,0,54,88);end();
  stamp(bodies[k],10,0,150,116);end()
}
function buildFish(){
  for(let i=0;i<8;i++){
    fins[i]=layer(54,88,2,()=>{g.translate(45,44);tailArt(i)});
    bodies[i]=layer(150,116,2,()=>{g.translate(65,58);bodyArt(i)})
  }
}

// Clear candy glass, hand-built rounded glyphs and pearlescent rims.
const glyphs={
 '?':'M-15 -15 C-12 -38 17 -33 16 -16 C16 -2 -1 -3 -1 11 M-1 28 L-1 28.5',
 '!':'M0 -15 L0 1 M0 14 L0 14.5',
 1:'M-11 -13 L2 -25 L2 25 M-11 25 L14 25',
 2:'M-15 -13 C-11 -34 17 -29 16 -12 Q16 -2 6 6 L-15 24 L17 24',
 3:'M-14 -17 C-7 -31 17 -28 15 -12 Q14 0 0 0 C22 -2 22 25 1 25 Q-10 25 -15 16',
 4:'M11 25 L11 -24 Q10 -27 7 -24 L-19 8 L21 8',
 5:'M15 -24 L-12 -24 L-15 -2 C-8 -8 15 -11 16 8 C18 25 -6 31 -16 17',
 6:'M13 -21 C-3 -34 -21 -12 -16 13 C-13 30 16 30 16 9 C16 -8 -8 -11 -16 5'
};
function mark(key,x,y,s=1){
  const q=key==='?',w=q?11.3:10;
  at(x,y,0,s);
  shadow('#1549655c',5,3);path(glyphs[key],null,q?'#3a8ba5':'#387c9c',w+5.6);clean();
  path(glyphs[key],null,'#9fddea',w+1.6);
  path(glyphs[key],null,lin(0,-25,0,30,'#ffffff','#ecfbff','#cfedf8'),w);end()
}
function glassBall(r,flavor=0){
  at(0,0,0,r/60);
  const tint=flavor===1?['#228a9d08','#6be0f524','#dcffff8c','#effffcde']:
    flavor===2?['#3cb6cd9a','#8cdeed82','#e5ffffbd','#f9ffffef']:
    ['#76e7ef38','#71e8ed3b','#bcfff98a','#f5fbffc9'];
  circ(0,0,59.9,rad(0,0,60,tint[0],[.63,tint[1]],[.91,tint[2]],tint[3]));
  circ(0,0,59,lin(0,-59,0,59,'#f7ffff63',[.27,'#7adcda09'],[.67,'#1e739b26'],'#94f9ff61'));
  const spectrum=g.createConicGradient(-1.32,0,0);
  stops(spectrum,flavor===0?['#fcabea','#baa8f9','#c2ffff','#fff78e','#ffbbd9','#c3abfa','#b1e9ff','#fffbb1','#fcabea']:['#faffff','#82cfec','#dcfaff','#84d6ee','#e4ffff','#fcffff']);
  g.save();g.globalAlpha*=flavor===0?.51:.43;circ(0,0,54.2,null,spectrum,9);g.restore();
  circ(0,0,59.35,null,'#efffffcb',1.45);
  arc(0,0,56,3.93,5.63,'#fffeff7a',2.45);
  path('M-44 -19 C-49 -24 -33 -47 -20 -46 Q-11 -45 -21 -36 L-38 -20 Q-41 -17 -44 -19Z',lin(-39,-34,-20,-21,'#fffffffc','#f5ffffa1'));
  glint(-46,-10,3,5.7,.24,.64);
  path('M-12 -48 Q28 -56 43 -28 C29 -40 13 -43 -12 -48Z','#ffffff5a');
  path('M46 11 Q42 34 24 43 Q18 46 21 41 Q39 26 46 11Z','#fffedbc5');
  arc(0,0,52,.34,1.21,'#ffffe178',1.9);
  arc(0,0,56,1.7,2.55,'#fff8ffd0',1.6);
  glint(15,46,3.5,1.7,-.3,.62);
  end()
}
function jewel(){
  glow(0,0,73,'#fffdeebd');
  const spec=stops(g.createConicGradient(0,0,0),['#8ee5fc','#d199ff','#ffa3d1','#ffb777','#fff69e','#7ffad0','#8ee5fc']);
  circ(0,0,37,spec,'#fff9dc',2.4);
  circ(0,0,36,rad(-10,-11,43,'#ffffff','#ffffff99','#fffcfe0c','#ffffff50'));
  glint(-13,-17,10,5);glint(-23,-6,3.6,2.6);
  star(19,-23,11,W,4,.26);star(-19,21,7,W,4,.27)
}
function buildBubbles(){
  const asset=(type,q=false)=>layer(132,132,type===1?1:2.4,()=>{g.translate(66,66);glassBall(60,type);if(q)mark('?',0,0,1.03)});
  orb=asset(0);questionOrb=asset(0,true);speck=asset(1);buttonOrb=asset(2);
  pearl=layer(150,150,2,()=>{g.translate(75,75);jewel()})
}
function wheelFace(){
  shadow('#0b446081',16,11);circ(0,0,194,lin(0,-195,0,195,'#fbffff','#d2f6ff','#91b8d6'));clean();
  circ(0,-4,190,lin(-46,-198,44,189,'#ffffff','#c7e8f5','#f5ffff','#c9e6f3'), '#deffff',2);
  circ(0,-4,184,rad(-49,-130,320,'#ffffff','#f5fcff','#c3e1f3'), '#fcffff',2);
  circ(0,0,171,lin(-23,-178,33,176,'#81a6b9','#d7ebee','#fafaff'));
  circ(0,0,168,'#81b7c6');
  arc(0,0,181,3.68,4.84,'#ffffffd1',7);
  arc(0,-3,187,.54,1.79,'#ffffff8c',3);
  arc(0,0,176,2.56,3.89,'#ffffffbe',4)
}
function wheelPaint(){
  const wedges=[['#8AE0B3','#52BF94'],['#FFEA78','#F4C430'],['#FFB485','#EE7B4D'],['#F77F73','#DC4C42']];
  for(let j=0;j<4;j++){
    g.beginPath();g.moveTo(0,0);g.arc(0,0,161,PI+j*PI/2,PI+(j+1)*PI/2+.002);g.closePath();
    paint(rad(0,0,161,wedges[j][0],[.51,wedges[j][0]],wedges[j][1]));
  }
  path('M0 -160 L0 160 M-160 0 L160 0',null,'#fff9eafa',4.3);
  circ(0,0,161,rad(0,0,161,'#24788d00',[.90,'#98501a00'],[.97,'#79472116'],'#6244184a'));
  circ(0,0,162,null,'#ffffff8a',1.75);
  path('M-135 -60 C-109 -128 -41 -154 0 -151 Q90 -155 130 -83 C49 -147 -41 -150 -135 -60Z','#fffdf52d');
  arc(0,0,148,3.92,4.28,'#ffffff5c',4);
  arc(0,0,147,5.27,5.6,'#ffffff5c',3.2);
  fish(0,-73,-70,98,1,.045,.4);
  fish(1,55,-95,68,1,.04,.3);fish(1,95,-49,67,-1,-.1,0);
  fish(3,69,47,54,-1,-.07,.22);fish(3,49,96,54,-1,-.07,.24);fish(2,106,80,48,-1,.1,.3);
  fish(SHARK,-78,67,108,1,-.08,.08);
  at(-40,113);
  path('M-4 -14 Q0 -21 4 -14 L17 9 Q20 15 13 15 L-13 15 Q-20 15 -17 9Z','#ef7544','#ad382d',2.5);
  path('M-2 -12 Q0 -15 2 -12 L14 9 Q16 12 12 12 L-12 12 Q-15 12 -14 9Z',lin(0,-13,0,12,'#fff189','#ffc12e'));
  at(0,1,0,.51);path(glyphs['!'],null,'#b83134',7.8);end();end()
}
let bezel,hub,arrow;
function buildWheel(){
  bezel=layer(452,452,2,()=>{g.translate(226,226);wheelFace()});
  wheelArt=layer(332,332,2,()=>{g.translate(166,166);wheelPaint()});
  hub=layer(124,124,2,()=>{
    g.translate(62,62);shadow('#2748667a',9,6);circ(0,0,46,lin(0,-46,0,46,W,'#c3e8fb','#87afc6'));clean();
    circ(0,-2,44,lin(-30,-44,28,45,W,'#ecf7ff','#c7e5f5'),W,1.5);
    circ(0,-1,37,rad(-9,-12,49,W,'#e2f4fb','#aed2ea'),'#81abc7',2.1);
    arc(0,0,40,2.84,4.93,'#ffffffb3',2.8);glint(-16,-23,10,4,-.61,.89);glint(-26,-13,2,3,.51,.72)
  });
  arrow=layer(100,119,2,()=>{
    g.translate(50,25);shadow('#763c2494',5,5);
    path('M-20 -8 Q-20 -16 -12 -16 L12 -16 Q21 -16 20 -8 L16 27 L23 25 Q33 23 28 34 L6 66 Q0 74 -6 66 L-28 34 Q-33 23 -23 25 L-16 27Z',lin(0,-15,0,69,'#ffbb7d','#ff8858','#f05945','#d8392d'),'#b34430',2.8);clean();
    path('M-15 26 L-18 -8 Q-18 -13 -12 -13 L12 -13 Q19 -13 17 -6 L14 24 L10 -5 Q-2 -10 -12 -4Z','#fff2c576');
    path('M-23 31 L-15 32 M-13 -11 L11 -11 M17 32 L24 30',null,'#ffdeafbb',2.6);
    path('M-23 37 L-3 65 Q0 68 3 65 L22 38 Q-1 69 -23 37Z','#ffc59580')
  })
}
function circularArrow(r,ink,width,a=-.68){
  at(0,0,a);arc(0,0,r,.54,TAU-.34,ink,width);
  at(.952*r,-.30*r,.27);path('M-10 -3 L0 3 L7 -8',null,ink,width);end();end()
}
function drawWheel(){
  let {x,y}=L.wpt;at(x,y);
  const idle=G.phase==='IDLE_SPIN';
  if(G.gold){
    for(let i=0;i<7;i++){let a=T*6+i*TAU/7;arc(0,0,201,a,a+.87,rainbow[i],8);star(207*cos(a),207*sin(a),6,W,4)}
  }
  stamp(bezel,0,0,452);at(0,0,G.angle);stamp(wheelArt,0,0,332);end();
  if(G.phase==='SHOW_QUOTA'||(G.phase==='SHARK_SCARE'&&G.reason==='wheel')){
    let phase=clamp(G.t/.75);at(0,0,G.angle+(G.sector+.5)*PI/2+PI*1.5);
    fade(sin(PI*phase));g.beginPath();g.moveTo(0,0);g.arc(0,0,160,-3*PI/4,-PI/4);g.closePath();paint('#fffeca4d');
    arc(0,0,156,-3*PI/4+.03,-PI/4-.03,'#ffffdd',6);end()
  }
  const prompt=idle?clamp((T-G.nudge)/1.1):1;
  if(prompt<1){
    at(0,0);fade(1-prompt);arc(0,0,195+8*prompt,0,TAU,'#fff6b8',6);
    circ(0,0,50+105*prompt,null,'#fffec9',5);end()
  }
  const zoom=1+.12*sin(PI*prompt)+(idle?.044*sin(T*3.7):0)-.095*max(0,1-(T-G.lastHub)/.23);
  at(0,0,0,zoom);
  if(idle)glow(0,0,75+5*sin(T*3.7),'#fffbd5d6');
  stamp(hub,0,0,124);
  if(idle){
    fade(.62+.14*sin(T*3.7));circularArrow(16,'#4196b2',4.7,T*1.37);
    for(let i=0;i<G.hub;i++){let a=i*TAU/5-PI/2;star(39*cos(a),39*sin(a),8,'#ffa82b')}
  } end();
  at(0,-202,G.peg);g.drawImage(arrow,-50,-25,100,119);end();end()
}
function buttonFace(i){
  const r=35;
  shadow('#10557470',9,6);circ(0,1,r-1,'#9cdde567');clean();stamp(buttonOrb,0,0,77);
  const color='#f5ffff';
  if(i===0){
    let p='M-19 -6 Q-19 -9 -15 -9 L-10 -9 L-1 -17 Q3 -20 3 -15 L3 15 Q3 20 -1 17 L-10 9 L-16 9 Q-19 9 -19 6Z';
    shadow('#18587ec9',3,2);path(p,color,'#398396',2);clean();
    if(sound.muted){
      path('M10 -6 L21 6 M10 6 L21 -6',null,'#31677d',7);path('M10 -6 L21 6 M10 6 L21 -6',null,'#fff3e8',4)
    }else for(let b=0;b<2;b++){
      let d=b?'M15 -14 Q27 0 15 14':'M10 -8 Q17 0 10 8';
      path(d,null,'#297993',6.8);path(d,null,color,4.2)
    }
  }else if(i===1){
    g.fillStyle='#1d5f78';g.font='700 22px "PingFang TC","Noto Sans TC",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(DIFFS[diff].label,0,1);
  }else{
    shadow('#1157799e',3,2);circularArrow(16,'#357e9b',8,-.45);clean();circularArrow(16,color,5,-.45);
  }
}
const controls=new Map();
function drawButton(i){
  const key=i===0?(sound.muted?'off':'on'):i===1?('diff-'+diff):'reset';
  if(!controls.has(key))controls.set(key,layer(104,104,2.5,()=>{g.translate(52,52);buttonFace(i)}));
  const {x,y}=L.ctrls[i];at(x,y,0,L.portrait?1.11:1);
  stamp(controls.get(key),0,0,104);
  if(i===2&&hold)arc(0,0,39,-PI/2,-PI/2+TAU*hold.f,'#fff382',6);
  end()
}
function progress(){
  at(L.pill.x,L.pill.y);
  shadow('#11547555',9,6);rect(-164,-29,328,58,29,'#68bacb65');clean();
  rect(-164,-29,328,58,29,lin(0,-29,0,29,'#ffffffaa','#b4e9f070','#9ddfe74d','#e1ffff9c'),'#d6ffffe0',2.3);
  path('M-148 -16 Q-141 -24 -126 -24 L130 -24 Q147 -24 156 -8 Q134 -18 97 -17 L-127 -17 Q-140 -17 -148 -13Z','#ffffff52');
  glint(-148,-13,7,2.6,-.72,.84);
  for(let i=0;i<6;i++){
    let f=G.caught[i],x=(i-2.5)*50;
    if(f){
      const n=clamp((T-f.born)/.53);
      fish(f.id,x,-sin(n*PI)*7,42*(1+.27*sin(PI*n)),1,.04*sin(i+T))
    }else{
      at(x,0,0,.91);
      path('M-12 -4 C-23 -14 -23 -6 -20 0 Q-25 15 -12 4 Q-6 13 3 11 Q10 15 10 9 Q18 6 21 0 Q18 -6 8 -9 Q1 -16 -5 -10 Q-9 -9 -12 -4Z','#267e9cbb','#297e9433',1);
      end()
    }
  }end()
}
function pips(){
  let n=G.quota;
  if(!n&&T-G.lastPip>.32)return;
  let total=G.initial||n,p=L.pip;
  for(let i=0;i<total;i++){
    let left=i<n,dt=T-G.lastPip,birth=clamp((T-G.given-i*.07)/.36);
    if(!left&&(dt>.32||i>=G.oldQuota))continue;
    let k=ease(birth)+.14*sin(PI*birth);
    const widthInPips=left?lerp(G.oldQuota||n,n,smooth(dt/.34)):G.oldQuota;
    let x=p.x+(i-(widthInPips-1)/2)*64,y=p.y+4*sin(T*3+i);
    at(x,y,0,max(.01,k*(left?1:1+dt*1.4)));
    if(!left)fade(1-dt/.32);
    glow(0,0,44,'#fff9a8ce');
    circ(0,0,23,rad(-8,-9,33,'#ffffff','#fff49f','#ffb52d'),'#fffdcd',2.5);
    stamp(orb,0,0,58);star(0,0,13,'#fffef4',4,.35);
    end()
  }
}

// Ocean scenery. Distant reefs, dunes, caustic light and corals are painted once per resize.
function antler(x,y,k,c1,c2){
  at(x,y,0,k);
  const segs=[
   ['M0 6 C8 -44 -17 -55 3 -104 Q11 -120 9 -152',17],
   ['M1 -30 Q26 -41 33 -68 Q39 -86 47 -93 M33 -67 Q60 -71 63 -94 M36 -72 Q31 -83 36 -103',10],
   ['M-2 -59 Q-35 -64 -38 -92 Q-40 -112 -53 -124 M-38 -92 Q-29 -98 -33 -121 M-40 -89 Q-63 -98 -65 -113',12],
   ['M1 -95 Q-17 -117 -13 -145 M6 -119 Q28 -126 31 -151 M13 -123 Q18 -140 13 -163',10],
   ['M-1 -15 Q-25 -18 -34 -40 M-24 -34 Q-17 -48 -24 -64 M-1 -24 Q49 -20 53 -52',9]
  ];
  const grad=lin(0,-161,0,3,c1,c2);
  for(const [d,w] of segs)path(d,null,c2,w+2);
  for(const [d,w] of segs)path(d,null,grad,w);
  at(-2,-3);for(const [d,w] of segs)path(d,null,'#fff7dc28',w*.24);end();end()
}
function stone(x,y,k,flip=1){
  at(x,y,0,k*flip,k);
  path('M-128 17 Q-128 -62 -84 -70 Q-67 -112 -8 -97 Q42 -93 62 -51 Q100 -53 124 16Z',
    lin(-33,-102,-14,5,'#93b7a6','#598d90','#445f7d','#484d72'),'#426983',2);
  path('M-92 -58 Q-66 -113 -5 -94 Q45 -86 49 -52 Q16 -86 -11 -78 Q-43 -77 -92 -58Z','#ceedc74d');
  path('M-108 -11 Q-80 -69 -11 -45 Q25 -31 60 -53 Q103 -53 113 -17 Q84 -37 29 -16 Q-13 -3 -51 -25 Q-90 -41 -108 -11Z','#67768486');
  for(let [u,v,w] of [[-27,-75,8],[-14,-63,5],[3,-69,3],[40,-40,7],[-52,-51,5],[16,-31,14],[69,-20,6]])ell(u,v,w,w*.56,'#e7f3ca57',null,1,.24);
  end()
}
function fan(x,y,k){
  at(x,y,0,k);ell(0,0,63,11,'#93785436');
  for(let i=-3;i<=3;i++){
    at(i*6,0,i*.34,1,1-abs(i)*.1);
    ell(0,-31,12,34,lin(-9,-44,9,-5,'#f8c5de','#b88bcd','#8168aa'),'#9574ae',1.4);
    glint(-3,-45,2.7,9,.17,.32);end()
  }end()
}
function pedestal(){
  let {x,y}=L.bpt;
  at(x,y+188,0,L.portrait?.92:1,1);
  let h=max(155,L.bottom-y);
  let box=lin(-203,0,202,38,'#6AB0C0','#418da7','#347b98','#2F697C');
  if(L.portrait){
    path('M-203 4 C-207 40 -166 63 -100 68 Q-38 81 49 75 C113 73 207 52 203 4Z',box,'#27758a',1.2);
    path('M-189 27 Q-145 69 41 63 Q124 60 187 26 Q148 64 60 68 Q-112 83 -189 27Z','#9ae7de50')
  }else rect(-203,0,406,h,36,box);
  ell(0,4,203,43,lin(0,-39,23,44,'#49869d','#6AB0C0','#4a90a8'));
  ell(0,1,176,33,'#155b8057');ell(0,0,135,26,'#14557667');
  path('M-200 14 Q-133 54 88 41 Q-75 77 -193 29Z','#c2ebda24');
  if(L.portrait){fan(-151,24,.52);stone(-116,31,.143);fan(160,21,.43);stone(130,31,.177,-1)}
  end()
}
function seaFloor(){
  const {x0,right,sw,bottom}=L, R=seedRandom(281957);
  g.save();g.translate(0,bottom);
  const dune=(h,amp,fr,phase,fill)=>{
    g.beginPath();g.moveTo(x0-8,8);
    for(let x=x0-8;x<=right+20;x+=10)g.lineTo(x,h+sin(x*fr+phase)*amp+cos(x*.0087)*amp*.56);
    g.lineTo(right+30,9);g.closePath();paint(fill)
  };
  dune(-162,20,.010,1.2,lin(0,-204,0,0,'#5C98A0','#bad3aa'));
  antler(x0+489,-121,.43,'#70a0b3','#7394ac');
  antler(right-425,-112,-.01+.59,'#91a6b6','#857eaf');
  antler(x0+539,-63,.34,'#eea99d','#dc958c');
  dune(-125,17,.009,-.07,lin(0,-164,0,-43,'#b7cead','#d6cca0','#ecd5a6'));
  dune(-77,15,.009,1.64,lin(0,-109,0,14,'#fff3cb','#ece0b4','#D1BC86','#dfb379'));
  dune(-50,12,.009,1.67,lin(0,-71,0,12,'#ffe5ac','#efcb8c','#daaa72'));
  for(let i=0;i<Math.round(sw/12);i++){
    let x=R(x0,right),y=R(-73,3),r=R(.85,3.1);
    if(i%8===0)r*=2.5;ell(x,y,r*1.4,r*.73,i%3?'#b9864f33':'#fff8cb95',null,1,R(-.16,.14))
  }
  antler(x0+56,-76,1.06,'#ffac8e','#c35d79');
  antler(x0+26,-72,.76,'#EB7E76','#a5587b');
  fan(right-348,-58,.94);fan(x0+107,-35,.58);
  stone(right-273,-59,.177);stone(right-307,-55,.123,-1);
  g.restore()
}
function buildOcean(){
  const {x0,y0,right,sw,sh,bottom}=L;
  const R=seedRandom(98210);
  bg=layer(sw,sh,L.px,()=>{
    g.translate(-x0,-y0);
    g.fillStyle=lin(0,y0,0,bottom,'#45CBD9',[.51,'#299FB8'],'#166886');g.fillRect(x0,y0,sw,sh);
    const a=rad(811,y0-20,sh*.91,'#a4f4dc70','#74ebde34','#67e9db00');
    g.fillStyle=a;g.fillRect(x0,y0,sw,sh);
    g.fillStyle=lin(0,bottom-320,0,bottom,'#569fad00','#ace2bf59');g.fillRect(x0,bottom-320,sw,320);
    for(let k=0;k<2;k++){
      g.beginPath();g.moveTo(x0-5,bottom+5);
      for(let x=x0-10;x<=right+15;x+=8){
        const edge=pow(abs(x-L.vw*.5)/(sw*.5),2.6);
        let h=122+edge*156-k*38+sin(.011*x)*18+sin(x*.037)*9+cos(x*.061)*5;
        g.lineTo(x,bottom-h)
      }g.lineTo(right+12,bottom+3);g.closePath();paint(k?'#1b668542':'#236e8f7a')
    }
    for(let i=0;i<Math.round(sw*sh/33000);i++){
      let x=R(x0,right),y=R(y0,bottom-122),r=R(1,5);
      circ(x,y,r,'#c7ffff1a');if(i%2)glow(x,y,2.6*r,'#eaffff22')
    }
    for(let j=0;j<5;j++){at(x0+sw*j*.25,bottom-140);fade(.44);antler(0,0,.5+.22*sin(j*12),'#73b5b1','#5196a8');end()}
  });
  sand=layer(sw,380,L.px,()=>{g.translate(-x0,380-bottom);seaFloor()})
}
function seaweed(x,y,k,phase,time=T){
  at(x,y,0,k);
  for(let i=-2;i<=2;i++){
    let h=125+30*cos(i*2.78+phase),a=i*.29+.075*sin(time*1.35+phase+i),q=12*sin(time*1.53+i+phase);
    at(i*8,0,a,.95,h/140);
    const f=lin(0,-141,0,5,i%2?'#b9df71':'#98d979',i%2?'#78C46D':'#52A86E','#247865');
    g.beginPath();g.moveTo(-9,4);
    g.bezierCurveTo(7,-45,-35,-61,-9+q,-102);g.quadraticCurveTo(q,-120,q-6,-144);
    g.bezierCurveTo(16+q,-115,-8,-87,3,-67);g.bezierCurveTo(10,-50,23,-34,8,6);g.closePath();paint(f,'#347f6d',1.5);
    g.beginPath();g.moveTo(-6,1);g.bezierCurveTo(13,-46,-29,-57,q-3,-108);paint(null,'#d5f5916c',2.6);
    end()
  }end()
}
const tubeHit=Array(5).fill(-20),flowerHit=[-20,-20];
let crab=null;
function flower({x,y,k},idx){
  let z=T-flowerHit[idx],sy=z<1?1-.6*sin(7*z)*Math.exp(-2.65*z):1;
  at(x,y,0,k*(1+(1-sy)*.36),k*sy);
  ell(0,0,46,9,'#a96a4a44');
  path('M-38 -4 Q-37 -26 -23 -51 Q-1 -69 23 -48 Q33 -37 35 -6 Q32 7 -5 3 Q-32 3 -38 -4Z',
    lin(-36,-35,36,-13,'#ae5775','#e87889','#ffa681','#de666c'),'#a95573',2);
  for(let i=0;i<5;i++)circ(20+sin(i*8)*6,-8-i*7,2.6,'#ffdaa39e');
  for(let j=0;j<2;j++)for(let i=-6;i<=6;i++){
    let a=i*(.226+j*.039),s=.95+.11*sin(i*3.4+T*1.5+j)-j*.24;
    at(i*1.8,-45+j*3,a,s);
    let d='M0 2 C6 -12 -10 -22 0 -36';
    path(d,null,'#b85d7b',9);path(d,null,lin(0,-32,0,1,j?'#ffccbe':'#ffe3ba','#F09DA3','#d05f8d'),7);
    glint(-1,-36,2,1.1,-.45,.58);end()
  }ell(0,-44,13,6,'#fa9f9d');end()
}
function tube({x,y,h,a},i){
  let age=T-tubeHit[i],press=age<.65?sin(age*13)*Math.exp(-4.9*age):0;
  at(x,y,a,1+.16*press,h/100*(1-.31*press));
  const colors=i%2?['#e37b6c','#ffbc88','#F2A373','#cb6170']:['#ce6683','#ffa782','#eb867d','#b65780'];
  path('M-19 -96 Q-21 -66 -21 -4 C-17 10 15 10 20 -2 Q18 -39 20 -96Z',
    lin(-20,-50,21,-50,...colors),'#ab5974',2);
  path('M-19 -88 Q-21 -32 -19 -2 Q-2 13 18 -1 L20 -82Z',lin(0,-85,0,4,'#be418000','#8d488eba'));
  ell(.2,-95,20,11,'#ffbd90','#ac5370',2.2);
  ell(.5,-95,14,7,lin(0,-102,0,-89,'#713f62','#ac596c'));
  glint(-11,-88,5,1.45,.27,.61);
  for(let j=0;j<5;j++)ell(-12+sin(5*j)*2,-77+6*j,2.8-j*.24,2.2-j*.22,'#ffe9b194');
  end()
}
function seaDecor(){
  const {x0,right,bottom}=L;
  for(let [i,a] of L.weeds.entries())seaweed(a.x,a.y,a.k,i*2.13);
  L.flowers.forEach(flower);for(let i of [1,3,0,4,2])tube(L.tubes[i],i);
  stone(x0+24,bottom+22,1.14);stone(x0+157,bottom+51,.92);
  stone(right-12,bottom+9,.86,-1);stone(right-151,bottom+43,.68,-1);
  stone(right-217,bottom+14,.236);stone(right-244,bottom+6,.183,-1)
}
function sunbeams(){
  const {x0,y0,sw,sh}=L;
  for(let i=0;i<6;i++){
    let pivot=x0+sw*[.296,.386,.439,.553,.597,.666][i],slope=[-.72,-.51,-.24,.21,.42,.69][i]+.058*sin(T*.32+i*1.59);
    let w=[112,67,37,88,61,103][i],h=sh*(.71+.16*sin(i+1));
    at(pivot,y0);g.transform(1,0,slope,1,0,0);
    g.beginPath();g.moveTo(-w/2,-4);g.lineTo(w/2,-4);g.lineTo(w*1.43,h);g.lineTo(-w*1.5,h);g.closePath();
    paint(lin(0,0,0,h,'rgba(255,255,255,'+(.106+.042*cos(i+T*.3))+')','rgba(255,255,255,0.05)','#ffffff00'));end()
  }
}
function drawCrab(){
  if(!crab)return;
  const t=T-crab.time,u=t/5;if(u>=1){crab=null;return}
  let x=crab.x+crab.dir*u*500,y=L.bottom-43+sin(u*8)*10-2*abs(sin(t*18));
  at(x,y,0,min(1,12*u,10*(1-u))*.87);
  ell(0,17,33,5,'#ac66435c');
  for(let side of [-1,1]){
    at(0,0,0,side,1);
    for(let i=0;i<3;i++){at(14+i*4,1,cos(t*18+PI*i)*.23);path('M0 1 Q14 0 11 13',null,'#ae392c',5);path('M0 1 Q14 0 11 13',null,'#ff9060',3);end()}
    at(22,1,.33*sin(t*8+side));
    path('M0 0 Q18 2 18 -17',null,'#cf422e',5);
    path('M18 -10 Q3 -14 13 -31 L21 -22 L29 -29 Q35 -13 18 -10Z',lin(19,-31,19,-10,'#ffbe70','#ff6946','#cf3d35'),'#ad4035',1.8);end();end()
  }
  ell(0,0,25,16,lin(0,-16,0,16,'#ffbb6a','#ff6644','#d74434'),'#b6402b',1.8);
  fishEye(-10,-12,5,'#af462e');fishEye(10,-12,5,'#af462e');
  path('M-6 1 Q0 9 6 1',null,'#98362c',2.2);end()
}

// A damped row of springs with velocity impulses. Fixed substeps avoid refresh-rate dependence.
class Wave {
  constructor(){this.y=new Float32Array(51);this.v=new Float32Array(51);this.acc=0}
  kick(x,amount){
    const j=clamp(Math.round((x+177)/354*50),1,49);
    for(let i=max(1,j-4);i<=min(49,j+4);i++)this.v[i]=clamp(this.v[i]+amount*Math.exp(-.19*(i-j)**2),-480,480)
  }
  step(dt){
    this.acc+=dt;
    let h=1/120,y=this.y,v=this.v;
    while(this.acc>=h){
      this.acc-=h;
      for(let i=1;i<50;i++)v[i]+=h*((y[i-1]+y[i+1]-2*y[i])*2220-61*y[i]-4.4*v[i]);
      for(let i=1;i<50;i++)y[i]=clamp(y[i]+h*v[i],-29,29)
    }
  }
  line(back=false){
    let p=new Path2D();
    for(let i=0;i<=50;i++){
      let a=i/25-1,s=sqrt(max(0,1-a*a));
      let y=-119+(back?-18:18)*s+this.y[i]*(back?.38:1)+s*(2.6*sin(i*.24+T*2)+1.6*sin(i*.4-T*2.25));
      p.lineTo(178*a,y)
    }return p
  }
}
let water=new Wave();
const tank='M-145 -165 C-146 -142 -196 -107 -196 -8 C-196 63 -163 130 -105 170 C-61 201 62 201 105 170 C163 130 196 63 196 -8 C196 -107 146 -142 145 -165 C75 -143 -75 -143 -145 -165Z';
const tankPath=new Path2D(tank);
function tankBack(){
  shadow('#06476938',12,7);paint('#c3ffff28','#a0e9f9c4',6,tankPath);clean();
  g.save();g.clip(tankPath);
  paint(lin(0,-170,0,191,'#b8f8ff75','#9ceaff47','#12689582','#396d9573'),null,1,tankPath);
  const w=water.line(true);w.lineTo(196,215);w.lineTo(-196,215);w.closePath();
  paint(lin(0,-132,0,185,'#63e3eada','#4fc5dfbb','#318ebfaf','#2572a699'),null,1,w);
  paint(lin(-193,0,193,0,'#c2faff7d','#ceffff15','#6ac3dc02','#2f7ca542','#5fa4c27a'),null,1,tankPath);
  path('M-179 134 Q-136 104 -74 119 C-8 132 72 94 173 126 L155 201 L-147 201Z',lin(0,113,0,189,'#f8dda0','#ffe6aa','#b18a70'));
  path('M-159 129 Q-114 125 -49 148 Q-10 161 54 142 Q118 118 170 131 L154 199 L-150 199Z',lin(0,123,0,193,'#f2ce95','#ecc597','#c99067'));
  for(let i=0;i<17;i++){
    let x=129*sin(3.87*i),y=133+30*sin(i*1.9)**2;
    ell(x,y,1.8+i%5,1+i%2,i%4?'#b68d6b75':'#ffefb596',null,1,.18*sin(i))
  }
  seaweed(-149,130,.605,.22);seaweed(151,126,.653,3);seaweed(69,142,.23,2);
  for(let i=0;i<9;i++){
    let sy=119-mod(T*(10+i%4)+i*34,225),sx=sin(i*3.54+.76)*163+4*sin(T*.8+i);
    stamp(speck,sx,sy,9+(i*3%12))
  }
  g.restore()
}
function tankFront(){
  g.save();g.clip(tankPath);
  // Retain the whole physical wave along the front edge, attenuate it at the rear of the ellipse.
  let front=water.line(false),back=water.line(true);
  let cover=water.line(true);cover.lineTo(181,-72);cover.lineTo(-181,-72);cover.closePath();
  g.save();g.clip(cover);
  let surface=water.line(false);surface.lineTo(181,-180);surface.lineTo(-181,-180);surface.closePath();
  paint(lin(0,-143,0,-94,'#d2ffff9a','#a1f6fbad','#cbffff85'),null,1,surface);
  g.restore();
  paint(null,'#d7ffffb5',3.5,front);paint(null,'#d5ffff57',1.7,back);
  for(let r of rings)if(r.water){
    let n=clamp((T-r.t)/r.life);at(r.x,r.y);fade((1-n)*.97);
    ell(0,0,9+n*61,2+n*9,null,W,2.5*(1-n)+.3);
    ell(0,0,5+n*40,1+n*5,null,'#fcffffad',1.65);end()
  }
  paint(lin(0,-159,0,198,'#f1ffff10','#b2eff300','#cff7ff1c'),null,1,tankPath);
  path('M-145 -131 Q-175 -99 -178 -45 Q-178 -18 -165 -24 C-157 -29 -161 -71 -118 -129 Q-131 -140 -145 -131Z',
    lin(-163,-127,-166,-20,'#faffffc4','#e5ffff69','#edffff20'));
  path('M155 -105 C187 -65 192 -8 170 40 C162 44 162 36 166 22 Q182 -41 149 -90 Q142 -110 155 -105Z',lin(160,-107,185,50,'#ffffff5e','#e0ffff21','#95d7f64c'));
  path('M-178 18 Q-168 83 -115 136 Q-159 77 -164 24Z','#daffff3d');
  path('M-99 170 Q-30 188 82 171 Q-9 205 -99 170Z','#fff6ec38');
  paint(null,lin(0,-166,0,192,'#caffffbd','#d5ffff89','#c5ffff7b'),13,tankPath);g.restore();
  paint(null,'#baf3ffbd',3.2,tankPath);
  // Rolled lip with an open transparent center.
  ell(0,-164,151,28,'#a2deed47','#b2edfae5',10);
  ell(0,-169,151,28,'#bcfaff17','#d1fbffed',5.2);
  ell(0,-169,141,21,null,'#ffffff91',2.2);
  path('M-151 -168 C-147 -128 148 -128 151 -168',null,'#fbffffbd',4.5);
  path('M-126 -183 Q-89 -194 -42 -193 M91 -149 Q113 -151 128 -157',null,'#ffffffeb',3.4)
}
function dome(){
  let sw=1+.009*sin(3*T);at(0,-7,T*.45,sw);
  const grad=stops(g.createConicGradient(0,0,0),[...rainbow,rainbow[0]]);
  circ(0,0,218,rad(0,0,218,'#f6ffff00',[.84,'#f9fbff00'],'#fffcff90'),grad,8);
  circ(0,0,224,null,'#fffffcaa',2);
  arc(0,0,207,3.35,4.22,'#fffffff0',4);
  for(let i=0;i<9;i++){let a=i*TAU/9;star(217*cos(a),217*sin(a),6+5*cos(3*T+i),W,4,.26)}
  end()
}
function bowlOffset(){
  return G.phase==='WIN_PARTY'?-44*abs(sin(PI*G.t*1.34))*max(0,1-G.t/3):0
}
function swim(i){
  const p=slot(i),f=G.caught[i],a=T*1.8+i*1.27,b=clamp((T-G.knock)/.53);
  return pt(p.x+4*sin(a*.57),p.y+3.7*sin(a)-sin(b*PI)*8-5*sin(clamp((T-f.born)/.42)*PI))
}
function drawBowl(){
  const {x,y}=L.bpt;at(x,y+bowlOffset());tankBack();
  g.save();g.clip(tankPath);
  for(let i=0;i<6;i++){
    let p=slot(i),f=G.caught[i];
    if(!f){
      at(p.x,p.y);circ(0,0,42,'#e8ffff13');g.setLineDash([10,9]);circ(0,0,42,null,'#e6ffffbc',3.4);g.setLineDash([]);
      mark(i+1,0,0,.67);end()
    }else{
      p=swim(i);
      let z=clamp((T-f.flip)/.72),pop=clamp((T-f.born)/.39),win=G.phase==='WIN_PARTY'?smooth((G.t%3.32-i*.101)/.96):0;
      stamp(speck,p.x,p.y,98);
      fish(f.id,p.x,p.y,78+7*sin(pop*PI),i%2?-1:1,TAU*(smooth(z)+win)+.075*sin(2*T+i),T+i*.4)
    }
  }
  if(G.phase==='FISH_FLYING'&&G.entered){
    let p=slot(G.caught.length),s=smooth((G.t-FLY)/SETTLE);
    const from=G.origin.x>L.bpt.x-59?-1:1,to=G.caught.length%2?-1:1;
    const face=lerp(from,to,smooth((s-.24)/.59));
    fish(G.prize,lerp(-59,p.x,s),lerp(-118,p.y,s),lerp(96,78,s),face,face*(1-s)*.85)
  }
  g.restore();tankFront();
  if(G.shield)dome();
  end()
}
function bubbles(){
  const r=L.gridR,can=G.phase==='POPPING_TURN';
  for(let i=0;i<deck.length;i++){
    const c=deck[i];if(c.open)continue;
    let p=gridPos(i),a=T*1.78+i*1.83,f=smooth((T-c.born)/.53),
        sh=1+.019*sin(a),wiggle=clamp((c.wiggle-T)/.8);
    at(p.x+9*wiggle*sin(37*T),p.y,.135*wiggle*sin(33*T),sh,2-sh);
    fade(.42+.58*f);
    let v=r*(1+sin((1-f)*PI)*.064);
    if(can){
      at(0,0);fade(.71+.23*sin(T*4+i*.29));
      circ(0,0,v+9,rad(0,0,v+9,'#fff9bd00',[.74,'#ffffcc10'],[.87,'#faffdc9c'],'#fff7a400'));
      arc(0,0,v+.7,T*1.93+i,T*1.93+i+.93,'#fffdc7',3.2);end()
    }
    stamp(questionOrb,0,0,v*2.2);
    if(can) {let t=T*2.04+i;star(v*cos(t),v*sin(t),4.2+3*sin(T*4+i),W,4,.25)}
    end()
  }
}

// Small Web Audio instrument. Nothing attempts to play before a gesture.
class SoundEngine {
  constructor(){this.muted=false;this.ctx=null}
  unlock(){
    try{
      if(!this.ctx){
        const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
        let a=this.ctx=new C();
        this.output=a.createGain();this.output.gain.value=.42;this.output.connect(a.destination);
        this.white=a.createBuffer(1,Math.floor(a.sampleRate*.38),a.sampleRate);
        const data=this.white.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=rnd(-1,1);
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
    }catch(e){this.ctx=null}
  }
  toggle(){
    this.muted=!this.muted;
    if(this.ctx)this.output.gain.setTargetAtTime(this.muted?0:.42,this.ctx.currentTime,.008);
    if(!this.muted)this.bell(880,.13,.26)
  }
  note(f,final,dur,gain=.18,delay=0,type='sine',wobble=false){
    if(!this.ctx||this.muted)return;
    const a=this.ctx,t=a.currentTime+delay,env=a.createGain(),o=a.createOscillator();
    o.type=type;o.frequency.setValueAtTime(f,t);
    if(wobble)for(let i=1;i<11;i++)o.frequency.exponentialRampToValueAtTime(lerp(f,final,i/11)*(1+.15*sin(i*2.5)),t+dur*i/11);
    o.frequency.exponentialRampToValueAtTime(final,t+dur);
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(gain,t+.008);env.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(env);env.connect(this.output);o.start(t);o.stop(t+dur+.015);
    o.onended=()=>{o.disconnect();env.disconnect()}
  }
  hiss(duration=.1,level=.13,hz=2200){
    if(!this.ctx||this.muted)return;
    const a=this.ctx,t=a.currentTime,e=a.createGain(),filter=a.createBiquadFilter(),n=a.createBufferSource();
    n.buffer=this.white;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1;
    e.gain.setValueAtTime(level,t);e.gain.exponentialRampToValueAtTime(.0001,t+duration);
    n.connect(filter);filter.connect(e);e.connect(this.output);n.start(t);n.stop(t+duration+.01);
    n.onended=()=>{n.disconnect();filter.disconnect();e.disconnect()}
  }
  bell(f,v=.19,len=.59,d=0){this.note(f*1.012,f,len,v,d);this.note(f*2.006,f*2,len*.44,v*.27,d);this.note(f*3.03,f*3,len*.32,v*.09,d)}
  tick(){this.note(1080,587,.066,.112,0,'triangle')}
  pop(){this.note(320,960,.145,.37);this.hiss(.081,.27,2900)}
  drop(){this.note(770,1450,.094,.13)}
  knock(){this.bell(1160,.12,.26);this.bell(1660,.06,.23)}
  splash(){this.hiss(.27,.34,1260);this.note(470,192,.19,.24);this.note(310,760,.18,.21,.079)}
  caught(n){[523.25,659.25,783.99].forEach((f,i)=>this.bell(f*2**(n/12),.116,.62,i*.074))}
  shimmer(){[523,784,987,1047,1319,1568,2093].forEach((f,i)=>this.bell(f,.121,.82,i*.061))}
  tease(){this.note(345,635,.51,.26,0,'sine',true);this.note(680,530,.31,.14,.35,'sine',true)}
  scare(){this.note(690,188,.86,.23,0,'sine',true);this.note(237,337,.29,.17,.52,'triangle')}
  laugh(k){this.note(492+k*91,920+k*136,.176,.21);this.note(598+k*76,1174+k*102,.15,.145,.091)}
  tube(i){this.bell([523.25,587.33,659.25,783.99,880][i],.33,.77)}
  win(){[523,659,784,1047,784,880,988,1047,1319,1568].forEach((f,i)=>this.bell(f,.17,.68,.132*i));[523,659,784,1047].forEach(f=>this.bell(f,.11,1.31,1.49))}
}
const sound=new SoundEngine();

// Particle emitters share a time base with the state machine.
let motes=[],bits=[],rings=[];
function drift(initial=false){
  const r=rnd(6,22);return {x:rnd(L.x0,L.right),y:initial?rnd(L.y0-30,L.bottom):L.bottom+r+12,
    r,s:rnd(9,25),phase:rnd(0,TAU),alpha:rnd(.36,.93),alive:true}
}
function resetMotes(){
  motes=Array.from({length:Math.round(L.sw*L.sh/54000)},()=>drift(true))
}
function floaters(dt){
  for(let m of motes){
    m.x+=dt*6*sin(.8*T+m.phase);m.y-=dt*m.s;
    if(m.y<L.y0-45||!m.alive){
      if(m.bonus)m.alive=false;else Object.assign(m,drift())
    }
  }
  motes=motes.filter(m=>m.alive)
}
function drawMotes(front=false){
  for(const m of motes){
    if(!!m.bonus!==front||!m.alive)continue;
    at(m.x,m.y);fade(m.alpha);stamp(m.bonus?orb:speck,0,0,m.r*2.2);end()
  }
}
function ripple(x,y,maxR,col='#e4ffff',life=.55,isWater=false){
  rings.push({x,y,maxR,col,t:T,life,water:isWater})
}
function spray(x,y,count=16,style='drop',speed=170){
  for(let i=0;i<count;i++){
    let a=rnd(0,TAU),v=rnd(.5,1.32)*speed,big=['heart','star','party'].includes(style),s=style;
    if(style==='party')s=pick(['foil','star','star','mini']);
    if(style==='heart'&&i%3===2)s='star';
    if(style==='drop'&&i%4===0)s='mini';
    const vx=v*cos(a),vy=v*sin(a);
    bits.push({x,y,vx,vy:vy-(style==='heart'?128:style==='party'?205:54),r:big?rnd(5,14):rnd(2,6),
      grav:style==='heart'?-30:s==='mini'?-47:big?320:357,a,spin:rnd(-6,6),age:0,
      life:style==='party'?rnd(1.45,3.2):s==='mini'?rnd(.62,1.31):big?rnd(.64,1.29):rnd(.34,.69),
      kind:s,c:s==='heart'?pick(['#ff6495','#ff9aad']):pick(rainbow)})
  }
  if(bits.length>320)bits.splice(0,bits.length-320)
}
function updateFX(dt){
  for(let b of bits){b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=dt*b.grav;b.a+=b.spin*dt}
  bits=bits.filter(b=>b.age<b.life);rings=rings.filter(r=>T-r.t<r.life);
}
function drawFX(){
  for(let r of rings)if(!r.water){
    let n=clamp((T-r.t)/r.life),u=ease(n)*r.maxR;at(r.x,r.y);fade(1-n);
    circ(0,0,u,null,r.col,4.8-2*n);circ(0,0,u*.8,null,'#fffefd9c',2.3);end()
  }
  for(let b of bits){
    const k=b.age/b.life,r=b.r*min(1,(1-k)*3);
    at(b.x,b.y,b.kind==='heart'?b.a*.16:b.a);fade(min(1,(1-k)*3));
    switch(b.kind){
      case 'drop':
        ell(0,0,r*.74,r*1.33,'#affafb93','#ffffffcc',1.1);glint(-r*.27,-r*.48,r*.26,r*.49,.17,.88);break;
      case 'mini':stamp(speck,0,0,r*3.7);break;
      case 'heart':stamp(orb,0,0,r*3);heart(0,0,r*.83,b.c);break;
      case 'foil':rect(-r*.43,-r,r*.85,r*2,2,b.c);break;
      default:star(0,0,r,b.c);glint(-r*.2,-r*.26,r*.22,r*.08);break
    }end()
  }
}
function splash(x=-59,impact=265){
  water.kick(x,impact);ripple(x,-114,62,W,.82,true);
  spray(L.bpt.x+x,L.bpt.y-120,20,'drop',186);sound.splash()
}

// Rules. The current phase owns every timed transition. No timeout can leak into a new game.
let G,deck,hold=null,drag=null,lastDragSound=-1;
const FLY=1.21,SETTLE=.43,TEASE=1.2;
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function bag(){
  const n=bubbleCount(),cfg=DIFFS[diff],items=[];
  const fishN=max(cfg.gentle?3:4,n-cfg.sharks-cfg.shells);
  for(let i=0;i<fishN;i++)items.push(cfg.gentle?0:Math.floor(rnd(7)));
  for(let i=0;i<cfg.sharks;i++)items.push(SHARK);
  for(let i=0;i<cfg.shells;i++)items.push(SHELL);
  while(items.length<n)items.push(cfg.gentle?0:Math.floor(rnd(7)));
  return shuffle(items.slice(0,n))
}
function card(id,born){return {id,born,open:false,wiggle:-1}}
function deal(instant=false){
  deck=bag().map((id,i)=>card(id,instant?T-2:T+.054*(i%4)+.028*Math.floor(i/4)))
}
function replenish(){
  const closed=deck.filter(c=>!c.open),fishLeft=closed.filter(c=>c.id>=0).length;
  if(closed.length>=G.quota&&fishLeft>0)return;
  const holes=shuffle(deck.map((c,i)=>c.open?i:-1).filter(i=>i>=0));
  let fresh=bag().slice(0,holes.length);
  if(holes.length&&!fresh.some(id=>id>=0))fresh[0]=DIFFS[diff].gentle?0:Math.floor(rnd(7));
  holes.forEach((i,j)=>deck[i]=card(fresh[j],T+.03*j))
}
function phase(name){G.phase=name;G.t=0}
function reset(){
  const gentle=DIFFS[diff].gentle;
  G={phase:'IDLE_SPIN',t:0,angle:0,peg:0,pegV:0,hub:0,lastHub:-9,first:true,gentle,
    shield:false,quota:0,initial:0,oldQuota:0,sector:-1,lastPip:-10,caught:[],knock:-2,
    gold:false,nudge:-3,cool:0,idx:0,prize:0,entered:false,reason:'',lost:[],nextStar:0};
  hold=drag=crab=null;bits=[];rings=[];motes=motes.filter(m=>!m.bonus);water=new Wave();
  tubeHit.fill(-5);flowerHit.fill(-5);deal(true)
}
function odds(fishCount,gold){
  const p=Math.random()*(fishCount&&!gold?100:85);
  return p<30?0:p<60?1:p<85?2:3
}
function spin(gold=false){
  if(G.phase!=='IDLE_SPIN')return;
  G.hub=0;G.gold=gold&&G.cool===0;
  if(G.gold){G.cool=2;sound.shimmer()}else if(G.cool>0)G.cool--;
  G.sector=odds(G.caught.length,G.gold);
  let target=PI/4-G.sector*(PI/2)+rnd(-.31,.31);
  G.start=mod(G.angle);G.travel=3*TAU+mod(target-G.start);G.angle=G.start;
  G.duration=G.gold?2.76:2.39;G.tickIdx=Math.floor(G.angle/(PI/2));
  G.pegV=1.55;phase('SPINNING');sound.tick()
}
function consume(all=false){
  G.lastPip=T;G.oldQuota=G.quota;G.quota=all?0:max(0,G.quota-1)
}
function giveQuota(){
  G.initial=G.quota=G.sector+1;G.given=T;G.lastPip=-10;
  phase('SHOW_QUOTA');replenish();
  for(let i=0;i<G.quota;i++)sound.bell([659,784,988][i],.14,.4,.084*i)
}
function ready(){
  replenish();G.hub=0;G.reason='';G.lost=[];
  phase(G.quota>0?'POPPING_TURN':'IDLE_SPIN')
}
function popBubble(i){
  if(G.phase!=='POPPING_TURN'||!G.quota||deck[i].open||T-deck[i].born<.55)return;
  let c=deck[i];
  if(G.first&&c.id<0){
    const f=pick(deck.filter(f=>f.id>=0&&!f.open));[c.id,f.id]=[f.id,c.id]
  }
  G.first=false;G.idx=i;G.prize=c.id;G.entered=false;c.open=true;
  const p=gridPos(i);G.origin=p;
  sound.pop();spray(p.x,p.y,23,'drop',211);ripple(p.x,p.y,L.gridR*1.5);
  if(c.id===SHELL){phase('SHIELD_FLY');sound.shimmer()}
  else if(c.id===SHARK){consume(true);G.tickle=0;G.lastTickle=-3;phase('SHARK_TEASE');sound.tease()}
  else{consume();phase('FISH_FLYING')}
}
function tickle(){
  if(G.phase!=='SHARK_TEASE'||G.t>=TEASE)return;
  G.tickle++;G.lastTickle=T;sound.laugh(G.tickle);
  spray(G.origin.x,G.origin.y-20,5,'heart',76);
  if(G.tickle>=3)scare('tickled')
}
function scare(why){
  const wheel=why==='wheel',tickled=why==='tickled';
  G.reason=why;G.blocked=!tickled&&G.shield;G.classic=!G.gentle&&!wheel&&!tickled&&!G.blocked;
  G.lost=[];phase('SHARK_SCARE');
  if(wheel){
    let hint=pick(deck.filter(c=>c.id===SHARK&&!c.open));
    if(hint)hint.wiggle=T+.8;
    G.origin=pt(L.wpt.x,L.wpt.y+36)
  }
  if(tickled){
    spray(G.origin.x,G.origin.y,18,'heart',130);sound.laugh(4);return
  }
  if(G.blocked){
    G.shield=false;sound.shimmer();const b=L.bpt;
    for(let i=0;i<10;i++)spray(b.x+197*cos(i*TAU/10),b.y+197*sin(i*TAU/10),6,'star',150);
    ripple(b.x,b.y,245,'#fff593',.84);return
  }
  const amount=G.classic?G.caught.length:min(1,G.caught.length);
  const start=G.caught.length-amount;
  G.lost=G.caught.splice(start,amount).map((f,i)=>({id:f.id,i:start+i}));
  sound.scare();if(amount)splash(0,-213)
}
function party(){
  consume(true);phase('WIN_PARTY');G.nextStar=.51;
  for(let i=0;i<5;i++)spray(L.x0+(.09+.206*i)*L.sw,L.y0+L.sh*(i%2?.36:.53),31,'party',277);
  sound.win()
}
function advance(dt,clock){
  T+=dt;G.t+=dt;
  if(hold){
    hold.f=clamp((clock-hold.start)/800);
    if(hold.f>=1){reset();sound.bell(659,.18);sound.bell(523,.14,.5,.12)}
  }
  // Substeps make pointer rebound independent of frame cadence.
  for(let d=dt;d>0;d-=1/120){
    const h=min(d,1/120);G.pegV+=(-235*G.peg-17*G.pegV)*h;G.peg+=G.pegV*h
  }
  switch(G.phase){
    case 'IDLE_SPIN':
      if(G.hub&&T-G.lastHub>.46)spin(false);
      break;
    case 'SPINNING':{
      const n=clamp(G.t/G.duration);
      G.angle=G.start+G.travel*ease(n);
      const b=Math.floor(G.angle/(PI/2));
      if(b!==G.tickIdx){
        G.tickIdx=b;G.pegV=-5.38;G.peg=clamp(G.peg,-.32,.26);sound.tick()
      }
      if(n>=1){
        G.angle=mod(G.angle);G.gold=false;
        if(G.sector===3)scare('wheel');else giveQuota()
      }
      break
    }
    case 'SHOW_QUOTA':if(G.t>.48)phase('POPPING_TURN');break;
    case 'FISH_FLYING':
      if(!G.entered&&G.t>=FLY){G.entered=true;splash()}
      if(G.t>=FLY+SETTLE){
        G.caught.push({id:G.prize,born:T,flip:-8});sound.caught(G.caught.length-1);
        if(G.caught.length>6)G.caught.shift();
        ready()
      }
      break;
    case 'SHIELD_FLY':
      if(G.t>=1.13){G.shield=true;sound.shimmer();spray(L.bpt.x,L.bpt.y-120,22,'star',209);ready()}
      break;
    case 'SHARK_TEASE':if(G.t>=TEASE)scare('bubble');break;
    case 'SHARK_SCARE':{
      const duration=G.classic?1.5:G.reason==='wheel'?1.12:1.26;
      if(G.t>=duration){if(G.classic)deal();ready()}
      break
    }
    case 'WIN_PARTY':
      if(G.t>=G.nextStar&&G.t<6){
        G.nextStar+=.53;spray(rnd(L.x0+110,L.right-110),rnd(L.y0+116,L.y0+L.sh*.53),19,'party',188)
      }break
  }
  water.step(dt);floaters(dt);updateFX(dt)
}

// Outcome animations. The moving fish and its dashed guide use the same quadratic curve.
function burstRim(x,y,r,amount=1){
  at(x,y,0,r/60);fade(amount);
  circ(0,0,58,'#8feef120','#edffffb7',4);circ(0,0,55,null,'#9ff3efed',1.9);
  for(let i=0;i<9;i++){
    at(0,0,i*TAU/9+.15*sin(i*10),1,.99+.05*cos(i*4));
    path('M-20 -54 Q-6 -57 -4 -66 Q-3 -74 2 -73 C10 -70 -3 -61 17 -57 Q7 -57 3 -59 Q-2 -61 -6 -58Z',
      lin(0,-72,0,-54,'#ffffff','#afedf6ea','#dcffff86'),'#ddffffbc',1.4);
    if(i%2){ell(-5,-77,2.6,5,'#d9ffffb0',W,1,-.5)}
    end()
  }end()
}
function curve(p,c,q,t){
  const u=1-t;
  return pt(u*u*p.x+2*t*u*c.x+t*t*q.x,u*u*p.y+2*t*u*c.y+t*t*q.y)
}
function flight(){
  let shell=G.phase==='SHIELD_FLY';
  if(G.entered&&!shell)return;
  const t=G.t,p=G.origin,b=L.bpt,q=pt(b.x-59,b.y-118);
  const k=clamp((t-.21)/((shell?1.13:FLY)-.21)),u=smooth(k);
  const ctrl=pt(L.portrait?lerp(p.x,q.x,.59)+(q.x<p.x?-58:58):lerp(p.x,q.x,.53),
    L.portrait?q.y-147:2*(L.y0+145)-(p.y+q.y)*.5);
  let pos=curve(p,ctrl,q,u);
  at(0,0);fade(smooth(t/.22)*(1-smooth((k-.72)/.28)));
  shadow('#ffbb29c9',9,0);
  g.beginPath();g.moveTo(p.x,p.y);g.quadraticCurveTo(ctrl.x,ctrl.y,q.x,q.y);
  g.setLineDash([13,14]);g.lineDashOffset=-T*43;paint(null,'#fff3a5',5);clean();g.setLineDash([]);end();
  if(t<.63)burstRim(p.x,p.y,L.gridR,1-smooth((t-.19)/.44));
  for(let i=1;i<8&&k>.08;i++){
    const pathPos=curve(p,ctrl,q,clamp(u-i*.019));
    if(u>i*.019)star(pathPos.x,pathPos.y+sin(i*6+T*19)*5,7-i*.62,shell?rainbow[i-1]:'#fffaac',4,.26)
  }
  if(shell)stamp(pearl,pos.x,pos.y,150*(1+.07*sin(T*7)));
  else{
    let slope=Math.atan2(lerp(ctrl.y-p.y,q.y-ctrl.y,u),max(5,abs(lerp(ctrl.x-p.x,q.x-ctrl.x,u))));
    let dir=p.x>q.x?-1:1;
    fish(G.prize,pos.x,pos.y,101+11*sin(k*PI),dir,dir*slope*.57*smooth(k/.18),T*1.8)
  }
}
function teaseArt(){
  const p=G.origin,t=G.t,x=p.x+sin(16*t)*4;
  for(let i=0;i<3;i++){
    let k=mod(t*1.23+i/3,1);
    at(x,p.y);fade((1-k)*.9);circ(0,0,L.gridR+35*k,null,'#ff776e',5-k*2);end()
  }
  burstRim(x,p.y,L.gridR);
  const hit=1+.16*sin(PI*clamp((T-G.lastTickle)/.21));
  fish(SHARK,x,p.y,118*hit,-1,.17*sin(23*t),T*2.2);
  for(let i=0;i<G.tickle;i++)heart(x-15+i*30,p.y-58,12,'#ff86aa')
}
function scareArt(){
  const t=G.t,b=L.bpt,p=G.origin,wh=G.reason==='wheel',ok=G.reason==='tickled';
  let u=smooth((t-.18)/(wh?.93:1.04)),x=p.x,y=p.y,dir=-1,a=0;
  if(wh&&!G.blocked){
    x=lerp(L.x0-90,L.right+96,smooth(t/1.12));y=L.bottom-179+sin(10*t)*29;dir=1;a=.18*sin(t*14)
  }else if(G.blocked){
    x=lerp(p.x,p.x-272,u);y=p.y-141*sin(u*PI)+550*u*u;a=TAU*2.3*smooth(t/1.26);
    for(let i=0;i<5;i++)star(x+49*cos(i*1.257+T*7),y-46+12*sin(i*1.257+T*7),10,'#ffe587')
  }else{
    x=lerp(p.x,L.x0-100,u);y=p.y+(ok?-82:143)*sin(u*PI)+11*sin(t*18);
    a=sin(t*(ok?49:18))*(ok?.32:.15)*(1-u)
  }
  fish(SHARK,x,y,129,dir,a,T*2.4);
  if(wh&&!G.lost.length&&!G.blocked){
    at(x-18,y+5,-.63+.85*sin(t*26));
    path('M0 0 Q-13 -7 -15 -28 Q2 -23 4 -5','#87b7ce','#376187',1.8);end()
  }
  if(ok&&t<.42)for(let i=0;i<3;i++)heart(x+i*30-30,y-49+6*sin(t*11+i),10,'#ff9bb2');
  for(let [j,f] of G.lost.entries()){
    const z=clamp((t-j*.05)/(wh?.99:1.15)),a=slot(f.i),start=pt(b.x+a.x,b.y+a.y);
    let dest=pt(b.x-270-170*j,L.bottom+85),c=pt(b.x-100-j*64,L.y0-95-j*25);
    let q=curve(start,c,dest,z);
    at(q.x,q.y);fade(1-smooth((z-.79)/.2));
    fish(f.id,0,0,81,-1,.82-1.8*z,T*2);end()
  }
}
function whale(){
  const t=G.t,travel=mod(t/8,1),x=lerp(L.x0-160,L.right+160,travel);
  const y=L.y0+(L.portrait?L.sh*.49:149)+sin(t*3)*13;
  at(x,y,.069*sin(T*3),.89);
  at(-75,14,sin(t*6)*.26);
  path('M0 -4 Q-32 5 -43 -31 Q-63 -46 -87 -38 Q-83 -14 -59 -9 Q-84 -1 -76 20 Q-49 18 -40 1 Q-24 36 8 28Z',
    lin(0,-43,0,26,'#acf7ff','#55bcf1','#468ed6'),'#2877a7',2.5);end();
  path('M-85 6 Q-56 -6 -43 -45 C-21 -102 80 -85 91 -20 C111 78 -34 93 -85 31 Q-94 20 -85 6Z',
    rad(21,-57,120,'#95f2ff','#5ebdf4','#427bce'),'#2c76af',2.8);
  path('M-46 51 Q-16 26 30 26 Q77 29 91 6 Q81 60 13 62 Q-11 65 -46 51Z','#d6f8ff');
  path('M29 16 Q52 39 76 9',null,'#235585',3.8);fishEye(18,-7,8,'#215480');
  ell(8,6,10,4,'#ff99ae');glint(-15,-50,18,6,-.49);
  at(-15,16,.37*sin(T*5));path('M9 0 Q-2 30 -42 26 Q-43 6 -17 -6','#4699dc','#2877b1',2);end();
  at(6,-74,.12);path('M-23 5 L-30 -28 L-10 -17 L0 -36 L10 -17 L29 -28 L22 5Z',
    lin(-15,-28,20,6,'#ffbd20','#fff88a','#ffab1b'),'#c47b24',2.3);
  for(let [u,v] of [[-30,-28],[0,-36],[29,-28]])circ(u,v,4.6,'#ffec64','#d07b18',1.5);
  rect(-25,0,49,9,4,'#ffdd42','#d18528',1.7);circ(0,-9,5,'#fc867c',W,1.2);end();end()
}
function replay(){
  let n=clamp((G.t-.53)/.44);if(!n)return;
  const p=L.replay;at(p.x,p.y,0,ease(n)+.12*sin(n*PI)+.023*sin(G.t*4)*n);
  shadow('#10547987',18,10);rect(-108,-57,216,124,62,'#128761','#f6ffff',5);clean();
  rect(-108,-60,216,120,60,lin(0,-60,0,60,'#c9ff8c','#75ea72','#28c570','#13ae67'),'#fffef4',5);
  path('M-91 -16 Q-80 -51 -49 -50 L50 -50 Q80 -50 92 -17 Q11 -37 -91 -16Z','#ffffff63');
  glint(-74,-34,14,4,-.56,.72);
  at(0,0,0,1.72);circularArrow(17,'#218d5c',8.1,-.42);circularArrow(17,W,5.3,-.42);end();end()
}

// Pointer capture makes an entire drag or hold belong to one finger.
function local(e){
  const r=canvas.getBoundingClientRect();
  return pt((e.clientX-r.left)*L.sw/r.width+L.x0,(e.clientY-r.top)*L.sh/r.height+L.y0)
}
function find(x,y){
  const {ctrls,wpt,bpt,gridR}=L;
  for(let i=0;i<3;i++)if(near(x,y,ctrls[i],L.portrait?50:43))return ['hud',i];
  if(G.phase==='WIN_PARTY'&&G.t>.68&&abs(x-L.replay.x)<118&&abs(y-L.replay.y)<71)return ['replay'];
  if(G.phase==='SHARK_TEASE'&&near(x,y,G.origin,gridR+22))return ['tickle'];
  for(let j=motes.length-1;j>=0;j--){const m=motes[j];if(m.alive&&m.bonus&&near(x,y,m,m.r+5))return ['mote',j]}
  if(G.phase==='IDLE_SPIN'&&(near(x,y,wpt,202)||abs(x-wpt.x)<37&&abs(y-wpt.y+195)<40))return ['wheel'];
  if(G.phase==='POPPING_TURN'||G.phase==='IDLE_SPIN'){
    for(let i=0;i<deck.length;i++)if(!deck[i].open&&near(x,y,gridPos(i),gridR+11))return [G.phase==='IDLE_SPIN'?'nudge':'pop',i]
  }
  let u=x-bpt.x,v=y-bpt.y-bowlOffset();
  if((u/181)**2+((v+119)/48)**2<1.22)return ['wave',u];
  if((u/198)**2+(v/205)**2<=1.06||(abs(u)<154&&v<-122&&v>-191)){
    for(let i=0;i<G.caught.length;i++)if(near(u,v,swim(i),47))return ['flip',i];
    return ['glass']
  }
  let best=1e9,which=-1;
  for(let [i,c] of L.tubes.entries()){
    let xx=x-c.x,yy=y-c.y,along=clamp(xx*sin(c.a)-yy*cos(c.a),0,c.h);
    let d=hypot(xx-along*sin(c.a),yy+along*cos(c.a));
    if(d<31&&d<best){best=d;which=i}
  }
  if(which!==-1)return ['tube',which];
  for(let [i,c] of L.flowers.entries())if(hypot(x-c.x,y-c.y+41*c.k)<54*c.k)return ['flower',i];
  for(let [i,c] of L.weeds.entries())if(abs(x-c.x)<63*c.k&&y>c.y-162*c.k&&y<c.y+8)return ['weed',i];
  for(let i=motes.length-1;i>=0;i--){let m=motes[i];if(m.alive&&near(x,y,m,max(16,m.r+6)))return ['mote',i]}
  return []
}
function down(e){
  e.preventDefault();if(e.button!==0)return;
  sound.unlock();
  try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  const {x,y}=local(e),[kind,i]=find(x,y);
  const b=L.bpt;
  switch(kind){
    case 'hud':
      if(i===0)sound.toggle();
      if(i===1){if(window.KPBDiffPicker)KPBDiffPicker.open();sound.bell(740,.14,.28);ripple(x,y,40)}
      if(i===2&&!hold)hold={id:e.pointerId,start:performance.now(),f:0};
      return;
    case 'replay':reset();sound.bell(660,.17);return;
    case 'tickle':tickle();return;
    case 'wheel':
      if(near(x,y,L.wpt,48)&&G.cool===0){
        G.hub=T-G.lastHub<.46?G.hub+1:1;G.lastHub=T;
        sound.bell(370*1.143**G.hub,.14,.18);
        if(G.hub>=5)spin(true)
      }else spin();
      return;
    case 'pop':popBubble(i);return;
    case 'nudge':
      if(T-G.nudge>.53){G.nudge=T;G.pegV=3;sound.bell(494,.11,.24)}
      return;
    case 'flip':{
      const f=G.caught[i];f.flip=T;sound.laugh(1);
      const p=swim(i);spray(b.x+p.x,b.y+p.y-13,2,'heart',66);return
    }
    case 'wave':
      drag={id:e.pointerId,x,y};water.kick(i,163);ripple(i,-118,52,W,.61,true);spray(x,y,6,'drop',103);sound.drop();return;
    case 'glass':
      G.knock=T;ripple(x,y,69);sound.knock();return;
    case 'tube':{
      tubeHit[i]=T;const c=L.tubes[i];sound.tube(i);
      if(motes.length>=46){
        const oldest=motes.findIndex(m=>m.bonus);if(oldest!==-1)motes.splice(oldest,1)
      }
      motes.push({x:c.x+sin(c.a)*c.h,y:c.y-cos(c.a)*c.h,r:32,s:110,phase:i,alpha:1,alive:true,bonus:true});return
    }
    case 'flower':flowerHit[i]=T;sound.drop();spray(x,y,6,'mini',87);return;
    case 'weed':
      sound.hiss(.16,.19,1400);spray(x,y,8,'mini',86);
      if(!crab&&Math.random()<.53)crab={x,time:T,dir:x>L.vw/2?-1:1};return;
    case 'mote':{
      const m=motes[i];m.alive=false;ripple(m.x,m.y,m.r*1.47,ice,.31);spray(m.x,m.y,5,'drop',73);sound.drop();return
    }
    default:return
  }
}
function move(e){
  const {x,y}=local(e);
  if(hold&&hold.id===e.pointerId&&!near(x,y,L.ctrls[2],53))hold=null;
  if(drag&&drag.id===e.pointerId){
    let sx=x-L.bpt.x,sy=y-L.bpt.y+119;
    if(abs(sx)<185&&abs(sy)<67){
      const impulse=clamp((y-drag.y)*11+abs(x-drag.x)*3,-228,228);
      water.kick(sx,impulse);
      if(T-lastDragSound>.084&&abs(impulse)>10){
        sound.hiss(.115,.091,1600);spray(x,L.bpt.y-112,4,'drop',102);lastDragSound=T
      }
    }
    drag.x=x;drag.y=y
  }
  if(e.pointerType==='mouse')canvas.style.cursor=find(x,y)[0]?'pointer':'default'
}
function release(e){
  if(hold&&hold.id===e.pointerId){
    if(performance.now()-hold.start>=800&&e.type==='pointerup'){reset();sound.bell(523,.15)}
    hold=null
  }
  if(drag&&drag.id===e.pointerId)drag=null
}
canvas.addEventListener('pointerdown',down);
canvas.addEventListener('pointermove',move);
for(let s of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(s,release);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{hold=drag=null});
document.addEventListener('visibilitychange',()=>{prev=0;hold=drag=null});
function resize(){
  hold=drag=crab=null;layout();buildOcean();resetMotes();
  if(G?.origin)G.origin=G.reason==='wheel'?pt(L.wpt.x,L.wpt.y+36):L.cells[G.idx];
  bits=[];rings=[]
}
window.addEventListener('resize',resize);
function draw(){
  const {x0,y0,sw,sh,px,bottom}=L;
  g.setTransform(px,0,0,px,-x0*px,-y0*px);g.lineCap=g.lineJoin='round';
  g.imageSmoothingQuality='medium';
  g.drawImage(bg,x0,y0,sw,sh);
  sunbeams();drawMotes();pedestal();g.drawImage(sand,x0,bottom-380,sw,380);
  seaDecor();drawCrab();
  if(G.phase==='WIN_PARTY')whale();
  drawWheel();bubbles();drawBowl();progress();pips();
  switch(G.phase){
    case 'FISH_FLYING':case 'SHIELD_FLY':flight();break;
    case 'SHARK_TEASE':teaseArt();break;
    case 'SHARK_SCARE':scareArt();break
  }
  drawMotes(true);drawFX();
  if(G.phase==='WIN_PARTY')replay();
  for(let i=0;i<3;i++)drawButton(i)
}
function frame(ms){
  const dt=prev?clamp((ms-prev)*.001,0,.16):1/60;prev=ms;
  advance(dt,ms);draw();requestAnimationFrame(frame)
}
function setDiff(key){
  if(!DIFFS[key]||key===diff)return;
  diff=key;store.set('diff',key);
  if(window.KPBDiffPicker)KPBDiffPicker.refresh();
  layout();buildOcean();resetMotes();reset()
}
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>diff,setDiff});
buildFish();buildWheel();buildBubbles();resize();reset();draw();requestAnimationFrame(frame)
})();
