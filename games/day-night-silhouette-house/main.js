'use strict';
// EASY MODE (H = 3, blocks: B, S1, R, T, D)
const EASY_LEVELS = {
  day: [
    { id: '01', blocks: [{id:'B',p:0,y:0},{id:'S1',p:0,y:1},{id:'T',p:0,y:2},{id:'D',p:1,y:1},{id:'R',p:2,y:0}] },
    { id: '02', blocks: [{id:'B',p:1,y:0},{id:'R',p:0,y:0},{id:'D',p:0,y:2},{id:'S1',p:1,y:1},{id:'T',p:2,y:1}] },
    { id: '03', blocks: [{id:'B',p:0,y:0},{id:'T',p:0,y:1},{id:'S1',p:1,y:1},{id:'D',p:1,y:2},{id:'R',p:2,y:0}] },
    { id: '04', blocks: [{id:'B',p:1,y:0},{id:'R',p:0,y:0},{id:'T',p:0,y:2},{id:'D',p:1,y:1},{id:'S1',p:2,y:1}] },
    { id: '05', blocks: [{id:'B',p:0,y:0},{id:'T',p:0,y:1},{id:'D',p:1,y:1},{id:'S1',p:2,y:0},{id:'R',p:2,y:1}] }
  ],
  night: [
    { id: '01', blocks: [{id:'B',p:0,y:0},{id:'S1',p:0,y:1},{id:'T',p:0,y:2},{id:'R',p:1,y:1},{id:'D',p:2,y:0}] },
    { id: '02', blocks: [{id:'B',p:1,y:0},{id:'R',p:0,y:0},{id:'T',p:0,y:2},{id:'D',p:1,y:1},{id:'S1',p:2,y:1}] },
    { id: '03', blocks: [{id:'B',p:0,y:0},{id:'D',p:0,y:1},{id:'S1',p:1,y:1},{id:'T',p:1,y:2},{id:'R',p:2,y:0}] },
    { id: '04', blocks: [{id:'B',p:1,y:0},{id:'S1',p:0,y:0},{id:'D',p:0,y:1},{id:'T',p:1,y:1},{id:'R',p:2,y:1}] },
    { id: '05', blocks: [{id:'B',p:1,y:0},{id:'R',p:0,y:0},{id:'S1',p:0,y:2},{id:'T',p:1,y:1},{id:'D',p:2,y:1}] } // 2 silhouette-equivalent solutions ([R,S1] or [S1,R])
  ]
};

// HARD MODE (H = 4, blocks: B, S1, S2, R, T, D, C)
const HARD_LEVELS = {
  day: [
    { id: '01', blocks: [{id:'B',p:0,y:0},{id:'S1',p:0,y:1},{id:'T',p:0,y:2},{id:'S2',p:1,y:1},{id:'C',p:1,y:2},{id:'R',p:2,y:0},{id:'D',p:2,y:2}] },
    { id: '02', blocks: [{id:'B',p:1,y:0},{id:'R',p:0,y:0},{id:'C',p:0,y:2},{id:'S1',p:1,y:1},{id:'S2',p:1,y:2},{id:'T',p:1,y:3},{id:'D',p:2,y:1}] },
    { id: '03', blocks: [{id:'S1',p:0,y:0},{id:'S2',p:1,y:0},{id:'B',p:0,y:1},{id:'T',p:0,y:2},{id:'C',p:1,y:2},{id:'R',p:2,y:0},{id:'D',p:2,y:2}] }, // k=1 floating bridge
    { id: '04', blocks: [{id:'R',p:0,y:0},{id:'S1',p:1,y:0},{id:'S2',p:1,y:1},{id:'B',p:0,y:2},{id:'C',p:0,y:3},{id:'T',p:1,y:3},{id:'D',p:2,y:0}] }  // k=2 high bridge
  ],
  night: [
    { id: '01', blocks: [{id:'B',p:0,y:0},{id:'R',p:0,y:1},{id:'T',p:0,y:3},{id:'D',p:1,y:1},{id:'S1',p:2,y:0},{id:'S2',p:2,y:1},{id:'C',p:2,y:2}] },
    { id: '02', blocks: [{id:'S2',p:0,y:0},{id:'R',p:0,y:1},{id:'C',p:0,y:3},{id:'B',p:1,y:0},{id:'S1',p:1,y:1},{id:'T',p:1,y:2},{id:'D',p:2,y:1}] },
    { id: '03', blocks: [{id:'B',p:0,y:0},{id:'S2',p:0,y:1},{id:'D',p:0,y:2},{id:'R',p:1,y:1},{id:'C',p:1,y:3},{id:'S1',p:2,y:0},{id:'T',p:2,y:1}] },
    { id: '04', blocks: [{id:'R',p:0,y:0},{id:'S1',p:0,y:2},{id:'C',p:0,y:3},{id:'B',p:1,y:0},{id:'D',p:1,y:1},{id:'S2',p:2,y:1},{id:'T',p:2,y:2}] }, // 2 silhouette-equivalent solutions ([R,S1] or [S1,R])
    { id: '05', blocks: [{id:'S2',p:0,y:0},{id:'S1',p:1,y:0},{id:'B',p:0,y:1},{id:'C',p:0,y:2},{id:'T',p:1,y:2},{id:'R',p:2,y:0},{id:'D',p:2,y:2}] }, // k=1 floating bridge
    { id: '06', blocks: [{id:'R',p:0,y:0},{id:'T',p:0,y:2},{id:'S1',p:1,y:0},{id:'S2',p:2,y:0},{id:'B',p:1,y:1},{id:'D',p:1,y:2},{id:'C',p:2,y:2}] }, // k=1 floating bridge
    { id: '07', blocks: [{id:'S2',p:0,y:0},{id:'S1',p:0,y:1},{id:'R',p:1,y:0},{id:'B',p:0,y:2},{id:'T',p:0,y:3},{id:'C',p:1,y:3},{id:'D',p:2,y:0}] }, // k=2 high bridge
    { id: '08', blocks: [{id:'D',p:0,y:0},{id:'R',p:1,y:0},{id:'S1',p:2,y:0},{id:'S2',p:2,y:1},{id:'B',p:1,y:2},{id:'T',p:1,y:3},{id:'C',p:2,y:3}] }  // k=2 high bridge
  ]
};


/* The rules work in whole cells. The same legality test drives the solver,
   the live preview, dropping, and finding a reachable hint. */
const kits = [
  {U:112,H:3,ids:['B','S1','R','T','D'],tray:['B','T','R','D','S1'],catalog:EASY_LEVELS},
  {U:92,H:4,ids:['B','S1','S2','R','T','D','C'],tray:['B','S1','T','R','D','S2','C'],catalog:HARD_LEVELS}
];
const labels = { B:'紅拱橋', S1:'黃窗積木', R:'藍色高塔', D:'綠色半圓', T:'橘色屋頂', S2:'粉紅腰身積木', C:'紫色皇冠' };
const tall = id=>id==='R'?2:1;
const span = (id,p)=>id==='B'?[p,p+1]:[p];
const topper = id=>['T','D','C'].includes(id);
const same = (a,b)=>a.id===b.id && a.p===b.p && a.y===b.y;
const cells = a=>span(a.id,a.p).flatMap(p=>Array.from({length:tall(a.id)},(_,i)=>3*(a.y+i)+p));
const token = id=>id==='S1'||id==='R'?'RECT':id;
const byHeight = (a,b)=>a.y-b.y || a.p-b.p;
function getSilhouetteSignature(state) {
  const grid=Array(12).fill('EMPTY');
  for (const a of state) for (const i of cells(a)) grid[i]=token(a.id);
  return grid.join('|');
}
function exactSignature(state) {
  return state.map(a=>a.id+':'+a.p+','+a.y).sort().join('|');
}
function matches(state,target,isNight) {
  const signature=isNight?getSilhouetteSignature:exactSignature;
  return state.length===target.length && signature(state)===signature(target);
}
function topOf(state,p) {
  let top=null;
  for(const a of state) if(span(a.id,a.p).includes(p) && (!top || a.y>top.y)) top=a;
  return top;
}
function landing(state,id,p,H) {
  if (!Number.isInteger(p) || p<0 || p>(id==='B'?1:2) || state.some(a=>a.id===id)) return null;
  const support=span(id,p).map(col=>topOf(state,col));
  const heights=support.map(a=>a?a.y+tall(a.id):0);
  const y=heights[0];
  if(support.some(a=>a && topper(a.id)) || heights.some(h=>h!==y) || y+tall(id)>H) return null;
  return {id,p,y};
}
function blockers(state,a) {
  return state.filter(b=>b.y>a.y && span(a.id,a.p).some(p=>span(b.id,b.p).includes(p)));
}
function removable(state,a) {
  return blockers(state,a).length===0;
}
const answers=new WeakMap();
function solve(level,isNight) {
  const key=isNight?'night':'day';
  if(answers.get(level)?.[key]) return answers.get(level)[key];
  const target=level.blocks, kit=kits[+(target.length===7)], result=[], seen=new Set();
  const mask=getSilhouetteSignature(target).split('|');
  function visit(state) {
    const sig=exactSignature(state);
    if(seen.has(sig)) return;
    seen.add(sig);
    if(state.length===kit.ids.length) {
      if(matches(state,target,isNight)) result.push(state.slice().sort(byHeight));
      return;
    }
    for(const wanted of target) {
      if(state.some(a=>a.id===wanted.id)) continue;
      for(let p=0;p<3;p++) {
        const a=landing(state,wanted.id,p,kit.H);
        if(!a || (isNight ? !cells(a).every(i=>mask[i]===token(a.id)) : !same(wanted,a))) continue;
        visit([...state,a]);
      }
    }
  }
  visit([]);
  answers.set(level,{...answers.get(level),[key]:result});
  return result;
}
function checkLevelSolvable(level,isNight) { return solve(level,isNight).length>0 }
function validateLevels() {
  let total=0;
  for(const {catalog,ids,H} of kits) for(const mode of ['day','night']) {
    for(const level of catalog[mode]) {
      total++;
      const what=`${ids.length}/${mode}/${level.id}`, list=level.blocks;
      console.assert(list.length===ids.length && ids.every(id=>list.filter(a=>a.id===id).length===1),what+' pieces');
      const used=new Set(), state=[];
      for(const a of list.slice().sort(byHeight)) {
        const rest=landing(state,a.id,a.p,H);
        console.assert(rest && rest.y===a.y && a.y>=0 && a.y+tall(a.id)<=H,what+' support '+a.id);
        for (const i of cells(a)) {
          console.assert(!used.has(i) && i>=0 && i<3*H,what+' cell '+i);
          used.add(i);
        }
        state.push(a);
      }
      console.assert(checkLevelSolvable(level,mode==='night'),what+' solution');
    }
  }
  console.assert(total===22,'catalog');
  const sig=getSilhouetteSignature;
  console.assert(sig([{id:'R',p:0,y:0},{id:'S1',p:0,y:2}])===sig([{id:'S1',p:0,y:0},{id:'R',p:0,y:1}]),'same flat outline');
  console.assert(sig([{id:'S2',p:1,y:0}])!==sig([{id:'S1',p:1,y:0}]),'waist outline');
}
validateLevels();


