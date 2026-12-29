'use strict';
// 1. CONFIG
const CONFIG={
  HIT_PAD:14,hold:800,ink:'#4A3525',paper:'#FAF5EA',rim:'#C8A27A',kraft:'#E2C799',
  colors:['#D46A5B','#7FA682','#6E94B3','#E3B254'],
  names:['','刺蝟','兔子','小熊','獅子','長頸鹿'],heights:[0,68,90,102,113,130],
  modes:[{name:'簡單',size:3,min:2,max:3,hide:0},{name:'普通',size:4,min:2,max:4,hide:1},{name:'困難',size:5,min:4,max:7,hide:3}],
  sides:['top','bottom','left','right'],
  sounds:{select:[1,523,523,.08,.15],put:[0,330,440,.11,.18],remove:[0,380,260,.09,.12],oops:[1,210,165,.16,.14],hint:[0,659,784,.2,.12],reset:[0,440,220,.26,.14],owl:[1,587,880,.12,.12],win:[1,523,1046,.55,.18]}
};
// 2. PRESETS — 30 seed puzzles are generated and verified at boot. Play continues without a fixed sequence.
const PRESETS=Array.from({length:30},(_,i)=>({seed:5271+i*2153,mode:i<6?0:i<18?1:2}));
// 3. ENGINE
const ENGINE=(()=>{
const lists={};
function perms(n){
 if(lists[n])return lists[n];
 const out=[];
 function go(row,mask){if(row.length===n){out.push(row);return}for(let v=1;v<=n;v++)if(!(mask&1<<v))go([...row,v],mask|1<<v)}
 go([],0);return lists[n]=out;
}
function calcVisible(line){let h=0,q=0;for(const v of line)if(v>h){h=v;q++}return q}
function line(grid,side,i){
 const a=side==='top'||side==='bottom'?grid.map(r=>r[i]):grid[i].slice();
 return side==='bottom'||side==='right'?a.reverse():a
}
function isValidPlacement(g,n,r,c,v){
 if(!Number.isInteger(v)||v<1||v>n)return false;
 for(let i=0;i<n;i++)if(i!==c&&g[r][i]===v||i!==r&&g[i][c]===v)return false;
 return true;
}
function checkBoardComplete(g,p){
 const n=p.size;
 return g.length===n&&g.every((row,r)=>row.length===n&&row.every((v,c)=>isValidPlacement(g,n,r,c,v)))&&p.givens.every(([r,c,v])=>g[r][c]===v)&&CONFIG.sides.every(s=>p.clues[s].every((v,i)=>!v||v===calcVisible(line(g,s,i))));
}
function candidates(p){
 const {size:n,clues:k,givens}=p;
 const domains=[];
 for(let i=0;i<2*n;i++){
  const row=i<n,a=i%n,x=(row?k.left:k.top)[a],y=(row?k.right:k.bottom)[a];
  domains.push(perms(n).filter(l=>(!x||calcVisible(l)===x)&&(!y||calcVisible([...l].reverse())===y)&&givens.every(([r,c,v])=>(row?r:c)!==a||l[row?c:r]===v)));
 }
 // Intersect the possible heights of each crossing until deduction stalls.
 let changed=true;
 while(changed){
  changed=false;
  for(let i=0;i<2*n;i++){
   const allowed=Array(n).fill(0);
   for(const l of domains[i])for(let j=0;j<n;j++)allowed[j]|=1<<l[j];
   for(let j=0;j<n;j++){
    const d=(i<n?n:0)+j,before=domains[d];
    domains[d]=before.filter(l=>allowed[j]&1<<l[i%n]);
    if(before.length!==domains[d].length)changed=true
   }
  }
 }
 return domains;
}
function solveCount(p,limit=2){
 const ds=candidates(p),n=p.size,mask=Array(n).fill(0),tall=mask.slice(),seen=mask.slice();let total=0;
 function walk(r){
  if(r===n){total++;return}
  next:for(const a of ds[r]){
   for(let c=0;c<n;c++){
    if(mask[c]&1<<a[c])continue next;
    const top=p.clues.top[c],vis=seen[c]+(a[c]>tall[c]?1:0);
    if(top&&(vis>top||vis+Math.min(n-r-1,n-Math.max(tall[c],a[c]))<top))continue next;
   }
   const prev=tall.slice();
   for(let c=0;c<n;c++){mask[c]|=1<<a[c];if(a[c]>tall[c]){seen[c]++;tall[c]=a[c]}}
   if(r<n-1||a.every((v,c)=>ds[n+c].some(col=>col.every((t,i)=>i===r?t===v:t===path[i][c])))){
    path[r]=a;walk(r+1);
   }
   for(let c=0;c<n;c++){mask[c]^=1<<a[c];if(tall[c]!==prev[c])seen[c]--;tall[c]=prev[c]}
   if(total>=limit)return
  }
 }
 const path=[];walk(0);return total;
}
function generate(mode,seed,exclude=''){
 const {size:n,min,max,hide}=CONFIG.modes[mode];
 let x=seed>>>0;
 function rng(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
 function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
 const ids=Array.from({length:n},(_,i)=>i);
 for(let attempt=0;attempt<400;attempt++){
  const solution=[];
  for(let r=0;r<n;r++){
   const choices=perms(n).filter(l=>solution.every(row=>l.every((v,c)=>v!==row[c])));
   solution.push(choices[Math.floor(choices.length*rng())].slice());
  }
  if(JSON.stringify(solution)===exclude)continue;
  const clues={};for(const s of CONFIG.sides)clues[s]=ids.map(i=>calcVisible(line(solution,s,i)));
  if(mode===0&&!CONFIG.sides.some(s=>clues[s].includes(n)))continue;
  const spots=shuffle(ids.flatMap(r=>ids.map(c=>[r,c,solution[r][c]])));
  const count=min+Math.floor(rng()*(max-min+1)),givens=[];
  for(const [r,c,v] of spots){
   if(givens.filter(g=>g[0]===r||g[1]===c).length>=(mode===0?1:3))continue;
   givens.push([r,c,v]);if(givens.length===count)break
  }
  if(givens.length!==count)continue;
  const p={size:n,clues,givens,solution};
  const deduced=()=>candidates(p).every(d=>d.length===1);
  if(!deduced())continue;
  let hidden=0;
  if(hide)for(const [s,i] of shuffle(CONFIG.sides.flatMap(s=>ids.map(i=>[s,i])))){
   const v=clues[s][i];clues[s][i]=0;
   if(deduced())hidden++;else clues[s][i]=v;
   if(hidden===hide)break
  }
  if(solveCount(p)===1)return p;
 }
 throw Error('無法建立題目')
}
return{calcVisible,line,isValidPlacement,checkBoardComplete,solveCount,generate};
})();
// 4. AUDIO
const AUDIO=(()=>{
 let ctx,on=true;
 function unlock(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}}
 function fx(id){
  if(!ctx||!on)return;
  const [type,a,b,time,gain]=CONFIG.sounds[id];
  function play(f,end,d,delay){
   const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
   o.type=type?'triangle':'sine';o.frequency.setValueAtTime(f,t);
   if(id==='reset')o.frequency.linearRampToValueAtTime(330,t+d/2);
   o.frequency.linearRampToValueAtTime(end,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.01)
  }
  if(id==='win')[523,659,784,1046].forEach((f,i)=>play(f,f,.19,i*.12));else play(a,b,time,0)
 }
 return {unlock,fx,get on(){return on},set on(v){on=v}};
})();
// 5. RENDERER
const svg=document.getElementById('stage'),$=id=>document.getElementById(id);
const RENDERER=(()=>{
let portrait=false;
const boardTransform='translate(450 678) scale(1.27) translate(-800 -391)';
function fit(){
 portrait=window.innerWidth/window.innerHeight<1.04;
 const height=Math.min(window.innerHeight,window.innerWidth*1.7);
 svg.style.width=portrait?height*16/9+'px':'';
 svg.style.height=portrait?height+'px':'';
 $('scene').setAttribute('transform',portrait?'translate(535.29411765 0) scale(.5882352941)':'');
 $('board').setAttribute('transform',portrait?boardTransform:'');
 $('tray').setAttribute('transform',portrait?'translate(-350 378)':'');
 $('modal').setAttribute('transform',portrait?'translate(-350 315)':'');
 scenery()
}

const ink=CONFIG.ink,brown='#80502e',white='#fffdf8',honey='#ffcc60',wood='url(#wood)',cream='url(#cream)',green='url(#green)',gold='url(#gold)';
const G=(x,y,content,more='')=>`<g transform="translate(${x} ${y}) ${more}">${content}</g>`;
const scale=(s,what)=>`<g transform="scale(${s})">${what}</g>`;
const txt=(x,y,t,size=25,fill='#573820',style='')=>`<text x="${x}" y="${y}" font-size="${size}" style="fill:${fill};color:${fill}" ${style}>${t}</text>`;
const num=(x,y,t,size=25,fill=ink)=>txt(x,y,t,size,fill,'class="num"');
const shape=(tag,arg,f,s,w)=>`<${tag} ${arg} fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const P=(d,f='none',s=ink,w=3)=>shape('path','d="'+d+'"',f,s,w);
const E=(x,y,a,b,f,s='none',w=3)=>shape('ellipse',`cx="${x}" cy="${y}" rx="${a}" ry="${b}"`,f,s,w);
const C=(x,y,r,f,s='none',w=3)=>E(x,y,r,r,f,s,w);
const R=(x,y,w,h,r,f,s='none',sw=3)=>shape('rect',`x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`,f,s,sw);
const use=(id,x=0,y=0,s=1)=>G(x,y,`<use href="#${id}"/>`,`scale(${s})`);
function act(id,label,x,y,w,h,art,cl='',pad=14){
 return G(x,y,`<g data-act="${id}" role="button" aria-label="${label}" tabindex="0" class="act ${cl}"><rect class="hit" x="${-w/2-pad}" y="${-h/2-pad}" width="${w+2*pad}" height="${h+2*pad}" rx="15" fill="transparent"/><g class="face" pointer-events="none">${art}</g></g>`)
}
function plank(x,y,w,h,r,face=wood,sw=3.3){
 return R(x,y+8,w,h,r,'#6b3c2022')+R(x,y+5,w,h,r,'#ba8052',brown,sw)+R(x,y,w,h,r,face,brown,sw)+R(x+3,y+3,w-6,h-7,Math.max(2,r-3),'none','#ffffff65',2.5)+(face===wood?R(x+1,y+1,w-2,h-2,r,'url(#grain)'):'')
}
function star(x,y,s=1,lit=true){
 const d='M-4 -21Q0 -28 4 -21L10 -10L22 -8Q29 -7 24 -1L15 8L17 21Q18 27 11 24L0 18L-12 24Q-18 26 -17 20L-15 8L-24 -1Q-29 -7 -22 -8L-10 -10Z';
 return G(x,y,G(0,3,P(d,'#ac6a38',brown,5))+P(d,lit?gold:'#cba47d',brown,3.5)+P('M-17 -3L-7 -5L-1 -16','none',lit?'#fff8b2':'#e6c8a0',3.5),`scale(${s})`)
}
function spark(x,y,s=1){return G(x,y,P('M0 -16Q2 -2 12 0Q2 2 0 16Q-2 2 -12 0Q-2 -2 0 -16','#ffda62','#fff9d4',2),`scale(${s})`)}
const eye=(x,y,r=3.2)=>C(x,y,r,ink)+C(x-r*.3,y-r*.42,r*.3,white);
const cheek=(x,y,s=1)=>E(x,y,5*s,3.1*s,'#f59379');
function face(x,y,s=1){
 return G(x,y,eye(-12,0)+eye(12,0)+cheek(-19,6)+cheek(19,6)+P('M-3 4Q0 2 3 4L0 6Z',ink,ink,1.5)+P('M0 6V8Q-3 13 -6 9M0 8Q3 13 6 9','none',ink,1.9),`scale(${s})`)
}
function defineArt(){
 let defs='';
 const id=(name,a)=>defs+='<g id="'+name+'">'+a+'</g>';
 const tan='#c88952',milk='#ffedc1',caramel='#cf8843',fur='#ffbe51',pink='#f8a298';
 // Each silhouette is drawn in local coordinates. Its feet meet the same baseline.
 const animal=(v,outline,fill,details)=>{
  id('a'+v,G(0,2,P(outline,'#81532f','#80502e',9))+P(outline,fill,'#fff1cf',8)+P(outline,fill,ink,2.85)+details)
 };
 animal(1,'M-44 -15Q-42 -19 -32 -21L-25 -33L-26 -41L-18 -40L-16 -48L-9 -46L-4 -54L2 -50L11 -55L15 -50L24 -51L25 -45L34 -44L34 -37L41 -34L39 -28L44 -22L40 -17L42 -10L32 -9Q32 -1 24 -3L20 -7L-14 -6Q-20 1 -25 -5L-25 -7Q-42 -7 -44 -15Z','#9a5e3d',
 P('M-43 -15L-32 -21Q-24 -46 -9 -32Q1 -17 27 -11Q15 -5 -14 -6Q-20 1 -25 -5L-25 -7Q-42 -7 -43 -15',milk,ink,2.4)+P('M19 -7L26 -10L31 -9Q31 -1 24 -3Z',milk,ink,2)+C(-42,-16,4.4,ink)+eye(-24,-22,3.2)+cheek(-18,-16,.9)+P('M-37 -11Q-33 -9 -30 -13','none',ink,1.8)+P('M-8 -29C-14 -37 0 -40 -2 -31Q-3 -27 -8 -29',tan,ink,2)+P('M-12 -42l4 -2M0 -43l4 -3M9 -37l6 -4M21 -38l3 -2M21 -28l6 -2M30 -21l4 -1M6 -29l4 -3M14 -21l4 -2M30 -34l1 -1','none','#edb279',2.7));
 animal(2,'M-17 -3Q-30 -2 -23 -13Q-27 -25 -18 -33Q-35 -42 -20 -59Q-33 -81 -22 -84Q-13 -87 -6 -63H6Q13 -87 22 -84Q33 -81 20 -59Q35 -42 18 -33Q26 -26 23 -18Q36 -11 24 -6Q22 0 12 -4L8 -6H-8Z','#fffdf4',
 P('M-15 -60Q-26 -78 -21 -79Q-16 -80 -11 -62M15 -60Q26 -78 21 -79Q16 -80 11 -62',pink,pink,2)+P('M-18 -33Q0 -26 18 -33M-15 -24Q-8 -11 -6 -21M15 -24Q8 -11 6 -21M-23 -13Q-16 -14 -13 -9M23 -13Q16 -14 13 -9','none',ink,2.2)+face(0,-48,.86));
 animal(3,'M-24 -3Q-31 -3 -26 -12L-27 -25Q-37 -20 -37 -30Q-35 -44 -23 -50Q-35 -59 -31 -75C-46 -89 -26 -106 -16 -92Q0 -97 16 -92C26 -106 46 -89 31 -75Q35 -59 23 -50Q35 -44 37 -30Q37 -20 27 -25L26 -12Q31 -3 24 -3H12Q7 -3 9 -12H-9Q-7 -3 -12 -3Z',tan,
 C(-25,-85,6,'#895032')+C(25,-85,6,'#895032')+E(0,-30,17,16,'#fbd59b')+P('M-23 -50Q0 -41 23 -50M-27 -25L-24 -33M27 -25L24 -33','none',ink,2.3)+E(0,-62,13,10,milk)+face(0,-71,1.17)+E(0,-65,4.5,3,ink));
 animal(4,'M-25 -4Q-32 -5 -27 -13L-27 -34Q-44 -35 -41 -51Q-52 -60 -43 -71Q-48 -88 -33 -91Q-30 -106 -16 -102Q-5 -115 7 -104Q23 -108 26 -94Q41 -90 36 -75Q47 -61 35 -52Q28 -44 34 -29Q41 -32 40 -44Q33 -55 44 -62Q55 -53 46 -43Q46 -26 35 -22L35 -13Q42 -3 32 -3H25L20 -13H10Q12 -3 5 -3H-3Q-9 -3 -6 -13L-12 -14L-13 -5Z',fur,
 P('M-27 -34Q-44 -35 -41 -51Q-52 -60 -43 -71Q-48 -88 -33 -91Q-30 -106 -16 -102Q-5 -115 7 -104Q23 -108 26 -94Q41 -90 36 -75Q47 -61 35 -52Q34 -39 20 -40Q17 -27 3 -32Q-10 -21 -17 -34Q-22 -31 -27 -34Z','#c86438',ink,2.5)+P('M40 -44Q33 -55 44 -62Q55 -53 46 -43Z','#c86438',ink,2.2)+C(-26,-83,8,fur,ink,2.2)+C(15,-83,8,fur,ink,2.2)+E(-5,-68,28,25,fur,ink,2.3)+E(-5,-60,14,10,milk)+face(-5,-71,1.13)+P('M-12 -14V-22M-6 -13V-23M10 -13V-22M20 -13V-16','none',ink,2.2)+E(-5,-65,4.5,3,ink));
 animal(5,'M-19 -3L-17 -37Q-24 -44 -21 -60L-22 -90C-49 -86 -48 -102 -33 -108L-28 -114L-31 -118Q-38 -125 -29 -126Q-25 -126 -25 -120L-23 -116L-16 -117L-14 -121Q-16 -129 -9 -127Q-2 -124 -9 -119L-10 -115Q9 -125 4 -112L-5 -106L6 -65Q34 -64 35 -47Q43 -44 42 -31Q49 -21 42 -20Q34 -20 37 -32L34 -38L32 -12Q35 -1 29 -3H24L21 -28H14L12 -4H4L2 -29H-6L-10 -3Z','#ffd35d',
 P('M-7 -104Q-1 -103 -3 -98Q2 -95 0 -89Q6 -87 4 -81Q10 -78 7 -72L10 -65H3Z','#a95431',ink,1.8)+P('M-42 -97Q-39 -108 -25 -102Q-18 -93 -28 -91Q-39 -90 -42 -97',milk,'none')+C(-37,-100,1.6,ink)+eye(-21,-108,3)+cheek(-15,-100,.72)+P('M-38 -94Q-34 -94 -32 -97','none',ink,1.7)+P('M-19 -9H-10L-10 -3H-19ZM4 -10H12V-4H4ZM24 -10H32L32 -3H24Z','#945232',ink,1.8)+[[-13,-84,4],[-7,-72,5],[-14,-59,4],[-2,-53,5],[10,-58,4],[22,-50,6],[10,-42,5],[-12,-43,5],[26,-35,3]].map(([x,y,r])=>C(x,y,r,'#ad5928')).join(''));
 id('leaf',P('M0 0Q-27 -9 -19 -37Q11 -29 0 0Z','#8bad61',brown,2.5)+P('M0 0L-13 -25','none','#537447',2.5));
 id('bloom',Array.from({length:6},(_,i)=>G(0,0,E(0,-10,6,9,'#fffbea','#b99055',1.6),'rotate('+i*60+')')).join('')+C(0,0,6,honey,brown,1.5));
 id('paw',E(0,5,11,8,ink)+E(-12,-4,3.9,5,ink)+E(12,-4,3.9,5,ink)+E(-5,-11,4,5.4,ink)+E(5,-11,4,5.4,ink));
 id('tick',P('M-11 0L-3 8L12 -9','none',white,6));
 id('lens',C(0,0,28,'#a97149',brown,4)+C(0,0,22,'#afd5d8',ink,3)+P('M-14 3Q-16 -10 -3 -14','none',white,5)+C(6,-14,2.7,white));
 $('stage').querySelector('defs').insertAdjacentHTML('beforeend',defs)
}
function piece(v,x,y,s){
 return G(x,y,E(0,5,39,8,'#5e351e30')+R(-34,-5,68,12,6,'#ae7045',ink,2.6)+E(0,-4,34,7.7,'#ffdf9e',ink,2.4)+P('M-24 1H-19M17 1H23','none','#ffedc2',2.5)+use('a'+v,0,-3),`scale(${s})`)
}
function owl(){
 const body='M-84 -159Q-105 -213 -57 -184Q-3 -207 47 -184Q98 -219 78 -154Q103 -114 81 -80Q86 -9 2 -7Q-78 -9 -79 -72Q-108 -114 -84 -159Z';
 let art=E(0,5,107,14,'#82582f39')+P(body,'#ffe8b5','#fff7df',14)+P(body,'#bd7743',ink,4.4);
 art+=P('M-79 -185L-72 -163L-57 -175ZM71 -185L67 -163L49 -175Z','#f6b56d',brown,2)+E(1,-65,64,57,'#ffe2a7',brown,3);
 for(let k=-1;k<2;k++)art+=G(k*24,-34-Math.abs(k)*4,P('M-7 -6Q0 6 7 -6','none','#cd9456',4));
 for(let k of [-1,1]){
  art+=G(28*k,-8,P('M-17 0Q-20 -13 0 -11Q22 -11 17 0Q14 7 7 3Q1 10 -6 3Q-12 8 -17 0','#ffb447',ink,3.6));
 }
 art+=P('M0 -151C-47 -211 -111 -115 -55 -86Q-31 -72 0 -82Q37 -70 61 -89C110 -123 41 -205 0 -151Z','#fff0cb',ink,3.5)+cheek(-57,-105,2.2)+cheek(57,-105,2.2);
 art+='<g class="wink">'+eye(-34,-124,11)+eye(34,-124,11)+C(-30,-120,2,white)+C(38,-120,2,white)+'</g>'+P('M-11 -109Q0 -123 12 -109L1 -96Z','#ffb238',ink,3);
 art+=P('M-21 -181L-13 -172L-7 -182M8 -182L15 -172L21 -181','none','#f5ba7b',4);
 art+=P('M-66 -84Q-78 -67 -68 -57Q-11 -38 63 -82L56 -94Q-17 -57 -66 -84Z','#669a7b',ink,3.4)+P('M38 -75L24 -34L42 -40L53 -81Z','#7eb38e',ink,3.4);
 art+=P('M-72 -75Q-32 -31 68 -26L73 -41Q-25 -46 -58 -85Z','#ffcf58',ink,3);
 for(let i=0;i<16;i++){let t=i/16;art+=G(-53+121*t,-65+48*t-24*t*t,P('M0 0v'+(i%3?5:10),'none',brown,2.2),'rotate('+(28-25*t)+')')}
 art+=P('M-76 -77Q-105 -16 -62 -41Q-39 -53 -51 -64Z','#a65f34',ink,4)+P('M-78 -52L-74 -58M-67 -49L-63 -54','none','#f0b26a',3);
 art+='<g id="glass">'+G(80,-61,R(-6,-48,14,64,6,'#a8633b',ink,3.5)+use('lens',0,-69,1.22),'rotate(29)')+P('M69 -82Q101 -97 96 -73Q79 -37 58 -57Q51 -69 69 -82Z','#c58349',ink,3.5)+P('M79 -78L90 -80M81 -68L88 -71','none','#f4b476',3)+'</g>';
 return art
}
function scenery(){
 let a=R(-400,-400,2400,1700,0,'url(#sky)');
 const hill=(d,f,s)=>P(d,f,s,3);
 a+=hill('M-20 648Q148 514 382 692T937 725Q1128 665 1290 691Q1464 592 1620 586V950H-20Z','#f1e8bd','#e9dfb0');
 function tree(x,y,s,f){
  return G(x,y,P('M-4 0L-5 -69H5L6 0', '#c99a67','#ad8156',3)+P('M-7 -50Q-67 -23 -46 -79Q-68 -90 -28 -129Q-35 -150 0 -192Q39 -151 28 -129Q66 -89 47 -79Q65 -25 7 -50Z',f,'#b6b782',3)+P('M0 -43V-137M0 -99L-15 -112M0 -80L22 -100M0 -61L-20 -78','none','#a0ac78',4),`scale(${s})`)
 }
 a+=tree(25,717,1.15,'#d6d9a0')+tree(401,768,.68,'#d4d9a4')+tree(466,754,.45,'#c6d5a2')+tree(1574,694,1.21,'#c8d8a7')+tree(1490,724,.75,'#d7d99f')+tree(1181,780,.7,'#d5ddad');
 a+=hill('M-30 719Q152 665 368 744T827 809Q1177 786 1377 697Q1513 640 1630 658V922H-30Z','#dae3ae','#c6cf90');
 function bush(x,y,s,f,stroke){
  return G(x,y,P('M-113 34Q-132 -20 -87 -20Q-93 -57 -53 -56Q-28 -119 16 -70Q60 -90 65 -42Q116 -60 101 -10Q139 -4 111 34Z',f,stroke,3.4)+P('M-65 -27l-6 -8M-64 -27l4 -10M6 -39l-3 -9M6 -39l8 -10M62 -14l7 -10','none','#fff9bf',4),`scale(${s})`)
 }
 a+=bush(1518,791,1.4,'#94b478','#78965c')+bush(1303,810,.86,'#b8cc83','#849d57')+bush(22,808,1.33,'#a3bd78','#859858')+bush(346,835,.85,'#b6ca81','#8c9f57');
 a+=hill('M-20 839Q186 779 427 825Q987 924 1351 813Q1526 767 1630 813V927H-20Z','#c3d785','#95ac62');
 a+=P('M-45 909Q-24 798 220 824T862 852Q1596 802 1655 930Z','#f1ce8c','#d5af74',3);
 function shroom(x,y,s,rot){
  return G(x,y,E(2,0,48,8,'#8a674139')+P('M-12 -39Q-32 4 -2 0Q26 2 12 -40Z','#ffe8b8',brown,3.5)+P('M-43 -42C-36 -61 -20 -84 0 -82C21 -83 41 -53 43 -40Q50 -25 21 -28Q0 -34 -25 -28Q-55 -25 -43 -42Z','#e57b53',brown,3.6)+E(-14,-62,8,7,milkColor)+C(11,-49,10,milkColor)+C(-29,-44,4,milkColor)+C(13,-70,4,milkColor),`rotate(${rot}) scale(${s})`)
 }
 const milkColor='#ffeacd';
 a+=shroom(1472,841,1.24,7)+shroom(1391,858,.8,-13);
 for(let [x,y,s] of [[66,858,1.4],[424,865,1.35],[1539,864,1.8],[1338,869,1.3],[1299,828,.86],[355,837,.8],[1585,796,1.2]]){
  a+=G(x,y,use('leaf')+G(0,0,use('leaf'),'rotate(72)')+use('bloom',3,-29,.68),`scale(${s})`)
 }
 for(let i=0;i<34;i++){let x=(i*733)%1600,y=865+i*47%32;a+=E(x,y,3+i%6,2,'#d2a367')}
 const butterfly=G(0,0,P('M-2 0C-50 -50 -43 5 -22 5Q-23 29 -3 12M2 0C50 -50 43 5 22 5Q23 29 3 12','#f4b346',brown,3)+C(-23,-6,5,'#fff0ac')+C(23,-6,5,'#fff0ac')+E(0,6,4.6,12,brown)+P('M0 0Q-2 -13 -8 -14M0 0Q2 -13 8 -14','none',brown,2.4),'rotate(-19) scale(.84)');
 a+=P('M1270 739Q1259 684 1217 703C1173 736 1276 748 1309 679','none','#c5a573',3).replace('<path','<path stroke-dasharray="6 11"')+G(1320,675,'<g class="flit">'+butterfly+'</g>');
 a+=G(434,203,'<g class="flit">'+scale(.65,butterfly)+'</g>','rotate(47)');
 // Wooden title sign, engraved border and leaves
 if(portrait)a=G(-325,650,a);
 if(!portrait)a+=G(219,137,plank(-135,-18,270,89,19,cream));
 const sign='M-15 41Q141 35 421 41L395 89L423 136Q201 143 -15 136Z';
 a+=G(0,10,P(sign,'#93593232','none'))+G(0,6,P(sign,'#bb7d49',brown,4))+P(sign,wood,brown,4.5)+P(sign,'url(#grain)','none')+P('M-10 50Q168 44 406 50L384 89L407 128Q176 133 -10 127','none','#fff3c2',4);
 a+=txt(211,106,'動物排隊量身高',47,ink,'letter-spacing="1"')+G(28,52,use('leaf',0,0,.94)+G(0,0,use('leaf',0,0,.92),'rotate(84)')+use('bloom',1,-1,.8),'rotate(-12)');
 $('world').innerHTML=a
}
function icon(name){
 const bold=(d)=>P(d,'none',ink,5.5);
 switch(name){
 case 'help':return P('M0 -14Q-12 -23 -26 -18V17Q-12 12 0 21Q12 12 26 17V-18Q12 -23 0 -14Z','#fff9e3',ink,3.5)+P('M0 -14V20M-19 -8L-8 -5M-19 1L-8 4M8 -5L19 -8M8 4L19 1','none',brown,3.3);
 case 'hint':return C(0,0,22,gold,brown,3)+P('M-8 -7C-5 -17 11 -15 8 -5Q8 -2 2 1L1 5','none',ink,5.6)+C(1,12,3,ink);
 case 'sound':return P('M-24 -9H-14L-2 -20V20L-14 9H-24Z','#80ad95',ink,3.5)+(AUDIO.on?P('M8 -10Q20 0 8 10M16 -18Q36 0 16 18','none',ink,4.5):bold('M8 -8L24 8M24 -8L8 8'));
 case 'new':return bold('M-23 -12H-17C-2 -12 -2 12 14 12H23M16 5L23 12L16 19M-23 12H-17Q-12 12 -8 7M8 -9Q11 -12 15 -12H23M16 -19L23 -12L16 -5');
 case 'undo':return bold('M-24 -3L-10 -17M-24 -3L-10 10M-22 -3C-5 -4 16 -11 22 17');
 case 'reset':return bold('M15 -13A20 20 0 1 0 19 5M16 -24V-10H2');
 case 'close':return bold('M-12 -12L12 12M-12 12L12 -12')
 }
}
function round(id,x,y,title,under=''){
 const ring=id==='reset'?'<circle id="hold" r="38" fill="none" stroke="#ffae21" stroke-width="7" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)"/>':'';
 return act(id,title+under,x,y,78,78,G(0,6,C(0,0,41,'#6d411e23'))+C(0,4,41,'#b47e51',brown,3.4)+C(0,0,41,wood,brown,3.4)+C(0,0,34,cream,'#b88756',2.7)+icon(id)+ring+txt(0,78,title,24)+(under?txt(0,106,under,19,brown):''))
}
function button(id,x,y,w,label,symbol='',fill=wood){
 return act(id,label,x,y,w,64,plank(-w/2,-32,w,64,28,fill)+G(symbol?-w/2+46:0,0,symbol?scale(.82,icon(symbol)):'')+txt(symbol?22:0,10,label,28))
}
function panel(st){
 const n=st.p.size,m=n-3;
 let out=act('diffPlaque','目前難度'+CONFIG.modes[m].name+'，點一下選擇難度',portrait?158:163,portrait?150:183,portrait?220:180,54,txt(0,10,CONFIG.modes[m].name+'  '+n+' × '+n,28));
 if(!portrait)for(let i=0;i<3;i++){
  const lit=i<st.stars;
  out+=act('star-'+i,'星星',147+i*71,245+(i===1?-7:0),57,57,`<g id="star${i}">`+C(0,2,31,'#dfb980',brown,3)+C(0,1,26,'#995f39')+star(0,-1,1,lit)+'</g>')
 }
 out+=button('new',portrait?348:218,portrait?1359:358,211,'換一題','new');
 out+=portrait?round('help',520,66,'玩法')+round('hint',660,66,'提示')+round('sound',800,66,AUDIO.on?'音效':'靜音'):round('help',1210,89,'玩法')+round('hint',1355,89,'提示')+round('sound',1500,89,AUDIO.on?'音效':'靜音');
 out+=portrait?round('undo',565,1341,'復原')+round('reset',752,1341,'重置','按住 0.8 秒'):round('undo',1276,541,'復原')+round('reset',1435,541,'重置','按住 0.8 秒');
 $('panel').innerHTML=out;
}
function friend(st){
 const speech='M-145 -64Q-174 -62 -174 -29V24Q-174 60 -139 60H-27Q-16 81 -38 94Q1 90 13 60H137Q174 60 174 27V-30Q174 -64 137 -64Z';
 const a=G(0,5,P(speech,'#ae764f44','none'))+P(speech,'#fffdf5',brown,3.8)+txt(0,-9,st.tip[0],25)+txt(0,29,st.tip[1],25);
 if(portrait){
  $('friend').innerHTML=act('owl','點貓頭鷹看提示',116,1350,156,158,G(0,76,'<g id="owl">'+owl()+'</g>','scale(.73)'))+R(45,1457,810,58,25,'#fff9e8',brown,2.5)+txt(450,1495,st.tip.join(''),25);return
 }
 $('friend').innerHTML=G(216,506,a)+act('owl','點貓頭鷹看提示',204,717,240,210,G(0,111,'<g id="owl">'+owl()+'</g>','scale(1.11)'));
}
function camera(side,index,value,status){
 const v=CONFIG.colors[CONFIG.sides.indexOf(side)];
 const arrow=G(0,0,P('M-5 -3V9L-11 9L0 21L11 9H5V-3Z','#fee3a6',brown,2.8),'rotate('+({top:0,bottom:180,left:-90,right:90})[side]+') translate(0 '+(side==='top'||side==='bottom'?25:29)+')');
 let a=arrow+G(0,3,R(-31,-20,62,44,9,'#91633e',brown,3))+P('M-24 -20H-14L-9 -27H9L14 -20H24Q31 -20 31 -13V16Q31 23 24 23H-24Q-31 23 -31 16V-13Q-31 -20 -24 -20Z',v,ink,3.2)+P('M-30 -6H30','none',ink,2.4)+R(18,-15,8,5,1.5,white,ink,1.5)+C(0,2,18.5,cream,ink,2.8)+num(0,10,value,24);
 if(status===1)a=R(-36,-30,72,60,13,'#bce6a6','#6ba377',3)+a+C(27,-19,12,'#509661',white,2)+use('tick',27,-19,.6);
 if(status===-1)a=R(-36,-30,72,60,13,'#ffe39d','#e9a345',4)+'<g class="jiggle">'+a+'</g>';
 return a;
}
function layout(st){const n=st.p.size;return {n,x:562,y:153,w:476,cell:476/n}}
function board(st,anim=-1){
 const {n,x,y,w,cell:d}=layout(st),g=st.grid,k=st.p.clues;
 let a=plank(x-12,y-12,w+24,w+24,24,wood,4)+R(x-2,y-2,w+4,w+4,15,'#a96e41',brown,3);
 const bad=new Set(),status={};let successes=0;
 for(const s of CONFIG.sides){
  status[s]=[];
  for(let i=0;i<n;i++){
   const l=ENGINE.line(g,s,i);
   const dup=l.some((v,j)=>v&&l.indexOf(v)!==j);
   if(dup&&(s==='top'||s==='left'))l.forEach((v,j)=>{if(v&&l.indexOf(v)!==l.lastIndexOf(v))bad.add(s==='top'?j*n+i:i*n+j)});
   const full=l.every(Boolean),clue=k[s][i],ok=clue===ENGINE.calcVisible(l);
   status[s][i]=full&&clue?(ok?1:-1):0;
   if(full&&!dup&&(!clue||ok))successes++
  }
 }
 st.stars=st.isWon?3:Math.min(2,Math.floor(3*successes/(4*n)));
 let cameras='';
 for(const s of CONFIG.sides)for(let i=0;i<n;i++){
  const v=k[s][i];if(!v)continue;
  const off=(i+.5)*d;
  const [cx,cy]=({left:[x-40, y+off],right:[x+w+40,y+off],top:[x+off,y-40],bottom:[x+off,y+w+40]})[s];
  cameras+=act('cam-'+s+'-'+i,'相機線索 '+v,cx,cy,62,48,camera(s,i,v,status[s][i]))
 }
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
  const t=r*n+c,v=g[r][c],locked=st.lockedCells.has(t),conflict=bad.has(t),hint=st.hint===t;
  const h=d/2,bg=hint?'#fff2ac':conflict?'#FDE2DC':locked?'#ffdf9b':((r+c)%2?'#f1cf9c':'#f6d8a8');
  const sz=Math.min(1.24,(d-10)/(CONFIG.heights[n]+11),(d-13)/103);
  let tile=R(-h+1,-h+1,d-2,d-2,12,bg,conflict?'#dc795c':'#a9784d',2.8).replace('<rect','<rect class="tile"')+R(-h+4,-h+4,d-8,d-8,10,'none','#fff4c872',2.5)+R(-h+3,-h+3,d-6,d-6,10,'url(#vert)').replace('<rect','<rect opacity=".44"');
  if(!v&&!hint)tile+=G(0,1,use('paw',0,0,.78),'rotate(-13)').replace('<g ','<g opacity=".08" ');
  if(hint){
   tile+=R(-h+5,-h+5,d-10,d-10,10,'none','#528d65',5).replace('<rect','<rect stroke-dasharray="8 7"')+'<g class="shimmer">'+piece(st.p.solution[r][c],0,h-8-6*sz,sz)+'</g>'+spark(-h+15,-h+17,.85)
  }else if(v){
   const motion=st.isWon?'wave':conflict?'jiggle':anim===t?'pop':'';
   tile+='<g class="'+motion+'" style="animation-delay:'+(st.isWon?v*.12:0)+'s">'+piece(v,0,h-8-6*sz,sz)+'</g>';
  }
  if(locked)tile+=star(h-16,-h+15,n===5?.41:.49);
  a+=act('cell-'+t,'第'+(r+1)+'橫排，第'+(c+1)+'格，'+(CONFIG.names[v]||'空格')+(locked?'，固定':''),x+(c+.5)*d,y+(r+.5)*d,d,d,tile,'cell')
 }
 $('board').innerHTML=a+cameras;
}
function tray(st){
 const n=st.p.size,step=Math.min(176,810/n),width=step*n+45;
 let a=plank(800-width/2,766,width,113,27,wood,4);
 for(let v=1;v<=n;v++){
  const current=st.selectedAnimal===v;
  const x=800+step*(v-(n+1)/2),w=step-13;
  let b=plank(-w/2,-42,w,86,20,current?green:cream,3);
  const left=-w*.28;
  b+=num(left,4,v,39)+Array.from({length:v},(_,i)=>C(left+(i-(v-1)/2)*10.8,23,4.1,brown)).join('');
  b+=piece(v,27,29,.94);if(v>=2)b+=R(-22,28-CONFIG.heights[v]*.94,100,CONFIG.heights[v]*.94,5,'transparent').replace('<rect','<rect style="pointer-events:all"');
  if(current)b+=C(w/2-6,-40,16,'#487f5d',white,3)+use('tick',w/2-6,-40,.8);
  a+=act('pick-'+v,CONFIG.names[v]+'，身高 '+v,x,820,w,86,b,'pick')
 }
 $('tray').innerHTML=a
}
function example(l,clue,y){
 const d=110,start=55-d*l.length/2;
 let seen=0,max=0,a='';
 a+=G(start-57,y-5,camera('left',0,clue,0));
 for(let i=0;i<l.length;i++){
  const v=l[i],ok=v>max;
  if(ok){seen++;max=v}
  const x=start+(i+.5)*d;
  a+=R(x-50,y-78,100,145,13,v?(ok?'#e4f0ce':'#e9ddcd'):'#f7eacd','#c7a67b',2.5);
  if(v)a+='<g opacity="'+(ok?1:.35)+'">'+piece(v,x,y+34,.79)+'</g>';
  a+=v?num(x,y+61,v,20):txt(x,y+4,'？',30,brown);
  if(ok)a+=C(x,y-78,17,'#559268',white,2.6)+use('tick',x,y-78,.77);
  else if(v)a+=C(x,y-78,17,'#b99e82',white,2.6)+P('M'+(x-7)+' '+(y-78)+'h14','none',white,4.3);
 }
 return a
}
function modal(st){
 let id=st.modal;
 if(!id){$('modal').innerHTML='';return}
 let w=760,h=480,a='';
 if(id==='help'){
  h=630;
  a+=txt(0,-247,'怎麼玩？',40)+txt(0,-193,'每一橫排、每一直排，動物都不能重複。',27)+txt(0,-146,'相機上的數字，代表要看見幾隻動物。',26);
  a+=example([2,1,3],2,0)+txt(0,116,'兔子擋住了刺蝟，所以只能看見兔子和小熊。',25);
  a+=txt(0,166,'點動物再點格子，也可以直接拖進去。',23,brown)+txt(0,201,'再點同一隻就能移除，星星棋子不能移動。',23,brown);
  a+=button('close',0,256,210,'知道了','',green)
 }else if(id.startsWith('cam-')){
  const [,s,i]=id.split('-'),l=ENGINE.line(st.grid,s,+i),clue=st.p.clues[s][i],n=ENGINE.calcVisible(l);
  h=530;w=780;
  const dir={top:'上往下',bottom:'下往上',left:'左往右',right:'右往左'}[s];
  a+=txt(0,-197,'從'+dir+'看',36)+txt(0,-145,'相機想看見 '+clue+' 隻動物',28,brown)+example(l,clue,-22);
  a+=txt(0,95,'現在看得見 '+n+' 隻'+(l.every(Boolean)?n===clue?'，數量剛好！':'，再換個位置試試。':'，還有空格喔！'),27)+txt(0,137,'打勾的看得見，淡色的被擋住了。',23,brown)+button('close',0,201,195,'回棋盤','',green)
 }else if(id==='confirm'){
  h=345;w=600;
  a+=txt(0,-82,'要換一題嗎？',38)+txt(0,-17,'換題會清除這一盤的進度。',26)+button('close',-122,86,200,'繼續玩')+button('again',122,86,200,'換一題','new',green);
 }else if(id==='win'){
  h=426;w=604;
  a+=star(-85,-121,1.27)+star(0,-148,1.5)+star(85,-121,1.27)+spark(-151,-154)+spark(151,-154)+txt(0,-30,'排好隊了！',44)+txt(0,28,'每臺相機都拍到正確的數量！',26,brown)+button('close',-123,125,202,'看棋盤')+button('again',119,125,218,'再玩一題','new',green);
 }
 const card=plank(-w/2,-h/2,w,h,35,wood,4)+R(-w/2+13,-h/2+13,w-26,h-26,26,'#fffaf0','#c3915b',2.7)+a+act('close','關閉',w/2-22,-h/2+23,58,58,C(0,3,30,'#ad7446',brown,3)+C(0,0,30,cream,brown,3)+scale(.76,icon('close')));
 $('modal').innerHTML=R(-500,-500,2600,2000,0,'#4a321e70').replace('<rect','<rect data-act="close"')+G(800,450,'<g role="dialog" aria-modal="true" class="arrive">'+card+'</g>');
}
function init(){defineArt();fit();window.addEventListener("resize",()=>{INPUT.stop();fit();render(GAME.state)})}
function render(st,i=-1){board(st,i);panel(st);tray(st);friend(st);modal(st)}
return {init,render,board,panel,tray,friend,modal,layout,piece,spark};
})();
// 6. INPUT
const INPUT=(()=>{
 let pointer=null,start=null,action=null,drag=false,raf=0,held=false,holdAt=0;
 function point(e){
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  const root=p.matrixTransform(svg.getScreenCTM().inverse());
  const sc=$('scene').transform.baseVal.consolidate();
  return sc?root.matrixTransform(sc.matrix.inverse()):root
 }
 function cell(p){
  const {n,x,y,w,cell:d}=RENDERER.layout(GAME.state);
  if($('board').getAttribute('transform'))p={x:(p.x-450)/1.27+800,y:(p.y-678)/1.27+391};
  if(p.x<x||p.y<y||p.x>=x+w||p.y>=y+w)return -1;
  return Math.floor((p.y-y)/d)*n+Math.floor((p.x-x)/d)
 }
 function identify(e,p){
  const id=e.target.closest('[data-act]')?.dataset.act;
  if(GAME.state.modal)return id;
  const i=cell(p);
  if(i>=0)return 'cell-'+i;
  if(id?.startsWith('pick-')){
   const n=GAME.state.p.size,d=Math.min(176,810/n);
   return 'pick-'+Math.max(1,Math.min(n,Math.round((p.x-($("tray").getAttribute("transform")?450:800))/d+(n+1)/2)))
  }
  return id
 }
 function resetFrame(){
  const pct=Math.min(1,(performance.now()-holdAt)/CONFIG.hold);
  $('hold')?.setAttribute('stroke-dashoffset',100-100*pct);
  if(pct>=1){held=true;GAME.dispatch('reset')}else raf=requestAnimationFrame(resetFrame)
 }
 function beginHold(){holdAt=performance.now();held=false;raf=requestAnimationFrame(resetFrame)}
 function stop(){
  cancelAnimationFrame(raf);$('hold')?.setAttribute('stroke-dashoffset',100);
  $('drag')?.remove();pointer=null;action=null;drag=false;held=false
 }
 svg.addEventListener('pointerdown',e=>{
  if(pointer!==null||e.button!==0)return;
  AUDIO.unlock();const p=point(e),id=identify(e,p);
  if(!id)return;
  e.preventDefault();pointer=e.pointerId;start=p;action=id;
  svg.setPointerCapture(e.pointerId);
  if(id==='reset')beginHold()
 });
 svg.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer)return;
  const p=point(e),dist=Math.hypot(p.x-start.x,p.y-start.y);
  if(action==='reset'&&dist>57){stop();return}
  if(!action.startsWith('pick-')||GAME.state.isWon)return;
  if(dist>10&&!drag){
   drag=true;AUDIO.fx('select');
   const v=+action.split('-')[1];
   $('scene').insertAdjacentHTML('beforeend','<g id="drag" pointer-events="none">'+RENDERER.piece(v,0,-12,1.02)+'</g>')
  }
  if(drag)$('drag').setAttribute('transform','translate('+p.x+' '+p.y+')')
 });
 svg.addEventListener('pointerup',e=>{
  if(e.pointerId!==pointer)return;
  const p=point(e),id=action,moved=drag;stop();
  if(id==='reset')return;
  if(moved){const i=cell(p);if(i>=0)GAME.place(i,+id.split('-')[1]);return}
  if(Math.hypot(p.x-start.x,p.y-start.y)<40)GAME.dispatch(id)
 });
 ['lostpointercapture','pointercancel'].forEach(k=>svg.addEventListener(k,e=>{if(e.pointerId===pointer)stop()}));
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 svg.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&GAME.state.modal){GAME.dispatch('close');return}
  if(!['Enter',' '].includes(e.key))return;
  const id=e.target.closest('[data-act]')?.dataset.act;
  if(!id||pointer!==null||e.repeat)return;e.preventDefault();AUDIO.unlock();
  if(id==='reset'){pointer='key';beginHold()}else GAME.dispatch(id)
 });
 document.addEventListener('keyup',e=>{if(pointer==='key'&&['Enter',' '].includes(e.key))stop()});
 return{stop};
})();
// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
 const tips=[['每一橫排、每一直排，','動物都不能重複喔！'],['從相機看過去，','能看見幾隻動物呢？'],['高的會擋住矮的喔！','點相機看一看。'],['有星星的動物，','要留在原來的位置。'],['先選下方的動物，','再點空格放進去。'],['相機上的數字是 1？','最高的要排最前面！']];
 let index=0;
 function bounce(id,cls){const a=$(id);if(a){a.classList.remove(cls);a.getBoundingClientRect();a.classList.add(cls)}}
 function owl(st){AUDIO.fx('owl');st.tip=tips[++index%tips.length];RENDERER.friend(st);bounce('owl','raise');bounce('glass','swing')}
 function star(i){
  AUDIO.fx('hint');const el=$('star'+i);
  el.insertAdjacentHTML('beforeend','<g class="pop">'+RENDERER.spark(-27,-24,.85)+RENDERER.spark(27,-22,.65)+'</g>');
  const g=el.lastElementChild;setTimeout(()=>g.remove(),650);bounce('star'+i,'swing')
 }
 return {tips,star,owl};
})();
// 8. GAME
const GAME=(()=>{
 const st={mode:0,grid:[],lockedCells:new Set(),selectedAnimal:0,isWon:false,moves:[],modal:'',hint:-1,stars:0,p:null,tip:[]};
 const key='animal-lineup-tw-v1',sessions={};let winTimer,hintTimer;
 const copy=g=>g.map(r=>r.slice());
 function empty(p){const g=Array.from({length:p.size},()=>Array(p.size).fill(0));for(const [r,c,v] of p.givens)g[r][c]=v;return g}
 function save(){
  sessions[st.mode]={p:st.p,grid:st.grid,moves:st.moves};
  try{KPBStorage('animal-height-line').set(key,JSON.stringify({mode:st.mode,sound:AUDIO.on,sessions}))}catch{}
 }
 function restore(){
  try{
   const saved=JSON.parse(KPBStorage('animal-height-line').get(key));if(!saved)return;
   AUDIO.on=saved.sound!==false;
   for(let i=0;i<3;i++){
    const data=saved.sessions?.[i];if(!data)continue;
    const {p,grid}=data,n=i+3;
    if(p.size===n&&ENGINE.checkBoardComplete(p.solution,p)&&ENGINE.solveCount(p)===1&&grid.length===n&&grid.every(r=>r.length===n&&r.every(v=>Number.isInteger(v)&&v>=0&&v<=n))&&p.givens.every(([r,c,v])=>grid[r][c]===v))sessions[i]=data
   }
   if(sessions[saved.mode])st.mode=saved.mode
  }catch{}
 }
 function load(mode,fresh=false){
  clearTimeout(winTimer);clearTimeout(hintTimer);
  const session=!fresh&&sessions[mode];
  let p=session?.p;
  if(!p){
   try{p=ENGINE.generate(mode,Math.floor(Math.random()*4294967296),JSON.stringify(st.p?.solution))}
   catch{p=PRESETS.find(p=>p.size===mode+3&&JSON.stringify(p.solution)!==JSON.stringify(st.p?.solution))}
  }
  st.mode=mode;try{window.KPBStorage('animal-height-line').set('diff',['easy','normal','hard'][mode])}catch{}
  st.p=p;st.grid=session?copy(session.grid):empty(p);st.moves=session?.moves?.slice()||[];
  st.lockedCells=new Set(p.givens.map(([r,c])=>r*p.size+c));
  st.isWon=ENGINE.checkBoardComplete(st.grid,p);st.selectedAnimal=0;st.hint=-1;st.modal='';
  st.tip=st.isWon?['全部排好了！','換一題再玩吧！']:EASTER_EGGS.tips[0];
  RENDERER.render(st);save()
 }
 function say(a,b){st.tip=[a,b];RENDERER.friend(st)}
 function hideHint(){clearTimeout(hintTimer);st.hint=-1}
 function show(id){
  clearTimeout(winTimer);st.modal=id;RENDERER.modal(st);
  for(const k of ['panel','board','tray','friend']){
   $(k).style.pointerEvents=id?'none':'';
   $(k).querySelectorAll('[tabindex]').forEach(el=>el.setAttribute('tabindex',id?'-1':'0'))
  }
 }
 function place(i,animal=st.selectedAnimal){
  if(st.isWon||st.modal)return;
  const n=st.p.size,r=Math.floor(i/n),c=i%n,g=st.grid;
  if(st.lockedCells.has(i)){say('星星把牠固定住了，','試試別的格子吧！');AUDIO.fx('owl');return}
  hideHint();
  const old=g[r][c],v=animal?(old===animal?0:animal):(old+1)%(n+1);
  st.moves.push([i,old]);if(st.moves.length>150)st.moves.shift();
  g[r][c]=v;
  const duplicate=v&&!ENGINE.isValidPlacement(g,n,r,c,v);
  const mismatch=CONFIG.sides.some(s=>{
   const idx=(s==='left'||s==='right')?r:c,l=ENGINE.line(g,s,idx),clue=st.p.clues[s][idx];
   return clue&&l.every(Boolean)&&ENGINE.calcVisible(l)!==clue
  });
  st.isWon=ENGINE.checkBoardComplete(g,st.p);
  if(st.isWon){
   st.selectedAnimal=0;st.tip=['所有動物排好隊了！','拍張合照吧！'];AUDIO.fx('win');
   winTimer=setTimeout(()=>show('win'),1450);
  }else{
   AUDIO.fx(duplicate||mismatch?'oops':v?'put':'remove');
   st.tip=duplicate?['這一排有兩隻'+CONFIG.names[v]+'，','換一隻試試看！']:mismatch?['相機看見的數量不對，','點橘色相機看看吧！']:g.every(l=>l.every(Boolean))?['再找一找，','哪裡需要換位置呢？']:v?['點一下旁邊的相機，','看看牠拍到了誰！']:EASTER_EGGS.tips[0]
  }
  RENDERER.render(st,i);save()
 }
 function hint(){
  if(st.isWon){show('win');return}
  hideHint();
  const n=st.p.size,sol=st.p.solution,choices=[];
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(st.grid[r][c]!==sol[r][c]){
   let score=st.grid[r][c]?100:0;
   score+=st.grid[r].filter(Boolean).length+st.grid.filter(row=>row[c]).length;
   choices.push({i:r*n+c,score,v:sol[r][c]})
  }
  const {i,v}=choices.sort((a,b)=>b.score-a.score)[0];
  st.hint=i;st.selectedAnimal=v;st.tip=['這裡適合放'+CONFIG.names[v]+'，','點一下發光的格子！'];
  AUDIO.fx('hint');RENDERER.render(st);
  hintTimer=setTimeout(()=>{st.hint=-1;RENDERER.board(st);say('再點一次提示，','就能看剛才的格子。')},5500)
 }
 function dispatch(id){
  const [type,arg]=id.split('-');
  if(st.modal&&!['close','again'].includes(type))return;
  if(type==='close'){show('');return}
  if(type==='again'){show('');load(st.mode,true);AUDIO.fx('select');return}
  if(type==='diffPlaque'){window.KPBDiffPicker?.open();return}
  if(type==='mode'){if(+arg!==st.mode){load(+arg);AUDIO.fx('select')}return}
  if(type==='new'){if(st.moves.length&&!st.isWon)show('confirm');else load(st.mode,true);AUDIO.fx('select');return}
  if(type==='help'||type==='cam'){show(id);AUDIO.fx('select');return}
  if(type==='sound'){AUDIO.on=!AUDIO.on;AUDIO.fx('select');RENDERER.panel(st);save();return}
  if(type==='hint'){hint();return}
  if(type==='star'){EASTER_EGGS.star(+arg);return}
  if(type==='owl'){EASTER_EGGS.owl(st);return}
  if(type==='cell'){place(+arg);return}
  if(type==='pick'&&!st.isWon){
   hideHint();st.selectedAnimal=st.selectedAnimal===+arg?0:+arg;AUDIO.fx('select');
   st.tip=st.selectedAnimal?['選好'+CONFIG.names[+arg]+'了！','點格子讓牠排隊吧。']:['點一下空格，','就能輪流換動物。'];RENDERER.render(st);return
  }
  if(type==='reset'||type==='undo'){
   if(type==='undo'&&!st.moves.length){say('還沒有移動過喔！','先放一隻動物吧。');return}
   clearTimeout(winTimer);hideHint();st.selectedAnimal=0;st.isWon=false;
   if(type==='reset'){st.grid=empty(st.p);st.moves=[];AUDIO.fx('reset')}
   else{const [i,old]=st.moves.pop();st.grid[Math.floor(i/st.p.size)][i%st.p.size]=old;AUDIO.fx('remove')}
   st.tip=EASTER_EGGS.tips[0];RENDERER.render(st);save()
  }
 }
 function boot(){RENDERER.init();restore();const saved=window.KPBStorage('animal-height-line').get('diff');const i=['easy','normal','hard'].indexOf(saved);if(i>=0)st.mode=i;load(st.mode)}
 return{boot,state:st,dispatch,place};
})();
// 9. SELF_CHECK
const SELF_CHECK=(()=>{
 const seen=new Set();let ok=0;
 for(let i=0;i<PRESETS.length;i++){
  const {mode,seed}=PRESETS[i];let p=ENGINE.generate(mode,seed);
  for(let j=1;seen.has(JSON.stringify([p.givens,p.clues]));j++)p=ENGINE.generate(mode,seed+j);
  const n=p.size,g=p.givens,s=p.solution,config=CONFIG.modes[mode];
  let valid=n===config.size&&g.length>=config.min&&g.length<=config.max&&new Set(g.map(([r,c])=>r*n+c)).size===g.length&&g.every(([r,c,v])=>[r,c].every(t=>Number.isInteger(t)&&t>=0&&t<n)&&s[r][c]===v&&ENGINE.isValidPlacement(s,n,r,c,v))&&CONFIG.sides.every(k=>p.clues[k].length===n&&p.clues[k].every(t=>Number.isInteger(t)&&t>=0&&t<=n))&&ENGINE.checkBoardComplete(s,p);
  console.assert(valid,'題目格式錯誤',i);
  const unique=ENGINE.solveCount(p,2)===1;console.assert(unique,'解答數量錯誤',i);
  if(unique&&valid)ok++;PRESETS[i]=p;seen.add(JSON.stringify([p.givens,p.clues]))
 }
 console.log('SELF_CHECK: '+ok+'/30 OK');return ok===30;
})();
window.KPBDiffPicker?.mount({getDiff:()=>['easy','normal','hard'][GAME.state.mode],setDiff:key=>{const i=['easy','normal','hard'].indexOf(key);if(i<0||i===GAME.state.mode)return;window.KPBStorage('animal-height-line').set('diff',key);GAME.dispatch('mode-'+i)}});
GAME.boot();
