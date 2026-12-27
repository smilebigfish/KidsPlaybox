'use strict';
// Square and circle share the same eight clockwise sectors in each byte.
const R = 82, HALF = 100;
const P = ['#FFF9EB','#E85A5A','#F5D23D','#F58B34','#3496DC','#8E5BC9','#3DB868','#8C5A3C'];
const primary = {R:1, Y:2, B:4};
const channel = {R:'r', Y:'y', B:'b'};
const rot8 = (b,k) => ((b << k) | (b >>> (8-k))) & 255;
const rot90 = m => (rot8(m >>> 8,2) << 8) | rot8(m & 255,2);
function rotDeg(m,steps) {
  for (let i=0; i<(steps & 3); i++) m=rot90(m);
  return m;
}
const TILES = [
  ['R1',0xF0F0,'紅色左半片'], ['R2',0x00C3,'紅色半圓'], ['R3',0x00FF,'紅色圓形'],
  ['Y1',0x7878,'黃色三角形'], ['Y2',0xC300,'黃色拱門'], ['Y3',0xFF00,'黃色圓孔框'],
  ['B1',0x3C3C,'藍色下半片'], ['B2',0x3030,'藍色小方塊'], ['B3',0xCCCC,'藍色對角方塊']
].map(([id,baseMask,label]) => {
  const uniqueSteps=[], rots=[];
  for(let s=0;s<4;s++) {
    const m=rotDeg(baseMask,s);
    if(!rots.includes(m)){rots.push(m); uniqueSteps.push(s)}
  }
  return {id,baseMask,label,color:id[0],uniqueSteps,rots};
});
const tile = Object.fromEntries(TILES.map(t=>[t.id,t]));
const sets = { easy:TILES.filter(t=>t.id[1]!=='3'), hard:TILES };
const quota = { easy:2, hard:3 };
const maskOf = p => rotDeg(tile[p.id].baseMask,p.step);
function buildTarget(solution) {
  const out={r:0,y:0,b:0};
  for (const p of solution) out[channel[p.id[0]]] |= maskOf(p);
  return out;
}
function key({r,y,b}) {return r+','+y+','+b}
function equal(a,b) {return a.r===b.r && a.y===b.y && a.b===b.b}
function pigment({r,y,b},i) {return ((r>>>i)&1) | (((y>>>i)&1)<<1) | (((b>>>i)&1)<<2)}
function signature(state) {
  const sig=Array(8).fill(0);
  for(let i=0;i<16;i++) sig[pigment(state,i)] |= 1<<i;
  return sig;
}

// Enumerate tile subsets once per query. Only distinct rotations are branches.
function search(tiles,target,maxPick,limit) {
  let count=0, solution=null;
  const path=[];
  function dfs(i,n,r,y,b) {
    if(count>=limit) return;
    if(n===maxPick) {
      if(r===target.r && y===target.y && b===target.b) {
        ++count;
        if(!solution) solution=path.slice();
      }
      return;
    }
    if(tiles.length-i < maxPick-n) return;
    dfs(i+1,n,r,y,b);
    const t=tiles[i];
    for(let s=0;s<t.rots.length && count<limit;s++) {
      const m=t.rots[s];
      const nr=t.color==='R' ? r|m : r;
      const ny=t.color==='Y' ? y|m : y;
      const nb=t.color==='B' ? b|m : b;
      if((nr & ~target.r) || (ny & ~target.y) || (nb & ~target.b)) continue;
      path.push({id:t.id,step:t.uniqueSteps[s]});
      dfs(i+1,n+1,nr,ny,nb);
      path.pop();
    }
  }
  dfs(0,0,0,0,0);
  return {count,solution};
}
function countSolutions(tiles,target,maxPick,stopAt=2) {
  return search(tiles,target,maxPick,stopAt).count;
}
function solvePuzzle(tiles,target,maxPick) {
  return search(tiles,target,maxPick,1).solution;
}

const PRESET_LEVELS = {
  easy: [
    { id: '01', sol: [{ id: 'R1', step: 0 }, { id: 'B1', step: 2 }] },
    { id: '02', sol: [{ id: 'Y2', step: 0 }, { id: 'B1', step: 2 }] },
    { id: '03', sol: [{ id: 'R2', step: 0 }, { id: 'Y2', step: 0 }] },
    { id: '04', sol: [{ id: 'R1', step: 3 }, { id: 'Y1', step: 0 }] },
    { id: '05', sol: [{ id: 'Y1', step: 0 }, { id: 'B2', step: 0 }] },
    { id: '06', sol: [{ id: 'R2', step: 1 }, { id: 'B2', step: 3 }] },
    { id: '07', sol: [{ id: 'Y2', step: 2 }, { id: 'B2', step: 0 }] },
    { id: '08', sol: [{ id: 'R1', step: 2 }, { id: 'Y1', step: 3 }] }
  ],
  hard: [
    { id: '01', sol: [{ id: 'R2', step: 0 }, { id: 'Y2', step: 0 }, { id: 'B1', step: 0 }] },
    { id: '02', sol: [{ id: 'R2', step: 0 }, { id: 'Y2', step: 2 }, { id: 'B3', step: 0 }] },
    { id: '03', sol: [{ id: 'R3', step: 0 }, { id: 'Y3', step: 0 }, { id: 'B2', step: 0 }] },
    { id: '04', sol: [{ id: 'R1', step: 0 }, { id: 'Y2', step: 2 }, { id: 'B2', step: 2 }] },
    { id: '05', sol: [{ id: 'R3', step: 0 }, { id: 'Y3', step: 0 }, { id: 'B1', step: 0 }] },
    { id: '06', sol: [{ id: 'R2', step: 2 }, { id: 'Y3', step: 0 }, { id: 'B3', step: 1 }] },
    { id: '07', sol: [{ id: 'R3', step: 0 }, { id: 'Y2', step: 1 }, { id: 'B1', step: 1 }] },
    { id: '08', sol: [{ id: 'R1', step: 1 }, { id: 'Y2', step: 2 }, { id: 'B3', step: 0 }] },
    { id: '09', sol: [{ id: 'R3', step: 0 }, { id: 'Y1', step: 0 }, { id: 'B1', step: 0 }] },
    { id: '10', sol: [{ id: 'R1', step: 0 }, { id: 'Y1', step: 2 }, { id: 'B3', step: 0 }] }
  ]
};

