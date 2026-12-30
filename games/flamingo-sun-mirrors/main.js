'use strict';
(()=>{
const modes=[
 {name:'簡單',cols:4,rows:3,mirrors:3,prisms:0,flowers:1,blocks:1},
 {name:'普通',cols:4,rows:4,mirrors:4,prisms:0,flowers:2,blocks:2},
 {name:'困難',cols:5,rows:4,mirrors:4,prisms:1,flowers:3,blocks:2}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),indices=n=>Array.from({length:n},(_,i)=>i);
const dx=[1,0,-1,0],dy=[0,1,0,-1],recent=[];
function shuffle(a,random){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function step(m,i,d){
 const x=i%m.cols+dx[d],y=Math.floor(i/m.cols)+dy[d];
 return x>=0&&y>=0&&x<m.cols&&y<m.rows?x+m.cols*y:-1
}
// Direction order: right, down, left, up. The prism state denotes its closed port.
function turn(d,s,prism){
 if(!prism)return [d^(s?1:3)];
 const input=d^2;
 if(input===s)return [d];
 return [0,1,2,3].filter(a=>a!==input&&a!==s)
}
function trace(p,states,draw=false){
 const m=p.m,visited=new Set(),lit=new Set(),hit=new Set(),paths=[],encounter=[];
 const start=p.row*m.cols;
 const stack=[[start,0,[-1]]];let merged=false;
 while(stack.length){
  let [i,d,line]=stack.pop();
  while(i>=0){
   const key=i*4+d;
   if(draw)line.push(i);
   if(visited.has(key)){merged=true;break}
   visited.add(key);
   if(p.flowers.includes(i))lit.add(i);
   if(p.blocks.includes(i)){hit.add(i);break}
   const opt=p.index[i];
   if(opt>=0){
    encounter.push(opt);
    const dirs=turn(d,states[opt],p.parts[opt].prism);
    d=dirs[0];
    if(dirs.length===2){
     const dir=dirs[1],j=step(m,i,dir);
     if(j>=0)stack.push([j,dir,[i]]);
     else if(draw)paths.push([i,{exit:dir}])
    }
   }
   i=step(m,i,d);
   if(draw&&i<0)line.push({exit:d})
  }
  if(draw)paths.push(line)
 }
 return {lit,hit,paths,encounter,merged,visited:visited.size,clear:lit.size===m.flowers}
}
function enumerate(p,limit=2){
 const solutions=[],s=[];
 function visit(i){
  if(i===p.parts.length){if(trace(p,s).clear)solutions.push(s.slice());return}
  const n=p.parts[i].prism?4:2;
  for(let k=0;k<n&&solutions.length<limit;k++){s[i]=k;visit(i+1)}
 }
 visit(0);return solutions
}
function build(k,rng){
 const m=modes[k],size=m.rows*m.cols,row=Math.floor(rng()*m.rows);
 let budget=380;
 // Grow disjoint rays. Each branch finishes with room for a flower after its last turn.
 function walk(q,used,parts,free,ends,n,t){
  if(--budget<0)return null;
  if(!q.length)return n||t||ends.length!==m.prisms+1||free.length<m.flowers?null:{used,parts,free,ends};
  const [[i,d,last],...rest]=q;
  if(i<0)return last<0?null:walk(rest,used,parts,free,ends.concat(last),n,t);
  if(used.includes(i)||used.length>=size-m.blocks)return null;
  const cells=used.concat(i),options=['pass'];
  if(n)options.push(0,1);
  if(t)options.push(4+((d+1)%4),4+((d+3)%4),4+d);
  shuffle(options,rng);
  if(!parts.length&&i%m.cols===0&&rng()<.75)options.sort((a,b)=>(b==='pass')-(a==='pass'));
  if(t&&n<=2)options.sort((a,b)=>Number(b>=4)-Number(a>=4));
  for(const a of options){
   let result=null;
   if(a==='pass'){
    const can=parts.length!==0;
    result=walk([[step(m,i,d),d,can?i:-1],...rest],cells,parts,can?free.concat(i):free,ends,n,t)
   }else{
    const prism=a>=4,s=a%4;
    const branches=turn(d,s,prism).map(v=>[step(m,i,v),v,-1]);
    if(branches.some(([j])=>j<0||cells.includes(j)))continue;
    result=walk([...branches,...rest],cells,parts.concat({i,prism,s}),free,ends,n-(!prism),t-prism)
   }
   if(result)return result
  }
  return null
 }
 const plan=walk([[row*m.cols,0,-1]],[],[],[],[],m.mirrors,m.prisms);
 if(!plan)return null;
 const {used,parts,free,ends}=plan;
 const extra=shuffle(free.filter(i=>!ends.includes(i)),rng).slice(0,m.flowers-ends.length);
 const flowers=ends.concat(extra).sort((a,b)=>a-b);
 const blocks=shuffle(indices(size).filter(i=>!used.includes(i)),rng).slice(0,m.blocks);
 const index=indices(size).map(i=>parts.findIndex(o=>o.i===i));
 const solution=parts.map(o=>o.s);
 const p={m,k,row,parts,index,solution,flowers,blocks};
 if(trace(p,solution).merged)return null;
 const solutions=enumerate(p);
 if(solutions.length!==1||solutions[0].join()!==solution.join())return null;
 p.uniqueSolutionCount=1;
 const starts=[];
 const len=1<<parts.length;
 for(let a=0;a<len;a++){
  let distance=0,errors=0;
  const s=parts.map((o,j)=>{
   if(!(a&(1<<j)))return o.s;
   const taps=o.prism?1+Math.floor(rng()*3):1;
   distance+=taps;errors++;
   return (o.s+(o.prism?4:2)-taps)%(o.prism?4:2)
  });
  if(errors<2)continue;
  const v=trace(p,s);
  if(v.clear||v.merged)continue;
  const quality=Math.min(v.encounter.length,3)*1.1+v.lit.size*1.6+Number(!!v.hit.size)*.33-
   Math.abs(errors-(2+(k===2?1:0)))*.7+rng()*2.1;
  starts.push({start:s,optFlips:distance,startLitCount:v.lit.size,quality})
 }
 if(!starts.length)return null;
 Object.assign(p,starts.sort((a,b)=>b.quality-a.quality)[0]);
 p.sig=[k,row,index.map((j,i)=>j>=0?parts[j].prism?'P':'M':flowers.includes(i)?'F':blocks.includes(i)?'B':'.').join('')].join(':');
 return p
}
function generate(k,cache=recent){
 let p=null;
 for(let j=0;j<150;j++){
  p=build(k,Math.random);
  if(p&&!cache.includes(p.sig))break;
  p=null
 }
 if(!p){
  let x=1771+k;
  const fixed=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
  for(let j=0;j<150;j++){p=build(k,fixed);if(p&&!cache.includes(p.sig))break}
 }
 if(!p||cache.includes(p.sig))throw Error('請重新出題');
 cache.push(p.sig);if(cache.length>20)cache.shift();return p
}
function verify(p){
 const m=p.m,v=trace(p,p.solution),q=trace(p,p.start),n=m.cols*m.rows;
 const used=[...p.parts.map(o=>o.i),...p.flowers,...p.blocks];
 return p.uniqueSolutionCount===1&&enumerate(p).length===1&&p.parts.length===m.mirrors+m.prisms&&
 p.parts.filter(o=>o.prism).length===m.prisms&&p.flowers.length===m.flowers&&p.blocks.length===m.blocks&&
 p.start.filter((s,j)=>s!==p.solution[j]).length>=2&&new Set(used).size===used.length&&
 v.clear&&!v.merged&&v.hit.size===0&&q.lit.size===p.startLitCount&&!q.clear&&v.visited<=n&&q.visited<=4*n
}
function SELF_CHECK(){
 const failures=[];let tested=0;
 for(let k=0;k<3;k++){
  const cache=[];
  for(let j=0;j<10;j++){
   tested++;
   try{if(!verify(generate(k,cache)))failures.push([k,j])}catch(e){failures.push(e.message)}
  }
 }
 const circle=$('resetRing');
 if(!hold&&!arcFrame&&(!circle||+circle.getAttribute('stroke-dashoffset')!==ringSize||+circle.getAttribute('opacity')!==0))failures.push('重置環');
 return {ok:!failures.length,tested,failures}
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
 grad('selected',['#afc885','#8baa5b','#719345'])+
 grad('gold',['#fff9c4','#ffdb78','#f7b146'])+
 '<radialGradient id="paperLight"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#faf4e6"/></radialGradient>'+
 '<radialGradient id="halo"><stop stop-color="#fff7ab"/><stop offset=".7" stop-color="#ffd373" stop-opacity=".68"/><stop offset="1" stop-color="#ffd478" stop-opacity="0"/></radialGradient>'+
 '<pattern id="woodLines" width="157" height="47" patternUnits="userSpaceOnUse">'+line('M-4 8C61 11 76 -2 113 8Q130 13 162 8M-6 27Q14 21 56 26T163 27M36 38Q93 31 119 39T36 38M71 17Q112 8 124 17M6 43Q24 39 34 40','#9c603d',1.6,'opacity=".18"')+line('M-2 30Q33 24 56 30T162 30M29 12Q55 6 89 9','#fff5c5',1.6,'opacity=".37"')+'</pattern>'+
 '<filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter><pattern id="fibers" width="128" height="128" patternUnits="userSpaceOnUse"><rect width="128" height="128" filter="url(#noise)" opacity=".16"/></pattern>'+
 def('star',draw(path(star,url('gold'))+hi('M-4 -8 0 -16'), '#ac6c31',2.4))+
 def('twinkle',path('M0 -17Q2 -2 14 0Q1 3 0 17Q-1 2 -14 0Q-1 -2 0 -17Z','#fffbea',stroke('#efb349',1.5)))+
 def('pin',circ(0,2,7,'#875d40','opacity=".53"')+circ(0,0,6.5,url('rim'),stroke('#8d6243',1.8))+hi('M-3 -2Q-1 -5 2 -3',1.7))+
 def('finger',draw(path('M6 96Q-30 84 -39 67Q-41 57 -29 57L-7 64 -49 7C-56 -7 -41 -14 -33 -3L-9 25Q-6 12 7 20Q10 8 23 16Q30 6 40 17L56 36Q68 52 66 76L75 99','#ffdbb9')+line('M-9 25 -3 33M7 20 13 27M23 16 29 23','#ac785a',2.9)+hi('M-45 2Q-40 -3 -37 4',3),'#905c41',3.3));
function box(x,y,w,h,r=22){
 return shadow(x,y,w,h,r)+rect(x,y+5,w,h,r,'#b68254',stroke('#936040',2.6))+rect(x,y,w,h,r,url('rim'),stroke('#9a6a42',2.8))+grain(x,y,w,h,r)+rect(x+5,y+5,w-10,h-10,r-4,'none',stroke('#fff0c9',2)+' opacity=".6"')
}
function inset(x,y,w,h,r=17){
 return rect(x,y-3,w,h+4,r,'#b18155')+rect(x,y,w,h,r,url('paperCard'),stroke('#c89e6b',1.8))
}
function disk(r,fill=url('paperCard')){
 return circ(0,7,r+1,'#7d4b2c','opacity=".2"')+circ(0,4,r,'#b58050',stroke('#91613d',2.6))+circ(0,0,r,url('rim'),stroke('#956744',2.5))+circ(0,0,r,url('woodLines'))+circ(0,-1,r-8,fill,stroke('#b78b60',2.2))+
 line('M'+(-r*.77)+' '+(-r*.22)+'Q'+(-r*.58)+' '+(-r*.78)+' 0 '+(-r*.8),'#fffdf6',2.5,'opacity=".83"')
}
const fade=(s,k)=>g(s,'opacity="'+k+'"'),flip=s=>g(s,'transform="scale(-1 1)"'),pair=s=>s+flip(s);
const brown='#805234',crema='#fff1d5';
const cut=(d,w=12)=>at(0,6,path(d,'#947051','opacity=".26"'+stroke('#8d623f',w+4)))+path(d,crema,stroke('#c0a17c',w+2))+path(d,crema,stroke(crema,w));
const shade=s=>g(s,'filter="url(#lift)"'),ringSize=2*Math.PI*55;
const hues=
 '<filter id="lift" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#80502d" flood-opacity=".24"/></filter>'+
 '<filter id="warm" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5.4"/></filter>'+
 grad('sage',['#deebde','#c9d9cc','#b8cebe'],'x2=".74" y2="1"')+grad('mist',['#eef2e5','#dce6da','#cee0d7'],'x2=".5" y2="1"')+
 grad('leafTone',['#c6d778','#8ca858','#608352'])+grad('pink',['#ffbcb0','#eb8b86','#d86e6c'])+
 grad('sky',['#bde3ef','#fff8d9','#e9eabc'])+grad('sunset',['#ffcf9f','#e8b094','#d17e69'])+
 grad('budTile',['#f2ecd0','#dddcac'])+grad('goldPetal',['#fff5a6','#ffd166','#f4a261'])+
 grad('rose',['#faa693','#eb8375','#cf675e'])+
 grad('silver',['#eef6fa','#b9d8e6','#91b4c7'],'x2=".25" y2="1"')+
 grad('emerald',['#bff8e6','#4cc3b8','#309999'])+
 grad('stone',['#cdcdba','#a8a69e','#827e72'])+
 grad('dish',['#976542','#bb875d','#d4a373'])+
 grad('pottery',['#e8ab7f','#bd704e'])+
 grad('feather',['#ffb4a3','#f79184','#e17672']);
function ribbon(){
 const tail='M-213 -21H-265Q-281 -22 -274 -8L-255 25 -275 60Q-283 74 -267 74H-195Q-179 74 -180 65V33Z';
 const tails=pair(path(tail,url('maple'),stroke(edge,2.6))+path(tail,url('woodLines'))+
  line('M-224 -11H-264L-245 24 -264 65H-205','#fef0cd',3)+path('M-225 43L-180 67V23Z','#ad764b',stroke(edge,2.4)));
 return at(317,93,shade(tails+rect(-228,-51,456,101,16,url('rim'),stroke(edge,2.6))+
  rect(-226,-42,452,82,11,url('paperCard'),stroke('#b28154',2))+grain(-226,-42,452,82,11)+
  rect(-218,-35,436,68,9,'none',stroke('#c49d6d',1.6)+' stroke-dasharray="5 6"')+
  text(0,14,'小火鶴陽光轉轉鏡',44,ink,'letter-spacing="1.6" stroke="#674329" stroke-width=".95"')))+
  rect(176,156,98,43,22,'#efb34b')+text(225,186,modes[mode].name,28,'#fffaf0')
}
function header(){
 const ask=line('M-15 -14C-11 -42 29 -28 14 -7Q1 5 1 9','#47847e',10)+circ(0,25,6.3,'#47847e');
 const sound=path('M-16 -6H-8L2 -15V15L-8 6H-16Z',brown,stroke(brown,2.5))+line(muted?'M10 -6 21 6M21 -6 10 6':'M10 -7Q17 0 10 7M16 -12Q28 0 16 12',brown,3.5);
 const ctrl=(k,x,r,label,s,fill)=>at(x,104,button(k,label,cl('press',disk(r,fill)+s)+hit(-r,-r,r*2,r*2,r+14,14)));
 return ribbon()+at(39,784,box(0,0,350,73,36)+inset(8,9,334,56,27)+at(175,36,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',
 cl('press',shade(rect(-76,-27,152,55,28,url('rose'),stroke('#b85f50',2.4)))+
 text(0,11,modes[mode].name,31,'#fff9e9'))+hit(-76,-27,152,55,29,14))))+
 ctrl('audio',1079,34,muted?'開啟音效':'關閉音效',sound,'#f9ecd0')+
 ctrl('undo',1197,60,'退一步',def('arrow',line('M-9 -20H3C27 -20 22 1 10 1H-4','#47747f',7)+path('M-24 -20L-7 -33V-7Z','#47747f')+text(0,31,'退一步',21)),'#e0eff2')+
 ctrl('hint',1340,60,'提示',ask,'#dceee3')+
 at(1486,104,button('reset','按住 0.8 秒重置',cl('press',disk(65)+text(0,-3,'重置',30)+text(0,23,'按住 0.8 秒',17))+
 '<circle id="resetRing" opacity="0" r="55" transform="rotate(-90)" fill="none" stroke="#f4a630" stroke-width="8" stroke-dasharray="'+ringSize+'" stroke-dashoffset="'+ringSize+'"/>'+hit(-65,-65,130,130,79,14)))
}
function awards(){
 const n=!won?0:moves<=puzzle.optFlips?3:moves<=puzzle.optFlips+2?2:1;
 $('stars').innerHTML=seq(3,i=>at(309+45*i,177,i<n?cl('pop',use('star')):path(star,'#f2dbb0',stroke('#a67a55',2.5)),.87));
 $('next').innerHTML=won?at(798,105,button('next','下一題',cl('pop',cl('press',box(-111,-39,222,78,37)+
 rect(-104,-32,208,64,32,url('rose'),stroke('#b9634f',2))+text(-9,12,'下一題',32,'#fffaf0')+line('M58 -9L68 0 58 10',cream,5)))+hit(-110,-38,220,76,38,14))):''
}
function botanics(){
 const plant=path('M0 0Q-6 -25 -37 -32Q-33 -5 0 0Z',url('leafTone'),stroke('#526d3e',2.3))+line('M-1 -1Q-19 -18 -31 -25','#657640',1.7);
 const stem=line('M0 51Q-1 29 0 3','#4d673a',8)+line('M-1 49Q-3 26 0 4','#8fa95d',4)+at(0,47,plant,1.05,-9)+at(0,45,flip(plant),1,2);
 const bud=path('M0 12Q-36 5 -13 -25L0 -47L15 -25Q36 7 0 12','#fcdb9f',stroke('#97593a',2))+
 draw(path('M-3 10Q-28 -3 -12 -39Q16 -16 6 7Z',url('sunset'))+path('M0 9Q-2 -11 15 -32Q29 -3 0 9Z',url('sunset')),'#a46547',2)+
 pair(path('M0 14Q-15 13 -20 -6Q0 -1 0 14Z',url('leafTone'),stroke('#54763d',2)))+hi('M-12 -25L-15 -15');
 const petal=path('M0 0Q-21 -9 -12 -31Q-9 -40 0 -46Q20 -30 13 -16Q11 -8 0 0Z',url('goldPetal'),stroke('#c37b32',2.3))+line('M0 -1Q-4 -11 0 -28','#e5943b',2);
 const open=seq(6,i=>at(0,-9,petal,1,i*60))+seq(5,i=>at(0,-6,line('M0 4V-16','#ad6530',2.3)+circ(0,-16,2.7,'#e58b40',stroke('#b76930',1.3)),1,(i-2)*24))+circ(0,-5,5,'#fff3a6');
 const border='M0 -55L22 -42L45 -39L42 -14L47 5L36 14L49 20L32 43L10 46L0 56L-11 47L-33 45L-46 22L-32 13L-45 2L-40 -14L-43 -39L-20 -39Z';
 const twig=line('M0 0Q36 8 52 52','#729274',2.2)+seq(4,i=>at(i*13+3,i*i*2.6+2,
 path('M0 0Q-5 13 0 26Q8 17 0 0','#75977b',stroke('#617f60',1.5))+path('M2 1Q14 -7 26 -3Q18 4 2 1','#9bb296',stroke('#68886a',1.5)),1-i*.06,i*10));
 return def('twig',twig)+def('leaf',plant)+def('bud',stem+bud)+def('petal',petal)+def('bloom',shade(path(border,crema,stroke(crema,9))+stem+open))+
 def('burst',seq(12,i=>at(0,0,path('M-3 -18L-14 -82H14L3 -18Z','#ffdf6c','opacity=".29"'),1,i*30)))+
 def('sun',seq(12,i=>at(0,0,path('M-3 -26L0 -37L3 -26Z','#ffda65',stroke('#d39838',1.3)),1,30*i))+circ(0,0,21,url('gold'),stroke('#de9f38',2.1))+hi('M-13 -8Q-8 -16 2 -15',3))
}
function barriers(){
 const d='M-53 25L-47 5L-34 -8L-48 -36L-26 -27L-18 -42L6 -27L28 -32L42 -51L45 -29L37 -6L49 13L55 33L33 39L2 45L-26 43L-52 39Z';
 const rock=at(-31,-7,use('leaf',0,0,.85,15))+at(21,-13,flip(use('leaf',0,0,.93,12)))+at(27,-14,flip(use('leaf',0,0,.83,40)))+
 path('M-52 25L-42 -3L-15 -24L16 -26L33 -14L42 16L20 39H-34L-52 32Z',url('stone'),stroke('#746c53',2.4))+
 path('M-49 25L-30 2L4 -2L-10 11L-31 12Z','#d8d6c8')+path('M-30 36L3 27L16 5L31 -5L37 16L21 37Z','#898476')+
 path('M-42 -2Q-19 -42 16 -26Q34 -26 36 -6L24 -9Q18 -2 13 -9Q0 7 -10 -6Q-18 2 -26 -6Q-39 3 -42 -2Z',url('leafTone'),stroke('#69763c',2.2))+
 path('M14 34L22 13L42 6L55 19L55 32L33 38Z',url('stone'),stroke('#756d50',2))+
 path('M21 17Q24 3 42 6L50 17Q43 13 39 18Q36 12 31 18Q26 13 21 17Z','#8fb382',stroke('#627343',2))+
 line('M-23 38L-30 23M-21 38L-20 28M-18 38L-11 28','#809352',4)+hi('M-26 -15L-18 -20M-11 -21L-9 -22',2.4);
 const fern=seq(7,i=>at(0,16,line('M0 0Q-8 -45 0 -61','#516433',3)+seq(5,j=>at(-4,-11-j*10,pair(path('M1 0Q7 -14 16 -12Q15 -3 1 0Z',url('leafTone'),stroke('#567640',1.4))),1-j*.11))+oval(0,-59,4,10,'#aac067',stroke('#607544',1.5)),i===3?1:.8,(i-3)*24))+
 path('M-20 19H20L16 46Q1 55 -16 46Z',url('pottery'),stroke('#965337',2.7))+rect(-23,11,46,13,4,url('sunset'),stroke('#965337',2.7))+hi('M-13 29L-10 42',3.1);
 return def('rock',shade(cut(d,8)+rock))+def('fern',shade(path('M-22 17L-54 2L-35 -34L-11 -39L0 -54L12 -42L42 -24L54 6L20 18L16 44L0 50L-15 45Z',crema,stroke(crema,10))+fern))
}
function flamingo(){
 const c='#984e40',mah='#8b583b';
 const plank=(x,y,w,h)=>rect(x,y,w,h,4,url('maple'),stroke(mah,2.5))+grain(x,y,w,h,4)+hi('M'+(x+3)+' '+(y+3)+'h'+(w-8),2);
 const bench=at(1384,752,pair(plank(-107,-104,17,120)+plank(-117,3,17,86))+
 seq(3,i=>at(0,-97+28*i,plank(-120,0,239,23)+pair(use('pin',-93,11,.48))))+
 path('M-118 -15H118L145 11H-137Z',url('maple'),stroke(mah,2.8))+
 line('M-125 -6H126M-129 2H135','#a67148',2)+plank(-137,10,282,14)+pair(plank(-125,24,15,67)),1,4);
 const foot=draw(path('M1 2C-17 10 -23 15 -22 37V60L-43 74L-29 75L-19 82L-12 67V34Q-13 19 8 10Z',url('pink'))+
 line('M-20 66L-30 75','#c2745c',2),c,2.3);
 const legs=at(1330,744,foot,.84,4)+at(1382,755,foot,1,-7);
 const tail=path('M-36 -25Q-74 -19 -119 -66Q-127 -53 -109 -34Q-131 -44 -118 -22L-105 -11Q-114 -9 -101 0Q-84 14 -66 6Z',url('feather'),stroke(c,2.8))+
 line('M-109 -34Q-97 -25 -92 -25M-105 -11L-98 -8','#bd6553',2.3);
 const body=path('M-58 -22C-34 -49 10 -57 49 -29Q74 -9 86 -17L91 -8Q111 -27 94 -3Q111 -7 93 9C69 39 38 58 -12 56C-57 55 -88 10 -58 -22Z',url('pink'),stroke(c,2.9))+
 path('M-65 1Q-49 46 -14 44Q26 56 85 8Q49 59 -12 53Q-61 49 -65 1','#d76a63')+line('M-22 33Q-29 45 -15 52M-42 26L-37 29M-45 21L-43 24','#c8735f',2.1);
 const wing=path('M-14 -13Q-12 -42 20 -39Q43 -36 57 -14L71 -2Q77 6 64 7Q72 17 53 16Q46 28 28 22Q-12 17 -14 -13Z',url('feather'),stroke(c,2.6))+
 line('M13 -12Q22 4 45 6M33 -21Q43 -11 57 -7M9 0Q18 14 39 14','#c76955',2.8)+hi('M3 -27Q11 -33 20 -31',2.9);
 const neck=path('M-48 -17Q-52 -56 -30 -93L8 -102Q-15 -60 -6 -40L-3 -26',url('feather'),stroke(c,2.7));
 const face=path('M-58 -4Q-49 -55 -5 -54Q-21 -66 4 -57Q0 -77 16 -53Q56 -39 56 -3Q63 17 55 12Q49 34 31 39Q14 56 -16 50Q-68 42 -58 -4Z',url('pink'),stroke(c,2.6))+
 path('M-8 47Q12 43 27 34Q24 40 38 35Q17 51 -8 47Z','#d66f63')+
 cl('blink',oval(-42,0,6.3,9,'#502f25')+oval(11,7,8.5,10.2,'#502f25')+circ(-43,-3,2,'white')+circ(9,4,2.7,'white'))+
 line('M14 -19Q20 -20 23 -14',c,2)+oval(27,19,11,6,'#ef7770')+
 path('M-61 18Q-43 -12 -26 2Q-19 4 -16 17Q-8 24 -27 35L-45 40Z','#fbd4b6',stroke(c,2.5))+
 line('M-45 29Q-27 28 -19 20M-36 14L-34 12','#975643',2.3)+
 path('M-61 18Q-50 10 -39 34Q-49 40 -49 56Q-68 49 -61 18Z','#67463d',stroke('#502f2a',2.7))+
 hi('M-55 21L-52 23M-34 -36Q-25 -45 -15 -44',2.7);
 const lei=seq(7,i=>at(-55+10*i,-26-1.3*(i-2)**2,use('leaf',0,0,.33,i*49),1))+
 seq(5,i=>at(-59+16*i,-19-1.7*(i-1.65)**2,seq(5,j=>at(0,0,oval(0,-6,4.9,6.3,i%2?'#f58570':'#fff3c3',stroke('#a95d46',1.35)),1,j*72))+circ(0,0,4,'#ffcc55',stroke('#96633f',1.1)),i%2?1:.86));
 return oval(1388,838,164,22,'#d4b37b','opacity=".23"')+bench+legs+at(1368,704,def('bird',cl('bob',tail+body+neck+at(-20,-127,face)+def('wing',wing)+lei)))
}
function optics(){
 const bar=path('M-80 -6L78 -6L78 7L-80 7Z','#819eab',stroke('#476071',2.5))+
 path('M-77 -6L-39 -24H40L77 -6Z',url('silver'),stroke('#4f6e7d',2.5))+
 path('M-39 -22H-18L2 -7H-19ZM-9 -22H1L19 -7H9Z','#fff','opacity=".8"')+
 line('M-75 -4H74','#f4f9fb',3.5)+line('M-77 3H76','#adc6d2',2.3);
 const crystal=draw(path('M-44 -35L-11 -52L26 -38L38 -8L28 35L-12 50L-45 30Z',url('emerald'))+
 path('M-44 -35L-24 -21H18L26 -38L-11 -52Z','#bdecdf')+
 path('M-45 30L-24 18H18L28 35L-12 50Z','#50aeae')+
 path('M-44 -35L-24 -21V18L-45 30Z','#83d8d2'),'#36777b',2.4)+
 line('M-43 0H0M0 -44V44','#266e72',13)+line('M-43 0H0M0 -44V44','#cbfffc',7)+circ(0,0,9,'#fffcdb',stroke('#66ada5',2.4))+
 hi('M-34 -29L-18 -41',3.5);
 return def('mirror',bar)+def('prism',crystal)
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('flamingo-sun-mirrors');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),puzzle,size,sx,sy,state,history=[],moves=0,won=false,result,muted=false,hold=null,press=null,arcFrame=0,hintTimer=0,confetti=0;
const set=(id,a,v)=>$(id).setAttribute(a,String(v)),X=i=>sx+size*(i%puzzle.m.cols+.5),Y=i=>sy+size*(Math.floor(i/puzzle.m.cols)+.5),atCell=(i,s)=>at(X(i),Y(i),s,size/154);
const beamY=()=>Y(puzzle.row*puzzle.m.cols);
function archedWindow(){
 const y=beamY(),top=Math.max(214,Math.min(460,y-153)),b=Math.min(781,top+313),h=b-top;
 const d='M-102 '+h+'V108A102 106 0 0 1 102 108V'+h+'Z';
 const beams='M-98 110H98M0 5V61M-74 34L-35 75M74 34L35 75M-48 '+h+'V110A48 48 0 0 1 48 110V'+h+'M-98 '+(h-72)+'H-48M98 '+(h-72)+'H48';
 const foliage=seq(12,i=>at(89-16*i,h-3,use('leaf',0,0,.8+(i%4)*.38,31*i%84-10)));
 const frame=path(d,url('sky'),stroke(edge,18))+seq(3,i=>path('M-80 68l'+(i*28+56)+' 33 -60 147H-92Z','#fff','opacity=".14"'))+
 g(fade(foliage,.63),'clip-path="url(#archClip)"')+line(d,url('maple'),13)+line(d,url('woodLines'),13)+
 line(beams,edge,11)+line(beams,url('maple'),7)+line(beams,url('woodLines'),7)+box(-118,h-7,236,20,4);
 const sun=at(244,y,circ(0,0,86,url('halo'))+cl('rays',use('burst'))+use('sun'));
 return at(244,top,'<clipPath id="archClip">'+path(d,'white')+'</clipPath>'+shade(frame))+sun
}
function floor(){
 const m=puzzle.m,W=size*m.cols,H=size*m.rows;
 const face=box(sx-6,sy-6,W+12,H+12,29)+rect(sx+3,sy+3,W-6,H-6,24,'#f6e6cb');
 const cells=seq(m.cols*m.rows,i=>{
  const x=i%m.cols,y=Math.floor(i/m.cols),isPart=puzzle.index[i]>=0,bud=puzzle.flowers.includes(i);
  const bg=isPart?'maple':bud||puzzle.blocks.includes(i)?'budTile':(x+y)%2?'mist':'sage';
  const edgeColor=isPart?'#a47750':'#88927a';
  let art=rect(-69,-66,138,139,18,edgeColor,'opacity=".54"')+rect(-69,-69,138,138,18,url(bg),stroke(edgeColor,2.4))+
    rect(-65,-65,130,130,15,'none',stroke('#fffbea',2.6)+' opacity=".45"');
  if(isPart)art+=grain(-68,-68,136,136,18)+circ(0,2,56,'#ffe1a8')+circ(0,-1,55,url('dish'),stroke('#996441',2.7))+circ(0,0,51,url('woodLines'))+line('M-50 -7A51 51 0 0 1 42 -27','#885734',4.3,'opacity=".53"');
  else if(!bud){
   const corner=(x===0||x===m.cols-1)&&(y===0||y===m.rows-1),r=(x===m.cols-1?1:0)+(y===m.rows-1?2:0),rot=corner?[0,1,3,2][r]:i%4;
   art+=at(0,0,fade(use('twig',-59,-58,corner?.93:.66),corner?.79:.24),1,rot*90);
   if(corner)art+=at(0,0,fade(use('twig',-56,-55,.7),.36),1,(rot+2)*90)
  }
  return atCell(i,art)
 });
 $('tiles').innerHTML=face+cells;
 $('parts').innerHTML=puzzle.parts.map(({i,prism},j)=>atCell(i,button('part'+j,(prism?'分光稜鏡':'轉轉鏡')+'，第'+(1+Math.floor(i/m.cols))+'排第'+(1+i%m.cols)+'格',hit(-62,-62,124,124,18,14)))).join('');
 $('glass').innerHTML=puzzle.parts.map(({i,prism},j)=>atCell(i,g(use(prism?'prism':'mirror'),'class="pivot" id="rot'+j+'" style="transform:rotate('+angle(j)+'deg)"'))).join('')+
 puzzle.blocks.map((i,j)=>atCell(i,use(j?'fern':'rock'))).join('');
 $('emitter').innerHTML=archedWindow()
}
function angle(j){return puzzle.parts[j].prism?90*state[j]:state[j]?45:-45}
function flowers(prev){
 $('flowers').innerHTML=puzzle.flowers.map(i=>{
  const open=result.lit.has(i);
  const bud=circ(0,0,56,'none',stroke('#fff9d5',4)+' stroke-dasharray="11 11"')+use('bud');
  const bloom=circ(0,0,86,url('halo'))+cl('rays',use('burst',0,0,.88))+use('bloom',0,0,.94)+
    at(47,-41,cl('spark',use('twinkle',0,0,.68)))+at(-45,31,cl('spark',use('twinkle',0,0,.54)));
  return atCell(i,open?cl(prev&&!prev.lit.has(i)?'pop':'full',bloom):bud)
 }).join('')
}
function light(){
 const glints=[];
 const lines=result.paths.map(poly=>{
  const pts=poly.map((v,j)=>{
   if(v===-1)return [266,beamY()];
   if(typeof v==='object'){
    const a=poly[j-1],d=v.exit;
    return [X(a)+dx[d]*(size/2+5),Y(a)+dy[d]*(size/2+5)]
   }
   let x=X(v),y=Y(v);
   if(puzzle.blocks.includes(v)){
    const a=poly[j-1],u=a===-1?244:X(a),t=a===-1?beamY():Y(a);
    x+=Math.sign(u-x)*size*.274;y+=Math.sign(t-y)*size*.274;
    glints.push(at(x,y,cl('tickle',use('twinkle')+use('twinkle',-14,-12,.66))))
   }
   return [x,y]
  });
  return '<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'
 }).join('');
 const band=(color,w,op,blur=false)=>g(lines,'fill="none" '+stroke(color,w)+' opacity="'+op+'"'+(blur?' filter="url(#warm)"':''));
 $('beams').innerHTML=band('#f7af39',24,.37,true)+band('#ffdf63',16,.57,true)+band('#ffe07a',11,.96)+band('#fff8c4',6,1)+band('#fffeee',2.7,.97);
 $('effects').innerHTML=glints.join('')
}
function coach(newBloom){
 const words=won?['太棒了！','溫室的花全開囉！']:newBloom?['開花了！','再試試下一朵吧！']:['點選轉轉鏡，','讓陽光照亮花朵！'];
 const d='M-152 4Q-164 -82 -78 -83Q-6 -88 91 -81Q165 -77 157 4Q157 69 80 65L-54 65Q-62 83 -49 109Q-81 96 -84 66Q-149 64 -152 4Z';
 $('speech').innerHTML=at(1357,362,shade(path(d,'#fff9e9',stroke('#ceb18e',3)))+text(0,-17,words[0],32)+text(0,27,words[1],31));
 $('status').innerHTML=at(1480,511,box(-70,-41,140,82,14)+text(0,-11,'已照亮 '+result.lit.size+' / '+puzzle.m.flowers,19)+
 puzzle.flowers.map((i,j)=>at((j-(puzzle.m.flowers-1)/2)*37,15,circ(0,0,15,'#b48b60',stroke('#926139',2))+(result.lit.has(i)?circ(0,0,17,url('halo'))+use('sun',0,0,.395):''))).join(''));
 $('live').textContent=words.join('')+' 已照亮 '+result.lit.size+' / '+puzzle.m.flowers
}
function render(prev){
 result=trace(puzzle,state,true);won=result.clear;
 const bloom=prev&&[...result.lit].some(i=>!prev.lit.has(i));
 flowers(prev);light();coach(bloom);awards();
 const undo=game.querySelector('[data-k="undo"]');
 undo.setAttribute('aria-disabled',!history.length);set('arrow','opacity',history.length?1:.43);
 return bloom
}
function mount(){
 $('defs').innerHTML=defs+hues+optics()+botanics()+barriers();
 $('back').innerHTML=rect(0,0,1600,900,0,url('paperLight'));
 $('grain').innerHTML=fade(rect(0,0,1600,900,0,url('fibers')),.43);
 $('guide').innerHTML=flamingo()
}
let context,volume;
function unlock(){
 try{
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   context=new Audio();volume=context.createGain();volume.gain.value=muted?0:.42;
   volume.connect(context.destination);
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
function clickWood(prism){
 note(385,0,.12,.23,195);note(587,.005,.07,.11,318);
 note(prism?1108:880,.04,.32,.103);note(1760,.04,.17,.025)
}
function ping(n){
 const f=[783.99,987.77,1174.66,1396.91][n];
 note(f,.076,.56,.163);note(f*2,.076,.24,.060);note(f*1.5,.156,.46,.09)
}
function harp(){[440,554,659,880,1108].forEach((f,i)=>note(f,.052*i,.52,.115))}
function cheer(){
 chimes();$('bird').classList.add('happy');$('wing').classList.add('flap');
 if(reduced())return;
 const particles=indices(42).map(j=>{
  const phi=Math.random()*6.283;
  return {x:799+Math.cos(phi)*Math.random()*215,y:448+Math.sin(phi)*Math.random()*205,vy:120+Math.random()*330,vx:Math.cos(phi)*290,
   a:Math.random()*100,lag:Math.random()*.32,
   art:j%4===0?use('star',0,0,.65):j%2?circ(0,0,21,url('halo'))+circ(0,0,4,'#ffffcd'):use('petal',0,0,.88)}
 });
 const start=now();
 function burst(){
  const t=(now()-start)/1000;
  if(t>2.4){$('celebrate').innerHTML='';return}
  $('celebrate').innerHTML=particles.map(p=>{
   const u=t-p.lag;
   if(u<0||u>2)return '';
   return fade(at(p.x+p.vx*u,p.y-p.vy*u+117*u*u,p.art,Math.min(1,u*8),p.a*u),Math.min(1,(2-u)*1.5))
  }).join('');
  confetti=requestAnimationFrame(burst)
 }
 burst()
}
const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let turnAngles=[],welcome=0;
function clearHint(){
 clearTimeout(welcome);clearTimeout(hintTimer);$('hints').innerHTML=''
}
function stopCheer(){
 cancelAnimationFrame(confetti);$('celebrate').innerHTML='';
 $('bird').classList.remove('happy');$('wing').classList.remove('flap')
}
function restart(next){
 clearHint();stopCheer();stopHold(true);cancelAnimationFrame(arcFrame);arcFrame=0;press=null;
 const first=!puzzle;
 if(next){
  puzzle=generate(mode);
  if(first)for(let j=0;j<12&&!puzzle.startLitCount;j++)puzzle=generate(mode)
 }
 const m=puzzle.m;
 size=[169,154,151][mode];sx=800-size*m.cols/2;sy=517-size*m.rows/2;
 state=puzzle.start.slice();turnAngles=state.map((_,i)=>angle(i));
 moves=0;history=[];won=false;
 $('hud').innerHTML=header();floor();render();
 if(first)welcome=setTimeout(()=>hint(true),6500)
}
function hint(silent=false){
 if(won)return;
 clearHint();if(!silent)harp();
 const j=[...result.encounter,...indices(state.length)].find(i=>state[i]!==puzzle.solution[i]);
 if(j==null)return;
 const i=puzzle.parts[j].i;
 const arc='M-24 37Q30 43 40 -12M29 -4L41 -15L46 0M-13 25L-25 37L-12 48';
 const glow=cl('pulse',circ(0,0,64,'none',stroke('#ffc02a',10))+circ(0,0,64,'none',stroke('#fff5bc',5)))+
 line(arc,cream,9)+line(arc,brown,4.1)+at(75,31,cl('drift',use('finger',0,0,.77)));
 $('hints').innerHTML=atCell(i,glow);
 hintTimer=setTimeout(clearHint,1400)
}
function rotate(j){
 if(won||!puzzle.parts[j])return;
 clearHint();history.push({state:state.slice(),angles:turnAngles.slice(),moves});
 const prism=puzzle.parts[j].prism,prev=result;
 state[j]=(state[j]+1)%(prism?4:2);moves++;
 turnAngles[j]=prism?turnAngles[j]+90:angle(j);
 $('rot'+j).style.transform='rotate('+turnAngles[j]+'deg)';
 clickWood(prism);
 const bloom=render(prev);
 if(bloom)ping(result.lit.size);
 if([...result.hit].some(i=>!prev.hit.has(i)))note(294,.09,.2,.16,159);
 if(won){cheer();if(game.classList.contains('keys'))focusOn('next')}
}
function undo(){
 if(!history.length)return;
 stopCheer();clearHint();
 const prev=history.pop();state=prev.state;turnAngles=prev.angles;moves=prev.moves;
 turnAngles.forEach((a,i)=>$('rot'+i).style.transform='rotate('+a+'deg)');
 render(result);note(786,0,.24,.17);note(523,.09,.3,.19)
}
function action(k){
 if(k==='hint')hint();
 else if(k==='undo')undo();
 else if(k==='audio'){
  muted=!muted;if(volume)volume.gain.value=muted?0:.42;
  $('hud').innerHTML=header();set('arrow','opacity',history.length?1:.43);
  game.querySelector('[data-k="undo"]').setAttribute('aria-disabled',!history.length);note(665)
 }else if(k==='diffPlaque'||/^mode[0-2]$/.test(k)){
  window.KPBDiffPicker?.open()
 }else if(k==='next'&&won){restart(true);note(778)}
 else if(/^part[0-4]$/.test(k))rotate(Number(k.slice(-1)))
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
function cancelInput(){press=null;stopHold()}
function tooFar(p){return press.k==='reset'?Math.hypot(p.x-1486,p.y-104)>81:Math.hypot(p.x-press.x,p.y-press.y)>58}
game.addEventListener('pointerdown',e=>{
 game.classList.remove('keys');
 if(press||hold||e.button!==0)return;
 const k=keyOf(e);if(!k)return;
 e.preventDefault();unlock();
 const p=point(e);
 press={id:e.pointerId,k,x:p.x,y:p.y};
 try{game.setPointerCapture(e.pointerId)}catch{}
 if(k==='reset')startHold();
});
game.addEventListener('pointermove',e=>{
 if(!press||press.id!==e.pointerId)return;
 const p=point(e);
 if(tooFar(p))cancelInput()
});
game.addEventListener('pointerup',e=>{
 if(!press||press.id!==e.pointerId)return;
 e.preventDefault();const p=point(e),k=press.k,ok=!tooFar(p);press=null;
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
 if(e.key==='Escape'){cancelInput();clearHint();return}
 if(hold||press||e.altKey||e.metaKey||e.ctrlKey)return;
 let k=keyOf(e);
 if(e.key==='?'||e.key==='/')k='hint';
 else if(e.key==='Backspace'||e.key==='z')k='undo';
 else if(e.key==='Enter'&&won&&(!k||k.startsWith('part')))k='next';
 else if(e.key!=='Enter'&&e.key!==' ')return;
 if(!k)return;
 e.preventDefault();if(e.repeat)return;unlock();
 if(k==='reset')startHold(true);
 else{action(k);if(k==='next')focusOn('part0');else if(k==='audio')focusOn(k)}
});
document.addEventListener('keyup',e=>{
 if(hold?.keyboard&&(e.key==='Enter'||e.key===' '))releaseHold()
});
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);restart(true);window.KPBDiffPicker?.refresh();note(480+mode*60)}});
mount();restart(true);window.SELF_CHECK=SELF_CHECK;
console.log('SELF_CHECK',SELF_CHECK())
})();
