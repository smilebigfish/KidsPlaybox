'use strict';

// 1. CONFIG
const CONFIG = {
 width:1600,height:900,hold:800,hint:1500,pad:13,
 tray:{x:94,y:191,w:930,h:637,rim:48},
 palette:{ink:'#4A3525',cream:'#FAF5EA',walnut:['#B8926A','#8C6640','#6B4A2B'],birch:['#EFE3C8','#DFCCA3']},
 shapes:[['圓形','#D9534F','#fa8371','#b4352c'],['三角形','#E6AE3C','#ffdb6c','#d88c21'],['正方形','#3E8FA8','#66b8cc','#276e88'],['星形','#9B7BB8','#cfabe6','#77549a']],
 levels:[{name:'簡單',rows:2,cols:3,numShapes:2},{name:'普通',rows:3,cols:4,numShapes:3},{name:'困難',rows:4,cols:5,numShapes:4}]
};
// 2. PRESETS — starting boards and reference solutions, never a progression gate
const PRESETS = [
 [0,'001110',[[0,1],[2,5],[3,4]]],
 [0,'011100',[[0,3],[1,2],[4,5]]],
 [1,'120121100022',[[0,4],[1,2],[3,7],[5,6],[8,9],[10,11]]],
 [1,'121021200120',[[0,1],[2,3],[4,8],[5,9],[6,10],[7,11]]],
 [1,'122012011002',[[0,4],[1,5],[2,3],[6,10],[7,11],[8,9]]],
 [2,'00011322132301123230',[[0,1],[2,3],[4,9],[5,6],[7,8],[10,15],[11,16],[12,17],[13,14],[18,19]]]
].map(([level,key,edges])=>{
 const p={...CONFIG.levels[level],grid:Array.from(key,Number)},n=p.numShapes,w=p.cols;
 p.solution=edges.map(([a,b])=>{
  let [i,j]=[p.grid[a],p.grid[b]].sort((a,b)=>a-b);
  return {r1:Math.floor(a/w),c1:a%w,r2:Math.floor(b/w),c2:b%w,pairId:i===j?i:n+i*(2*n-i-1)/2+j-i-1}
 });
 return p;
});
// 3. ENGINE — all cell indices are row-major
const ENGINE=(()=>{
 function getPairId(a,b,n){
  if(a>b)[a,b]=[b,a];
  return a===b?a:n+a*(2*n-a-1)/2+b-a-1;
 }
 function getAllPairs(n){
  const pairs=[];
  for(let i=0;i<n;i++)for(let j=i;j<n;j++){
   const pairId=getPairId(i,j,n);pairs[pairId]={a:i,b:j,pairId};
  }
  return pairs
 }
 function adjacent(a,b,w){return Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1}
 function cells(p,d){return [d.r1*p.cols+d.c1,d.r2*p.cols+d.c2]}
 function make(p,a,b){
  if(a>b)[a,b]=[b,a];
  const w=p.cols;
  return {r1:Math.floor(a/w),c1:a%w,r2:Math.floor(b/w),c2:b%w,pairId:getPairId(p.grid[a],p.grid[b],p.numShapes)}
 }
 function evaluateBoard(p,dominoes){
  const covered=new Set(),usedPairs=new Set(),duplicates=[];
  let valid=true;
  for(let d of dominoes){
   const [a,b]=cells(p,d);
   if(![d.r1,d.r2].every(x=>Number.isInteger(x)&&x>=0&&x<p.rows)||![d.c1,d.c2].every(x=>Number.isInteger(x)&&x>=0&&x<p.cols)||!adjacent(a,b,p.cols)||covered.has(a)||covered.has(b)||d.pairId!==make(p,a,b).pairId)valid=false;
   if(usedPairs.has(d.pairId))duplicates.push(d.pairId);
   usedPairs.add(d.pairId);covered.add(a);covered.add(b);
  }
  return {covered,usedPairs,duplicates,isWin:valid&&!duplicates.length&&covered.size===p.rows*p.cols&&usedPairs.size===p.numShapes*(p.numShapes+1)/2};
 }
 function edges(p){
  const out=[];
  for(let a=0;a<p.grid.length;a++){
   if(a%p.cols<p.cols-1)out.push([a,a+1]);
   if(a+p.cols<p.grid.length)out.push([a,a+p.cols]);
  }
  return out;
 }
 function countSolutions(p,limit=2){
  const N=p.rows*p.cols;
  if(limit<=0||N>20||N!==p.numShapes*(p.numShapes+1)||p.grid.length!==N||p.grid.some(i=>!Number.isInteger(i)||i<0||i>=p.numShapes))return 0;
  const options=Array.from({length:N},()=>[]), full=(1<<N)-1;
  for(const [a,b] of edges(p)){
   const e={mask:(1<<a)|(1<<b),type:1<<getPairId(p.grid[a],p.grid[b],p.numShapes)};
   options[a].push(e);options[b].push(e);
  }
  let solutions=0;
  function dfs(cellMask,usedPairMask){
   if(cellMask===full){solutions++;return}
   let best=null;
   for(let free=full^cellMask;free;free&=free-1){
    const i=31-Math.clz32(free&-free);
    const good=options[i].filter(e=>!(cellMask&e.mask)&&!(usedPairMask&e.type));
    if(!good.length)return;
    if(!best||good.length<best.length)best=good;
   }
   for(const e of best){
    dfs(cellMask|e.mask,usedPairMask|e.type);
    if(solutions>=limit)return;
   }
  }
  dfs(0,0);return solutions;
 }
 function mix(list){
  for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list
 }
 function generate(cfg,recent=[]){
  const {cols:w,rows:h,numShapes:n}=cfg,N=w*h;
  const p={...cfg,grid:Array(N)},pairs=getAllPairs(n),tiling=[];
  function fill(mask){
   if(mask===(1<<N)-1)return true;
   let a=0;while((1<<a)&mask)a++;
   for(let b of mix([a+1,a+w])){
    if(b>=N||!adjacent(a,b,w)||mask&(1<<b))continue;
    tiling.push([a,b]);
    if(fill(mask|1<<a|1<<b))return true;
    tiling.pop()
   }
   return false
  }
  for(let k=0;k<180;k++){
   tiling.length=0;fill(0);mix(pairs);
   tiling.forEach(([a,b],i)=>{
    const pair=pairs[i];if(Math.random()<.5)[a,b]=[b,a];
    p.grid[a]=pair.a;p.grid[b]=pair.b;
   });
   if(recent.includes(p.grid.join(''))||countSolutions(p)!==1)continue;
   p.solution=tiling.map(([a,b])=>make(p,a,b));return p
  }
  const fallback=mix(PRESETS.filter(q=>q.numShapes===n&&q.grid.join('')!==recent.at(-1)));
    return fallback.find(q=>!recent.includes(q.grid.join('')))||fallback[0]
 }
 return {getPairId,getAllPairs,evaluateBoard,countSolutions,edges,adjacent,cells,make,generate}
})();
// 4. AUDIO
const AUDIO=(()=>{
 let ctx,on=true;
 function unlock(){
  try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
 }
 function hit(f,duration,amp,delay=0){
  if(!ctx||!on)return;
  const t=ctx.currentTime+delay;
  for(let i=0;i<3;i++){
   const o=ctx.createOscillator(),g=ctx.createGain(),end=t+duration/(1+i);
   o.frequency.setValueAtTime(f*[1,2.76,4.1][i]*1.05,t);o.frequency.exponentialRampToValueAtTime(f*[1,2.76,4.1][i],t+.023);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp/(1+i*2),t+.003);g.gain.exponentialRampToValueAtTime(.0001,end);
   o.connect(g).connect(ctx.destination);o.start(t);o.stop(end+.01)
  }
 }
 function play(type){
  const notes={snap:[380,756],lift:[530,340],bad:[205,182],hint:[680,880],tap:[490],beaver:[450,665,865],acorn:[810],win:[392,493.88,587.33,783.99,987.77,1174.66],shuffle:[320,440,570]};
  notes[type].forEach((f,i)=>hit(f,type==='win'?.52:type==='hint'?.3:.16,.095,i*({snap:.026,lift:.044,win:.115,shuffle:.05}[type]||.1)))
 }
 return {unlock,play,toggle(){on=!on;if(on)play('tap')},get enabled(){return on}}
})();