function variants(mode,c) {
  return sets[mode].filter(t=>t.color===c).flatMap(t=>t.uniqueSteps.map(step=>({id:t.id,step})));
}
const catalog={easy:[],hard:[]};
function validateCatalog() {
  for (const [c,n] of [['R',9],['Y',9],['B',10]]) {
    const masks=variants('hard',c).map(maskOf);
    console.assert(masks.length===n && new Set(masks).size===n,'Rotation count',c);
    for (const m of masks) console.assert(rotDeg(m,4)===m && rot90(rot90(rot90(rot90(m))))===m,'Full turn');
  }
  for (const mode of ['easy','hard']) {
    const unique=new Set();
    let overlaps=0;
    const [red,yellow,blue]=['R','Y','B'].map(c=>variants(mode,c));
    function include(sol) {
      const t=buildTarget(sol);
      if((t.r&t.b)|(t.b&t.y)|(t.r&t.y)) overlaps++;
      unique.add(key(t));
      console.assert(countSolutions(sets[mode],t,quota[mode],2)===1,'Catalog',mode,key(t));
      catalog[mode].push(t);
    }
    if(mode==='easy') {
      for(const [a,b] of [[red,yellow],[red,blue],[yellow,blue]]) {
        for(const x of a) for(const y of b) include([x,y]);
      }
      console.assert(unique.size===192 && overlaps===132 && unique.size-overlaps===60,'Easy totals');
    } else {
      for(const r of red) for(const y of yellow) for(const b of blue) include([r,y,b]);
      console.assert(unique.size===810,'Hard totals');
    }
    for(const l of PRESET_LEVELS[mode]) {
      const t=buildTarget(l.sol);
      console.assert(unique.has(key(t)) && countSolutions(sets[mode],t,quota[mode],2)===1,'Level',mode,l.id);
    }
  }
  const sig=signature(buildTarget(PRESET_LEVELS.hard[4].sol));
  console.assert(sig[2]===0xC300 && sig[1]===0x00C3 && sig[6]===0x3C00 &&
                 sig[5]===0x003C && sig[7]===0,'Reference art');
}
validateCatalog();

// Each edge starts at a circle vertex (0..7), square vertex (8..15), or the centre (16).
// Cancelling opposite edges yields a clean silhouette for any subset, including holes.
const vertices=[];
const round6=n=>Number(n.toFixed(6));
for(let ring=0;ring<2;ring++) {
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4, x=Math.sin(a), y=-Math.cos(a);
    const q=ring ? HALF/Math.max(Math.abs(x),Math.abs(y)) : R;
    vertices.push(round6(q*x)+' '+round6(q*y));
  }
}
vertices.push('0 0');
const edges=Array.from({length:16},(_,i)=>{
  const a=i%8, b=(a+1)%8;
  return i<8 ? [[16,a],[a,b,1],[b,16]] : [[a,a+8],[a+8,b+8],[b+8,b],[b,a,0]];
});
function boundary(mask) {
  const pending=new Map();
  for(let i=0;i<16;i++) {
    if(!(mask & (1<<i))) continue;
    for(const e of edges[i]) {
      const [a,b]=e;
      if(!pending.delete(b*17+a)) pending.set(a*17+b,e);
    }
  }
  let d='';
  while(pending.size) {
    const start=pending.values().next().value[0];
    let at=start;
    d+='M'+vertices[start];
    do {
      const [a,b,sweep]=Array.from(pending.values()).find(e=>e[0]===at);
      pending.delete(a*17+b);
      d+=(sweep==null ? 'L' : 'A'+R+' '+R+' 0 0 '+sweep+' ')+vertices[b];
      at=b;
    } while(at!==start);
    d+='Z';
  }
  return d;
}
const sectors=edges.map((_,i)=>boundary(1<<i));
for(const t of TILES) t.d=boundary(t.baseMask);
// Match the draw order on both sides of every diameter. Each sector's own
// colour seals subpixel gaps. The union fills above it keep the edges at the
// mathematical radius and centre, unaffected by the width of the underpaint.
const octantOrder=[6,7,5,0,4,1,3,2];
const paintOrder=[...octantOrder.map(i=>i+8),...octantOrder];
const outlines=new Map();
function mosaic(state,empty='url(#glassBed)') {
  const color=k=>k?P[k]:empty;
  const base=paintOrder.map(i=>{
    const col=color(pigment(state,i));
    return `<path d="${sectors[i]}" fill="${col}" stroke="${col}" stroke-width="0.9" stroke-linejoin="round"/>`;
  }).join('');
  const top=signature(state).map((mask,k)=>{
    if(!mask) return '';
    if(!outlines.has(mask)) outlines.set(mask,boundary(mask));
    return `<path d="${outlines.get(mask)}" fill="${color(k)}" fill-rule="evenodd"/>`;
  }).join('');
  return base+top;
}
function shape(id,step=0,fill=P[primary[id[0]]],extra='') {
  return `<path d="${tile[id].d}" fill="${fill}" transform="rotate(${90*step})" ${extra}/>`;
}
function pane(id,step=0) {
  return `<g clip-path="url(#smallClip)">
    <rect x="-100" y="-100" width="200" height="200" fill="url(#clear)"/>
    ${shape(id,step)}<use href="#acrylic"/></g>`;
}