/* Artwork. All geometry is in the coordinates of the landscape SVG. */
const $=id=>document.getElementById(id), svg=$('game');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const round=n=>+n.toFixed(2);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const pad=n=>String(n).padStart(2,'0');
const tr=(x,y,s=1)=>`translate(${round(x)} ${round(y)}) scale(${s})`;
const url=id=>`url(#${id})`;
const use=(name,attrs='')=>`<use href="#${name}" ${attrs}/>`;
const group=(html,transform='',attrs='')=>`<g ${transform?`transform="${transform}"`:''} ${attrs}>${html}</g>`;
const path=(d,fill='none',stroke='none',sw=0,attrs='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
const line=(d,c,w=2,o=1,attrs='')=>path(d,'none',c,w,`opacity="${o}" ${attrs}`);
const rect=(x,y,w,h,r,fill,stroke='none',sw=0,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
const oval=(x,y,rx,ry,fill,stroke='none',sw=0,attrs='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
const dot=(x,y,r,c,s='none',w=0,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}" ${attrs}/>`;
const num=(x,y,size,n,fill='#5A402D')=>`<text x="${x}" y="${y}" class="digit" font-size="${size}" style="fill:${fill}">${n}</text>`;
const ink='#5A402D', honey='#855737', dark='#1F2438', gold='#FFDA7C';
function random(seed) {
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
function star(r,inner=.48,n=5) {
  const pts=[];
  for(let j=0;j<n*2;j++){
    let a=j*Math.PI/n,d=(j%2?inner:1)*r;
    pts.push(round(Math.sin(a)*d)+' '+round(-Math.cos(a)*d));
  }
  return 'M'+pts.join('L')+'Z';
}
function gradient(id,stops,direction='v') {
  const radial=direction==='r', tag=radial?'radialGradient':'linearGradient';
  const coords=radial?'':direction==='v'?'x1="0" y1="0" x2="0" y2="1"':direction==='h'?'x1="0" y1="0" x2="1" y2="0"':'x1="0" y1="0" x2="1" y2="1"';
  return `<${tag} id="${id}" ${coords}>`+stops.map((value,i)=>{
    const [color,offset=i/(stops.length-1),opacity=1]=Array.isArray(value)?value:[value];
    return `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`;
  }).join('')+`</${tag}>`;
}
function makePaints() {
  const G=gradient, rand=random(883);
  const shade=(name,d,blur,o)=>`<filter id="${name}" x="-40%" y="-50%" width="180%" height="215%" color-interpolation-filters="sRGB">
    <feDropShadow dx="1" dy="${d}" stdDeviation="${blur}" flood-color="${ink}" flood-opacity="${o}"/></filter>`;
  $('paints').innerHTML=[
    G('kraft',['#E7D5B6','#D9BC94','#CBB28E']),G('rim',['#eed2a7','#c8996a','#dfba89','#be8d5e']),
    G('side',['#bc936b','#b08154','#8d623f']),G('cardMat',['#f7e6c9','#f4e0bd','#ecd4b2'],'d'),
    G('cap',['#fff2d7','#f7e5c5','#edd5ae'],'d'),G('capEdge',['#fff0cf','#dfbf94','#bb8d61']),
    G('carve',['#8f603d','#ba895d','#d5ac7c']),G('goldCap',['#fff3c2','#ffdf8b','#f8b95d'],'d'),
    G('goldEdge',['#fff4b4','#f5bd60','#cc863a']),G('oak',['#D9A773','#e3b783','#C08852']),
    G('oakTop',['#d5a470','#efc896','#ffdda3']),G('peg',['#c28a54',['#dfad77',.1],['#f1c995',.28],['#ffe0ab',.36],['#edc38f',.42],['#D9A773',.71],['#ce945c',.9],'#C08852'],'h'),
    G('pegCap',['#fff0c0','#e8b679']),G('trayFloor',['#c6996d',['#d5ab7e',.14],['#e3bd8e',.78],'#eac598']),
    G('trayWall',['#966744','#b78459','#ce9d6b']),G('traySlot',['#ab7b55','#daac7d','#eac695']),
    G('daySky',['#CBE5F3','#d6eff6','#E8F3E5']),G('nightSky',['#2D3256','#373e68','#494678']),
    G('dusk',[['#ac85a0',0,0],['#c68e93',1,.22]]),
    G('moonColor',['#fff4c7','#f7d99a','#eec782'],'d'),G('sunColor',['#ffed93','#ffc75b','#ffa549']),
    G('aura',[['#ffe497',0,.64],['#ffdf82',.54,.22],['#ffdc79',1,0]],'r'),
    G('beam',[['#ffedaa',0,0],['#ffec98',.84,.11],['#fff1b0',.945,.37],['#fff2c4',1,0]],'r'),
    G('windowLight',['#fff5aa','#FFE484','#ffbf52']),G('glass',['#936438','#be8742','#d9a45c']),
    G('glassBlue',['#295775','#42799c','#5692af']),G('door',['#99536a','#cc7084']),
    G('Bpaint',['#f68e78','#e97562','#E06B58','#d05b50']),
    G('S1paint',['#ffe481','#f8d259','#F2C94C','#e9b439'],'d'),
    G('Rpaint',['#9ad6ea','#76bddc','#6BAED6','#5095bf'],'d'),
    G('Tpaint',['#ffb471','#f49755','#DE7A48']),G('Dpaint',['#b2d691','#92bf78','#7FB076','#6c9b5c']),
    G('S2paint',['#ffbfd0','#E49BB2','#d3809d'],'d'),G('Cpaint',['#cdb5e3','#b79bd4','#A68FC5','#9277b7']),
    shade('lift',7,5,.19),shade('smallLift',4,2.3,.20),shade('moving',13,7,.20),
    `<pattern id="flutes" width="17" height="8" patternUnits="userSpaceOnUse">
       <path d="M-1 4 Q4 -2 8.5 4 T18 4" fill="none" stroke="#ffe6b4" stroke-width="1.6" opacity=".5"/>
       <path d="M-1 6 Q4 0 8.5 6 T18 6" fill="none" stroke="#71482d" stroke-width="1.4" opacity=".45"/>
     </pattern>`
  ].join('');
  let fibers='';
  for(let i=0;i<195;i++){
    let x=round(rand()*337),y=round(rand()*337),a=rand()*6.28,l=.6+rand()**4*6;
    fibers+=line(`M${x} ${y}l${round(l*Math.sin(a))} ${round(l*Math.cos(a))}`,i%3?'#aa7647':'#906031',round(.5+rand()*1.2),round(rand()*.43));
  }
  $('threads').innerHTML=fibers;
}
/* Long, slightly irregular, tapered cuts in the veneer. */
function grain(width,height,seed,vertical=false) {
  let w=vertical?height:width,h=vertical?width:height;
  const rand=random(seed), strokes=[];
  for(let row=0;row<Math.ceil(h/7);row++){
    let y=round(3+row*7+rand()*5),x=round((rand()*.91-.22)*w),len=round((.20+rand()*.85)*w);
    let wave=round((rand()-.5)*16), offset=round((rand()-.5)*6), sw=round(.7+rand()*1.6);
    const d=`M${x} ${y} q${round(len*.26)} ${wave} ${round(len*.55)} ${offset} t${round(len*.45)} ${-offset}
      q${round(-len*.2)} ${round(wave*.78+sw)} ${round(-len*.45)} ${round(offset+sw)}
      Q${round(x+len*.26)} ${round(y+wave+sw)} ${x} ${y}Z`;
    strokes.push(path(d,row%4?'#673318':'#fff6d2','none',0,`opacity="${round(.055+rand()*.075)}"`));
  }
  if(w>100) {
    const anchor=seed%2?w-6:9;
    strokes.push(group(
      line('M-51 4 Q-7 -23 46 -2 Q57 3 42 6 Q-17 19 -44 10','#784228',1.7,.09)+
      line('M-34 4 Q0 -7 25 2 Q8 10 -21 6','#653017',1.9,.12)+
      line('M-29 -13 Q8 -25 60 -3','#fff9d4',1.5,.2),tr(anchor,h*.53)));
  }
  return group(strokes.join(''),vertical?`translate(0 ${height}) rotate(-90)`:'');
}
let difficulty=0, night=true, index=0, kit=kits[0];
let U,H,P,W,bottom,pegW;
const center=1080, cardX=326;
const catalog=()=>kit.catalog[night?'night':'day'];
const target=()=>catalog()[index];
const number=()=>index+1+(night?kit.catalog.day.length:0);
const pegX=p=>center+(p-1)*P;
let placed=EASY_LEVELS.night[0].blocks.slice(0,2);
let won=false, lamps=new Set(), solved=new Set(), modal='', sound=true;
let input=null, motion=null, hintTimer=0, sweepFrame=0, justSelected=null;
const rectPiece=id=>id==='R'||id==='S1';
const blockWidth=id=>id==='B'?P+U:U;
// The triangular and semicircular tops each occupy one full cell. The
// wood dowel is visible above their sloped shoulders.
const height=id=>(id==='D'?.60:id==='T'?.78:tall(id))*U;
const colorStroke={B:'#8e3f33',S1:'#a66e24',S2:'#944e63',R:'#365f79',D:'#46633f',C:'#614e7b',T:'#a74d26'};
function setGeometry(){
  kit=kits[difficulty];
  ({U,H}=kit);
  P=2.15*U;
  W=P*2+U*2.08;
  pegW=U*.335;
  bottom=540;
  $('shapes').innerHTML=['base','peg',...kit.ids].map(makeShape).join('');
}


/* A single profile defines the die, the clipped artwork and the unpainted
   outline for each object. Origins sit at the bottom centre, except the base. */
function makeShape(id) {
  let w=blockWidth(id), h=height(id), d='', face='', windowArt='', outline=colorStroke[id];
  const isWood=id==='base'||id==='peg';
  if(id==='base') {
    w=W; h=58; outline='#825334';
    d=`M45 0H${w-45} Q${w-32} 0 ${w-26} 6 L${w-6} 23 Q${w} 28 ${w} 35 V${h-12} Q${w} ${h} ${w-13} ${h}
    H13 Q0 ${h} 0 ${h-13} V35 Q0 28 6 23 L27 5 Q33 0 45 0Z`;
    face=rect(0,0,w,h,0,url('oak'))+grain(w,h,41)+
      rect(-3,-1,w+6,29,4,url('oakTop'))+group(grain(w,22,56),'translate(10 2)')+
      line(`M8 27 Q${w*.45} 29 ${w-9} 27`,'#9b663c',2.8,.9)+
      line(`M11 24 Q${w*.45} 26 ${w-10} 24`,'#fff0c3',4,.94)+
      line(`M5 48 Q6 54 16 54 H${w-15} Q${w-6} 54 ${w-5} 47`,'#9d6134',4,.37)+
      line(`M44 5H${w-47}`,'#fff2c8',2.4,.7);
  } else if (id==='peg') {
    w=pegW; h=H*U+4; outline='#825332';
    d=`M0 10 C0 -3.3 ${w} -3.3 ${w} 10 V${h-9} C${w} ${h+3} 0 ${h+3} 0 ${h-9}Z`;
    face=rect(0,0,w,h,0,url('peg'))+grain(w,h,110,true)+
      line(`M${w*.16} 16 Q${w*.19} ${h*.45} ${w*.14} ${h-9}`,'#fff2be',2.2,.48)+
      line(`M${w*.9} 16 Q${w*.84} ${h*.35} ${w*.88} ${h-3}`,'#8a4a26',1.8,.34)+
      oval(w/2,8.3,w*.5,7.8,url('pegCap'),'#986637',2.15)+
      line(`M6 6 Q${w*.43} 1 ${w-7} 6`,'#fff6ce',2.2,.84);
  } else {
    const r=U*.077;
    switch(id) {
      case 'B': {
        const a=U*.62;
        d=`M21 0 H${w-21} Q${w-14} 0 ${w-10} 5 L${w-3} 14 Q${w} 18 ${w} 25
        V${h-r} Q${w} ${h} ${w-r} ${h} H${w/2+a} A${a} ${a} 0 0 0 ${w/2-a} ${h}
        H${r} Q0 ${h} 0 ${h-r} V25 Q0 18 3 14 L10 5 Q14 0 21 0Z`;
        break;
      }
      case 'S1':case 'R':
        d=`M${r} 0 H${w-r} Q${w} 0 ${w} ${r} V${h-r} Q${w} ${h} ${w-r} ${h}
           H${r} Q0 ${h} 0 ${h-r} V${r} Q0 0 ${r} 0Z`;
        break;
      case 'S2':
        d=`M${r} 0 H${w-r} Q${w} 0 ${w} ${r} V${h*.22}
           C${w} ${h*.31} ${w*.78} ${h*.30} ${w*.78} ${h*.50}
           S${w} ${h*.69} ${w} ${h*.78} V${h-r} Q${w} ${h} ${w-r} ${h}
           H${r} Q0 ${h} 0 ${h-r} V${h*.78} C0 ${h*.69} ${w*.22} ${h*.70} ${w*.22} ${h*.5}
           S0 ${h*.31} 0 ${h*.22} V${r} Q0 0 ${r} 0Z`;
        break;
      case 'T':
        d=`M${w*.435} ${h*.053} Q${w*.5} ${-h*.053} ${w*.565} ${h*.053} L${w*.98} ${h*.887}
        Q${w*1.038} ${h} ${w*.92} ${h} H${w*.08} Q${-w*.038} ${h} ${w*.02} ${h*.887}Z`;
        break;
      case 'D':
        d=`M0 ${h-r} V${h*.85} C0 ${h*.38} ${w*.223} 0 ${w*.5} 0 S${w} ${h*.38} ${w} ${h*.85}
           V${h-r} Q${w} ${h} ${w-r} ${h} H${r} Q0 ${h} 0 ${h-r}Z`;
        break;
      case 'C': {
        const pt=(x,y)=>`${w*x} ${h*y}`;
        d=`M${pt(.11,1)} Q${pt(.04,1)} ${pt(.04,.925)} L${pt(.008,.31)}
        C${pt(-.035,.16)} ${pt(.125,.115)} ${pt(.155,.26)}
        L${pt(.274,.45)} Q${pt(.31,.51)} ${pt(.338,.425)} L${pt(.422,.127)}
        C${pt(.392,-.043)} ${pt(.608,-.043)} ${pt(.578,.127)}
        L${pt(.662,.425)} Q${pt(.69,.51)} ${pt(.726,.45)} L${pt(.845,.26)}
        C${pt(.875,.115)} ${pt(1.035,.16)} ${pt(.992,.31)}
        L${pt(.96,.925)} Q${pt(.96,1)} ${pt(.89,1)}Z`;
        break;
      }
    }
    face=rect(-1,-1,w+2,h+2,0,url(id+'paint'))+
      grain(w,h,18+id.charCodeAt(0),rectPiece(id))+
      path(d,'none','#713516',11,'opacity=".16" transform="translate(-1 -2)"')+
      path(d,'none','#fff1bd',8,'opacity=".48" transform="translate(2 2)"');
    if(id==='B'||id==='S1'||id==='R'||id==='S2') {
      let lip=id==='B'?U*.164:id==='R'?U*.085:U*.13;
      face+=rect(-2,0,w+4,lip,0,'#fff3bf','none',0,'opacity=".27"')+
        line(`M3 ${lip} Q${w*.55} ${lip-1} ${w-3} ${lip}`,outline,2,.73)+
        line(`M6 ${lip+2.6} Q${w*.55} ${lip+1.6} ${w-8} ${lip+2.6}`,'#fff1c9',2.6,.55);
    }
    if(id==='B'){
      const a=U*.62;
      face+=line(`M${w*.5-a-7} ${h} A${a+7} ${a+7} 0 0 1 ${w*.5+a+7} ${h}`,'#9f3927',6,.38)+
        line(`M${w*.5-a-12} ${h} A${a+12} ${a+12} 0 0 1 ${w*.5+a+12} ${h}`,'#ffb394',1.4,.46)+
        line(`M26 7 H${w*.37} M${w*.61} 7 H${w*.86}`,'#ffd8b5',2,.38);
    }
    if(id==='C'){
      face+=group(line('M3 77 Q50 72 97 77','#654589',3,.65)+line('M3 80 Q50 75 97 80','#edd5fe',2.7,.86)+
        [ [8,24],[50,9],[92,24] ].map(([x,y])=>dot(x,y,6,'#efd5fd','#9068a9',2)).join('')+
        path('M50 44 Q53 44 60 57 Q53 70 50 70 Q46 70 40 57 Q47 44 50 44Z',url('goldCap'),'#835982',2.4),tr(0,0,U/100));
    }
    if(id==='S2'){
      face+=group(path('M33 91 V59 A17 17 0 0 1 67 59 V91Z',url('door'),'#8b425c',2.7)+
        line('M29 92 V59 A21 21 0 0 1 71 59 V92','#ffe4dc',3,.73)+
        line('M39 60 V89 M49 45 V88 M59 55 V90','#773142',1,.44)+dot(59,75,3.5,'#ffd783','#88434f',1.2),tr(0,0,U/100));
    }
    if(rectPiece(id)) windowArt=windows(id,false);
  }
  const offset=tr(-w/2,id==='base'?0:id==='peg'?-H*U:-h);
  const variant=rectPiece(id)?['','-lit']:[''];
  return `<path id="die-${id}" d="${d}" transform="${offset}"/>
    <clipPath id="inside-${id}"><path d="${d}"/></clipPath>`+
    variant.map(v=>group(
      group(face+(v?windows(id,true):windowArt),'',`clip-path="url(#inside-${id})"`)+
      path(d,'none',isWood?outline:ink,isWood?3.5:3.8)+
      (!isWood?path(d,'none',outline,2.45):''),offset,`id="paint-${id}${v}"`)).join('');
}
function windows(id,lit) {
  const glow=(x,y,r)=>lit?dot(x,y,r,url('aura')):'';
  let art='';
  if(id==='S1'){
    art=glow(50,54,49)+rect(27,27,46,52,3,'#ffdc82','#a3712c',2.5)+
      rect(32,33,36,41,1.5,url(lit?'windowLight':'glass'),'#865228',2.5)+
      path('M34 34 H49 L34 51 Z M58 35 H66 V42 L39 72 H33 V63Z','#fff3c4','none',0,'opacity=".15"')+
      line('M50 34 V74 M33 53 H67','#875024',4.4,.35)+line('M50 34 V74 M33 53 H67','#ffdc79',3.3)+
      rect(23,75,54,8,2,'#f4c167','#936126',2.5)+line('M26 77 H74','#fff5bb',1.6,.8);
  } else {
    for (const x of [24,59]) {
      art+=glow(x+8,52,27)+rect(x-1,36,19,35,4,'#b4e7e8')+
        rect(x,35,17,32,3.5,url(lit?'windowLight':'glassBlue'),'#345976',2.6)+
        line(`M${x+3} 39 H${x+14}`,'#294961',2,.29);
    }
  }
  return group(art,tr(0,0,U/100));
}


/* The card and board share the same geometry and painting order. We print
   the kraft backing as one outline so there is no cardboard between pieces. */
const pose=a=>({x:pegX(a.p+(a.id==='B'?.5:0)),y:bottom-a.y*U,s:1});
const position=q=>tr(q.x,q.y,q.s);
function slot(id){
  const i=kit.tray.indexOf(id);
  const space=858/kit.ids.length;
  const s=Math.min((space-20)/blockWidth(id),121/height(id),topper(id)?1.18:1.03);
  return {x:center+space*(i-(kit.ids.length-1)/2), y:id==='R'?813:808, s};
}
function border(art){
  return group(
    group(art,'translate(0 6)',`fill="${ink}" stroke="${ink}" stroke-width="19" opacity=".89"`)+
    group(art,'translate(0 5)',`fill="url(#side)" stroke="#b68558" stroke-width="16"`)+
    group(art,'',`fill="#DFC397" stroke="#865934" stroke-width="17"`)+
    group(art,'',`fill="#E7D5B6" stroke="#e0bd8d" stroke-width="13.5"`),
    '','filter="url(#smallLift)"');
}
function scene(state,kind='board'){
  const interactive=kind==='board', inkOnly=kind==='silhouette';
  const pieces=state.slice().sort(byHeight);
  const objects=[
    {id:'base',x:center,y:bottom,s:1},
    ...[0,1,2].map(p=>({id:'peg',p,x:pegX(p),y:bottom,s:1})),
    ...pieces.map(a=>({...a,...pose(a),level:a.y}))
  ];
  const seams=[];
  for(const a of state) if(rectPiece(a.id) && state.some(b=>b.p===a.p && rectPiece(b.id) && b.y===a.y+tall(a.id))) {
    const q=pose(a);
    seams.push(rect(q.x-U/2,q.y-height(a.id)-U*.10,U,U*.2,0,inkOnly?dark:ink));
  }
  const silhouettes=objects.map(a=>use('die-'+a.id,`transform="${position(a)}"`)).join('')+seams.join('');
  if(inkOnly) return group(silhouettes,'',`fill="${dark}" stroke="${dark}" stroke-width="1.3"`);
  let result=border(silhouettes)+seams.join('');
  for(const q of objects) {
    let art=use('paint-'+q.id+(interactive&&lamps.has(q.id)?'-lit':''));
    if(q.id==='peg') {
      const col=topOf(state,q.p);
      const extent=col?col.y*U+height(col.id):0;
      art=oval(0,2,pegW*.83,5,'#713b1b','none',0,'opacity=".21"')+art;
      if(interactive && extent<H*U) art+=rect(-pegW/2-23,-H*U-21,pegW+46,H*U-extent+28,20,'transparent','none',0,`data-act="peg:${q.p}" aria-label="木柱 ${q.p+1}"`);
    }
    if(q.level!==undefined) {
      const a=pieces.find(a=>a.id===q.id);
      art=contact(a)+art;
      if(interactive) art=pieceControl(q.id,art,false);
    }
    result+=group(art,position(q));
  }
  /* These short arcs sit on the exposed top face, never across a front. */
  for (const p of [0,1,2]) {
    const top=topOf(state,p);
    if(!top || topper(top.id) || top.y+tall(top.id)>=H) continue;
    const y=bottom-(top.y+tall(top.id))*U;
    const v=pegW*.50;
    result+=group(oval(0,2,v+5,5,'#5c3018','none',0,'opacity=".34"')+
      path(`M${-v} -2 V0 Q0 9 ${v} 0 V-2Z`,url('peg'))+
      line(`M${-v} -1 Q0 8 ${v} -1`,'#764523',2.6),
      tr(pegX(p),y),'pointer-events="none"');
  }
  return result;
}
function contact(a){
  const w=blockWidth(a.id);
  const ribs=a.id==='B'?[-P/2,P/2]:[0];
  return ribs.map(x=>oval(x,2,(a.id==='B'?U:w)*.51,4.4,'#724122','none',0,'opacity=".2"')).join('');
}
function pieceControl(id,art,loose) {
  const w=blockWidth(id), h=height(id);
  let hit=rect(-w/2-19,-h-19,w+38,h+38,12,'transparent');
  if(loose) {
    const q=slot(id), width=858/kit.ids.length/q.s;
    hit=rect(-width/2,(668-q.y)/q.s,width,170/q.s,12,'transparent');
  }
  return group(hit+group(art,'','class="toy"')+use('die-'+id,'class="keyring"'),'',
    `id="toy-${id}" data-piece="${id}" role="button" aria-label="${labels[id]}${loose?'，在托盤上':'，在木柱上'}" tabindex="0"`);
}
function looseArt(id) { return border(use('die-'+id))+use('paint-'+id) }
function paintPieces(skip=''){
  const state=placed.filter(a=>a.id!==skip);
  $('board').innerHTML=scene(state);
  $('pieces').innerHTML=kit.tray.filter(id=>id!==skip&&!state.some(a=>a.id===id)).map(id=>
    group(pieceControl(id,looseArt(id),true),position(slot(id)))).join('');
}
function makeTray(){
  const outer='M678 645 H1482 Q1516 645 1524 677 L1549 803 Q1559 839 1522 839 H638 Q601 839 611 803 L636 677 Q644 645 678 645Z';
  const inner='M675 657 H1485 Q1506 657 1512 681 L1537 805 Q1542 827 1519 827 H641 Q618 827 623 805 L648 681 Q654 657 675 657Z';
  const floor='M679 675 H1481 Q1502 675 1506 700 L1530 821 Q1526 827 1518 827 H642 Q634 827 630 821 L654 700 Q658 675 679 675Z';
  let art=path(outer,url('side'),'#755032',3,'transform="translate(0 8)"')+path(outer,url('flutes'),'none',0,'transform="translate(0 7)"')+
    path(outer,url('rim'),'#8b6441',3)+path(outer,'none','#ffe5ac',2,'transform="translate(0 2)" opacity=".63"')+
    path(inner,url('trayWall'),'#714b31',3)+path(floor,url('trayFloor'),'#936944',2.4)+
    line('M659 664 L664 682 M1501 664 L1496 682','#754927',2,.57)+
    line('M646 830 H1514','#ffdba6',2,.65)+
    `<clipPath id="well"><path d="${floor}"/></clipPath>`+
    group(group(grain(900,152,184),tr(630,680)),'','clip-path="url(#well)" opacity=".28"');
  let slots='';
  for(const id of kit.tray){
    const q=slot(id),w=858/kit.ids.length-10;
    slots+=rect(q.x-w/2,686,w,136,20,'#f7d9a8','none',0,'opacity=".32"')+
           rect(q.x-w/2,684,w,136,20,'#bf885d','#a8754e',1.6,'fill-opacity=".095" stroke-opacity=".35"');
  }
  $('tray').innerHTML=group(art+group(slots,'','clip-path="url(#well)"'),'','filter="url(#lift)"');
}
/* Paint thick cardboard with a corrugated lower cut. */
function cardboard(x,y,w,h,r,face='cardMat',inset=10){
  const R=(dx,dy,a,color,stroke='none',width=0,attrs='')=>rect(x+dx+a,y+dy+a,w-2*a,h-2*a,Math.max(3,r-a),color,stroke,width,attrs);
  return group(
    R(0,7,0,url('side'),'#795234',3)+R(0,6,0,url('flutes'))+
    R(0,0,0,url('rim'),'#875f3d',3)+
    R(0,1,2,'none','#ffe4af',1.7,'opacity=".73"')+
    R(0,0,inset,url(face),'#9d724b',2.5)+
    R(0,1,inset+2,'none','#ffefcd',2.6,'opacity=".55"'),
    '','filter="url(#lift)"');
}
function moonIcon(r,fill,stroke='none',sw=0) {
  return group(path('M-1 -31 A31 31 0 1 0 29 11 C5 23 -20 -5 -1 -31 Z',fill,stroke,sw),`scale(${r/31})`);
}
function sunIcon(r,active=false) {
  const rays=Array.from({length:8},(_,i)=>line('M0 -24 V-31',active?'#bd782a':'#ffda7d',4.8,1,`transform="rotate(${45*i})"`)).join('');
  return group(rays+dot(0,0,16.8,active?url('sunColor'):'#ffcf6a',active?'#ad6b28':'#c88d42',2.3),`scale(${r/31})`);
}
function sky(){
  const rand=random(603);
  const cx=cardX;
  let img='';
  if(night) {
    img+=rect(110,190,432,627,20,url('dusk'));
    for(let i=0;i<69;i++){
      const x=round(122+rand()*404),y=round(199+rand()*283);
      if(Math.hypot(x-457,y-274)<52) continue;
      img+=dot(x,y,round(.72+rand()**2*1.95),i%3?'#fff1bd':'#c4d5ff','none',0,`opacity="${round(.18+rand()*.58)}"`);
    }
    const stars=[[145,315,6],[204,267,8.8],[262,224,6.4],[328,286,7.4],[393,243,7.2],[507,221,4.8],[496,346,6],[242,342,4],[186,416,4],[356,396,4.5],[132,449,3.7],[428,354,3.2]];
    stars.forEach(([x,y,r],i)=>{
      const symbol=path(star(r,i%2?.47:.30,i%2?5:4),'#ffe6a2','#ffe0a5',1.3);
      img+=group(dot(0,0,23,'transparent')+group(group(symbol,'',`class="blink" style="animation-delay:-${i*1.3}s"`),'','class="spark"'),tr(x,y),`data-act="star:${i}" aria-label="星星"`);
    });
    img+=group(dot(0,0,63,url('aura'),'none',0,'opacity=".32"')+
      group(group(moonIcon(32,url('moonColor'),'#ffe8be',1.4),'scale(-1 1) rotate(-5)')),'translate(458 276)','data-act="moon" aria-label="月亮"');
  } else {
    const clouds=path('M-63 12Q-78 8-74 -6Q-70 -22-49 -18C-42 -53 6 -56 18 -29Q46 -38 54 -14C86 -16 92 16 63 16H-51Q-60 16-63 12Z','#fffbed','#f5ebcd',2);
    img+=group(clouds,tr(393,346,.95),'filter="url(#smallLift)"')+group(clouds,tr(185,379,.56),'opacity=".89"');
    let rays='';
    for(let i=0;i<12;i++) rays+=line('M0 -47V-60','#eaa64a',7.5,1,`transform="rotate(${i*30})"`);
    img+=group(dot(0,0,89,url('aura'))+group(rays,'','id="rays"')+dot(0,0,36,url('sunColor'),'#daa04a',3)+
     line('M-23 -11 Q-14 -32 7 -27','#fff7ba',3.5,.9),tr(cx-107,282),'data-act="sun" aria-label="太陽"');
  }
  return img;
}
function paintCard(){
  const x=80,y=164,w=492,h=676;
  const scale=394/W;
  const baseY=difficulty?654:651;
  const t=`translate(${cardX} ${baseY}) scale(${scale}) translate(${-center} ${-bottom})`;
  const state=target().blocks;
  const frame=cardboard(x,y,w,h,47);
  const field=rect(108,192,436,620,23,url(night?'nightSky':'daySky'),night?'#232841':'#a9c7c4',2.4);
  let art=field+sky()+group(scene(state,night?'silhouette':'day'),t,'pointer-events="none"');
  if(night) art+=`<clipPath id="lightCone"><circle id="lightCircle" cx="0" cy="0" r="0"/></clipPath>`+
    group(group(scene(state,'day'),t),'','pointer-events="none" clip-path="url(#lightCone)"')+
    dot(0,0,0,url('beam'),'none',0,'id="lightRim" pointer-events="none"');
  $('card').innerHTML=frame+`<clipPath id="skyBounds">${rect(108,192,436,620,23,'white')}</clipPath>`+
    group(art,'','clip-path="url(#skyBounds)" data-act="hint" role="button" tabindex="0" aria-label="題卡提示"');
}


/* Controls are drawings, including glyphs and sound waves. */
function symbol(name){
  const color='#65432d';
  switch(name) {
    case 'hint':return group(
      path('M-9 25 V0 L-15 -11 Q-17 -15 -13 -16 H13 Q17 -15 15 -11 L9 0 V25 Q9 28 6 28 H-6 Q-9 28 -9 25Z',color)+
      rect(-15,-22,30,5,2.5,color)+rect(-2.5,1,5,8,2.5,'#ffebbb')+
      line('M0 -28V-35 M-13 -28L-16 -33 M13 -28L16 -33',color,3.3),'rotate(43) translate(0 3)');
    case 'sound':case 'mute':return path('M-24 -10 H-16 L-4 -20 Q0 -23 0 -18 V18 Q0 23 -4 20 L-16 10 H-24 Q-27 10 -27 7 V-7 Q-27 -10 -24 -10Z',color)+
      (name==='sound'?line('M7 -8 Q14 0 7 8 M13 -13 Q25 0 13 13 M20 -19 Q36 0 20 19',color,4.1):
      line('M9 -8L25 8M9 8L25 -8',color,5));
    case 'reset':return line('M22 1 A22 22 0 1 1 15 -16',color,6.7)+
      path('M19 -25L18 -10L4 -12Z',color,color,3);
    case 'help':return line('M-14 -11 C-14 -29 15 -30 14 -13 C14 -2 1 -4 0 8',color,8.6)+dot(0,21,4.8,color);
    case 'close':return line('M-12 -12 L12 12 M12 -12 L-12 12',color,6.5);
    case 'next':return path('M-25 -7 H1 V-20 Q1 -25 6 -22 L27 -3 Q30 0 27 3 L6 22 Q1 25 1 20 V7 H-25 Q-28 7 -28 3 V-3 Q-28 -7 -25 -7Z','#815127','#815127',1.5);
  }
  return '';
}
function disc(r=49,lit=false){
  const k=r/49;
  return group(
    dot(0,5,48,url('side'),'#795134',3)+dot(0,4,48,url('flutes'))+
    dot(0,0,48,url('rim'),'#845835',2.7)+dot(0,0,45.5,'none','#ffe4a9',1.7,'opacity=".77"')+
    dot(0,2,40,'#95613c')+dot(0,0,39.5,lit?url('goldEdge'):url('capEdge'),'#99663f',2)+
    dot(0,-2,37,lit?url('goldCap'):url('cap'),'#f6dfb4',1.2)+
    line('M-31 -19 A36 36 0 0 1 24 -29','#fff9dc',2.3,.9),
    `scale(${k})`,'filter="url(#lift)"');
}
function button(x,y,action,aria,glyph,r=49,lit=false) {
  const extra=action==='reset'?dot(0,0,54,'none','#e8ab3e',7,'id="progressRing" transform="rotate(-90)" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity="0"'):'';
  return group(dot(0,0,r+19,'transparent')+group(disc(r,lit)+group(glyph,tr(0,-1,r/49)),'','class="button-face"')+
    extra+dot(0,0,r+8,'none','none',0,'class="keyring"'),tr(x,y),
    `role="button" data-act="${action}" id="ctrl-${action.replace(':','-')}" aria-label="${aria}" tabindex="0"`);
}
function miniBlocks(n,active) {
  let design=num(0,7,37,n,active?'#805126':'#fae3b5');
  const fill=active?'#99602a':'#f4d09a';
  const pitch=n===5?7.7:6.45;
  for(let j=0;j<n;j++) design+=rect((j-(n-1)/2)*pitch-2.5,14+(j%3===0?0:2),5.15,j%3===0?8:6,1,fill);
  return design;
}
function toggle(x,y,mode) {
  const chosen=mode?+night:difficulty;
  const w=mode?186:177, shift=w-96;
  const actions=mode?['day','night']:['easy','hard'];
  const names=mode?['白天','夜晚']:['簡單，五塊積木','困難，七塊積木'];
  let result=cardboard(0,-47,w,94,47,'carve',9);
  const cx=i=>48+shift*i;
  result+=rect(11,-35,w-22,70,35,'none','#996740',1.9,'opacity=".42"')+
    group(dot(0,3,39.9,'#83532c')+dot(0,0,40.3,url('goldEdge'),'#a26a38',2.7)+
      dot(0,-1.5,37.9,url('goldCap'),'#ffe5a5',1.4)+line('M-30 -21 A36 36 0 0 1 25 -27','#fff7d1',2.4,.91),
      tr(cx(chosen),0),'filter="url(#smallLift)"');
  for(let i=0;i<2;i++){
    const live=i===chosen;
    let icon=mode?(i===0?sunIcon(28,live):moonIcon(22,live?'#edaa43':'#ffdd92',live?'#9d6427':'#c08b46',4.2)):miniBlocks(i?7:5,live);
    result+=group(rect(-46,-65,92,130,20,'transparent')+group(icon,'','class="knob"')+
    dot(0,0,42,'none','none',0,'class="keyring"'),tr(cx(i),0),`role="button" tabindex="0" aria-label="${names[i]}" data-act="${actions[i]}" aria-pressed="${live}"`);
  }
  return group(result,tr(x,y));
}
function paintToolbar(){
  const y=77;
  $('toolbar').innerHTML=toggle(54,y,true)+toggle(263,y,false)+
    button(517,y,'levels','選擇關卡，目前第 '+number()+' 關',num(0,14,39,pad(number())))+
    button(1119,y,'hint','手電筒提示',symbol('hint'))+
    button(1245,y,'sound',sound?'關閉音效':'開啟音效',symbol(sound?'sound':'mute'))+
    button(1371,y,'reset','長按 0.8 秒重置本關',symbol('reset'))+
    button(1497,y,'help','遊戲說明',symbol('help'));
}
function draw(){
  setGeometry();
  paintToolbar();
  paintCard();
  makeTray();
  paintPieces();
  $('nextButton').innerHTML=won?group(button(cardX,756,'next','下一關',symbol('next'),46,true),'','class="next"'):'';
}




/* Help and the two rows of level medals. */
function openPanel(name) {
  clearHint();
  modal=name;
  const help=name==='help';
  let content='',face;
  if(help) {
    face=cardboard(225,84,1150,718,48,'cap');
    content=`<text x="800" y="186" font-weight="800" text-anchor="middle" font-size="44">日夜積木剪影屋</text>`;
    const rules=[
      '白天照彩圖堆疊；夜晚看剪影推理上下順序。',
      '簡單模式 5 塊積木；困難模式 7 塊（含高架橋與腰身粉塊）。',
      '紅拱橋兩邊需墊同高平頂積木，屋頂／半圓／皇冠只能放最上層。',
      '點手電筒或題卡，可閃光偷看 1.5 秒提示。',
      '長按重置鈕 0.8 秒清空本關；點木柱、星星與亮窗都有彩蛋。'
    ];
    const icons=[
      group(sunIcon(25,true),tr(-30,0))+group(moonIcon(23,url('moonColor'),'#a37237',3.2),tr(31,0)),
      group(miniBlocks(5,true),tr(-30,0))+group(miniBlocks(7,true),tr(30,0)),
      group(group(use('paint-S1'),tr(-P/2,0))+group(use('paint-S1'),tr(P/2,0))+group(use('paint-B'),tr(0,-U)),tr(0,32,32/U)),
      symbol('hint'),
      dot(0,0,32,'none','#d09741',4,'stroke-dasharray="153 48" transform="rotate(-90)"')+group(symbol('reset'),tr(0,0,.78))
    ];
    rules.forEach((s,i)=>{
      const cy=273+i*108;
      content+=line(`M296 ${cy-53} H1304`,'#b48756',1.5,.32)+
        group(icons[i],tr(359,cy))+
        `<text x="449" y="${cy+9}" font-size="26" font-weight="600">${s}</text>`;
    });
    content+=button(1298,159,'close','關閉說明',symbol('close'),35);
  } else {
    const cols=kit.catalog.day.length, extraRow=difficulty?116:0;
    const width=cols*116+212, left=800-width/2, top=248-extraRow/2;
    face=cardboard(left,top,width,392+extraRow,48,'cap');
    content+=button(left+width-56,top+55,'close','關閉關卡選單',symbol('close'),32);
    for(const [row,levels] of [kit.catalog.day,kit.catalog.night].entries()){
      const y=top+130+row*147;
      content+=group(row?moonIcon(30,url('moonColor'),'#a37237',3):sunIcon(32,true),tr(left+90,y+row*extraRow/2));
      if(row) content+=line(`M${left+52} ${top+203} h${width-104}`,'#b48756',1.6,.38);
      levels.forEach((lev,i)=>{
        const n=i+1+(row?cols:0), x=left+190+(i%cols)*116;
        const check=solved.has(lev)?dot(31,29,14,'#76a45a','#557340',2)+line('M24 29 l5 5 10 -11','#fff7dc',4):'';
        content+=button(x,y+Math.floor(i/cols)*116,'go:'+n,`第 ${n} 關${solved.has(lev)?'，已完成':''}`,num(0,13,37,pad(n))+check,46,n===number());
      });
    }
  }
  const outside=rect(-4000,-4000,9600,9000,0,'#392311','none',0,'data-act="close" opacity=".43"');
  $('popup').innerHTML=outside+group(face+content,'',`role="dialog" aria-modal="true" aria-label="${help?'遊戲說明':'選擇關卡'}" class="appearance"`);
  for(const layer of ['toolbar','card','pieces','board','nextButton']) $(layer).setAttribute('aria-hidden','true');
  $('popup').querySelector('[tabindex]')?.focus({preventScroll:true});
}
function closePanel() {
  const name=modal;
  $('popup').innerHTML='';
  modal='';
  for(const layer of ['toolbar','card','pieces','board','nextButton']) $(layer).removeAttribute('aria-hidden');
  if(name) $('ctrl-'+name)?.focus({preventScroll:true});
}
function changeLevel(diff,nite,i){
  clearHint();
  closePanel();
  difficulty=diff; night=nite; index=i;
  placed=[]; won=false; lamps.clear();
  $('fx').replaceChildren();
  draw();
}
function goTo(n){
  const split=kit.catalog.day.length;
  if(n===number() && !won){ closePanel();return }
  changeLevel(difficulty,n>split,n>split?n-1-split:n-1);
}
/* Short envelopes, quiet mallets, and a brushed noise tail. */
let context,bus;
function unlock(){
  if(!sound) return;
  try {
    if(!context){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      context=new Audio(); bus=context.createGain();
      bus.gain.value=.40; bus.connect(context.destination);
    }
    if(context.state==='suspended'||context.state==='interrupted') context.resume().catch(()=>{});
  } catch(_) { context=null }
}
function tone(freq,duration,vol=.22,delay=0,type='sine',end=freq,cut=2400,attack=.006){
  if(!sound||!context || !bus) return;
  const t=context.currentTime+delay;
  const osc=context.createOscillator(), amp=context.createGain(), low=context.createBiquadFilter();
  low.type='lowpass';low.frequency.value=cut;
  osc.type=type;osc.frequency.setValueAtTime(freq,t);
  osc.frequency.exponentialRampToValueAtTime(end,t+duration*.7);
  amp.gain.setValueAtTime(.0001,t);
  amp.gain.exponentialRampToValueAtTime(vol,t+attack);
  amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(low).connect(amp).connect(bus);
  osc.start(t);osc.stop(t+duration+.03);
}
function brush(from,to,duration,level){
  if(!sound||!context||!bus) return;
  const t=context.currentTime,len=Math.ceil(duration*context.sampleRate);
  const b=context.createBuffer(1,len,context.sampleRate), values=b.getChannelData(0);
  for(let i=0;i<len;i++) values[i]=Math.random()*2-1;
  const src=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain();
  src.buffer=b; filter.type='bandpass';filter.Q.value=1.7;
  filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+duration);
  gain.gain.setValueAtTime(.0001,t); gain.gain.linearRampToValueAtTime(level,t+duration*.19);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  src.connect(filter).connect(gain).connect(bus);src.start(t);
}
function mallet(f,d=0,vol=.26) {
  tone(f,.44,vol,d,'sine',f,2300,.004);
  tone(f*2.72,.115,vol*.36,d,'triangle',f*2.65,3200,.003);
  tone(f*4.2,.052,vol*.2,d,'sine',f*3.6,3700,.002);
}
function sfx(name,n=0){
  if(!sound||!context) return;
  switch(name) {
    case 'pickup': tone(575,.118,.19,0,'triangle',466,1800,.002);tone(968,.065,.065); break;
    case 'drop': mallet([261.63,293.66,329.63,392,440][Math.min(4,n)]); break;
    case 'bonk': tone(185,.25,.25,0,'triangle',102,600); tone(276,.105,.12);break;
    case 'hint': sfx('switch');brush(780,4000,.64,.08);[659,988,1319].forEach((f,i)=>tone(f,.76,.08,.1+i*.085,'sine',f,2500,.09));break;
    case 'win': [523,659,784,880,1046].forEach((f,i)=>mallet(f,.08+i*.122,.19));
      [784,1046,1318].forEach((f,i)=>tone(f,1.44,.09,.65+i*.065,'sine',f,2200,.04)); break;
    case 'reset': brush(2900,280,.55,.19);[440,330,261].forEach((f,i)=>tone(f,.28,.12,i*.085,'triangle',f*.96,1250)); break;
    case 'star': tone(1046+n%4*131,.84,.105);tone(1568+n%4*196,.63,.055,.093);break;
    case 'peg': mallet([392,523.25,659.25][n]);break;
    case 'sun': tone(640,.23,.14,0,'sine',1175);tone(840,.24,.092,.124,'sine',1570);break;
    case 'switch': tone(825,.061,.12,0,'triangle',530,2000,.002);tone(580,.057,.1,.044,'sine',420);break;
  }
}
function setSound(){
  sound=!sound;
  if(sound){unlock();if(bus) bus.gain.value=.4; sfx('switch')}
  else if(bus) bus.gain.value=0;
  paintToolbar();
}


function animateOnce(el,token,ms=900) {
  if(!el) return;
  el.classList.remove(token);
  el.getBoundingClientRect();
  el.classList.add(token);
  setTimeout(()=>el.classList.remove(token),ms);
}
function outline(id,q,dashed=false,pulse=true){
  const ring=use('die-'+id,'fill="none" stroke="#ffcb52" stroke-width="19" opacity=".21"')+
    use('die-'+id,'fill="none" stroke="#ffe485" stroke-width="11" opacity=".43"')+
    use('die-'+id,`fill="#ffeaa0" fill-opacity=".14" stroke="#bd7b24" stroke-width="6" ${dashed?'stroke-dasharray="20 12" class="dashed"':''}`)+
    use('die-'+id,`fill="none" stroke="#ffdf61" stroke-width="3.5" ${dashed?'stroke-dasharray="20 12" class="dashed"':''}`);
  return group(group(ring,'',pulse?'class="guide"':''),position(q));
}
function clearHint() {
  clearTimeout(hintTimer);cancelAnimationFrame(sweepFrame);
  $('hints').replaceChildren();
  for(const id of ['lightCircle','lightRim']) $(id)?.setAttribute('r',0);
}
function lightSweep(){
  if(!night) return;
  const start=performance.now(),circle=$('lightCircle'),aura=$('lightRim');
  function frame(now){
    const t=clamp((now-start)/1500,0,1);
    const progress=.5-.5*Math.cos(Math.PI*t);
    const x=reduced?cardX:cardX-203+406*progress;
    const y=(difficulty?554:573)-26*Math.sin(t*2*Math.PI);
    const r=(reduced?280:144)*Math.min(t*9,1,(1-t)*9);
    for(const c of [circle,aura]) {
      c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r*(c===circle?1:1.07));
    }
    if(t<1) sweepFrame=requestAnimationFrame(frame);
  }
  sweepFrame=requestAnimationFrame(frame);
}
// A partially built house can still fit either of two equivalent answers.
// Check whole legal completions, so a correct half of a tower is never rejected.
function findHint(state,level,isNight,limit) {
  const sorted=solve(level,isNight).map(answer=>({
    answer,wrong:state.filter(a=>!answer.some(b=>same(a,b)))
  })).sort((a,b)=>a.wrong.length-b.wrong.length);
  const closest=sorted[0];
  if(!closest) return null;
  if(closest.wrong.length) {
    const wrong=closest.wrong.sort(byHeight).pop();
    let lift=wrong;
    while(!removable(state,lift)) lift=blockers(state,lift).sort(byHeight).pop();
    return {remove:lift};
  }
  const next=closest.answer.find(a=>{
    const b=landing(state,a.id,a.p,limit);
    return b && same(a,b);
  });
  return next?{next}:null;
}
function hint(){
  clearHint();sfx('hint');lightSweep();
  const step=findHint(placed,target(),night,H);
  if(!step) return;
  if(step.remove) {
    animateOnce($('toy-'+step.remove.id)?.querySelector('.toy'),'nudge');
    $('hints').innerHTML=outline(step.remove.id,pose(step.remove));
  } else {
    const a=step.next;
    $('hints').innerHTML=outline(a.id,slot(a.id))+outline(a.id,pose(a),true);
  }
  hintTimer=setTimeout(()=>$('hints').replaceChildren(),1950);
}
function blockedPiece(a) {
  sfx('bonk');
  animateOnce($('toy-'+a.id).querySelector('.toy'),'wiggle');
  let tips=new Set(),pending=[a];
  while(pending.length){
    const current=pending.pop(),over=blockers(placed,current);
    if(over.length) pending.push(...over);
    else tips.add(current);
  }
  $('hints').innerHTML=[...tips].map(block=>outline(block.id,pose(block))).join('');
  hintTimer=setTimeout(()=>$('hints').replaceChildren(),1280);
}
function scatter(x,y,party=false){
  const colors=party?['#ffcf65','#e87a66','#93c993','#8cc9de','#ed9fbb','#c4a6e6']:['#fff2ba','#ffce72'];
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  const pieces=Array.from({length:reduced?4:party?30:7},(_,i)=>{
    const r=(party?8:4)+Math.random()*(party?10:4);
    const a=Math.random()*Math.PI*2,dx=party?(Math.random()-.5)*890:Math.cos(a)*54;
    const dy=party?100+Math.random()*315:Math.sin(a)*52;
    const color=colors[i%colors.length];
    const body=path(star(r,.54,party?5:4),color,party?'#a46539':'#fff9c9',party?1.45:.55);
    g.insertAdjacentHTML('beforeend',group(path(star(r,.54,party?5:4),'#b37e49','none',0,'transform="translate(0 2)"')+body));
    return {dx,dy,el:g.lastElementChild,spin:Math.random()*440-220,delay:Math.random()*.22};
  });
  $('fx').appendChild(g);
  const t0=performance.now();
  function frame(now){
    if(!g.isConnected) return;
    let t=(now-t0)/(reduced?430:party?1600:630);
    for(const p of pieces){
      const k=clamp((t-p.delay)/(1-p.delay),0,1);
      const X=x+p.dx*(1-(1-k)**2),Y=y-p.dy*(1-(1-k)**2)+(party?615:23)*k*k;
      p.el.setAttribute('transform',tr(X,Y,Math.min(1,k*7,4-4*k))+` rotate(${p.spin*k})`);
      p.el.setAttribute('opacity',Math.min(1,4*(1-k)));
    }
    if(t<1) requestAnimationFrame(frame);else g.remove();
  }
  requestAnimationFrame(frame);
}
function checkVictory(){
  if(!matches(placed,target().blocks,night)) return false;
  won=true;solved.add(target());
  lamps=new Set(['R','S1']);
  sfx('win');paintPieces();
  $('nextButton').innerHTML=group(button(cardX,756,'next','下一關',symbol('next'),46,true),'','class="next"');
  scatter(center,385,true);
  return true;
}
function toggleLamp(id){
  if(!rectPiece(id)) return;
  if(lamps.has(id)) lamps.delete(id);
  else lamps.add(id);
  paintPieces();sfx('switch');
}
function activate(action,node){
  const [kind,value]=action.split(':');
  const n=Number(value);
  switch(kind){
    case 'hint': hint(); break;
    case 'sound': setSound(); break;
    case 'close': sfx('switch'); closePanel(); break;
    case 'levels':case 'help': sfx('switch');openPanel(kind);break;
    case 'day':case 'night':
      if(night!==(kind==='night')) {sfx('switch');changeLevel(difficulty,kind==='night',0)}
      break;
    case 'easy':case 'hard':
      if(difficulty!==+(kind==='hard')) {sfx('switch');changeLevel(+(kind==='hard'),night,0)}
      break;
    case 'go': sfx('switch');goTo(n);break;
    case 'next': sfx('switch');goTo(number()% (kit.catalog.day.length+kit.catalog.night.length)+1);break;
    case 'star':case 'moon': {
      const item=kind==='moon'?node.lastElementChild:node.querySelector('.spark');
      const m=node.getCTM(),q=svg.createSVGPoint().matrixTransform(m).matrixTransform(svg.getCTM().inverse());
      scatter(q.x,q.y);sfx('star',n||0);animateOnce(item,'chime');break;
    }
    case 'sun': sfx('sun');animateOnce($('rays'),'twirl',1160);break;
    case 'peg': sfx('peg',n);break;
  }
}


/* Pointer and keyboard interaction. A pick-up is provisional until a legal
   drop. Cancellation restores the previous layout without altering the state. */
function localPoint(e){
  const v=svg.createSVGPoint(); v.x=e.clientX;v.y=e.clientY;
  return v.matrixTransform(svg.getScreenCTM().inverse());
}
function beginReset(o) {
  o.start=performance.now();
  const ring=$('progressRing');
  ring.setAttribute('opacity','1');
  function update(now) {
    if(input!==o || o.cancelled || o.done) return;
    let phase=clamp((now-o.start)/800,0,1);
    ring.setAttribute('stroke-dashoffset',1-phase);
    if(phase===1) resetNow(o);
    else o.frame=requestAnimationFrame(update);
  }
  o.frame=requestAnimationFrame(update);
}
function resetNow(o) {
  if(o.done||o.cancelled) return;
  o.done=true;
  sfx('reset');
  changeLevel(difficulty,night,index);
}
function endReset(o,cancelled) {
  cancelAnimationFrame(o.frame);
  if(o.done) return;
  if(!cancelled&&!o.cancelled&&performance.now()-o.start>=800) {resetNow(o);return}
  const ring=$('progressRing');
  ring.setAttribute('opacity','0');
  ring.setAttribute('stroke-dashoffset','1');
  if(!cancelled&&!o.cancelled){
    animateOnce($('ctrl-reset').querySelector('.button-face'),'wiggle');
    ring.animate?.([{opacity:.8,strokeDashoffset:.78},{opacity:0,strokeDashoffset:.96}],{duration:470});
    sfx('switch');
  }
}
function startLift(o,id,point){
  clearHint();
  const old=placed.find(a=>a.id===id);
  o.id=id;
  if(won) {o.type='light';return}
  if(old&&!removable(placed,old)){o.type='blocked';blockedPiece(old);return}
  o.type='drag';o.before=old;
  o.origin=old?pose(old):slot(id);
  o.state=placed.filter(a=>a.id!==id);
  o.dx=old?clamp(o.origin.x-point.x,-blockWidth(id)*.48,blockWidth(id)*.48):0;
  o.dy=old?clamp(o.origin.y-point.y,0,height(id)):height(id)*.5;
  o.current=o.origin;
  o.preview=null;
  sfx('pickup');
  paintPieces(id);
  $('dragLayer').innerHTML=group(looseArt(id),position(o.origin),'filter="url(#moving)" id="movingPiece"');
  svg.classList.add('grabbing');
}
function nearest(o,point){
  if(point.y<108 || point.y>638 || point.x<610 || point.x>1556) return null;
  const x=point.x+o.dx, bridge=o.id==='B';
  const p=clamp(Math.round((x-center)/P+(bridge?.5:1)),0,bridge?1:2);
  if(Math.abs(x-pegX(p+(bridge?.5:0)))>P*(bridge?.89:.58)+19) return null;
  return landing(o.state,o.id,p,H);
}
function movePiece(o,point) {
  const tx=point.x+o.dx,ty=point.y+o.dy-10;
  o.current={x:tx,y:ty,s:1.04};
  $('movingPiece').setAttribute('transform',position(o.current));
  const dest=nearest(o,point);
  if(dest?.p!==o.preview?.p) $('hints').innerHTML=dest?outline(o.id,pose(dest),true,false):'';
  o.preview=dest;
}
function animateDrop(o,dest,returnToTray=false,invalid=false){
  const from=o.current,to=dest?pose(dest):(returnToTray?slot(o.id):o.origin);
  const start=performance.now(), duration=reduced?65:invalid?340:285;
  const mover=$('movingPiece');
  motion={};
  function commit() {
    if(!motion) return;
    motion=null;
    $('dragLayer').replaceChildren();
    if(!invalid) {
      placed=dest?[...o.state,dest]:o.state;
      sfx('drop',dest?dest.y+tall(dest.id)-1:0);
      if(checkVictory()) return;
    }
    paintPieces();
  }
  function tick(now){
    if(!motion) return;
    let t=clamp((now-start)/duration,0,1);
    let k=Math.min(1,t/.7), tail=Math.max(0,(t-.7)/.3);
    let bounce=Math.sin(tail*Math.PI),a=1-(1-k)**3;
    let b=to.y>=from.y?k*k:1-(1-k)**2;
    if(invalid){
      a=b=t===1?1:1-Math.exp(-6.9*t)*Math.cos(8.6*t);
      bounce=0;
    }
    const x=from.x+(to.x-from.x)*a,y=from.y+(to.y-from.y)*b-7*bounce;
    const scale=from.s+(to.s-from.s)*a;
    const squeeze=Math.sin(tail*Math.PI*2)*.042;
    mover.setAttribute('transform',`translate(${x} ${y}) scale(${scale*(1+squeeze)} ${scale*(1-squeeze)})`);
    if(t<1) motion.frame=requestAnimationFrame(tick);
    else commit();
  }
  motion.finish=commit;
  motion.frame=requestAnimationFrame(tick);
}
function finishLift(o,point,cancelled) {
  svg.classList.remove('grabbing');
  $('hints').replaceChildren();
  const d=!cancelled&&o.moved?nearest(o,point):null;
  const back=!cancelled&&o.moved&&o.before&&point.x>=604&&point.x<=1556&&point.y>=640&&point.y<=881;
  if(d||back) animateDrop(o,d,back);
  else {
    if(!cancelled&&o.moved) sfx('bonk');
    animateDrop(o,null,false,true);
  }
}
function stopInput(e,cancelled=false) {
  const o=input;
  if(!o || o.keyboard || (e&&e.pointerId!==o.pointer)) return;
  input=null;
  const point=e?localPoint(e):o.initial;
  if(svg.hasPointerCapture(o.pointer)) svg.releasePointerCapture(o.pointer);
  o.node?.classList.remove('pressing');
  if(o.type==='drag') finishLift(o,point,cancelled);
  else if(o.action==='reset') endReset(o,cancelled);
  else if(!cancelled&&!o.cancelled) {
    if(o.type==='light'&&!o.moved) toggleLamp(o.id);
    if(o.type==='button') activate(o.action,o.node);
  }
}
svg.addEventListener('pointerdown',e=>{
  if(input || !e.isPrimary || e.button!==0) return;
  unlock();
  const node=e.target.closest('[data-act],[data-piece]');
  if(!node||modal&&!$('popup').contains(node)) return;
  e.preventDefault();
  if(motion){cancelAnimationFrame(motion.frame);motion.finish()}
  cancelKeyboardSelection();
  const point=localPoint(e);
  svg.setPointerCapture(e.pointerId);
  const o=input={pointer:e.pointerId,initial:point,node,moved:false};
  if(node.dataset.piece) startLift(o,node.dataset.piece,point);
  else {
    o.type='button';o.action=node.dataset.act;
    node.classList.add('pressing');
    if(o.action==='reset') beginReset(o);
  }
});
svg.addEventListener('pointermove',e=>{
  const o=input;
  if(!o||o.pointer!==e.pointerId||o.cancelled||o.done) return;
  e.preventDefault();
  const p=localPoint(e), dist=Math.hypot(p.x-o.initial.x,p.y-o.initial.y);
  if(dist>5) o.moved=true;
  if(o.type==='drag'&&o.moved) movePiece(o,p);
  if(o.type==='button'&&dist>58){
    o.cancelled=true;o.node.classList.remove('pressing');
    if(o.action==='reset') endReset(o,true);
  }
});
svg.addEventListener('pointerup',e=>stopInput(e));
svg.addEventListener('pointercancel',e=>stopInput(e,true));
svg.addEventListener('lostpointercapture',e=>stopInput(e,true));
svg.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{
  if(input?.keyboard) {endReset(input,true);input=null}
  else if(input) stopInput(null,true);
  cancelKeyboardSelection();
});
function cancelKeyboardSelection(){
  if(!justSelected) return;
  justSelected=null;clearHint();
}
function showKeyboardSelection() {
  const {id,options,i}=justSelected, a=options[i];
  const q=placed.find(p=>p.id===id);
  $('hints').innerHTML=outline(id,q?pose(q):slot(id),false,false)+outline(id,a?pose(a):slot(id),true,false);
}
function keyboardPick(id) {
  if(won){toggleLamp(id);$('toy-'+id)?.focus();return}
  if(justSelected) {
    const {options,i}=justSelected, a=options[i];
    placed=placed.filter(q=>q.id!==id);
    if(a) placed.push(a);
    cancelKeyboardSelection();
    sfx('drop',a?.y||0);
    if(!checkVictory()) {paintPieces();$('toy-'+id)?.focus()}
    else $('ctrl-next').focus();
    return;
  }
  clearHint();
  const q=placed.find(p=>p.id===id);
  if(q&&!removable(placed,q)) {blockedPiece(q);return}
  const options=[0,1,2].map(p=>landing(placed.filter(a=>a.id!==id),id,p,H)).filter(Boolean);
  if(q) options.push(null);
  if(!options.length) {sfx('bonk');return}
  justSelected={id,options,i:0};sfx('pickup');showKeyboardSelection();
}
window.addEventListener('keydown',e=>{
  if(input||motion) return;
  if(e.key==='Escape'){cancelKeyboardSelection();if(modal) closePanel();return}
  if(e.key==='Tab'){
    cancelKeyboardSelection();
    if(modal){
      const buttons=[...$('popup').querySelectorAll('[tabindex]')];
      const next=(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length;
      buttons[next].focus({preventScroll:true});e.preventDefault();
    }
    return;
  }
  if(justSelected&&e.key.startsWith('Arrow')){
    const s=justSelected;
    s.i=(s.i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+s.options.length)%s.options.length;
    showKeyboardSelection();e.preventDefault();return;
  }
  if(!['Enter',' '].includes(e.key)||e.repeat) return;
  const el=e.target.closest?.('[data-act],[data-piece]');
  if(!el||modal&&!$('popup').contains(el)) return;
  e.preventDefault();unlock();
  if(el.dataset.piece){keyboardPick(el.dataset.piece);return}
  const action=el.dataset.act;
  if(action==='reset'){input={keyboard:true,action};beginReset(input)}
  else activate(action,el);
});
window.addEventListener('keyup',e=>{
  if(input?.keyboard&&['Enter',' '].includes(e.key)){
    endReset(input,false);input=null;
  }
});


makePaints();
draw();
