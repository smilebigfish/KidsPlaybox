'use strict';
(()=>{
const modes=[
 {name:'簡單',n:3,c:1,min:1,max:2,lo:5,hi:7},
 {name:'普通',n:5,c:2,min:3,max:5,lo:5,hi:7},
 {name:'困難',n:6,c:2,min:4,max:7,lo:7,hi:9}
];
const names=['狐狸','小雞','玉米','小兔','小熊','蜂蜜罐','青蛙','瓢蟲','松鼠','橡實'];
const indices=n=>Array.from({length:n},(_,i)=>i),bit=i=>1<<i,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const random=a=>a[Math.floor(Math.random()*a.length)];
function count(x){let n=0;for(;x;x&=x-1)n++;return n}
function shuffle(a){
 for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
 return a
}
const recent=[];
function compile(m,edges){
 const all=bit(m.n)-1,ids=indices(m.n);
 const danger=indices(all+1).map(bank=>edges.findIndex(([a,b])=>(bank&bit(a))&&(bank&bit(b))));
 const possible=indices(all+1).filter(v=>count(v)<=m.c).sort((a,b)=>count(b)-count(a));
 const loads=indices(all+1).map(b=>possible.filter(v=>(b&v)===v&&danger[b^v]<0));
 // A valid move is reversible: the other unsupervised shore was already safe.
 const target=all*2+1,dist=Array(target+1).fill(-1),next=indices(target+1).map(()=>[]);
 const queue=[target];dist[target]=0;
 for(let at=0;at<queue.length;at++){
  const state=queue[at],goal=state>>1,side=state&1;
  for(const load of loads[side?goal:all^goal]){
   const before=state^(load*2+1);
   if(dist[before]===-1){dist[before]=dist[state]+1;queue.push(before)}
   if(dist[before]===dist[state]+1)next[before].push(load)
  }
 }
 return {m,edges,ids,all,dist,next,loads,danger,optCrossings:dist[0]}
}
function generate(k,cache=recent){
 const m=modes[k],pairs=[];
 for(let a=0;a<m.n;a++)for(let b=a+1;b<m.n;b++)pairs.push([a,b]);
 for(let attempt=0;attempt<180;attempt++){
  const len=m.min+Math.floor(Math.random()*(m.max-m.min+1));
  const edges=shuffle(pairs).slice(0,len).sort(([a,b],[c,d])=>a-c||b-d);
  const p=compile(m,edges);
  if(p.optCrossings<m.lo||p.optCrossings>m.hi)continue;
  p.start=Math.random()<.5?0:1;
  p.skins=shuffle(indices(names.length)).slice(0,m.n);
  p.sig=k+':'+p.start+':'+p.skins.join()+':'+edges.join();
  if(cache.includes(p.sig))continue;
  cache.push(p.sig);if(cache.length>20)cache.shift();
  return p
 }
 // Deterministic graph fallback with shuffled identities.
 const p=compile(m,[[[0,1],[1,2]],[[0,1],[1,2],[3,4]],[[0,1],[1,2],[3,4],[4,5]]][k]);
 p.start=Math.random()<.5?0:1;p.skins=shuffle(indices(names.length)).slice(0,m.n);
 return p
}
function verify(p){
 const {m,all,dist,next,optCrossings,edges}=p;
 if(optCrossings<m.lo||optCrossings>m.hi||edges.length<m.min||edges.length>m.max||
  new Set(p.skins).size!==m.n||p.loads[all].includes(0)||p.danger[0]>=0)return false;
 let s=0;
 for(let j=0;j<optCrossings;j++){
  const v=next[s][0],b=(s&1)?s>>1:all^(s>>1);
  if(v===undefined||count(v)>m.c||(b&v)!==v||p.danger[b^v]>=0)return false;
  s^=v*2+1;if(dist[s]!==optCrossings-j-1)return false
 }
 return s===all*2+1
}
function SELF_CHECK(){
 let tested=0;const failures=[];
 for(let k=0;k<3;k++){
  const h=[];
  for(let j=0;j<10;j++){
   tested++;
   try{if(!verify(generate(k,h)))failures.push([k,j])}catch(e){failures.push(e.message)}
  }
 }
 const ring=$('resetRing');
 if(!hold&&!arcFrame&&(!ring||+ring.getAttribute('stroke-dashoffset')!==ringSize||+ring.getAttribute('opacity')!==0))failures.push('重置環');
 return {ok:!failures.length,tested,failures}
}
const $=id=>document.getElementById(id),game=$('game'),now=()=>performance.now();
const cream="#fffbf1",ink="#264655",edge="#dccbb5",wood="#977453",blue="#3B76B8",pale="#9acbd6";
const seq=(n,f)=>indices(n).map(f).join(''),url=id=>'url(#'+id+')';
const g=(s,a='')=>'<g '+a+'>'+s+'</g>',def=(id,s)=>g(s,'id="'+id+'"'),cl=(c,s)=>g(s,'class="'+c+'"');
const tr=(x,y,k=1,r=0)=>'translate('+x+' '+y+') rotate('+r+') scale('+k+')';
const at=(x,y,s,k=1,r=0)=>g(s,'transform="'+tr(x,y,k,r)+'"');
const use=(id,x=0,y=0,k=1,r=0)=>'<use href="#'+id+'" xlink:href="#'+id+'" transform="'+tr(x,y,k,r)+'"/>';
const stroke=(c,w)=>' stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"';
const draw=(s,c=edge,w=2.6)=>g(s,stroke(c,w));
const path=(d,f,a='')=>'<path d="'+d+'" fill="'+f+'" '+a+'/>';
const line=(d,c=ink,w=2.5,a='')=>path(d,'none',stroke(c,w)+' '+a);
const hi=(d,w=3)=>line(d,'#fff9df',w,'opacity=".65"');
const rect=(x,y,w,h,r,c,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+a+'/>';
const oval=(x,y,w,h,c,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" '+a+'/>';
const circ=(x,y,w,c,a='')=>oval(x,y,w,w,c,a);
const text=(x,y,s,size=26,c=ink,a='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+size+'" '+a+'>'+s+'</text>';
const hit=(x,y,w,h,r=18,pad=0)=>rect(x-pad,y-pad,w+2*pad,h+2*pad,r,'#fff','opacity="0"')+rect(x,y,w,h,r,'none','class="focus" pointer-events="none"');
const button=(k,label,s,a='')=>g(s,'role="button" tabindex="0" data-k="'+k+'" aria-label="'+label+'" '+a);
const grad=(id,colors,dir='x2="0" y2="1"')=>'<linearGradient id="'+id+'" '+dir+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const paper="#fbf7ef";
const fade=(s,a)=>g(s,'opacity="'+a+'"');
const mirror=s=>g(s,'transform="scale(-1 1)"');
const pair=s=>s+mirror(s);
const starShape='M-4 -16Q0 -24 4 -16L9 -8 18 -6Q24 -5 19 0L13 7 14 16Q15 22 9 19L0 14 -9 19Q-15 22 -14 16L-13 7 -19 0Q-24 -5 -18 -7L-9 -9Z';
const frame=(x,y,w,h,r,fill,c=edge,thick=3)=>rect(x,y,w,h,r,fill,stroke(c,thick));
const radial=(id,c,m,s=.44)=>'<radialGradient id="'+id+'"><stop stop-color="'+c+'"/><stop offset="'+s+'" stop-color="'+m+'" stop-opacity=".62"/><stop offset="1" stop-color="'+m+'" stop-opacity="0"/></radialGradient>';
const cocoa='#58382a',caramel='#8d573a',white='#fff8e9',sage='#61bea1';
const palette=grad('river',['#91cee5','#7fbce2','#89cbe8'])+grad('gold',['#ffec95','#ffd061','#ffbc50'])+
 grad('grass',['#c2e3ad','#b8d8a8','#abd3a0'])+grad('rose',['#ffab87','#f18b71','#e57a5d'])+
 grad('fox',['#ffc172','#f19755','#e07641'])+grad('fur',['#c79363','#b47d50','#9e6541'])+
 grad('antler',['#f2d9b5','#deb98e'])+grad('nut',['#ffd177','#daa14c','#c58038'])+
 grad('scarf',['#77cabc','#509b96'])+grad('wood',['#dbab77','#bf8958','#ae764d'])+
 grad('oak',['#f1c98e','#dba674'])+grad('leather',['#ffda94','#e8b16c'])+
 radial('halo','#ffffcf','#7efbb8',.54)+radial('hint','#fffbe3','#ffda63',.55)+
 '<pattern id="dots" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1.7" fill="#e8e0d0"/></pattern>'+
 '<filter id="lift" x="-40%" y="-50%" width="180%" height="210%"><feDropShadow dx="0" dy="5" flood-color="#956e42" flood-opacity=".22" stdDeviation="4"/></filter>'+
 def('star',path(starShape,url('gold'),stroke('#d89944',2.4)))+
 def('spark',path('M0 -13Q1 -2 11 0Q1 2 0 13Q-2 2 -11 0Q-2 -2 0 -13Z','#fffbd2',stroke('#ebaf41',1.5)))+
 def('check',circ(0,0,17,'#50b685',stroke('#e5ffdb',3.6))+line('M-7 -1L-2 5L8 -6','white',4.3))+
 def('zap',circ(0,0,15,'#ee7974')+path('M5 -18L-11 0H0L-6 18L12 -3H2Z','#fffaf1')+line('M-17 16L17 -16','#fff8e6',7)+line('M-16 16L16 -16','#df625f',3.7))+
 def('wave',line('M-40 4Q-30 13 -20 4T0 4T20 4T40 4','#d8eff9',3.8,'opacity=".73"'));
const lift=s=>g(s,'filter="url(#lift)"');
const eyes=(x,y,r=3.7)=>pair(oval(x,y,r,r*1.19,cocoa)+circ(x-1,y-1.3,r*.38,'#fff'));
const cheeks=(x,y)=>pair(oval(x,y,5.7,3.5,'#f18e7d','opacity=".67"'));
const smile=(x,y)=>at(x,y,line('M-6 0Q0 7 6 0',cocoa,2.3));
const nose=(x,y)=>at(x,y,path('M-4 -1Q-3 -4 0 -3Q5 -3 4 0L0 4Z',cocoa)+line('M0 3Q-2 9 -7 5M0 3Q3 9 7 5',cocoa,1.9));
function skins(){
 const sienna='#a35530',fire=url('fox'),fur=url('fur'),fur2='#c48a5c',yellow=url('gold'),nut=url('nut');
 const mammal=(col,c,belly,arm=true)=>oval(0,24,25,29,col,stroke(c,2.4))+oval(0,26,17,22,belly)+pair(
 oval(16,47,10.5,6.4,col,stroke(c,2.2))+
 (arm?path('M-23 11Q-28 22 -19 31Q-9 36 -8 27L-12 19',col,stroke(c,2.2)):''));
 const fox=pair(path('M-29 1Q-40 -20 -34 -39Q-15 -33 -10 -16Z',fire,stroke(sienna,2.6))+
 path('M-29 -12Q-33 -23 -31 -32Q-21 -28 -17 -18Z',white))+
 path('M-42 11Q-34 4 -28 -12Q-17 -35 2 -29Q25 -31 33 0L41 11Q0 50 -42 11Z',fire,stroke(sienna,2.4))+
 path('M-39 12Q-20 3 0 14Q21 3 39 12Q-1 46 -39 12Z',white)+eyes(14,4)+nose(0,13);
 const tail=path('M-10 35Q-50 47 -47 16Q-44 -6 -51 -18Q-26 -15 -24 11Q-21 24 -8 24Z',fire,stroke(sienna,2.5))+
 path('M-47 -15Q-32 -11 -29 -2L-31 8L-37 1L-41 9L-44 4Q-42 -8 -47 -15',white);
 const beak=path('M-9 5Q0 -6 9 5Q4 14 -4 11Z','#ee9850',stroke('#b56c34',2))+line('M-7 6Q0 9 7 6','#c77539',1.6);
 const chick=path('M-4 -27Q-13 -34 -5 -37L1 -34Q6 -44 10 -34L9 -27Q30 -21 34 5Q36 32 0 32Q-39 32 -34 4Q-30 -22 -4 -27Z',yellow,stroke('#b47a33',2.4))+eyes(14,0)+beak+cheeks(23,9);
 const duck=pair(line('M-14 39V52L-20 50M-14 51L-10 47','#c97a3d',4.7))+
 path('M-18 0Q-20 13 -44 10Q-39 40 -14 44Q35 54 29 16L15 3Z',yellow,stroke('#b47a33',2.5))+
 path('M-3 13Q-14 23 -33 21Q-29 40 -10 32Q-2 30 0 24','#ffe290',stroke('#cc9039',2.4))+at(4,-15,chick,.91);
 const corn=rect(-5,31,11,24,3,'#7b9948',stroke('#547443',2.3))+
 oval(0,-8,21,43,yellow,stroke('#b78034',2.7))+
 seq(8,r=>seq(r===0?2:r===1?3:4,c=>rect((c-(r===0?1:r===1?1.5:2))*10,-50+10*r,10,11,4,r%2?'#ffda62':'#ffe48a',stroke('#d49638',1.45))))+
 pair(path('M0 43Q-26 40 -30 -14Q-3 -5 0 43Z','#96bd5f',stroke('#516d3c',2.2))+line('M-23 -4Q-6 25 -6 38','#5e873b',2));
 const bunny=pair(oval(17,-27,11.4,27,'#fffbf3',stroke('#96816c',2.4)+' transform="rotate(16 17 -27)"')+
 oval(17,-27,6,21,'#f8bfb9','transform="rotate(16 17 -27)"'))+
 oval(0,7,32,27,'#fffbf3',stroke('#99826f',2.3))+eyes(13,6,3.4)+cheeks(21,14)+nose(0,14);
 const bear=pair(circ(25,-22,13,fur2,stroke(caramel,2.5))+circ(25,-22,7,'#efb083'))+
 oval(0,0,35,31,fur2,stroke(caramel,2.4))+eyes(14,0)+cheeks(23,9)+oval(0,13,15,11,'#ffe1ad')+nose(0,11);
 const honey=draw(path('M-23 -30Q-46 -6 -32 34Q-28 48 0 48Q29 48 32 34Q45 0 23 -30Z',nut)+rect(-31,-43,62,15,5,'#a86f43')+
 path('M-29 -27Q-35 -12 -23 -16Q-11 -22 -9 -13Q-7 -4 1 -10Q7 -21 13 -17Q20 -12 23 -2Q34 6 33 -13L28 -27Z',yellow),'#995f30',2.5)+
 rect(-31,3,62,28,13,'#fff3c4')+eyes(13,14,3.1)+smile(0,19)+hi('M-21 -39H15');
 const frog=pair(circ(20,-17,15,'#9cca60',stroke('#507746',2.2))+circ(20,-17,10.6,'#fffbe5'))+
 oval(0,5,37,24,'#9cca60',stroke('#507746',2.4))+eyes(20,-16,5)+cheeks(25,6)+
 line('M-18 7Q0 24 18 7','#456a41',2.5);
 const bug=pair(line('M-10 -27Q-7 -47 -24 -47','#4d3e45',3)+circ(-23,-48,4,'#514047'))+
 oval(0,13,38,39,'#f16d5e',stroke('#69383a',2.8))+line('M0 -4V51','#69383a',3.5)+
 pair(circ(-22,13,8,'#473443')+circ(-13,35,6,'#473443'))+oval(0,-18,28,22,'#4d3d49')+
 pair(oval(10,-19,5,6,white)+circ(9,-19,2.7,'#43343a'))+line('M-5 -10Q0 -6 5 -10',white,2);
 const squirrel=pair(path('M-28 -5Q-37 -44 -25 -41Q-15 -38 -14 -20',fur,stroke(caramel,2.7)))+
 oval(0,0,32,31,fur,stroke(caramel,2.4))+path('M-31 3Q-17 -3 0 9Q17 -3 31 3C32 36 -33 36 -31 3',white)+
 eyes(13,-1)+cheeks(22,10)+nose(0,8)+rect(-3,14,6,7,1,white,stroke('#a17c57',1.1));
 const curl=path('M-12 47C-52 51 -49 25 -52 -6C-55 -49 -5 -43 -17 -13C-23 2 -35 -5 -34 -16Q-45 19 -9 18Z','#d08743',stroke(caramel,2.7))+
 line('M-38 28Q-30 36 -18 38','#ffcc7e',6);
 const acorn=line('M-3 -32Q-1 -50 9 -51',caramel,7)+path('M-31 -11Q-34 33 -6 42L0 50L7 42Q33 35 31 -11Z',nut,stroke(caramel,2.8))+
 path('M-34 -8C-46 -53 44 -54 34 -8Q0 -16 -34 -8Z',fur,stroke(caramel,2.7))+hi('M-24 -23Q-16 -32 -6 -31')+eyes(12,8)+cheeks(20,18)+smile(0,16);
 const whole=[tail+mammal(fire,sienna,white,false)+at(0,-17,fox,.93),duck,corn,
 mammal('#fffaf3','#96816c','#ffeadc')+at(0,-9,bunny,.89),mammal(fur2,caramel,'#ffdfa6')+at(0,-16,bear),
 honey,pair(oval(-22,37,15,12,'#8ebb5a',stroke('#507746',2.4)))+mammal('#95c763','#507746','#e8ed9c')+at(0,-16,frog),bug,
 curl+mammal(fur,caramel,white)+at(0,-15,squirrel,.94),acorn];
 const face=[fox,chick,at(0,0,corn,.77),at(0,6,bunny,.86),bear,at(0,0,honey,.84),frog,at(0,0,bug,.72),squirrel,at(0,0,acorn,.8)];
 return seq(10,i=>def('animal'+i,whole[i])+def('face'+i,face[i]))
}
function moose(){
 const c='#765039',knit='#367a76',coat=url('fur');
 const antler=path('M-23 -44C-64 -61 -106 -42 -115 -93C-121 -132 -95 -138 -95 -111C-94 -84 -82 -90 -80 -101C-76 -121 -62 -112 -67 -93C-71 -75 -56 -75 -53 -86C-47 -104 -35 -92 -40 -77Q-43 -62 -19 -55Z',url('antler'),stroke(c,3.2))+hi('M-106 -112Q-113 -87 -93 -74',3);
 const ear=path('M-31 -25Q-50 -44 -82 -35Q-64 -1 -35 -14Z','#c48b55',stroke(c,3.2))+path('M-45 -20Q-59 -32 -76 -32Q-63 -16 -45 -20Z','#e69e70');
 const head=pair(antler)+pair(ear)+path('M-57 22Q-69 -23 -31 -43Q-39 -58 -17 -52Q-34 -67 -9 -56Q-9 -74 7 -55Q59 -47 53 8Q50 49 10 56Q-46 70 -57 22Z',coat,stroke(c,3.4))+
 path('M-32 -41Q-12 -34 -4 -45Q-16 -43 -14 -50Q-23 -43 -32 -41','#bd8855')+
 cl('wink',eyes(25,4,5.6))+pair(oval(-33,23,9,7,'#e4946f'))+
 oval(-17,42,38,30,'#e5b579',stroke(c,3.1))+
 at(-17,42,pair(oval(-13,-6,3.9,6,'#71472d','transform="rotate(-17 -13 -6)"'))+line('M-4 14Q12 22 21 6',c,3.1));
 const scarf=path('M-48 57Q0 67 42 33Q63 37 57 61Q54 80 -28 88Q-51 90 -48 57Z',url('scarf'),stroke(knit,3))+
 seq(8,i=>at(-40+12*i,65-((i/7)**2)*23,line('M0 0Q-4 4 0 8T0 17',knit,1.8,'opacity=".75"'),1,-12))+
 path('M1 61Q12 55 30 52L48 101L18 111Z',url('scarf'),stroke(knit,3))+
 seq(4,i=>line('M'+(21+7*i)+' '+(110-2*i)+'l3 9',knit,2.8))+
 seq(4,i=>at(8+i*3,69+i*10,line('M0 0L5 2L10 -5L15 -3L20 -8',knit,1.9)));
 const leg=path('M0 0L-4 63Q5 71 16 65L23 6',coat,stroke(c,3))+
 path('M-3 53Q7 57 17 54L16 66Q12 72 -6 67Z','#70442c');
 const torso=path('M-42 65Q-52 120 -6 146Q34 171 84 149Q109 127 85 93Q51 65 31 34Z',coat,stroke(c,3.2))+
 path('M-39 80Q-44 114 -17 134L-14 120Q-9 130 2 134Q-10 112 4 79Z','#e3b376')+
 line('M56 84L63 89M61 78L68 82M73 87L78 91','#98603c',2.6);
 const tail=path('M71 126Q100 126 104 101Q117 108 106 124L114 122Q109 142 80 141Z',coat,stroke(c,2.8));
 const hind=path('M61 111Q26 124 49 165L32 171Q26 180 36 182L82 176Q108 146 89 108',coat,stroke(c,3.4))+
 path('M45 165Q49 167 56 179L36 182Q19 175 45 165Z','#70442c');
 const coach=tail+at(-38,111,leg)+torso+at(-7,119,leg)+hind+scarf+cl('nod',head);
 const captain=at(0,45,torso)+at(0,45,scarf)+at(0,45,head);
 return def('moose',coach)+def('captain',mirror(captain))
}
function hull(){
 const border='#825332',d='M-180 26L-146 -28Q-136 -44 -115 -43L55 -43Q132 -41 178 -16L153 31Z';
 const back=path(d,url('wood'),stroke(border,3.5))+path('M-165 26L-136 -25Q-125 -35 -109 -34H59Q117 -35 167 -12L130 34Z','#976541',stroke(border,3));
 const cushion=path('M-31 -27H37L25 30H-44Z','#97653d',stroke(border,2))+
 rect(-36,-28,74,53,12,url('leather'),stroke('#895c3e',3))+
 rect(-29,-22,60,40,10,'none',stroke('#fff2cb',2.8)+' stroke-dasharray="6 6"');
 const side='M-181 13Q-147 23 51 17Q145 13 176 -21L188 -23C169 36 149 62 98 63Q-41 72 -156 62Q-176 46 -181 13Z';
 const front=path(side,url('wood'),stroke(border,3))+
 line('M-172 31Q-117 41 53 33Q142 31 176 2M-167 46Q-112 55 65 47Q131 46 161 26','#9b663d',2.6)+
 line('M-176 16Q-106 25 78 18Q153 13 181 -15','#f0bc81',4.4)+
 line('M123 58Q162 37 180 -12',border,3)+rect(174,-26,18,7,3,url('oak'),stroke(border,2.4));
 const oar=line('M-25 -45L-111 80',border,10)+line('M-25 -45L-111 80','#daa871',5.6)+
 path('M-104 65Q-93 60 -96 72L-122 116Q-130 120 -145 106Q-139 87 -104 65Z',url('oak'),stroke(border,3))+
 line('M-103 71L-120 94','#a06b40',2);
 const arms=path('M-130 -21Q-109 6 -74 -2L-66 -18Q-90 -14 -109 -33',url('fur'),stroke(border,3))+
 path('M-81 -18L-66 -17L-72 0L-88 -4Z','#71432c',stroke(border,2))+oval(-33,-32,9,8,'#70442c',stroke(border,2));
 return def('hullBack',back)+def('seat',cushion)+def('hullFront',front)+def('paddle',oar)+def('arms',arms)
}
function scenery(){
 const river='M525 -20C615 157 456 287 447 429C440 591 567 761 452 920H895C954 676 848 579 902 447C1004 210 870 118 934 -20Z';
 $('back').innerHTML=rect(0,0,1600,900,0,paper)+rect(0,0,1600,900,0,url('dots'))+
 path(river,url('river'))+line('M528 -22C618 159 460 288 451 429C444 591 571 761 456 920','#bfe8ea',7,'opacity=".5"');
 $('surf').innerHTML=[[670,74],[790,119],[604,343],[779,369],[722,509],[580,661],[798,686],[582,829],[783,862],[697,31],[812,307]].map(([x,y],i)=>at(x,y,g(use('wave',0,0,.65+(i%4)*.14),'class="drift" style="animation-delay:-'+(i*.42)+'s"'))).join('');
 const bankL='M-15 293H348C472 293 523 405 438 481Q389 518 389 585C388 678 344 711 237 711H-15Z';
 const bankR='M1610 307H1020Q860 269 866 404C868 487 974 499 957 590Q948 717 1081 717H1610Z';
 const grass=path('M0 9Q-2 0 -13 -6Q-3 -5 2 1Q0 -8 6 -17L7 0Q13 -8 20 -9Q13 -1 12 9Z','#7aac7d','opacity=".7"');
 const lawn=d=>at(0,15,path(d,'#93be97'))+path(d,url('grass'));
 const dock=oval(0,32,83,20,'#5097aa','opacity=".28"')+
 seq(5,j=>at(-55+j*27,0,rect(-13,-34,27,77,2,'#9e704e')+rect(-13,-39,27,74,2,url('oak'),stroke('#ab7548',2))+
  line('M-8 -32V24M6 10V31','#f4cd91',1.8)))+pair(at(52,0,rect(-9,-49,18,18,4,url('wood'),stroke('#8a5b35',2))+oval(0,-49,9,5,'#e6b87c',stroke('#875634',2.3))+rect(-9,26,18,40,5,url('wood'),stroke('#875634',2))+oval(0,28,9,5,'#efc38a',stroke('#875634',2))));
 $('banks').innerHTML=path('M1382 325Q1412 283 1454 297Q1464 266 1492 286Q1534 228 1568 274Q1580 256 1610 272V370Z','#8cbd98')+
 lawn(bankL)+lawn(bankR)+[[32,505],[121,661],[201,318],[284,680],[412,339],[380,488],[1158,658],[934,461],[1004,322],[1200,491],[1571,377],[1298,315]].map(([x,y])=>at(x,y,grass,.81)).join('')+
 at(410,601,dock)+at(938,601,dock)+oval(1405,529,139,29,'#96c193')+at(1519,515,grass)+at(1298,528,grass)+
 at(1413,367,def('bigGuy',use('moose',0,0,.91)));
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('moose-boat-friends');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),puzzle,bank=0,side=0,aboard=[],moves=0,history=[],won=false,busy=false,muted=false,press=null,hold=null;
let transit=0,confetti=0,hintTimer=0,arcFrame=0,coachTimer=0,glowTimer=0,helpLoad=null;
const hops=new Map(),set=(id,a,v)=>$(id).setAttribute(a,String(v));
const ringSize=2*Math.PI*52,reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const loadMask=()=>aboard.reduce((v,i)=>v|bit(i),0),origin=()=>side?bank:puzzle.all^bank;
const physical=s=>puzzle.start^s,moored=()=>physical(side);
const waterY=579,dockX=s=>s?814:516;
const icon=(i,small=false,k=1)=>use((small?'face':'animal')+puzzle.skins[i],0,0,k);
const friendName=i=>names[puzzle.skins[i]];
const card=(x,y,w,h,r,fill,border)=>lift(frame(x,y,w,h,r,fill,border,3)+rect(x+5,y+5,w-10,h-10,r-5,'none',stroke('#fffefa',2.5)+' opacity=".76"'));
function header(){
 const ask=line('M-13 -12C-12 -32 22 -29 13 -9Q11 -6 5 -1Q0 2 0 8',cream,8.6)+circ(0,20,5,cream);
 const sound=path('M-18 -6H-9L1 -16V16L-9 6H-18Z','#488583',stroke('#488583',2.6))+line(muted?'M10 -6 23 6M23 -6 10 6':'M9 -8Q18 0 9 8M16 -14Q28 0 16 14','#488583',3.4);
 const undo=line('M-48 -5H-25C-5 -5 -6 14 -25 14H-34M-41 -14L-50 -5L-41 4','#578698',4.3);
 const pads=(k,x,y,w,h,r,fill,border,s,label,extra='')=>at(x,y,button(k,label,cl('press',card(-w/2,-h/2,w,h,r,fill,border)+s)+extra+hit(-w/2,-h/2,w,h,r+14,14)));
 return card(41,42,617,92,24,'#e0f2eb','#b8d8cd')+text(225,104,'小駝鹿划船接朋友',38,ink,'font-weight="900" stroke="#244155" stroke-width=".5"')+
 rect(407,68,83,41,20,'#efb34b')+text(448.5,97,'普通',24,'#fffaf0').replace('普通',puzzle.m.name)+
 pads('sound',1029,88,71,71,35,'#e4f2ec','#b6d6c9',sound,muted?'開啟音效':'關閉音效')+
 pads('undo',1191,88,178,89,45,'#e0eff6','#a8cbdb',def('undoInk',at(-13,0,undo)+text(24,9,'退一步',24)),'退一步')+
 pads('hint',1352,88,88,88,44,'#7fc9b7','#82bfaf',ask,'提示')+
 pads('reset',1486,88,144,103,51,'#f8f1de','#ded2b8',text(0,-3,'重置',29)+text(0,23,'按住 0.8 秒',17,'#625948'),'按住 0.8 秒重置',
 '<circle id="resetRing" opacity="0" r="52" transform="rotate(-90)" fill="none" stroke="#f6ae3c" stroke-width="7" stroke-dasharray="'+ringSize+'" stroke-dashoffset="'+ringSize+'"/>')+
 card(42,790,344,68,33,'#fff9e9','#e4d9c7')+at(214,824,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',rect(-80,-25,160,50,25,url('rose'))+
 text(0,10,modes[mode].name,28,'#fffdf3'))+hit(-80,-25,160,50,29,14)))
}
function pairsPanel(){
 const n=puzzle.edges.length,w=n*166+30;
 $('rules').innerHTML=at(n===7?700:800,216,card(-w/2,-51,w,102,23,'#fffcf0','#e5dac3')+
 puzzle.edges.map(([a,b],j)=>at(166*(j-(n-1)/2),0,button('pair'+j,friendName(a)+'和'+friendName(b)+'不能單獨留岸上',
 cl('press',rect(-78,-35,156,70,14,'#f4efdf')+at(-46,0,icon(a,true,.62))+use('zap',0,0,.89)+at(46,0,icon(b,true,.62)))+hit(-69,-31,138,62,16,14)))).join(''))
}
function coach(message){
 const words=message||(won?['太棒了！所有朋友','都安全過河囉！']:['誰會吵架？','別讓牠們單獨留岸上！']);
 const d='M-121 -57H-65L-38 -84V-57H121Q160 -57 160 -21V20Q160 56 121 56H-121Q-159 56 -159 19V-20Q-159 -57 -121 -57Z';
 $('talk').innerHTML=at(1400,677,lift(path(d,'#fffefa'))+words.map((s,i)=>text(0,i?30:-11,s,Math.min(27,284/s.length))).join(''));
 $('live').textContent=words.join('')+' 已送達 '+count(bank)+' / '+puzzle.m.n
}
function temporary(words,duration=2350){
 clearTimeout(coachTimer);coach(words);coachTimer=setTimeout(()=>coach(),duration)
}
function progress(){
 const n=puzzle.m.n,num=count(bank),r=n>5?8:9.7;
 $('score').innerHTML=at(1397,779,card(-169,-31,338,62,30,cream,'#dfd5c2')+text(-82,10,'已送達 '+num+' / '+n,25)+
 seq(n,i=>circ(83+(i-(n-1)/2)*(2*r+7),0,r,i<num?'#83d1ae':'#f3ebdb',stroke(i<num?'#55b58f':'#d8cdb7',2.6))));
 const earned=!won?0:moves<=puzzle.optCrossings?3:moves<=puzzle.optCrossings+2?2:1;
 $('stars').innerHTML=seq(3,i=>at(524+44*i,88,i<earned?cl('pop',use('star')):path(starShape,'#e7f4ed',stroke('#9cbfb2',3)),.88));
 const u=game.querySelector('[data-k="undo"]');u.setAttribute('aria-disabled',!history.length);set('undoInk','opacity',history.length?1:.44)
}
function crossing(){
 $('cross').innerHTML=at(665,740,button(won?'next':'cross',won?'下一題':'過河',cl('press',card(-102,-38,204,76,38,url('gold'),'#edb246')+
 text(0,12,won?'下一題':'過河',34,'#744627'))+hit(-102,-38,204,76,42,14)));
 const pathD='M-144 16Q-6 -97 143 14';
 const sign=won?'':line(pathD,'#fff8d9',9,'opacity=".42"')+line(pathD,'#ffd172',5,'stroke-dasharray="12 12" class="glide"')+
 path('M153 22L124 19L140 -2Z','#ffcc69',stroke('#fff3ce',2));
 $('arrow').innerHTML=at(665,401,moored()?mirror(sign):sign)
}
function slots(i,s){
 const n=puzzle.m.n;
 let x,y;
 if(i<3){x=s?925+129*i:89+130*i;y=375+(i%2?4:0)}
 else if(n===5){x=s?1048+136*(i-3):101+149*(i-3);y=572}
 else{x=s?1027+94*(i-3):62+105*(i-3);y=566}
 if(n===3){x=s?[1000,1153,1095][i]:[131,295,211][i];y=i===2?562:383}
 return [x,y,n===3?1.16:i>=3&&n===6?.80:.94]
}
function seat(j){
 const v=puzzle.m.c===1?50:j===0?6:98;
 return [moored()?-v:v,-25,.72]
}
function position(i){
 const j=aboard.indexOf(i);
 if(j<0)return slots(i,physical(Number(!!(bank&bit(i)))));
 const [x,y,k]=seat(j);return [dockX(moored())+x,waterY+y,k]
}
function friend(i,boat){
 const goal=!boat&&!!(bank&bit(i));
 const glow=goal?oval(0,41,68,39,url('halo'))+oval(0,45,52,17,'#80dbac',stroke('#caffdc',4)):'';
 const label=friendName(i)+(boat?'，下船':(bank&bit(i)?1:0)===side?'，上船':'，在對岸');
 const scale=boat?seat(0)[2]:slots(i,physical(Number(!!(bank&bit(i)))))[2];
 const padding=14/scale;
 return button('friend'+i,label,def('figure'+i,glow+oval(0,47,42,11,'#548363','opacity=".22"')+cl('press',icon(i))+
 (goal?use('check',44,48,.86):''))+hit(-42,-50,84,101,21,padding))
}
function drawBoat(){
 const dir=moored(),seats=seq(puzzle.m.c,j=>at(seat(j)[0],-2,use('seat')));
 const deck=use('hullBack')+at(-100,-96,use('captain',0,0,.564));
 const face=use('hullFront')+def('oar',use('paddle'))+use('arms');
 const riders=aboard.map((i,j)=>{const [x,y,k]=seat(j);return at(x,y,friend(i,true),k)}).join('');
 $('boat').innerHTML=oval(0,65,191,17,'#468ead','opacity=".31"')+(dir?mirror(deck):deck)+seats+riders+
 def('boatFace',(dir?mirror(face):face)+line('M-177 59Q-172 72 -131 68T-62 69M62 71Q128 73 142 63T168 55','#e3f8ff',4,'opacity=".8"'));
 moveBoat(dockX(dir),waterY,0)
}
function moveBoat(x,y,a){
 set('boat','transform',tr(x,y,1,a));set('oar','transform','rotate('+(-a*6)+' -73 -5)')
}
function render(){
 won=bank===puzzle.all&&side===1;
 $('crew').innerHTML=puzzle.ids.filter(i=>!aboard.includes(i)).map(i=>{
  const [x,y,k]=position(i);return at(x,y,friend(i,false),k)
 }).join('');
 drawBoat();crossing();progress();coach()
}
function mount(){
 $('defs').innerHTML=palette+skins()+moose()+hull();scenery()
}
let context,volume,wind;
function unlock(){
 try{
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   context=new Audio();volume=context.createGain();volume.gain.value=muted?0:.42;
   volume.connect(context.destination);
   wind=context.createBuffer(1,Math.floor(context.sampleRate*.31),context.sampleRate);
   const data=wind.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
  }
  if(context.state!=='running')context.resume().catch(()=>{})
 }catch{context=null}
}
function note(f,delay=0,length=.31,power=.19,to=f){
 if(!context||muted)return;
 const begin=context.currentTime+delay,source=context.createOscillator(),amp=context.createGain();
 source.frequency.setValueAtTime(f,begin);source.frequency.exponentialRampToValueAtTime(to,begin+length);
 amp.gain.setValueAtTime(.0001,begin);amp.gain.exponentialRampToValueAtTime(power,begin+.009);amp.gain.exponentialRampToValueAtTime(.0001,begin+length);
 source.connect(amp);amp.connect(volume);source.start(begin);source.stop(begin+length+.01)
}
function chimes(){
 [523.25,659.25,784,1046.5].forEach((f,i)=>{
  const delay=.18+i*.136;
  note(f,delay,i===3?.83:.46,.21);note(f*3.97,delay,.11,.042);note(f*.5,delay,.48,.11)
 })
}
function hush(){
 if(!context||muted)return;
 const t=context.currentTime,s=context.createBufferSource(),f=context.createBiquadFilter(),v=context.createGain();
 s.buffer=wind;f.type='bandpass';f.frequency.setValueAtTime(1250,t);f.frequency.exponentialRampToValueAtTime(300,t+.29);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.22,t+.055);v.gain.exponentialRampToValueAtTime(.0001,t+.3);
 s.connect(f);f.connect(v);v.connect(volume);s.start(t)
}
function cheer(){
 chimes();$('bigGuy').classList.add('hop');
 if(reduced())return;
 const particles=indices(42).map(j=>{
  const phi=Math.random()*6.283;
  return {x:665+Math.cos(phi)*Math.random()*215,y:553+Math.sin(phi)*Math.random()*205,vy:120+Math.random()*330,vx:Math.cos(phi)*290,
   a:Math.random()*100,lag:Math.random()*.32,
   art:j%4===0?use('star',0,0,.65):j%2?circ(0,0,9,'#b5edff')+circ(0,0,4,'#ffffcd'):use('spark',0,0,.88)}
 });
 const start=now();
 function burst(){
  const t=(now()-start)/1000;
  if(t>2.4){$('confetti').innerHTML='';return}
  $('confetti').innerHTML=particles.map(p=>{
   const u=t-p.lag;
   if(u<0||u>2)return '';
   return fade(at(p.x+p.vx*u,p.y-p.vy*u+161*u*u,p.art,Math.min(1,u*8),p.a*u),Math.min(1,(2-u)*1.5))
  }).join('');
  confetti=requestAnimationFrame(burst)
 }
 burst()
}
function clearHint(){
 clearTimeout(hintTimer);clearTimeout(coachTimer);clearTimeout(glowTimer);helpLoad=null;
 $('puffs').innerHTML=$('hintLayer').innerHTML='';coach()
}
function stopCheer(){
 $('bigGuy').classList.remove('hop');cancelAnimationFrame(confetti);$('confetti').innerHTML=''
}
function stopHops(){
 for(const [i,id] of hops){cancelAnimationFrame(id);$('figure'+i)?.removeAttribute('opacity')}
 hops.clear();$('drag').innerHTML=''
}
function restart(next){
 cancelInput();cancelAnimationFrame(transit);cancelAnimationFrame(arcFrame);arcFrame=0;
 stopCheer();stopHops();
 if(next)puzzle=generate(mode);
 aboard=[];moves=side=bank=0;won=busy=false;history=[];clearHint();
 $('hud').innerHTML=header();pairsPanel();render()
}
function halo(i,color='#ffb324'){
 const [x,y,k]=position(i),r=aboard.includes(i)?56:61;
 return at(x,y,cl('pulse',circ(0,0,r,'none',stroke(cream,11))+circ(0,0,r,'none',stroke(color,6))+
  (color==='#ffb324'?use('spark',r*.67,-r*.74,1.22)+use('spark',-r*.77,r*.68):'')),k)
}
function hint(){
 clearHint();if(won)return;
 const load=loadMask(),options=puzzle.next[bank*2+side];
 const best=options.slice().sort((a,b)=>count(a^load)-count(b^load))[0];
 helpLoad=best;
 const remove=load&~best,add=best&~load;
 $('hintLayer').innerHTML=puzzle.ids.map(i=>bit(i)&remove?halo(i,'#e88168'):bit(i)&best?halo(i):'').join('')+
 at(665,740,cl('pulse',frame(-109,-45,218,90,44,'none','#f5a127',6)+use('spark',100,-27,1.3)+use('spark',-99,27,1.2)));
 temporary(remove?['先點紅圈裡的朋友，','讓牠下船吧！']:add?['點金圈裡的朋友，','請牠上船吧！']:!best?['小駝鹿自己划，','空船也能過河喔！']:['大家都坐好囉！','點「過河」出發吧！'],1900);
 note(587,0,.47,.14);note(880,.1,.45,.12);
 hintTimer=setTimeout(()=>{helpLoad=null;$('hintLayer').innerHTML=''},1600)
}
function pairEffect(j,conflict){
 const ids=puzzle.edges[j],color='#f17a62';
 const mark=at((puzzle.edges.length===7?700:800)+166*(j-(puzzle.edges.length-1)/2),216,frame(-78,-35,156,70,14,'none',color,4));
 const puff=path('M-24 15C-46 11 -37 -15 -21 -13C-17 -38 20 -36 22 -14C42 -15 47 15 22 16L8 16L-2 26L-6 16Z','#fff9eb',stroke('#d39669',2.5))+use('zap',0,-4,.83);
 $('puffs').innerHTML=cl('pulse',mark)+ids.map(i=>{
  const [x,y,k]=position(i);return halo(i,color)+(conflict?at(x,y-78*k,cl('wobble',puff),k):'')
 }).join('');
 if(conflict){
  note(280,0,.22,.21,145);note(157,.115,.34,.19,530);note(430,.26,.23,.12,285);
  temporary(['哎呀！牠們在後面','吵架囉，先退回來！'],2650)
 }else{
  temporary(['小駝鹿離開時，','這一對要分開喔！']);note(630,0,.23,.13)
 }
 glowTimer=setTimeout(()=>{$('puffs').innerHTML=''},conflict?2400:1800)
}
function save(){history.push({bank,side,moves,aboard:aboard.slice()})}
function undo(){
 if(!history.length)return;
 stopCheer();({bank,side,moves,aboard}=history.pop());render();
 note(740,0,.26,.15,630);note(494,.08,.32,.15)
}
function hop(i,from){
 if(reduced())return;
 const [x,y,k]=position(i),[x0,y0,k0]=from,start=now();
 set('figure'+i,'opacity',0);
 $('drag').insertAdjacentHTML('beforeend',def('jump'+i,icon(i)));
 function fly(){
  const t=clamp((now()-start)/290,0,1);
  if(t>=1){
   $('jump'+i).remove();$('figure'+i).removeAttribute('opacity');hops.delete(i);return
  }
  const a=t*t*(3-2*t);
  set('jump'+i,'transform',tr(x0+a*(x-x0),y0+a*(y-y0)-Math.sin(t*Math.PI)*63,k0+a*(k-k0),8*Math.sin(2*Math.PI*t)));
  hops.set(i,requestAnimationFrame(fly))
 }
 fly()
}
function wiggle(i,message){
 const el=$('figure'+i);el.classList.remove('wiggle');el.getBoundingClientRect();el.classList.add('wiggle');
 temporary(message);note(330,0,.21,.085,390)
}
function toggle(i,from){
 if(won)return;
 if(!(origin()&bit(i))){wiggle(i,['小船還在對岸，','划過去接牠吧！']);return}
 const j=aboard.indexOf(i);
 if(j<0&&aboard.length>=puzzle.m.c){wiggle(i,['座位坐滿囉！','點船上的朋友就能下船。']);return}
 const begin=from||position(i);
 save();if(j<0)aboard.push(i);else aboard.splice(j,1);
 render();hop(i,begin);
 note(j<0?305:460,0,.2,.22,j<0?540:350);note(680,.065,.18,.085,820)
}
function row(){
 const load=loadMask(),bad=puzzle.danger[origin()^load],dir=moored();
 const x0=dockX(dir),dx=dockX(1-dir)-x0,begin=now(),duration=reduced()?125:bad<0?650:1020;
 busy=true;let middle=false;hush();
 function step(){
  const t=clamp((now()-begin)/duration,0,1);
  const u=bad<0?(1-Math.cos(t*Math.PI))/2:(1-Math.cos(t*2*Math.PI))/4;
  const tilt=reduced()?0:Math.sin(4*Math.PI*t);
  moveBoat(x0+dx*u,waterY-5*Math.abs(tilt),tilt*(dir?-2:2));
  if(t>=.5&&!middle){
   middle=true;if(bad>=0)pairEffect(bad,true);else hush()
  }
  if(t<1){transit=requestAnimationFrame(step);return}
  busy=false;transit=0;
  if(bad>=0){moveBoat(x0,waterY,0);return}
  const poses=aboard.map(i=>{const [x,y,k]=position(i);return [i,[x+dx,y,k]]});
  save();bank^=load;side^=1;moves++;aboard=[];render();
  for(const [i,pt] of poses)hop(i,pt);
  if(won)cheer();else note(375,0,.24,.13,502);
  if(game.classList.contains('keys'))focusOn(won?'next':'cross')
 }
 step()
}
function action(k,from){
 if(!k||busy)return;
 if(k==='sound'){
  muted=!muted;if(volume)volume.gain.value=muted?0:.42;
  $('hud').innerHTML=header();progress();note(660,0,.22,.16);return
 }
 stopHops();clearHint();
 if(k==='diffPlaque'||k.startsWith('mode')){window.KPBDiffPicker?.open();return}
 if(k==='next'&&won){restart(true);note(692,0,.29,.15);return}
 if(k==='undo'){undo();return}
 if(won)return;
 if(k==='cross')row();
 else if(k==='hint')hint();
 else if(k.startsWith('friend'))toggle(+k.slice(6),from);
 else if(k.startsWith('pair'))pairEffect(+k.slice(4),false)
}
function resetProgress(progress){
 set('resetRing','stroke-dashoffset',ringSize*(1-progress));
 set('resetRing','opacity',progress>0?1:0)
}
function stopHold(quick=false){
 if(!hold)return;
 cancelAnimationFrame(hold.frame);const a=hold.value;hold=null;
 cancelAnimationFrame(arcFrame);
 if(quick||a<=0||reduced()){resetProgress(0);return}
 const start=now();
 function decay(){
  const t=clamp((now()-start)/120,0,1);
  resetProgress(a*(1-t)*(1-t));
  if(t<1)arcFrame=requestAnimationFrame(decay);else arcFrame=0
 }
 decay()
}
function completeReset(){
 stopHold(true);restart(false);note(520,0,.25,.19,360);note(680,.096,.21,.13)
}
function startHold(keyboard=false){
 cancelAnimationFrame(arcFrame);arcFrame=0;resetProgress(0);
 hold={start:now(),value:0,keyboard};
 function update(){
  if(!hold)return;
  hold.value=clamp((now()-hold.start)/800,0,1);
  if(hold.value===1){completeReset();return}
  resetProgress(hold.value);hold.frame=requestAnimationFrame(update)
 }
 update()
}
function releaseHold(){
 if(hold&&now()-hold.start>=800)completeReset();else stopHold()
}
function point(e){
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(game.getScreenCTM().inverse())
}
const keyOf=e=>e.target?.closest?.('[data-k]')?.getAttribute('data-k');
const focusOn=k=>game.querySelector('[data-k="'+k+'"]')?.focus();
function clearDrag(){
 if(!press?.drag)return;
 $('drag').innerHTML='';$('figure'+press.i)?.removeAttribute('opacity')
}
function cancelInput(){clearDrag();press=null;stopHold()}
function tooFar(p){return press.k==='reset'?Math.hypot(p.x-1486,p.y-88)>80:Math.hypot(p.x-press.x,p.y-press.y)>65}
game.addEventListener('pointerdown',e=>{
 game.classList.remove('keys');
 if(press||hold||e.button!==0||busy)return;
 unlock();const k=keyOf(e);if(!k)return;
 e.preventDefault();const p=point(e);
 press={id:e.pointerId,k,x:p.x,y:p.y,i:k.startsWith('friend')?+k.slice(6):-1};
 try{game.setPointerCapture(e.pointerId)}catch{}
 if(k==='reset')startHold()
});
game.addEventListener('pointermove',e=>{
 if(!press||press.id!==e.pointerId)return;
 const p=point(e),i=press.i;
 if(i>=0&&!won&&(origin()&bit(i))){
  if(!press.drag&&Math.hypot(p.x-press.x,p.y-press.y)>12){
   press.drag=true;stopHops();clearHint();set('figure'+i,'opacity',0);
   $('drag').innerHTML=def('carried',oval(0,44,47,12,'#4e867c','opacity=".23"')+icon(i))
  }
  if(press.drag)set('carried','transform',tr(p.x,p.y-12,.97))
 }else if(tooFar(p))cancelInput()
});
game.addEventListener('pointerup',e=>{
 if(!press||press.id!==e.pointerId)return;
 e.preventDefault();const p=point(e),{k,i,drag}=press,ok=!tooFar(p);
 clearDrag();press=null;
 if(drag){
  const boat=Math.abs(p.x-dockX(moored()))<186&&p.y>=464&&p.y<=666;
  const shore=(moored()?p.x>894:p.x<457)&&p.y>250&&p.y<730;
  if(aboard.includes(i)?shore&&!boat:boat)action(k,[p.x,p.y-12,.97]);
  else hop(i,[p.x,p.y-12,.97]);
  return
 }
 if(!ok){stopHold();return}
 if(k==='reset')releaseHold();else action(k)
});
for(const event of ['pointercancel','lostpointercapture'])game.addEventListener(event,e=>{if(press?.id===e.pointerId)cancelInput()});
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('click',e=>{
 if(e.detail===0&&!e.pointerType&&!hold&&!press){unlock();action(keyOf(e))}
});
window.addEventListener('blur',cancelInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()});
document.addEventListener('keydown',e=>{
 game.classList.add('keys');
 if(hold||press||busy||e.altKey||e.metaKey||e.ctrlKey){if(e.key==='Escape')cancelInput();return}
 if(e.key==='Escape'){clearHint();return}
 let k=keyOf(e);
 if(e.key==='?'||e.key==='/')k='hint';
 else if(e.key==='Backspace'||e.key==='z')k='undo';
 else if(e.key==='Enter'||e.key===' '){if(!k)k=won?'next':'cross'}
 else return;
 e.preventDefault();if(e.repeat)return;unlock();
 if(k==='reset')startHold(true);
 else{action(k);if(k==='next')focusOn('friend0');else if(!busy&&k!=='diffPlaque')focusOn(k)}
});
document.addEventListener('keyup',e=>{
 if(hold?.keyboard&&(e.key==='Enter'||e.key===' '))releaseHold()
});
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);restart(true);window.KPBDiffPicker?.refresh();note(565,0,.18,.15)}});
mount();restart(true);window.SELF_CHECK=SELF_CHECK;
console.log('SELF_CHECK',SELF_CHECK())
})();