// All sound is synthesized on the first user gesture and can be muted immediately.
const audio=(()=>{
  let ctx=null, volume=null, enabled=true;
  const keys={R1:523.25,R2:587.33,R3:659.25,Y1:698.46,Y2:739.99,Y3:783.99,B1:880,B2:987.77,B3:1046.5};
  const dots=[0,523.25,698.46,659.25,880,987.77,783.99,392];
  function unlock() {
    if(!enabled) return;
    try {
      if(!ctx) {
        const Audio=window.AudioContext || window.webkitAudioContext;
        if(!Audio) return;
        ctx=new Audio();
        volume=ctx.createGain();
        volume.gain.value=.56;
        volume.connect(ctx.destination);
      }
      if(ctx.state==='suspended'||ctx.state==='interrupted') ctx.resume().catch(()=>{});
    } catch {}
  }
  function tone(f,delay=0,dur=.28,gain=.105,type='sine',to=0) {
    if(!enabled || !ctx || !volume) return;
    const start=ctx.currentTime+delay, o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type;
    o.frequency.setValueAtTime(f,start);
    if(to) o.frequency.exponentialRampToValueAtTime(to,start+dur*.84);
    g.gain.setValueAtTime(.0001,start);
    g.gain.exponentialRampToValueAtTime(gain,start+.008);
    g.gain.exponentialRampToValueAtTime(.0001,start+dur);
    o.connect(g); g.connect(volume);
    o.start(start); o.stop(start+dur+.02);
    o.onended=()=>{o.disconnect();g.disconnect()};
  }
  function bell(f,delay=0,d=.48,v=.13) {
    tone(f,delay,d,v); tone(f*2.003,delay,d*.55,v*.21,'triangle');
    tone(f*3.01,delay,d*.32,v*.07);
  }
  function sequence(notes,interval=.085,d=.55,v=.095) {
    notes.forEach((f,i)=>bell(f,i*interval,d,v));
  }
  function sparkle() {bell(1318.51,.045,.38,.057);bell(1760,.115,.46,.04)}
  return {
    unlock, get enabled(){return enabled},
    toggle(){
      enabled=!enabled;
      if(enabled) unlock();
      if(volume) volume.gain.setTargetAtTime(enabled ? .56:0,ctx.currentTime,.008);
      if(enabled) sequence([659,880],.085,.36);
    },
    pickup:id=>bell(keys[id],0,.32,.09),
    placed(id) {bell(keys[id]*1.5,0,.33,.067);tone(keys[id]*.5,.016,.43,.12);tone(keys[id]*.75,.018,.38,.066)},
    click:()=>bell(587.33,0,.22,.065),
    turn(s) {tone(330+25*s,0,.105,.075,'triangle',800+45*s);bell(800+60*s,.042,.21,.06)},
    bounce:()=>tone(386,0,.24,.13,'sine',180),
    win:()=>sequence([523.25,659.25,783.99,987.77,1174.66,1567.98],.092,.96,.118),
    reset:()=>sequence([1174.66,987.77,783.99,659.25,523.25],.062,.52),
    hint:()=>sequence([783.99,1046.5],.115,.44),
    dot:n=>bell(dots[n],0,.72,.16), sparkle
  };
})();

