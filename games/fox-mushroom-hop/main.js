'use strict';
(()=>{
const modes=[
 {name:'簡單',rows:3,min:3,max:4},
 {name:'普通',rows:4,min:5,max:6},
 {name:'困難',rows:4,min:7,max:8}
];
const indices=n=>Array.from({length:n},(_,i)=>i);
const random=n=>Math.floor(Math.random()*n),bit=n=>1<<n,has=(m,i)=>!!(m&bit(i));
function count(m){let k=0;for(;m;m&=m-1)k++;return k}
function shuffle(items){
 const v=items.slice();
 for(let i=v.length-1;i>0;i--){const j=random(i+1);[v[i],v[j]]=[v[j],v[i]]}
 return v
}
function makeHops(rows){
 const result=[];
 for(let a=0;a<4*rows;a++){
  for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const r=Math.floor(a/4)+dr*2,c=a%4+dc*2;
   if(c<0||c>3||r<0||r>=rows)continue;
   const b=r*4+c,mid=(a+b)/2;
   const source=bit(a)|bit(mid),dest=bit(b);
   result.push({a,b,mid,source,dest,mask:source|dest})
  }
 }
 return result
}
const hops={3:makeHops(3),4:makeHops(4)};
const moves=(rows,m)=>hops[rows].filter(h=>(m&h.mask)===h.source);
const seed=[2,6,8,11,12,13].reduce((m,i)=>m|bit(i),0),recent=[];
function solve(p,m=p.start,memo=new Map()){
 if(m===bit(p.goal))return [];
 if(memo.has(m))return memo.get(m);
 for(const h of moves(p.rows,m)){
  const next=solve(p,m^h.mask,memo);
  if(next){const path=[h,...next];memo.set(m,path);return path}
 }
 memo.set(m,null);return null
}
function generate(index,cache=recent,first=false){
 const {rows,min,max}=modes[index];
 const total=first?5:min+random(max-min+1);
 function expand(m,goal,k){
  if(k===0)return cache.includes(m+':'+goal)?0:m;
  for(const h of shuffle(hops[rows].filter(h=>(m&h.mask)===h.dest))){
   const result=expand(m^h.mask,goal,k-1);
   if(result)return result
  }
  return 0
 }
 for(const goal of first?[6]:shuffle(indices(rows*4))){
  const start=first?seed:expand(bit(goal),goal,total);
  if(!start)continue;
  const sig=start+':'+goal,p={rows,goal,start,total,sig};
  if(count(start)!==total+1||!solve(p))continue;
  cache.push(sig);if(cache.length>20)cache.shift();
  return p
 }
 throw Error('無法產生可解題目')
}
function valid(p){
 const path=solve(p);let m=p.start;
 if(!path||count(m)!==p.total+1||path.length!==p.total)return false;
 for(const h of path){
  if((m&h.mask)!==h.source)return false;
  m^=h.mask
 }
 return m===bit(p.goal)
}
function SELF_CHECK(){
 const r={tribute:valid(generate(1,[],true))};
 modes.forEach((v,i)=>{
  const list=[];
  r[v.name]=indices(24).every(()=>{
   const p=generate(i,list);
   return p.total>=v.min&&p.total<=v.max&&valid(p)&&list.length<=20&&new Set(list).size===list.length
  })
 });
 return r
}
const $=id=>document.getElementById(id),game=$('game'),now=()=>performance.now();
const cream='#fff7e5',ink='#6b442b',edge='#976743',wood='#c89f73',blue='#6e93ac',pale='#9acbd6';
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
const shadow=(x,y,w,h,r)=>rect(x,y+9,w,h,r,'#815032','opacity=".15"')+rect(x,y+5,w,h,r,'#885735','opacity=".14"');
const grain=(x,y,w,h,r)=>rect(x,y,w,h,r,url('woodLines'));
const star='M-4 -16Q0 -24 4 -16L9 -8 18 -6Q24 -5 19 0L13 7 14 16Q15 22 9 19L0 14 -9 19Q-15 22 -14 16L-13 7 -19 0Q-24 -5 -18 -6L-9 -8Z';
const waveShape='M-18 3Q-8 4 -1 -3Q8 3 18 3';
const defs=
 grad('maple',['#f6d8ac','#e9c28e','#dfb17b','#edc590'])+
 grad('rim',['#f7dfbc','#deb47f','#c89f73','#f2cf9f'])+
 grad('paperCard',['#fffaf0','#faeed4','#f4dfb9'])+
 grad('sea',['#89acbd','#779db2','#6e93ac'],'x1=".3" y1="0" x2=".84" y2="1"')+
 grad('water',['#c4e5df','#9acbd6','#82c2d0'],'x2=".65" y2="1"')+
 grad('log',['#f6ce93','#df9f5d','#b87543','#93512e'])+
 grad('bark',['#ca945b','#a56739','#ddad72','#b77a47','#915835'],'x2="1" y2=".1"')+
 grad('fur',['#c8b8a5','#e1d3be','#f4ecda','#fff6df'],'x1=".78" y1=".04" x2=".35" y2="1"')+
 grad('cloth',['#ffe59d','#ffcd58','#eca139'])+
 grad('selected',['#afc885','#8baa5b','#719345'])+
 grad('gold',['#fff9c4','#ffdb78','#f7b146'])+
 '<radialGradient id="paperLight"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#faf4e6"/></radialGradient>'+
 '<radialGradient id="halo"><stop stop-color="#fff7ab"/><stop offset=".7" stop-color="#ffd373" stop-opacity=".68"/><stop offset="1" stop-color="#ffd478" stop-opacity="0"/></radialGradient>'+
 '<pattern id="woodLines" width="157" height="47" patternUnits="userSpaceOnUse">'+line('M-4 8C61 11 76 -2 113 8Q130 13 162 8M-6 27Q14 21 56 26T163 27M36 38Q93 31 119 39T36 38M71 17Q112 8 124 17M6 43Q24 39 34 40','#9c603d',1.6,'opacity=".18"')+line('M-2 30Q33 24 56 30T162 30M29 12Q55 6 89 9','#fff5c5',1.6,'opacity=".37"')+'</pattern>'+
 '<filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter><pattern id="fibers" width="128" height="128" patternUnits="userSpaceOnUse"><rect width="128" height="128" filter="url(#noise)" opacity=".16"/></pattern>'+
 def('star',draw(path(star,url('gold'))+hi('M-4 -8 0 -16'), '#ac6c31',2.4))+
 def('twinkle',path('M0 -17Q2 -2 14 0Q1 3 0 17Q-1 2 -14 0Q-1 -2 0 -17Z','#fffbea',stroke('#efb349',1.5)))+
 def('pin',circ(0,2,7,'#875d40','opacity=".53"')+circ(0,0,6.5,url('rim'),stroke('#8d6243',1.8))+hi('M-3 -2Q-1 -5 2 -3',1.7))+
 def('waves',line(waveShape,'#fffdf5',3.5)+at(-24,-23,line(waveShape,'#f4fff9',3.8),.86)+at(-17,24,line(waveShape,'#f4fff9',3.5),.91)+at(25,-20,line(waveShape,'#f4fff9',3.5),.68))+
 def('foam',circ(0,0,10,'#e8fdff','fill-opacity=".55"'+stroke('#fff',2))+hi('M-6 -2Q-5 -6 -2 -6',2.5))+
 def('shell',draw(path('M-17 17Q-36 -4 -22 -10Q-17 -21 -9 -17Q1 -27 10 -17Q21 -20 24 -8Q34 0 16 17Q2 23 -17 17Z','#f4cda4')+line('M-10 16 -21 -8M-4 18 -10 -15M5 17 10 -16M12 14 23 -6','#c2835e',2.4),'#b37955',2.3))+
 def('finger',draw(path('M6 96Q-30 84 -39 67Q-41 57 -29 57L-7 64 -49 7C-56 -7 -41 -14 -33 -3L-9 25Q-6 12 7 20Q10 8 23 16Q30 6 40 17L56 36Q68 52 66 76L75 99','#ffdbb9')+line('M-9 25 -3 33M7 20 13 27M23 16 29 23','#ac785a',2.9)+hi('M-45 2Q-40 -3 -37 4',3),'#905c41',3.3));
function box(x,y,w,h,r=22){
 return shadow(x,y,w,h,r)+rect(x,y+5,w,h,r,'#b68254',stroke('#936040',2.6))+rect(x,y,w,h,r,url('rim'),stroke('#9a6a42',2.8))+grain(x,y,w,h,r)+rect(x+5,y+5,w-10,h-10,r-4,'none',stroke('#fff0c9',2)+' opacity=".6"')
}
function inset(x,y,w,h,r=17){
 return rect(x,y-3,w,h+4,r,'#b18155')+rect(x,y,w,h,r,url('paperCard'),stroke('#c89e6b',1.8))
}
function ribbon(){
 const tails='M96 68Q57 73 6 94L31 121 19 161Q53 150 90 147L106 87M399 68Q439 73 489 94L464 121 476 161Q442 150 405 147L389 87';
 const d='M49 54Q249 -1 446 54Q460 58 457 71L443 134Q441 144 429 141Q247 102 66 141Q55 144 52 132L38 71Q35 58 49 54Z';
 return at(53,12,at(1,6,path(tails,'#a57245',stroke('#845332',3))+path(d,'#a57245',stroke('#845332',3)))+
 path(tails,url('rim'),stroke('#905c37',3))+path(tails,url('woodLines'))+
 path('M53 132L90 147 84 119M441 132L405 147 413 119','#ac7548',stroke('#875330',2.3))+
 path(d,url('maple'),stroke('#895934',3.2))+path(d,url('woodLines'))+hi('M47 65Q233 8 448 65',4)+
 '<path id="curve" fill="none" d="M37 115 Q248 66 458 115"/><text font-size="44" font-weight="900" letter-spacing="1.6" stroke="#84542f" stroke-linejoin="round" stroke-width="8" paint-order="stroke" fill="#fff4d6"><textPath href="#curve" xlink:href="#curve" startOffset="50%" text-anchor="middle">小狐狸跳跳收蘑菇</textPath></text>',1.238)
}
const ringC=2*Math.PI*53;
function disk(r,fill=url('paperCard')){
 return circ(0,7,r+1,'#7d4b2c','opacity=".2"')+circ(0,4,r,'#b58050',stroke('#91613d',2.6))+circ(0,0,r,url('rim'),stroke('#956744',2.5))+circ(0,0,r,url('woodLines'))+circ(0,-1,r-8,fill,stroke('#b78b60',2.2))+
 line('M'+(-r*.77)+' '+(-r*.22)+'Q'+(-r*.58)+' '+(-r*.78)+' 0 '+(-r*.8),'#fffdf6',2.5,'opacity=".83"')
}
const fade=(s,k)=>g(s,'opacity="'+k+'"'),flip=s=>g(s,'transform="scale(-1 1)"'),pair=s=>s+flip(s);
const brown='#805234',crema='#fff1d5';
const cut=(d,w=12)=>at(0,6,path(d,'#947051','opacity=".26"'+stroke('#8d623f',w+4)))+path(d,crema,stroke('#c0a17c',w+2))+path(d,crema,stroke(crema,w));
function header(){
 const ask=line('M-15 -12C-14 -38 28 -27 14 -8Q11 -5 4 0Q-2 4 -1 10','#98653c',9)+circ(-1,25,5.3,'#99643f');
 const sound=path('M-16 -6H-8L2 -15V15L-8 6H-16Z','#98633c',stroke('#98633c',2.5))+line(mute?'M10 -6 21 6M21 -6 10 6':'M10 -7Q17 0 10 7M16 -12Q28 0 16 12','#98633c',3.5);
 return ribbon()+at(159,173,box(0,0,249,52,26)+inset(3,4,243,45,23)+at(124.5,26,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',rect(-70,-21,140,43,22,url('selected'),stroke('#728654',1.7))+text(0,8,modes[mode].name,23,'#fffaea'))+hit(-70,-21,140,42,25,14))))+
  at(1225,100,button('audio',mute?'開啟音效':'關閉音效',cl('press',disk(36)+sound)+hit(-36,-36,72,72,49,14)))+
  at(1352,100,button('hint','提示',cl('press',disk(53)+ask)+hit(-53,-53,106,106,68,14)))+
  at(1495,100,button('reset','按住 0.8 秒重置',cl('press',disk(59)+text(0,10,'重置',30))+
  '<circle id="resetRing" cx="0" cy="0" r="53" transform="rotate(-90)" fill="none" stroke="#e8a034" stroke-width="8" stroke-dasharray="'+ringC+'" stroke-dashoffset="'+ringC+'"/>'+text(0,96,'按住 0.8 秒',23)+hit(-59,-59,118,118,73,14)))
}
function stars(n){
 return seq(3,i=>at(447+43*i,199,at(0,4,path(star,'#cdae89',stroke('#c3a585',8)))+path(star,cream,stroke(cream,8))+(i<n?cl('pop earned',use('star')):path(star,'#d2ab7d',stroke('#93633e',2.7))),.9))
}
const forest=grad('moss',['#c2d784','#9ebc66','#78944b'])+
 grad('oak',['#f5cc96','#e1b97e','#e8bf8e'])+grad('lightwood',['#edc796','#f7ddb3','#efd1a5'])+
 grad('shroom',['#fba174','#e47557','#d96b5c','#bf513d'],'x1=".18" y1=".02" x2=".71" y2=".95"')+
 grad('stem',['#e3c099','#fff0d1','#e4bf91'],'x2="1" y2=".2"')+grad('foxFur',['#ffc16f','#e9954c','#c76b39'])+
 grad('orange',['#f5ac5d','#ce6934','#98502c','#70402a'])+grad('silk',['#fff6dc','#f9deb3'])+
 '<linearGradient id="basketWood"><stop stop-color="#976036"/><stop offset=".3" stop-color="#d89e5d"/><stop offset=".65" stop-color="#f2bf78"/><stop offset="1" stop-color="#9b6036"/></linearGradient>'+
 '<radialGradient id="hollow"><stop stop-color="#734223"/><stop offset=".75" stop-color="#8e5632"/><stop offset="1" stop-color="#bc8052"/></radialGradient>'+
 '<pattern id="weave" width="26" height="17" patternUnits="userSpaceOnUse">'+line('M0 0H26M0 8H26M5 0V8M18 8V17','#8e542b',2.1,'opacity=".65"')+line('M8 3H26M0 12H14','#ffe2ac',1.8,'opacity=".52"')+'</pattern>';
function mushroom(){
 const cap='M-51 -45C-50 -59 -28 -88 -9 -91C17 -97 34 -76 48 -56C65 -28 33 -28 14 -32Q1 -35 -15 -32Q-53 -24 -51 -45Z';
 const shape='M-17 -29C-84 -20 -42 -78 -14 -89C20 -104 57 -58 51 -42Q49 -25 18 -28L21 1C23 18 -23 18 -21 1Z';
 return cut(shape,12)+path('M-14 -36Q-16 -19 -20 0C-22 15 22 15 20 1Q17 -16 14 -36Z',url('stem'),stroke('#8b5d37',2.9))+
  hi('M-12 -17L-14 2',3)+oval(0,-39,48,18,'#f6d4a2',stroke('#9d673b',2.8))+
  seq(11,j=>line('M'+(j*8-40)+' -37l'+(5-j)*1.5+' '+(11-Math.abs(j-5)*.94),'#a37349',1.5))+
  path(cap,url('shroom'),stroke('#934829',3.15))+
  at(-21,-74,oval(0,0,9.2,5.4,'#fff0c9'),1,-38)+at(22,-72,oval(0,0,8.7,6,'#ffe7bb'),1,45)+
  oval(-3,-53,8.2,7.8,'#fff0c9')+oval(34,-47,6.6,6.8,'#ffdfa7')+oval(-37,-51,4.2,6,'#ffe8bf')+
  hi('M-39 -63Q-34 -72 -30 -74M-12 -85Q-7 -88 2 -87',2.7)
}
function stump(goal){
 const d=goal?'M-76 -4C-78 -48 63 -55 75 -10Q78 17 91 27Q101 43 66 41L56 52Q47 59 27 52L8 56Q0 59 -17 55L-36 51Q-57 60 -64 45Q-101 50 -89 30Q-76 20 -76 -4Z':
 'M-86 -1C-89 -54 85 -51 86 -1L89 22Q85 37 60 44Q56 49 35 48Q19 56 -2 54Q-15 55 -34 50Q-57 51 -70 41Q-91 36 -89 22Z';
 const r=goal?75:86;
 const grass='M-84 -8Q-75 -23 -56 -26Q-54 -36 -44 -30C-25 -39 29 -38 49 -30Q58 -35 63 -26C94 -16 93 9 64 18Q58 15 54 31Q48 23 39 25Q7 36 -27 28Q-36 32 -42 25Q-46 28 -52 33Q-58 21 -62 22Q-90 14 -84 -8Z';
 return oval(0,44,103,24,'#905535','opacity=".18"')+cut(d,goal?13:12)+path(d,url('bark'),stroke('#83502f',3.1))+
 seq(13,j=>line('M'+((j-6)*r/7)+' 8l'+((j-6)*.56)+' '+(39-Math.abs(j-6)*2),j%3===1?'#dda66e':'#8c522f',j%3===2?3:2,'opacity=".68"'))+
 (goal?oval(0,-5,76,33,url('gold'),stroke('#8d5229',2.6))+oval(0,-5,68,27,'#ffed9a',stroke('#e3a447',2))+
  oval(0,-5,53,20,url('hollow'),stroke('#9d5b32',2.3))+hi('M-61 -14Q-44 -32 5 -30',3.6)+
  path(d,'none',stroke('#ffd768',6.5))+seq(5,i=>use('star',(i-2)*32,38-(i-2)**2*3,i===2?.57:.41,(i-2)*11)):
  path(grass,url('moss'),stroke('#77883d',2.6))+oval(0,-4,76,28,url('oak'),stroke('#bb8b57',1.8))+
  seq(5,i=>oval(-4+i,-4,9+14*i,3+4.25*i,'none',stroke('#c29561',1.7)))+
  hi('M-66 -12Q-55 -24 -20 -26',2.6)+
  [[-65,-24],[-54,22],[45,21],[59,-24]].map(([x,y])=>at(x,y,path('M-5 3Q-12 -7 -5 -4Q-6 -16 1 -7Q12 -11 6 1L1 5Z','#9eb95d',stroke('#7b8c46',1.6)),.85)).join(''))
}
function tray(){
 const x=179,y=261,w=942,h=581;
 const corners='M183 266 215 297M1116 266 1086 297M183 838 215 812M1116 839 1088 812';
 return rect(x-3,y+15,w+6,h,21,'#835233','opacity=".18"')+rect(x,y+11,w,h,19,url('bark'),stroke('#86512f',3))+
  box(x,y,w,h,17)+line(corners,'#a47042',3)+rect(197,279,906,543,11,'#99643b',stroke('#84522e',2.9))+
  grain(199,280,900,540,10)+rect(207,295,886,522,7,url('lightwood'),stroke('#8e5836',2.6))+
  fade(grain(208,295,884,520,7),.41)+hi('M198 825H1102',2.9)+
  line('M206 283H1091','#dca769',2.3)+seq(4,i=>line('M213 '+(429+i*123)+'h871','#a07341',2,'opacity=".11"'))
}
function foxArt(){
 const dark='#764328',ivory='#ffedcc';
 const stage='M-89 1Q-99 -33 -4 -35Q81 -38 90 -9L92 34L115 14Q130 4 132 23Q116 42 109 66L123 92Q125 107 96 101Q-1 113 -102 95Q-120 90 -102 70Z';
 const pedestal=oval(0,91,132,20,'#b58655','opacity=".21"')+cut(stage,13)+path(stage,url('bark'),stroke(brown,3.4))+
  seq(14,i=>line('M'+(i*12.5-81)+' 11q1 43 '+(i-6)*1.5+' 73',i%3?'#8b5333':'#ffd48c',2.5,'opacity=".58"'))+
  at(124,18,oval(0,0,8,12,'#acc071',stroke('#7a582f',2.2)),1,-17)+oval(0,0,91,26,url('oak'),stroke('#8b5935',3.2))+
  seq(4,i=>oval(0,-1,27+15*i,6+4*i,'none',stroke('#bd8c54',1.8)))+oval(0,-4,58,13,'#90532b','opacity=".4"');
 const tailPath='M29 -62C118 -19 143 -95 143 -132Q146 -155 165 -167C125 -190 80 -155 74 -124Q61 -94 36 -110Z';
 const tail=cl('tail',cut(tailPath,13)+path(tailPath,url('foxFur'),stroke(dark,3.4))+
  path('M86 -143Q117 -182 161 -166Q139 -151 139 -108L126 -117 121 -103 110 -123 100 -119 101 -137 82 -132Z',ivory)+
  line('M75 -63Q116 -61 131 -99','#a3532e',2.5));
 const bodyShape='M-42 -132Q-66 -76 -44 -37L-46 -10Q-55 5 -22 0L-13 -34Q0 -30 13 -34L20 -7Q19 9 46 1L46 -35Q69 -93 42 -132Z';
 const body=cut(bodyShape,12)+path(bodyShape,url('foxFur'),stroke(dark,3.2))+
  pair(path('M17 -29L26 -24 28 -30 33 -26 40 -31 45 -26 44 -6Q46 4 23 0Z',url('orange'))+
   line('M30 -1L29 -6M38 -2L38 -7',dark,1.8))+
  path('M-27 -139Q-46 -47 -8 -44Q32 -38 20 -129Z',url('silk'))+line('M-24 -98l3 7M-15 -100l4 5','#dcab72',2.5);
 const paw=path('M-34 -125Q-69 -100 -84 -84Q-98 -59 -75 -63Q-53 -67 -38 -87',url('orange'),stroke(dark,3));
 const scarf=draw(path('M9 -123L21 -77L46 -83L36 -131',url('moss'))+
  path('M-52 -147Q3 -115 52 -151L51 -128Q-5 -99 -54 -128Z',url('moss'))+
  line('M23 -80L26 -70M29 -81L32 -72M36 -82L39 -73M43 -84L46 -76','#6b7839',4)+hi('M-44 -136Q-28 -123 6 -124',2.9), '#5e6b31',3.2);
 const face='M-72 -214Q-86 -245 -70 -293Q-45 -282 -23 -263L-7 -267L-14 -274Q0 -272 8 -262L26 -259Q49 -285 74 -288Q83 -252 69 -215Q75 -193 94 -185L83 -178L93 -173Q65 -133 3 -136Q-59 -133 -91 -171L-81 -178L-94 -184Q-81 -190 -72 -214Z';
 const eye=cl('blink',oval(0,0,7.1,10,'#4e261c')+circ(-1.7,-3,2.1,'#ffeed7'));
 const head=cut(face,15)+path(face,url('foxFur'),stroke(dark,3.7))+
  pair(path('M-65 -236Q-75 -255 -66 -282Q-46 -270 -38 -257Q-54 -251 -65 -236Z','#954726')+
   path('M-67 -237Q-72 -259 -65 -272L-45 -256L-52 -255L-49 -248L-59 -249L-61 -238Z',ivory))+
  path('M-88 -184Q-63 -195 -39 -181C-11 -172 -21 -187 0 -187Q12 -187 24 -180Q51 -183 63 -186L89 -184L79 -178 88 -173Q28 -107 -86 -172L-77 -178Z',url('silk'))+
  pair(at(32,-193,eye)+line('M29 -218Q34 -224 40 -218','#9b542d',2.6)+oval(54,-171,12,6,'#f4ac89')+line('M54 -161L63 -165','#efbe8c',2.2))+
  path('M-16 -165Q0 -132 16 -165Z','#83392a',stroke('#662d21',2.6))+path('M-8 -154Q0 -162 8 -154Q1 -146 -8 -154','#f29485')+
  line('M0 -175V-168Q9 -159 18 -168M0 -168Q-9 -159 -18 -168',dark,2.9)+
  path('M-10 -178C-13 -185 13 -185 10 -178Q0 -166 -10 -178','#573121',stroke('#512b1b',2.2))+hi('M-5 -180H1',1.7)+
  line('M-21 -250L-15 -243M-10 -253L-6 -245M-1 -248L3 -239','#ffce82',2.4);
 return at(1394,713,pedestal+def('fox',tail+body+def('paw',paw)+flip(paw)+cl('breathe',scarf+at(0,0,head,1,3))))
}
function basketArt(n){
 const handle='M-72 -13C-81 -154 71 -160 69 -15';
 const reed='M-68 -8L-57 51Q-53 81 0 79Q49 80 56 55L68 -8Z';
 const fruit=[[0,-16,0],[-36,-10,-21],[34,-12,20],[-18,-33,-15],[20,-35,15],[1,-52,3],[-37,-47,-23],[35,-46,23]];
 const stacks=fruit.slice(0,n).map(([x,y,r],i)=>at(x,y,i===n-1?cl('pop',use('red')):use('red'),.49,r)).reverse().join('');
 return at(1247,709,oval(2,78,85,12,'#b58147','opacity=".27"')+line(handle,crema,31)+line(handle,brown,19)+line(handle,'#e6b371',14)+line(handle,'#a47041',12,'stroke-dasharray="3 9"')+
  cut(reed,13)+path(reed,url('basketWood'),stroke(brown,3))+path(reed,url('weave'))+
  oval(0,-8,70,15,'#87502d',stroke('#744623',3))+stacks+
  line('M-69 -9Q-66 13 1 10Q69 11 69 -9',brown,18)+
  line('M-69 -9Q-66 13 1 10Q69 11 69 -9','#eab672',13)+
  line('M-69 -9Q-66 13 1 10Q69 11 69 -9','#ae723b',11,'stroke-dasharray="3 9"')+line('M-59 46Q5 60 58 45','#9c6330',3))
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('fox-mushroom-hop');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),mute=false,puzzle,mask=0,selected=-1,historyStack=[],won=false,stuck=false,busy=false,press=null,reset=null;
let raf=0,confetti=0,msgTimer=0,autoDemo=0,hinting=false,backGuide=false;
const set=(id,k,v)=>$(id).setAttribute(k,String(v)),move=(id,x,y,k=1,r=0)=>set(id,'transform',tr(x,y,k,r));
const locationOf=i=>[329+214*(i%4),puzzle.rows===3?372+171*Math.floor(i/4):353+130*Math.floor(i/4)];
const here=(i,s,k=1)=>at(...locationOf(i),s,k);
const qty=()=>historyStack.length;
const itemSize=()=>puzzle.rows===3?1.06:.945;
function mount(){
 $('defs').innerHTML=defs+forest+def('base',stump(false))+def('golden',stump(true))+def('red',mushroom());
 $('paper').innerHTML=rect(0,0,1600,900,0,url('paperLight'));
 $('grain').innerHTML=rect(0,0,1600,900,0,url('fibers'),'opacity=".74"');
 $('tray').innerHTML=tray();
 $('guideFox').innerHTML=foxArt()
}
function layout(){
 $('hud').innerHTML=header();
 const h=puzzle.rows===3?63:51;
 $('tiles').innerHTML=seq(puzzle.rows*4,i=>here(i,button('cell'+i,'樹樁',(i!==puzzle.goal?use('base'):'' )+hit(-93,-h-8,186,h*2,44,14),'id="cell'+i+'"')));
 $('target').innerHTML=here(puzzle.goal,cl('pulse',oval(0,7,138,88,url('halo')))+use('golden')+
  at(-81,-35,cl('spark',use('twinkle',0,0,.92)))+at(82,-24,cl('spark',use('twinkle',0,0,.72))))
}
function ground(i,selected=false){
 return here(i,oval(0,0,54,15,'#88421f','opacity=".22"')+(selected?cl('bob',use('red')):use('red')),itemSize())
}
function pieces(hidden=[]){
 $('pieces').innerHTML=seq(puzzle.rows*4,i=>{
  const full=has(mask,i);
  set('cell'+i,'aria-label','第'+(Math.floor(i/4)+1)+'列第'+(i%4+1)+'欄，'+(i===puzzle.goal?'星星樹樁，':'')+(full?'蘑菇':'空位'));
  set('cell'+i,'aria-pressed',i===selected);
  return full&&!hidden.includes(i)?def('piece'+i,ground(i,i===selected)):''
 })
}
function dashed(i){
 return here(i,cl('pulse',oval(0,-4,81,35,url('halo'))+
  oval(0,-4,68,26,'none',stroke('#b07a2a',7)+' stroke-dasharray="12 14"')+
  oval(0,-4,68,26,'none',stroke('#fff6a8',4.2)+' stroke-dasharray="12 14"')+
  at(58,-20,cl('spark',use('twinkle',0,0,.8)))))
}
function arrow(h){
 const [x,y]=locationOf(h.a),[u,v]=locationOf(h.b);
 const dx=Math.sign(u-x),dy=Math.sign(v-y);
 let sx,sy,cx,cy,ex,ey;
 if(dx){sx=x+dx*66;sy=y-60;cx=(x+u)/2;cy=y-185;ex=u-dx*26;ey=v-30}
 else{
  const side=h.a%4<2?1:-1;
  sx=x+side*57;sy=y-34+dy*20;cx=x+side*160;cy=(y+v)/2-37;ex=u+side*43;ey=v-dy*23
 }
 const rot=Math.atan2(ey-cy,ex-cx)*180/Math.PI;
 const d='M'+sx+' '+sy+'Q'+cx+' '+cy+' '+ex+' '+ey;
 const pathHead='M-29 -16L3 0 -29 16 -23 0Z';
 return line(d,cream,18)+line(d,'#b78032',9,'stroke-dasharray="17 17"')+line(d,'#ffcf69',5,'stroke-dasharray="17 17"')+
  at(ex,ey,path(pathHead,'#ffd069',stroke(cream,13))+path(pathHead,'#ffd069',stroke('#ac752f',3)),1,rot)+
  at(u+57,v+22,cl('guide',use('finger',0,0,.78)))
}
function showPick(h=null){
 const legal=moves(puzzle.rows,mask).filter(a=>a.a===selected);
 $('rings').innerHTML=selected<0?'':here(selected,cl('pulse',oval(0,-35,96,84,url('halo'))+oval(0,-4,84,34,'none',stroke('#fff8b6',5))))+legal.map(a=>dashed(a.b)).join('');
 $('hints').innerHTML=h?arrow(h):'';
 hinting=!!h;pieces()
}
function starsArt(n){
 $('awards').innerHTML=stars(n);
 $('advance').innerHTML=n?at(899,132,button('next','下一題',cl('pop',cl('press',box(-138,-44,276,88,43)+rect(-129,-37,258,74,35,url('gold'),stroke('#b27638',2.2))+text(-13,13,'下一題',36)+line('M68 -11 81 0 68 12',ink,6)))+hit(-134,-42,268,87,55,14))):''
}
function updateUndo(){
 const glyph=line('M-18 -9H8C30 -9 29 16 8 16H-9M-6 -22 -21 -9 -6 4',brown,7);
 const active=qty()>0;
 const art=cl('press',box(-66,-58,132,119,34)+inset(-58,-50,116,102,27)+at(0,-17,glyph,.87)+text(0,34,'退一步',25));
 $('undo').innerHTML=at(88,548,button('undo','退一步',((stuck||backGuide)&&active?cl('pulse',oval(0,0,102,99,url('halo'))+rect(-69,-62,138,128,38,'none',stroke('#ffc547',6)))+cl('bob',art):active?art:fade(art,.7))+hit(-64,-58,128,118,39,14),'aria-disabled="'+!active+'"'))
}
function speech(line){
 const outline='M-125 -52H125Q171 -52 171 -8V9Q171 51 126 51H-49Q-50 66 -32 85Q-63 81 -81 51H-125Q-172 51 -172 7V-8Q-172 -52 -125 -52Z';
 $('talk').innerHTML=at(1338,330,path(outline,'#fffcf1',stroke('#b7946e',3.2))+text(0,12,line,line.length>10?25:line.length>8?30:36));
 $('read').textContent=line+' 已收 '+qty()+' / '+puzzle.total
}
function defaultTalk(){
 speech(stuck||backGuide?'再試一步吧！':won?mask===bit(puzzle.goal)?'太棒了！':'蘑菇都收好囉！':'跳過蘑菇收起來！')
}
function status(){
 $('basket').innerHTML=basketArt(qty());
 $('progress').innerHTML=at(1374,819,box(-112,-34,224,68,15)+inset(-104,-27,208,54,11)+text(0,12,'已收 '+qty()+' / '+puzzle.total,34))
}
function render(){
 won=count(mask)===1;stuck=!won&&moves(puzzle.rows,mask).length===0;
 backGuide=false;selected=-1;showPick();updateUndo();status();defaultTalk();
 starsArt(won?(mask===bit(puzzle.goal)?3:2):0)
}
let audio,master,surf,lastSplash=-200;
function unlock(){
 try{
  if(!audio){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   audio=new Audio();master=audio.createGain();master.gain.value=mute?0:.42;master.connect(audio.destination);
   surf=audio.createBuffer(1,Math.floor(audio.sampleRate*.34),audio.sampleRate);
   const a=surf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{audio=null}
}
function note(f,d=0,len=.34,v=.18,to=f){
 if(!audio||mute)return;
 const t=audio.currentTime+d,o=audio.createOscillator(),gain=audio.createGain();
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(v,t+.011);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(gain);gain.connect(master);o.start(t);o.stop(t+len+.005)
}
function knock(){note(377,0,.145,.33,220);note(695,0,.098,.13,360)}
function chime(){note(659,.05,.34,.16);note(988,.15,.47,.13)}
function effect(id,markup,ms){
 const node=document.createElementNS('http://www.w3.org/2000/svg','g');node.innerHTML=markup;
 $(id).appendChild(node);setTimeout(()=>node.remove(),ms)
}
const motionOff=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const colors=['#86ac63','#f9bb57','#dd7460','#a6cf90','#cc8e48'];
function spring(){
 note(246,0,.35,.22,832);note(489,.055,.27,.082,1190)
}
function swoosh(){
 if(!audio||mute)return;
 const t=audio.currentTime,b=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
 b.buffer=surf;f.type='bandpass';f.frequency.setValueAtTime(1340,t);f.frequency.exponentialRampToValueAtTime(366,t+.28);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.16,t+.075);v.gain.exponentialRampToValueAtTime(.0001,t+.32);
 b.connect(f);f.connect(v);v.connect(master);b.start(t);note(465,.01,.21,.095,267)
}
function cheer(){
 $('fox').classList.add('tada');$('paw').classList.add('flutter');
 [523.25,659,784,1046.5,880,1174.7,1046.5].forEach((f,i)=>{
  const t=[.12,.26,.39,.59,.78,.91,1.08][i];
  note(f,t,i===6?.65:.42,.18);note(f*2,t,.28,.034);if(i%3===0)note(f/2,t,.39,.114)
 });
 const start=now();
 function burst(t){
  const elapsed=t-start;
  $('party').innerHTML=seq(motionOff?10:67,j=>{
   const u=(elapsed-(j*149)%467)/(1570+(j*281)%420);if(u<0||u>=1)return '';
   const item=j%8===0?use('star',0,0,.53):j%11===0?use('red',0,0,.26):j%6===0?use('twinkle',0,0,.82):rect(-5,-9,10,18,4,colors[j%colors.length]);
   return at(747+(j*513%1640-820)*u,615-(1965+j*76%623)*u+2096*u*u,item,Math.min(1,(1-u)*6),j*42+395*u)
  });
  if(elapsed<2500)confetti=requestAnimationFrame(burst);else $('party').innerHTML=''
 }
 confetti=requestAnimationFrame(burst)
}
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>n*n*(3-2*n),mix=(a,b,t)=>a+(b-a)*t;
function quiet(){
 clearTimeout(msgTimer);clearTimeout(autoDemo);$('tip').innerHTML='';
 if(backGuide){backGuide=false;updateUndo()}
}
function stopEffects(){
 cancelAnimationFrame(raf);cancelAnimationFrame(confetti);
 $('fox').classList.remove('tada');$('paw').classList.remove('flutter');
 $('animation').innerHTML=$('party').innerHTML='';
 busy=false;press=null;quiet()
}
function jump(h){
 if(won||busy||(mask&h.mask)!==h.source)return;
 quiet();busy=true;selected=-1;hinting=false;
 $('rings').innerHTML=$('hints').innerHTML='';
 pieces([h.a,h.mid]);historyStack.push(mask);mask^=h.mask;
 updateUndo();spring();
 const [x,y]=locationOf(h.a),[mx,my]=locationOf(h.mid),[tx,ty]=locationOf(h.b);
 const k=itemSize(),start=now(),sign=h.a%4<2?1:-1;
 const ms=motionOff?135:790;
 let landed=false;
 $('animation').innerHTML=def('shade',oval(0,0,48,13,'#784627','opacity=".28"'))+def('jumper',use('red'))+def('flight',use('red'));
 function step(t){
  const u=clamp((t-start)/ms),j=ease(clamp(u/.73)),a=Math.sin(j*Math.PI);
  const v=clamp((u-.27)/.73),w=ease(v),b=Math.sin(v*Math.PI);
  const hx=mix(x,tx,j)+(x===tx?a*86*sign:0);
  const hy=mix(y,ty,j)-a*(x===tx?40:127);
  move('shade',mix(x,tx,j),mix(y,ty,j),k*(1-a*.57));
  move('jumper',hx,hy,k*(1+a*.08),a*(tx<x?-12:12));
  move('flight',mix(mx,1247,w),mix(my,700,w)-b*187,k*(1-w*.58+Math.sin(Math.PI*clamp(v/.31))*.15),b*27);
  if(j===1&&!landed){landed=true;note(259,0,.128,.20,165)}
  if(u<1){raf=requestAnimationFrame(step);return}
  busy=false;$('animation').innerHTML='';render();
  note(345,0,.17,.16,170);chime();
  effect('party',at(1247,670,cl('glitter',use('twinkle',-52,-13,.87)+use('twinkle',25,-32,1.1)+use('twinkle',57,4,.7))),770);
  if(won)cheer()
 }
 step(start)
}
function undo(){
 if(!historyStack.length)return;
 stopEffects();mask=historyStack.pop();swoosh();render()
}
function hint(demo=false){
 if(won||busy)return;
 quiet();const route=solve(puzzle,mask);
 if(!demo)chime();
 if(!route){
  selected=-1;showPick();backGuide=true;updateUndo();defaultTalk();return
 }
 selected=route[0].a;showPick(route[0]);defaultTalk()
}
function say(msg){
 clearTimeout(msgTimer);speech(msg);msgTimer=setTimeout(defaultTalk,2300)
}
function choose(i){
 if(won||busy||i<0||i>=puzzle.rows*4)return;
 quiet();
 if(has(mask,i)){
  knock();selected=selected===i&&!hinting?-1:i;showPick();defaultTalk();
  if(selected>=0&&!stuck&&!moves(puzzle.rows,mask).some(h=>h.a===selected)){
   $('piece'+i).classList.add('shake');say('換一朵試試看！')
  }
  return
 }
 const move=moves(puzzle.rows,mask).find(h=>h.a===selected&&h.b===i);
 if(move){jump(move);return}
 if(stuck){defaultTalk();return}
 note(280,0,.17,.13,187);say(selected<0?'先點一朵蘑菇！':'點發光的空位！')
}
function restart(next=false,demo=false){
 stopEffects();stopReset();
 if(next)puzzle=generate(mode,recent,mode===1&&recent.length===0);
 historyStack=[];mask=puzzle.start;layout();render();
 if(demo)autoDemo=setTimeout(()=>{if(selected<0&&!press&&!reset&&!qty())hint(true)},4800)
}
function stopReset(){
 if(!reset)return;
 clearTimeout(reset.timer);cancelAnimationFrame(reset.frame);reset=null;
 set('resetRing','stroke-dashoffset',ringC)
}
function beginReset(id){
 const start=now();reset={id,start};
 function finish(){
  if(reset&&now()-start>=800){knock();restart(false);return true}
  return false
 }
 function ring(){
  if(!reset||finish())return;
  set('resetRing','stroke-dashoffset',ringC*(1-(now()-start)/800));
  reset.frame=requestAnimationFrame(ring)
 }
 reset.timer=setTimeout(finish,800);ring()
}
function action(k){
 if(reset||!k)return;
 if(k==='hint'){if(won){$('fox').classList.remove('tada');$('fox').getBoundingClientRect();$('fox').classList.add('tada')}else hint()}
 else if(k==='undo')undo();
 else if(k==='next'&&won){chime();restart(true)}
 else if(k==='diffPlaque'||k.startsWith('mode')){
  window.KPBDiffPicker?.open()
 }else if(k==='audio'){
  mute=!mute;if(master)master.gain.setTargetAtTime(mute?0:.42,audio.currentTime,.015);
  $('hud').innerHTML=header();note(680)
 }else if(k.startsWith('cell'))choose(Number(k.slice(4)))
}
const key=e=>e.target.closest?.('[data-k]')?.getAttribute('data-k');
function point(e){
 const q=game.createSVGPoint();q.x=e.clientX;q.y=e.clientY;
 return q.matrixTransform(game.getScreenCTM().inverse())
}
function tileAt(p,caps=true){
 if(caps){
  for(let i=0;i<puzzle.rows*4;i++)if(has(mask,i)){
   const [x,y]=locationOf(i),k=itemSize();
   if(((p.x-x)/(56*k))**2+((p.y-y+61*k)/(40*k))**2<=1)return i
  }
 }
 const j=Math.round((p.x-329)/214),r=Math.round((p.y-(puzzle.rows===3?364:345))/(puzzle.rows===3?171:130));
 if(j<0||j>=4||r<0||r>=puzzle.rows)return -1;
 return r*4+j
}
function down(e){
 if(e.button!==0||press||reset)return;unlock();
 const p=point(e),k=key(e);
 if(!k||k.startsWith('cell')){
  if(busy||won)return;
  const i=tileAt(p);if(i<0)return;
  clearTimeout(autoDemo);
  press={id:e.pointerId,p,i,k:'cell'+i,drag:false}
 }else if(k==='reset'){beginReset(e.pointerId)}
 else press={id:e.pointerId,k,p};
 e.preventDefault();try{game.setPointerCapture(e.pointerId)}catch{}
}
function dragging(e){
 if(reset?.id===e.pointerId){
  const q=point(e);if(Math.hypot(q.x-1495,q.y-100)>81)stopReset()
 }
 if(press?.id!==e.pointerId||press.i===undefined||!has(mask,press.i))return;
 const p=point(e),a=press.p;
 if(!press.drag&&Math.hypot(p.x-a.x,p.y-a.y)>32){
  quiet();press.drag=true;selected=press.i;showPick();defaultTalk()
 }
 if(press.drag){
  const [x,y]=locationOf(press.i);
  set('piece'+press.i,'opacity',.36);
  $('tip').innerHTML=use('red',p.x-a.x+x,p.y-a.y+y,itemSize())
 }
}
function up(e){
 if(reset?.id===e.pointerId){
  if(e.type==='pointerup'&&now()-reset.start>=800){knock();restart()}else stopReset()
 }
 if(press?.id!==e.pointerId)return;
 const {p,i,k,drag}=press;press=null;
 $('tip').innerHTML='';
 if(drag)showPick();
 if(e.type!=='pointerup')return;
 const b=point(e),distance=Math.hypot(b.x-p.x,b.y-p.y);
 if(i!==undefined&&(drag||distance>80)){
  const [x,y]=locationOf(i);
  const targets=[tileAt(b,false),tileAt({x:x+b.x-p.x,y:y+b.y-p.y},false)];
  const h=moves(puzzle.rows,mask).find(h=>h.a===i&&targets.includes(h.b));
  if(h)jump(h);return
 }
 if(distance<(i!==undefined?80:64))action(k)
}
game.addEventListener('pointerdown',down);
game.addEventListener('pointermove',dragging);
for(const k of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(k,up);
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&key(e)!=='reset')action(key(e))});
window.addEventListener('keydown',e=>{
 if(reset||press||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=key(e);
 if(e.key==='?'&&!e.repeat){unlock();hint();return}
 if((e.key==='Backspace'||e.key==='z')&&!e.repeat){e.preventDefault();unlock();undo();return}
 if(!k||!['Enter',' '].includes(e.key))return;
 e.preventDefault();if(e.repeat)return;
 unlock();if(k==='reset')beginReset('key');else action(k)
});
window.addEventListener('keyup',e=>{
 if(reset?.id==='key'&&['Enter',' '].includes(e.key)){
  if(now()-reset.start>=800)restart();else stopReset()
 }
});
function pause(){
 const drag=press?.drag;press=null;stopReset();$('tip').innerHTML='';if(drag)showPick()
}
document.addEventListener('visibilitychange',pause);window.addEventListener('blur',pause);
window.SELF_CHECK=SELF_CHECK;
console.log('小狐狸跳跳收蘑菇',SELF_CHECK());
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);note(552);restart(true);window.KPBDiffPicker?.refresh()}});
mount();restart(true,true);
})();
