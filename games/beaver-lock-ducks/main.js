'use strict';
(()=>{
const modes=[
 {name:'簡單',g:4,d:2,limit:6,patterns:[[1,1,2],[2,1,1]]},
 {name:'普通',g:5,d:2,limit:7,patterns:[[2,1,2],[2,1,2],[2,2,1],[1,2,2]]},
 {name:'困難',g:6,d:3,limit:8,patterns:[[1,1,2,1,1],[2,1,1,1,1],[1,1,1,1,2],[1,2,1,1,1],[1,1,1,2,1]]}
];
const indices=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((u,v)=>u+v,0),pick=a=>a[Math.floor(Math.random()*a.length)],on=(mask,i)=>!!(mask&(1<<i));
const seed=[[2,0],[1,0],[1,2],[0,2],[0,3]],cache=[];
function tally(gates,mask){
 const result=gates[0].map(()=>0);
 gates.forEach((v,i)=>{if(on(mask,i))v.forEach((n,d)=>result[d]+=n)});
 return result
}
function solves(gates,targets){
 const solutions=[];
 for(let mask=0;mask<1<<gates.length;mask++){
  if(tally(gates,mask).every((q,i)=>q===targets[i]))solutions.push(mask)
 }
 return solutions
}
function generate(level,history=cache,first=false){
 const {g,d,limit,patterns}=modes[level];
 for(;;){
  let gates=[];
  if(first)gates=seed.map(v=>v.slice());
  else pick(patterns).forEach((count,k)=>{
   for(let j=0;j<count;j++){
    const v=Array(d).fill(0),a=k>>1;
    if(k%2)[v[a],v[a+1]]=pick([[1,1],[1,2],[2,1]]);
    else v[a]=pick([1,2,3]);
    gates.push(v)
   }
  });
  const all=(1<<g)-1;
  const mask=first?13:1+Math.floor(Math.random()*(all-1));
  if(!gates.some((v,i)=>on(mask,i)&&v.filter(Boolean).length===2))continue;
  const targets=first?[3,4]:tally(gates,mask);
  if(targets.some(n=>n<2||n>limit))continue;
  const sig=gates.map(v=>v.join('')).join('.')+'/'+targets.join(',');
  if(history.includes(sig)&&!first)continue;
  const answers=solves(gates,targets);
  if(answers.length!==1||answers[0]!==mask){
   if(first)throw Error('初始配置驗證失敗');
   continue
  }
  history.push(sig);if(history.length>20)history.shift();
  return {gates,targets,solution:mask,total:sum(targets),g,d,sig}
 }
}
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>t*t*(3-2*t);
const waterTop=431,waterEnd=709;
function routePoint(route,u){
 const y=mix(waterTop,waterEnd,u);
 for(let i=1;i<route.length;i++){
  const [a,b]=route[i-1],[c,d]=route[i];if(y<=d)return [mix(a,c,smooth((y-b)/(d-b))),y]
 }
 return route[route.length-1]
}
function routePath(points){
 let s='M'+points[0].join(' ');
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,d]=points[i];
  s+='C'+[a,mix(b,d,1/3),c,mix(b,d,2/3),c,d].join(' ')
 }
 return s
}
// Parallel gates feeding the same two docks join a common section before branching.
function mapBoard(p){
 const {g,d,gates,targets}=p,unit=g===6?.875:g===5?1:1.05;
 const centers=indices(g).map(i=>687+(i-(g-1)/2)*(g===4?283:1150/g));
 const docks=targets.map((n,j)=>({n,x:687+(j-(d-1)/2)*(d===3?405:601),w:d===3?338:461,inputs:[]}));
 const groups=[],lanes=[];
 gates.forEach((parts,i)=>{
  const dest=indices(d).filter(j=>parts[j]);
  if(groups.at(-1)?.dest.join()===dest.join()&&dest.length===2)groups.at(-1).ids.push(i);
  else groups.push({dest,ids:[i]})
 });
 groups.forEach(group=>{
  const {dest,ids}=group,mid=sum(ids.map(i=>centers[i]))/ids.length;
  group.mid=mid;
  for(const j of dest){
   const lane={j,mid,ids,split:dest.length===2};
   docks[j].inputs.push(lane);lanes.push(lane)
  }
 });
 const tracks=gates.map(()=>({}));
 docks.forEach(({x,w,inputs})=>{
  const dx=Math.min(d===3?94:112,(w-108)/Math.max(1,inputs.length-1));
  inputs.forEach((lane,k)=>{
   const end=x+(k-(inputs.length-1)/2)*dx;
   lane.end=end;lane.paths=lane.ids.map(i=>{
    const start=centers[i];
    const path=lane.ids.length===2?[[start,waterTop],[lane.mid,521],[lane.mid,546],[end,waterEnd]]:lane.split?[[start,waterTop],[start,464],[end,waterEnd]]:[[start,waterTop],[end,waterEnd]];
    tracks[i][lane.j]=path;return path
   });
  })
 });
 return {centers,docks,groups,lanes,tracks,unit,breadth:d===3?67:82}
}
function planar(p){
 const {lanes}=mapBoard(p);
 for(let a=0;a<lanes.length;a++)for(let b=a+1;b<lanes.length;b++){
  const l=lanes[a],r=lanes[b];
  if(l.j>r.j||l.end>=r.end)return false;
  for(const x of l.paths)for(const y of r.paths){
   if(l.ids===r.ids&&x[0][0]>y[0][0])continue;
   for(let k=0;k<=100;k++)if(routePoint(x,k/100)[0]>routePoint(y,k/100)[0]+.0001)return false
  }
 }
 return true
}
function SELF_CHECK(){
 const answers=solves(seed,[3,4]),report={tribute:answers.length===1&&answers[0]===13,unique:true,planar:true};
 modes.forEach((m,k)=>{
  const store=[];
  report[m.name]=indices(12).every(()=>{
   const a=generate(k,store);
   const valid=solves(a.gates,a.targets);
   report.unique=report.unique&&valid.length===1&&valid[0]===a.solution;
   report.planar=report.planar&&planar(a);
   const splits=a.gates.filter(v=>v.filter(Boolean).length>1).length;
   return a.gates.length===m.g&&a.gates.every(v=>sum(v)>=1&&sum(v)<=3&&!(v[0]&&v[2]))&&a.targets.every(q=>q>=2&&q<=m.limit)&&splits>=(k===2?2:1)&&splits<=k+1
  })
 });
 return report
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
 grad('selected',['#89bac4','#6497ad','#4c829c'])+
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
 return at(42,15,at(1,6,path(tails,'#a57245',stroke('#845332',3))+path(d,'#a57245',stroke('#845332',3)))+
 path(tails,url('rim'),stroke('#905c37',3))+path(tails,url('woodLines'))+
 path('M53 132L90 147 84 119M441 132L405 147 413 119','#ac7548',stroke('#875330',2.3))+
 path(d,url('maple'),stroke('#895934',3.2))+path(d,url('woodLines'))+hi('M47 65Q233 8 448 65',4)+
 '<path id="curve" fill="none" d="M37 115 Q248 66 458 115"/><text font-size="44" font-weight="900" letter-spacing="1.6" stroke="#84542f" stroke-linejoin="round" stroke-width="8" paint-order="stroke" fill="#fff4d6"><textPath href="#curve" xlink:href="#curve" startOffset="50%" text-anchor="middle">小海狸水閘送小鴨</textPath></text>',1.175)
}
const ringC=2*Math.PI*53;
function disk(r,fill=url('paperCard')){
 return circ(0,7,r+1,'#7d4b2c','opacity=".2"')+circ(0,4,r,'#b58050',stroke('#91613d',2.6))+circ(0,0,r,url('rim'),stroke('#956744',2.5))+circ(0,0,r,url('woodLines'))+circ(0,-1,r-8,fill,stroke('#b78b60',2.2))+
 line('M'+(-r*.77)+' '+(-r*.22)+'Q'+(-r*.58)+' '+(-r*.78)+' 0 '+(-r*.8),'#fffdf6',2.5,'opacity=".83"')
}
const colors=['#E06D5E','#5C9DC4','#76A873'],names=['紅','藍','綠'];
const fade=(s,k)=>g(s,'opacity="'+k+'"'),flip=s=>g(s,'transform="scale(-1 1)"'),pair=s=>s+flip(s);
const brown='#805234',crema='#fff1d5';
const cut=(d,w=12)=>at(0,6,path(d,'#947051','opacity=".26"'+stroke('#8d623f',w+4)))+path(d,crema,stroke('#c0a17c',w+2))+path(d,crema,stroke(crema,w));
const shape='M-34 -14Q-38 -30 -20 -35C-5 -40 10 -29 7 -16Q6 -10 1 -6Q15 3 32 -6C42 -13 42 12 30 23Q21 34 3 34H-9Q-35 33 -32 14Q-31 4 -24 -2L-39 -6Q-48 -13 -34 -14Z';
function duck(c){
 const cloth=colors[c];
 return path(shape,url('feathers'),stroke('#94582a',2.75))+
  path('M-25 24Q7 36 27 20Q28 31 3 32Q-17 34 -25 24Z','#e8ac4e')+
  path('M-34 -16Q-38 -11 -43 -12Q-45 -4 -29 -5Q-24 -7 -34 -16Z','#f39a45',stroke('#a16032',1.8))+
  path('M-1 8Q16 17 26 8Q22 28 3 22Q-4 18 -1 8Z','#f7c462',stroke('#af7338',2.3))+
  hi('M3 11Q10 16 19 13',2.9)+hi('M-30 -24Q-26 -32 -15 -31',3.4)+
  oval(-21,-17,3.5,4.65,'#583720')+circ(-21.7,-18.5,1.05,'white')+oval(-13,-10,4.3,2.7,'#eea067')+
  path('M-26 -3Q-8 4 3 -8L6 -3Q-6 9 -28 2Z',cloth,stroke('#805036',1.7))+
  path('M-18 2Q-28 -4 -30 1L-30 10Q-29 14 -17 7Q-7 16 -6 11L-5 1Q-8 -4 -18 2Z',cloth,stroke('#7d4d32',1.85))+
  circ(-18,5,3.8,cloth,stroke('#7b5038',1.5))+circ(-19,3.5,1.2,'#ffefcc')
}
const duckArt=grad('feathers',['#ffef96','#ffda72','#ffd26a'])+
 grad('lakeBlue',['#b6deda','#9acbd6','#b5deda','#98cbd4'])+
 grad('timber',['#f5d6a3','#cd975f','#be8452'],'x2="1" y2=".12"')+
 grad('toffee',['#edc186','#c68955','#aa6841'])+
 grad('pelt',['#e9b97b','#cd905b','#ac6c44'])+
 grad('muzzle',['#ffe4ad','#f2c58e'])+
 grad('spring',['#aeda82','#78ae61','#587d42'])+
 grad('off',['#c1af95','#9d856c','#856c57'])+
 seq(3,j=>def('baby'+j,duck(j)))+
 def('carving',at(0,3,path(shape,'#f9d7a4',stroke('#f9d7a4',4)))+path(shape,'#7E5835',stroke('#845638',3.4))+at(0,3,path(shape,'#a3734c')+path(shape,url('woodLines'))))+
 def('trace',path(shape,'#fff4d0','fill-opacity=".35" stroke-dasharray="6 5"'+stroke('#875b38',3.2)));