const $=id=>document.getElementById(id);
const svg=$('game');
const cx=1076,cy=376,well=384;
const coral='#F2997A',ink='#5E544C';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const group=(x,y,body,attrs='')=>`<g transform="translate(${x} ${y})" ${attrs}>${body}</g>`;
const use=(id,scale=1,col=ink)=>`<use href="#${id}" transform="scale(${scale})" color="${col}"/>`;
const rect=(size,r,fill,more='')=>`<rect x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" rx="${r}" fill="${fill}" ${more}/>`;
const hit=(w,h,r)=>`<rect class="hit" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${r}" fill="transparent"/>`;
function button(action,label,x,y,body,area=hit(98,112,42),value='',extra='') {
  return group(x,y,area+`<g class="surface pass"><g id="face-${action}${value}">${body}</g></g>`,
    `role="button" tabindex="0" id="btn-${action}${value}" data-action="${action}" data-value="${value}" aria-label="${label}" ${extra}`);
}
function retrigger(node,cls) {
  if(!node) return;
  node.classList.remove(cls);
  node.getBoundingClientRect();
  node.classList.add(cls);
}
const digits=[
  'M0-15C-8-15-11-9-11 0S-8 15 0 15S11 9 11 0S8-15 0-15Z',
  'M-7-9L2-15V15',
  'M-10-9C-8-18 10-17 10-7C10 0-1 6-10 14H11',
  'M-9-14H9L-1-2C14-4 15 15 1 15Q-6 15-10 11',
  'M6 15V-15H3L-12 5H12',
  'M9-14H-7L-9-1C-3-5 10-5 10 6C10 16-2 17-10 12',
  'M8-13C-3-20-13-7-10 7C-8 18 10 18 10 6C10-4-3-6-9 2',
  'M-10-14H10L-4 15',
  'M0 0C-13-1-12-15 0-15S13-1 0 0C-14 1-14 15 0 15S14 1 0 0Z',
  'M-8 13C3 20 13 7 10-7C8-18-10-18-10-6C-10 4 3 6 9-2'
];
function numeral(s) {
  return s.split('').map((n,i)=>group(i*35-17.5,0,`<path d="${digits[+n]}" stroke="#FFFEF8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)).join('');
}

// Each mode keeps its own shuffled bag. History makes the previous arrow reversible.
let mode='hard',levelIndex=4,target=buildTarget(PRESET_LEVELS.hard[4].sol);
let placed=[{id:'Y3',step:0},{id:'B1',step:0}],active='B1',won=false,help=false;
let slots={},hintTimer=0,celebrateTimer=0,gesture=null,resetDelay=0,resetFrame=0;
const historyByMode={easy:[],hard:[]},bags={easy:[],hard:[]};
const maxPick=()=>quota[mode];
const presets=()=>PRESET_LEVELS[mode];
const findPlaced=id=>placed.find(p=>p.id===id);
const currentArt=()=>buildTarget(placed);
const inside=p=>Math.abs(p.x-cx)<=228 && Math.abs(p.y-cy)<=228;
function nextRandom() {
  const bag=bags[mode];
  if(!bag.length) {
    bag.push(...catalog[mode]);
    for(let i=bag.length-1;i>0;--i) {
      const j=Math.floor(Math.random()*(i+1));
      [bag[i],bag[j]]=[bag[j],bag[i]];
    }
    if(equal(bag[bag.length-1],target)) [bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];
  }
  const t=bag.pop();
  console.assert(countSolutions(sets[mode],t,maxPick())===1,'Random');
  return t;
}
function drawTools() {
  $('modes').innerHTML=['easy','hard'].map((m,i)=>button('mode',i?'困難，九片選三片':'簡單，六片選兩片',
    i?192:68,40,use(m+'Icon'),hit(128,110,34),m)).join('');
  $('nav').innerHTML=button('prev','上一關',-70,0,use('chevron',-0.88,'#FFFAEF'),hit(72,110,22))+
    button('next','下一關',70,0,use('chevron',.88,'#FFFAEF'),hit(72,110,22));
  const disc=use('disc');
  $('tools').innerHTML=button('hint','提示',1204,72,disc+use('bulb',.97),undefined)+
    button('sound','音效',1302,72,disc+use('horn',.95)+`<g id="speaker"></g>`)+
    button('reset','長按 0.8 秒清空燈箱',1400,72,disc+use('resetIcon',1,coral)+
      `<circle id="progress" r="42" pathLength="100" fill="none" stroke="${coral}" stroke-linecap="round" stroke-width="5" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)" opacity="0"/>`)+
    button('help','遊戲說明',1498,72,disc+use('question'));
  $('turn').innerHTML=button('rotate','順時針旋轉 90 度',1367,564,`<g id="turnHalo"></g>`+disc+use('rotateIcon',1.04),hit(114,114,52));
  $('victory').innerHTML=button('advance','過關，前往下一關',705,323,
    `<circle r="59" fill="url(#coral)" filter="url(#soft)"/>${use('chevron',1.6,'#FFFDF8')}`,hit(158,146,64))+
    button('shuffle','隨機挑戰',705,456,disc+use('shuffle',.94,coral),hit(116,112,48));
  drawSound();
}
function drawSound() {
  $('speaker').innerHTML=audio.enabled ? use('soundWaves',.95):group(11,0,use('cross',.62,coral));
  $('btn-sound').setAttribute('aria-pressed',audio.enabled);
  $('btn-sound').setAttribute('aria-label',audio.enabled?'關閉音效':'開啟音效');
}
function drawLevel() {
  const label=presets()[levelIndex]?.id;
  $('badge').innerHTML=label?numeral(label):use('stars',1.07,'#FFFEF7');
  $('badge').setAttribute('aria-label',label?'第 '+label+' 關':'隨機挑戰');
  $('knob').style.transform=`translate(${mode==='easy'?68:192}px,40px)`;
  ['easy','hard'].forEach(m=>{
    $('face-mode'+m).setAttribute('opacity',m===mode?1:.46);
    $('btn-mode'+m).setAttribute('aria-pressed',mode===m);
  });
  $('target').innerHTML=mosaic(target,'#FAF8F3');
  $('targetBed').setAttribute('opacity',(target.r|target.y|target.b)===65535 ? 0 : .09);
  slots={};
  const hard=mode==='hard', size=hard?84:118, step=hard?98:148;
  sets[mode].forEach(({id},i)=>{
    slots[id]={x:cx+(i-(sets[mode].length-1)/2)*step,y:747,size,step};
  });
}
function glow(size) {
  return `<g class="breathe">${rect(size+19,19,'#FFC344','opacity=".85" filter="url(#glow)"')}
    ${rect(size+9,14,'none','stroke="#FFCA62" stroke-width="5"')}</g>`;
}
function drawTray(floating='') {
  $('tray').innerHTML=sets[mode].map(({id,label})=>{
    const {x,y,size,step}=slots[id], k=size/200;
    if(findPlaced(id) || floating===id) {
      return group(x,y,
        rect(size+2,8,'url(#trayEdge)')+rect(size-1,7,'url(#channel)','opacity=".64"')+
        `<g transform="scale(${k})" clip-path="url(#smallClip)" opacity=".23">${shape(id)}</g>`,'class="pass"');
    }
    const content=`<g id="halo-${id}"></g>`+
      rect(size,8,'#EEE7D9','filter="url(#tileShadow)"')+
      `<g transform="scale(${k})">${pane(id)}</g>`;
    return button('tray',label,x,y,content,hit(step,size+40,10),id);
  }).join('');
}
const chipPosition=i=>({x:744,y:cy+(i-(maxPick()-1)/2)*113,size:78});
function drawChips() {
  let html='';
  for(let i=0;i<maxPick();i++) {
    const {x,y,size}=chipPosition(i), p=placed[i];
    if(!p) {
      html+=group(x,y,rect(size+1,12,'#FFFEF9','transform="translate(0 1.8)"')+
        rect(size,12,'url(#channel)')+rect(size-5,10,'#EFEAE1','opacity=".69"'),'class="pass"');
      continue;
    }
    const selected=p.id===active;
    const art=`<g id="cue-${p.id}"></g>`+(selected?rect(size+12,14,'none','stroke="#F2997A" stroke-width="4.5"'):'')+
      rect(size,7,'#F5EDE2','filter="url(#tileShadow)"')+
      `<g id="chipSpin-${p.id}"><g transform="scale(${size/200})">${pane(p.id,p.step)}</g></g>`;
    html+=button('chip',tile[p.id].label+'，'+(selected?'再點一下旋轉':'選取')+'，拖出可取回',x,y,art,
      hit(size+34,size+34,17),p.id,`aria-pressed="${selected}"`);
    if(selected) html+=button('remove','取出'+tile[p.id].label,x+42,y-42,
      `<circle r="16.5" fill="url(#ivory)" filter="url(#tileShadow)"/>`+use('cross',.55,ink),hit(56,56,25),p.id);
  }
  $('chips').innerHTML=html;
  $('chips').classList.toggle('hidden',won);
  $('chips').setAttribute('aria-hidden',won);
}
function drawIndicators() {
  $('dots').innerHTML=Array.from({length:maxPick()},(_,i)=>{
    const used=i<placed.length;
    return group((i-(maxPick()-1)/2)*32,0,
      `<circle r="8" cy="1.2" fill="#FFF"/><circle r="8" fill="${used?'url(#coral)':'#E6DED2'}"/>`);
  }).join('');
  const disabled=!placed.length;
  $('btn-rotate').setAttribute('opacity',disabled ? .52:1);
  $('btn-rotate').setAttribute('aria-disabled',disabled);
  $('btn-rotate').setAttribute('tabindex',disabled?-1:0);
  $('board').setAttribute('aria-label',won?'完成了！點一下放彩紙':active?'燈箱，旋轉'+tile[active].label:'空燈箱');
  $('turn').classList.toggle('hidden',won);
  $('victory').classList.toggle('hidden',!won);
  $('victory').setAttribute('aria-hidden',!won);
  $('turn').setAttribute('aria-hidden',won);
  $('winLight').classList.toggle('hidden',!won);
}
function drawPosition() {
  $('mosaic').innerHTML=mosaic(currentArt());
  drawTray(); drawChips(); drawIndicators();
}

// The diagrams are interactive. Every coloured circle can be played like a key.
function colorFormula(x,y,colors,out) {
  const all=[...colors,out], spacing=66;
  return group(x,y,all.map((n,i)=>{
    const dx=i*spacing;
    const op=!i?'':i===all.length-1?
      '<rect x="-9" y="-5" width="18" height="3.4" rx="1.7"/><rect x="-9" y="2" width="18" height="3.4" rx="1.7"/>':
      '<rect x="-9" y="-1.7" width="18" height="3.4" rx="1.7"/><rect x="-1.7" y="-9" width="3.4" height="18" rx="1.7"/>';
    const names=['','紅色','黃色','橘色','藍色','紫色','綠色','可可棕色'];
    const uid=n+'-'+x+'-'+i;
    return group(dx-33,0,op,'fill="#B4A796"')+
      button('note',names[n],dx,0,`<circle r="19" fill="${P[n]}"/>`,hit(64,68,26),uid);
  }).join(''));
}
function buildGuide() {
  const line=(y,str)=>`<text x="437" y="${y}" font-size="27" font-weight="600" fill="${ink}">${str}</text>`;
  const rule=y=>`<rect x="213" y="${y}" width="1174" height="2" rx="1" fill="#EFE9DD"/>`;
  $('guide').innerHTML=`
    <rect x="-5000" y="-5000" width="11600" height="10900" fill="rgba(94,84,76,0.28)" data-action="close"/>
    <g class="reveal">
      <rect x="165" y="47" width="1270" height="806" rx="40" fill="#FFFCF6" filter="url(#cardShadow)"/>
      <text id="guideTitle" x="800" y="134" font-size="48" font-weight="800" text-anchor="middle" fill="${ink}">透明色片變變樂</text>
      ${button('close','關閉說明',1364,114,`<circle r="33" fill="#F2EBE0"/>`+use('cross',1.05),hit(100,100,50))}
      ${group(300,225,'<rect x="-88" y="-36" width="176" height="72" rx="36" fill="url(#channel)"/>'+group(-40,0,use('easyIcon',1.07))+group(40,0,use('hardIcon',1.05)))}
      ${line(234,'左上切換難度：簡單 6 片選 2 片；困難 9 片選 3 片。')}
      ${rule(288)}
      ${group(300,378,use('hardIcon',1.89))}
      ${line(342,'混色魔法：紅＋黃＝橘、黃＋藍＝綠、紅＋藍＝紫、三色疊合＝可可棕。')}
      ${colorFormula(466,410,[1,2],3)}${colorFormula(692,410,[2,4],6)}
      ${colorFormula(918,410,[1,4],5)}${colorFormula(1144,410,[1,2,4],7)}
      ${rule(465)}
      ${group(266,529,rect(68,6,'#EEE7D9')+'<g transform="scale(.34)">'+pane('B2')+'</g>')}
      ${group(353,529,use('rotateIcon',1.35,coral))}
      ${line(538,'點或拖曳色片放進燈箱，再點色片或右下旋轉鈕順時針轉 90°。')}
      ${rule(591)}
      ${group(300,651,'<circle r="42" fill="#FFF1D2"/>'+use('bulb',1.25,'#E7AB3F'))}
      ${line(661,'點燈泡提示，會提醒該移走、旋轉或放入哪一片色片。')}
      ${rule(715)}
      ${group(300,776,'<circle r="41" fill="#F7F0E6"/><circle r="42" fill="none" stroke="#F2997A" stroke-width="6" stroke-dasharray="205 70" stroke-linecap="round" transform="rotate(-90)"/>'+use('resetIcon',1.15,coral))}
      ${line(785,'長按重置鈕 0.8 秒清空燈箱；點左側已放小卡可單獨取出或旋轉。')}
    </g>`;
}
function showHelp(open) {
  help=open;
  clearHint();
  $('guide').classList.toggle('hidden',!help);
  $('guide').setAttribute('aria-hidden',!help);
  $('play').setAttribute('aria-hidden',help);
  if(help) {
    if(document.activeElement!==document.body) document.activeElement.blur();
  } else {
    svg.focus({preventScroll:true});
  }
}

const motions=new Map();
function stopMotion(name,finish=false) {
  const task=motions.get(name);
  if(!task) return;
  cancelAnimationFrame(task.frame);
  motions.delete(name);
  if(finish) task.done();
}
function animate(name,duration,draw,done=()=>{}) {
  stopMotion(name);
  if(reduce.matches) {draw(1);done();return}
  const start=performance.now(), task={done,frame:0};
  motions.set(name,task);
  function tick(now) {
    const p=Math.min(1,Math.max(0,(now-start)/duration));
    draw(p);
    if(p<1) task.frame=requestAnimationFrame(tick);
    else {motions.delete(name);done()}
  }
  draw(0);
  task.frame=requestAnimationFrame(tick);
}
function clearHint() {
  clearTimeout(hintTimer);
  $('demo').innerHTML='';
  $('wellCue').innerHTML='';
  $('turnHalo').innerHTML='';
  for(const n of document.querySelectorAll('[id^="halo-"],[id^="cue-"]')) n.innerHTML='';
  for(const n of document.querySelectorAll('#play .wiggle,#play .pulse')) n.classList.remove('wiggle','pulse');
}
function hint() {
  clearHint();
  if(won) {celebrate();return}
  const sol=solvePuzzle(sets[mode],target,maxPick());
  if(!sol) return;
  audio.hint();
  const extra=placed.find(p=>!sol.some(s=>s.id===p.id));
  const wrong=placed.find(p=>sol.some(s=>s.id===p.id && maskOf(s)!==maskOf(p)));
  if(extra || wrong) {
    active=(extra||wrong).id;
    drawChips();drawIndicators();
    $('cue-'+active).innerHTML=glow(83);
    if(extra) {
      $('face-chip'+active).classList.add('wiggle');
      $('face-remove'+active).classList.add('pulse');
    } else {
      $('face-rotate').classList.add('pulse');
      $('turnHalo').innerHTML='<circle r="46" fill="#FFCA62" filter="url(#glow)" class="breathe"/>';
      $('wellCue').innerHTML=`<g class="hint">
        <path d="M-204-247H166Q248-247 248-165V76" fill="none" stroke="#F2997A" stroke-width="8"
          stroke-linecap="round" stroke-dasharray="10 19"/>
        <path d="M229 67Q230 63 235 65L248 73L261 65Q266 63 267 67L252 94Q248 99 244 94Z" fill="#F2997A"/>
      </g>`;
    }
  } else {
    const next=sol.find(s=>!findPlaced(s.id));
    if(!next) return;
    const {id,step}=next;
    $('halo-'+id).innerHTML=glow(slots[id].size);
    $('face-tray'+id).classList.add('pulse');
    const stroke=`stroke-width="2.6" stroke-dasharray="5.1 4.1" stroke-linejoin="round" stroke-linecap="round"`;
    $('demo').innerHTML=`<g class="hint">
       <g opacity=".4">${mosaic(buildTarget([...placed,next]))}</g>
       ${shape(id,step,'none',`stroke="white" ${stroke}`)}
       ${shape(id,step,'none',`stroke="${P[primary[id[0]]]}" stroke-width="1.4" stroke-dasharray="5.1 4.1" stroke-linejoin="round"`)}
    </g>`;
  }
  hintTimer=setTimeout(clearHint,2000);
}
function fullCue() {
  for(const p of placed) retrigger($('face-chip'+p.id),'pop');
  audio.bounce();
}

function confetti(x,y) {
  if(reduce.matches) return;
  const pieces=[];
  const total=34;
  let html='';
  for(let i=0;i<total;i++) {
    const a=(i+Math.random())/total*Math.PI*2, v=185+Math.random()*217;
    const s=.6+Math.random()*.76;
    pieces.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v,spin:Math.random()*520-260,s});
    const shape=['<circle r="7"/>','<path d="M-8 8L0-9L9 8Z"/>','<rect x="-7" y="-7" width="14" height="14" rx="3" transform="rotate(45)"/>'][i%3];
    html+=`<g fill="${P[1+i%6]}">${shape}</g>`;
  }
  $('effects').innerHTML=html;
  const nodes=Array.from($('effects').children);
  animate('confetti',1120,t=>{
    const dist=1-Math.pow(1-t,3);
    pieces.forEach(({vx,vy,spin,s},i)=>{
      const px=x+vx*dist,py=y+vy*dist-135*t+280*t*t;
      nodes[i].setAttribute('transform',`translate(${px} ${py}) rotate(${spin*t}) scale(${s*(1-.26*t)})`);
    });
    $('effects').setAttribute('opacity',Math.min(1,(1-t)*3.7));
  },()=>{$('effects').innerHTML=''});
}
function celebrate(first=false,point={x:cx,y:cy}) {
  if(first) {
    audio.win();
    retrigger($('face-advance'),'pop');
  } else audio.sparkle();
  retrigger($('shimmer'),'blink');
  confetti(point.x,point.y);
}
function checkResult(before) {
  const now=currentArt(), oldColors=signature(before), newColors=signature(now);
  if([3,5,6,7].some(n=>newColors[n]&&!oldColors[n])) audio.sparkle();
  won=placed.length===maxPick() && equal(now,target);
  if(won) {
    clearTimeout(celebrateTimer);
    celebrateTimer=setTimeout(()=>{if(won) celebrate(true)},225);
  }
}
function finishMotion() {
  stopMotion('flight',true);
  stopMotion('spin',true);
}
function clearRound() {
  clearHint(); finishMotion();
  clearTimeout(celebrateTimer);
  stopMotion('confetti',true);
  $('shimmer').classList.remove('blink');
  placed=[]; active=null; won=false;
  drawPosition();
}
function changeLevel(index,newMode=mode,forceRandom=false) {
  mode=newMode;
  const n=presets().length, history=historyByMode[mode];
  if(index<0) index=n-1;
  if(forceRandom) {
    if(levelIndex>=n) history.length=levelIndex-n+1;
    else history.length=0;
    index=n+history.length;
  }
  if(index<n) target=buildTarget(presets()[index].sol);
  else {
    if(!history[index-n]) history.push(nextRandom());
    target=history[index-n];
  }
  levelIndex=index;
  drawLevel();
  clearRound();
  retrigger($('badge'),'pop');
  audio.click();
}

