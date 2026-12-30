'use strict';
(()=>{
const $=id=>document.getElementById(id),game=$('game'),sea=$('sea');
const ink='#6b4c35',brown='#5d4037',cream='#fffdf7',coral='#f4a287',gold='#fcd77f',mint='#8dd3b6';
const hues=['#e87a6d','#64b597','#5c9ad6','#e6b34b','#a18cd1'],levels=['簡單','普通','困難'];
const DIFFS=['easy','normal','hard'],LINES=[2,3,4],store=window.KPBStorage('bunny-fishing-lines');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return LINES[i>=0?i:0]}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const g=(c,a='')=>'<g '+a+'>'+c+'</g>';
const cls=(n,c)=>g(c,'class="'+n+'"');
const at=(x,y,c,k=1,r=0)=>g(c,`transform="translate(${x} ${y}) rotate(${r}) scale(${k})"`);
const draw=(c,w=2.65,col=ink)=>g(c,`stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const p=(d,c='none',a='')=>`<path d="${d}" fill="${c}" ${a}/>`;
const l=(d,c=ink,w=2.6,a='')=>p(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
const e=(x,y,rx,ry,c,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${a}/>`;
const dot=(x,y,r,c,a='')=>e(x,y,r,r,c,a);
const rect=(x,y,w,h,r,c,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`;
const txt=(x,y,s,z=28,c=ink,a='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="${c}" ${a}>${s}</text>`;
const btn=(a,label,c,props='')=>g(c,`role="button" tabindex="0" data-key="${a}" aria-label="${label}" ${props}`);
const area=(x,y,w,h,r=18)=>rect(x,y,w,h,r,'white','fill-opacity="0"')+rect(x,y,w,h,r,'none','class="focus"');
const def=(name,c)=>g(c,'id="'+name+'"');
const use=(name,x=0,y=0,k=1,r=0)=>`<use href="#${name}" xlink:href="#${name}" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"/>`;
const fill=id=>'url(#'+id+')',no='stroke="none"';
const grad=(id,cs)=>`<linearGradient id="${id}" x2="0" y2="1">${cs.map((c,i)=>`<stop offset="${i/(cs.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const shine=d=>l(d,'#fffef6',3.9,'opacity=".76"');
const shadow=(d,a=.16)=>p(d,'#96502d',`opacity="${a}" stroke="none"`);
const starShape='M0 -20Q2 -20 4 -16L9 -8 18 -6Q23 -6 19 -1L12 6 14 16Q15 21 10 19L0 14 -10 19Q-15 21 -14 16L-12 6 -19 -1Q-23 -6 -18 -6L-9 -8 -4 -16Q-2 -20 0 -20Z';
const base=grad('water',['#cbebf5','#aadeec','#9ed4e6','#8ecce1'])+grad('sand',['#f8d9ae','#f5e1be'])+grad('honey',['#ffee94','#ffc95b','#f4a546'])+grad('orange',['#ffb68d','#ee8261'])+grad('pink',['#ffc6c6','#f5949b'])+grad('fur',['#d7b497','#b4896e'])+grad('wicker',['#ffe1a0','#e8ad5f'])+grad('shell',['#ffe8cd','#fb9f8f'])+grad('aqua',['#b3e5f5','#6dbad9'])+`
<radialGradient id="halo"><stop stop-color="#fffcc9"/><stop offset=".52" stop-color="#ffe480" stop-opacity=".85"/><stop offset="1" stop-color="#ffd56b" stop-opacity="0"/></radialGradient>
<radialGradient id="ball" cx=".35" cy=".25" r=".8"><stop stop-color="#fff4c8"/><stop offset=".64" stop-color="#ffda6b"/><stop offset="1" stop-color="#f6b34f"/></radialGradient>
<pattern id="dots" width="27" height="27" patternUnits="userSpaceOnUse"><circle r="2.5" fill="#f3e8d6" cx="13" cy="13"/></pattern>
`+def('star',draw(p(starShape,fill('honey'))+shine('M-5 -6 -1 -13'),2.5,'#d19646'))+def('empty',draw(p(starShape,'#fbf0dd'),2.55,'#d6bfa2'))+def('spark',draw(p('M0 -14Q1 -2 11 0Q1 2 0 14Q-1 2 -11 0Q-1 -2 0 -14Z','#fff9d8'),1.3,'#edb04a'))+def('check',dot(0,0,20,'#68bc99','stroke="#fffef7" stroke-width="4"')+l('M-9 0 -2 7 10 -7','#fff',5))+def('bubble',dot(0,0,14,'#def9fb','fill-opacity=".36" stroke="#efffff" stroke-width="2.6"')+shine('M-8 -4Q-7 -7 -3 -8'))+def('pearl',dot(0,0,48,fill('halo'))+dot(0,0,24,fill('ball'),'stroke="#fffbde" stroke-width="3.6" fill-opacity=".93"')+shine('M-14 -7Q-12 -13 -5 -15')+dot(-16,0,2,'#fff'));
function eye(x,y,r=3.6){return e(x,y,r,r*1.28,'#593a2d',no)+dot(x+.7,y-1.2,r*.32,'#fff',no)}
function face(x,y,d,k=1){return at(x,y,eye(-d,0)+eye(d,0)+l('M-5 6Q0 13 5 6',ink,2.2)+e(-d-5,7,5.5,3.1,'#f28b79','opacity=".72" '+no)+e(d+5,7,5.5,3.1,'#f28b79','opacity=".72" '+no),k)}
const treasures=[
 ['草帽',()=>at(0,1,e(0,13,57,18,fill('wicker'))+l('M-47 12Q-40 28 10 25M41 12Q48 15 35 21','#c78e4d',1.6)+p('M-32 10Q-32 -33 0 -33Q32 -33 32 10Q3 23 -32 10Z',fill('wicker'))+l('M-26 -9Q-21 -3 -7 -3M-22 -15Q-12 -8 -4 -9M-14 -21 -22 -5M-8 -19 -16 -2M13 -16Q25 -17 28 -12M11 -10Q26 -10 29 -6M20 -18 19 0M25 -14 26 0M20 20 33 26M24 16 39 23M29 15 28 26M35 16 34 24','#c89151',1.22)+p('M-32 0Q-3 11 32 0V10Q3 23 -32 10Z','#ee8063')+shine('M-6 -27Q2 -30 10 -26'),1,12)],
 ['章魚',()=>p('M-22 2C-43 -33 -23 -53 0 -53C31 -53 39 -22 22 3C17 17 42 23 41 5C40 -10 56 -10 56 1Q49 -2 50 7C56 27 35 29 24 22C29 32 54 23 53 40C53 48 44 50 40 43Q50 40 39 37Q24 38 17 29C18 39 35 49 23 55Q13 59 11 48Q21 55 15 44Q4 36 0 27Q-5 39 -14 44Q-21 54 -11 48Q-14 60 -24 54Q-34 47 -17 29Q-25 38 -39 37Q-50 40 -40 43Q-46 51 -52 43C-61 23 -30 34 -24 22C-47 35 -55 16 -50 5Q-48 -2 -56 1C-56 -10 -40 -10 -41 5C-42 23 -17 17 -22 2Z',fill('orange'))+face(0,-6,13)+shine('M-22 -28Q-21 -38 -12 -42')+seq(2,s=>seq(3,j=>dot((s?1:-1)*(25+j*5),33+j*1.5,1.7,'#ffe7c4',no)))],
 ['小黃鴨',()=>p('M-31 4Q-54 -25 -29 -40C-5 -55 18 -22 -1 -1Q23 9 39 -7Q46 -13 48 -3Q57 42 10 43Q-35 47 -39 22Q-41 12 -31 4Z',fill('honey'))+p('M-37 -17Q-49 -14 -55 -20Q-57 -5 -38 -6Q-54 -5 -51 -2Q-47 4 -31 -8Z','#f39842')+eye(-24,-22,3.7)+p('M-9 13Q6 20 29 12Q22 23 29 20Q13 41 -6 29Q-12 26 -11 20','#ffcb55','stroke-width="2.2"')+shine('M-32 -31Q-27 -37 -20 -37')+e(-17,-12,6,3,'#f59b6c',no)],
 ['河豚',()=>p('M30 -6 51 -21Q61 1 50 21L31 7Z','#f8a35b')+p('M-31 -26 -32 -39 -20 -34Q-13 -40 -6 -39L0 -51 7 -38Q17 -37 22 -32L35 -39 33 -23Q45 -10 41 15L47 23 34 24Q30 32 21 36L21 46 9 41Q-3 45 -12 40L-25 44 -24 35Q-35 28 -40 17L-48 14 -42 5Q-45 -6 -40 -14L-46 -24Z',fill('honey'))+p('M-40 6Q-4 1 38 16Q30 40 -1 40Q-30 40 -40 6Z','#fff1cc',no)+eye(-26,-10,4.5)+p('M-39 -1Q-52 -7 -50 2Q-58 11 -40 9Z',coral)+p('M10 1Q26 -8 26 5Q23 16 10 9Z','#f4a25d')+seq(4,i=>dot([-11,5,19,-4][i],[-23,-15,-22,-4][i],3.5,'#d18d42',no))+shine('M-24 -23 -19 -27')],
 ['海星',()=>at(0,0,p(starShape,fill('orange'))+seq(5,i=>at(0,0,dot(0,-14,1.24,'#ffe9ae',no)+dot(0,-10,.83,'#ffe9ae',no),1,i*72)),2.52,-9)+face(0,0,12)],
 ['雨靴',()=>at(0,0,p('M-33 -32H9V4Q48 6 48 33L46 39H-33Z',fill('honey'))+rect(-38,-43,52,15,4,'#f0816c')+p('M-34 30H48Q52 44 33 44H-34Z','#ec7966')+shine('M-24 -19V17')+p('M-9 -3C-19 -16 -29 -4 -9 10C12 -5 1 -16 -9 -3Z','#ec7d71','stroke-width="2"'),1,-12)],
 ['海螺',()=>at(0,0,p('M-43 1Q-67 -17 -36 -22Q-40 -44 -17 -35Q0 -55 11 -35Q46 -43 36 -17Q64 -7 42 13L19 36Q21 51 0 43Q-23 51 -19 36Z',fill('shell'))+l('M-35 -21Q-31 4 -8 33M-17 -35 -3 32M10 -35 3 32M36 -17 10 33M-17 36Q0 31 18 36','#c27562',2.5)+shine('M-47 -10 -42 -14 M-9 -33 -7 -24 M21 -26 18 -18'),1,14)],
 ['漂流瓶',()=>at(0,0,rect(-10,-52,20,21,4,'#c79760')+p('M-12 -31V-19Q-27 -14 -27 -1V38Q-27 50 -14 50H14Q27 50 27 37V-1Q27 -14 12 -19V-31Z','#9fe0d5')+rect(-16,-38,32,10,4,'#7ec9c8')+rect(-20,1,40,35,5,'#ffebbc')+l('M-20 16H19','#da7f60',4)+dot(0,17,5,'#f39c6b')+shine('M-17 -6 -12 -10M-22 9V25'),1,26)],
 ['彩虹水壺',()=>l('M23 -13C63 -29 64 25 23 17',ink,12)+l('M23 -13C63 -29 64 25 23 17','#90cfab',6)+p('M-24 22 -53 -21 -45 -25 -19 0Z','#f4bc59')+p('M-59 -21 -63 -29 -42 -39 -37 -29Z','#f4ae51')+p('M-20 -8Q-22 -52 10 -47Q34 -44 25 -7Z','none','stroke-width="9"')+l('M-20 -8Q-22 -52 10 -47Q34 -44 25 -7','#83cba3',4)+rect(-26,-15,58,56,10,fill('aqua'))+rect(-29,-19,64,9,4,'#8bd2bd')+seq(3,i=>l(`M${-18+5*i} 24A${21-i*5} ${21-i*5} 0 0 1 ${24-5*i} 24`,['#ed8376','#ffe297','#77be8e'][i],5))]
];
const treasureDefs=treasures.map(([name,fn],i)=>def('loot'+i,draw(fn(),i===4?1.1:2.5))).join('');
// The same coordinate system drives geometry, touch projection and rendering.
const X=480,XE=1044,BX=437,TX=1141;
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),cross=(a,b,c,d)=>a*d-b*c;
const point=(x,y)=>({x,y});
const fixed=x=>Math.round(x*100)/100,xy=a=>fixed(a.x)+' '+fixed(a.y);
const lerp=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
function sampleLine(index,ys,swaps,loops){
 const first=point(X,ys[index]),points=[{...first,s:0}],step=(XE-X)/swaps.length;
 let lane=index,d='M'+xy(first),total=0;
 function curve(b,c,end,count){
  const a=points[points.length-1];
  d+='C'+xy(b)+' '+xy(c)+' '+xy(end);
  for(let j=1;j<=count;j++){
   const t=j/count,u=1-t,f=u**3,h=3*t*u*u,m=3*t*t*u,z=t**3;
   const v=point(f*a.x+h*b.x+m*c.x+z*end.x,f*a.y+h*b.y+m*c.y+z*end.y);
   total+=hypot(points[points.length-1],v);points.push({...v,s:total})
  }
 }
 for(let i=0;i<swaps.length;i++){
  const a=swaps[i],next=lane===a?a+1:lane===a+1?a:lane;
  const x=X+step*i,y=ys[lane],right=x+step,m=x+step/2;
  if(loops[i]===lane){
   const sign=lane===0?-1:1,w=Math.min(step*.29,48),r=w*.92;
   const pt=(dx,dy)=>point(m+dx,y+sign*dy);
   // Equal tangent directions on either side of each join. The two visits
   // to the neck are distinct samples with distinct cumulative lengths.
   curve(pt(-step*.27,0),pt(-17,14),pt(0,28),23);
   curve(pt(17,42),pt(w,48),pt(w,68),21);
   curve(pt(w,68+.5523*r),pt(.5523*w,68+r),pt(0,68+r),21);
   curve(pt(-.5523*w,68+r),pt(-w,68+.5523*r),pt(-w,68),21);
   curve(pt(-w,48),pt(-17,42),pt(0,28),21);
   curve(pt(17,14),pt(step*.27,0),pt(step*.5,0),23);
  }else{
   curve(point(x+step*.40,y),point(right-step*.40,ys[next]),point(right,ys[next]),lane===next?23:57);
  }
  lane=next
 }
 return {index,slot:lane,d,points,total}
}
function locate(line,s){
 const a=line.points;s=Math.max(0,Math.min(s,line.total));let low=0,high=a.length-1;
 while(high-low>1){const mid=(low+high)>>1;if(a[mid].s<=s)low=mid;else high=mid}
 return lerp(a[low],a[high],(s-a[low].s)/(a[high].s-a[low].s))
}
function piece(line,from,to,step=3){
 if(to<=from)return '';
 let d='M'+xy(locate(line,from));for(let s=from+step;s<to;s+=step)d+='L'+xy(locate(line,s));
 return d+'L'+xy(locate(line,to))
}
function inspect(lines,expected,loopCount){
 const segments=[],hits=[];
 for(const ln of lines){
  for(let i=1;i<ln.points.length;i++){
   const a=ln.points[i-1],b=ln.points[i];
   segments.push({a,b,id:ln.index,i,dx:b.x-a.x,dy:b.y-a.y,left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),top:Math.min(a.y,b.y),bottom:Math.max(a.y,b.y)})
  }
 }
 segments.sort((a,b)=>a.left-b.left);
 for(let j=0;j<segments.length;j++){
  const a=segments[j];
  for(let k=j+1;k<segments.length;k++){
   const b=segments[k];
   if(b.left>a.right+1e-7)break;
   if(b.top>a.bottom+1e-7||b.bottom<a.top-1e-7||(a.id===b.id&&Math.abs(a.i-b.i)<3))continue;
   const den=cross(a.dx,a.dy,b.dx,b.dy);if(Math.abs(den)<1e-9)continue;
   const dx=b.a.x-a.a.x,dy=b.a.y-a.a.y;
   const t=cross(dx,dy,b.dx,b.dy)/den,u=cross(dx,dy,a.dx,a.dy)/den;
   // Half-open segments count a crossing through a sample vertex once.
   if(t< -1e-7||t>=1-1e-7||u< -1e-7||u>=1-1e-7)continue;
   const h=lerp(a.a,a.b,t),angle=Math.atan2(Math.abs(den),Math.abs(a.dx*b.dx+a.dy*b.dy))*180/Math.PI;
   const pa={id:a.id,s:a.a.s+(a.b.s-a.a.s)*t},pb={id:b.id,s:b.a.s+(b.b.s-b.a.s)*u};
   const over=a.id===b.id?(pa.s>pb.s?pa:pb):((a.id<b.id)===(Math.floor((h.x-X)/((XE-X)/lines.length))%2===0)?pa:pb);
   hits.push({...h,angle,over,under:over===pa?pb:pa,self:a.id===b.id})
  }
 }
 let spacing=Infinity;
 for(let j=0;j<hits.length;j++)for(let k=j+1;k<hits.length;k++)spacing=Math.min(spacing,hypot(hits[j],hits[k]));
 const minAngle=Math.min(...hits.map(h=>h.angle));
 return {hits,minAngle,spacing,valid:hits.length===expected&&hits.filter(h=>h.self).length===loopCount&&minAngle>=35&&spacing>=36}
}
function braid(n,height,first=false,previous=''){
 const extra=height-900,top=[0,0,425,405,356][n]+extra*.20,bottom=[0,0,669,700,719][n]+extra*.78;
 const ys=Array.from({length:n},(_,i)=>top+(bottom-top)*i/(n-1));
 for(let attempt=0;attempt<36;attempt++){
  let swaps=Array.from({length:n},()=>Math.floor(Math.random()*(n-1)));
  if(first||attempt>=32)swaps=n===2?[0,0]:n===3?[0,1,0]:[0,2,1,0];
  if(n===3&&new Set(swaps).size!==2||n===4&&new Set(swaps).size!==3)continue;
  const loops=Array(n).fill(-1);
  if(n===3){
   const j=first?1:pick([0,1,1,1,2]);loops[j]=swaps[j]===1?0:2
  }
  if(n===4){
   const layers=[0,1,2,3],up=pick(layers.filter(i=>swaps[i]!==0)),down=pick(layers.filter(i=>swaps[i]!==2&&i!==up));
   loops[up]=0;loops[down]=3
  }
  const key=swaps.join('')+'|'+loops.join(',');
  if(attempt<25&&n>2&&key===previous)continue;
  const lines=ys.map((_,i)=>sampleLine(i,ys,swaps,loops));
  const report=inspect(lines,n+n-2,n-2);
  if(report.valid&&new Set(lines.map(q=>q.slot)).size===n)return {n,ys,swaps,loops,lines,report,key}
 }
 throw Error('釣魚線配置未通過檢查')
}
function project(ln,pos,sofar,travel){
 const upper=Math.min(ln.total,sofar+Math.max(49,Math.min(149,travel*1.7+24)));
 let best=sofar,cost=Infinity;
 for(let j=1;j<ln.points.length;j++){
  const a=ln.points[j-1],b=ln.points[j];if(b.s<sofar-4)continue;if(a.s>upper)break;
  const x=b.x-a.x,y=b.y-a.y;
  const u=Math.min(1,Math.max(0,((pos.x-a.x)*x+(pos.y-a.y)*y)/(x*x+y*y)));
  const v=lerp(a,b,u),s=a.s+(b.s-a.s)*u,dist=hypot(v,pos);
  const score=dist+.048*Math.max(0,s-sofar);
  if(dist<85&&score<cost){cost=score;best=s}
 }
 return Math.max(best,sofar)
}
/* Characters and scenery */
const bunny=draw(
 e(-54,45,14,13,'#fff8ee')+p('M-46 55Q-39 -26 -9 -16Q9 -17 23 48L28 62Z','#fff6e8')+
 p('M-45 41Q-42 0 -23 -12L8 -11Q20 1 25 36Q-6 52 -45 41Z',fill('honey'))+
 p('M-23 0Q-10 11 -2 12L-9 32Q-21 27 -29 19','#ffcf6d')+
 p('M-55 -66C-91 -98 -99 -156 -67 -143Q-43 -128 -31 -87Z','#fffbef')+
 p('M-46 -82Q-78 -139 -78 -122Q-76 -101 -56 -80Z','#ffc0ad',no)+
 p('M-26 -88C-39 -128 -29 -165 -12 -151Q7 -138 5 -79Z','#fff9ec')+
 p('M-18 -90Q-27 -133 -16 -139Q-6 -130 -6 -88Z','#ffc1ae',no)+
 p('M-49 -82C-35 -100 8 -101 26 -73C49 -37 25 -8 -12 -9C-55 -7 -68 -49 -49 -82Z','#fffaf0')+
 shadow('M-54 -63Q-56 -9 8 -15Q-13 -4 -40 -18Q-60 -29 -54 -63Z',.075)+eye(-20,-51,4.6)+eye(17,-56,4.6)+
 e(-29,-37,8.8,5.6,'#ffc3b1',no)+e(26,-43,7.1,5.4,'#ffc3b1',no)+
 p('M-2 -46L6 -47Q6 -43 3 -42Z',ink,'stroke-width="1.5"')+
 l('M-6 -39Q-4 -33 3 -38L3 -43M3 -38Q11 -33 12 -41',ink,2.2)+
 p('M14 7Q43 -10 51 2Q55 9 26 26L21 27Z','#fff8ed'),2.8);
const hull=draw(p('M-142 56Q-105 34 0 42Q114 45 142 31L151 41Q115 109 60 114H-101Q-128 111 -142 56Z','#e4935f')+p('M-132 56Q-99 42 -77 44L130 40Q20 86 -132 56Z','#ae6649')+p('M-140 59Q42 81 149 30Q134 100 83 113Q-17 124 -101 112Q-135 101 -140 59Z',fill('orange'))+l('M-133 79Q1 106 138 62M-124 98Q18 121 121 85','#d87651',2.6)+p('M-144 55Q24 79 149 28L146 42Q38 95 -141 67Z','#ffce8a')+l('M-130 59Q10 82 138 36','#ffe6ab',2.6)+shadow('M134 50Q103 107 48 113L95 110Q128 93 143 48Z'),3.2);
const otter=draw(
 p('M-74 129Q-80 31 -50 -2H53Q78 44 74 129Z',fill('fur'))+
 e(0,92,49,64,'#ffe9c7')+
 p('M-67 53Q-71 78 -41 99Q-22 108 -18 93Q-15 86 -31 70L-39 52M67 53Q71 78 41 99Q22 108 18 93Q15 86 31 70L39 52','#c49c7e')+
 l('M-33 99 -39 91M-27 96 -31 89M33 99 39 91M27 96 31 89',ink,1.8)+
 p('M52 19Q78 1 97 12Q86 29 66 26Q87 31 90 48Q60 49 52 19Z','#7bbbd5')+
 p('M-62 10Q0 -15 64 10L55 40 5 65Q-44 50 -59 34Z',fill('aqua'))+l('M26 45Q47 38 57 28','#518ba6',2)+
 dot(-63,-55,17,'#bc9476')+dot(63,-55,17,'#bc9476')+dot(-63,-55,9,'#90694f',no)+dot(63,-55,9,'#90694f',no)+
 p('M-73 -29C-73 -114 73 -114 73 -29Q81 29 0 31Q-81 29 -73 -29Z',fill('fur'))+
 p('M-71 -18C-53 -38 -38 -9 -24 -24Q0 -48 24 -24C38 -9 53 -38 71 -18Q72 26 0 28Q-69 27 -71 -18Z','#fff0d5',no)+
 eye(-34,-35,7)+eye(34,-35,7)+e(-50,-18,8,4,'#eda892',no)+e(50,-18,8,4,'#eda892',no)+
 p('M-13 -5Q-4 22 11 9L15 -5Z','#864b3b')+p('M-7 5Q0 -1 10 5Q2 18 -7 5Z','#ef887d','stroke-width="1.5"')+
 l('M-24 -9Q-16 2 0 -7L0 -16M0 -7Q17 3 24 -9',ink,3.5)+e(0,-24,13,9,'#60402f')+e(-4,-27,4,1.7,'#b88c71',no)+
 l('M-48 -15Q-73 -21 -89 -13M-48 -9Q-67 -9 -85 3M48 -15Q73 -21 89 -13M48 -9Q67 -9 85 3',ink,2.35),3.25);
const fish=draw(cls('tail',p('M-22 -2Q-51 -29 -37 0Q-50 30 -22 3Z',fill('pink')))+
 p('M-14 -12Q-24 -31 5 -18L12 -9M-12 13Q-18 28 6 16',coral)+
 p('M-26 0Q4 -35 37 0Q7 32 -26 0Z',fill('pink'))+
 p('M6 1Q-12 -11 -3 6Q1 10 6 5','#f48682','stroke-width="1.8"')+l('M18 -12Q10 0 19 11M30 4 36 1',ink,1.8)+eye(25,-3,2.15)+shine('M-10 -8 1 -12'),2.4);
const crab=draw(seq(2,j=>g(
 l('M23 5Q39 1 41 -16',ink,8)+l('M23 5Q39 1 41 -16','#df7253',4)+
 p('M36 -10Q56 -7 51 -29Q49 -39 36 -43L42 -25 30 -35Q24 -20 36 -10Z',fill('orange'))+
 l('M23 11 40 7 53 18M25 19 40 18 46 30M19 25 31 29 33 38',ink,6)+l('M23 11 40 7 53 18M25 19 40 18 46 30M19 25 31 29 33 38','#e67d5c',2.6)+l('M9 -3 12 -19')+eye(12,-18,3.8),j?'transform="scale(-1 1)"':''))+
 e(0,8,30,21,fill('orange'))+shine('M-19 1Q-14 -5 -5 -6')+l('M-6 11Q0 18 6 11',ink,2.15),2.5);
const buoy=draw(rect(-2.7,-33,5.4,23,2.6,'#ffd495')+dot(0,0,18,'#fffdf3')+p('M-18 0A18 18 0 0 1 18 0Q0 7 -18 0Z',fill('orange'))+shine('M-11 -7 -7 -11'),2.7);
const finger=draw(p('M31 50 4 11C-4 1 5 -5 11 2L32 23Q31 11 44 17Q46 8 56 14Q61 5 69 15Q98 47 70 69Q56 81 38 73L12 61Q4 47 18 49Z','#ffdcb6')+l('M33 22 39 30M44 17 50 25M56 14 61 20'),3);
$('defs').innerHTML=base+treasureDefs+def('bunny',bunny)+def('hull',hull)+def('otter',otter)+def('fish',fish)+def('crab',crab)+def('buoy',buoy)+def('finger',finger);
/* Round and presentation */
const circumference=2*Math.PI*50,initialColor=false;
let H=900,N=readDiff(),colorful=initialColor,muted=false,round=1,layout,loot,completed,misses,progress,selected=-1,drag=null,help=null,hold=null;
let crabX=871,interactive=false,celebrating=-1,notice='',noticeUntil=0,fx=[],air=[],flyFrame=0,lastTick=0,clockFrame=0,holdTimer=0;
const count=()=>completed.filter(Boolean).length;
const allDone=()=>count()===N;
const tint=i=>colorful?hues[i]:brown;
const posAt=slot=>point(TX,layout.ys[slot]);
const doneSlot=slot=>completed[layout.lines.findIndex(q=>q.slot===slot)];
const originY=()=>496+(H-900)*.47;
const control=(label,items,current,widths,selectedColor)=>{
 const total=widths.reduce((a,b)=>a+b)+18;let x=9;
 return rect(0,5,total,77,38,'#e8d6bd','opacity=".48"')+rect(0,0,total,77,38,'#fffefd','stroke="#dbc9b3" stroke-width="3"')+
 items.map((s,j)=>{
 const w=widths[j],cx=x+w/2;x+=w;
 return at(cx,38.5,btn(label+j,s,cls('press',(j===current?rect(-w/2,-29,w,58,29,selectedColor):'')+txt(0,11,s,30))+area(-w/2,-33,w,66,30),`aria-pressed="${j===current}"`))
 }).join('')
};
function tool(id,x,cap,icon){
 const reset=id==='reset';
 const button=cls('press',dot(0,4,46,'#dfcdb5','opacity=".5"')+dot(0,0,46,'#fffefd','stroke="#dbc8b1" stroke-width="3"')+icon);
 const ring=reset?`<circle id="resetRing" cx="0" cy="0" r="50" fill="none" stroke="#f19475" stroke-width="7" transform="rotate(-90)" stroke-dasharray="${circumference}" stroke-dashoffset="${circumference}"/>`:'';
 return at(x,91,btn(id,reset?'按住零點八秒重置':cap,button+ring+txt(0,84,cap,26)+area(-51,-54,102,148,31)+(reset?txt(0,112,'按住 0.8 秒',19,'#96765e'):'')));
}
function stars(){
 return seq(N,j=>at(255+42*j,152,cls('progressStar'+(j<count()?' filled':'')+(j===count()-1&&celebrating!==-1?' newStar':''),use(j<count()?'star':'empty',0,0,.84))))
}
function header(){
 const iconSound=p('M-22 -8H-13L0 -19V19L-13 8H-22Z',ink,'stroke="'+ink+'" stroke-linejoin="round" stroke-width="3"')+l(muted?'M9 -7 22 7 M9 7 22 -7':'M9 -9Q19 0 9 9M17 -17Q33 0 17 17',ink,4.5);
 const hint=l('M-13 -13C-10 -34 24 -26 14 -8C10 -2 0 -3 0 8',ink,7)+dot(0,21,4.5,ink);
 const reset=l('M18 -8A21 21 0 1 0 19 9M18 -21V-7H4',ink,5.5);
 return rect(45,46,437,155,28,'#e4d6c3','opacity=".43"')+rect(45,40,437,155,28,'#fffefd','stroke="#dbc8b1" stroke-width="3"')+
 txt(263,109,'小兔釣魚線牽牽樂',43,ink,'letter-spacing="1"')+rect(76,130,140,43,22,'#f5eadc')+txt(146,161,levels[N-2]+' '+N+' 條',25)+def('progressStars',stars())+
 at(523,79,control('diffPlaque',['目前難度'+levels[N-2]+'，點一下選擇難度'],0,[160],gold).replace('>'+('目前難度'+levels[N-2]+'，點一下選擇難度')+'<','>'+levels[N-2]+'<'))+at(883,79,control('line',['同色線','彩色線'],Number(colorful),[126,126],coral))+
 tool('sound',1231,muted?'靜音':'音效',iconSound)+tool('hint',1365,'提示',hint)+tool('reset',1499,'重置',reset)
}
function guide(){
 const x=1417,bottom=H-42,y=bottom-205;
 const msg=message();
 const panel=draw(p('M-107 -63H107Q136 -63 136 -35V26Q136 52 107 52H-55L-61 79 -91 52H-107Q-136 52 -136 26V-35Q-136 -63 -107 -63Z','#fffefd'),3.2,'#d8c6af');
 const label=at(x,y-164,panel+def('words',txt(0,-17,msg[0],26)+txt(0,23,msg[1],26)));
 const next=allDone()?at(x,y-298,btn('next','下一輪',cls('party',cls('press',rect(-117,-32,234,75,36,'#d99553')+rect(-117,-38,234,74,36,fill('honey'),'stroke="#c48440" stroke-width="3"')+txt(-13,10,'下一輪',32)+l('M59 -11 71 0 59 11',ink,5)))+area(-124,-43,248,90,40))):'';
 const progress=at(x,bottom-33,rect(-127,-31,254,66,33,'#e0ceb5','opacity=".55"')+rect(-127,-34,254,66,33,'#fffefd','stroke="#dac5ab" stroke-width="3"')+txt(0,10,'已釣到 '+count()+'/'+N+' 個',30,ink,'id="catchCount"'));
 return next+at(x,y+8,btn('otter','小水獺',def('otterMove',cls('breath',use('otter',0,0,1.14)))+area(-111,-102,222,218,50)))+label+progress
}
function message(){
 if(allDone())return ['全部釣到了！','再玩一輪吧！'];
 if(notice)return notice;
 if(selected>=0)return ['沿著這條線滑，','或點右邊的寶物。'];
 if(count())return ['再選一個浮標，','繼續找寶物吧！'];
 return ['從左邊浮標出發，','沿著線滑滑看！']
}
function updateWords(){
 const s=message();$('words').innerHTML=txt(0,-17,s[0],26)+txt(0,23,s[1],26);$('say').textContent=s.join('')+' 已釣到 '+count()+' 個。'
}
function say(lines,ms=1650){notice=lines;noticeUntil=performance.now()+ms;updateWords();request()}
function ripples(x,y,k=1){
 return at(x,y,cls('waterShine',l('M-28 -5Q-48 2 -20 8M26 -5Q46 2 24 7M-11 9Q-2 12 10 9','#edffff',3.5,'opacity=".73"')),k)
}
function bay(){
 const end=H-43,water=222,mid=originY();
 const seaFloor=`M45 ${end-61}Q200 ${end-93} 417 ${end-55}T813 ${end-57}T1247 ${end-51}V${end+10}H45Z`;
 const waves='M30 286'+seq(10,j=>`q32 ${j%2?14:-14} 64 0q32 ${j%2?-14:14} 64 0`)+'V'+H+'H30Z';
 const shineMarks=seq(11,i=>at(89+((i*337)%1120),256+((i*19)%43),l('M-15 0Q-3 4 16 0','#fff',3.7,'opacity=".4"'),.55+i%3*.23));
 const waterBody=rect(45,water,1202,end-water,35,'#d3eff6')+p(waves,fill('water'))+shineMarks+
 seq(8,j=>{let y=302+(j*59)%144;return use('bubble',87+(j*41)%254,y,.27+j%3*.12)})+
 p(seaFloor,fill('sand'))+seq(27,i=>e(85+(i*177)%1125,end-10-(i*37)%25,1.8+i%3,1+i%2,'#dcae7c','opacity=".53"'))+
 seq(2,i=>at(i?1192:91,end-28,draw(p('M0 0Q-36 -21 -29 -48Q-9 -41 0 0Q-9 -66 4 -72Q19 -53 5 -1Q11 -41 35 -47Q32 -17 7 1Z','#8fc4a6')+l('M1 -4 4 -51M9 -4 25 -32M-4 -5 -22 -36','#6aa88d',2.2),2,'#73ae9b'),.74,i?14:-10));
 const down=layout.loops.findIndex(n=>n===N-1);
 crabX=871;if(down>=0&&Math.abs(X+(down+.5)*(XE-X)/N-crabX)<146)crabX=647;
 const fishies=at(211,mid+195,btn('fish','粉紅小魚',def('fishMove',cls('swim',use('fish',0,0,1.04,-4)+use('fish',85,37,.78,5)))+area(-52,-39,184,108,38)));
 const crabBtn=at(crabX,end-46,btn('crab','小螃蟹',e(0,30,58,10,'#c17c49','opacity=".21"')+def('crabMove',use('crab',0,0,.98))+area(-64,-48,128,94,26)));
 return `<clipPath id="bayMask">${rect(45,water,1202,end-water,35,'white')}</clipPath>`+g(waterBody,'clip-path="url(#bayMask)"')+fishies+crabBtn
}
function leaders(){
 const y=originY()+13;
 return layout.ys.map((b,i)=>({x:BX,y:b-63,end:b,sx:255,sy:y,cy:(b-63+y)/2-89-(H-900)*.093}))
}
function boat(){
 const y=originY(),x=210;
 const boatRipple=l(`M67 ${y+108}q18 -12 46 -7M316 ${y+107}q52 -7 56 6M105 ${y+114}q39 -10 76 1t82 -1t70 0M138 ${y+129}q37 5 60 1M248 ${y+124}q18 4 37 -1`,'#e3f9ff',4,'opacity=".78"');
 const rack=leaders().map((a,i)=>{
  const d=`M${a.sx} ${a.sy}Q${(a.sx+a.x)/2} ${a.cy} ${a.x} ${a.y}`;
  return def('rod'+i,l(d,ink,7)+l(d,'#bc8453',3.1)+dot(a.x,a.y,3.6,brown))
 }).join('');
 const arms=at(210,y,draw(l('M26 37 57 0',ink,13)+l('M26 37 57 0','#af784b',7)+p('M-12 14Q16 25 32 6Q41 -2 47 9Q52 21 25 28Q3 34 -18 24Z','#fff9ee')+p('M-21 5 -2 15 -9 32 -30 22','#ffd171')+e(53,1,7,9,cream)+dot(56,25,11,'#bfc6c6')+dot(56,25,4,'#948077'),2.7));
 return boatRipple+at(x,y,g(use('hull'),'transform="translate(-12 0) scale(.9 1)"'))+at(x,y,def('bunnyMove',use('bunny')))+at(x-12,y,g(draw(p('M-141 57Q30 80 149 28L146 42Q38 95 -141 67Z','#ffce8a'),3),'transform="scale(.9 1)"'))+rack+arms+
 leaders().map(a=>l(`M${a.x} ${a.y}V${a.end-21}`,brown,2.45)).join('')
}
function wires(){
 const hit=layout.report.hits;
 const strokes=layout.lines.map((q,i)=>l(q.d,tint(i),6.6,`id="wire${i}" opacity="${completed[i] ? .24 : 1}"`)).join('');
 const bridges=hit.map(h=>{
  const {id,s}=completed[h.over.id]&&!completed[h.under.id]?h.under:h.over,ln=layout.lines[id],span=Math.max(14,12/Math.sin(h.angle*Math.PI/180)),d=piece(ln,s-span,s+span,1.8);

  return l(d,'#b9e3f0',14)+l(d,tint(id),6.6,`opacity="${completed[id] ? .24 : 1}"`)
 }).join('');
 const anchors=layout.lines.map((q,i)=>g(dot(X,layout.ys[i],9.2,tint(i))+dot(XE,layout.ys[q.slot],9.2,tint(i)),`opacity="${completed[i] ? .36 : 1}"`)).join('');
 return strokes+bridges+anchors;
}
function bobbers(){
 return layout.ys.map((y,i)=>{
  const on=selected===i,done=completed[i];
  const effect=on?dot(0,0,47,fill('halo'))+cls('ringlet',dot(0,0,29,'none','stroke="#fff7ce" stroke-width="4"')):'';
  return at(BX,y,btn('start'+i,'第'+(i+1)+'個浮標'+(done?'，已釣到':''),ripples(0,13,.91)+effect+cls('bob',use('buoy')+(colorful?dot(0,-7,6,tint(i),'stroke="#fff" stroke-width="2"'):''))+area(-46,-47,118,94,42),`class="${done?'landed done':''}" aria-pressed="${on}" aria-disabled="${done}"`))
 }).join('')
}
function gifts(){
 const scale=N===4 ? .94 : 1.09,hitH=154;
 return layout.ys.map((y,j)=>{
  const done=doneSlot(j),id=loot[j];
  return at(TX,y,btn('target'+j,treasures[id][0]+(done?'，已釣到':''),ripples(0,38*scale,1.44*scale)+def('gift'+j,cls('gift',use('loot'+id,0,0,scale)))+(done?at(49,-33,cls('tick',use('check'))):'')+area(-94,-hitH/2,188,hitH,38),`class="${done?'done':''} ${j===celebrating?'caught':''}" aria-disabled="${done}"`))
 }).join('')
}
function tutorial(){
 if(interactive||allDone())return '';
 const y=layout.ys[0];
 return at(BX,y,cls('ringlet',dot(0,0,32,'none','stroke="#fff4bb" stroke-width="5"'))+cls('loopHand',use('finger',8,8,.78)))
}
function sync(){
 $('lines').innerHTML=wires();$('floaters').innerHTML=bobbers();$('gifts').innerHTML=gifts();
 $('progressStars').innerHTML=stars();$('guide').innerHTML=guide();$('coach').innerHTML=tutorial();updateWords()
}
function paintAll(){
 $('paper').innerHTML=rect(0,0,1600,H,0,cream)+rect(0,0,1600,H,0,fill('dots'));
 $('hud').innerHTML=header();$('bay').innerHTML=bay();$('rods').innerHTML=boat();
 sync()
}
/* Sound effects */
let audio,master;
function unlock(){
 try{
  if(!audio){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   audio=new Audio();master=audio.createGain();master.gain.value=muted?0:.42;master.connect(audio.destination)
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch(e){}
}
function tone(f,dur=.21,end=f,vol=.18,delay=0,type='sine'){
 if(!audio||!master||muted)return;
 const t=audio.currentTime+delay,v=audio.createGain(),src=audio.createOscillator();
 src.type=type;src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(end,t+dur);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.011);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
 src.connect(v);v.connect(master);src.start(t);src.stop(t+dur+.02)
}
function bell(f,t=0){tone(f,.44,f,.21,t);tone(f*3,.093,f*3,.042,t)}
function catchSound(){
 for(let i=0;i<4;i++)tone(310+i*64,.062,170,.115,i*.039,'triangle');
 for(let i=0;i<8;i++)tone(340+Math.random()*330,.13,800+Math.random()*340,.058,.085+i*.022);
 [523.25,659.25,783.99].forEach((f,i)=>bell(f,.16+i*.132));
 if(allDone())[659.25,880,987.77,1318.51].forEach((f,i)=>bell(f,.73+i*.14))
}
/* Feedback and animation */
function bump(el,name){
 if(!el)return;
 el.classList.remove(name);el.getBoundingClientRect();el.classList.add(name)
}
function burst(o,n=15){
 const t=performance.now();
 for(let j=0;j<n;j++){
  let v=(j/n-.5)*2.54;
  fx.push({o,t:t+Math.random()*110,dur:630+Math.random()*370,vx:Math.sin(v)*(75+Math.random()*90),vy:-Math.cos(v)*(155+Math.random()*170),type:j%4===0?'spark':'bubble',k:.3+Math.random()*.62})
 }
 request()
}
function celebrate(){
 const colors=['#f7bd4a','#f38472','#85c7b4','#7faadd','#c8a0d6'];
 const now=performance.now();
 for(let i=0;i<64;i++){
  fx.push({party:true,o:point(Math.random()*1600,-34),vx:Math.random()*200-100,vy:H+80,t:now+Math.random()*585,dur:1510+Math.random()*1060,k:Math.random()*.6+.57,c:pick(colors),type:i%5?'confetti':'star'})
 }
 request()
}
let airId=0;
function bubbles(x,y){
 const t=performance.now();
 air=air.slice(-8);
 for(let i=0;i<5;i++)air.push({id:airId++,x:x+(Math.random()-.5)*108,y:y-15,k:.91+Math.random()*.67,t:t+i*144,dur:3000+Math.random()*1400});
 tone(372,.17,790,.15);tone(492,.19,880,.14,.12);request()
}
function popBubble(id){
 const i=air.findIndex(a=>a.id===id);if(i<0)return;
 const a=air.splice(i,1)[0];tone(580,.13,1290,.14);burst(point(a.px,a.py),5);request()
}
function renderFx(t){
 let spl='',rain='',bubble='';
 fx=fx.filter(q=>t<q.t+q.dur);
 for(const a of fx){
  const u=(t-a.t)/a.dur;if(u<0)continue;
  const c=a.type==='confetti'?rect(-5,-10,10,20,3,a.c):use(a.type,0,0,a.type==='star' ? .56 : 1);
  const item=at(a.o.x+a.vx*u,a.o.y+a.vy*u+(a.party?0:245*u*u),g(c,'opacity="'+Math.min(1,(1-u)*3)+'"'),a.k,a.party?u*610:u*80);
  if(a.party)rain+=item;else spl+=item
 }
 air=air.filter(a=>t<a.t+a.dur);
 for(const a of air){
  const u=(t-a.t)/a.dur;if(u<0)continue;
  a.px=a.x+19*Math.sin(8*u+a.id);a.py=a.y-230*u;
  if(a.py<260)continue;
  bubble+=at(a.px,a.py,g(use('bubble',0,0,a.k)+dot(0,0,27,'white','fill-opacity="0"'),`data-key="pop${a.id}" cursor="pointer" opacity="${Math.min(1,(1-u)*4)}"`))
 }
 $('splash').innerHTML=spl;$('confetti').innerHTML=rain;$('bubbles').innerHTML=bubble
}
function request(){if(!flyFrame)flyFrame=requestAnimationFrame(frame)}
function frame(t){
 flyFrame=0;let overlay='';
 if(notice&&t>=noticeUntil){notice='';updateWords()}
 if(selected>=0){
  const q=layout.lines[selected],s=progress[selected]||0,pt=locate(q,s);
  if(s>2)overlay+=l(piece(q,0,s,3.4),'#ffbd45',10,'opacity=".85"')+l(piece(q,0,s,3.4),'#fff0a8',4);
  overlay+=use('pearl',pt.x,pt.y,s===0 ? .79 : 1)
 }
 if(help){
  const {id,start}=help,q=layout.lines[id],u=Math.max(0,(t-start)/Math.min(3910,q.total*3.38));
  if(u<1.12&&!completed[id]){
   const s=Math.min(1,u)*q.total,pt=locate(q,s),tail=piece(q,Math.max(0,s-117),s);
   if(tail)overlay+=l(tail,'#ffdf71',17,'opacity=".58"')+l(tail,'#fffaab',7);
   overlay+=use('pearl',pt.x,pt.y,.76);
   if(u>.92)overlay+=dot(TX,layout.ys[q.slot],60,'none','stroke="#ffea83" stroke-width="7" opacity=".89"')
  }else help=null
 }
 $('motion').innerHTML=overlay;
 if(fx.length||air.length||$('bubbles').firstChild||$('splash').firstChild||$('confetti').firstChild)renderFx(t);
 if(help||fx.length||air.length||notice)request()
}
function hint(id=selected){
 if(allDone()){bump($('guide').querySelector('.party'),'party');return}
 if(id<0||completed[id])id=completed.findIndex(v=>!v);
 interactive=true;$('coach').innerHTML='';
 help={id,start:performance.now()};bump($('rod'+id),'reel');bump($('bunnyMove'),'wiggle');
 [784,988,1175,1568].forEach((f,i)=>tone(f,.36,f,.13,i*.078));
 say(['看金色泡泡，','跟著它走一遍！'],2600);request()
}
function select(i){
 if(completed[i])return;
 selected=i;interactive=true;notice='';help=null;
 $('coach').innerHTML='';$('floaters').innerHTML=bobbers();updateWords();tone(418,.19,660,.124);request()
}
function land(i){
 if(i<0||completed[i])return;
 const q=layout.lines[i];completed[i]=true;progress[i]=q.total;
 selected=-1;drag=null;help=null;celebrating=q.slot;notice='';
 sync();$('motion').innerHTML='';catchSound();burst(posAt(q.slot),21);bump($('otterMove'),'wag');
 if(!allDone())say(['釣到'+treasures[loot[q.slot]][0]+'了！','再來找下一個！'],2100);
 else{celebrate();burst(point(659,H*.69),28)}
}
function attempt(j){
 if(doneSlot(j))return;
 if(selected<0){say(['先點左邊的浮標，','再來找寶物！']);return}
 if(layout.lines[selected].slot===j){land(selected);return}
 tone(269,.32,125,.25);tone(152,.15,250,.12,.075);
 bump($('gift'+j),'wiggle');misses[selected]++;
 if(misses[selected]>=2){misses[selected]=0;hint(selected)}
 else say(['再看一看，','這條線通到哪裡？'])
}
function slide(pos){
 if(!drag||drag.i!==selected)return;
 const q=layout.lines[selected],i=selected;
 const distance=hypot(pos,drag.prev),old=progress[i];
 drag.prev=pos;drag.moved=drag.moved||hypot(pos,drag.start)>8;
 if(!drag.moved)return;
 const s=project(q,pos,old,distance);progress[i]=s;
 if(s>old+.2){
  if(performance.now()-lastTick>114){const f=320+480*s/q.total;tone(f,.12,f*1.32,.074);lastTick=performance.now()}
  request()
 }
 if(s>q.total-16&&hypot(pos,point(XE,layout.ys[q.slot]))<63)land(i)
}
function rodAt(pos){
 let id=-1,dist=Infinity;
 for(let i=0;i<N;i++){
  if(completed[i])continue;
  const y=layout.ys[i];
  if(pos.x>=BX-50&&pos.x<=X+39&&Math.abs(pos.y-y)<55&&Math.abs(pos.y-y)<dist){id=i;dist=Math.abs(pos.y-y)}
 }
 if(id>=0)return id;
 if(selected>=0&&hypot(pos,locate(layout.lines[selected],progress[selected]))<53)return selected;
 return -1
}
function targetAt(pt){
 if(pt.x<TX-96||pt.x>TX+96)return -1;
 let best=78,j=-1;
 layout.ys.forEach((y,i)=>{if(Math.abs(pt.y-y)<best){best=Math.abs(pt.y-y);j=i}});
 return j
}
function startTrace(i,id,pos){
 if(completed[i]||drag)return;
 select(i);drag={i,id,prev:pos,start:pos,moved:false}
}
function finishTrace(pos,cancel=false){
 if(!drag)return;
 if(!cancel)slide(pos);
 if(!drag)return;
 const d=drag;drag=null;
 if(!cancel&&d.moved){
  const j=targetAt(pos);
  if(j>=0)attempt(j);
  else if(progress[d.i]>15)say(['按住金色泡泡，','就能接著滑喔！'])
 }
}
function fresh(first=false){
 cancelReset();drag=null;help=null;selected=-1;celebrating=-1;notice='';interactive=!first;
 fx=[];air=[];['motion','splash','confetti','bubbles'].forEach(k=>$(k).innerHTML='');
 layout=braid(N,H,first,layout?.key);
 const prev=loot?.join();loot=first?Array.from({length:N},(_,i)=>i):shuffle(treasures.map((_,i)=>i)).slice(0,N);
 if(!first&&loot.join()===prev)loot.reverse();
 completed=Array(N).fill(false);progress=Array(N).fill(0);misses=Array(N).fill(0);paintAll()
}
function adapt(first=false){
 const rect=game.getBoundingClientRect(),h=Math.min(1200,Math.max(900,Math.round(1600*rect.height/Math.max(1,rect.width))));
 if(first||!layout){
  H=h;game.setAttribute('viewBox','0 0 1600 '+H);fresh(true);return
 }
 cancelReset();drag=null;
 if(h===H)return;
 const ratios=layout.lines.map((q,i)=>progress[i]/q.total);
 H=h;game.setAttribute('viewBox','0 0 1600 '+H);
 const extra=H-900,t=[0,0,425,405,356][N]+extra*.20,b=[0,0,669,700,719][N]+extra*.78;
 layout.ys=Array.from({length:N},(_,i)=>t+(b-t)*i/(N-1));
 layout.lines=layout.ys.map((_,i)=>sampleLine(i,layout.ys,layout.swaps,layout.loops));layout.report=inspect(layout.lines,2*N-2,N-2);
 progress=ratios.map((k,i)=>layout.lines[i].total*k);paintAll();request()
}
function changeColor(c){
 if(colorful===c)return;
 colorful=c;cancelReset();$('hud').innerHTML=header();$('lines').innerHTML=wires();$('floaters').innerHTML=bobbers();tone(460,.18,680,.14)
}
function command(key){
 if(!key)return;
 if(key.startsWith('start')){select(+key.slice(5));return}
 if(key.startsWith('target')){attempt(+key.slice(6));return}
 if(key.startsWith('diffPlaque')||key.startsWith('level')){
  window.KPBDiffPicker?.open();return
 }
 if(key.startsWith('line')){changeColor(key==='line1');return}
 if(key==='sound'){muted=!muted;if(master)master.gain.value=muted?0:.42;cancelReset();$('hud').innerHTML=header();bell(659);return}
 if(key==='hint'){hint();return}
 if(key==='next'&&allDone()){round++;fresh();tone(470,.28,710);return}
 if(key==='otter'){bump($('otterMove'),'wag');hint();return}
 if(key==='fish'){bump($('fishMove'),'wag');bubbles(263,originY()+176);return}
 if(key==='crab'){bump($('crabMove'),'scuttle');bubbles(crabX,H-120);return}
 if(key.startsWith('pop'))popBubble(+key.slice(3))
}
function cancelReset(){
 cancelAnimationFrame(clockFrame);clearTimeout(holdTimer);hold=null;
 $('resetRing')?.setAttribute('stroke-dashoffset',circumference)
}
function beginReset(id,el){
 if(hold||drag)return;
 hold={id,el,start:performance.now()};
 const step=()=>{
  if(!hold)return;const f=(performance.now()-hold.start)/800;
  if(f>=1){round=1;fresh();tone(585,.33,262);return}
  $('resetRing').setAttribute('stroke-dashoffset',circumference*(1-f));clockFrame=requestAnimationFrame(step)
 };
 clockFrame=requestAnimationFrame(step);
 holdTimer=setTimeout(()=>{if(hold&&performance.now()-hold.start>=800){cancelAnimationFrame(clockFrame);step()}},800)
}
function coords(e){
 const a=game.createSVGPoint();a.x=e.clientX;a.y=e.clientY;
 return a.matrixTransform(game.getScreenCTM().inverse())
}
const controlFor=event=>(event.target.correspondingUseElement||event.target).closest('[data-key]');
game.addEventListener('pointerdown',ev=>{
 unlock();if(ev.button!==0||hold||drag)return;
 const el=controlFor(ev),key=el?.dataset.key||'';
 if(key==='reset'){
  ev.preventDefault();game.setPointerCapture(ev.pointerId);beginReset(ev.pointerId,el);return
 }
 const pos=coords(ev),i=rodAt(pos);
 if(i>=0){
  ev.preventDefault();game.setPointerCapture(ev.pointerId);startTrace(i,ev.pointerId,pos);return
 }
 if(key.startsWith('pop')){ev.preventDefault();command(key)}
});
game.addEventListener('pointermove',ev=>{
 if(hold?.id===ev.pointerId){
  const b=hold.el.getBoundingClientRect();
  if(ev.clientX<b.left-8||ev.clientX>b.right+8||ev.clientY<b.top-8||ev.clientY>b.bottom+8)cancelReset()
 }
 if(drag?.id===ev.pointerId){ev.preventDefault();slide(coords(ev))}
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(type,ev=>{
 if(ev.pointerId===hold?.id)cancelReset();
 if(ev.pointerId===drag?.id)finishTrace(type==='pointerup'?coords(ev):drag.prev,type!=='pointerup')
});
game.addEventListener('click',ev=>{
 const k=controlFor(ev)?.dataset.key;if(!k||drag||hold||k==='reset'||k.startsWith('pop'))return;
 if(ev.detail!==0&&k.startsWith('start'))return;
 if(k.startsWith('target')&&ev.detail!==0){
  const j=targetAt(coords(ev));if(j>=0){attempt(j);return}
 }
 command(k)
});
game.addEventListener('keydown',ev=>{
 if(![' ','Enter'].includes(ev.key))return;
 const el=controlFor(ev);if(!el)return;
 ev.preventDefault();if(ev.repeat)return;
 unlock();if(el.dataset.key==='reset')beginReset('key',el);else command(el.dataset.key)
});
window.addEventListener('keyup',ev=>{if(hold?.id==='key'&&[' ','Enter'].includes(ev.key))cancelReset()});
game.addEventListener('focusout',()=>{if(hold?.id==='key')cancelReset()});
const pause=()=>{cancelReset();drag=null};
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',pause);
document.addEventListener('contextmenu',ev=>ev.preventDefault());
document.addEventListener('gesturestart',ev=>ev.preventDefault(),{passive:false});
window.addEventListener('resize',()=>adapt());
window.SELF_CHECK=()=>{
 const lead=leaders(),r=layout.report;
 return {
  bijectionValid:layout.lines.length===N&&new Set(layout.lines.map(q=>q.slot)).size===N&&new Set(loot).size===N,
  defaultLineMode:initialColor===false,
  noPreCrossingLeaders:lead.every((a,i)=>a.x===BX&&a.y<a.end&&(!i||lead[i-1].end<a.y)),
  crossingQuality:r.valid&&r.spacing>=36&&r.minAngle>=35,
  resetRingIdle:!hold&&Number($('resetRing').getAttribute('stroke-dashoffset'))===circumference,
  starSync:$('progressStars').querySelectorAll('.filled').length===count()&&$('catchCount').textContent==='已釣到 '+count()+'/'+N+' 個'&&$('gifts').querySelectorAll('.tick').length===count()
 }
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[LINES.indexOf(N)],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||LINES[i]===N)return;N=LINES[i];store.set('diff',key);round=1;fresh();tone(420,.24,672)}});
adapt(true);
})();