function header(){
 const ask=line('M-15 -12C-14 -38 28 -27 14 -8Q11 -5 4 0Q-2 4 -1 10','#98653c',9)+circ(-1,25,5.3,'#99643f');
 const sound=path('M-16 -6H-8L2 -15V15L-8 6H-16Z','#98633c',stroke('#98633c',2.5))+line(mute?'M10 -6 21 6M21 -6 10 6':'M10 -7Q17 0 10 7M16 -12Q28 0 16 12','#98633c',3.5);
 return ribbon()+at(144,158,box(0,0,249,52,26)+inset(3,4,243,45,23)+at(124,26,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',rect(-70,-21,140,43,22,url('selected'),stroke('#527c91',1.7))+text(0,8,modes[mode].name,23,'#fffaea'))+hit(-70,-21,140,42,25,14))))+
  at(1225,100,button('audio',mute?'開啟音效':'關閉音效',cl('press',disk(36)+sound)+hit(-36,-36,72,72,49,14)))+
  at(1352,100,button('hint','提示',cl('press',disk(53)+ask)+hit(-53,-53,106,106,68,14)))+
  at(1495,100,button('reset','按住 0.8 秒重置',cl('press',disk(59)+text(0,10,'重置',30))+
  '<circle id="resetRing" cx="0" cy="0" r="53" transform="rotate(-90)" fill="none" stroke="#e8a034" stroke-width="8" stroke-dasharray="'+ringC+'" stroke-dashoffset="'+ringC+'"/>'+text(0,96,'按住 0.8 秒',23)+hit(-59,-59,118,118,73,14)))
}
function stars(full){
 return seq(3,i=>at(424+42*i,184,at(0,4,path(star,'#cdae89',stroke('#c3a585',8)))+path(star,cream,stroke(cream,8))+(full?cl('pop earned',use('star')):path(star,'#d2ab7d',stroke('#93633e',2.7))),.9))
}
function mascot(){
 const c='#744329',eye=cl('blink',oval(0,0,7.6,9.4,'#492719')+circ(-2,-3,2.4,'#fff9e7'));
 const base=oval(0,47,125,33,'#ba8b59','opacity=".22"')+
  path('M-94 -7V56Q-67 86 94 56V-7Z',url('bark'),stroke('#90603d',3.1))+
  seq(16,i=>line('M'+(-88+i*11.5)+' 3l'+(i%2?-2:2)+' 46',i%2?'#74452e':'#edc28a',2.2,'opacity=".56"'))+
  oval(0,-6,94,27,'#deaa72',stroke('#875936',3))+oval(0,-7,84,23,'#f5d196',stroke('#b27a47',2))+
  seq(3,i=>oval(0,-8,33+i*17,8+i*4.3,'none',stroke('#d19d65',1.9)))+oval(-5,-10,64,13,'#8f572f','opacity=".31"');
 const tail=at(47,-30,path('M-7 0C33 10 104 -31 87 -78Q65 -124 26 -69L-12 -17Z','#8f6042',stroke('#72462c',3.5))+
  line('M8 -10L77 -63M18 -33L67 -80M31 -12L83 -44M17 -44L41 -15M32 -66L60 -26M47 -79L74 -40M60 -87L83 -58','#5d3726',2.1,'opacity=".72"')+hi('M50 -82Q63 -91 73 -82',2.7));
 const feet=pair(path('M20 -25Q9 -5 32 1Q39 5 41 -1Q48 3 51 -2Q62 -5 37 -21Z','#955933',stroke(c,2.5)));
 const arm=cl('wag',path('M-43 -127Q-74 -130 -87 -146Q-86 -160 -92 -161Q-97 -162 -97 -153Q-111 -171 -110 -154Q-121 -155 -115 -147Q-126 -145 -114 -137Q-103 -109 -53 -89Z',url('pelt'),stroke(c,2.8))+
  line('M-110 -154L-105 -150M-114 -147L-108 -145M-96 -152L-95 -147',c,2));
 const body=path('M-48 -135Q-100 -2 -1 -14Q96 -10 43 -140Z',url('pelt'),stroke(c,3.4))+
  oval(-11,-73,41,52,url('muzzle'))+path('M36 -113Q36 -89 0 -85Q-8 -81 -1 -78Q-9 -70 -1 -70Q-3 -61 6 -66Q37 -64 55 -85',url('pelt'),stroke(c,3))+
  line('M-19 -58L-16 -50M-28 -71L-25 -64M-10 -57L-8 -53','#c89666',2.3);
 const scarf=draw(path('M31 -139Q61 -165 88 -154L82 -145L91 -140L63 -132L89 -120L80 -119L82 -110Q48 -109 31 -139Z',url('cloth'))+path('M-57 -149Q-20 -124 49 -151Q58 -116 -17 -113Q-63 -116 -57 -149Z',url('cloth'))+hi('M-46 -134Q-24 -116 29 -134'),c,2.9);
 const head=at(-14,-196,pair(circ(53,-37,16,url('pelt'),stroke(c,3))+circ(53,-37,9,'#865233'))+
  path('M-64 -9Q-63 -50 -15 -62L-21 -72L-5 -65L-9 -76L10 -62Q55 -57 64 -10L72 -1L65 -1L71 12L65 10Q68 57 4 58Q-59 61 -67 15L-72 18L-68 2L-75 5Z',url('pelt'),stroke(c,3.3))+
  oval(0,23,50,33,url('muzzle'))+
  pair(at(31,-6,eye)+line('M26 -27Q30 -33 34 -29',c,2.3)+oval(42,10,10,5,'#f1a87b')+line('M43 17L49 15M39 23L47 22','#f5c18f',2.2))+
  path('M-21 16Q-18 42 0 43Q15 43 21 16Z','#773529',stroke(c,2.4))+
  path('M-11 36Q2 25 11 36Q4 45 -11 36','#ed8979')+
  path('M-10 17V29Q-1 35 8 29L10 17Z','#fff9e7',stroke(c,2.3))+line('M0 19V29',c,1.8)+
  pair(path('M0 3V16Q17 30 25 14',url('muzzle'),stroke(c,2.4)))+
  oval(0,3,13,8,'#603527')+hi('M-6 1Q-3 -2 3 0',1.8)+line('M-19 -44L-14 -37M-7 -46L-5 -40M2 -40L6 -46','#e9b775',2.8),.98,5);
 return at(1420,745,base+def('beaver',tail+feet+arm+cl('breathe',body+scarf+head)))
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('beaver-lock-ducks');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:1}
let mode=readDiff(),puzzle,board,mask=0,opened=[],ducks=[],won=false,mute=false;
let reset=null,frameId=0,partyId=0,lastTime=0,hintTimer=0,handTimer=0,flags=[],currentTalk='',lastHint=-1;
const set=(id,k,v)=>$(id).setAttribute(k,String(v)),move=(id,x,y,k=1,r=0)=>set(id,'transform',tr(x,y,k,r));
function lake(){
 const d='M92 493Q67 359 211 359Q545 343 844 359T1162 355Q1294 347 1272 496Q1260 599 1283 766Q1292 906 1186 913H152Q64 893 87 741Q110 641 92 493Z';
 return path(d,url('lakeBlue'))+
  fade(seq(22,i=>oval(190+(i*193)%956,404+(i*283)%478,91+i%3*41,24+(i%2)*17,i%3?'#efffee':'#6faebb')), .15)+
  seq(39,i=>at(126+(i*151)%1091,451+(i*97)%417,cl('wave',fade(line(waveShape,'#efffff',2.7),.57)),.79+i%3*.26))+
  seq(18,i=>use('foam',116+(i*211)%1120,528+(i*311)%338,.26+i%3*.12))
}
let flagArt='';
function pier({x,w},j){
 const a=w/2,b=a-27;
 const plank='M'+(-b)+' -21H'+b+'L'+a+' 74V92H'+(-a)+'V74Z';
 const post=rect(-14,0,28,57,9,url('bark'),stroke('#815235',2.6))+oval(0,0,14,7,'#f0c992',stroke('#89542d',2.4))+oval(0,0,7,3,'none',stroke('#c78a56',1.7))+line('M-7 10V51','#ffe6ad',1.9,'opacity=".52"');
 const flag=path('M0 -82L-57 -59L0 -41Z',colors[j],stroke(brown,2.7))+line('M0 -81V-3',brown,9)+line('M0 -81V-3','#d9a773',5)+circ(0,-84,5.4,url('maple'),stroke(brown,2.3))+hi('M-39 -62L-8 -74',2.2);
 flagArt+=at(x+(j===0?-b-5:b+5),719,j===0?flag:flip(flag),puzzle.d===2?1:.83);
 return at(x,729,oval(0,91,a+15,28,'#5598ae','opacity=".29"')+
  pair(at(b,-27,post))+
  cut(plank,15)+path(plank,url('maple'),stroke(brown,3))+path(plank,url('woodLines'))+
  path('M'+(-a)+' 74H'+a+'V92H'+(-a)+'Z','#b67e50',stroke(brown,2.4))+
  seq(3,i=>line('M'+(-b-6-i*6)+' '+(3+i*24)+'h'+(2*(b+6+i*6)),'#b58555',1.9,'opacity=".78"'))+
  hi('M'+(-a+8)+' 70h'+(w-16),2.5)+pair(at(a-9,58,post)))
}
function pointOnDock(j,index){
 const {x,n,w}=board.docks[j];
 if(index>=n){
  const capacity=puzzle.gates.reduce((a,v)=>a+v[j],0)-n;
  const space=Math.min(69,(w-60)/Math.max(1,capacity));
  return {x:x+((index-n)%2?1:-1)*Math.ceil((index-n)/2)*space,y:651+((index-n)%2)*5,k:Math.min(.68,space/92),overflow:true}
 }
 const across=n<=4?n:Math.ceil(n/2),second=index>=across,rowN=second?n-across:across;
 const gap=Math.min(n>4?85:98,(w-71)/across),k=Math.min(n>4?.55:.9,gap/98);
 return {x:x+((index%across)-(rowN-1)/2)*gap,y:n<=4?756:(second?781:733),k,overflow:false}
}
function dockSlots(){
 return board.docks.map(({n},j)=>seq(n,i=>{
  const pt=pointOnDock(j,i);return use('carving',pt.x,pt.y,pt.k)
 })).join('')
}
function borders(){
 const curves=board.lanes.flatMap(q=>q.paths.map(routePath)),w=board.breadth;
 return [[w+14,'#f9ead0'],[w+4,'#866041'],[w,'#b98358'],[w-9,'#edc18d'],[w-15,'#96643d'],[w-20,'#9acbd6'],[w-30,'#b1d9df']].map(([v,c])=>curves.map(d=>line(d,c,v)).join('')).join('')+
  fade(curves.map(s=>line(s,'#e8fdff',3.5,'stroke-dasharray="21 43"')).join(''),.73)
}
function streams(){
 let s='';
 for(const [i,v] of puzzle.gates.entries()){
  if(!on(mask,i))continue;
  v.forEach((n,j)=>{
   if(!n)return;
   const q=board.tracks[i][j],d=routePath(q),off=board.breadth*.16;
   s+=line(d,'#65bdd4',board.breadth-21,'opacity=".85"')+
    line(d,'#c4f3f4',board.breadth-37,'opacity=".48"')+
    line(d,'#f6ffff',4,'class="stream" stroke-dasharray="31 21 8 66" opacity=".92"')+
    [-off,off].map(dx=>line(d,'#efffff',3.2,'class="stream2" transform="translate('+dx+' 0)" stroke-dasharray="16 38 6 14 28 24" opacity=".74"')).join('');
   const [x,y]=q.at(-1);
   s+=at(x,y,cl('pulse',fade(oval(0,1,31,8,'#f3fff9')+use('foam',-23,-7,.68)+use('foam',18,-12,.48),.88)))
  })
 }
 $('flow').innerHTML=s
}
function trays(){
 const {lanes}=board;
 return lanes.filter(l=>l.split).map(({ids,j,paths})=>{
  const n=ids.reduce((m,i)=>m+puzzle.gates[i][j],0);
  const v=paths[0],t=ids.length===1?.54:.68;
  const [x,y]=routePoint(v,t);
  const [xx,yy]=routePoint(v,t+.013);
  const angle=-Math.atan2(xx-x,yy-y)*180/Math.PI;
  const k=puzzle.d===3?.81:.98;
  return at(x,y,rect(-32,-22,64,50,10,'#896444',stroke('#805739',2.2))+
   rect(-32,-26,64,47,9,url('rim'),stroke(brown,2.4))+rect(-26,-19,52,34,6,colors[j],stroke('#8e6545',2))+
   hi('M-21 -16H19',2.1)+seq(n,i=>use('trace',(i-(n-1)*.5)*(n>2?12:21),0,n>2?.135:.233)),k,angle)
 }).join('')
}
function gateArt(i){
 const x=board.centers[i];
 const up='M-55 -154H55L56 -146H-54Z';
 const post=path('M60 -164L68 -178H88L90 -165V15H64V-164Z',url('timber'),stroke(brown,2.8))+
  path('M61 -164L69 -178H88L81 -164Z',url('maple'),stroke(brown,2.5))+
  rect(61,-164,21,179,2,url('rim'),stroke(brown,2.7))+
  line('M68 -158Q65 -92 69 -68T68 8M76 -155V-97M74 -78Q80 -20 74 -8','#aa754b',1.45,'opacity=".61"')+hi('M64 -160V8',2.4);
 const plate=rect(-65,-62,130,71,3,url('toffee'),stroke(brown,2.9))+rect(-62,-56,124,59,1,url('rim'))+grain(-61,-55,122,57,0)+
  path('M-65 -61L-56 -69H55L65 -61Z','#eed1a0',stroke(brown,2.3))+hi('M-56 -58H57',2.4);
 const frame='M-85 17V-168L-76 -177H82L89 -166V17H60V6H-60V17Z';
 const knob=line('M-2 0H51','#70492f',13)+line('M-2 0H51','#b9b5a8',8.6)+hi('M5 -2H45',2)+
   circ(52,0,13,url('off'),'id="knob'+i+'"'+stroke('#6b5034',2.9))+hi('M45 -4Q48 -10 54 -8',2.5);
 const lever=at(0,-184,def('shine'+i,circ(44,-24,46,url('halo')))+def('arm'+i,knob)+rect(-10,-6,20,26,5,url('bark'),stroke(brown,2.5))+oval(0,-5,10,5,url('maple'),stroke(brown,2.4)));
 const face=cut(frame,15)+rect(-64,-152,128,165,0,'#f4dfbb')+
  rect(-63,-149,126,98,0,'#fff6de')+rect(-54,-70,108,79,0,'#9acbd6')+
  def('fall'+i,fade(line('M-36 -49Q-30 -36 -37 -18M-14 -37L-19 -10M19 -47L23 -20M35 -36L42 -14','#f6ffff',3.5),.74))+
  rect(-6,-158,12,81,1,'#bbb9ad',stroke('#845733',2.5))+hi('M-3 -148V-92',1.8)+
  def('board'+i,plate)+pair(post)+
  rect(-63,-172,126,29,2,url('maple'),stroke(brown,2.5))+grain(-61,-171,122,27,1)+
  line('M-61 -162H61',brown,2.6)+hi('M-59 -166H60',2.2)+lever;
 const label='水閘 '+(i+1)+'，'+puzzle.gates[i].map((n,j)=>n?n+' 隻'+names[j]+'領結小鴨':'').filter(Boolean).join('，');
 return at(x,437,button('gate'+i,label,face+hit(-90,-215,180,231,22,14),'id="gate'+i+'" aria-pressed="false"'),board.unit)
}
function scene(){
 $('defs').innerHTML=defs+duckArt+'<clipPath id="stop"><rect x="0" y="0" width="1600" height="712"/></clipPath>';
 $('paper').innerHTML=rect(0,0,1600,900,0,url('paperLight'));
 $('surface').innerHTML=rect(0,0,1600,900,0,url('fibers'),'opacity=".71"');
 $('lake').innerHTML=lake();$('friend').innerHTML=mascot()
}
const visible=(id,yes)=>set(id,'opacity',yes?1:0);
const interp=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),k:mix(a.k,b.k,u)});
function load(){
 ducks=[];
 puzzle.gates.forEach((v,i)=>{
  const total=sum(v),s=board.unit*(total===3?.46:total===2?.654:.72);
  const gap=total===3?40:56;
  let l=0;
  v.forEach((n,j)=>{
   for(let k=0;k<n;k++){
    const orig={x:board.centers[i]+(l-(total-1)/2)*gap*board.unit,y:437-(total===3&&l===1?110:total===3?89:99)*board.unit,k:s};
    ducks.push({i,j,l,orig,route:board.tracks[i][j],u:0,idx:ducks.length,dest:null,rank:-1,arrived:false,side:board.centers[i]<board.docks[j].x?-1:1});l++
   }
  })
 });
 flags=indices(puzzle.g).map(()=>0)
}
function memoryDuck(a){
 const bow=path('M-18 2L-29 -3L-30 11L-18 7L-6 12L-6 -3Z',colors[a.j],stroke('#77462e',1.4))+circ(-18,5,3.5,colors[a.j],stroke('#885037',1.3));
 const icon=use('trace')+bow;
 return at(a.orig.x,a.orig.y,a.side===1?icon:flip(icon),a.orig.k)
}
function stationary(){
 $('hud').innerHTML=header();$('awards').innerHTML=stars(false);
 flagArt='';$('wharves').innerHTML=board.docks.map(pier).join('');$('flags').innerHTML=flagArt;$('banks').innerHTML=borders();$('trays').innerHTML=trays();
 $('gates').innerHTML=indices(puzzle.g).map(gateArt).join('');
 $('shadows').innerHTML=ducks.map(a=>def('ghost'+a.idx,memoryDuck(a))).join('');
 $('flock').innerHTML=ducks.map(a=>def('duck'+a.idx,def('bob'+a.idx,use('baby'+a.j)))).join('');
 $('slots').innerHTML=dockSlots()+def('meters','');
}
function lever(i,u){
 const active=on(mask,i);
 set('gate'+i,'aria-pressed',active);set('knob'+i,'fill',active?url('spring'):url('off'));
 set('arm'+i,'transform','rotate('+(157+174*u)+')');
 visible('shine'+i,active);visible('fall'+i,active);
 move('board'+i,0,-74*u)
}
function assign(instant=false){
 const quantities=Array(puzzle.d).fill(0);
 for(const i of opened)for(const a of ducks)if(a.i===i){
  const rank=quantities[a.j]++;
  const target=pointOnDock(a.j,rank);
  if(!a.dest||rank!==a.rank||instant){
   a.dest=target;
   if(!a.to||instant||a.u===0)a.to=target;
   a.rank=rank
  }
 }
 for(const a of ducks){
  const active=on(mask,a.i);
  if(!active)a.rank=-1;
  if(instant){a.arrived=active;a.u=active?1:0}
  visible('ghost'+a.idx,active);
  set('bob'+a.idx,'class',active&&a.arrived&&a.dest.overflow?'float':'')
 }
 flags.forEach((q,i)=>{
  if(instant)flags[i]=on(mask,i)?1:0;
  lever(i,flags[i])
 });
 streams()
}
function duckPos(a){
 const {orig,u,route,to}=a;
 if(u<=0||!to)return orig;
 if(u>=1)return to;
 const k=puzzle.d===3?.5:.58;
 if(u<.2)return interp(orig,{x:route[0][0],y:waterTop,k},smooth(u/.2));
 if(u<.8){
  const [x,y]=routePoint(route,(u-.2)/.6);return {x,y,k}
 }
 return interp({x:route.at(-1)[0],y:waterEnd,k},to,smooth((u-.8)/.2))
}
function place(a){
 const {x,y,k}=duckPos(a);
 const shift=a.u>0&&a.u<1?Math.sin(a.u*15)*6:0;
 const turn=a.side===1?1:mix(-1,1,smooth(clamp((a.u-.77)/.13)));
 set('duck'+a.idx,'transform','translate('+x+' '+y+') rotate('+shift+') scale('+(k*turn)+' '+k+')')
}
function speech(lines){
 if(currentTalk===lines.join(''))return;
 currentTalk=lines.join('');
 const outline='M-81 -71H70Q115 -71 115 -23V17Q115 69 60 69H38Q40 84 17 101Q21 84 14 69H-65Q-118 69 -118 20V-21Q-118 -71 -81 -71Z';
 $('talk').innerHTML=at(1420,385,path(outline,'#fff9eb',stroke('#ad815d',3.2))+
  lines.map((v,i)=>text(0,12+(i-(lines.length-1)/2)*48,v,lines.length===1&&v.length<6?40:v.length>5?29:38)).join(''))
}
function update(){
 const actual=Array(puzzle.d).fill(0);
 let filled=0,halo='';
 for(const a of ducks)if(a.arrived&&a.rank>=0){
  actual[a.j]++;
  if(!a.dest.overflow)filled++;
  else halo+=at(a.dest.x,a.dest.y+14,cl('halo',oval(0,0,33,12,'#ffdb77','fill-opacity=".63"'+stroke('#f7a843',4)))+oval(0,0,29,8,'#ffe0a0','opacity=".7"'))
 }
 $('ripple').innerHTML=halo;
 const tooMany=actual.some((v,j)=>v>puzzle.targets[j]);
 $('meters').innerHTML=board.docks.map(({n,x},j)=>{
  const yes=actual[j]===n,over=actual[j]>n;
  return at(x,819,rect(-53,-18,106,36,18,over?'#ffd88c':yes?'#d6eab4':cream,stroke('#986a44',2.6))+
   circ(-34,0,6.8,colors[j])+text(9,8,actual[j]+' / '+n,22))
 }).join('');
 $('progress').innerHTML=at(1420,819,box(-113,-33,226,68,18)+text(0,12,'已送 '+filled+' / '+puzzle.total,35));
 speech(won?['太棒了！']:tooMany?['小鴨多出來囉！']:['打開水閘','送小鴨！']);
 $('read').textContent=currentTalk+' 已送 '+filled+' / '+puzzle.total+'。'+actual.map((n,j)=>names[j]+'旗碼頭 '+n+' / '+puzzle.targets[j]).join('。')
}
function prompt(i,hand=false){
 const pieces=at(board.centers[i],437,cl('pulse',rect(-98,-182,196,206,17,'#ffdf6d','fill-opacity=".12"'+stroke('#ffca50',7))+oval(0,-137,127,155,'none'))+
  at(-93,-141,cl('spark',use('twinkle',0,0,1.1)))+at(89,12,cl('spark',use('twinkle')))+
  (hand?at(72,-37,cl('guide',line('M-62 -10L-70 -17M-46 -14L-49 -26M-31 -9L-25 -19',cream,4)+use('finger',0,0,.94))):''),board.unit);
 $('tip').innerHTML=pieces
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
function splash(){
 if(!audio||mute||now()-lastSplash<64)return;lastSplash=now();
 const t=audio.currentTime,b=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
 b.buffer=surf;f.type='bandpass';f.frequency.setValueAtTime(1360,t);f.frequency.exponentialRampToValueAtTime(495,t+.27);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.17,t+.045);v.gain.exponentialRampToValueAtTime(.0001,t+.32);
 b.connect(f);f.connect(v);v.connect(master);b.start(t);note(410+Math.random()*110,.012,.147,.085,859)
}
function knock(){note(377,0,.145,.33,220);note(695,0,.098,.13,360)}
function chime(){note(659,.05,.34,.16);note(988,.15,.47,.13)}
function effect(id,markup,ms){
 const node=document.createElementNS('http://www.w3.org/2000/svg','g');node.innerHTML=markup;
 $(id).appendChild(node);setTimeout(()=>node.remove(),ms)
}
let activePrompt=-1;
const motionOff=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
function cheer(){
 won=true;clearHint();update();
 $('awards').innerHTML=stars(true);$('beaver').classList.add('tada');
 $('next').innerHTML=at(904,105,button('next','下一題',cl('pop',cl('press',box(-143,-43,286,86,41)+rect(-135,-36,270,73,35,url('gold'),stroke('#b78142',2.6))+
 text(-14,13,'下一題',38)+line('M70 -12 84 0 70 12',ink,6)))+hit(-141,-43,282,86,50,14)));
 [523.25,659,784,1046.5,988,1318.5,1046.5].forEach((f,i)=>{
  const t=[.08,.22,.36,.58,.73,.88,1.13][i];
  note(f,t,i===6?.67:.41,.2);note(f*2,t,.25,.032);if(i%3===0)note(f/2,t,.39,.128)
 });
 const start=now();
 function party(t){
  const elapsed=t-start;
  $('burst').innerHTML=seq(motionOff?12:72,j=>{
   const u=(elapsed-(j*149)%462)/(1540+(j*281)%421);
   if(u<0||u>=1)return '';
   const item=j%6===0?use('star',0,0,.51):j%3===0?use('foam',0,0,.97):rect(-5,-9,10,18,4,[...colors,'#ffcd59','#e7a96c'][j%5]);
   return at(729+(j*513%1670-835)*u,751-(2248+j*76%722)*u+2490*u*u,item,Math.min(1,(1-u)*5),j*42+407*u)
  });
  if(elapsed<2490)partyId=requestAnimationFrame(party);else $('burst').innerHTML=''
 }
 partyId=requestAnimationFrame(party)
}
function squeak(a){
 if(!a.dest.overflow){
  note(613+a.j*55,0,.12,.104,994);note(971,.087,.14,.078,724);
  if(a.rank===puzzle.targets[a.j]-1)chime()
 }else note(367,0,.28,.13,191);
 effect('foamFx',at(a.dest.x,a.dest.y,cl('splash',use('foam',28,-19,.7)+use('foam',32,1,.44)+use('foam',-34,-5,.53)+use('twinkle',-21,-24,.76))),800)
}
function approach(a,b,d){
 return a<b?Math.min(b,a+d):Math.max(b,a-d)
}
function tick(t){
 const dt=Math.max(0,Math.min((t-lastTime),65));lastTime=t;frameId=0;
 let busy=false,changed=false;
 for(let i=0;i<puzzle.g;i++){
  const target=on(mask,i)?1:0;
  if(flags[i]===target)continue;
  flags[i]=approach(flags[i],target,dt/(motionOff?65:295));
  lever(i,smooth(flags[i]));if(target!==flags[i])busy=true
 }
 for(const a of ducks){
  const goal=on(mask,a.i)?1:0;
  if(goal&&a.to!==a.dest){
   const k=clamp((t-a.shiftTime)/(motionOff?60:345));
   a.to=k===1?a.dest:interp(a.prev,a.dest,smooth(k));
   if(k<1)busy=true
  }
  if(goal!==a.u){
   if(t>=a.release)a.u=approach(a.u,goal,dt/(motionOff?155:1000));
   if(a.u!==goal)busy=true;
   if(a.u===1&&goal&&!a.arrived){
    a.arrived=true;changed=true;
    set('bob'+a.idx,'class',a.dest.overflow?'float':'');squeak(a)
   }
  }
  place(a)
 }
 if(changed)update();
 if(busy)frameId=requestAnimationFrame(tick);
 else if(!won&&tally(puzzle.gates,mask).every((n,i)=>n===puzzle.targets[i]))cheer()
}
function clearHint(){
 clearTimeout(hintTimer);clearTimeout(handTimer);activePrompt=-1;
 $('tip').innerHTML=''
}
function hint(){
 if(won)return;
 clearHint();
 const dif=indices(puzzle.g).filter(i=>on(mask,i)!==on(puzzle.solution,i));
 if(!dif.length)return;
 const closing=dif.filter(i=>on(mask,i));
 const choices=closing.length?closing:dif;
 const i=choices.find(j=>j>lastHint)??choices[0];
 activePrompt=lastHint=i;prompt(i,true);note(659);note(880,.11);
 hintTimer=setTimeout(clearHint,4400)
}
function toggle(i){
 if(won||i<0||i>=puzzle.g)return;
 clearHint();mask^=1<<i;
 const opening=on(mask,i),time=now();
 if(opening)opened.push(i);else opened=opened.filter(n=>n!==i);
 knock();
 if(opening)splash();else note(273,.08,.2,.11,183);
 for(const a of ducks){
  if(a.i===i){
   a.arrived=false;
   a.release=time+(motionOff||a.u>0&&a.u<1?0:opening?104+a.l*156:(sum(puzzle.gates[i])-1-a.l)*126)
  }
  a.prev=a.to;a.shiftTime=time
 }
 assign();update();
 if(!frameId){lastTime=time;frameId=requestAnimationFrame(tick)}
}
function restart(next=false,demo=false){
 cancelAnimationFrame(frameId);cancelAnimationFrame(partyId);frameId=0;stopReset();clearHint();
 if(next)puzzle=generate(mode,cache,mode===1&&cache.length===0);
 mask=0;opened=[];won=false;lastHint=-1;currentTalk='';
 $('beaver').classList.remove('tada');
 for(const id of ['foamFx','next','burst'])$(id).innerHTML='';
 board=mapBoard(puzzle);load();stationary();assign(true);ducks.forEach(place);update();
 if(demo){prompt(0,true);handTimer=setTimeout(clearHint,4850)}
}
function stopReset(){
 if(!reset)return;
 clearTimeout(reset.timer);cancelAnimationFrame(reset.frame);reset=null;
 set('resetRing','stroke-dashoffset',ringC)
}
function beginReset(id){
 const start=now();reset={id,start};
 function finish(){
  if(reset&&now()-start>=800){knock();restart();return true}
  return false
 }
 function drawRing(){
  if(!reset||finish())return;
  set('resetRing','stroke-dashoffset',ringC*(1-(now()-start)/800));
  reset.frame=requestAnimationFrame(drawRing)
 }
 reset.timer=setTimeout(finish,800);drawRing()
}
function action(k){
 if(!k||reset)return;
 if(k.startsWith('gate')){toggle(Number(k.slice(4)));return}
 if(k==='diffPlaque'||k.startsWith('mode')){
  window.KPBDiffPicker?.open()
 }else if(k==='hint')hint();
 else if(k==='audio'){
  mute=!mute;if(master)master.gain.setTargetAtTime(mute?0:.42,audio.currentTime,.013);
  $('hud').innerHTML=header();note(784)
 }else if(k==='next'&&won){chime();restart(true)}
}
const key=e=>e.target.closest?.('[data-k]')?.getAttribute('data-k');
function point(e){
 const q=game.createSVGPoint();q.x=e.clientX;q.y=e.clientY;
 return q.matrixTransform(game.getScreenCTM().inverse())
}
const touches=new Map();
function down(e){
 if(e.button!==0||reset)return;
 unlock();const k=key(e);if(!k)return;
 e.preventDefault();try{game.setPointerCapture(e.pointerId)}catch{}
 if(k==='reset'){touches.clear();beginReset(e.pointerId);return}
 const q=point(e);touches.set(e.pointerId,{x:q.x,y:q.y,k,board})
}
function movePointer(e){
 if(reset?.id===e.pointerId){
  const q=point(e);if(Math.hypot(q.x-1495,q.y-100)>79)stopReset()
 }
 const start=touches.get(e.pointerId);if(!start)return;
 const q=point(e);if(Math.hypot(q.x-start.x,q.y-start.y)>(start.k.startsWith('gate')?102:64))touches.delete(e.pointerId)
}
function up(e){
 if(e.type==='pointerup')movePointer(e);
 if(reset?.id===e.pointerId){
  if(e.type==='pointerup'&&now()-reset.start>=800){knock();restart()}else stopReset()
 }
 const start=touches.get(e.pointerId);touches.delete(e.pointerId);
 if(start&&e.type==='pointerup'&&board===start.board)action(start.k)
}
game.addEventListener('pointerdown',down);game.addEventListener('pointermove',movePointer);
for(const k of ['pointerup','lostpointercapture','pointercancel'])game.addEventListener(k,up);
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&key(e)!=='reset')action(key(e))});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||reset)return;
 const k=key(e);
 if(e.key==='?'){unlock();hint();return}
 if(/^[1-6]$/.test(e.key)){unlock();toggle(Number(e.key)-1);return}
 if(!k||!['Enter',' '].includes(e.key))return;
 e.preventDefault();unlock();if(k==='reset')beginReset('key');else action(k)
});
window.addEventListener('keyup',e=>{
 if(reset?.id==='key'&&['Enter',' '].includes(e.key)){
  if(now()-reset.start>=800)restart();else stopReset()
 }
});
function pause(){touches.clear();stopReset()}
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',pause);
window.SELF_CHECK=SELF_CHECK;
console.log('小海狸水閘送小鴨',SELF_CHECK());
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);note(566);restart(true)}});
scene();restart(true,true);
})();