// A single overlay carries a tile between its fixed home slot and the well.
const center={x:cx,y:cy,size:well};
function moveShape({id,step}) {
  $('moving').innerHTML=rect(200,14,'#FFFAEA','opacity=".58"')+pane(id,step);
}
function positionMoving({x,y,size},opacity=.89,tilt=0) {
  $('moving').setAttribute('transform',`translate(${x} ${y}) rotate(${tilt}) scale(${size/200})`);
  $('moving').setAttribute('opacity',opacity);
}
function fly(p,from,to,into,done) {
  moveShape(p);
  animate('flight',into?226:274,t=>{
    const k=into ? 1-(1-t)**3 : 1+2.42*(t-1)**3+1.42*(t-1)**2;
    positionMoving({
      x:from.x+(to.x-from.x)*k,
      y:from.y+(to.y-from.y)*k-24*Math.sin(t*Math.PI),
      size:from.size+(to.size-from.size)*k
    },into ? .9-.38*t:.88,-2.5*Math.sin(Math.PI*t));
  },()=>{
    $('moving').innerHTML='';
    if(done) done();
  });
}
function place(id,from) {
  if(placed.length>=maxPick() || findPlaced(id) || won) {fullCue(); return}
  const before=currentArt(), p={id,step:0};
  placed.push(p);
  active=id;
  audio.placed(id);
  checkResult(before);
  drawChips(); drawTray(); drawIndicators();
  fly(p,from,center,true,()=>{
    $('mosaic').innerHTML=mosaic(currentArt());
  });
}
function remove(id,from) {
  const p=findPlaced(id);
  if(!p || won) return;
  placed=placed.filter(q=>q!==p);
  if(active===id) active=placed.length?placed[placed.length-1].id:null;
  $('mosaic').innerHTML=mosaic(currentArt());
  drawChips(); drawTray(id); drawIndicators();
  audio.bounce();
  fly(p,from,slots[id],false,()=>drawTray());
}
// Rotate a clip over two precomputed RYB mosaics, preserving true pigment colours
// even halfway through a turn. The finished frame always uses the exact bitmask.
function rotate(id) {
  const p=findPlaced(id);
  if(!p || won) return;
  active=id;
  const before=currentArt(), angle=90*p.step;
  p.step=(p.step+1)%4;
  audio.turn(p.step);
  checkResult(before);
  drawChips();drawIndicators();
  const lower=buildTarget(placed.filter(q=>q!==p));
  const upper={...lower,[channel[id[0]]]:65535};
  const clip=$('spinPath'), chip=$('chipSpin-'+id);
  clip.setAttribute('d',tile[id].d);
  $('mosaic').innerHTML=mosaic(lower)+`<g clip-path="url(#spinClip)">${mosaic(upper)}</g>`;
  animate('spin',290,t=>{
    const v=1+2.22*(t-1)**3+1.22*(t-1)**2;
    clip.setAttribute('transform',`rotate(${angle+90*v})`);
    chip?.setAttribute('transform',`rotate(${90*(v-1)})`);
  },()=>{
    $('mosaic').innerHTML=mosaic(currentArt());
    chip?.removeAttribute('transform');
  });
}
// Hit the pigment under a finger when it is unambiguous. A selected layer wins a tie.
function boardTile(point) {
  const x=(point.x-cx)*200/well, y=(point.y-cy)*200/well;
  if(Math.abs(x)>100 || Math.abs(y)>100 || x*x+y*y<5) return active;
  const oct=Math.floor((Math.atan2(x,-y)+2*Math.PI)*4/Math.PI)%8;
  const bit=1<<(oct+(x*x+y*y>=R*R?8:0));
  const hits=placed.filter(p=>maskOf(p)&bit);
  if(hits.some(p=>p.id===active) || !hits.length) return active;
  return hits[hits.length-1].id;
}
function startDrag(g) {
  g.drag=true;
  svg.classList.add('dragging');
  const loose=g.action==='tray';
  if(!loose) {
    active=g.id;
    drawChips();
    $('face-chip'+g.id).setAttribute('opacity',.35);
    audio.pickup(g.id);
  } else drawTray(g.id);
  moveShape(findPlaced(g.id)||{id:g.id,step:0});
}
function dragTo(g,point) {
  const over=inside(point);
  const loose=g.action==='tray';
  const canDrop=!loose || placed.length<maxPick();
  const snap=over && canDrop;
  g.floating={x:point.x,y:point.y,size:snap?205:163};
  positionMoving(g.floating,snap ? .34:.87);
  if(g.over===over) return;
  g.over=over;
  let preview=placed;
  if(loose && snap) preview=[...placed,{id:g.id,step:0}];
  if(!loose && !over) preview=placed.filter(p=>p.id!==g.id);
  $('mosaic').innerHTML=mosaic(buildTarget(preview));
  $('wellCue').innerHTML=snap?rect(408,17,'none','stroke="#FFFBE6" stroke-width="6" opacity=".94"'):'';
}
function endDrag(g,point,cancel) {
  $('wellCue').innerHTML='';
  svg.classList.remove('dragging');
  if(cancel) {
    $('moving').innerHTML='';
    drawPosition();return;
  }
  const loose=g.action==='tray', over=inside(point);
  if(loose) {
    if(over && placed.length<maxPick()) place(g.id,g.floating);
    else {
      if(over) fullCue(); else audio.bounce();
      $('mosaic').innerHTML=mosaic(currentArt());
      fly({id:g.id,step:0},g.floating,slots[g.id],false,()=>drawTray());
    }
  } else if(!over) remove(g.id,g.floating);
  else {
    audio.placed(g.id);drawPosition();
    fly(findPlaced(g.id),g.floating,center,true);
  }
}