// 5. RENDERER
const RENDERER=(()=>{

 const svg=document.getElementById('game'),$=id=>document.getElementById(id);
 const {shapes,tray:T,palette}=CONFIG,ink=palette.ink,line='#724224',paper='#fff1cf',green='#407751',U=id=>`url(#${id})`;
 const rect=(x,y,w,h,r,f,s='none',b=0,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${b}" ${attr}/>`;
 const circle=(x,y,r,f,s='none',b=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${b}"/>`;
 const path=(d,f='none',s=line,b=3,attr='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${b}" ${attr}/>`;
 const txt=(x,y,str,size,f=ink,b=1)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${f}" stroke="${f}" stroke-width="${b>4?b:b*.48}" text-anchor="middle" dominant-baseline="central">${str}</text>`;
 const group=(x,y,content,attr='')=>`<g transform="translate(${x} ${y})" ${attr}>${content}</g>`;
 const use=(id,x,y,s=1,angle=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"/>`;
 const hit=(x,y,w,h,r=12)=>rect(x-13,y-13,w+26,h+26,r,'transparent','none',0,'class="hit"');
 const button=(id,label,inside,area,attr='')=>`<g data-act="${id}" id="btn-${id}" tabindex="0" role="button" aria-label="${label}" ${attr}><g class="face">${inside}</g>${area}</g>`;
 const gradient=(id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 function star(x,y,r,f,s=line,b=2){
  const pts=Array.from({length:10},(_,i)=>{let a=i*Math.PI/5,d=i%2?r*.53:r;return `${x+Math.sin(a)*d} ${y-Math.cos(a)*d}`});
  return path('M'+pts.join(' L')+' Z',f,s,b)
 }
 function silhouette(i,f,s,b){
  return [()=>circle(0,0,46,f,s,b),()=>path('M-45 36 Q-50 44 -40 44 H40 Q50 44 45 36 L5 -40 Q0 -49 -5 -40Z',f,s,b),()=>rect(-44,-44,88,88,8,f,s,b),()=>star(0,4,51,f,s,b)][i]()
 }
 function defs(){
  const woods=Array.from({length:36},(_,i)=>{
   let x=(i*83)%250-48,y=(i*37)%136,w=18+(i*67)%132;
   return path(`M${x} ${y} q${w*.25} ${i%5-3} ${w*.5} 0 t${w*.5} 0`,'none',i%3?'#75401f':'#fff8d2',i%3+1,`opacity="${i%3?.095:.27}"`)
  }).join('');
  return `<defs>
  <filter id="grain"><feTurbulence baseFrequency=".52" type="fractalNoise" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  <filter id="shade" x="-25%" y="-30%" width="150%" height="180%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#602f14" flood-opacity=".28"/></filter>
  <pattern id="wood" patternUnits="userSpaceOnUse" width="280" height="144">${woods}${path('M0 77 Q65 76 128 68 C202 58 165 79 280 77M0 82 Q59 82 135 73 T208 77 T280 82','none','#633211',1.7,'opacity=".12"')}<ellipse cx="163" cy="70" rx="13" ry="2.2" fill="#7e3d17" opacity=".08"/></pattern>
  ${gradient('frame','#f1c68d','#d7995c','#e6b575')+gradient('deep','#8c5835','#b57645')+gradient('tray','#ad734b','#d29a62','#c28a57')+gradient('birch','#fff3cf','#f9e4ba','#efd09b')+gradient('gold','#fff4a0','#ffcc4e','#e59429')+gradient('leaf','#acd16e','#609449')+gradient('active','#71a679','#458060','#366a50')+gradient('fur','#e5a65e','#b96c37')+gradient('cap','#ffde73','#ed9c2c')+gradient('sheet','#fffbeb','#fff1d4')}
  <g id="spark">${path('M0 -19 Q2 -3 16 0 Q2 3 0 19 Q-2 3 -16 0 Q-2 -3 0 -19','#fffacd','#f6ba42',1.8)}</g>
  <g id="pin">${circle(0,2,9,'#995c2d')+circle(0,0,9,U('gold'),line,2.4)+circle(-2,-3,2.8,'#fffcd3')}</g>
  <g id="leaflet">${path('M0 0 Q-13 -20 9 -33 Q21 -12 0 0',U('leaf'),'#5d5327',2.6)+path('M0 0 L6 -22','none','#597833',1.9)}</g>
  <g id="sprig">${use('leaflet',0,0,1,-63)+use('leaflet',6,-5,.78,2)+use('leaflet',-6,6,.74,-118)+path('M18 -3 Q36 0 40 -14M-2 20 Q-2 31 -15 38','none','#905327',3.4)}</g>
  ${shapes.map(([,base,light,dark],i)=>gradient('col'+i,light,base,dark)+`<g id="s${i}">${group(0,4,silhouette(i,dark,line,5))}${silhouette(i,U('col'+i),ink,4.6)}<g transform="scale(.91)" opacity=".45">${silhouette(i,'none',light,3.4)}</g>${silhouette(i,U('wood'),'none',0)}${path(['M-31 -17 Q-25 -30 -10 -34','M-29 23 L-3 -26','M-33 -14 V-29 Q-33 -33 -27 -33 H-6','M-28 -8 L-9 -11 L0 -29'][i],'none','#fff7d5',5,'opacity=".52"')}</g>`).join('')}
  <g id="acorn">${path('M-19 0 Q-21 29 0 35 Q22 29 19 0',U('fur'),line,3.2)+path('M2 -18 Q0 -25 9 -31','none',line,6)+path('M-23 5 Q-25 -18 0 -18 Q25 -18 23 5 Q5 0 -23 5Z','#976139',ink,3)+path('M-16 -8 L-7 1 M-8 -14 L7 0 M2 -15 L16 0 M14 -11 L4 0 M6 -15 L-9 1 M-4 -14 L-17 1','none','#62371d',2)+path('M-11 10 L-9 18','none','#ffda92',4)}</g>
  <g id="pencil">${path('M-13 160 V0 L0 -42 L13 0 V160Z','#ffe1ae',line,3)+path('M-5 -26 L0 -42 L5 -26Z',ink,ink,2)+path('M-13 160 V0 Q-10 -6 -5 0 Q0 -6 6 0 Q10 -6 13 0 V160Z','currentColor',line,2.6)+path('M-6 5 V155','none','#fff2ce',4,'opacity=".48"')+path('M7 5 V155','none','#813821',5,'opacity=".44"')}</g>
  <g id="curl">${path('M0 0 Q12 -8 22 -6 Q28 18 48 10 L40 22 Q12 32 0 0Z','#efbd77',line,2.7)+path('M0 0 Q7 15 23 18','none','#fff0bf',3)}</g>
  </defs>`
 }
 function plank(x,y,w,h,r=18,fill=U('birch'),depth=6,stroke=3.5){
  return rect(x,y+depth,w,h,r,'#a97042',line,stroke)+rect(x,y,w,h,r,fill,line,stroke)+rect(x+4,y+4,w-8,h-8,r-4,'none','#ffedbc',2.5,'opacity=".64"')+rect(x+2,y+2,w-4,h-4,r-1,U('wood'))
 }
 function logo(){
  let name='幾何骨牌拼拼卡';
  const d='M45 32 Q300 -15 555 32 Q565 34 565 46 L551 127 Q550 138 537 136 Q300 93 63 136 Q50 138 49 125 L35 46 Q34 35 45 32Z';
  const ends=path('M66 56 L-2 73 L24 104 L11 146 L96 127 L85 86Z',U('frame'),line,4)+path('M50 130 L97 127 L80 104Z','#a06436',line,3)+path('M16 84 L38 78 M33 130 L44 127','none','#b47541',3);
  const deco=col=>rect(-11,-24,22,48,5,col,line,2)+path('M-10 0H10','none',paper,2)+circle(-4,-16,2.6,paper)+circle(4,-8,2.6,paper)+circle(0,12,3,paper);
  return `<g filter="url(#shade)">${ends}<g transform="translate(600 0) scale(-1 1)">${ends}</g>${group(0,6,path(d,'#b57c48',line,4))+path(d,U('birch'),line,4)+path(d,U('wood'),'none',0)+path('M48 44 Q300 -1 552 44 M61 123 Q300 83 539 123','none','#bc874d',2.6,'stroke-dasharray="7 7"')}${[...name].map((c,i)=>{
   let x=300+(i-3)*60,y=61+1.51*(i-3)**2;
   return `<g transform="translate(${x} ${y}) rotate(${(i-3)*2.7})">${txt(0,2,c,55,'#fff8db',6)+txt(0,0,c,55,'#532e18',2.3)}</g>`
  }).join('')}<g transform="translate(68 81) rotate(-22)">${deco('#df6250')}</g><g transform="translate(532 81) rotate(22)">${deco('#33879c')}</g></g>`
 }
 function tabs(level){
  const name=CONFIG.levels[level].name;
  let z=rect(10,10,401,68,32,U('active'),'#2a573e',3)+rect(14,14,393,59,29,'none','#9fc89a',2)+txt(210,52,name,27,'#fff9df',1.2);
  for(let j=0;j<=level;j++)z+=star(210+(j-level/2)*20,26,9.3,U('gold'),'#ffe59a',1.4);
  return `<g filter="url(#shade)">${plank(0,0,421,86,41,U('frame'),5)}${rect(7,6,407,74,36,'#975d35',line,2)}
   ${button('diff','目前難度'+name+'，點一下選擇難度',z,hit(10,10,401,68,34))}</g>`
 }
 function controls(sound){
  const icon={
   sound:path('M-23 -7 H-14 L-2 -18 V18 L-14 7 H-23Z',ink,ink,4)+path(sound?'M7 -10 Q16 0 7 10 M15 -18 Q32 0 15 18':'M8 -9 L23 9 M23 -9 L8 9','none',ink,5.4),
   shuffle:path('M-23 -13 C-2 -13 -5 13 16 13 M-23 13 Q-15 13 -10 7 M6 -8 Q9 -13 16 -13 M12 -20 L21 -13 L12 -6 M12 6 L21 13 L12 20','none',ink,5.5),
   help:path('M-13 -10 C-13 -27 15 -26 13 -10 Q13 -4 4 1 Q0 4 0 9','none',ink,7.6)+circle(0,20,4.7,ink),
   reset:path('M16 -8 A19 19 0 1 0 18 7 M16 -21 V-7 H3','none',ink,6.5)
  };
  return Object.keys(icon).map((id,i)=>{
   const face=circle(0,5,43,'#ad713e',line,3.8)+circle(0,0,43,U('frame'),line,3.6)+circle(0,0,36,U('birch'),'#ad7241',2)+circle(0,0,33,'none','#fff8d9',2)+circle(0,0,35,U('wood'))+icon[id];
   const ring=id==='reset'?`<circle id="ring" cx="0" cy="0" r="50" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" fill="none" stroke="#e89e23" stroke-width="8" transform="rotate(-90)"/>`:'';
   return group(i*117,0,button(id,[sound?'關閉音效':'開啟音效','換一題','玩法說明','按住 0.8 秒重置'][i],`<g filter="url(#shade)">${face}</g>`+ring,hit(-43,-43,86,86,56))+(['','換一題','','按住 0.8 秒'][i]?txt(0,70,['','換一題','','按住 0.8 秒'][i],20,line,.8):''))
  }).join('')
 }


 function beaver(){
  const ell=(x,y,a,b,f,s=ink,w=3.5)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const tail=path('M166 186 C193 93 259 100 255 152 C253 193 213 211 168 207Z','#915a37',ink,4)+path('M184 151 L220 194 M196 135 L237 182 M213 120 L250 165 M232 117 L254 146 M196 203 L254 145 M176 191 L241 121 M192 152 L221 121 M224 193 L250 168','none','#5a3826',2.6);
  const legs=[0,1].map(i=>group(i*84,i*5,ell(57,221,25,19,'#a66032')+path('M43 232 L45 224 M54 236 L55 226 M65 236 L65 226','none',ink,2.6)+path('M36 215 Q31 182 62 169 L90 181 L82 218 Q63 207 36 215Z',U('active'),ink,4)+path('M34 204 Q59 195 84 206 L82 218 Q55 208 34 216Z','#86b487',ink,3))).join('');
  const body=path('M42 171 Q26 128 66 99 L151 97 Q191 108 190 178 Q163 216 90 212 Q36 210 42 171Z',U('fur'),ink,4)+path('M51 177 L59 114 L76 115 L73 143 H129 L144 108 L162 112 L149 156 L186 158 Q193 204 147 214 L75 207Z',U('active'),ink,4)+use('pin',66,143,.72)+use('pin',139,143,.72);
  const head=ell(53,55,20,21,'#be773e')+ell(159,56,21,22,'#be773e')+ell(54,55,10,11,'#814829')+ell(158,56,11,12,'#814829')+
   path('M43 71 Q45 32 101 31 Q156 29 170 70 L180 86 L173 85 L183 101 L175 100 Q166 133 111 134 Q50 137 34 103 L26 105 L35 90 L28 89Z',U('fur'),ink,4)+ell(97,109,46,22,'#f6c989','none')+
   path('M90 102 L113 102 L110 118 Q99 124 92 117Z','#fffbea',ink,2.6)+path('M101 107 V119','none',line,1.8)+ell(84,98,19,11,'#ffdb9a','none')+ell(116,98,19,11,'#ffdb9a','none')+
   path('M74 99 Q85 114 99 99 Q115 114 126 99 M99 93 V100','none',ink,3)+path('M85 89 C85 79 115 80 114 88 Q101 106 85 89Z','#4a2b1f',ink,3)+ell(95,86,5,2,'#ae7956','none')+
   ell(54,96,11,6,'#e98a59','none')+ell(148,96,11,6,'#e98a59','none')+
   [68,133].map(x=>`<g class="blink">${ell(x,77,6.4,9,'#392418','none')+circle(x-1.7,74,2.1,'#fff8e5')}</g>`).join('')+path('M61 61 Q66 57 72 60 M126 60 Q132 57 138 61 M58 99 L39 96 M60 104 L43 109 M141 99 L162 96 M140 104 L158 109','none',ink,2.5);
  const cap=path('M49 44 Q57 4 104 5 Q148 3 160 47Z',U('cap'),ink,4)+path('M89 38 Q90 0 116 3 L125 7 Q102 10 107 39Z','#ffc444',line,3)+path('M69 30 Q76 17 84 16 M132 19 Q143 25 145 36','none','#fff29c',4)+path('M48 37 Q86 27 158 41 Q174 43 163 54 Q119 44 54 49 Q31 50 48 37Z',U('gold'),ink,3.4)+path('M40 42 Q70 34 123 45 Q105 56 38 50 Q26 48 40 42Z','#ffc555',line,3);
  const tile=`<g transform="rotate(9 89 175)"><g id="mini">${plank(36,149,105,51,8,U('birch'),4,3)+use('s0',61,174,.27)+use('s2',115,174,.27)+path('M88 157V192','none',line,2)+use('pin',88,174,.48)}</g></g>`;
  const hands=path('M42 149 Q24 140 22 161 Q22 180 40 177 Q48 176 43 169 Q50 163 44 158 Q49 153 42 149Z',U('fur'),ink,3.4)+path('M43 158L35 157 M44 169L35 167','none',line,2.4)+path('M173 147 Q169 166 139 169 Q121 169 126 178 Q119 182 126 189 Q120 201 147 197 Q192 192 188 153',U('fur'),ink,3.7)+path('M126 178L137 177 M126 189 L136 187','none',line,2.6);
  return button('beaver','小河狸木匠',`<g id="pet">${tail+body+legs+head+cap+tile+hands}</g>`,hit(22,4,231,240))
 }
 function desk(){
  function branch(){
   let s=path('M0 0 Q5 -80 69 -157','none','#596434',6);
   for(let i=0;i<6;i++)s+=use('leaflet',i*5+i*i*.95,-15-i*23,1.4-i*.095,-70+i*5)+use('leaflet',i*5+i*i*.95,-15-i*23,1.35-i*.08,84-i*5);
   return s+use('leaflet',63,-149,1,20)
  }
  return `<g color="#e76850">${use('pencil',28,398,1.25,30)}</g><g color="#ffbe37">${use('pencil',44,509,1.18,38)}</g>`+
    group(0,918,branch())+`<g transform="translate(1610 883) scale(-1.1 1.3)">${branch()}</g>`+
    group(45,636,button('nut0','橡實',use('acorn',0,0,1.12,34),hit(-27,-30,54,67)))+
    group(103,873,button('nut1','橡實',use('acorn',0,0,1.35,-54),hit(-35,-38,70,82)))+
    group(218,872,button('curl','刨花',use('curl',0,0,1.35,-16)+use('curl',93,-2,.86,2),hit(-2,-18,138,49)))
 }
 function log(){
  return path('M-177 211 L276 219 L301 460 H-258 V230Z',U('frame'),line,4)+path('M-177 211 L276 219 L301 460 H-258 V230Z',U('wood'),'none',0)+
   path('M-11 244 Q-29 208 2 191 L227 201 L227 293 L-3 281Z',U('tray'),line,4)+path('M-9 239 L195 249 M-3 249 L117 255 M180 238 L196 239','none','#8a4c2b',3.2)+
   `<ellipse cx="228" cy="247" rx="38" ry="47" fill="#e5ac6e" stroke="#683d21" stroke-width="4"/>`+path('M224 282 C187 264 212 187 243 224 Q263 263 230 270 Q211 259 225 235 Q242 226 235 251','none','#a06335',3)+use('curl',-126,234,.85,-24)
 }
 function tray(){
  const {x,y,w,h,rim:r}=T;
  let s=plank(x,y,w,h,37,U('frame'),10,4.7)+rect(x+r-6,y+r-6,w-2*r+12,h-2*r+12,20,'#f9d599','#b5723f',3)+rect(x+r-6,y+r-9,w-2*r+12,h-2*r+12,20,U('deep'),line,4);
  for(let i=0;i<2;i++){
   const a=x+i*w,b=y+i*h;
   s+=path(`M${x+96} ${b+(i?-21:21)}h${w-192} M${a+(i?-22:22)} ${y+81}v${h-162}`,'none','#975b33',3);
   s+=path(`M${x+96} ${b+(i?-17:25)}h${w-192} M${a+(i?-18:26)} ${y+81}v${h-162}`,'none','#f5cd8b',2);
   for(let j=0;j<2;j++)s+=`<g transform="translate(${a} ${y+j*h}) scale(${i?-1:1} ${j?-1:1})">${use('sprig',41,38,.98)}</g>`;
  }
  return `<g filter="url(#shade)">${s}</g>`
 }
 function box(p,a,b=a){
  const w=(T.w-2*T.rim)/p.cols,h=(T.h-2*T.rim)/p.rows;
  if(a>b)[a,b]=[b,a];
  return {x:T.x+T.rim+a%p.cols*w,y:T.y+T.rim+Math.floor(a/p.cols)*h,w:w*(b%p.cols-a%p.cols+1),h:h*(Math.floor(b/p.cols)-Math.floor(a/p.cols)+1)}
 }
 function center(p,i){let {x,y,w,h}=box(p,i);return [x+w/2,y+h/2]}
 function shapeAt(p,i,dy=0){
  const [x,y]=center(p,i),{w,h}=box(p,i);
  return use('s'+p.grid[i],x,y+dy,Math.min(w,h)*.0063)
 }
 function cells(st){
  let p=st.p;
  return p.grid.map((v,i)=>{
   let {x,y,w,h}=box(p,i);
   const area=rect(x+3,y+3,w-6,h-6,13,U('tray'),'#744324',3.5)+rect(x+6,y+7,w-12,h-13,10,U('wood'))+path(`M${x+7} ${y+h-17}V${y+16}q0 -9 10 -9H${x+w-17}`,'none','#834c28',5,'opacity=".45"')+path(`M${x+14} ${y+h-7}H${x+w-15}`,'none','#e9b976',3);
   return area+(st.ev.covered.has(i)?'':button('tile'+i,`第${Math.floor(i/p.cols)+1}列第${i%p.cols+1}格，${shapes[v][0]}`,shapeAt(p,i,-2),hit(x+3,y+3,w-6,h-6)))
  }).join('')
 }
 function domino(p,d,animate,win){
  const [a,b]=ENGINE.cells(p,d),{x,y,w,h}=box(p,a,b),m=Math.min(w,h)*.076,l=x+w/2,k=y+h/2-3,id=d.pairId;
  const vert=w<h,len=Math.min(w,h)*.32;
  let s=rect(x+m-2,y+m,w-2*m+4,h-2*m+5,23,'#58331e','none',0,'opacity=".49"')+plank(x+m,y+m-5,w-2*m,h-2*m,21,U('birch'),7,4)+rect(x+m+8,y+m+3,w-2*m-16,h-2*m-16,14,'none','#fff8e0',3,'opacity=".76"');
  s+=`<g transform="translate(${l} ${k}) rotate(${vert?90:0})">${path(`M0 -${len}V${len}`,'none','#ad7342',6)+path(`M-2 -${len}V${len}`,'none',line,2)+use('pin',0,0,1.22)+use('pin',0,-len,.65)+use('pin',0,len,.65)}</g>`;
  s+=shapeAt(p,a,-5)+shapeAt(p,b,-5)+group(l,k,`<g class="glint" style="animation-delay:${.34*id}s">${use('spark',0,0,.82)}</g>`);
  if(win)s+=`<g class="shine" style="animation-delay:${(d.r1+d.c1)*.13}s">${rect(x+m,y+m-5,w-2*m,h-2*m,21,'#fff9ac88','#ffe064',8)+use('spark',x+m,y+m,1.7)+use('spark',x+w-m,y+h-m,1.5)}</g>`;
  return button('piece'+id,`${shapes[p.grid[a]][0]}與${shapes[p.grid[b]][0]}，點一下拆開`,`<g class="${animate?'pop':''}">${s}</g>`,hit(x+m,y+m-5,w-2*m,h-2*m))
 }
 function panel(st){
  const p=st.p,n=p.numShapes,pairs=ENGINE.getAllPairs(n),size=pairs.length;
  let s=`<g filter="url(#shade)">${plank(0,0,464,348,26,U('frame'),7,4)+rect(13,13,438,322,15,U('sheet'),line,2.7)+rect(21,21,422,306,10,'none','#d2ae77',2.2,'stroke-dasharray="6 8"')+plank(100,-24,264,65,13,U('birch'),5,3.5)+use('pin',117,7,.65)+use('pin',347,7,.65)+txt(232,6,'骨牌對對卡',33,ink,1.6)}</g>`;
  const rows=n===4?5:3,step=258/rows,scale=n===4?.81:1;
  pairs.forEach(({a,b,pairId:id},i)=>{
   const done=st.ev.usedPairs.has(id),x=n===2?115:33+i%2*206,y=52+(n===2?i:Math.floor(i/2))*step+step*.5;
   const w=n===2?186:134,h=n===4?41:60,xx=n===2?51:43,rad=n===4?.32:n===2?.48:.414;
   let card=rect(2,-14,28,28,5,done?'#eef1c9':'#fffbee','#99704a',3);
   if(done)card+=path('M5 -1 L16 10 L36 -16','none',green,7.5);
   card+=rect(xx,3-h/2,w,h,10,'#d3ad78')+rect(xx,-h/2,w,h,10,done?'#eff3d4':U('birch'),done?green:'#865434',2.9)+rect(xx+3,3-h/2,w-6,h-6,7,'none','#fff9db',2)+use('s'+a,xx+w*.23,-1,rad)+use('s'+b,xx+w*.77,-1,rad)+path(`M${xx+w*.5-6} 0h12`,'none','#815532',4*scale);
   s+=group(x,y,button('card'+id,`${shapes[a][0]}配${shapes[b][0]}，${done?'已完成，找出骨牌':'顯示提示'}`,card,hit(2,-h/2,w+xx-2,h)))
  });
  s+=`<g filter="url(#shade)">${plank(123,308,218,60,17,U('birch'),5,3.4)+star(155,338,17,U('gold'))+star(309,338,17,U('gold'))+txt(232,336,st.dominoes.length+' / '+size,33,ink,1.4)}</g>`;
  return s
 }


 function bubble(st){
  if(st.ev.isWin)return `<g class="float">${button('next','再玩一題',plank(0,0,245,106,30,U('active'),7,4)+txt(96,52,'再玩一題',32,'#fff9df',1.6)+path('M181 43 H198 V30 L222 52 L198 74 V61 H181Z',paper,ink,2.5),hit(0,0,245,106))}</g>`;
  let lines=st.message||['點兩個相鄰圖形，','把它們拼成骨牌！'];
  const d='M29 0H221 Q247 0 247 27 V43 L272 60 L247 67 V93 Q247 121 217 121 H29 Q0 121 0 93 V27 Q0 0 29 0Z';
  return group(0,4,path(d,'#ebd2a9','none',0))+path(d,'#fffaf0','#80512e',3.4)+txt(125,36,lines[0],25,ink,1)+txt(125,81,lines[1],25,ink,1)
 }
 function help(){
  let content=plank(0,0,876,632,30,U('frame'),9,4)+rect(14,14,848,604,23,U('sheet'),line,3)+txt(438,65,'一起來拼骨牌',43,ink,2)+use('sprig',233,73)+`<g transform="translate(640 73) scale(-1 1)">${use('sprig',0,0)}</g>`;
  const mini=(a,b)=>plank(0,-30,140,60,11,U('birch'),4,2.8)+use('s'+a,33,-1,.43)+use('s'+b,107,-1,.43)+path('M70 -20V20')+use('pin',70,0,.66);
  const steps=[
   [rect(0,-32,68,64,9,U('tray'),line,3)+rect(72,-32,68,64,9,U('tray'),line,3)+use('s0',34,0,.45)+use('s1',106,0,.45)+path('M33 20 Q70 51 107 20 L91 21 M107 20L104 34','none',green,5),'點一下，再點隔壁','左右或上下都可以，也能直接拖過去。'],
   [mini(0,1)+path('M148 -6 L156 4 L174 -17','none',green,6),'每種組合只能用一次','圓形配三角形，反過來也算同一組。'],
   [mini(2,2)+path('M63 10V-2 Q69 -13 75 -2V14 Q103 10 99 32 L93 46H67L51 24Q49 15 58 19L64 25Z','#ffdead',line,3),'拼錯了，點骨牌就能拆開','點選木框裡的配對卡，看看哪裡能拼。'],
   [group(66,0,controlsIcon()),'拼滿整個棋盤就完成了','可隨時換題，長按重置 0.8 秒可重玩原題。']
  ];
  function controlsIcon(){return circle(0,0,32,U('birch'),line,3)+path('M14 -8 A16 16 0 1 0 15 6 M14 -19V-7H2','none',ink,5)+path('M0 -40A40 40 0 1 1 -38 12','none','#e4a237',6)}
  steps.forEach(([diagram,title,hint],i)=>{
   let y=163+i*112;
   content+=group(60,y,diagram)+`<text x="267" y="${y-3}" font-size="29" stroke="${ink}" stroke-width=".8">${title}</text><text x="267" y="${y+34}" font-size="24" font-weight="600">${hint}</text>`;
  });
  content+=button('close','關閉說明',circle(813,62,31,U('birch'),line,3)+path('M802 51L824 73M824 51L802 73','none',ink,6),hit(782,31,62,62,44));
  return rect(-3000,-3000,8000,8000,0,'#381c0cad','none',0,'data-act="close"')+group(362,126,content,'role="dialog" aria-modal="true" aria-label="玩法說明"')
 }
 function init(){
  svg.innerHTML=defs()+rect(-500,-500,2600,2000,0,palette.cream)+rect(-500,-500,2600,2000,0,'#aa8e67','none',0,'filter="url(#grain)" opacity=".119" pointer-events="none"')+
   `<g id="world"><g id="decor">${desk()}</g><g id="title">${logo()}</g><g id="levels"></g><g id="tools"></g>
   <g id="board"><g id="trayFrame"></g><g id="grid"></g><g id="pieces"></g><g id="hints" pointer-events="none"></g><g id="preview" pointer-events="none"></g></g>
   <g id="panel"></g><g id="talk"></g><g id="animal">${log()+beaver()}</g><g id="party" pointer-events="none"></g></g><g id="modal"></g>`;
  layout()
 }
 let portrait=false,extra=0;
 function layout(){
  const w=svg.clientWidth,h=svg.clientHeight,ratio=w/h;
  portrait=ratio<1.2;
  const scale=Math.max(w/1600,h/900),vw=w/scale,vh=h/scale;
  const [W,H]=portrait?[980,1410]:[1600,900];
  let u=Math.min(vw/W,vh/H);
  extra=portrait?0:Math.max(0,Math.min(340,vh/u-H));
  T.h=637+Math.min(173,extra*.66);
  $('trayFrame').innerHTML=tray();
  const bottom=H+extra;
  $('world').setAttribute('transform',`translate(${800-W*u/2} ${450-bottom*u/2}) scale(${u})`);
  const positions=portrait?{title:[185,0,1],levels:[32,177,1],tools:[533,212,1.06],board:[-69,122,1],panel:[28,1020,1],talk:[522,993,1],animal:[637,1134,1.08]}:{title:[49,7,1],levels:[717,47,1],tools:[1203,80,.91],board:[0,0,1],panel:[1076,235,1],talk:[1066,661,1],animal:[1315,632,1.05]};
  const dy={title:.17,levels:.17,tools:.17,board:.17,panel:.47,talk:.77,animal:1};
  for(let [id,[x,y,z]] of Object.entries(positions))$(id).setAttribute('transform',`translate(${x} ${y+extra*dy[id]}) scale(${z})`);
  $('decor').setAttribute('transform',`translate(0 ${extra})`);
  $('decor').style.display=portrait?'none':'';
  $('modal').setAttribute('transform',`translate(800 450) scale(${Math.min(vw/922,vh/704,1.25)}) translate(-800 -450)`)
 }
 function preview(st){
  const {selected:a,over:b,p}=st;
  if(a===null){$('preview').innerHTML='';return}
  let valid=b!==null&&a!==b,{x,y,w,h}=box(p,a,valid?b:a);
  const bad=valid&&st.ev.usedPairs.has(ENGINE.make(p,a,b).pairId);
  $('preview').innerHTML=rect(x+7,y+7,w-14,h-14,15,'#fff19b33',bad?'#fa9a67':'#ffda56',9)+rect(x+13,y+13,w-26,h-26,12,'none','#ffffd8',3)+use('spark',x+16,y+13,1.18)+use('spark',x+w-15,y+h-13,.86)
 }
 function highlight(p,list){
  $('hints').innerHTML=list.map(([a,b])=>{
   const {x,y,w,h}=box(p,a,b),[x1,y1]=center(p,a),[x2,y2]=center(p,b);
   return `<g class="pulse">${rect(x+12,y+12,w-24,h-24,17,'#fff4a52b','#ffdc54',9)+rect(x+17,y+17,w-34,h-34,12,'none','#fffde5',3)+use('spark',(x1+x2)/2,(y1+y2)/2,1.45)}</g>`
  }).join('')
 }
 function talk(st){$('talk').innerHTML=bubble(st)}
 function top(st){$('levels').innerHTML=tabs(st.level);$('tools').innerHTML=controls(AUDIO.enabled)}
 function draw(st,last=-1){
  $('grid').innerHTML=cells(st);
  $('pieces').innerHTML=st.dominoes.map(d=>domino(st.p,d,d.pairId===last,st.ev.isWin&&last>=0)).join('');
  $('panel').innerHTML=panel(st);
  preview(st);talk(st)
 }
 function modal(open){
  $('modal').innerHTML=open?help():'';
  $('world').setAttribute('aria-hidden',String(open));
  $('world').querySelectorAll('[data-act]').forEach(el=>el.setAttribute('tabindex',open?-1:0))
 }
 function confetti(){
  $('party').innerHTML=Array.from({length:68},(_,i)=>{
   const x=Math.random()*(portrait?980:1600),c=shapes[i%4][1];
   return group(x,-45,`<g class="petal" style="--fall:${portrait?1550:1100+extra}px;--wind:${Math.random()*300-150}px;animation:fall ${1.9+Math.random()*1.7}s ${Math.random()*.7}s ease-in forwards">${i%4?rect(-6,-10,12,20,5,c):star(0,0,13,U('gold'),line,1.5)}</g>`)
  }).join('')
 }
 return {init,layout,draw,preview,top,modal,talk,highlight,confetti,svg,$,box,center}

})();

// 6. INPUT
const INPUT=(()=>{
 const {svg,$,box}=RENDERER;
 let active=null,raf=0;
 function point(e){
  let p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  const inverse=svg.getScreenCTM().inverse();
  const q=p.matrixTransform(inverse);
  return q.matrixTransform(inverse.multiply($('board').getScreenCTM()).inverse())
 }
 function index(q,expand=0){
  const p=GAME.state.p,{x,y,w,h}=box(p,0);
  let u=q.x-x,v=q.y-y;
  if(u< -expand||v< -expand||u>=p.cols*w+expand||v>=p.rows*h+expand)return -1;
  return Math.max(0,Math.min(p.cols-1,Math.floor(u/w)))+p.cols*Math.max(0,Math.min(p.rows-1,Math.floor(v/h)))
 }
 function action(e){
  let id=e.target.closest('[data-act]')?.dataset.act;
  if(GAME.state.help)return id==='close'?id:null;
  if(e.target.closest('#board')){
   const cell=index(point(e),CONFIG.pad),s=GAME.state;
   if(cell>=0){
    const d=s.dominoes.find(d=>ENGINE.cells(s.p,d).includes(cell));
    return d?'piece'+d.pairId:'tile'+cell
   }
  }
  return id
 }
 function hold(){
  if(!active||active.id!=='reset'||active.done)return;
  const progress=Math.min(1,(performance.now()-active.start)/CONFIG.hold);
  $('ring').setAttribute('stroke-dashoffset',100*(1-progress));
  if(progress<1)raf=requestAnimationFrame(hold);
  else{active.done=true;GAME.reset();AUDIO.play('shuffle')}
 }
 function clear(){
  cancelAnimationFrame(raf);
  if(active)$('btn-'+active.id)?.querySelector('.face')?.classList.remove('press');
  $('ring')?.setAttribute('stroke-dashoffset',100);active=null
 }
 function cancel(){
  if(!active)return;
  if(active.id.startsWith('tile'))GAME.select(active.old);
  clear()
 }
 function down(e){
  if(active||e.button!==0||!e.isPrimary)return;
  const id=action(e);if(!id)return;
  e.preventDefault();AUDIO.unlock();
  svg.setPointerCapture(e.pointerId);
  active={pointer:e.pointerId,id,start:performance.now(),at:point(e),old:GAME.state.selected};
  if(id.startsWith('tile')){
   active.cell=+id.slice(4);
   GAME.select(active.cell)
  }else if(id==='reset')hold();
  else if(!/^(piece|card|close|beaver)/.test(id))$('btn-'+id)?.querySelector('.face')?.classList.add('press')
 }
 function move(e){
  if(!active||e.pointerId!==active.pointer)return;
  const q=point(e),dist=Math.hypot(q.x-active.at.x,q.y-active.at.y);
  if(active.cell!==undefined){
   if(dist>14)active.drag=true;
   GAME.over(index(q,9))
  }else if(dist>62)cancel()
 }
 function up(e){
  if(!active||e.pointerId!==active.pointer)return;
  const {id,cell,old,drag,at,start,done}=active,q=point(e),dist=Math.hypot(at.x-q.x,at.y-q.y);
  clear();
  if(cell!==undefined){
   let end=index(q,10);
   if(end!==cell&&end>=0)GAME.pair(cell,end);
   else if(end<0||drag&&dist>35)GAME.select(old);
   else GAME.tap(old,cell)
  }else if(dist<=62&&id==='reset'){
   if(!done){if(performance.now()-start>=CONFIG.hold){GAME.reset();AUDIO.play('shuffle')}else GAME.shortReset()}
  }else if(dist<=62)GAME.act(id)
 }
 function init(){
  svg.addEventListener('pointerdown',down);
  svg.addEventListener('pointermove',move);
  svg.addEventListener('pointerup',up);
  for(const t of ['pointercancel','lostpointercapture'])svg.addEventListener(t,e=>{if(active?.pointer===e.pointerId)cancel()});
  svg.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',()=>{cancel();GAME.resize()});
  window.addEventListener('keydown',e=>{
   if(e.key==='Escape'){cancel();if(GAME.state.help)GAME.act('close');else GAME.select(null);return}
   if(![' ','Enter'].includes(e.key)||e.repeat||active)return;
   const id=e.target.closest('[data-act]')?.dataset.act;if(!id)return;
   e.preventDefault();AUDIO.unlock();
   if(id==='reset'){active={id,start:performance.now(),key:e.key};hold()}
   else if(id.startsWith('tile'))GAME.tap(GAME.state.selected,+id.slice(4));
   else GAME.act(id);
   if(id==='help')$('btn-close')?.focus();
   else if(id==='close')$('btn-help')?.focus();
   else $('btn-'+id)?.focus()
  });
  window.addEventListener('keyup',e=>{if(active?.key===e.key){if(!active.done)GAME.shortReset();clear()}})
 }
 return {init}
})();
// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
 const {$}=RENDERER;
 function animate(id,cl='wig'){
  const el=$(id);if(!el)return;
  el.classList.remove(cl);el.getBoundingClientRect();el.classList.add(cl)
 }
 function beaver(win=false){
  animate('pet',win?'jump':'bob');animate('mini','flip');AUDIO.play(win?'win':'beaver')
 }
 function prop(id){animate('btn-'+id,'bob');AUDIO.play('acorn')}
 function hint(st,id){
  AUDIO.play('hint');
  if(st.ev.usedPairs.has(id)){animate('btn-piece'+id);return}
  const free=ENGINE.edges(st.p).filter(([a,b])=>!st.ev.covered.has(a)&&!st.ev.covered.has(b)&&ENGINE.make(st.p,a,b).pairId===id);
  if(!free.length){animate('btn-card'+id);GAME.say(['這組沒有空位了，','試著拆開一張吧！']);return}
  RENDERER.highlight(st.p,free);st.hint=free;st.timeout=setTimeout(GAME.clearHint,CONFIG.hint)
 }
 function win(){beaver(true);RENDERER.confetti()}
 return {animate,beaver,prop,hint,win}
})();
// 8. GAME
const GAME=(()=>{
 const R=RENDERER,E=EASTER_EGGS;
 const KEYS=['easy','normal','hard'],store=window.KPBStorage?.('shape-domino-cards');
 const savedDiff=store?.get('diff'),savedLevel=KEYS.indexOf(savedDiff);
 const state={level:savedLevel>=0?savedLevel:0,p:PRESETS[3],dominoes:[],selected:null,over:null,help:false,hint:[],message:null};
 const s=state,recent=[[],[s.p.grid.join('')],[]];
 let msgTimer,partyTimer;
 function clearHint(){clearTimeout(s.timeout);s.hint=[];R.$('hints').innerHTML=''}
 function say(lines,duration=2600){
  clearTimeout(msgTimer);s.message=lines;R.talk(s);
  msgTimer=setTimeout(()=>{s.message=null;R.talk(s)},duration)
 }
 function refresh(last=-1){
  clearTimeout(msgTimer);clearTimeout(partyTimer);s.message=null;
  s.selected=s.over=null;clearHint();R.$('party').innerHTML='';
  s.ev=ENGINE.evaluateBoard(s.p,s.dominoes);
  R.draw(s,last);
  if(s.ev.isWin){
   E.win();partyTimer=setTimeout(()=>R.$('party').innerHTML='',4400)
  }else if(s.dominoes.length){
   const viable=ENGINE.edges(s.p).some(([a,b])=>!s.ev.covered.has(a)&&!s.ev.covered.has(b)&&!s.ev.usedPairs.has(ENGINE.make(s.p,a,b).pairId));
   if(!viable)say(['剩下的拼不起來？','點骨牌拆開試試！'],8000);
   else if(s.dominoes.length===1)say(['每種配對用一次，','點骨牌就能拆開。'],3800)
  }
 }
 function reset(){s.dominoes=[];refresh()}
 function change(level){
  s.level=level;
  const keys=recent[level];
  s.p=ENGINE.generate(CONFIG.levels[level],keys);
  keys.push(s.p.grid.join(''));if(keys.length>(level===0?3:12))keys.shift();
  R.top(s);reset();AUDIO.play('shuffle');E.animate('grid','pop')
 }
 function setDiff(key){
  const i=KEYS.indexOf(key);if(i<0||i===s.level)return;
  store?.set('diff',key);change(i);if(window.KPBDiffPicker)KPBDiffPicker.refresh()
 }
 function select(i){clearHint();s.selected=i;s.over=null;R.preview(s)}
 function over(i){
  const j=i>=0&&!s.ev.covered.has(i)&&ENGINE.adjacent(s.selected,i,s.p.cols)?i:null;
  if(s.over!==j){s.over=j;R.preview(s)}
 }
 function pair(a,b){
  if(!ENGINE.adjacent(a,b,s.p.cols)||s.ev.covered.has(b)||s.ev.covered.has(a)){
   select(null);E.animate('btn-tile'+a);say(['只能往上下左右，','找旁邊的圖形。']);return
  }
  const d=ENGINE.make(s.p,a,b);
  if(s.ev.usedPairs.has(d.pairId)){
   select(null);AUDIO.play('bad');
   E.animate('btn-tile'+a);E.animate('btn-tile'+b);E.animate('btn-card'+d.pairId);
   say(['這一組已經有囉！','換個圖形試試。']);return
  }
  s.dominoes.push(d);AUDIO.play('snap');refresh(d.pairId)
 }
 function tap(old,i){
  if(old===null||old===i){select(old===i?null:i);AUDIO.play('tap')}
  else if(ENGINE.adjacent(old,i,s.p.cols))pair(old,i);
  else{select(i);say(['找旁邊的圖形，','上下左右都可以。']);AUDIO.play('tap')}
 }
 function shortReset(){E.animate('btn-reset');AUDIO.play('tap');say(['按住 0.8 秒，','就能重新拼一次。'])}
 function act(id){
  if(s.help&&id!=='close')return;
  if(id.startsWith('piece')){
   const d=s.dominoes.find(d=>d.pairId===+id.slice(5));
   if(!d)return;
   s.dominoes.splice(s.dominoes.indexOf(d),1);refresh();AUDIO.play('lift');
   ENGINE.cells(s.p,d).forEach(i=>E.animate('btn-tile'+i,'pop'))
  }else if(id.startsWith('card')){
   select(null);E.hint(s,+id.slice(4))
  }else if(id==='diff'){
   AUDIO.play('tap');if(window.KPBDiffPicker)KPBDiffPicker.open()
  }else if(id==='sound'){AUDIO.toggle();R.top(s)}
  else if(id==='help'||id==='close'){s.help=id==='help';R.modal(s.help);AUDIO.play('tap')}
  else if(id==='shuffle'||id==='next')change(s.level);
  else if(id==='beaver')E.beaver();
  else E.prop(id)
 }
 function resize(){
  R.layout();clearHint();R.draw(s)
 }
 function start(){
  if(s.level!==1){s.p=ENGINE.generate(CONFIG.levels[s.level],recent[s.level]);recent[s.level]=[s.p.grid.join('')]}
  R.init();R.top(s);reset();INPUT.init();
  if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[s.level],setDiff})
 }
 return {state,start,resize,reset,act,select,over,tap,pair,say,clearHint,shortReset,setDiff}
})();
// 9. SELF_CHECK
const SELF_CHECK=(()=>{
 const seen=new Set();let ok=true;
 function check(value,label){console.assert(value,label);if(!value)ok=false}
 for(const p of PRESETS){
  const n=p.numShapes,N=p.rows*p.cols,key=p.grid.join('');
  check(N<=20&&p.grid.length===N,'Grid size');
  check(N===n*(n+1),'Pair capacity');
  check(p.grid.every(i=>Number.isInteger(i)&&i>=0&&i<n),'Shape range');
  check(!seen.has(key),'Duplicate board');seen.add(key);
  check(ENGINE.evaluateBoard(p,p.solution).isWin,'Invalid solution '+key);
  check(ENGINE.countSolutions(p,2)===1,'Not unique '+key)
 }
 if(ok)console.info('SELF_CHECK PASS | 6 unique boards, complete tilings and pair sets');
 return ok
})();
if(SELF_CHECK)GAME.start();
