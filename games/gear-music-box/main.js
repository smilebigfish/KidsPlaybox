'use strict';
(() => {
const $ = id => document.getElementById(id);
const svg = $('game'), NS = svg.namespaceURI;
const TAU = Math.PI*2, DEG = 180/Math.PI, m = 13.5, d = 12*m;
const SQRT3 = Math.sqrt(3), CY = 388, brown = '#5A402D', edge = '#805737';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
const wrap = (n,t) => n - t*Math.round(n/t);
const f = v => Math.round(v*1000)/1000;
const polar = (r,a) => f(r*Math.cos(a))+' '+f(r*Math.sin(a));
const tr = (x,y) => 'translate('+f(x)+' '+f(y)+')';
const url = id => 'url(#'+id+')';
const node = (id,html) => $(id).innerHTML = html;
const define = html => $('defs').insertAdjacentHTML('beforeend',html);
const use = (id,attr='') => '<use href="#'+id+'" '+attr+'/>';
const at = (x,y,body,attr='') => '<g transform="'+tr(x,y)+'" '+attr+'>'+body+'</g>';
const rr = (x,y,w,h,r,fill,stroke='none',sw=0,attr='') =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+attr+'/>';
const dot = (x,y,r,fill,stroke='none',sw=0,attr='') =>
  '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+attr+'/>';
const path = (p,fill,stroke='none',sw=0,attr='') =>
  '<path d="'+p+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+attr+'/>';
const line = (p,col,w=2,extra='') => path(p,'none',col,w,extra);
const hit = r => dot(0,0,r,'transparent','none',0,'class="hit"');
const action = (type,label) => 'role="button" tabindex="0" data-action="'+type+'" aria-label="'+label+'"';
const text = (x,y,s,size,attr='') => '<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+attr+'>'+s+'</text>';
function animateClass(el,name){
  if(!el) return;
  el.classList.remove(name);
  void el.getBoundingClientRect();
  el.classList.add(name);
}
let seed = 78623;
function random(){seed = Math.imul(1664525,seed)+1013904223 >>> 0;return seed/4294967296}
function shadow(x,y,w,h,r,dy=8){
  return [[4,16,.035],[3,10,.05],[2,5,.075],[1,1,.1]].map(([dx,sw,o])=>
    rr(x+dx,y+dy+dx,w,h,r,brown,brown,sw,'opacity="'+o+'"')).join('');
}
const bx=225, bw=1600-2*bx, by=155, bh=471, ty=658, th=195;
function makeTimber(){
  let dots='', fibres='';
  for(let i=0;i<510;i++){
    const x=f(random()*250), y=f(random()*250);
    dots+=dot(x,y,f(.19+random()*.8),i%3?'#75461f':'#fff8d8','none',0,'opacity="'+f(.04+random()*.15)+'"');
    if(i%8===0)fibres+=line('M'+x+' '+y+'l'+f(random()*6-3)+' '+f(random()*5-2.5),'#966c42',f(.3+random()*.85),'opacity=".17"');
  }
  define('<pattern id="kraftDots" width="250" height="250" patternUnits="userSpaceOnUse">'+dots+fibres+'</pattern>'+
    '<clipPath id="woodClip">'+rr(bx+5,by+4,bw-10,bh-9,36,'white')+'</clipPath>');
  node('flecks',rr(-850,-1500,3300,3900,0,url('kraftDots'),'none',0,'opacity=".24"'));
  let grain='';
  // Split and rejoin the grain around four little knots in the oak.
  const knots=[[-12,84,185,62],[bw+26,361,225,54],[676,-12,196,42],[181,484,173,62]];
  for(let i=-3;i<=40;i++){
    let y0=i*13+random()*5, weight=.65+random()*2.3;
    let p='',start=-80+random()*90,end=bw+55;
    for(let j=0;j<=40;j++){
      const x=start+(end-start)*j/40;
      let y=y0+5*Math.sin(x/96+i*.26)+6*Math.cos(x/193-i*.11)+2*Math.sin(x/35+i*.48);
      for(const [kx,ky,rx,ry] of knots){
        let u=(x-kx)/rx,v=(y0-ky)/ry;
        y+=Math.sign(v)*ry*.87*Math.exp(-u*u-.93*Math.abs(v));
      }
      p+=(j?'L':'M')+f(x)+' '+f(y+random()*1.1);
    }
    grain+=line(p,'#9a5628',f(weight),'opacity="'+f(.064+random()*.093)+'"');
    grain+=line(p,'#ffe3a7',f(weight*.7),'opacity=".18" transform="translate(0 2.1)"');
  }
  for(const [x,y,rx,ry] of knots) for(let i=1;i<=3;i++) {
    const a=rx*i*.24,b=ry*i*.164;
    grain+=at(x,y,line('M'+(-a)+' 0 C'+[-a,-b,a*.57,-b*1.6,a,0].join(' ')+' C'+[a,b*1.24,-a,b*1.15,-a,0].join(' ')+'Z','#ab6230',2.1,'opacity=".17"'));
  }
  for(let i=0;i<390;i++){
    const x=f(random()*bw),y=f(random()*bh),length=f(11+random()*140);
    grain+=line('M'+x+' '+y+'q'+f(length*.4)+' '+f(random()*5-3)+' '+length+' '+f(random()*8-4),i%3?'#955227':'#ffe7a7',f(random()*1.5+.4),'opacity="'+f(.025+random()*.066)+'"');
  }
  let board=shadow(bx,by,bw,bh,43,12)+
    rr(bx+2,by+9,bw,bh,43,url('boardEdge'),'#795132',3.4)+
    rr(bx+2,by+5,bw,bh,43,'none','#ab764a',2)+
    rr(bx,by,bw,bh,43,url('oak'),'#815735',3.6)+
    '<g clip-path="url(#woodClip)">'+at(bx,by,grain)+rr(bx,by,bw,bh,42,url('kraftDots'),'none',0,'opacity=".34"')+'</g>'+
    rr(bx+4.2,by+4.2,bw-8.4,bh-8.4,39,'none','#ffe1a5',5.8,'opacity=".66"')+
    rr(bx+8,by+8,bw-16,bh-16,36,'none','#c18851',1.7,'opacity=".48"')+
    line('M'+(bx+40)+' '+(by+4)+'h'+(bw-80),'#ffedbf',2.8,'opacity=".76"');
  let tray=shadow(bx,ty,bw,th,32,9)+rr(bx+1,ty+7,bw,th,32,url('edge'),'#815635',3.3)+
    rr(bx,ty,bw,th,32,url('kraft'),'#845934',3)+rr(bx+4,ty+4,bw-8,th-8,28,'none','#ffefc9',3,'opacity=".72"')+
    rr(bx+14,ty+14,bw-28,th-28,21,'#9d6b45','#f6dcac',3)+
    rr(bx+16,ty+16,bw-32,th-32,19,'#b4865b','#885c37',3.1)+
    rr(bx+18,ty+22,bw-36,th-38,17,url('floor'),'#8e623a',2.5)+
    rr(bx+20,ty+25,bw-40,th-44,16,'none','#8d5b32',3.1,'opacity=".25"')+
    rr(bx+1,ty+1,bw-2,th-2,32,url('kraftDots'));
  node('timber',board+tray);
}
function makePegs(){
  let stripes='';
  for(let i=-13;i<16;i+=4.4){
    const k=Math.sqrt(14*14-Math.min(Math.abs(i),13)**2);
    stripes+=line('M'+f(-k)+' '+f(i)+'h'+f(2*k),'#b47543',1.2,'opacity=".35" transform="rotate(-42)"');
  }
  define('<g id="pegCap">'+dot(1,3.3,17.5,'#955e37','#784d2c',2.4)+
    dot(0,0,17.2,url('pegHead'),'#795132',2.8)+dot(0,-.2,14.4,'none','#ffe2a6',1.9)+stripes+
    line('M-13-5 Q-9-15 2-14','#fff1c5',2.1)+'</g>'+
    '<g id="woodPeg"><ellipse cx="8" cy="17" rx="29" ry="23" fill="url(#shade)"/>'+
    path('M-16-3V7A16 15 0 0 0 16 7V-3Z',url('pegSide'),'#7d522e',3)+
    line('M-10 6v11 M-6 8v11 M7 9v10 M12 7v8','#996039',1.1,'opacity=".6"')+
    use('pegCap','transform="translate(0 -5) scale(.945)"')+'</g>'+
    '<g id="blocker">'+shadow(-33,-33,66,66,18,6)+rr(-33,-27,66,66,17,'#905934','#67422a',3)+
    rr(-33,-33,66,66,17,url('pegSide'),'#74482d',3.5)+rr(-29,-29,58,58,13,'none','#ecc087',2.5)+
    rr(-25,-25,50,50,10,'#a56b41','#8e5730',2.5)+line('M-12-10L12 14 M12-10L-12 14','#714228',10)+
    line('M-12-12L12 12 M12-12L-12 12','#f6d69e',8)+'</g>'+
    '<g id="bell">'+dot(0,10,5.7,'#eb9e31','#894c24',2.4)+
    path('M-15 8C-16 4-11 3-11-3Q-11-13-4-14Q0-23 4-14Q11-13 11-3C11 3 16 4 15 8Z',url('brass'),'#92511f',2.6)+
    line('M-6-8Q-8-5-8 0M-11 5H11','#fff7ab',2.8)+'</g>');
}
// One rounded tooth, repeated at the exact pitch angle. Angles are in radians.
function buildGearPath(z,m){
  const Rp=z*m/2, Ro=Rp+.85*m, Rr=Rp-1.05*m, pitch=TAU/z;
  let out='M'+polar(Rr,-.5*pitch);
  for(let i=0;i<z;i++){
    const p=(r,t)=>polar(r,(i+t)*pitch)+' ';
    out+='A'+f(Rr)+' '+f(Rr)+' 0 0 1 '+p(Rr,-.355)+
      'Q'+p(Rr,-.30)+p(Rr+.166*m,-.282)+'L'+p(Ro-.165*m,-.175)+
      'Q'+p(Ro,-.158)+p(Ro,-.11)+'A'+f(Ro)+' '+f(Ro)+' 0 0 1 '+p(Ro,.11)+
      'Q'+p(Ro,.158)+p(Ro-.165*m,.175)+'L'+p(Rr+.166*m,.282)+
      'Q'+p(Rr,.30)+p(Rr,.355)+'A'+f(Rr)+' '+f(Rr)+' 0 0 1 '+p(Rr,.5);
  }
  return out+'Z';
}
const paints={
  coral:['#fa9980','#E06B58','#ce5444','#a33e2e','#963c2d'],
  sun:['#ffe17b','#F2C94C','#eaae36','#bf7726','#a26722'],
  sage:['#b2d58c','#7FB076','#71a75e','#517c43','#476a3a'],
  blue:['#99d5eb','#6BAED6','#5d9dc5','#40769e','#345f80'],
  violet:['#ceb0dc','#A68FC5','#9876b6','#714d90','#68467d'],
  teal:['#8cd6b5','#5DA899','#48987e','#337966','#286655'],
  orange:['#ffc474','#EE964B','#d77934','#b65d28','#914821']
};
const types={S:8,M:12,L:16,MS:12};
const defColor={S:'coral',M:'sun',L:'blue',MS:'teal'};
const names={S:'小齒輪',M:'中齒輪',L:'大齒輪',MS:'雙層變速輪'};
const radius=t=>(types[t]*.5+.85)*m;
function makeWheels(){
  for(const z of [8,12,16]){
    const p=buildGearPath(z,m),size=(z*.5-1.05)*m,root=size-(z===8?6.2:8);
    const face='face'+z;
    define('<path id="'+face+'" d="'+p+'"/><clipPath id="clip'+z+'">'+use(face)+'</clipPath>');
    let grain='';
    for(let i=0;i<32;i++){
      const y=f((i-16)*7.8);
      grain+=line('M-129 '+y+'q60 '+f(random()*8-4)+' 131 '+f(random()*7-3.5)+' t136 -1',i%3?'#7a441f':'#fff2c0',f(.56+random()*1.5),'opacity="'+f(random()*.075+.027)+'"');
    }
    define('<g id="paintGrain'+z+'" clip-path="url(#clip'+z+')"><g transform="rotate(-12)">'+grain+'</g>'+rr(-128,-128,256,256,0,url('kraftDots'),'none',0,'opacity=".28"')+'</g>');
    const sizes=z===8?['coral','orange']:z===12?['sun','sage','teal','blue']:['blue','violet'];
    for(const color of sizes){
      const c=paints[color],id='cut'+z+color;
      define('<linearGradient id="'+id+'color" x1=".14" x2=".72" y2="1"><stop stop-color="'+c[0]+'"/><stop offset=".56" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient>'+
        '<g id="'+id+'">'+use(face,'fill="url(#'+id+'color)" stroke="#6e472e" stroke-width="3.2"')+
        '<g clip-path="url(#clip'+z+')">'+
        use(face,'fill="none" stroke="'+c[3]+'" stroke-width="9" opacity=".46" transform="translate(0 -1)"')+
        use(face,'fill="none" stroke="#fff4cd" stroke-width="7" opacity=".52" transform="translate(0 1)"')+'</g>'+
        use('paintGrain'+z)+use(face,'fill="none" stroke="#69422d" stroke-width="3.15" opacity=".91"')+
        dot(0,1.45,root,'none','#fff1bb',3.5,'opacity=".58"')+
        dot(0,-.8,root,'none',c[3],4.35,'opacity=".86"')+dot(0,.25,root,'none',c[4],1.55,'opacity=".63"')+
        dot(0,0,root-2,'#fff0cc','none',0,'opacity=".067"')+
        line('M'+polar(root-3.6,-2.85)+' A'+f(root-3.6)+' '+f(root-3.6)+' 0 0 1 '+polar(root-3.6,-1.72),'#fff7d7',1.8,'opacity=".36"')+'</g>'+
        '<g id="side'+z+color+'">'+use(face,'fill="'+c[3]+'" stroke="#69412a" stroke-width="3.1"')+
        use(face,'fill="none" stroke="'+c[2]+'" stroke-width="1.7" transform="translate(0 -2)"')+'</g>');
    }
    define('<g id="gearShade'+z+'" fill="'+brown+'" stroke="'+brown+'">'+
      use(face,'stroke-width="11" opacity=".058" transform="translate(3 5)"')+
      use(face,'stroke-width="6" opacity=".115" transform="translate(1 3)"')+
      use(face,'stroke-width="3" opacity=".16"')+'</g>');
    const r=root-(z===8?7.5:root*.265);
    const curve='M'+polar(r,-1.53)+' A'+f(r)+' '+f(r)+' 0 0 1 '+polar(r,-.18)+' m'+f(-r*.216)+' '+f(-r*.148)+' l'+f(r*.216)+' '+f(r*.148)+' l'+f(r*.078)+' '+f(-r*.245);
    define('<g id="arrow'+z+'">'+line(curve,'#fff8c9',z===8?3.4:4.5,'opacity=".41" transform="translate(0 1.6)"')+line(curve,'currentColor',z===8?3.1:4.25)+'</g>');
  }
}
function wheel(t,color,angle=0,kind='board',dir=0){
  const z=types[t],a=f(angle*DEG),c=paints[color],stack=t==='MS';
  function plate(n,paint){
    const spin='class="rotor" transform="rotate('+a+')"';
    return at(2,8,'<g '+spin+'>'+use('gearShade'+n)+'</g>')+
      at(0,5,'<g '+spin+'>'+use('side'+n+paint)+'</g>')+
      '<g '+spin+'>'+use('cut'+n+paint)+'</g>';
  }
  let out=plate(z,color);
  if(stack)out+=at(0,-2.8,plate(8,'orange'));
  if(kind==='board'){
    if(dir)out+=use('arrow'+(stack?8:z),'class="direction" color="'+(stack?paints.orange:c)[4]+'" opacity=".96" transform="scale('+Math.sign(dir)+' 1)"');
  }else{
    let a=stack||z===8?23:z===12?33:45;
    out+=at(a*.84,a*.69,use(color==='violet'||z===16?'notes':'singleNote','fill="'+(stack?paints.orange:c)[4]+'" opacity=".91" transform="scale('+(a===23 ? .49 : a===33 ? .72 : .89)+')"'));
    if(kind==='sample'||stack)out+=use('pin','transform="scale(1.1)"');
    else out+=dot(0,1,15,'none','#fff1b0',3.5,'opacity=".69"')+dot(0,0,14,url('floor'),'#80512e',3)+
      line('M-12 0a12 12 0 0 1 24 0','#935927',3,'opacity=".55"');
  }
  return out;
}
// The fittings on the two sides are separate from the peg grid.
function makeFittings(){
  const handle='M22-23 C19-31 31-35 28-50 C25-68 5-76-12-68 C-32-59-34-38-23-22 Q-9 0-23 22 C-34 38-32 59-12 68 C5 76 25 68 28 50 C31 35 19 31 22 23 Q24 16 40 14 V-14 Q24-16 22-23 Z M-15-43a14 14 0 1 0 28 0a14 14 0 1 0-28 0 M-15 43a14 14 0 1 0 28 0a14 14 0 1 0-28 0';
  define('<g id="keyHandle" fill-rule="evenodd">'+
    path(handle,brown,brown,10,'opacity=".13" transform="translate(3 10)"')+
    path(handle,'#ac742d','#774925',3.3,'transform="translate(0 5)"')+
    path(handle,url('brass'),'#7d5029',3.2)+
    line('M-22-32C-34-58-1-79 18-59M-18 23C-42 56 5 82 20 56M-13 30Q-6 17 9 25M-15-28Q0-17 14-30','#fff6b7',3.5)+
    line('M-18-43a17 17 0 0 1 34 0M-18 43a17 17 0 0 1 34 0','#b77c2d',2.8)+
    line('M-12-25Q0-1-12 24','#ffee9c',2.9)+
    use('spark','transform="translate(3 0) scale(.67)" fill="#fff2a9"')+'</g>');
  const arch='M-75 57V-27A75 75 0 0 1 75-27V57Q75 74 57 74H-57Q-75 74-75 57Z';
  const inner='M-60 49V-26A60 60 0 0 1 60-26V49Q60 57 52 57H-52Q-60 57-60 49Z';
  const outline='M-48-29Q-47-54-24-55Q-5-56 4-34Q11-17 30-10L52-17Q66-19 58-8L51 1L63 3Q71 6 62 13Q52 19 32 10Q12 33-20 23Q-43 16-46-9L-47-15L-58-20Q-64-25-48-29Z';
  define('<g id="birdArch">'+
    path(arch,brown,brown,11,'opacity=".12" transform="translate(3 9)"')+
    path(arch,url('edge'),'#815531',3.6,'transform="translate(1 6)"')+
    path(arch,url('kraft'),'#835735',3.4)+
    path(arch,'none','#fff0c0',3.2,'transform="translate(0 -1.8) scale(.946)"')+
    path(inner,url('nest'),'#8b5d35',3)+path(inner,'none','#f8da9b',3,'transform="scale(1.055)"')+
    line('M-55-25A55 55 0 0 1 54-32','#774628',5,'opacity=".49"')+
    line('M-45-46Q-38-63-21-68 M8-71Q23-69 33-60','#f0b672',2.3,'opacity=".63"')+
    path(arch,url('kraftDots'))+
    path('M-67 36H64Q73 36 70 47L65 53H-64Q-74 40-67 36',url('pegHead'),'#82532e',3)+
    line('M-62 40H65','#ffe9a9',3)+
    '<g transform="translate(44 33) rotate(8)">'+
    path('M0 1Q-3-20-21-18Q-20 0 0 1M1 1Q7-23 26-18Q24 1 1 1',url('cut12sagecolor'),'#70502a',2.5)+
    line('M-11-10L0 1L16-11','#50703b',1.9)+'</g>'+
    use('pin','transform="translate(0 64) scale(.6)"')+'</g>');
  define('<g id="birdBody">'+
    path(outline,'#a57243','#7e512e',12,'transform="translate(1 3)"')+
    path(outline,'#ffefa9','#fff0ca',9)+
    line('M-18 18L-23 35L-31 36 M-23 35L-20 38 M-2 18L-6 35L-12 37 M-6 35L-2 37','#73441f',3.4)+
    path('M16-4L54-15Q63-16 57-9L46 3L61 5Q68 7 58 11Q42 16 18 5',url('birdGold'),'#7a431f',2.7)+
    line('M33 0l12 2M39-5l13-5','#b87128',2)+
    path('M-47-28C-46-56-16-65-3-42Q2-29 8-25Q15-19 40-11Q34 15 10 22C-21 32-47 14-47-16Z',url('birdGold'),'#754a29',2.9)+
    path('M-44-19Q-35-10-23-15Q-14-20-11-14Q-3 5 24 11C-3 36-45 19-44-19','#fff2c8')+
    line('M-40-36Q-35-49-20-49','#fff5b7',3)+
    path('M-11-12C-3-30 12-13 22-9L44-5C39 4 25 11 14 9Q-13 9-11-12Z','#f3a33b','#865029',2.55)+
    path('M-9-10Q-3 3 10 5L22 7Q-6 10-9-10','#ffce66')+
    line('M9-3Q18 2 28 0 M3 0Q12 6 20 5','#b56920',2)+
    line('M-6-14Q-1-18 7-13','#ffdf82',2.8)+
    '<ellipse cx="-28" cy="-18" rx="7.8" ry="4.8" fill="#ee8252" opacity=".78"/>'+
    at(-31,-30,'<g class="blink">'+dot(0,0,5.1,'#502e1e')+dot(-1.55,-1.94,1.7,'white')+'</g>')+
    path('M-46-29Q-54-28-60-23L-45-21Z','#f59b38','#774020',2.3)+'</g>');
  define('<g id="beak">'+path('M-45-21L-58-22Q-54-16-47-16Z','#eb8131','#774020',2.1)+'</g>');
  for(const n of ['notes','singleNote']){
    define('<g id="paper'+n+'">'+use(n,'fill="#956539" stroke="#8f603a" stroke-width="9" opacity=".54" transform="translate(1 4)"')+
      use(n,'fill="#79512e" stroke="#fff0c7" stroke-width="8" paint-order="stroke"')+'</g>');
  }
}
const iconCol='#795132';
function makeIcons(){
  let four='',hex='';
  for(let i=0;i<4;i++) four+=rr(-20+23*(i%2),-20+23*(i>>1),17.5,17.5,3,iconCol);
  for(let i=0;i<7;i++){
    const pt=i===6?[0,0]:[Math.cos(TAU*i/6)*16.75,Math.sin(TAU*i/6)*16.75];
    hex+=at(...pt,path('M'+Array.from({length:6},(_,j)=>polar(8,j*TAU/6+TAU/12)).join('L')+'Z',iconCol,iconCol,.65));
  }
  const speaker=path('M-21-8H-14L-3-17Q1-20 1-15V15Q1 20-3 17L-14 8H-21Q-24 8-24 5V-5Q-24-8-21-8',iconCol);
  let rays='';
  for(let i=0;i<5;i++){
    rays+=line('M'+polar(20,Math.PI+i*TAU/8)+'L'+polar(24,Math.PI+i*TAU/8),iconCol,3.2);
  }
  const icons={
    grid:four,hex,music:use('notes','fill="'+iconCol+'" transform="translate(2 1) scale(1.07)"'),
    bulb:at(0,-3,rays+path('M-7 12C-7 4-14 5-14-3A14 14 0 1 1 14-3C14 5 7 6 7 12Z',iconCol)+line('M-6 16H6M-4 20H4M-1 23H1',iconCol,2.7)),
    sound:speaker+line('M8-9Q16 0 8 9 M14-16 Q29 0 14 16',iconCol,4.4),
    muted:speaker+line('M10-7L23 7M10 7L23-7',iconCol,4.8),
    reset:line('M16-11A18 18 0 1 0 18 4 M16-18V-9H7',iconCol,5.7),
    help:line('M-11-13C-7-25 13-22 11-10Q11-5 5-2L1 2Q0 4 0 6',iconCol,7.7)+dot(0,17,4.45,iconCol),
    close:line('M-11-11L11 11 M-11 11L11-11',iconCol,5.3)
  };
  for(const [name,body] of Object.entries(icons))define('<g id="i-'+name+'">'+body+'</g>');
  define('<g id="roundButton">'+shadow(-44,-44,88,88,44,6)+dot(0,5,44,url('edge'),'#805736',3.1)+
    dot(0,0,44,url('kraft'),'#8b603d',2.65)+dot(0,-.3,41.5,'none','#ffedc0',2)+
    dot(0,0,36,url('inset'),'#a1764d',2.2)+dot(0,1.25,33.7,url('paper'),'#f8e6be',2.1)+
    dot(0,0,42,url('kraftDots'))+line('M-29 19 Q-20 35 0 35Q22 35 30 18','#bf9566',1.65,'opacity=".55"')+'</g>');
  const shape='M-11-7L8-27Q14-33 21-27Q28-20 22-13L9 0L22 13Q28 20 21 27Q14 33 8 27L-11 7Q-17 0-11-7Z';
  define('<g id="chevron" transform="translate(-5 0)">'+path(shape,brown,brown,10,'opacity=".09" transform="translate(2 8)"')+
    path(shape,url('edge'),'#855631',2.8,'transform="translate(0 4)"')+
    path(shape,url('kraft'),'#8d643f',2.7)+path(shape,'none','#ffebbd',2.4,'transform="translate(.4 0) scale(.87)"')+
    line('M15-20L-4 0L15 20',iconCol,8.4)+'</g>');
  const digit=[
    'M0-13C-13-13-13 13 0 13C13 13 13-13 0-13Z','M-6-8L1-13V13',
    'M-8-7C-7-16 10-16 8-5Q7 0-8 13H9','M-8-11Q7-17 8-7Q8-1-1 0C13-1 11 17-8 12',
    'M6 13V-13L-10 5H10','M8-13H-6L-8-1Q9-8 9 5Q8 17-8 12',
    'M7-12Q-9-16-9 4C-9 17 9 16 9 5Q8-7-8 2'
  ];
  for(let i=0;i<digit.length;i++)define('<g id="digit'+i+'">'+line(digit[i],iconCol,7.1)+'</g>');
}
// Peg IDs are row-major. Only the middle row is offset on triangular boards.
function grid(hex){
  const p=Array.from({length:12},(_,i)=>({
    id:i,x:800+((i%4)-1.5+(hex?(i>=4&&i<8 ? .25 : -.25):0))*d,
    y:CY+((i>>2)-1)*d*(hex?SQRT3/2:1)
  }));
  for(const a of p)a.near=p.filter(b=>Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-d)<1e-5).map(b=>b.id);
  return p;
}
const square=grid(false), triangle=grid(true);
function level(drive,goal,fixed,bag,route,blocks=[],bell=null,dir=0){
  return {drive,goal,fixed,bag,route:route.map(n=>Array.isArray(n)?n:[n,'M']),blocks,bell,dir};
}
const free=level(4,null,{4:'M'},{M:Infinity,S:Infinity,L:Infinity,MS:Infinity},[5,[6,'MS'],[7,'L'],[3,'S'],[2,'L'],8,9]);
const FALLBACK={
  easy:level(4,7,{4:'M',5:'M',7:'M'},{M:1},[6]),
  normal:level(4,7,{4:'S',7:'L'},{L:1,S:1},[[5,'L'],[6,'S']]),
  hard:level(4,7,{4:'M',7:'M'},{M:2},[5,6],[9])
};
const DIFFS={
  easy:{hex:false,steps:[1,2],mixed:false,blocks:0,label:'簡單'},
  normal:{hex:false,steps:[2,4],mixed:true,blocks:1,label:'普通'},
  hard:{hex:true,steps:[3,5],mixed:true,blocks:2,label:'困難'}
};
function gearPath(pegs,start,goal,blocked){
  const prev=new Map([[start,null]]), q=[start];
  for(let h=0;h<q.length;h++){
    const i=q[h];
    if(i===goal)break;
    for(const j of pegs[i].near){
      if(prev.has(j)||blocked.includes(j))continue;
      prev.set(j,i);q.push(j);
    }
  }
  if(!prev.has(goal))return null;
  const out=[];
  for(let i=goal;i!=null;i=prev.get(i))out.push(i);
  return out.reverse();
}
function makePuzzle(diff){
  const spec=DIFFS[diff]||DIFFS.easy, pegs=spec.hex?triangle:square;
  for(let attempt=0;attempt<80;attempt++){
    const ids=pegs.map(p=>p.id);
    const drive=ids[Math.floor(Math.random()*ids.length)];
    let goal=ids[Math.floor(Math.random()*ids.length)];
    if(goal===drive)continue;
    const blocks=[];
    const spare=ids.filter(i=>i!==drive&&i!==goal);
    for(let b=0;b<spec.blocks&&spare.length;b++){
      const pick=spare.splice(Math.floor(Math.random()*spare.length),1)[0];
      blocks.push(pick);
    }
    const routeIds=gearPath(pegs,drive,goal,blocks);
    if(!routeIds)continue;
    const mid=routeIds.slice(1,-1);
    if(mid.length<spec.steps[0]||mid.length>spec.steps[1])continue;
    const typesOn={ [drive]:'M', [goal]:'M' };
    const route=[];
    let ok=true;
    for(let k=0;k<mid.length;k++){
      let t='M';
      if(spec.mixed&&Math.random()<.45){
        t=Math.random()<.5?'S':'L';
        const prev=k?typesOn[mid[k-1]]:typesOn[drive];
        if(prev==='M'&&t==='S')t='L';
        if(prev==='S'&&t!=='L')t='L';
        if(prev==='L'&&t!=='S'&&t!=='M')t='S';
        if((prev==='S'&&t==='S')||(prev==='L'&&t==='L')||(prev==='M'&&t==='S')){ok=false;break}
      }
      typesOn[mid[k]]=t;route.push([mid[k],t]);
    }
    if(!ok)continue;
    const last=mid.length?typesOn[mid[mid.length-1]]:typesOn[drive];
    if(last==='S')typesOn[goal]='L';
    if(last==='L')typesOn[goal]='S';
    if(typesOn[drive]==='M'&&typesOn[goal]==='S')continue;
    const bag={};
    for(const [,t] of route)bag[t]=(bag[t]||0)+1;
    const L=level(drive,goal,{[drive]:typesOn[drive],[goal]:typesOn[goal]},bag,route,blocks);
    const placed={...L.fixed};
    for(const [i,t] of route)placed[i]=t;
    const solved=solve(pegs,placed,drive);
    if(solved.collision.length||solved.jammed||!connected(L,solved))continue;
    const audit=auditLevel(L,pegs);
    if(!audit.certified)continue;
    certificates.set(L,audit);
    return L;
  }
  const L=FALLBACK[diff]||FALLBACK.easy;
  certificates.set(L,auditLevel(L,diff==='hard'?triangle:square));
  return L;
}
const relation=(z1,z2)=>z1+z2===24?'mesh':z1+z2>24?'collision':'gap';
function phaseAtMesh(theta,phaseA,zA,zB,oldPhase){
  // Fit a valley at tip contact, then roll both wheels back by equal arc length.
  const delta=wrap(phaseA-theta,TAU/zA);
  const atTip=phaseA-delta;
  const phaseB=(theta+Math.PI)-((theta-atTip)*zA+Math.PI)/zB;
  return oldPhase+wrap(phaseB-delta*zA/zB-oldPhase,TAU/zB);
}
function solve(pegs,parts,drive,previous={}){
  const ids=Object.keys(parts).map(Number);
  const layer={},raise=[],graph={},collision=[],motion={};
  const single=i=>parts[i]==='L'||parts[i]==='S';
  for(const i of ids){
    graph[i]=[];
    layer[i]=0;
    if(single(i)&&pegs[i].near.some(j=>parts[j]==='MS')){layer[i]=1;raise.push(i)}
  }
  // Elevate the entire paired S/L train, including pieces installed before MS.
  for(let h=0;h<raise.length;h++){
    const i=raise[h];
    for(const j of pegs[i].near)if(single(j)&&!layer[j]&&parts[i]!==parts[j]){
      layer[j]=1;raise.push(j);
    }
  }
  const teeth=(i,l)=>parts[i]==='MS'?(l===0?12:8):(l===layer[i]?types[parts[i]]:0);
  for(const i of ids)for(const j of pegs[i].near){
    if(j<=i||!parts[j])continue;
    for(const l of [0,1]){
      const a=teeth(i,l),b=teeth(j,l);
      if(!a||!b)continue;
      const contact=relation(a,b);
      if(contact==='collision')collision.push([i,j]);
      if(contact==='mesh'){
        graph[i].push({to:j,a,b,l});graph[j].push({to:i,a:b,b:a,l});
      }
    }
  }
  const angleOf=i=>previous[i]?.angle??0;
  let jammed=false,conflict=[];
  // The drive's component runs first. Disconnected assemblies keep their poses.
  for(const root of [drive,...ids]){
    if(motion[root]||!parts[root])continue;
    const powered=root===drive,queue=[root];
    motion[root]={angle:angleOf(root),omega:powered?1:0,layer:layer[root],powered,jammed:false};
    let locked=false;
    for(let h=0;h<queue.length;h++){
      const i=queue[h],a=motion[i];
      for(const e of graph[i]){
        const j=e.to,omega=-a.omega*e.a/e.b;
        if(motion[j]){
          if(Math.abs(motion[j].omega-omega)>1e-6){
            locked=true;
            if(!conflict.length)conflict=[i,j];
          }
          continue;
        }
        const theta=Math.atan2(pegs[j].y-pegs[i].y,pegs[j].x-pegs[i].x);
        motion[j]={angle:phaseAtMesh(theta,a.angle,e.a,e.b,angleOf(j)),omega,layer:layer[j],powered,jammed:false};
        queue.push(j);
      }
    }
    if(locked){
      jammed=true;
      for(const i of queue){motion[i].jammed=true;motion[i].omega=0}
    }
  }
  return {motion,collision,jammed,conflict,graph};
}
function connected(L,s){
  const g=s.motion[L.goal];
  return L.goal!==null&&!s.collision.length&&!s.jammed&&!!g?.omega&&
    (!L.dir||Math.sign(g.omega)===L.dir)&&(L.bell===null||!!s.motion[L.bell]?.omega);
}
// Enumerate every assignment once, including incomplete bags and spare,
// disconnected pieces. Never prune a collision here: adding an MS can lift
// an existing train. A separate legal prefix check proves reachability.
const certificates=new Map();
function auditLevel(L,pegs){
  const field={...L.fixed},left={...L.bag};
  const ids=pegs.map(p=>p.id).filter(i=>!field[i]&&!L.blocks.includes(i));
  const kinds=Object.keys(left);
  let checked=0,solutions=0,only=null;
  function search(start){
    checked++;
    const result=solve(pegs,field,L.drive);
    if(connected(L,result)){solutions++;only={...field}}
    for(let n=start;n<ids.length;n++){
      const id=ids[n];
      for(const t of kinds){
        if(left[t]===0)continue;
        field[id]=t;left[t]--;
        search(n+1);
        left[t]++;delete field[id];
      }
    }
  }
  search(0);
  const replay={...L.fixed};
  let reachable=true;
  for(const [i,t] of L.route){
    if(!ids.includes(i)||replay[i]||!(left[t]>0)){reachable=false;break}
    replay[i]=t;left[t]--;
    if(solve(pegs,replay,L.drive).collision.length)reachable=false;
  }
  reachable=reachable&&connected(L,solve(pegs,replay,L.drive));
  const certified=reachable&&solutions===1&&pegs.every(p=>replay[p.id]===only[p.id]);
  return {checked,solutions,reachable,certified,only};
}
function validateGearBoard(){
  for(const n of [8,12,16]){
    const p=buildGearPath(n,m);
    console.assert(p.endsWith('Z')&&(p.match(/Q/g)||[]).length===4*n&&
      (p.match(new RegExp('A'+String(f((n*.5+.85)*m)).replace('.','[.]')+' ','g'))||[]).length===n,'tooth count',n);
  }
  for(const [a,b,expected] of [[12,12,'mesh'],[8,16,'mesh'],[12,16,'collision'],[16,16,'collision'],[8,8,'gap'],[8,12,'gap']]){
    console.assert(relation(a,b)===expected,'contact',a,b);
  }
  const odd=solve(triangle,{0:'M',1:'M',4:'M'},0);
  console.assert(odd.jammed&&Object.values(odd.motion).every(x=>x.jammed&&!x.omega),'triangle jam');
  const shift=solve(square,{4:'M',5:'MS',6:'L',7:'S'},4);
  console.assert(!shift.collision.length&&shift.motion[6].layer===1&&shift.motion[6].omega===.5&&shift.motion[7].omega===-1,'coaxial gear');
  for(const diff of Object.keys(DIFFS))for(let n=0;n<4;n++){
    const L=makePuzzle(diff), pegs=DIFFS[diff].hex?triangle:square,parts={...L.fixed},remaining={...L.bag};
    const label=diff+' '+(n+1);
    console.assert(L.drive!==L.goal&&parts[L.drive]&&parts[L.goal]&&
      [...Object.keys(parts),...L.blocks].every(i=>pegs[i])&&L.blocks.every(i=>!parts[i])&&
      (L.bell===null||pegs[L.bell]&&!L.blocks.includes(L.bell)),'pegs',label);
    for(const [i,t] of L.route){
      console.assert(pegs[i]&&!parts[i]&&!L.blocks.includes(i)&&remaining[t]>0,'inventory',label);
      remaining[t]--;parts[i]=t;
      console.assert(solve(pegs,parts,L.drive).collision.length===0,'placement',label,i);
    }
    const audit=auditLevel(L,pegs);
    certificates.set(L,audit);
    console.assert(audit.certified,'unique and reachable',label,audit.solutions);
    const solved=solve(pegs,parts,L.drive);
    console.assert(connected(L,solved),'solvable',label);
    for(const i of Object.keys(parts))for(const e of solved.graph[i]){
      const j=e.to,a=solved.motion[i],b=solved.motion[j];
      const theta=Math.atan2(pegs[j].y-pegs[i].y,pegs[j].x-pegs[i].x);
      const error=wrap((theta-a.angle)*e.a+(theta+Math.PI-b.angle)*e.b-Math.PI,TAU);
      console.assert(Math.abs(error)<1e-5&&Math.abs(a.omega*e.a+b.omega*e.b)<1e-6,'mesh phase and velocity',label,i,j);
    }
  }
}
// Labels are voiced by screen readers. The playing surface itself stays wordless.
let diff='easy',mode=0,num=0,L=FALLBACK.easy,pegs=square,parts={},colors={},state,won=false;
const banks={easy:[],normal:[],hard:[]};
let selected=-1,drag=null,hint=null,modal='',lastTap={},keyY,birdY;
let speedIndex=0,muted=false,melodyTime=0,melodyIndex=0,beat=0;
let moving=[],bird=null,beak=null,helpFocus=null,quiet=false;
const speeds=[1.03,1.75,.54,0],speedNames=['中速','快速','慢速','暫停'];
const slots=[
  {x:355,t:'S',color:'coral',r:59},
  {x:572,t:'M',color:'sun',r:74},
  {x:800,t:'L',color:'blue',r:76},
  {x:1028,t:'L',color:'violet',r:79},
  {x:1245,t:'MS',color:'teal',r:74}
];
const rackY=ty+98,kx=bx+132;
let ax=1600-bx-130;
const completed=new Set(),remember=[0,0,0],saved=new Map();
try{for(const k of JSON.parse(KPBStorage('gear-music-box').get('gearbox-stars-v1')||'[]'))completed.add(k)}catch{}
const playStore=(()=>{try{return JSON.parse(KPBStorage('gear-music-box').get('gearbox-play-v1')||'{}')}catch{return {}}})();
if(['easy','normal','hard'].includes(playStore.diff))diff=playStore.diff;
if(playStore.banks&&typeof playStore.banks==='object')for(const name of Object.keys(banks))if(Array.isArray(playStore.banks[name]))banks[name]=playStore.banks[name];
const savePlay=()=>{try{KPBStorage('gear-music-box').set('gearbox-play-v1',JSON.stringify({diff,num,banks}))}catch{}};
const address=()=>mode+'-'+num;
const isFixed=i=>L.fixed[i]!==undefined;
function count(t){
  return (L.bag[t]||0)-Object.keys(parts).filter(i=>!isFixed(i)&&parts[i]===t).length;
}
// The two large wheels share a tooth count. In puzzles one is a fixed
// instrument, so a single physical piece never appears in the bag twice.
function stock(i){
  const s=slots[i];
  if(s.t==='L'&&mode!==2&&s.color!=='violet')return 0;
  return count(s.t);
}
function levelMedal(i,done){
  return use('roundButton')+text(0,8,String(i+1).padStart(2,'0'),26,'text-anchor="middle" fill="'+brown+'" font-weight="700"')+
    (done?at(0,34,use('star','fill="url(#brass)" stroke="#88542c" stroke-width="2.6" transform="scale(.78)"')):'');
}
function drawToolbar(){
  let pill=shadow(0,-44,288,88,44,6)+rr(0,-39,288,88,44,url('edge'),edge,3.2)+
    rr(0,-44,288,88,44,url('kraft'),'#845a38',2.95)+rr(3,-41,282,82,41,'none','#fff2cc',2.7)+
    rr(9,-36,270,72,36,url('inset'),'#916439',2.6);
  const shapes=['M98-35H45A35 35 0 0 0 45 35H98Z','M98-35H190V35H98Z','M190-35H243A35 35 0 0 1 243 35H190Z'];
  for(let i=0;i<3;i++){
    const x=52+92*i;
    const background=mode===i?url('lit'):(i===1?url('paper'):url('inset'));
    pill+=path(shapes[i],background)+
      path(shapes[i],url('kraftDots'))+
      line('M'+(x-24)+' 33h'+(i===0?68:44),'#f7d19b',1.3,'opacity=".7"')+
      at(x,0,'<g class="press">'+use('i-'+['grid','hex','music'][i],'transform="translate(0 1)"')+'</g>'+
        rr(-46,-58,92,116,22,'transparent','none',0,'class="hit"'),
        action('mode-'+i,['方格簡單','六角困難','自由音樂盒'][i])+' aria-pressed="'+(i===mode)+'"');
  }
  for(const x of [98,190])pill+=line('M'+x+'-35v70','#97704c',3.1,'class="art"')+
    line('M'+(x+2.4)+'-34v68','#fff4d2',1.8,'class="art" opacity=".67"');
  let bar=at(43,80,pill);
  if(mode!==2){
    bar+=at(380,80,'<g class="press">'+use('chevron')+'</g>'+hit(42),action('prev','上一關'))+
      at(460,80,'<g class="press">'+levelMedal(num,completed.has(address()))+'</g>'+hit(51),action('levels','選擇關卡，目前第 '+(num+1)+' 關'))+
      at(540,80,'<g class="press"><g class="'+(won?'next':'')+'">'+(won?dot(0,0,54,url('glow')):'')+
        use('chevron','transform="scale(-1 1)"')+'</g></g>'+hit(42),action('next','下一關'));
  }
  const labels=[mode===2?'示範拼法':'提示',muted?'開啟聲音':'關閉聲音','長按零點八秒重置','玩法說明'];
  ['hint','sound','reset','help'].forEach((name,i)=>{
    const image=['bulb',muted?'muted':'sound','reset','help'][i];
    const progress=name==='reset'?dot(0,0,41,'none','#efad32',6,'id="progress" transform="rotate(-90)" pathLength="100" stroke-dasharray="0 101" opacity="0"'):'';
    bar+=at(1191+i*106,80,'<g class="press"><g id="icon-'+name+'">'+use('roundButton')+
      (name==='hint'&&hint&&!hint.first?dot(0,0,34,url('lit')):'')+use('i-'+image)+progress+'</g></g>'+hit(53),action(name,labels[i]));
  });
  node('toolbar',bar);
}
function drawTray(){
  let out='';
  slots.forEach(({t,color,r,x},i)=>{
    const n=stock(i),available=n>0,sel=selected===i;
    const advice=hint?.t===t&&hint.take!==false&&slots.findIndex((s,k)=>s.t===t&&stock(k)>0)===i;
    const label=(t==='L'?(color==='blue'?'藍色':'紫色'):'')+names[t]+(n===Infinity?'，不限數量':available?'，還有 '+n+' 顆':'，點按試聽');
    const backing=sel||advice?dot(0,0,r+30,url('glow'),'none',0,'class="pulse"')+dot(0,0,r+6,'none','#fffac4',4,'class="pulse"'):
      available&&mode!==2?dot(0,0,r+29,url('glow'),'none',0,'opacity=".78"'):'';
    let badge='';
    if(n===Infinity){
      badge=at(r*.89,-r*.74,use('spark','fill="#fff6be" stroke="#b4762a" stroke-width="2"')+
        use('spark','fill="#fff5bc" transform="translate(10 -11) scale(.48)"'));
    }else if(n>0){
      badge=at(r*.76,r*.67,dot(0,2,16.4,'#ba833e','#885b30',2.25)+dot(0,0,16.4,url('paper'),'#89532c',2.3)+
        use('digit'+n,'transform="scale(.62)"'));
    }
    out+=at(x,rackY,backing+'<g class="press"><g id="sample-'+i+'">'+
      '<g transform="scale('+f(r/radius(t))+')">'+wheel(t,color,0,available?'tray':'sample')+'</g>'+
      badge+'</g></g>'+hit(r+21),action('slot-'+i,label)+' class="'+(available?'pick':'')+'" aria-pressed="'+sel+'"');
  });
  node('rack',out);
}
function drawFittings(){
  const drive=pegs[L.drive],goal=pegs[L.goal];
  keyY=drive.y;
  ax=goal?Math.max(1600-bx-130,goal.x+radius(parts[L.goal])+85):1600-bx-130;
  birdY=goal?clamp(goal.y+3,by+139,by+bh-97):CY;
  const shaft=rr(kx+27,keyY-9,drive.x-kx-29,24,8,'#9c6236',edge,3)+
    rr(kx+27,keyY-12,drive.x-kx-29,24,8,url('rod'),'#7c5027',2.6);
  let links=shaft;
  if(goal){
    const sy=goal.y,dist=ax-goal.x-36;
    links+=at(goal.x,sy,rr(0,-5,dist,21,8,'#965e2d','#815333',2.7)+
      rr(0,-10,dist,20,8,url('rod'),'#80532d',2.8)+
      rr(dist-58,-13,12,27,4,url('rod'),'#885830',2.4));
  }
  node('links',links);
  const indicator=()=>speedIndex===3?
    at(0,0,line('M-5-6V6M5-6V6','#fff2bc',5.6)):
    [0,1,2].map(j=>rr(-14+j*11,5-j*4,6,6+j*4,2.5,j<[2,3,1][speedIndex]?'#ffefaf':'#a46e3c')).join('');
  let controls=at(kx,keyY,
    '<g class="press"><g id="wind">'+use('keyHandle')+'</g>'+
    rr(18,-13,32,26,7,url('rod'),'#805329',3)+
    rr(43,-15,10,30,4,url('rod'),'#76492a',2.65)+
    line('M25-8H38','#fff4bb',3.1)+'</g>'+
    rr(-57,-90,129,180,49,'transparent','none',0,'class="hit"'),action('speed','發條，目前'+speedNames[speedIndex]))+
    at(kx,keyY+98,rr(-25,-14,50,31,14,'#94603a','#f3c18b',2.6)+
      rr(-24,-14,48,29,14,'none','#88552e',2)+indicator(),'id="tempo" class="art"');
  if(goal){
    let demand='';
    if(L.dir){
      const good=state.motion[L.goal]?.omega>0,wrong=state.motion[L.goal]?.omega<0;
      demand=at(0,75,dot(0,3,27,'#b58251',edge,2.6)+
        dot(0,0,26,wrong?'#ffa166':good?'#bee295':url('paper'),'#886038',3)+
        use('i-reset','transform="scale(.77)"'),wrong?'class="pulse"':'');
    }
    const tune=at(ax>1260?29:54,-102,use('papernotes','transform="rotate(-7) scale(.88)"'))+
      at(ax>1260?68:92,-137,use('papersingleNote','transform="rotate(13) scale(.75)"'));
    controls+=at(ax,birdY,'<g class="press">'+(won?dot(0,-21,140,url('glow'),'none',0,'class="pulse"'):'')+
      use('birdArch')+tune+
      '<g id="hop"><g id="bird">'+use('birdBody')+use('beak','id="beak"')+'</g></g>'+demand+'</g>'+
      rr(-93,-125,186,223,63,'transparent','none',0,'class="hit"'),action('bird','點小鳥唱歌'));
  }
  node('keyBird',controls);
  bird=$('bird');beak=$('beak');
}
function drawBoard(popId){
  let bare='',gears='',glows='';
  const byHeight=pegs.slice().sort((a,b)=>(state.motion[a.id]?.layer||0)-(state.motion[b.id]?.layer||0));
  for(const {id:i,x,y} of byHeight){
    const t=parts[i],bell=L.bell===i,blocked=L.blocks.includes(i);
    if(!t){
      let art=blocked?use('blocker'):use('woodPeg');
      if(bell)art=dot(0,0,60,url('glow'),'none',0,'class="pulse"')+dot(0,0,30,url('brass'),'#986325',3)+
        dot(0,0,25,'#fff1b0','#b87c34',2)+use('bell','transform="scale(1.2)"');
      bare+=at(x,y,'<g id="peg-'+i+'">'+art+'</g>'+hit(blocked?53:54),
        action('peg-'+i,blocked?'木擋塊':bell?'金鈴木釘':'第 '+(1+(i>>2))+' 排第 '+(i%4+1)+' 根木釘'));
      continue;
    }
    const a=state.motion[i],r=radius(t),spin=speeds[speedIndex]?a.omega:0;
    if(a.jammed)glows+=at(x,y,dot(0,0,r+13,'#f56d29','#fc763b',5,'opacity=".4"'),'class="pulse"');
    let paint=colors[i]||defColor[t];
    let cap=bell?dot(0,0,23,url('brass'),'#94591f',3)+dot(0,0,19,'#fff0b5')+use('bell'):use('pegCap');
    if(bell&&spin)cap=dot(0,0,40,url('glow'),'none',0,'class="pulse"')+cap;
    let art=wheel(t,paint,a.angle,'board',spin);
    if(i===L.goal&&!spin)art+=at(t==='L'?37:26,t==='L'?34:24,use('notes','fill="'+paints[paint][4]+'" opacity=".74" transform="scale('+(t==='L' ? .93 : .66)+')"'));
    if(a.layer)art=dot(2,9,r*.99,'#5a402d','none',0,'opacity=".12"')+art;
    art+='<ellipse cx="3" cy="6" rx="25" ry="24" fill="url(#shade)"/>'+cap;
    const label=(i===L.drive?'動力':i===L.goal?'小鳥':isFixed(i)?'固定':'移動或取下')+names[t];
    gears+=at(x,y,'<g id="piece-'+i+'"><g class="'+(i===popId?'pop':'')+'"><g class="'+(a.jammed?'jam':'')+'">'+art+'</g></g></g>'+hit(r+18),
      action('wheel-'+i,label)+' class="'+(!isFixed(i)?'pick':'')+'"');
  }
  node('marks',glows);node('pegs',bare);node('wheels',gears);
  moving=Object.keys(parts).map(i=>({i:Number(i),a:state.motion[i],rotors:Array.from($('piece-'+i).querySelectorAll('.rotor'))}));
  drawFittings();drawTray();drawToolbar();drawGuide();
}
function drawGuide(){
  let out='';
  if(hint){
    const {i,t,take}=hint;
    if(i==='key'){
      out=at(kx,keyY,dot(0,0,83,'none','#fff3a2',5,'stroke-dasharray="12 9" class="hint"'));
    }else if(i==='next'){
      out=at(540,80,dot(0,0,44,'none','#f2b144',4,'stroke-dasharray="8 10" class="hint"'));
    }else{
      const p=pegs[i],z=types[t],color=take===false?'#ff8359':'#fff0a0';
      const alpha=hint.first ? .87 : 1;
      const contour=use('face'+z,'fill="none" stroke="#985620" stroke-width="6" opacity=".38"')+
        use('face'+z,'fill="'+(take===false?'none':paints[defColor[t]][1])+'" fill-opacity=".16" stroke="'+color+'" stroke-width="3.8" stroke-dasharray="10 6" class="dash"')+
        (t==='MS'?use('face8','stroke="#fff4bf" stroke-dasharray="9 7" stroke-width="3" fill="none"'):'');
      const remove=dot(0,0,radius(t)+4,'none','#bf522e',7,'opacity=".7"')+
        dot(0,0,radius(t)+4,'none','#ffe9ad',4,'stroke-dasharray="10 6" class="dash"')+
        dot(0,0,21,'#f59b60','#a8532d',3)+line('M-8-8L8 8M8-8L-8 8','#fff2d1',5);
      out=at(p.x,p.y,'<g class="hint">'+(take===false?remove:contour)+'</g>','opacity="'+alpha+'"');
    }
  }
  node('guide',out);
}
function fixedColors(){
  const colors={};
  for(const i of Object.keys(L.fixed).map(Number)){
    const t=L.fixed[i];
    colors[i]=t==='M'?(i===L.drive?'sun':i===L.goal?'blue':'sage'):defColor[t];
  }
  return colors;
}
function initialize(){
  makeTimber();makePegs();makeWheels();makeIcons();makeFittings();
  validateGearBoard();
  const start=Math.max(0,parseInt(playStore.num)||0);
  loadLevel(diff==='hard'?1:0,start);
}
function syncDiffs(){
  const bar=document.getElementById('diffs');
  if(bar)bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.diff===diff)));
}
function chooseDiff(next){
  if(!DIFFS[next]||next===diff)return;
  diff=next;banks[diff]=[];
  loadLevel(next==='hard'?1:0,num+1);
  syncDiffs();
}
// A quiet wooden attack, a resonant body and a much shorter upper partial.
let audio=null,bus=null,noiseBuffer=null;
function wake(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  if(!audio){
    try{
      audio=new Context();
      const limit=audio.createDynamicsCompressor();
      limit.threshold.value=-16;limit.knee.value=15;limit.ratio.value=4;limit.attack.value=.004;limit.release.value=.16;
      bus=audio.createGain();bus.gain.value=muted?0:.65;
      bus.connect(limit);limit.connect(audio.destination);
      noiseBuffer=audio.createBuffer(1,Math.ceil(.055*audio.sampleRate),audio.sampleRate);
      const a=noiseBuffer.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    }catch{audio=null;return}
  }
  if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{});
}
function gainTo(v){
  if(!bus)return;
  bus.gain.cancelScheduledValues(audio.currentTime);
  bus.gain.setTargetAtTime(v,audio.currentTime,.012);
}
function tone(freq,len,amp,delay=0,end=freq){
  if(!audio||muted||quiet||document.hidden)return;
  const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
  o.frequency.setValueAtTime(freq,t);
  if(freq!==end)o.frequency.exponentialRampToValueAtTime(end,t+len*.69);
  g.gain.setValueAtTime(.00001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(.0001,amp),t+.005);
  g.gain.exponentialRampToValueAtTime(.00001,t+len);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.01);
  o.onended=()=>{o.disconnect();g.disconnect()};
}
function wood(frequency=480,volume=.15,delay=0){
  if(!audio||muted||quiet||document.hidden)return;
  const t=audio.currentTime+delay,n=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();
  n.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=frequency*3.1;filter.Q.value=1.65;
  g.gain.setValueAtTime(volume*.75,t);g.gain.exponentialRampToValueAtTime(.0001,t+.045);
  n.connect(filter);filter.connect(g);g.connect(bus);n.start(t);
  n.onended=()=>{n.disconnect();filter.disconnect();g.disconnect()};
  tone(frequency*1.09,.156,volume,delay,frequency*.93);
  tone(frequency*2.43,.086,.47*volume,delay,frequency*2.17);
}
function bonk(){wood(192,.21);tone(208,.22,.075,.035,115)}
function rattle(){[252,320,201,285].forEach((fr,i)=>wood(fr,.116-i*.012,i*.064))}
function chime(fr,amp=.12,wait=0,duration=1.05){
  tone(fr,duration,amp,wait);tone(fr*2.006,duration*.51,amp*.224,wait);
  tone(fr*3.023,duration*.19,amp*.092,wait);
}
function sample(t,i,amp=.115,alt=0){
  if(t==='M'){const fr=[392,440][(i+alt)%2];wood(fr,amp*.55);tone(fr,.51,amp*.85)}
  if(t==='S')chime([1046.5,1318.51][(i+alt)%2],amp*.76,0,.43);
  if(t==='L')chime(261.63,amp*1.08,0,1.34);
  if(t==='MS'){chime(523.25,amp*.82,0,.43);chime(783.99,amp*.7,.077,.47)}
}
function chirp(){
  tone(900,.16,.105,0,1568);tone(1175,.19,.09,.146,1975);
  tone(1790,.09,.022,.005,2870);
}
const tunes=[
  [523.25,659.25,783.99,1046.5,987.77,783.99,659.25,587.33],
  [523.25,783.99,659.25,783.99,880,1046.5,783.99,659.25],
  [659.25,783.99,880,1046.5,1318.51,1046.5,880,783.99]
];
function playNote(){
  const i=melodyIndex++%8,fr=tunes[(num+mode)%3][i];
  chime(fr,i%4===0 ? .116 : .095,0,.96);
  if(i%4===0)chime(i?196:261.63,.065,0,1.6);
  if(i%2===0)driftNote(ax-49,birdY-38,i%4===0);
}
let effects=[];
function effect(html,duration,fn){
  const el=document.createElementNS(NS,'g');
  el.innerHTML=html;$('particles').appendChild(el);
  effects.push({el,start:performance.now(),duration,fn});
}
function clearEffects(){
  effects=[];node('particles','');node('held','');node('feedback','');
}
function driftNote(x,y,pair=false){
  const sway=Math.random()*30;
  effect(use(pair?'papernotes':'papersingleNote'),1350,(el,u)=>{
    el.setAttribute('transform',tr(x-15-(52+sway)*u+10*Math.sin(u*8),y-124*u)+' rotate('+f(-14+20*Math.sin(5*u))+') scale('+f(.4+.55*u)+')');
    el.setAttribute('opacity',Math.min(1,(1-u)*3,u*10));
  });
}
function sparkle(x,y,r=38){
  if(reduce)return;
  for(let i=0;i<5;i++){
    const a=i*TAU/5+.5;
    effect(use('spark','fill="#fff9b3" stroke="#e7a237" stroke-width="1.4"'),510+i*24,(el,u)=>{
      const dist=r+u*36;
      el.setAttribute('transform',tr(x+Math.cos(a)*dist,y+Math.sin(a)*dist)+' scale('+f(Math.sin(Math.PI*u)*.88)+')');
    });
  }
}
function celebrate(){
  const colors=['#e47156','#ffcd4d','#9acc79','#75bde2','#bb95d8','#fff2b3'];
  for(let i=0;i<(reduce?8:49);i++){
    const x0=i%2?ax:pegs[L.drive].x, y0=i%2?birdY:keyY;
    const vx=(i%2?-1:1)*(Math.random()*643-113), vy=Math.random()*226+148;
    const spin=Math.random()*670,paint=colors[i%colors.length];
    effect(i%6===0?use('star','fill="'+paint+'" transform="scale(.51)"'):rr(-5,-8,10,16,2.4,paint,'#a6733e',.72),
      1520+Math.random()*800,(el,u)=>{
        el.setAttribute('transform',tr(x0+vx*u+24*Math.sin(u*7),y0-vy*Math.sin(u*Math.PI)+u*u*385)+' rotate('+f(spin*u)+') scale('+f(.4+.6*Math.abs(Math.sin(u*14)))+' 1)');
        el.setAttribute('opacity',Math.min(1,(1-u)*3));
      });
  }
}
function animateBack(t,color,p){
  const slot=slots.find(s=>s.color===color)||slots.find(s=>s.t===t);
  if(!slot||reduce)return;
  const target={x:slot.x,y:rackY};
  effect(wheel(t,color,0,'tray'),345,(el,u)=>{
    const q=1-(1-u)**3+Math.sin(2*Math.PI*u)*.035;
    el.setAttribute('transform',tr(p.x+(target.x-p.x)*q,p.y+(target.y-p.y)*q-66*Math.sin(Math.PI*u))+
      ' scale('+f(1-q*(1-slot.r/radius(t)))+')');
    el.setAttribute('opacity',Math.min(1,(1-u)*4));
  });
}
function showJam(){
  const pick=state.conflict.find(i=>!isFixed(i))??Object.keys(parts).map(Number).find(i=>state.motion[i].jammed&&!isFixed(i));
  return {i:pick,t:parts[pick],take:false};
}
function nextHint(){
  if(state.jammed){
    const answer=certificates.get(L)?.only;
    const i=Object.keys(parts).map(Number).find(j=>state.motion[j].jammed&&!isFixed(j)&&answer?.[j]!==parts[j]);
    return i===undefined?showJam():{i,t:parts[i],take:false};
  }
  if(!speeds[speedIndex])return {i:'key'};
  if(won)return {i:'next'};
  if(mode===2){
    for(const [i,t] of L.route){
      if(parts[i]&&parts[i]!==t)return {i,t:parts[i],take:false};
      if(!parts[i]&&!solve(pegs,{...parts,[i]:t},L.drive).collision.length)return {i,t};
    }
    for(const {id:i} of pegs)if(!parts[i]){
      for(const t of ['M','S','L','MS']){
        const s=solve(pegs,{...parts,[i]:t},L.drive);
        if(!s.collision.length&&s.motion[i].powered)return {i,t};
      }
    }
    const id=pegs.find(p=>!isFixed(p.id)&&parts[p.id]&&!state.motion[p.id].powered)?.id;
    return id!==undefined?{i:id,t:parts[id],take:false}:{i:'key'};
  }
  const wanted=certificates.get(L).only||{...L.fixed,...Object.fromEntries(L.route)};
  const remove=Object.keys(parts).map(Number).filter(i=>parts[i]!==wanted[i]);
  if(remove.length){
    const i=remove.find(k=>state.motion[k].jammed)??remove[0];
    return {i,t:parts[i],take:false};
  }
  const add=L.route.filter(([i,t])=>parts[i]!==t);
  const possible=add.filter(([i,t])=>{
    const s=solve(pegs,{...parts,[i]:t},L.drive);
    return !s.collision.length&&!s.jammed;
  });
  const [i,t]=possible.find(([id])=>pegs[id].near.some(j=>state.motion[j]?.powered))||possible[0]||add[0];
  return {i,t};
}
function refresh(id,quietly=false){
  const wasJammed=state?.jammed,lastWin=won,wasBell=state?.motion[L.bell]?.omega;
  const previous=state?.motion;
  state=solve(pegs,parts,L.drive,previous);
  // Removing the support under an elevated gear can lower it onto an
  // occupied layer. Return the loose piece, never a factory fitting.
  while(state.collision.length){
    const loose=state.collision[0].filter(i=>!isFixed(i));
    const i=loose.find(j=>previous?.[j]?.layer)??loose[0];
    if(i===undefined)break;
    animateBack(parts[i],colors[i],pegs[i]);
    delete parts[i];delete colors[i];
    state=solve(pegs,parts,L.drive,previous);
  }
  won=!!speeds[speedIndex]&&connected(L,state);
  hint=null;selected=-1;
  if(!quietly&&state.jammed&&!wasJammed)rattle();
  if(!quietly&&L.bell!==null&&state.motion[L.bell]?.omega&&!wasBell){
    chime(880,.12,.04);chime(1318.51,.075,.18);sparkle(pegs[L.bell].x,pegs[L.bell].y,53);
  }
  if(won&&!lastWin){
    completed.add(address());
    try{KPBStorage('gear-music-box').set('gearbox-stars-v1',JSON.stringify([...completed]))}catch{}
    melodyTime=.08;melodyIndex=0;
    if(!quietly)celebrate();
  }
  if(!mode&&!num&&!won)hint=nextHint();
  if(!speeds[speedIndex]&&connected(L,state))hint={i:'key'};
  drawBoard(id);
}
function loadLevel(nextMode,nextNum,reset=false){
  if(state&&!reset)saved.set(address(),{parts:{...parts},colors:{...colors}});
  clearEffects();lastTap={};state=null;won=false;
  mode=nextMode;num=nextNum;remember[mode]=num;
  if(mode===2)L=free;
  else{
    const bank=banks[diff];
    while(bank.length<=num)bank.push(makePuzzle(diff));
    L=bank[num];
  }
  pegs=diff==='hard'&&mode!==2?triangle:square;
  if(mode===2)pegs=square;
  if(mode!==2&&!certificates.get(L))certificates.set(L,auditLevel(L,pegs));
  if(reset)saved.delete(address());
  const old=saved.get(address());
  parts=old?{...old.parts}:{...L.fixed};
  colors=old?{...old.colors}:fixedColors();
  speedIndex=0;beat=0;refresh(null,true);
  if(mode!==2)savePlay();
  if(!reduce)animateClass($('wheels'),'slide');
}
function miniWheel(t,color,x,y,scale,angle=0){
  return at(x,y,'<g transform="scale('+scale+')">'+wheel(t,color,angle)+use('pegCap')+'</g>');
}
function cards(x,y,w,h){
  return shadow(x,y,w,h,46,12)+rr(x,y+10,w,h,46,url('edge'),edge,4)+
    rr(x,y,w,h,46,url('kraft'),edge,4)+rr(x+6,y+6,w-12,h-12,41,'none','#fff4d0',4)+
    rr(x+15,y+15,w-30,h-30,34,url('paper'),'#b68a5c',2.6)+
    rr(x+16,y+16,w-32,h-32,33,url('kraftDots'),'none',0,'opacity=".54"');
}
function closeButton(x,y){
  return at(x,y,'<g class="press"><g transform="scale(.77)">'+use('roundButton')+use('i-close')+'</g></g>'+hit(49),action('close','關閉'));
}
function helpCard(){
  let out=cards(141,64,1318,772)+text(800,153,'齒輪轉轉音樂盒',46,'text-anchor="middle" letter-spacing="3"')+
    closeButton(1390,132);
  out+=at(800,206,rr(-572,-30,1144,57,28,'#f4d798','#c48a4e',2)+
    text(0,8,'把有數字的齒輪拖到木釘上，或先點齒輪再點木釘。點一下裝好的齒輪就能收回。',25,'text-anchor="middle"'));
  const scale=.282;
  const diagrams=[
    at(-74,0,use('i-grid'))+use('i-hex')+at(74,0,use('i-music')),
    miniWheel('M','sun',-100,0,scale)+miniWheel('M','sage',-54,0,scale,Math.PI/12)+
      miniWheel('S','coral',-1,0,scale)+miniWheel('L','blue',45,0,scale,Math.PI/16)+miniWheel('MS','teal',112,0,.34),
    at(-56,0,use('keyHandle','transform="scale(.46)"')+rr(8,-7,29,14,4,url('rod'),edge,2))+
      at(48,5,use('birdBody','transform="scale(.65)"')+use('beak','transform="scale(.65)"')),
    dot(0,0,47,'#ed7b51','none',0,'opacity=".21"')+miniWheel('M','sun',0,-20,.24)+
      miniWheel('M','sage',-20,15,.24,Math.PI/12)+miniWheel('M','sun',20,15,.24,Math.PI/12)+
      line('M-46-16l-9 10 9 9-8 12M46-16l9 10-9 9 8 12','#b85e33',4.1),
    dot(0,0,34,url('kraft'),edge,2)+dot(0,0,30,url('paper'),'#e7ad3f',5,'stroke-dasharray="146 46" transform="rotate(-90)"')+
      use('i-reset','transform="scale(.79)"')
  ];
  const rules=[
    '左上切換：方格簡單、六角困難、音符自由音樂盒。',
    '同層需「中＋中」或「小＋大」才咬合；雙層「變速輪」可跨層切換快慢！',
    '接通右側小鳥音樂盒即過關奏樂；點黃銅發條可調整快慢或暫停。',
    '六角板若三顆齒輪互咬會卡住晃動，移開一顆改道就能轉囉！',
    '長按重置鈕 0.8 秒清空木板；點小鳥與裸木釘都有可愛音效。'
  ];
  for(let i=0;i<5;i++){
    const y=289+i*96;
    out+=at(343,y,diagrams[i])+text(511,y+9,rules[i],25);
    if(i<4)out+=line('M225 '+(y+48)+'H1375','#b2895b',1.65,'opacity=".48" stroke-dasharray="3 7"');
  }
  return out+at(248,767,use('bell'))+text(278,775,'有金鈴就要帶動金鈴，有箭頭就要配合轉向。',22)+
    at(793,767,use('i-music','transform="scale(.68)"'))+text(822,775,'自由模式可點一下試音，連點兩下收回齒輪。',22);
}
function levelCard(){
  let out=cards(340,198,920,504)+closeButton(1199,258)+
    at(656,278,use(diff==='hard'?'i-hex':'i-grid'))+text(826,292,DIFFS[diff].label,41,'text-anchor="middle" letter-spacing="5"');
  const from=Math.max(0,Math.max(num,banks[diff].length-1)-5);
  for(let k=0;k<6;k++){
    const j=from+k, done=completed.has(mode+'-'+j);
    out+=at(561+239*(k%3),401+171*(k>=3?1:0),
      (j===num?dot(0,0,98,url('glow'))+dot(0,0,77,'none','#d79435',4,'stroke-dasharray="6 9"'):'')+
      '<g class="press"><g transform="scale(1.42)">'+levelMedal(j,done)+'</g></g>'+hit(79),
      action('level-'+j,'第 '+(j+1)+' 關'+(done?'，已完成':'')));
  }
  if(banks[diff].every(l=>certificates.get(l)?.certified)){
    out+=at(800,660,dot(-142,0,12,'#74934d')+line('M-148 0l4 4 8-9','#fff1c5',3.7)+
      text(17,8,'已產生的關卡解法唯一',22,'text-anchor="middle"'));
  }
  return out;
}
function openModal(type){
  modal=type;
  helpFocus=document.activeElement;
  $('play').setAttribute('aria-hidden','true');$('play').inert=true;
  $('play').querySelectorAll('[tabindex]').forEach(el=>el.setAttribute('tabindex','-1'));
  $('overlay').setAttribute('role','dialog');
  $('overlay').setAttribute('aria-modal','true');
  $('overlay').setAttribute('aria-label',type==='help'?'齒輪轉轉音樂盒玩法':'選擇關卡');
  node('overlay',rr(-2000,-3200,5600,7300,0,'#472d1f','none',0,'opacity=".39" data-action="close"')+
    '<g class="slide">'+(type==='help'?helpCard():levelCard())+'</g>');
  $('overlay').querySelector('[role="button"]').focus({preventScroll:true});
}
function closeModal(){
  modal='';
  node('overlay','');
  for(const name of ['aria-modal','aria-label','role'])$('overlay').removeAttribute(name);
  $('play').removeAttribute('aria-hidden');$('play').inert=false;
  $('play').querySelectorAll('[tabindex]').forEach(el=>el.setAttribute('tabindex','0'));
  if(helpFocus?.isConnected&&helpFocus!==document.body)helpFocus.focus({preventScroll:true});
}
function optionAt(i,t,origin){
  if(i===null||i===undefined||L.blocks.includes(i)||(parts[i]&&origin!==i))return false;
  const draft={...parts};
  if(origin!==undefined)delete draft[origin];
  draft[i]=t;
  return solve(pegs,draft,L.drive).collision.length===0;
}
function insert(i,t,color,origin){
  if(origin!==undefined){
    delete parts[origin];delete colors[origin];
  }
  parts[i]=t;colors[i]=color;
  wood(513,.175);wood(329,.089,.042);
  refresh(i);
  if(!state.jammed)sparkle(pegs[i].x,pegs[i].y,Math.min(radius(t)*.72,56));
}
function takeOff(i){
  const t=parts[i],color=colors[i];
  delete parts[i];delete colors[i];
  wood(348,.127);refresh();
  animateBack(t,color,pegs[i]);
}
function flashRing(p,good,r){
  if(!p){node('feedback','');return}
  const col=good?'#fff6b1':'#ffd8a2';
  node('feedback',at(p.x,p.y,dot(0,0,r+7,good?'#ffd758':'#eb6441',good?'#df902b':'#c34829',8,'fill-opacity=".21"')+
    dot(0,0,r+7,'none',col,4.5)+dot(0,0,30,'none',col,3.3,'stroke-dasharray="6 7"')));
}
function tap(name){
  const [key,val]=name.split('-'),i=Number(val);
  if(modal&&key!=='close'&&key!=='level')return;
  switch(key){
    case 'mode':
      wood(490,.14);
      if(i===2){if(mode!==2)loadLevel(2,0)}
      else if(i===1){diff='hard';loadLevel(1,remember[1]||0);syncDiffs()}
      else {if(diff==='hard')diff='easy';loadLevel(0,remember[0]||0);syncDiffs()}
      break;
    case 'prev':case 'next':
      wood(key==='next'?618:441,.12);
      loadLevel(mode,key==='next'?num+1:Math.max(0,num-1));break;
    case 'help':case 'levels':
      wood(604,.1);openModal(key);break;
    case 'level':
      wood(615,.12);closeModal();loadLevel(mode,i);break;
    case 'close':wood(412,.1);closeModal();break;
    case 'hint':
      selected=-1;hint=nextHint();
      drawGuide();drawTray();drawToolbar();
      chime(659.25,.073);chime(880,.067,.11);
      if(hint.take===false)animateClass($('piece-'+hint.i),'shake');
      break;
    case 'sound':
      muted=!muted;gainTo(muted?0:.65);drawToolbar();
      if(!muted)chime(659.25,.103);
      break;
    case 'reset':
      wood(316,.11);animateClass($('icon-reset'),'shake');break;
    case 'speed':{
      const last=speedIndex;
      speedIndex=(speedIndex+1)%speeds.length;
      wood(430,.145);wood(654,.103,.065);wood(540,.093,.129);
      const oldHint=hint;
      refresh(null,true);
      if(oldHint&&oldHint.i!=='key'&&!won&&!hint){hint=oldHint;drawGuide();drawTray();drawToolbar()}
      if(last===3&&won)celebrate();
      animateClass($('wind'),'wound');break;
    }
    case 'bird':
      animateClass($('hop'),'hop');chirp();driftNote(ax-52,birdY-36,true);break;
    case 'slot':{
      const slot=slots[i];
      sample(slot.t,i,.146);
      if(stock(i)>0){
        selected=selected===i?-1:i;
        drawTray();
      }else{
        driftNote(slot.x,rackY-24,i%2===0);
      }
      animateClass($('sample-'+i),'pop');
      break;
    }
    case 'peg':{
      const p=pegs[i];
      if(L.blocks.includes(i)){bonk();animateClass($('peg-'+i),'shake');break}
      if(selected!==-1){
        const {t,color}=slots[selected];
        if(stock(selected)>0&&optionAt(i,t))insert(i,t,color);
        else{
          bonk();animateClass($('peg-'+i),'shake');
          effect(dot(0,0,42,'none','#f06e39',5),540,(el,u)=>{
            el.setAttribute('transform',tr(p.x,p.y)+' scale('+f(.65+u)+')');el.setAttribute('opacity',1-u);
          });
        }
      }else{
        if(L.bell===i)chime(987.77,.12);
        else wood([330,392,494,587][i%4]*[1.12,1,.88][i>>2],.187);
        animateClass($('peg-'+i),'pop');sparkle(p.x,p.y,19);
      }
      break;
    }
    case 'wheel':{
      const now=performance.now();
      if(!isFixed(i)&&(mode!==2||(lastTap.i===i&&now-lastTap.when<440))){
        lastTap={};takeOff(i);
      }else{
        lastTap={i,when:now};sample(parts[i],i,.147,beat++);animateClass($('piece-'+i),'pop');
        driftNote(pegs[i].x+24,pegs[i].y-25);
      }
      break;
    }
    case 'empty':
      if(selected!==-1){selected=-1;drawTray()}
      break;
  }
}
// Pointer coordinates are always converted through the SVG viewport transform.
function point(e){
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function nearest(p,limit=83){
  let id=null,dist=limit;
  for(const peg of pegs){
    const r=Math.hypot(p.x-peg.x,p.y-peg.y);
    if(r<dist){dist=r;id=peg.id}
  }
  return id;
}
function pointerDown(e){
  if(e.button!==0||drag||!e.isPrimary)return;
  e.preventDefault();wake();
  let el=e.target.closest('[data-action]'),p=point(e);
  let name=el?.dataset.action||'empty';
  if(!modal&&['wheel','peg','empty'].includes(name.split('-')[0])){
    // Prefer the nearest hub where two padded hit areas overlap.
    const i=nearest(p,81);
    if(i!==null&&(parts[i]||Math.hypot(p.x-pegs[i].x,p.y-pegs[i].y)<63)){
      name=(parts[i]?'wheel-':'peg-')+i;
      el=svg.querySelector('[data-action="'+name+'"]');
    }
  }
  svg.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,start:p,name,el,at:performance.now(),active:false};
  const [key,index]=name.split('-'),i=Number(index);
  if(key==='slot'&&stock(i)>0){
    drag.t=slots[i].t;drag.color=slots[i].color;drag.slot=i;
  }else if(key==='wheel'&&!isFixed(i)){
    drag.t=parts[i];drag.color=colors[i];drag.origin=i;
  }
  if(key==='reset')startReset(drag);
  el?.classList.add('down');
}
function startReset(g){
  const progress=$('progress');
  progress?.setAttribute('opacity',1);
  function tick(){
    if(drag!==g||g.cancelled||g.completed)return;
    const pct=Math.min(1,(performance.now()-g.at)/800);
    progress?.setAttribute('stroke-dasharray',f(pct*100)+' 101');
    if(pct<1)requestAnimationFrame(tick);else doReset(g);
  }
  requestAnimationFrame(tick);
}
function doReset(g){
  if(g.completed||g.cancelled)return;
  g.completed=true;loadLevel(mode,num,true);
  wood(510,.13);wood(365,.14,.077);sparkle(1403,80,30);
}
function lift(g){
  g.active=true;selected=-1;svg.classList.add('dragging');
  if(g.origin!==undefined){
    $('piece-'+g.origin).setAttribute('opacity','.19');
  }else{
    $('sample-'+g.slot).setAttribute('opacity','.39');
  }
  node('held','<g id="dragArt">'+wheel(g.t,g.color,0,'tray')+'</g>');
  wood(661,.062);
}
function dragTo(g,p){
  const id=nearest(p);
  const ok=id!==null&&optionAt(id,g.t,g.origin);
  const target=id!==null?pegs[id]:null;
  const x=p.x+(ok?(target.x-p.x)*.36:0),y=p.y+(ok?(target.y-p.y)*.36:-9);
  const item=$('dragArt');
  item.setAttribute('transform',tr(x,y)+' scale(1.035)');
  item.setAttribute('opacity',id===null?'.94':'.79');
  if(g.snap!==id){
    flashRing(target,ok,radius(g.t)+7);
    g.snap=id;
  }
}
function pointerMove(e){
  if(!drag||drag.id!==e.pointerId)return;
  const g=drag,p=point(e),dist=Math.hypot(p.x-g.start.x,p.y-g.start.y);
  if(g.t){
    if(!g.active&&dist>10)lift(g);
    if(g.active)dragTo(g,p);
  }else if(dist>58){
    g.cancelled=true;g.el?.classList.remove('down');
    if(g.name==='reset')$('progress')?.setAttribute('opacity',0);
  }
}
function release(g){
  drag=null;
  if(typeof g.id==='number'&&svg.hasPointerCapture(g.id))svg.releasePointerCapture(g.id);
  svg.classList.remove('dragging');g.el?.classList.remove('down');
  node('held','');node('feedback','');
  if(g.active){
    if(g.origin!==undefined)$('piece-'+g.origin)?.removeAttribute('opacity');
    if(g.slot!==undefined)$('sample-'+g.slot)?.removeAttribute('opacity');
  }
  $('progress')?.setAttribute('opacity',0);
}
function pointerUp(e){
  if(!drag||drag.id!==e.pointerId)return;
  const g=drag,p=point(e);
  if(!g.active&&g.t&&Math.hypot(p.x-g.start.x,p.y-g.start.y)>10)lift(g);
  release(g);
  if(g.completed||g.cancelled)return;
  if(g.name==='reset'&&performance.now()-g.at>=800){doReset(g);return}
  if(!g.active){tap(g.name);return}
  const id=nearest(p);
  if(id===g.origin){wood(466,.097);return}
  if(id!==null&&optionAt(id,g.t,g.origin)){
    insert(id,g.t,g.color,g.origin);return;
  }
  if(id!==null)bonk();else wood(296,.087);
  if(g.origin!==undefined){
    delete parts[g.origin];delete colors[g.origin];refresh();
  }else drawTray();
  animateBack(g.t,g.color,p);
}
function cancelDrag(){
  if(!drag)return;
  const g=drag;release(g);
  if(g.active)drawTray();
}
svg.addEventListener('pointerdown',pointerDown);
svg.addEventListener('pointermove',pointerMove);
svg.addEventListener('pointerup',pointerUp);
for(const event of ['pointercancel','lostpointercapture'])svg.addEventListener(event,e=>{
  if(drag?.id===e.pointerId)cancelDrag();
});
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('click',e=>{
  if(e.detail!==0||drag||e.pointerType)return;
  const name=e.target.closest('[data-action]')?.dataset.action;
  if(name){wake();tap(name)}
});
window.addEventListener('blur',cancelDrag);
document.addEventListener('visibilitychange',()=>{
  quiet=document.hidden;
  if(quiet)cancelDrag();
  gainTo(quiet||muted?0:.65);
  lastTime=performance.now();
});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(modal)closeModal();
    else{cancelDrag();hint=null;selected=-1;drawGuide();drawTray();drawToolbar()}
    return;
  }
  if(e.key==='Tab'&&modal){
    const items=Array.from($('overlay').querySelectorAll('[tabindex]'));e.preventDefault();
    items[(items.indexOf(document.activeElement)+(e.shiftKey?-1:1)+items.length)%items.length]?.focus();
    return;
  }
  if(e.repeat||drag||!['Enter',' '].includes(e.key))return;
  const el=document.activeElement,name=el?.dataset?.action;
  if(!name)return;
  e.preventDefault();wake();
  if(name==='reset'){
    drag={id:'keyboard',el,name,at:performance.now()};startReset(drag);return;
  }
  tap(name);
  if(!modal&&!el.isConnected){
    const alternate=name.startsWith('peg-')?name.replace('peg-','wheel-'):name.replace('wheel-','peg-');
    const target=svg.querySelector('[data-action="'+name+'"]')||svg.querySelector('[data-action="'+alternate+'"]');
    target?.focus({preventScroll:true});
  }
});
window.addEventListener('keyup',e=>{
  if(drag?.id!=='keyboard'||!['Enter',' '].includes(e.key))return;
  const g=drag;release(g);if(!g.completed)tap(g.name);
});
let lastTime=performance.now(),dance=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=clamp((now-lastTime)/1000,0,.07);
  lastTime=now;
  if(quiet||modal)return;
  const speed=speeds[speedIndex],step=speed*dt;
  if(speed&&!state.jammed){
    const count=Math.max(1,moving.filter(o=>o.a.powered).length);
    for(const {i,a,rotors} of moving){
      if(!a.omega)continue;
      const before=a.angle,after=before+a.omega*step;
      const offset=(i*.237)%1.5;
      if(Math.floor((before+offset)*4/TAU)!==Math.floor((after+offset)*4/TAU)){
        sample(parts[i],i,(won ? .028 : .065)/Math.sqrt(count),Math.floor((after+offset)*4/TAU)&1);
      }
      a.angle=after;
      const transform='rotate('+f((after*DEG)%360)+')';
      for(const el of rotors)el.setAttribute('transform',transform);
    }
    if(won&&bird){
      dance+=step*3.54;
      const u=Math.abs(Math.sin(dance));
      bird.setAttribute('transform',tr(0,-u*(reduce?2:10))+' rotate('+f(Math.sin(dance)*4)+')');
      beak?.setAttribute('transform','rotate('+f(-26*u)+' -45 -21)');
      melodyTime-=step;
      if(melodyTime<=0){melodyTime+=.366;playNote()}
    }
  }
  for(let i=effects.length-1;i>=0;i--){
    const {el,start,duration,fn}=effects[i];
    const t=clamp((now-start)/duration,0,1);
    if(t>=1){el.remove();effects.splice(i,1)}
    else fn(el,t);
  }
}
document.getElementById('diffs')?.addEventListener('click',e=>{const b=e.target.closest('[data-diff]');if(b)chooseDiff(b.dataset.diff)});
initialize();
syncDiffs();
requestAnimationFrame(frame);
})();