function beginReset(g) {
  const bar=$('progress');
  g.begin=performance.now();
  g.completed=false;
  bar.setAttribute('opacity',1);
  function update(now) {
    if(gesture!==g || g.completed || g.stopped) return;
    const p=Math.min(1,Math.max(0,(now-g.begin)/800));
    bar.setAttribute('stroke-dashoffset',100*(1-p));
    if(p<1) resetFrame=requestAnimationFrame(update);
  }
  resetFrame=requestAnimationFrame(update);
  resetDelay=setTimeout(()=>completeReset(g),800);
}
function completeReset(g) {
  if(gesture!==g || g.stopped || g.completed) return;
  g.completed=true;
  clearTimeout(resetDelay);
  cancelAnimationFrame(resetFrame);
  $('progress').setAttribute('stroke-dashoffset',0);
  clearRound();audio.reset();retrigger($('face-reset'),'pop');
}
function stopReset(g,cancel=false) {
  if(!cancel && performance.now()-g.begin>=800) completeReset(g);
  g.stopped=true;
  clearTimeout(resetDelay);cancelAnimationFrame(resetFrame);
  $('progress').setAttribute('opacity',0);
  $('progress').setAttribute('stroke-dashoffset',100);
  if(!g.completed && !cancel) {
    retrigger($('face-reset'),'nudge');
    audio.click();
  }
}
function activate(g) {
  const {action,value,id,point}=g;
  switch(action) {
    case 'mode':
      if(value!==mode) changeLevel(0,value);
      else {audio.click();retrigger($('face-mode'+mode),'pop')}
      break;
    case 'prev': changeLevel(levelIndex-1); break;
    case 'next': case 'advance': changeLevel(levelIndex+1); break;
    case 'shuffle': changeLevel(presets().length,mode,true); break;
    case 'sound': audio.toggle();drawSound();break;
    case 'hint': hint();break;
    case 'help': case 'close': audio.click();showHelp(action==='help');break;
    case 'note': audio.dot(parseInt(value,10));retrigger($('face-note'+value),'pop');break;
    case 'tray': place(id,slots[id]);break;
    case 'rotate': rotate(active);break;
    case 'board':
      if(won) celebrate(false,point);
      else if(id) rotate(id);
      else {audio.click();for(const t of sets[mode]) retrigger($('face-tray'+t.id),'pop')}
      break;
    case 'chip':
      if(active===id) rotate(id);
      else {active=id;drawChips();drawIndicators();audio.pickup(id)}
      break;
    case 'remove': remove(id,chipPosition(placed.findIndex(p=>p.id===id)));break;
  }
}
function toSVG(e) {
  const point=svg.createSVGPoint();
  point.x=e.clientX; point.y=e.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}
