(function(){


'use strict';
// 題目設定。每次換題單獨抽取，不依遊玩次數升級。
const MODES = [
  {name:'簡單', size:3, min:1, max:4, colors:[0,1,2], shapes:[0,1,2], starters:true},
  {name:'普通', size:4, min:4, max:7, colors:[0,1,2,3], shapes:[0,1,2,3]},
  {name:'困難', size:5, min:5, max:8, colors:[0,1,2,3], shapes:[0,1,2,3]}
];
const COLOR_NAMES = ['紅色','藍色','黃色','綠色'], SHAPE_NAMES = ['圓形','正方形','三角形','愛心'];
const encode=(c,s)=>1+(c<<2)+s, colorOf=v=>(v-1)>>2, shapeOf=v=>(v-1)&3;
const sameBoard=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const toggle=(old,selected)=>old===selected ? 0 : selected;
const startingPatterns=[
  [[1,1,3,0]], [[0,1,0,0],[2,2,0,0]], [[0,1,2,0],[1,1,2,0],[2,0,2,0]]
];
const example=[[0,1,0,0],[1,0,2,2],[1,2,1,1],[2,1,0,2]];
function preset(rows) {
  const board=new Uint8Array(9);
  for (const [r,c,color,shape] of rows) board[r*3+c]=encode(color,shape);
  return board;
}
function mulberry32(x) {
  return function(){
    x=(x+0x6D2B79F5)|0;
    let t=Math.imul(x^x>>>15,1|x);
    t=(t+Math.imul(t^t>>>7,61|t))^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
}
function shuffle(list,rand){
  const a=[...list];
  for (let i=a.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function canonical(board,n){
  const keys=[];
  for(let k=0;k<8;k++){
    const out=new Uint8Array(n*n);
    board.forEach((v,i)=>{
      let r=Math.floor(i/n),c=i%n;
      if(k&4)c=n-1-c;
      for(let j=0;j<(k&3);j++) [r,c]=[c,n-1-r];
      out[r*n+c]=v;
    });
    keys.push(out.join('.'));
  }
  return keys.sort()[0];
}
function createPool(mode,seed){
  const rand=mulberry32(seed), recent=[], cfg=MODES[mode], n=cfg.size;
  function generate() {
    // 三個圓形練習圖也會隨機出現，不需要從第一題開始。
    if(cfg.starters && rand()<0.18) return preset(startingPatterns[Math.floor(rand()*3)]);
    const low=cfg.starters?Math.min(cfg.max,Math.max(2,cfg.min)):cfg.min;
    const count=low+Math.floor(rand()*(cfg.max-low+1));
    const positions=shuffle(Array.from({length:n*n},(_,i)=>i),rand);
    const out=new Uint8Array(n*n);
    const series=pool=>{
      const base=shuffle(pool,rand).slice(0,Math.min(count,pool.length));
      return shuffle(Array.from({length:count},(_,i)=>base[i%base.length]),rand);
    };
    const colors=series(cfg.colors);
    const shapes=series(cfg.shapes);
    positions.slice(0,count).forEach((p,i)=>{out[p]=encode(colors[i],shapes[i])});
    return out;
  }
  return function next(first){
    let board,key;
    for(let i=0;i<80;i++){
      board=first&&i===0 ? first : generate();
      key=canonical(board,n);
      if(!recent.includes(key)) break;
    }
    recent.push(key);
    if(recent.length>24)recent.shift();
    return board;
  };
}
function findHint(target,placed){
  const missing=target.findIndex((v,i)=>v && !placed[i]);
  if(missing>=0)return missing;
  const wrong=target.findIndex((v,i)=>v && placed[i]!==v);
  return wrong>=0 ? wrong : target.findIndex((v,i)=>!v&&placed[i]);
}
function runSelfCheck(){
  const errors=[];
  let tested=0, passed=0;
  const check=(ok,msg)=>{if(!ok)errors.push(msg)};
  ['0,0,0,0,13,0,0,0,0','0,1,0,0,0,0,0,0,1','0,9,0,0,9,0,9,0,0'].forEach((s,i)=>check(preset(startingPatterns[i]).join(',')===s,'intro '+i));
  for(let a=0;a<16;a++)check(encode(colorOf(a+1),shapeOf(a+1))===a+1,'encode '+a);
  for(let k=0;k<MODES.length;k++){
    const cfg=MODES[k],next=createPool(k,991+k),recent=[];
    for (let t=0;t<120;t++){
      const prefix=cfg.name+' '+t+' ', pre=errors.length;
      const board=next(k===0&&t===0?preset(example):null);
      const n=cfg.size, copy=new Uint8Array(n*n);
      const count=board.filter(Boolean).length;
      check(board instanceof Uint8Array && board.length===n*n,prefix+'size');
      check(count>=cfg.min&&count<=cfg.max,prefix+'count');
      const key=canonical(board,n);
      check(!recent.includes(key),prefix+'repeat');
      recent.push(key);
      if(recent.length>24)recent.shift();
      for(let i=0;i<count;i++){
        const p=findHint(board,copy);
        const v=board[p],c=colorOf(v),s=shapeOf(v);
        check(p>=0&&p<n*n&&!copy[p]&&v>=1&&v<=16&&c>=0&&c<4&&s>=0&&s<4,prefix+'position');
        copy[p]=toggle(copy[p],encode(c,s));
      }
      check(sameBoard(board,copy)&&findHint(board,copy)===-1,prefix+'solve');
      const free=board.indexOf(0);
      if(free>=0){
        copy[free]=1;
        check(!sameBoard(board,copy)&&findHint(board,copy)===free,prefix+'extra');
        copy[free]=toggle(copy[free],1);
        check(sameBoard(board,copy),prefix+'remove');
      }
      const j=board.findIndex(Boolean);
      copy[j]=toggle(copy[j],board[j]%16+1);
      check(!sameBoard(board,copy)&&findHint(board,copy)===j,prefix+'replace');
      tested++;
      if(pre===errors.length) passed++;
    }
  }
  const summary={unlimited:true, tested, passed, errors};
  console.info('[SELF_CHECK]',summary);
  return summary;
}



const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
const chocolate='#62391f', ink='#734123',cream='#fff5de', paper='#fff7e8', edge='#93552e';
const paints=[
  ['#ff9c79','#f3785c','#e4604e','#cc4438','#a43b2c'],
  ['#a3ddf8','#7cc2eb','#5fa6d6','#448abe','#386b92'],
  ['#ffe997','#ffdb6d','#f2c85b','#ecab33','#af692a'],
  ['#abda91','#85c78b','#6ba87e','#47926a','#326b4a']
];
const url=s=>`url(#${s})`;
function defs(s){$('defs').insertAdjacentHTML('beforeend',s)}
function g(content,x=0,y=0,scale=1,extra=''){
  return `<g transform="translate(${x} ${y}) scale(${scale})" ${extra}>${content}</g>`;
}
function line(d,stroke=ink,w=2,attr=''){return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${attr}/>`}
function path(d,fill,stroke='none',w=1,attr=''){return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${attr}/>`}
function box(x,y,w,h,rad,fill,stroke='none',sw=1,attr=''){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attr}/>`}
function circ(x,y,r,fill,stroke='none',w=1,attr=''){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${attr}/>`}
function oval(x,y,rx,ry,fill,stroke='none',w=1,attr=''){return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${attr}/>`}
function txt(s,x,y,size,col=chocolate,sw=1.4,attr=''){
  return `<text x="${x}" y="${y+size*.36}" style="font-size:${size}px;fill:${col};stroke:${col};stroke-width:${sw*.07}px" ${attr}>${s}</text>`;
}
function use(id,x=0,y=0,s=1,attr=''){return `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})" ${attr}/>`}
function grad(id,colors,which='v'){
 const stops=colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('');
 return which==='r'?`<radialGradient id="${id}" cx=".38" cy=".22" r=".83">${stops}</radialGradient>`:`<linearGradient id="${id}" x2="${which==='h'?1:0}" y2="${which==='h'?0:1}">${stops}</linearGradient>`;
}
const drops=(id,dy,blur,alpha)=>`<filter id="${id}" x="-45%" width="190%" y="-55%" height="220%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#663510" flood-opacity="${alpha}"/></filter>`;
const shadow=id=>`filter="url(#${id})"`;
const btn=(id,aria,contents,x,y,w,h,rad,extra='')=>`<g role="button" tabindex="0" class="action" id="${id}" aria-label="${aria}" ${extra}>${contents}${box(x,y,w,h,rad,'transparent','none',0,'class="touch"')}</g>`;
const starPath="M-2.4 -13.2 Q0 -17 2.5 -13.2 L6.1 -6.9 L13.2 -5.8 Q17.2 -5.1 14 -1.5 L9 3.5 L10.1 10.6 Q10.9 15.4 6.5 13 L0 9.7 L-6.5 13 Q-10.9 15.4 -10.1 10.6 L-9 3.5 L-14 -1.5 Q-17.2 -5.1 -13.2 -5.8 L-6.1 -6.9 Z";
const star=(x,y,s=1)=>use('goldStar',x,y,s);
function spark(x,y,s,delay=0){
  return g(`<g class="spark" style="animation-delay:${delay}s">${path('M0 -13 Q2 -1 10 0 Q2 1 0 13 Q-2 1 -10 0 Q-2 -1 0 -13Z','#ffd05b','#fff8d5',2.5)}</g>`,x,y,s);
}
function grain(seed,bg=false) {
  const rng=mulberry32(seed),w=bg?1280:480,h=bg?720:132;
  let str='';
  for(let k=0;k<(bg?215:54);k++){
    const y=rng()*h,x=rng()*w,len=(.03+rng()*.52)*w,bulge=(rng()-.5)*(bg?18:8);
    let thickness=(bg?2:1)*(.2+rng()*1.7);
    const d=`M${x|0} ${y|0}q${len*.28|0} ${bulge|0} ${len*.61|0} 0t${len*.39|0} ${bulge|0}q${-len*.14|0} ${-bulge|0} ${-len*.39|0} ${thickness-bulge}Q${x+len*.28|0} ${y+thickness+bulge} ${x|0} ${y|0}`;
    const stroke=path(d,rng()<.35?'#fff6dc':'#934a19','none',0,`opacity="${(rng()*.11+.025).toFixed(2)}"`);
    str+=stroke;
    if(x+len>=w-2)str+=g(stroke,-w);
  }
  return str;
}
function prepareArt(){
 defs([
 grad('maple',['#ffe3ad','#f5ca8a','#eebd7e','#e4aa67']),
 grad('honey',['#ffd99e','#eabe87','#df9d5e']),
 grad('rim',['#ffd992','#efb76d','#e3a25b']),
 grad('side',['#af6b38','#c68446','#9e592a']),
 grad('vanilla',['#fff8dd','#fae5bb','#f0c995']),
 grad('light',['#fffaea','#fff2d3','#f8d8a5']),
 grad('accent',['#ffb186','#f49067','#dd7550']),
 grad('green',['#9bce6e','#7fb64d','#69a744','#559440']),
 grad('darkGreen',['#6b9346','#40723a']),
 grad('woodShape',['#fff1d3','#f9daa7','#f0be7d']),
 grad('gold',['#fff5a5','#ffdf58','#ffb333']),
 grad('brass',['#cc8734','#f9cf72','#ffe7a5','#ddb05e','#cd8932'],'h'),
 grad('brassPin',['#a6632d','#f5c262','#ffea99','#e3aa43','#8a5723']),
 grad('surface',['#fffdf1','#fcf1d6']),
 grad('well',['#d9a062','#fad39d']),
 grad('tabletop',['#f6dcb4','#efcda1','#e5ba88']),
 grad('creamFur',['#fff4cf','#ffe6b9','#edbe85'],'r'),
 grad('fur',['#e5a369','#bc7541','#964f2b','#74361c'],'r'),
 grad('cheek',['#f28e6e','#f89a76','#fbb58a'],'r'),
 grad('paws',['#fff0c6','#f6d5a1','#dc9f6e']),
 grad('apron',['#b5d484','#8cbc67','#6ba05a']),
 grad('eye',['#643822','#3b1f16'],'r'),
 drops('bigShade',5,4,.34), drops('shade',3,2.1,.34), drops('tiny',1.6,1.2,.38),
 `<radialGradient id="shine"><stop offset=".1" stop-color="#fffce2"/><stop offset=".6" stop-color="#ffe568" stop-opacity=".95"/><stop offset="1" stop-color="#ffc03b" stop-opacity="0"/></radialGradient>
 <radialGradient id="deskLight" r=".74" cx=".48" cy=".41"><stop offset="0" stop-color="#fff1d0" stop-opacity=".33"/><stop offset=".74" stop-color="#ffdca1" stop-opacity=".07"/><stop offset="1" stop-color="#b25e25" stop-opacity=".18"/></radialGradient>
 <filter id="fibers" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="3" stitchTiles="stitch" seed="24"/>
 <feColorMatrix type="saturate" values="0"/></filter>
 <pattern id="paperGrain" width="144" height="144" patternUnits="userSpaceOnUse"><rect width="144" height="144" filter="url(#fibers)"/></pattern>
 <pattern id="wood" width="480" height="132" patternUnits="userSpaceOnUse">${grain(11)}</pattern>
 <pattern id="vertical" width="480" height="132" patternTransform="rotate(90)" patternUnits="userSpaceOnUse">${grain(16)}</pattern>
 <pattern id="desk" width="1280" height="720" patternUnits="userSpaceOnUse">${grain(72,true)}</pattern>
 <pattern id="greenLines" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V5" stroke="white" opacity=".22" stroke-width="1.5"/></pattern>
 <g id="goldStar">${path(starPath,'#c67b2c','#925121',3,'transform="translate(0 1.5)"')}${path(starPath,url('gold'),'#955222',2)}${line('M-11 -3L-5 -4Q-3 -4 0 -11','#fff6b2',2.3)}</g>`
 ].join(''));
 $('table').innerHTML=box(-1500,-1600,4500,3600,0,url('tabletop'))+box(-1400,-1300,4200,3400,0,url('desk'),'none',0,'opacity=".73"')+box(-500,-450,2300,2000,0,url('deskLight'));
 paints.forEach((p,i)=>defs(grad('paint'+i,p.slice(0,4),'r')+grad('dish'+i,[p[4],p[1],p[2],p[3]])));
}
function pin(x,y,r=4){
 return circ(x,y,r,'#af6e27','#885026',1.4)+circ(x,y-1,r*.82,url('brassPin'))+line(`M${x-r*.4} ${y+r*.15}l${r*.8} ${-r*.6}`,'#96642d',1.4);
}
function drawTitle(){
 const tail='M-135 -22 H-204 Q-211 -22 -207 -15 L-192 10 L-207 35 Q-210 41 -204 41H-145L-119 24Z';
 const sides=path(tail,url('honey'),edge,2.8)+path(tail,url('wood'))+path('M-165 26L-145 41L-120 19Z','#a36032',ink,2.6);
 let banner='<g '+shadow('bigShade')+'>'+path(tail,paper,paper,17)+path(tail,paper,paper,17,'transform="scale(-1 1)"')+box(-169,-39,338,69,11,paper,paper,16)+sides+`<g transform="scale(-1 1)">${sides}</g>`+box(-168,-33,336,65,10,'#a66635',ink,2.7)+box(-168,-38,336,66,10,url('maple'),edge,2.8)+box(-166,-36,332,61,9,url('wood'))+line('M-164 13V-26Q-164 -34 -156 -34H156 Q163 -34 163 -27','#ffedbf',3)+line('M-159 24H158','#c58b53',2)+'</g>';
 banner+=txt('木盒磁鐵拼拼板',1,-3,40,'#ffe5af',3.5,'letter-spacing="2"')+txt('木盒磁鐵拼拼板',1,-5,40,'#603219',2.3,'letter-spacing="2"');
 $('ribbon').innerHTML=banner;
}
function roundControl(inner,r=37){
 return `<g ${shadow('shade')}>`+circ(0,2,r+5,'#d4af87','#b8895b',1)+circ(0,0,r+5,paper)+circ(0,0,r,url('side'),'#8c562f',2.5)+circ(0,-2,r-2,url('light'),'#a46737',1.8)+circ(0,-3,r-5,'none','#fff9e7',2.4)+inner+'</g>';
}
function renderControls(){
 const speaker=path('M-20 -7H-12L-2 -16Q2 -19 2 -14V12Q2 16 -2 14L-12 5H-20Q-22 5 -22 2V-4Q-22 -7 -20 -7',ink);
 $('controls').innerHTML=
 g(btn('sound','音效',`<g class="press">${roundControl(speaker+`<g id="soundWaves">${line('M9 -9Q16 -1 9 7 M15 -15Q29 -1 15 13',ink,4.5)}</g><g id="soundOff">${line('M10 -7L22 6M22 -7L10 6',ink,4)}</g>`)}</g>`,-44,-44,88,88,44,'aria-pressed="true"'),-100,0)+
 g(btn('hint','提示',`<g class="press">${roundControl(line('M-12 -14 C-12 -29 13 -28 13 -14 C13 -4 0 -6 0 5',ink,8)+circ(0,16,4.5,ink),38)}</g>`,-45,-45,90,90,45),0,0)+
 g(btn('reset','按住 0.8 秒重置',`<g class="press">${roundControl(circ(0,-1,34,'none','#b77d43',6)+circ(0,-1,34,'none','#f8dfac',3)+circ(0,0,34,'none','#ffb632',6,'id="holdArc" transform="translate(0 -1) rotate(-90)" stroke-dasharray="213.63" stroke-dashoffset="213.63" opacity="0"')+txt('重置',0,-2,22,ink,1.6),41)}</g>`+txt('按住 0.8 秒',0,60,16,chocolate,.8),-48,-48,96,119,39),100,0);
}
function renderModes(){
 const cfg=MODES[mode];
 const stars=Array.from({length:mode+1},(_,j)=>star((j-mode/2)*21,14,.62)).join('');
 const face=box(-92,-27,184,57,22,'#486938','#485828',1.6)+box(-92,-29,184,55,22,url('green'),'#536834',2)+box(-89,-26,178,49,19,'none','#cde998',2.4)+txt(cfg.name,0,-11,23,'#fffdef',1.2,'letter-spacing="2"')+stars;
 const base=`<g ${shadow('shade')}>`+box(-118,-41,236,85,36,paper)+box(-112,-35,224,73,31,url('honey'),edge,2.6)+box(-112,-35,224,73,31,url('wood'))+box(-106,-29,212,61,26,'#a36236','#94552a',2)+'</g>'+
  g(btn('diff','目前難度'+cfg.name+'，點一下選擇難度',`<g class="press">${face}</g>`,-94,-32,188,65,22),0,1);
 $('modes').innerHTML=base;
}



const span=352;
function renderCase(isRight){
 const side=isRight?1:-1;
 const eye=path('M-21 2 Q0 -21 21 2Q0 24 -21 2Z','#fff5d6',ink,2.8)+circ(0,1,8.5,'#935734',chocolate,2.5)+circ(0,1,5,chocolate)+circ(-2,-2,2.6,'#fffadf')+line('M-15 -9l-3 -4M-8 -13l-1.5 -4M0 -14v-4M8 -13l1.5 -4M15 -9l3 -4',ink,2.6);
 const puzzle=path('M-21 12V0 Q-13 4 -13 -2Q-13 -8 -21 -5V-15H-11 Q-15 -23 -8 -23Q-2 -23 -5 -15H4V-5Q-3 -9 -3 -2Q-3 3 4 0V12H-5Q-2 4 -8 4Q-14 4 -11 12Z','#fff2ca',ink,2.4,'transform="translate(-1 1) scale(.87)"')+
 path('M6 -17H13 Q13 -24 18 -21Q21 -19 18 -16H24V-9Q17 -11 18 -6Q18 -2 24 -4V2H17 Q18 -4 13 -4Q9 -4 10 2H6V-4Q1 -2 1 -7Q1 -11 6 -10Z','#e6ac67',ink,2.4,'transform="translate(1 -3) rotate(17 14 -8) scale(.86)"')+
 path('M11 18L6 13L1 11Q-3 9 -1 6 Q0 4 4 6L7 7L2 -1Q0 -5 3 -6Q5 -7 7 -4L11 1Q12 -3 16 0Q19 -1 20 2Q23 1 24 5L25 11L26 14L17 20Z','#fff4d2',ink,2.2,'transform="translate(-3 -1)"');
 const badge=box(-34,-25,68,54,11,paper,paper,10)+box(-34,-23,68,54,11,'#b27540',edge,2.4)+box(-34,-25,68,51,11,url('maple'),edge,2.4)+box(-31,-22,62,45,9,url('wood'),'#ffe8b1',1.7);
 const latch=box(196,-33,27,66,8,paper,paper,13)+box(198,-30,25,60,7,url('brass'),edge,2.2)+box(215,-14,14,28,5,url('brass'),edge,2.5);
 const chip=box(-214,-212,428,428,36,'#d4b38e','#b78657',1.4)+box(-214,-215,428,428,36,paper);
 const frame=box(-206,-205,412,413,29,url('side'),'#854d27',2.7)+box(-206,-208,412,410,29,url('maple'),'#8c4f28',2.8)+box(-203,-206,406,405,26,'none','#ffdf9f',2.3)+
 box(-204,-206,408,407,27,url('wood'))+
 path('M-204 -180L-188 -166V166L-204 179ZM204 -180L188 -166V166L204 179Z',url('vertical'))+
 line('M-197 -199L-179 -181M197 -199L179 -181M-198 193L-179 174M198 193L179 174','#ae6a38',2.1,'opacity=".55"')+
 line('M-198 -197L-180 -179M198 -197L180 -179M-195 195L-176 176M195 195L176 176','#ffe1ab',2,'opacity=".7"')+
 box(-189,-191,378,380,21,'#b57040','#99582e',2.3)+
 box(-186,-186,372,372,17,url('accent'),'#a44229',2.3)+
 box(-183,-183,366,366,15,'none','#ffb18e',2)+
 box(-177.5,-178,355,356,13,'#db8664','#bd593a',1.9);
 const screw=[-1,1].map(a=>[-1,1].map(b=>pin(a*195,b*193-3,3.6)).join('')).join('');
 const body=`<g ${shadow('bigShade')}><g transform="scale(${side} 1)">${latch}</g>${chip}${frame}${screw}</g>`;
 return body+g(badge+g(isRight?puzzle:eye,0,1,.96),0,-207,1,shadow('shade'));
}
function hinge(){
 return `<g ${shadow('tiny')}>`+
 box(-22,-29,44,58,5,'#955521','#824822',2)+box(-22,-30,44,57,5,url('brass'),'#915425',1.8)+
 box(-19,-27,38,51,4,'none','#ffe6a2',1.3)+
 [-1,1].map(s=>pin(s*14,-18,4.1)+pin(s*14,15,4.1)).join('')+
 [-31,-10,10].map(y=>box(-5.5,y,11,20,2,url('brass'),'#8e5124',1.7)).join('')+'</g>';
}
function cells(n){
 let surface=box(-176,-176,352,352,12,'#FCF8F0');
 const step=span/n;
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
    if((r+c)%2)surface+=box(-176+c*step,-176+r*step,step+.1,step+.1,0,'#f2e9da');
 }
 return `<g clip-path="url(#boardClip)">${surface}${box(-176,-176,352,352,12,'#ffcf81','none',0,'opacity=".088"')}${box(-176,-176,352,352,12,'none','#ac6e3a',6,'opacity=".16"')}${line('M-176 -161Q-176 -176 -162 -176H162Q176 -176 176 -161','#925123',8,'opacity=".13"')}</g>`;
}
const SHAPES=[
 'M0 -42 A42 42 0 1 0 0 42 A42 42 0 1 0 0 -42Z',
 'M-30 -39H30 Q39 -39 39 -30V30Q39 39 30 39H-30Q-39 39 -39 30V-30Q-39 -39 -30 -39Z',
 'M-6 -36 Q0 -47 6 -36 L42 26 Q48 37 35 37 H-35Q-48 37 -42 26Z',
 'M0 39 C-7 37 -44 11 -44 -13 C-44 -39 -17 -48 0 -30 C17 -48 44 -39 44 -13 C44 11 7 37 0 39Z'
];
const glints=[
 'M-28 -15Q-21 -29 -7 -31M1 -32H4',
 'M-30 -10V-23Q-30 -30 -24 -30H-9 M0 -30H6',
 'M-26 16L-5 -20M-30 23L-29 22',
 'M-33 -12Q-33 -25 -21 -27 M-14 -26L-12 -25'
];
function makeStamps(){
 defs(`<clipPath id="boardClip">${box(-176,-176,352,352,12,'#fff')}</clipPath>`);
 for(let s=0;s<4;s++){
   const d=SHAPES[s];
   const stamp=path(d,'#a56835','#864d29',3,'transform="translate(0 5)"')+path(d,url('woodShape'),'#91572e',3.5)+path(d,url('wood'))+path(d,'none','#fff1c8',3.4,'transform="scale(.91)"')+line(glints[s],'#fff3cd',3);
   defs(`<g id="stamp${s}" ${shadow('shade')}>${stamp}</g>`);
   for(let c=0;c<4;c++){
     const p=paints[c];
     const backing=path(d,'#c39058','#8a522a',14,'transform="translate(0 3.8)"')+path(d,'#fff7e7','#ccae89',15)+path(d,'#fff8e7','#fff8e7',13);
     const face=path(d,p[3],p[4],3.7)+path(d,url('paint'+c),'none',0,'transform="translate(0 -1) scale(.955)"')+
       (c===3?path(d,url('greenLines'),'none',0,'transform="scale(.95)"'):'')+
       path(d,'none',p[0],2.6,'transform="translate(0 -1.8) scale(.906)" opacity=".64"')+
       line(glints[s],'#fff8d9',3.2,'opacity=".54"');
     defs(`<g id="piece${encode(c,s)}" ${shadow('shade')}>${backing}${face}</g>`);
   }
 }
}
function center(i,n){const step=span/n;return [((i%n)+.5)*step-176,(Math.floor(i/n)+.5)*step-176]}
function magnet(v,n,pop=false){
 if(!v)return '';
 return `<g class="${pop?'magnetPop':'magnet'}">${use('piece'+v,0,-2,span/n*.00825)}</g>`;
}
function description(i,n,v){
 return `${Math.floor(i/n)+1} 排 ${i%n+1} 列，${v?COLOR_NAMES[colorOf(v)]+SHAPE_NAMES[shapeOf(v)]:'空白'}`;
}
function renderBoards(){
 const n=game.n, step=span/n;
 const labels=[];
 let left='',right=cells(n);
 game.target.forEach((v,i)=>{
   const [x,y]=center(i,n);
   if(v){left+=g(magnet(v,n),x,y);labels.push(description(i,n,v))}
   right+=g(btn('cell'+i,description(i,n,game.placed[i]),`<g id="put${i}">${magnet(game.placed[i],n)}</g>`,-step/2,-step/2,step,step,6,`data-cell="${i}"`),x,y);
 });
 $('left').setAttribute('aria-label','參考圖，'+labels.join('。'));
 $('sample').innerHTML=cells(n)+`<g class="reveal">${left}</g>`; $('answer').innerHTML=right;
}



function hedgehog(){
 const brown='#6e371e', chestnut='#814221', cocoa='#552916';
 const spikes=`M-79 -48 L-86 -50 L-78 -58 L-84 -62 L-72 -74 L-73 -91 L-58 -91 L-62 -110
 L-49 -103 Q-50 -117 -41 -125L-35 -115 Q-30 -129 -22 -133L-22 -119 Q-7 -136 6 -136L2 -124
 Q15 -134 29 -132L22 -122 Q36 -128 49 -122L41 -116Q60 -119 71 -111L57 -106
 Q73 -103 83 -96L71 -92 Q86 -89 95 -79L82 -76Q98 -71 103 -60L91 -61
 Q105 -50 108 -38L98 -42 Q110 -32 111 -20L101 -24Q114 -10 115 0L105 -4
 Q114 5 116 20L105 13Q114 29 115 40L104 33Q109 45 106 56L98 49Q99 61 96 69L89 63
 Q84 77 77 79L74 71 Q69 82 57 85L43 66L-56 54Q-77 35 -80 13L-72 18L-85 0L-78 1Z`;
 const face=`M-7 -84 Q22 -102 48 -84 Q64 -78 65 -63 Q66 -42 74 -29L69 -30L73 -20L67 -22
 Q68 -1 46 10 Q19 23 -18 16 Q-54 13 -71 -4 Q-81 -13 -79 -24 L-85 -22 L-81 -32 L-85 -31
 Q-79 -39 -78 -49 Q-77 -68 -62 -80 Q-44 -99 -19 -88 L-24 -94Z`;
 const body='M-32 -6Q-49 -8 -55 26Q-61 58 -46 72Q-29 87 7 85 Q42 85 52 65Q65 35 45 -3Z';
 const arm='M-34 13 Q-51 27 -73 14 Q-94 2 -104 -15 Q-108 -21 -113 -23 Q-120 -26 -119 -31 Q-118 -34 -113 -32 Q-122 -40 -117 -44Q-114 -47 -108 -39 Q-112 -49 -106 -49 Q-102 -49 -100 -40 Q-97 -50 -93 -47Q-90 -46 -92 -36 L-83 -26 Q-62 -12 -44 -10 Q-32 -6 -34 13Z';
 const apron='M-42 0Q-10 7 27 2L48 -1 Q49 26 65 19L62 65Q15 83 -56 62 Q-51 37 -48 15Z';
 const foot='M-44 63Q-38 71 -36 80Q-46 81 -46 88Q-42 95 -23 90Q-11 86 -13 72Z';
 const foot2='M12 70L20 82 Q10 86 13 91Q17 98 32 94Q47 91 46 72Z';
 const stump='M-83 94 Q-80 111 -94 130 Q-98 137 -82 137H95Q103 136 94 125L87 115L108 99Q111 95 106 90Q103 87 99 90L84 96L83 88Z';
 const vein='#7c3f21';
 const stumpArt=path(stump,paper,paper,14)+oval(0,90,84,23,paper,paper,12)+path(stump,url('side'),vein,3)+
 path('M-69 99L-60 122L-62 132L-49 108M-16 109L-23 132H-17L-9 113 M30 113L29 133L43 108M67 103L83 132L79 119L85 104','#f7b562','none',0,'opacity=".6"')+
 line('M-58 104L-63 126L-61 130M-40 103L-41 114M-9 110L-15 123L-13 136 M12 114L18 127 M45 105L39 126 L39 132 M82 99Q78 110 89 121',vein,2.1)+
 oval(104,96,4.5,7,'#ecb872',vein,2,'transform="rotate(-30 104 96)"')+
 oval(0,90,83,23,url('maple'),vein,3)+oval(0,90,77,19,'none','#fff0b1',1.8)+
 oval(-2,90,66,15,'none','#b87b43',1.5)+oval(1,89,54,12,'none','#ce9555',1.5)+oval(2,90,32,8,'none','#c98e4a',1.5)+oval(0,87,52,12,'#7e401b','none',0,'opacity=".38"');
 const furTufts=[
 [-48,-104,-24],[-34,-111,0],[-19,-113,26],[1,-114,34],[20,-109,50],[36,-106,64],[54,-98,68],[68,-88,78],
 [77,-71,95],[87,-54,112],[92,-35,114],[92,-18,118],[95,-3,122],[94,15,127],[92,32,132],[88,46,166],
 [-34,-102,-20],[-16,-101,8],[4,-103,29],[22,-101,50],[72,-52,117],[80,-33,122],[81,-13,131],[80,0,126],[77,18,128],[73,35,149],[71,56,172]
 ].map(([x,y,a],i)=>g(`<g transform="rotate(${a})">`+path('M-3 6 Q-6 -4 1 -15 Q-1 -7 4 6 L0 2Z',i%4===2?'#ffd08a':'#e4985e')+line('M6 3Q2 -6 5 -12','#79381a',1.8)+'</g>',x,y,(i%3)*.1+.72)).join('');
 const ear=oval(0,0,15,18,'#efbb84',brown,2.8)+oval(0,1,10.7,13.7,'#ffdb9e')+path('M-10 6Q-14 -8 -5 -11 Q8 -15 10 6 Q4 1 1 6 L-2 1L-3 7Z','#cf8057')+line('M-10 -1Q-9 -12 -2 -11Q5 -11 7 -7','#9b4927',2);
 const buttonEye=(x,y)=>g(oval(0,0,7.1,9.4,url('eye'),cocoa,1.2)+oval(-2,-3,2.4,2.8,'#fff8db')+circ(2,4,1,'#ffda9d'),x,y,1,'transform-origin="center"');
 const paw=path(arm,paper,paper,13)+path(arm,url('paws'),brown,2.7)+path('M-112 -31 Q-100 -40 -96 -33 L-91 -26 Q-94 -23 -97 -19 Q-106 -31 -112 -31','#e69b7a')+line('M-90 -18 Q-79 -6 -70 -4','#ffe7b0',3);
 const belly=path(body,url('paws'),brown,3)+path(foot,'#d59762',brown,2.7)+path(foot2,'#da9f69',brown,2.7)+line('M-38 89Q-39 86 -35 85 M-31 91Q-33 87 -28 85 M19 93Q17 90 22 88 M26 94Q24 90 29 89',brown,1.7);
 const dress=path(apron,url('apron'),'#594624',2.7)+line('M-47 57Q5 74 55 60','#50733c',1.7,'stroke-dasharray="3 4"')+path('M-34 22Q-16 27 16 25L14 40 Q10 57 -12 55 Q-34 54 -34 38Z','#a4ca78','#4d6633',2)+line('M-29 28Q-7 32 10 30 M-29 34Q-31 48 -16 50 Q5 54 10 37','#698549',1.5,'stroke-dasharray="3 4"')+
 g(path('M-8 -2Q-11 7 0 11Q11 7 8 -2','#b97436',chestnut,1.7)+box(-10,-6,20,6,3,'#81512c',chestnut,1.6)+line('M0 -7Q0 -11 4 -11',chestnut,2)+line('M-5 2L-3 5','#ffe197',1.6),-9,40,.85,'')+
 path('M33 -8Q68 -10 88 34Q91 43 86 43L82 40Q84 50 78 45Q77 53 69 44Q60 36 56 35Q34 30 31 14Z',url('paws'),brown,2.7)+
 path('M74 28Q82 21 88 39Q88 43 84 39L80 36L80 42L77 39L75 44L67 37Z','#eaa579')+
 [-41,32].map(x=>g(path('M-1 -18 Q-8 -11 -9 13Q-5 19 2 15Q2 -6 10 -14Z','#84ad58','#584321',2.4)+circ(-3,10,2.8,'#ffdd84','#76522c',1.2),x,-2)).join('');
 const happy=path('M-35 -24 Q-20 -19 -5 -25 Q-13 -5 -24 -8Q-31 -10 -35 -24Z','#803922',cocoa,2.2)+path('M-29 -14Q-21 -19 -14 -14 Q-24 -4 -29 -14','#fa9281')+line('M-20 -30Q-26 -19 -37 -25 M-20 -30 Q-15 -19 -4 -26',cocoa,2.5);
 const features=path(face,url('creamFur'),brown,2.6)+
 line('M-51 -68Q-47 -73 -41 -71 M10 -71Q16 -73 20 -67','#9f623e',2.4)+
 oval(-62,-33,12,8.5,url('cheek'),'none',0,'opacity=".76"')+oval(36,-30,14,10,url('cheek'),'none',0,'opacity=".82"')+
 line('M-67 -31L-64 -35M-61 -31L-58 -35M31 -29L34 -33M38 -28L41 -32','#e88868',1.8)+
 `<g class="openEyes">${buttonEye(-48,-46)}${buttonEye(17,-45)}</g>`+
 `<g class="closedEyes">${line('M-55 -45Q-48 -39 -41 -45 M10 -45Q17 -39 24 -45',cocoa,3.7)}</g>`+
 `<g class="winEyes">${line('M-55 -43Q-49 -55 -40 -43 M10 -43Q17 -55 25 -43',cocoa,4.4)}</g>`+
 oval(-21,-29,21,14,'#ffedc8','none',0,'opacity=".72"')+happy+
 path('M-31 -36Q-30 -42 -20 -41Q-9 -41 -10 -35Q-11 -30 -20 -29Q-29 -30 -31 -36Z',url('eye'),cocoa,1.6)+oval(-24,-38,4,1.5,'#ffe3bc');
 const outline=path(spikes,paper,paper,15)+path(body,paper,paper,15)+oval(-66,-81,16,18,paper,paper,15);
 const hog=outline+path(spikes,url('fur'),brown,3.2)+furTufts+`<g id="arm">${paw}</g>`+belly+dress+
 `<g transform="translate(-65 -80) rotate(-32)">${ear}</g><g transform="translate(52 -80) rotate(27)">${ear}</g>`+features;
 $('mascot').innerHTML=`<g ${shadow('shade')}>${stumpArt}<g id="toy">${hog}</g></g>`+
 spark(-111,-88,.94)+spark(128,-67,.72,-1.3)+spark(127,45,.9,-2)+
 `<g class="onlyWin">${star(-114,-127,.88)}${star(115,-115,.9)}${spark(-118,30,1.45,-.5)}</g>`+
 `<ellipse id="pet" cx="0" cy="-11" rx="102" ry="126" fill="transparent" style="cursor:pointer"/>`;
}



function drawTray(){
 const colors=game.colors,shapes=game.shapes;
 const nc=colors.length,ns=shapes.length;
 const gap=nc+ns<=4?101:nc+ns<=6?94:80;
 const width=164+gap*(nc+ns),start=-width/2;
 const face=`<g ${shadow('bigShade')}>`+box(start-5,-52,width+10,110,24,paper)+box(start,-47,width,100,20,url('side'),edge,2.6)+box(start,-47,width,95,19,url('honey'),edge,2.3)+box(start+3,-44,width-6,88,16,url('wood'),'#ffe0ad',2)+box(start+12,-38,94,78,13,'#ae6835','#8f5029',2.3)+box(start+14,-33,90,72,12,url('surface'),'#ce9259',1.8)+
 box(start+17,-30,84,66,10,'none','#ffe7b7',2.1)+'</g>';
 const divider=x=>line(`M${x+2} -34V35`,'#ffe3b9',3.4)+line(`M${x} -34V35`,'#ac6a38',3.2);
 const sep=start+132+nc*gap;
 let html=face+divider(start+118)+divider(sep+5)+g('<g id="preview" role="img"></g>',start+59,0);
 const button=(value,kind,x,shape)=>{
   const p=paints[value];
   const disc=circ(0,2,31,'#ffdd9f')+circ(0,0,31,'#bd7f48','#8b502b',2)+circ(0,0,28,'#fff6db')+circ(0,1,24,url('dish'+value),p[4],1.9)+
    oval(-5,-11,11,5,p[0],'none',0,'opacity=".76" transform="rotate(-30 -5 -11)"')+
    oval(-9,-11,6,3,'#fff8e8','none',0,'opacity=".82" transform="rotate(-35 -9 -11)"')+circ(1,-15,2.2,'#fff4dd')+line('M-11 18Q0 24 14 16',p[0],1.6,'opacity=".65"');
   const ring=shape?path(SHAPES[value],'#ffe17b','#c27a1c',25,'transform="scale(.69)"')+path(SHAPES[value],'#ffce43','#ffbb25',21,'transform="scale(.69)"')+path(SHAPES[value],'#fff2a5','#fff8c4',13,'transform="scale(.69)"'):circ(0,0,37,'#fff2b2','#af6b20',2)+circ(0,0,35,'#ffec91','#ffbb1c',3);
   const decor=`<g id="on${kind}${value}">${circ(0,0,51,url('shine'))}${ring}</g>`;
   const key=shape?use('stamp'+value,0,-1,.69):disc;
   const h=shape?path(SHAPES[value],'none','#fff9ac',6,'transform="scale(.89)" stroke-dasharray="7 9"'):circ(0,0,38,'none','#fffcc3',5,'stroke-dasharray="5 8"');
   return g(btn(kind+value,(shape?SHAPE_NAMES:COLOR_NAMES)[value],decor+`<g class="tapIcon">${key}</g><g id="want${kind}${value}" visibility="hidden" class="pulse">${h}</g>`,-gap/2,-42,gap,86,16,`data-${kind}="${value}"`),x,0);
 };
 colors.forEach((c,i)=>html+=button(c,'color',start+129+(i+.5)*gap,false));
 shapes.forEach((s,i)=>html+=button(s,'shape',sep+15+(i+.5)*gap,true));
 $('tray').innerHTML=html;
 $('tray').dataset.width=width;
 refreshTray();
}
function refreshTray(pop=false){
 const v=encode(game.c,game.s);
 $('preview').innerHTML=`<g class="${pop?'magnetPop':'magnet'}">${use('piece'+v,0,0,.637)}</g>`;
 $('preview').setAttribute('aria-label','目前選擇'+COLOR_NAMES[game.c]+SHAPE_NAMES[game.s]);
 for(const [kind,list,val] of [['color',game.colors,game.c],['shape',game.shapes,game.s]]){
   list.forEach(i=>{
     $(kind+i).setAttribute('aria-pressed',String(i===val));
     $('on'+kind+i).setAttribute('visibility',i===val?'visible':'hidden');
   });
 }
}
function makeBubble(){
 const d='M-111 -37H111 Q141 -37 141 -9V7Q141 33 111 33H-56 Q-63 47 -47 61 Q-86 55 -89 33 H-111 Q-141 33 -141 7V-10Q-141 -37 -111 -37Z';
 $('speech').innerHTML=`<g ${shadow('shade')}>${path(d,paper,paper,15)}${path(d,url('light'),edge,2.8)}${path(d,url('wood'),'none',0,'opacity=".32"')}</g><g id="phrase"></g>`;
}
function makeCounter(){
 $('counter').innerHTML=`<g ${shadow('shade')}>`+
 box(-130,-21,260,46,23,paper,paper,4)+
 box(-126,-18,252,39,19,url('honey'),edge,2.2)+box(-125,-17,250,37,18,url('wood'))+
 box(-108,-10,148,23,11.5,'#9d5c32','#ffdf9d',2)+
 box(-106,-6,144,18,9,'#bf8150')+
 `<clipPath id="pClip">${box(-106,-8,144,19,9,'white')}</clipPath><g clip-path="url(#pClip)">`+
 box(-106,-8,0,19,9,url('gold'),'none',0,'id="progressFill"')+'</g>'+
 star(-106,-1,1.55)+box(51,-12,68,27,13,'#fff2d4','#bd7d46',1.65)+
 '<g id="countLabel"></g></g>';
}
function showProgress(){
 const matches=game.target.reduce((sum,v,i)=>sum+Number(!!v&&v===game.placed[i]),0);
 const count=game.count;
 $('progressFill').setAttribute('width',matches?Math.round(144*matches/count):0);
 $('countLabel').innerHTML=txt(matches+' / '+count,85,.5,19,chocolate,.9);
 $('counter').setAttribute('aria-label',`已配對 ${matches} 顆，共 ${count} 顆`);
}
function changeButton(){
 const won=game.won;
 const icon=won?star(-71,-2,1.19):
 line('M-89 -12H-85 C-73 -12 -71 10 -59 10H-54 M-89 10H-85Q-80 10 -76 4M-68 -7Q-65 -12 -57 -12 H-54 M-60 -18L-54 -12L-60 -6 M-60 4L-54 10L-60 16','#fff7d9',4.8);
 const face=box(-130,-38,260,81,35,paper,paper,5)+box(-125,-33,250,72,30,won?'#9f5425':'#456530',won?edge:'#414e28',2.5)+
 box(-125,-34,250,66,29,won?url('gold'):url('green'),won?'#aa6128':'#49622e',2.5)+
 box(-121,-30,242,57,25,'none',won?'#ffef9a':'#c0e591',2.3)+
 line('M-108 -19Q-103 -25 -92 -25H23',won?'#fff9c5':'#e4f4ae',2,'opacity=".73"')+
 icon+txt(won?'下一題':'換一題',23,0,31,won?'#ab6025':'#537c34',2,'letter-spacing="5"')+txt(won?'下一題':'換一題',23,-3,31,won?chocolate:'#fff9df',1.5,'letter-spacing="5"');
 $('change').innerHTML=btn('next',won?'下一題':'換一題',`<g class="press" ${shadow('bigShade')}><g id="nextFace">${face}</g></g>`,-132,-40,264,84,34);
}



let audio,master,noise,muted=false;
try{muted=KPBStorage('wooden-magnet-board').get('wood-magnets.mute')==='1'}catch{}
function wakeSound(){
 if(muted)return;
 try{
   if(!audio){
     const AC=window.AudioContext||window.webkitAudioContext;
     if(!AC)return;
     audio=new AC();
     master=audio.createGain();master.gain.value=.62;master.connect(audio.destination);
     noise=audio.createBuffer(1,Math.ceil(.035*audio.sampleRate),audio.sampleRate);
     const data=noise.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**4;
   }
   if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function note(freq,len=.24,amp=.2,delay=0,end=freq,type='sine'){
 if(!audio||!master||muted)return;
 const t=audio.currentTime+delay, o=audio.createOscillator(),g=audio.createGain();
 o.type=type;
 o.frequency.setValueAtTime(freq,t);
 o.frequency.exponentialRampToValueAtTime(end,t+len*.66);
 g.gain.setValueAtTime(.0001,t);
 g.gain.linearRampToValueAtTime(amp,t+.005);
 g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.02);
}
function mallet(f,d=0,a=.175,len=.35){
 note(f,len,a,d);note(f*3.01,.09,a*.18,d);note(f*2,.13,a*.2,d);
}
function playSound(kind){
 if(muted||!audio||!master)return;
 switch(kind){
  case 'place':{
    note(260,.15,.27,0,180,'triangle');note(690,.078,.13,0,470);
    const click=audio.createBufferSource(),flt=audio.createBiquadFilter(),g=audio.createGain();
    click.buffer=noise;flt.type='lowpass';flt.frequency.value=3200;g.gain.value=.32;
    click.connect(flt);flt.connect(g);g.connect(master);click.start();break;
  }
  case 'remove':note(175,.18,.28,0,105);note(330,.092,.12,0,225);break;
  case 'color':mallet(523.25+game.c*57);break;
  case 'shape':mallet(660+game.s*41);break;
  case 'hint':mallet(880,0,.13);mallet(1174.66,.105,.12,.52);break;
  case 'win':[523.25,659.26,784,1046.5].forEach((f,i)=>mallet(f,.09+i*.135,.226,.61));break;
  case 'reset':mallet(392);mallet(262,.1);break;
  case 'pet':note(468,.135,.14,0,750);note(655,.17,.12,.11,860);break;
  default:mallet(587);mallet(784,.09,.15);
 }
}
function renderSound(){
 $('sound').setAttribute('aria-pressed',String(!muted));
 $('soundWaves').style.display=muted?'none':'';
 $('soundOff').style.display=muted?'':'none';
 if(master)master.gain.value=muted?0:.62;
}
const roof=$('confetti'), ctx=roof.getContext('2d');
let confettiTimer;
function stopConfetti(){
 cancelAnimationFrame(confettiTimer);
 ctx.clearRect(0,0,roof.width,roof.height);
}
function celebrate(){
 stopConfetti();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const w=roof.clientWidth,h=roof.clientHeight;
 const scale=Math.min(devicePixelRatio||1,2);
 roof.width=w*scale;roof.height=h*scale;
 const colors=['#ffba28','#ec7257','#519dcc','#9ecc62','#ffedac','#fff5dc'];
 const r=Math.min(w,h)/710;
 const bits=Array.from({length:100},(_,i)=>({
   x:w*(i%2?.19:.81),y:h*.62,dx:(i%2?1:-1)*(Math.random()-.24)*w*.65,
   dy:-h*(.55+Math.random()*1.06),color:colors[i%6],angle:Math.random()*6,speed:Math.random()*9+5,
   sz:r*(7+8*Math.random()),round:i%3===1
 }));
 const start=performance.now();
 function frame(time){
   const t=(time-start)/1000;
   ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
   if(t>2.6)return;
   for(const b of bits){
     ctx.save();ctx.translate(b.x+b.dx*t+10*Math.sin(t*5+b.angle),b.y+b.dy*t+h*.83*t*t);
     ctx.rotate(b.angle+t*b.speed);ctx.fillStyle=b.color;
     const l=b.sz;
     if(b.round){ctx.beginPath();ctx.arc(0,0,l*.31,0,Math.PI*2);ctx.fill()}
     else ctx.fillRect(-l/2,-l/4,l,Math.cos(b.angle+t*8)*l*.6);
     ctx.restore();
   }
   confettiTimer=requestAnimationFrame(frame);
 }
 confettiTimer=requestAnimationFrame(frame);
}



const DIFFS=['easy','normal','hard'];
const store=KPBStorage('wooden-magnet-board');
function readMode(){
 try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}
 return 0;
}
function persistMode(){try{store.set('diff',DIFFS[mode])}catch{}}
let mode=readMode(),game=null,layout='',hintTimer,petTimer,resetState,progressFrame,allowNextAt=0;
const sessions=[],pools=MODES.map((_,i)=>createPool(i,(Date.now()^Math.round(Math.random()*1e9))|0));
function newGame(demo=false){
 const target=pools[mode](demo?preset(example):null),n=MODES[mode].size;
 const occupied=target.filter(Boolean);
 const types=decode=>[...new Set(occupied.map(decode))].sort((a,b)=>a-b);
 const colors=types(colorOf),shapes=types(shapeOf);
 return {n,target,placed:new Uint8Array(n*n),count:occupied.length,colors,shapes,
   c:colorOf(occupied[0]),s:shapeOf(occupied[0]),won:false};
}
function placeGroup(id,x,y,s=1,rot=0){
 $(id).setAttribute('transform',`translate(${x} ${y}) rotate(${rot}) scale(${s})`);
}
function promptText(){
 const extra=!game.won&&game.target.every((v,i)=>!v||game.placed[i]===v);
 const message=game.won?'好棒，拼對了！':extra?'再點一次，拿起來！':(layout==='tall'?'看上面，排在下面！':'看左邊，排在右邊！');
 $('phrase').innerHTML=txt(message,4,-3,game.won?29:25,chocolate,1.6);
}
function layoutGame(){
 const ratio=$('game').clientWidth/Math.max(1,$('game').clientHeight);
 const nextLayout=ratio>=1.24?'wide':ratio>=.655?'square':'tall';
 const trayWidth=Number($('tray').dataset.width);
 const view=(w,h)=>$('stage').setAttribute('viewBox',`0 0 ${w} ${h}`);
 if(nextLayout==='wide'){
   const h=Math.min(937,Math.max(720,1280/ratio)), extra=h-720;
   view(1280,h);
   const mid=351+extra*.52,btm=642+extra*.88;
   placeGroup('ribbon',232,63+extra*.17,.95);
   placeGroup('modes',689,64+extra*.17);
   placeGroup('controls',1091,58+extra*.17);
   placeGroup('left',260,mid);placeGroup('right',700,mid);
   placeGroup('bridges',480,mid);
   placeGroup('tray',480,btm,1.038);
   placeGroup('speech',1092,189+extra*.41);
   placeGroup('mascot',1094,398+extra*.52,.975+extra*.00045);
   placeGroup('counter',1092,mid+194+extra*.08);
   placeGroup('change',1091,btm);
 } else if(nextLayout==='square'){
   const h=Math.max(975,Math.min(1380,960/ratio)),e=h-975;
   view(960,h);
   placeGroup('ribbon',244,66+e*.12,1);
   placeGroup('controls',746,58+e*.12,1.12);
   placeGroup('modes',480,162+e*.22,1.06+e*.00038);
   const mid=453+e*.38;
   placeGroup('left',260,mid);placeGroup('right',700,mid);placeGroup('bridges',480,mid);
   placeGroup('tray',480,mid+293+e*.115,1.07);
   const sy=893+e*.725;
   placeGroup('mascot',154,sy,.50+e*.00148);
   placeGroup('speech',435,sy-38-e*.06,1.03);
   placeGroup('counter',435,sy+43+e*.06,1.02);
   placeGroup('change',778,sy,1.10);
 } else {
   const h=Math.max(1156,Math.min(1460,656/ratio)),e=h-1156;
   view(656,h);
   const cy=360+e*.48;
   placeGroup('ribbon',179,58+e*.13,.769);
   placeGroup('controls',503,52+e*.13,.935);
   placeGroup('left',235,cy);placeGroup('right',235,cy+455);
   placeGroup('bridges',235,cy+227,1,90);
   placeGroup('tray',328,cy+724+e*.29,Math.min(1.16,626/trayWidth));
   placeGroup('speech',552,cy-155,.66);
   placeGroup('mascot',552,cy-2,.662);
   placeGroup('counter',552,cy+98,.738);
   placeGroup('modes',552,cy+328,1.2);
   placeGroup('change',552,cy+562,.728);
 }
 if(layout!==nextLayout){layout=nextLayout;renderModes()}
 promptText();
}
function resetHint(){
 clearTimeout(hintTimer);
 $('hintLayer').innerHTML='';
 for(const el of document.querySelectorAll('[id^="want"]')) el.setAttribute('visibility','hidden');
}
function showHint(){
 if(game.won)return;
 resetHint();
 const i=findHint(game.target,game.placed);
 if(i<0)return;
 const target=game.target[i],v=target||game.placed[i],size=span/game.n;
 const c=colorOf(v),s=shapeOf(v),d=SHAPES[s];
 const [x,y]=center(i,game.n);
 let hint='';
 if(target){
   hint=circ(0,0,60,url('shine'))+path(d,paints[c][1],'#fffcda',10,'opacity=".85"')+
     path(d,paints[c][2],paints[c][4],3,'fill-opacity=".55" stroke-dasharray="6 7"')+
     path(d,'none','white',3.4,'transform="scale(.87)" stroke-dasharray="7 8"');
   if(game.placed[i])hint=box(-57,-57,114,114,9,'#fff4e1')+hint;
 } else {
   hint=path(d,'none','#ffbb1a',6,'transform="scale(1.18)"')+
     path(d,'none','#fffcdf',4,'transform="scale(1.18)" stroke-dasharray="7 6"')+
     path('M12 12C6 11 1 16 1 20L1 27L-4 23Q-12 19 -13 25L-4 43Q-1 49 8 51L25 51Q36 46 36 35V23Q33 15 27 19Q23 14 17 17L15 7Q11 0 7 5V22Z','#ffdfad',ink,2.4,'transform="translate(13 4)"');
 }
 $('hintLayer').innerHTML=g(`<g class="hintCell"><g class="pulse">${hint}</g></g>`,x,y,size*.0081);
 $('wantcolor'+c).setAttribute('visibility','visible');
 $('wantshape'+s).setAttribute('visibility','visible');
 $('status').textContent=(target?'放上':'再點一次拿起')+description(i,game.n,v);
 playSound('hint');
 hintTimer=setTimeout(resetHint,2000);
}
function refreshWin(){
 $('stage').classList.toggle('won',game.won);
 for(const button of document.querySelectorAll('[data-cell],#hint,#reset,[data-color],[data-shape]')){
   button.setAttribute('aria-disabled',String(game.won));
   button.setAttribute('tabindex',game.won?'-1':'0');
 }
 promptText();
 changeButton();
 showProgress();
}
function win(){
 game.won=true;
 cancelReset();
 allowNextAt=performance.now()+480;
 refreshWin();
 let k=0;
 for(const group of [$('sample'),$('answer')]){
   k=0;
   for(const piece of group.querySelectorAll('.magnet, .magnetPop')){
     piece.style.setProperty('--d',(.085*k++)+'s');
     piece.classList.add('victory');
   }
 }
 $('status').textContent='好棒，拼對了！';
 celebrate();playSound('win');
}
function inputCell(i){
 if(game.won||resetState)return;
 resetHint();
 const next=toggle(game.placed[i],encode(game.c,game.s));
 game.placed[i]=next;
 $('put'+i).innerHTML=magnet(next,game.n,true);
 $('cell'+i).setAttribute('aria-label',description(i,game.n,next));
 promptText();showProgress();
 playSound(next?'place':'remove');
 if(sameBoard(game.target,game.placed))win();
}
function loadSession(index,fresh=false){
 cancelReset();resetHint();stopConfetti();
 mode=index;
 if(!sessions[mode]||fresh)sessions[mode]=newGame();
 game=sessions[mode];
 allowNextAt=0;
 renderModes();renderBoards();drawTray();layoutGame();refreshWin();
 $('status').textContent=MODES[mode].name+'，'+game.n+' 乘 '+game.n+'，共 '+game.count+' 顆';
}
function cancelReset(){
 if(!resetState)return;
 const hold=resetState;
 resetState=null;
 clearTimeout(hold.timer);cancelAnimationFrame(progressFrame);
 $('reset').classList.remove('held');
 $('holdArc').setAttribute('opacity',0);
 $('holdArc').setAttribute('stroke-dashoffset',213.63);
 if(hold.id!==-1&&$('reset').hasPointerCapture(hold.id)) $('reset').releasePointerCapture(hold.id);
}
function startReset(id){
 if(game.won||resetState)return;
 const start=performance.now();
 resetState={id,start};
 $('reset').classList.add('held');
 $('holdArc').setAttribute('opacity',1);
 function tick(){
   if(!resetState)return;
   const pct=Math.min((performance.now()-start)/800,1);
   $('holdArc').setAttribute('stroke-dashoffset',213.63*(1-pct));
   if(pct<1)progressFrame=requestAnimationFrame(tick);
 }
 tick();
 resetState.timer=setTimeout(finishReset,800);
}
function finishReset(){
 if(!resetState)return;
 cancelReset();resetHint();
 game.placed.fill(0);
 renderBoards();promptText();showProgress();playSound('reset');
 $('status').textContent='已重置';
}
function action(el){
 if(!el||el.getAttribute('aria-disabled')==='true'||resetState)return;
 const id=el.id;
 if(id==='reset')return;
 if(id==='sound'){
   muted=!muted;
   try{KPBStorage('wooden-magnet-board').set('wood-magnets.mute',muted?'1':'0')}catch{}
   wakeSound();renderSound();if(!muted)playSound('shape');return;
 }
 if(id==='hint')return showHint();
 if(id==='next'){
   if(performance.now()<allowNextAt)return;
   loadSession(mode,true);playSound('new');return;
 }
 if(id==='diff'){window.KPBDiffPicker?.open();return}
 if(el.hasAttribute('data-cell'))return inputCell(Number(el.dataset.cell));
 if('shape' in el.dataset||'color' in el.dataset){
   if('shape' in el.dataset){game.s=Number(el.dataset.shape);playSound('shape')}
   else{game.c=Number(el.dataset.color);playSound('color')}
   refreshTray(true);
 }
}
function bindControls(){
 const stage=$('stage');
 stage.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   wakeSound();
   if(e.target.closest('#reset')&&!game.won&&!resetState){
     e.preventDefault();$('reset').setPointerCapture(e.pointerId);startReset(e.pointerId);
   }
 });
 $('reset').addEventListener('pointermove',e=>{
   if(resetState?.id!==e.pointerId)return;
   const r=$('reset').getBoundingClientRect();
   if(e.clientX<r.left-4||e.clientX>r.right+4||e.clientY<r.top-4||e.clientY>r.bottom+4)cancelReset();
 });
 const release=e=>{
   if(resetState?.id!==e.pointerId)return;
   if(e.type==='pointerup'&&performance.now()-resetState.start>=800)finishReset();
   else cancelReset();
 };
 window.addEventListener('pointerup',release,true);
 window.addEventListener('pointercancel',release,true);
 $('reset').addEventListener('lostpointercapture',release);
 document.addEventListener('visibilitychange',cancelReset);
 window.addEventListener('blur',cancelReset);
 stage.addEventListener('contextmenu',e=>e.preventDefault());
 stage.addEventListener('click',e=>{
   if(e.target.id==='pet'){
     if(game.won)return;
     clearTimeout(petTimer);$('mascot').classList.add('pat');
     petTimer=setTimeout(()=>$('mascot').classList.remove('pat'),500);
     playSound('pet');return;
   }
   action(e.target.closest('.action'));
 });
 stage.addEventListener('keydown',e=>{
   if(e.key!==' '&&e.key!=='Enter')return;
   e.preventDefault();if(e.repeat)return;
   wakeSound();
   const el=e.target.closest('.action');
   if(el?.id==='reset')startReset(-1);
   else if(el){
     action(el);
     if(game.won)$('next').focus();
     else if(el.id==='next')$('cell0').focus();
     else $(el.id)?.focus();
   }
 });
 window.addEventListener('keyup',e=>{
   if((e.key===' '||e.key==='Enter')&&resetState?.id===-1)cancelReset();
 });
 $('reset').addEventListener('blur',()=>{if(resetState?.id===-1) cancelReset()});
 const blink=()=>{if(!document.hidden){
   $('mascot').classList.add('blink');
   setTimeout(()=>$('mascot').classList.remove('blink'),135);
 }setTimeout(blink,3400+Math.random()*3000)};
 setTimeout(blink,3700);
 const resize=()=>{cancelReset();layoutGame()};
 if(window.ResizeObserver)new ResizeObserver(resize).observe($('game'));
 else window.addEventListener('resize',resize);
}
window.runSelfCheck=runSelfCheck;
window.__SELF_CHECK__=runSelfCheck();
prepareArt();makeStamps();drawTitle();renderControls();renderSound();
$('caseLeft').innerHTML=renderCase(false);$('caseRight').innerHTML=renderCase(true);
$('bridges').innerHTML=g(hinge(),0,-108)+g(hinge(),0,108);
hedgehog();makeBubble();makeCounter();
if(mode===0)sessions[0]=newGame(true);
loadSession(mode);bindControls();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{
 const index=DIFFS.indexOf(key);
 if(index>=0&&index!==mode){loadSession(index);persistMode();playSound('new')}
}});
})();