function prepare(btn,point,pointer) {
  const {action,value=''}=btn.dataset;
  if(help!==$('guide').contains(btn) || btn.getAttribute('aria-disabled')==='true') return null;
  finishMotion();
  if(action!=='note') clearHint();
  const id=action==='board'?(pointer==='key'?active:boardTile(point)):value;
  const movable=!won && !!id && (action==='tray'||action==='board'||action==='chip');
  const g={button:btn,action,value,id,point,pointer,movable,drag:false,distance:0};
  gesture=g;
  btn.classList.add('pressed');
  audio.unlock();
  if(action==='tray' && placed.length<maxPick()) audio.pickup(id);
  if(action==='reset') beginReset(g);
  return g;
}
svg.addEventListener('pointerdown',e=>{
  if(gesture || !e.isPrimary || e.button!==0) return;
  audio.unlock();
  const btn=e.target.closest('[data-action]');
  if(!btn) return;
  e.preventDefault();
  const g=prepare(btn,toSVG(e),e.pointerId);
  if(g) svg.setPointerCapture(e.pointerId);
});
function track(e) {
  const g=gesture;
  if(!g || e.pointerId!==g.pointer) return;
  const point=toSVG(e);
  g.distance=Math.max(g.distance,Math.hypot(point.x-g.point.x,point.y-g.point.y));
  if(g.action==='reset' && Math.hypot(point.x-1400,point.y-72)>63 && !g.stopped) {
    stopReset(g,true); g.button.classList.remove('pressed');
  }
  if(g.movable && g.distance>=8) {
    if(!g.drag) startDrag(g);
    dragTo(g,point);
  }
  return point;
}
svg.addEventListener('pointermove',track);
function endGesture(e,cancel) {
  const g=gesture;
  if(!g || (e && e.pointerId!==g.pointer)) return;
  const point=cancel || !e ? g.point : track(e);
  if(g.action==='reset' && !g.stopped) stopReset(g,cancel);
  gesture=null;
  g.button.classList.remove('pressed');
  if(g.pointer!=='key' && svg.hasPointerCapture(g.pointer)) svg.releasePointerCapture(g.pointer);
  if(g.drag) endDrag(g,point,cancel);
  else if(!cancel && g.action!=='reset' && (g.movable ? g.distance<8 : g.distance<36)) activate(g);
}
svg.addEventListener('pointerup',e=>endGesture(e,false));
svg.addEventListener('pointercancel',e=>endGesture(e,true));
svg.addEventListener('lostpointercapture',e=>endGesture(e,true));
svg.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>endGesture(null,true));
document.addEventListener('visibilitychange',()=>{if(document.hidden) endGesture(null,true)});

// Keyboard equivalents for switch access and desktop play.
function keyboardPress(btn) {
  if(!btn || gesture) return;
  const g=prepare(btn,center,'key');
  if(!g || g.action==='reset') return;
  endGesture(null,false);
  const focus=help?($('guide').contains(btn)?btn:$('btn-close')):
    won?$('btn-advance'):g.action==='close'?$('btn-help'):
    g.action==='tray'||g.action==='chip'?$('btn-chip'+g.id):g.action==='remove'?$('btn-tray'+g.id):btn;
  if(focus?.isConnected) focus.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.key==='Escape') {
    if(gesture) endGesture(null,true);
    else if(help) {showHelp(false);$('btn-help').focus()}
    else clearHint();
    return;
  }
  if(e.key==='Tab' && help) {
    e.preventDefault();
    const keys=[...$('guide').querySelectorAll('[tabindex="0"]')];
    const i=keys.indexOf(document.activeElement);
    keys[(i+(e.shiftKey?-1:1)+keys.length)%keys.length].focus();
    return;
  }
  if(e.repeat || gesture) return;
  if(e.key==='Enter'||e.key===' ') {
    const btn=document.activeElement?.closest('[data-action]');
    if(btn) {e.preventDefault();keyboardPress(btn)}
    return;
  }
  if(help) return;
  const actions={ArrowLeft:'prev',ArrowRight:'next',r:'rotate',h:'hint','?':'help',Delete:'remove'+active,Backspace:'remove'+active};
  if(actions[e.key]) {e.preventDefault();keyboardPress($('btn-'+actions[e.key]))}
});
document.addEventListener('keyup',e=>{
  if(gesture?.pointer==='key' && (e.key==='Enter'||e.key===' ')) endGesture(null,false);
});
drawTools();
buildGuide();
drawLevel();
drawPosition();
