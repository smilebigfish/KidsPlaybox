'use strict';
// 1. CONFIG · Geometry in scene units, independent of device pixel ratio.
const CONFIG = Object.freeze({
  viewBox:[0,0,1600,900], board:760, frosting:656, hold:800, pad:13,
  palette:{cream:'#FFF9EE',tray:'#F6E6CE',red:'#E64A57',blush:'#F48C94',ink:'#743e2e',
    icing:['#FAD2D8','#CCEBD7','#FCEBB6','#E2D4F0','#FAD8C0','#C9E6F2','#ffd9aa','#c0e6e0','#e4eeb4'],
    edge:['#ed879a','#73c9a7','#edba4f','#bf98d7','#f1a080','#7bbede','#f4a259','#70c5bd','#b1c96b'],
    sugar:['#ff8597','#90d6b5','#ffc55b','#ffffff','#f99a74','#b7a4de','#fffbeb']},
  store:'sugar-bunny-cake.1', nudge:8, hintDuration:6700
});
// 2. PRESETS · Six main recipes, followed by an optional practice book.
const PRESETS = [
  {rows:3,cols:3,
   clues:[{r:0,c:0,value:3},{r:2,c:1,value:4},{r:1,c:2,value:2}],
   solution:[{r1:0,c1:0,r2:0,c2:2,clueIdx:0},{r1:1,c1:0,r2:2,c2:1,clueIdx:1},{r1:1,c1:2,r2:2,c2:2,clueIdx:2}]},
  {rows:3,cols:4,
   clues:[{r:2,c:0,value:3},{r:0,c:2,value:3},{r:1,c:1,value:4},{r:2,c:3,value:2}],
   solution:[{r1:0,c1:0,r2:2,c2:0,clueIdx:0},{r1:0,c1:1,r2:0,c2:3,clueIdx:1},{r1:1,c1:1,r2:2,c2:2,clueIdx:2},{r1:1,c1:3,r2:2,c2:3,clueIdx:3}]},
  {rows:4,cols:4,
   clues:[{r:0,c:1,value:4},{r:2,c:0,value:4},{r:2,c:2,value:3},{r:1,c:3,value:3},{r:3,c:1,value:2}],
   solution:[{r1:0,c1:0,r2:0,c2:3,clueIdx:0},{r1:1,c1:0,r2:2,c2:1,clueIdx:1},{r1:1,c1:2,r2:3,c2:2,clueIdx:2},{r1:1,c1:3,r2:3,c2:3,clueIdx:3},{r1:3,c1:0,r2:3,c2:1,clueIdx:4}]},
  {rows:4,cols:4,
   clues:[{r:0,c:1,value:2},{r:1,c:2,value:4},{r:2,c:0,value:2},{r:2,c:1,value:2},{r:2,c:3,value:2},{r:3,c:2,value:4}],
   solution:[{r1:0,c1:0,r2:0,c2:1,clueIdx:0},{r1:0,c1:2,r2:1,c2:3,clueIdx:1},{r1:1,c1:0,r2:2,c2:0,clueIdx:2},{r1:1,c1:1,r2:2,c2:1,clueIdx:3},{r1:2,c1:2,r2:2,c2:3,clueIdx:4},{r1:3,c1:0,r2:3,c2:3,clueIdx:5}]},
  {rows:5,cols:5,
   clues:[{r:0,c:0,value:2},{r:0,c:3,value:3},{r:1,c:1,value:4},{r:2,c:2,value:2},{r:2,c:4,value:4},{r:3,c:0,value:3},{r:4,c:2,value:3},{r:4,c:4,value:4}],
   solution:[{r1:0,c1:0,r2:0,c2:1,clueIdx:0},{r1:0,c1:2,r2:0,c2:4,clueIdx:1},{r1:1,c1:0,r2:2,c2:1,clueIdx:2},{r1:1,c1:2,r2:2,c2:2,clueIdx:3},{r1:1,c1:3,r2:2,c2:4,clueIdx:4},{r1:3,c1:0,r2:3,c2:2,clueIdx:5},{r1:4,c1:0,r2:4,c2:2,clueIdx:6},{r1:3,c1:3,r2:4,c2:4,clueIdx:7}]},
  {rows:6,cols:6,
   clues:[{r:0,c:1,value:6},{r:2,c:0,value:6},{r:2,c:3,value:4},{r:1,c:5,value:2},{r:4,c:0,value:3},{r:3,c:2,value:4},{r:3,c:5,value:3},{r:5,c:1,value:4},{r:5,c:4,value:4}],
   solution:[{r1:0,c1:0,r2:0,c2:5,clueIdx:0},{r1:1,c1:0,r2:2,c2:2,clueIdx:1},{r1:1,c1:3,r2:2,c2:4,clueIdx:2},{r1:1,c1:5,r2:2,c2:5,clueIdx:3},{r1:3,c1:0,r2:5,c2:0,clueIdx:4},{r1:3,c1:1,r2:3,c2:4,clueIdx:5},{r1:3,c1:5,r2:5,c2:5,clueIdx:6},{r1:4,c1:1,r2:5,c2:2,clueIdx:7},{r1:4,c1:3,r2:5,c2:4,clueIdx:8}]}
];
// Each six-digit group is top, left, bottom, right, berry row, berry column.
const EXTRAS = [
  [3,3,'002020 010201 112212'],
  [3,3,'000202 102010 112221'],
  [3,3,'002020 012101 022222'],
  [3,3,'001010 011202 202221'],
  [3,3,'001110 022202 202121'],
  [3,4,'001010 011212 032303 202221'],
  [3,4,'001100 021212 032303 202221'],
  [3,4,'001000 011202 031313 202321'],
  [3,4,'002000 011111 021303 212322'],
  [3,4,'000201 032323 102020 112212'],
  [4,4,'000202 032313 102110 122222 303331'],
  [4,4,'002020 010302 112211 132323 303332'],
  [4,4,'002010 010301 112121 122313 303332'],
  [4,4,'001100 020302 122313 202121 303332'],
  [4,4,'000200 032323 102020 112212 303331'],
  [4,4,'001100 022212 031303 202121 233323 303232'],
  [4,4,'000100 021202 033313 102111 223222 303131'],
  [4,4,'003030 011101 022212 032323 213121 323332'],
  [4,4,'000201 032323 102110 122212 303130 323332'],
  [4,4,'002020 011201 031313 212322 303131 323333'],
  [5,5,'000100 022202 032323 043414 104040 112111 313332 414443'],
  [5,5,'002010 010201 033313 041404 112221 244424 303232 404343'],
  [5,5,'002000 010202 033313 042404 112221 303232 344434 404341'],
  [5,5,'001010 013131 023222 031303 041404 204040 233424 414443'],
  [5,5,'000301 042404 101110 123212 134323 203131 344434 404240'],
  [6,6,'003020 010402 052515 113211 132423 333534 404342 445555 505353'],
  [6,6,'000501 101313 143525 202120 224222 235333 304141 445555 505252'],
  [6,6,'001200 033313 044434 052525 205020 213222 355555 414341 515453'],
  [6,6,'001110 023222 030505 133333 143414 155525 204131 424444 505453'],
  [6,6,'000101 020505 102010 113222 132514 305040 334533 415251 535553']
].map(([rows,cols,code])=>{
  const clues=[], solution=[];
  code.split(" ").forEach((s,clueIdx)=>{
    const [r1,c1,r2,c2,r,c]=[...s].map(Number);
    clues.push({r,c,value:(r2-r1+1)*(c2-c1+1)});
    solution.push({r1,c1,r2,c2,clueIdx});
  });
  return {rows,cols,clues,solution};
});
const BOARDS = PRESETS.concat(EXTRAS);
// 3. ENGINE · Rectangular exact cover. All indices are zero-based and inclusive.
const ENGINE = (() => {
  function rectMask(r1, c1, r2, c2, cols) {
    let mask = 0n;
    for (let r=r1;r<=r2;r++) for (let c=c1;c<=c2;c++) mask |= 1n << BigInt(r*cols+c);
    return mask;
  }
  const area = q => (q.r2-q.r1+1)*(q.c2-q.c1+1);
  const inside = (q,p) => p.r>=q.r1 && p.r<=q.r2 && p.c>=q.c1 && p.c<=q.c2;
  const maskOf = (p,q) => rectMask(q.r1,q.c1,q.r2,q.c2,p.cols);
  const inBounds = (p,q) => [q.r1,q.r2,q.c1,q.c2].every(Number.isInteger) &&
    q.r1>=0 && q.c1>=0 && q.r2>=q.r1 && q.c2>=q.c1 && q.r2<p.rows && q.c2<p.cols;
  const same = (a,b) => a.r1===b.r1 && a.r2===b.r2 && a.c1===b.c1 && a.c2===b.c2;
  function getCandidatesForClue(p,clueIdx) {
    const {r,c,value} = p.clues[clueIdx], out = [];
    for (let h=1;h<=p.rows && h<=value;h++) {
      if (value%h!==0) continue;
      const w = value/h;
      if (w>p.cols) continue;
      for(let y=Math.max(0,r-h+1); y<=Math.min(r,p.rows-h); y++) {
        for(let x=Math.max(0,c-w+1); x<=Math.min(c,p.cols-w); x++) {
          const q={r1:y,c1:x,r2:y+h-1,c2:x+w-1,clueIdx};
          if (p.clues.some((point,i)=>i!==clueIdx && inside(q,point))) continue;
          out.push({...q,mask:maskOf(p,q)});
        }
      }
    }
    return out;
  }
  function countSolutions(preset,limit=2) {
    const {rows,cols,clues}=preset, full=(1n<<BigInt(rows*cols))-1n;
    if (limit<=0 || clues.reduce((n,b)=>n+b.value,0)!==rows*cols) return 0;
    const candidates=clues.map((_,i)=>getCandidatesForClue(preset,i));
    const used=new Uint8Array(clues.length);
    let solutions=0;
    function dfs(covered,left) {
      if (!left) {if (covered===full) solutions++;return;}
      let head=-1, options=null;
      for(let i=0;i<clues.length;i++) {
        if (used[i]) continue;
        const live=candidates[i].filter(q=>(q.mask & covered)===0n);
        if (live.length===0) return;
        if (options===null || live.length<options.length) {head=i; options=live;}
      }
      used[head]=1;
      for (const q of options) {
        dfs(covered|q.mask,left-1);
        if (solutions>=limit) break;
      }
      used[head]=0;
    }
    dfs(0n,clues.length);
    return solutions;
  }
  function evaluateSlices(preset,slices) {
    const {rows,cols,clues}=preset;
    let occupied=0n, overlap=false, count=0;
    const entries=slices.map(q=>{
      const bounds=inBounds(preset,q);
      const mask=bounds ? maskOf(preset,q) : 0n;
      const indices=[];
      if (bounds) clues.forEach((b,i)=>{if(inside(q,b)) indices.push(i);});
      const clueIdx=indices.length===1 ? indices[0] : -1;
      const target=clues[clueIdx]?.value || 0, size=bounds?area(q):0;
      const matches=clueIdx>=0 && target===size && (q.clueIdx===undefined || q.clueIdx===clueIdx);
      occupied |= mask;
      return {bounds,mask,clueIdx,targets:indices.length,target,area:size,overlap:false,valid:bounds && matches};
    });
    for(let i=0;i<entries.length;i++) for(let j=0;j<i;j++) {
      if ((entries[i].mask & entries[j].mask)!==0n) {
        overlap=entries[i].overlap=entries[j].overlap=true;
        entries[i].valid=entries[j].valid=false;
      }
    }
    const full=(1n<<BigInt(rows*cols))-1n;
    for (let bits=occupied;bits;bits&=bits-1n) count++;
    const allValid=entries.every(x=>x.valid);
    const isWin=allValid && occupied===full && slices.length===clues.length;
    return {entries,validity:entries.map(s=>s.valid),allValid,overlap,coveredCount:count,occupied,isWin};
  }
  return {rectMask,maskOf,area,inside,same,getCandidatesForClue,evaluateSlices,countSolutions};
})();
// 4. AUDIO · Each note is synthesized locally on demand.
const AUDIO = (() => {
  let ctx, gain, enabled=true;
  function unlock() {
    try {
      if (!enabled) return;
      if (!ctx) {
        const AC=window.AudioContext || window.webkitAudioContext;
        if(!AC) return;
        ctx=new AC();
        gain=ctx.createGain();gain.gain.value=.42;gain.connect(ctx.destination);
      }
      if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    } catch { ctx=null; }
  }
  function note(freq,duration=.22,volume=.17,delay=0,end=0,type='sine') {
    if(!enabled||!ctx||ctx.state!=='running')return;
    const start=ctx.currentTime+delay, osc=ctx.createOscillator(), amp=ctx.createGain();
    osc.type=type; osc.frequency.setValueAtTime(freq,start);
    if(end)osc.frequency.exponentialRampToValueAtTime(end,start+duration*.8);
    amp.gain.setValueAtTime(.0001,start);
    amp.gain.linearRampToValueAtTime(volume,start+.009);
    amp.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(amp);amp.connect(gain);osc.start(start);osc.stop(start+duration+.02);
  }
  function air(soft=false) {
    if(!enabled||!ctx||ctx.state!=='running') return;
    const dur=soft?.17:.11, n=Math.floor(ctx.sampleRate*dur);
    const buf=ctx.createBuffer(1,n,ctx.sampleRate), data=buf.getChannelData(0);
    for(let i=0;i<n;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/n)*.38;
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    noise.buffer=buf;filter.type='bandpass';filter.Q.value=.72;
    filter.frequency.setValueAtTime(soft?410:2200,ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(soft?1050:460,ctx.currentTime+dur);
    noise.connect(filter);filter.connect(gain);noise.start();
  }
  function mallet(hz,t=0,d=.44,v=.23) {
    note(hz,d,v,t);note(hz*4.01,d*.23,v*.19,t);note(hz*2,d*.45,v*.18,t);
    note(hz*.5,.095,v*.11,t,0,'triangle');
  }
  function play(sound) {
    if(!enabled || !ctx)return;
    switch(sound) {
      case 'slice': air(); mallet(659,.035);mallet(988,.119,.43,.16);break;
      case 'puff': air(true);note(590,.16,.2,0,198);note(247,.17,.15,.065,380);break;
      case 'boop': note(310,.22,.14,0,218);note(196,.16,.08,.08);break;
      case 'chirp': [523,659,784,1047].forEach((f,i)=>mallet(f,i*.083,.38,.17));break;
      case 'tinkle': note(1320,.28,.13);note(1976,.31,.09,.055);break;
      case 'clink': mallet(784,0,.16);note(1750,.34,.09);note(2350,.2,.055,.015);break;
      case 'plop': note(247,.175,.21,0,588);note(493,.16,.06,.05,1176);break;
      case 'victory': [392,523.25,659.26,784,1046.5,1318.5,1568].forEach((f,i)=>mallet(f,.09+i*.106,.71,.2));[523,659,784,1047].forEach(f=>mallet(f,1.06,.92,.13));break;
      case 'reset': air(true);[784,659,523].forEach((f,i)=>mallet(f,.085*i,.41,.15));break;
      case 'hint': mallet(784,0,.37,.13);mallet(1047,.14,.58,.16);break;
      case 'tick':note(715,.082,.069,0,920); break;
      default:mallet(587,0,.23,.17);
    }
  }
  function set(on) {enabled=!!on;if(gain)gain.gain.value=on?.42:0;}
  return {unlock,play,set,get enabled(){return enabled;}};
})();
// 5. RENDERER · All artwork, controls, hints and dialogs are inline SVG.
const RENDERER = (() => {
  const $=id=>document.getElementById(id), C=CONFIG.palette;
  const svg=$('game'), NS=svg.namespaceURI;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html=(id,s)=>{$(id).innerHTML=s;};
  const tf=(id,t)=>$(id).setAttribute('transform',t);
  const tr=(x,y,k=1,a=0)=>`translate(${x} ${y}) rotate(${a}) scale(${k})`;
  const g=(x,y,content,k=1,a=0,attrs='')=>`<g transform="${tr(x,y,k,a)}" ${attrs}>${content}</g>`;
  const use=(id,x=0,y=0,k=1,a=0,attrs='')=>`<use href="#${id}" transform="${tr(x,y,k,a)}" ${attrs}/>`;
  const path=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
  const pen=(d,col,w,extra='')=>path(d,'none',`stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
  const rect=(x,y,w,h,r,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
  const oval=(x,y,w,h,f,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}" ${extra}/>`;
  const dot=(x,y,r,f,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
  const txt=(x,y,t,size,color=C.ink,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" style="fill:${color}" ${extra}>${t}</text>`;
  const focusRect=(x,y,w,h,r=20)=>rect(x-4,y-4,w+8,h+8,r,'none','class="focusRing"');
  const hit=(x,y,w,h,r=12)=>rect(x-13,y-13,w+26,h+26,r+13,'transparent','pointer-events="all"');
  const button=(id,act,label,x,y,w,h,art,r=20,more='')=>`<g id="${id}" role="button" aria-label="${label}" tabindex="0" data-action="${act}" ${more}><g class="press">${art}</g>${hit(x,y,w,h,r)}${focusRect(x,y,w,h,r)}</g>`;
  const egg=(name,art,x,y,w,h,label)=>`<g data-egg="${name}" role="button" aria-label="${label}" tabindex="0"><g class="treat">${art}</g>${hit(x,y,w,h,Math.min(w,h)/2)}${focusRect(x,y,w,h,30)}</g>`;
  const spark=(x,y,k=1,f='#ffbf50',offset=0)=>g(x,y,`<g class="glint" style="animation-delay:-${offset}s">${path('M0 -16 C3 -5 5 -3 14 0 C5 3 3 5 0 16 C-3 5 -5 3 -14 0 C-5 -3 -3 -5 0 -16',f)}</g>`,k);
  const heart=(x,y,k=1,a=0,f='#ff9c9f')=>g(x,y,path('M0 -7 C-14 -24 -28 -3 0 15 C28 -3 14 -24 0 -7',f),k,a);
  const gradient=(id,colors,side='v')=>{
    const type=side==='r'?'radialGradient':'linearGradient';
    const coords=side==='r'?'cx=".32" cy=".18" r=".88"':`x2="${side==='h'?1:side==='d'?.45:0}" y2="${side==='h'?0:1}"`;
    return `<${type} id="${id}" ${coords}>${colors.map((e,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${e}"/>`).join('')}</${type}>`;
  };
  const strokeText='stroke="#743e2e" stroke-width="1.35"';
  let layout={}, grid={}, priorFocus=null;
  function definitions() {
    const fills={
      paper:['#fffef8','#fff9ed','#fff4df'], cloth:['#ffe7df','#ffd2cb'], pastry:['#ffefc5','#ffe2a4','#edb871'],
      ivory:['#fffefa','#fffdf5','#ffe8cc'], gold:['#ffef92','#ffc952','#f8a636'], honey:['#fff7d7','#ffe5ab'],
      edge:['#fbd69e','#edb877','#dd9858'], trayTop:['#fff6de','#ffedcd','#F6E6CE'],
      cakeTop:['#fff8e1','#fff1ce','#ffeabd'], butter:['#fffcf1','#fff8e5','#fff0ca'],
      peach:['#fff3e3','#fee1c2'], bun:['#fffdf2','#fff5e5','#fbdcb9'], bunShade:['#fce4c8','#edb589'],
      pink:['#ff9f9b','#f97680','#e65769'],band:['#ff99a0','#fa7686','#f05d74'],
      innerEar:['#ffb6aa','#ff9ca0','#ffd1ba'], hat:['#ffffff','#fffcf3','#ffe8cf'],
      plate:['#fbfffe','#cef1e9','#7ac5b5'], jam:['#fc8896','#ec5265','#da3c58'],
      wood:['#f5be84','#df945a','#c97c45'], bronze:['#bc7945','#964d30'],
      glass:['#f6fdff','#d7edee','#9cc0c5'], berryRed:['#ff797d','#fa4d60','#e53152','#c92e4b'],
      blue:['#9b9ddc','#7177bc','#535994','#484c81'], leaf:['#a6d96f','#72b659','#438c53'],
      pistachio:['#fff5c5','#fadc93','#f0b762'], mint:['#a9e2bd','#5fc698','#42ab87'],
      bgRose:['#ffadb0','#fc7b84'], ring:['#ffda66','#f9a73a']
    };
    let defs=Object.entries(fills).map(([i,c])=>gradient(i,c,['berryRed','blue','bun','pastry','leaf','gold'].includes(i)?'r':i==='glass'?'h':'v')).join('');
    C.icing.forEach((c,i)=>defs+=gradient('pastel'+i,[c,C.edge[i]]));
    defs+=`<filter id="blur" x="-60%" y="-150%" width="220%" height="400%"><feGaussianBlur stdDeviation="8"/></filter>
      <filter id="shade" x="-30%" y="-40%" width="160%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#ab622a" flood-opacity=".16"/></filter>
      <filter id="lift" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="4" stdDeviation="2.8" flood-color="#a55029" flood-opacity=".18"/></filter>
      <pattern id="checks" width="50" height="50" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><rect width="50" height="50" fill="#fff1e2"/><path d="M0 0H25V50H0Z M0 0H50V25H0Z" fill="#fa9397" fill-opacity=".24" fill-rule="evenodd"/><rect width="25" height="25" fill="#fa9397" opacity=".43"/></pattern>
      <pattern id="apronChecks" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><rect width="18" height="18" fill="#ffb5b2"/><rect width="9" height="18" fill="#ee6573" opacity=".43"/><rect width="18" height="9" fill="#ee6573" opacity=".43"/></pattern>
      <g id="mintLeaf">
        <path d="M0 0 Q-14 -45 51 -43 Q54 8 0 0" fill="url(#leaf)"/>
        <path d="M0 0 Q7 -20 51 -43 Q26 -20 0 0" fill="#498e50"/>
        <path d="M1 -1Q19 -21 41 -34" stroke="#c0e68b" stroke-width="2.7" fill="none" stroke-linecap="round"/>
      </g>
      <g id="blueFruit">
        <circle cx="0" cy="2" r="26" fill="#925872" opacity=".15"/>
        <circle cy="-1" r="26" fill="url(#blue)"/>
        <path d="M-16 -10 -9 -11 -9 -18 -3 -14 4 -18 3 -11 9 -7 2 -4 0 2 -6 -3 -13 -1 -11 -7Z" fill="#474d8d"/>
        <ellipse cx="-4" cy="-9" rx="5" ry="3" fill="#757fc2"/>
        <ellipse cx="-17" cy="-5" rx="3" ry="4" fill="#dee2ff" opacity=".73"/>
        <circle cx="-13" cy="3" r="2" fill="#d2d6fc" opacity=".67"/>
      </g>
      <g id="sweetStar">
        <path id="starFace" d="M-4 -29 Q0 -36 4 -29 L12 -14 L29 -11 Q37 -10 32 -4 L19 9 L22 26 Q23 34 16 30 L0 22 L-16 30 Q-23 34 -22 26 L-19 9 L-32 -4 Q-37 -10 -29 -11 L-12 -14Z" fill="#ed9837" transform="translate(0 3)"/>
        <path d="M-4 -29 Q0 -36 4 -29 L12 -14 L29 -11 Q37 -10 32 -4 L19 9 L22 26 Q23 34 16 30 L0 22 L-16 30 Q-23 34 -22 26 L-19 9 L-32 -4 Q-37 -10 -29 -11 L-12 -14Z" fill="url(#gold)" stroke="#f3ab40" stroke-width="2.8"/>
        <path d="M-21 -5 L-9 -8 L-1 -23" fill="none" stroke="#fff7bb" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>
        <path d="M-17 24 L-11 9 Q-2 14 15 4 L17 24 L0 16Z" fill="#ffb244" opacity=".45"/>
      </g>
      <g id="strawberry">
        <path d="M-61 0C-64 -31 -40 -45 0 -45C40 -45 64 -31 61 0C58 26 28 68 0 68C-28 68 -58 26 -61 0" fill="#c2314b"/>
        <path d="M-61 -4 C-63 -35 -40 -48 0 -48 C40 -48 63 -35 61 -4 C58 24 26 64 0 64 C-26 64 -58 24 -61 -4" fill="url(#berryRed)"/>
        <path d="M-53 -4C-56 -27 -35 -43 -3 -42C21 -42 41 -37 47 -20C18 -17 5 26 -26 29Q-48 23 -53 -4" fill="#ff8080" opacity=".27"/>
        <path d="M-49 -17 Q-45 -28 -33 -29" stroke="#ffc2ac" opacity=".88" fill="none" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="36" cy="-28" rx="5" ry="3" fill="#ffb7a4" transform="rotate(26 36 -28)"/>
        ${[[-46,-1,-12],[-33,20,-18],[-17,40,-16],[0,50,0],[18,39,16],[34,19,18],[47,-3,12],[-28,-17,-9],[29,-16,12],[-14,-30,0],[14,-30,0]].map(([x,y,a])=>g(x,y,'<path d="M-3 -2 A3.3 3.5 0 0 1 3 -2 Q3 1 0 5 Q-3 2 -3 -2" fill="#ffd574"/>',1,a)).join('')}
        <path d="M0 -32Q-12 -24 -29 -29L-21 -39Q-37 -32 -53 -45Q-40 -63 -21 -57Q-21 -67 -19 -70Q-5 -68 0 -57Q8 -70 24 -69L23 -57Q40 -61 53 -45Q33 -36 24 -39L28 -29Q14 -25 0 -32" fill="#397f4c"/>
        <path d="M-1 -44Q-7 -60 2 -73L10 -71Q2 -57 5 -46" fill="#509442"/>
        <path d="M-2 -45 Q-10 -69 -34 -68 Q-31 -49 -10 -44 M-6 -44Q-32 -62 -53 -46Q-30 -34 -6 -44 M0 -45Q8 -71 34 -68Q31 -47 9 -44 M4 -44Q31 -63 53 -46Q31 -34 4 -44" fill="url(#leaf)"/>
        <path d="M-4 -47 Q-21 -49 -30 -31 Q-10 -29 0 -42 Q12 -29 30 -31 Q22 -49 4 -47" fill="#66ab4d"/>
        <path d="M0 -44Q-10 -54 -22 -59M0 -44Q12 -55 23 -59" stroke="#b6d76a" stroke-width="3" stroke-linecap="round" fill="none"/>
      </g>
      <g id="rasp">
        <path d="M-37 -11Q-16 -27 0 -17Q13 -30 36 -9L21 -6L-20 -4Z" fill="#61a153"/>
        ${[[0,25],[-13,14],[13,14],[-23,2],[0,0],[23,2],[-12,-13],[12,-13],[-23,-14],[23,-14],[0,-22]].map(([x,y])=>g(x,y,dot(0,2,11.5,'#c43456')+dot(0,0,11.5,'url(#pink)')+oval(-4,-4,3.2,2.7,'#ffb4ba'))).join('')}
        <path d="M-2 -24Q-6 -39 9 -44 M-1 -24Q-16 -37 -30 -29Q-19 -19 -2 -24Q0 -14 -12 -12Q0 -11 9 -21Q19 -15 34 -23Q20 -35 -2 -24" fill="#6ab552" stroke="#559345" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g id="cream">
        <ellipse cy="8" rx="45" ry="41" fill="#c68655" opacity=".25"/>
        ${Array.from({length:8},(_,i)=>g(0,0,path('M0 0Q-37 -15 -22 -36C-8 -53 12 -38 17 -25 Q19 -7 0 0','url(#ivory)')+path('M0 0Q-26 -8 -24 -31Q-19 -20 -10 -17Q0 -12 0 0','#f2cd9d'),1,i*45)).join('')}
        <path d="M-24 -5Q-8 13 11 2Q17 -12 4 -14Q30 -10 19 12Q-7 32 -24 -5" fill="url(#hat)"/>
      </g>
      <g id="finger">
        <path d="M14 66 C0 63 -6 49 -15 38 L-27 31 C-38 24 -31 14 -22 17 L-9 23 L-9 -14 C-9 -28 7 -28 7 -15 L7 6 C9 -4 21 -3 22 6 Q34 -3 37 10 Q49 4 51 19 C55 35 51 53 44 64L45 75 L13 75Z" fill="url(#hat)" stroke="#ba7952" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-6 41 Q10 59 46 48L42 67 H15 Q12 65 -6 41" fill="#ffdfbb"/>
        <rect x="7" y="60" width="46" height="23" rx="8" fill="url(#pink)" stroke="#ba7952" stroke-width="3.2"/>
        <circle cx="42" cy="71" r="4" fill="#fff5cc"/>
      </g>
      <g id="slice">
        <path d="M-26 -5 L3 -22 Q26 -19 27 -7 L27 18 L-26 23Z" fill="#d78f55"/>
        <path d="M-25 -5 L25 -9 L25 15 L-25 20Z" fill="#ffcf79"/>
        <path d="M-25 5 L25 -1 L25 7 L-25 13Z" fill="#fffceb"/>
        <path d="M-25 7 L25 1 L25 5 L-25 11Z" fill="#ff9a97"/>
        <path d="M-26 -6 L3 -22 Q26 -19 27 -7 L27 -4 Q23 3 19 -4 Q15 -7 11 -2 Q6 4 1 0 L-26 2Z" fill="#fff9e8"/>
        <path d="M-26 -5 L2 -23 Q21 -21 27 -10 L-26 -2Z" fill="url(#pink)"/>
        <path d="M-18 -6L4 -19" stroke="#ffb7b9" stroke-width="3" stroke-linecap="round"/>
      </g>`;
    html('paints',defs);
  }
  const digitPaths={
    2:'M-16 -12 C-14 -28 17 -29 16 -11 C16 1 1 7 -16 23 H17',
    3:'M-16 -17 C-10 -27 14 -26 14 -13 Q14 -2 -2 -1 Q17 -2 17 11 C17 27 -10 29 -17 18',
    4:'M10 24 V-24 H6 L-20 10 H20',
    5:'M15 -23 H-12 L-14 -2 C-4 -8 17 -6 17 10 C17 29 -9 28 -16 19',
    6:'M12 -21 C-6 -32 -18 -12 -17 9 C-16 30 16 30 16 9 C16 -10 -14 -9 -17 8'
  };
  function berry(x,y,v,k=1,a=0) {
    const glyph=v?g(0,11,pen(digitPaths[v],'#c52c49',18,'opacity=".66" transform="translate(0 2.6)"')+pen(digitPaths[v],'#fffef7',12.6)):'';
    return g(x,y,use('strawberry',0,0,1,a)+glyph,k);
  }
  function sugarPile(x,y,k=1,a=0) {
    return g(x,y,path('M-36 0 C-46 -16 -19 -28 -14 -30 Q3 -40 -2 -53 Q23 -44 21 -33 Q41 -23 35 -7 Q33 7 12 5 Q-2 14 -15 6 Q-32 8 -36 0','url(#hat)')+path('M-24 3 Q-35 -14 -4 -28 Q6 -34 3 -44 Q16 -31 -5 -22 Q-26 -10 -18 4 M0 8 Q14 -5 15 -12 Q14 -17 24 -23 Q27 -5 9 6','#f3d2ac'),k,a);
  }
  function wheel(x,y,a,k=1) {
    return g(x,y,pen('M0 0Q52 -23 110 -6','#659b50',5)+use('mintLeaf',22,-6,.67,-54)+use('mintLeaf',47,-12,.83,-25)+use('mintLeaf',77,-12,.72,35)+use('mintLeaf',20,-4,.73,96)+use('mintLeaf',53,-10,.66,93),k,a);
  }
  function daisy(x,y,r,a=0) {
    const petals=Array.from({length:6},(_,i)=>g(0,0,oval(0,-13,8.8,13,'#fffdf4'),1,i*60)).join('');
    return g(x,y,oval(0,4,23,23,'#d69c62','opacity=".3"')+petals+dot(0,0,10,'url(#gold)')+dot(-2,-3,3,'#fff3ad'),r,a);
  }
  function scenery(){
    const {w,h,portrait,left,right,ls,rs}=layout;
    let out=rect(-3,-3,w+6,h+6,0,'url(#paper)');
    function linen(x,y,k,rot){
      let waves='';
      for(let i=0; i<28;i++) waves+=dot(i*38-150,1,22,'#fffef6');
      return g(x,y,waves+rect(-180,0,1100,760,0,'#fffef6')+rect(-180,9,1100,760,0,'url(#checks)')+pen('M-160 22H920','#fffdf6',4,'stroke-dasharray="10 10"') ,k,rot);
    }
    if(!portrait) {
      out+=linen(-60,h-242,ls*1.1,26)+linen(w-right*.8,h+28,rs*1.2,-27);
      const specks=[[.08,58,5],[.23,96,4],[.04,427,5],[.199,514,7],[.15,617,5],[.876,192,4],[.97,363,6],[.748,485,5],[.77,67,4],[.82,865,4],[.967,687,4],[.114,848,5],[.682,29,4],[.32,854,4]];
      out+=specks.map(([x,y,r],i)=>dot(w*x,y,r,['#ffd889','#ffc5be','#ffe1a8','#bae3c6'][i%4])).join('');
      out+=g(left*.5,514,spark(-138,17,.86,'#ffc75f',2)+spark(43,-34,.75,'#ffd176',1)+heart(119,41,.72,14,'#ffb7b8')+heart(-23,71,.5,-15)+daisy(-154,87,.62,-4),ls);
      out+=g(w-right/2,0,spark(142,398,.87,'#f9c35d',.6)+spark(-173,457,.59,'#ffcd5d',2.1)+heart(-156,378,.49,-15)+spark(-26,851,.48,'#ffba54',1.1),rs);
    }else{
      out+=linen(-70,h-149,.82,21)+linen(w-215,h+17,.96,-31);
      out+=spark(41,h-298)+spark(w-51,h-365,.77)+heart(w*.55,79,.72,15)+heart(141,h-127,.45,-18);
    }
    html('back',out);
    const plate=oval(0,43,148,43,'#b47752','opacity=".18" filter="url(#blur)"')+oval(0,32,147,41,'#74b5a7')+oval(0,27,147,42,'url(#plate)')+oval(0,23,140,38,'#fffef4')+oval(0,24,125,32,'#c2e9dc')+oval(0,26,119,28,'#eff9eb');
    const pastry=`<path d="M-94 -45 L54 -74 Q96 -75 102 -54 V19 Q13 41 -94 23 Z" fill="#e39853"/>
      <path d="M-94 -50 L101 -60 V8 Q15 32 -94 17Z" fill="url(#pastry)"/>
      <path d="M-94 -29 Q3 -13 102 -36 V-9 Q4 15 -94 -1" fill="#fff9e7"/>
      <path d="M-94 -16 Q5 -3 102 -25 V-15 Q7 6 -94 -7" fill="#fa8790"/>
      <path d="M-94 -52 L38 -100 Q91 -91 102 -64 V-44 Q94 -34 85 -41 Q76 -43 71 -33 Q65 -25 54 -35 Q39 -36 36 -28 Q29 -21 21 -28 Q15 -36 0 -30 Q-26 -24 -28 -33 Q-33 -39 -43 -35 Q-55 -25 -63 -34 Q-66 -39 -74 -35 Q-90 -31 -94 -40Z" fill="url(#hat)"/>
      <path d="M-94 -54 L39 -103 Q88 -94 102 -65 Q12 -39 -94 -54Z" fill="#ff9b9f"/>
      <path d="M-91 -55 L39 -103 Q87 -93 99 -65 Q24 -45 -91 -55Z" fill="#ffc6c0"/>
      <path d="M-89 -55 L40 -103 Q46 -103 55 -98 Q6 -96 -26 -60Z" fill="#ffe0cc"/>`;
    const leftPic=plate+pastry+sugarPile(63,-65,.88,16)+sugarPile(-34,-59,.75,-17)+use('mintLeaf',16,-94,.89,-45)+use('mintLeaf',18,-91,.99,10)+berry(7,-98,0,.58,-16)+use('blueFruit',-27,-76,.57,29)+use('blueFruit',48,-78,.62,12)+dot(-70,4,3,'#eab56b')+dot(-58,11,2,'#eab56b')+dot(56,10,2,'#e4ab61');
    const leftBerries=wheel(-105,4,-105,.82)+wheel(-76,26,152,.92)+daisy(-131,-42,.82,-20)+
      egg('plop',use('cream',-110,4,.88),-149,-35,79,79,'鮮奶油')+egg('plop',use('rasp',-59,23,.88,11),-90,-13,60,68,'覆盆子')+egg('plop',use('blueFruit',-11,39,.88),-34,15,46,46,'藍莓')+use('blueFruit',-105,47,.63);
    const rightBerries=wheel(8,-4,-153,.92)+wheel(53,12,160,.8)+wheel(57,0,-78,.89)+daisy(92,-71,.79,14)+
      egg('plop',use('cream',33,3,1,15),-10,-40,86,86,'鮮奶油')+egg('plop',use('blueFruit',-86,18,.85),-108,-6,45,45,'藍莓')+
      egg('plop',berry(-24,4,0,.56,30),-60,-37,72,78,'小草莓')+use('blueFruit',70,22,.7,31)+daisy(-63,-34,.54);
    if(!portrait){
      html('decoration',g(left*.49,h-154,egg('plop',leftPic,-145,-142,290,195,'草莓鮮奶油蛋糕')+g(-31,101,leftBerries)+wheel(77,102,2,.77)+daisy(80,106,.72)+egg('plop',berry(145,73,0,.43,48),113,42,59,62,'小草莓')+spark(133,-96,.99,'#ffbf5f',.3)+spark(-101,-121,.6,'#ffc964',1),ls*.97)+g(w-77*rs,h-24*rs,rightBerries,.65*rs));
    }else{
      html('decoration',g(159,h-39,leftBerries,.77)+g(w-60,h-19,rightBerries,.54));
    }
  }
  function ribbon(state){
    const level=state.index+1;
    const title=Array.from('切塊分蛋糕').map((ch,i)=>{
      const r=i-2;return g(r*57,-5+r*r*2.6,txt(0,21,ch,55,'#fff3d2','stroke="#fff8db" stroke-width="6"')+txt(0,18,ch,55,'#743c27','stroke="#743c27" stroke-width="2.8"'),1,5*r);
    }).join('');
    const tails=`<path d="M-118 -41 L-205 -14 Q-210 -12 -205 -6 L-179 22 L-189 60 Q-192 66 -183 65 L-99 47Z" fill="url(#edge)"/>
      <path d="M-120 -42 L-204 -14 L-174 19 L-185 60 L-102 40Z" fill="url(#honey)"/>
      <path d="M-155 52 L-110 71 L-91 37Z" fill="#d88e55"/>`;
    const art=g(0,-110,wheel(17,48,-13,.84)+wheel(-21,51,194,.87)+use('mintLeaf',-3,43,1.05,-90)+sugarPile(-51,53,1.1,-23)+sugarPile(59,52,1.12,23)+berry(5,20,0,.66,10)+use('blueFruit',-38,30,.8,-17)+use('blueFruit',45,37,.6,20))+
      spark(-109,-73,1,'#ffca48',.3)+heart(108,-83,.75,17)+spark(145,-70,.56,'#f6b448',1.5)+heart(-142,-52,.48,-24)+
      tails+`<g transform="scale(-1 1)">${tails}</g>`+
      path('M-168 -34Q0 -82 168 -34Q177 -32 174 -21L159 48Q157 58 147 56Q0 26 -147 56Q-157 58 -159 48L-174 -21Q-177 -32 -168 -34','url(#edge)')+
      path('M-169 -32Q0 -79 169 -32L153 50Q0 18 -153 50Z','url(#honey)')+
      pen('M-161 -25Q0 -68 161 -25M-145 39Q0 9 145 39','#edab62',2.5,'stroke-dasharray="6 8"')+title;
    const tab=rect(-111,55,222,69,34,'#c9545c')+rect(-111,49,222,69,34,'url(#band)')+pen('M-84 57H82','#ffb5b0',3)+
      g(-75,83,[-12,3].map(x=>[-12,3].map(y=>rect(x,y,10,10,2.6,'#fff8ec')).join('')).join(''))+
      pen('M-51 68V99','#ffb2b4',2.5)+txt(22,96,'第 '+level+' 關',33,'#fff9ef','stroke="#fff9ef" stroke-width="1.2"');
    let stars='';
    for(let i=0;i<3;i++) {
      stars+=use('sweetStar',(i-1)*67,172+(i===1?-7:0),i===1?1.07:.86,(i-1)*9);
    }
    stars+=spark(-122,160,.5,'#ffca4f',1.6)+spark(124,173,.6,'#ffcb56',.7);
    html('ribbon',`<g aria-hidden="true" filter="url(#lift)">${art}</g>${button('choose','levels','選擇關卡，目前第 '+level+' 關',-111,48,222,76,tab,38)}<g id="stars">${stars}</g>`);
  }
  function roundBase(r){
    return dot(0,6,r,'#eac19b','opacity=".54"')+dot(0,2,r,'#efc799')+dot(0,-2,r-1,'#ffdeb1')+dot(0,-2,r-4,'url(#butter)')+pen(`M${-r*.62} ${-r*.53} Q0 ${-r*1.13} ${r*.55} ${-r*.59}`,'#fff',3.2,'opacity=".9"');
  }
  function soundIcon(on){
    return path('M-23 -6 Q-23 -10 -19 -10 H-12 L0 -20 Q6 -24 6 -17 V17 Q6 24 0 20 L-12 10 H-19 Q-23 10 -23 6Z','#a7673d')+
      pen(on?'M14 -9Q22 0 14 9M21 -17Q37 0 21 17':'M14 -7L27 7M27 -7L14 7',on?'#a7673d':'#ed6973',5);
  }
  function controls(){
    const ring=roundBase(56)+dot(0,-2,50,'none','stroke="#f5d39c" stroke-width="7"')+
      dot(0,-2,50,'none','id="timer" stroke="url(#ring)" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 0 -2)"')+
      g(0,-11,pen('M-17 -5A18 18 0 1 1 -14 11M-18 -19L-18 -4 L-4 -4','#a7663b',6.6))+
      txt(0,26,'0.8 s',19,'#a56538','class="numeral"');
    const help=roundBase(42)+pen('M-13 -12 Q-10 -22 1 -22 C18 -22 19 -6 8 -1 Q0 2 0 7','#a6683d',8.6)+dot(0,19,4.7,'#a6683d');
    html('controls',g(-119,0,button('sound','sound',AUDIO.enabled?'關閉音效':'開啟音效',-42,-42,84,84,roundBase(42)+`<g id="soundGlyph">${soundIcon(AUDIO.enabled)}</g>`,42))+
      g(-6,0,button('help','help','怎麼玩',-42,-42,84,84,help,42))+
      g(121,0,button('reset','reset','按住 0.8 秒重來',-56,-56,112,112,ring,56)));
  }
  function timer(t){
    if($('timer'))$('timer').setAttribute('stroke-dashoffset',1-Math.min(1,t));
  }
  function bulb(k=1){
    return g(0,0,pen('M0 -34V-43 M-24 -22L-30 -29 M24 -22L30 -29 M-32 -1H-40 M32 -1H40','#fdb33d',5)+
      path('M-11 18Q-11 11 -18 6 A23 23 0 1 1 18 6Q11 12 11 18Z','url(#gold)')+
      pen('M-11 -12Q-9 -18 -3 -18','#fff9c5',5)+pen('M-4 17L-8 0L0 6L8 0L4 17','#fff9d1',3.3)+rect(-11,15,22,8,4,'#b57652')+rect(-8,24,16,6,3,'#935433'),k);
  }
  function hintBubble(state) {
    if(state.win){
      const next=state.index===BOARDS.length-1;
      const a=rect(-122,-52,244,113,52,'#d5465d')+rect(-122,-60,244,113,52,'url(#band)')+pen('M-75 -51H71','#ffb5b2',4)+
        (next?g(0,0,use('sweetStar',0,-5,1.18)):g(0,-3,pen('M-37 0H34M5 -28L35 0L5 28','#fffced',15)));
      html('bubble',`<g class="pop">${button('next','next',next?'全部完成，查看關卡':'下一關',-122,-60,244,121,a,55)}${spark(-144,-36,.88)}${spark(152,33,1.12)}</g>`);return;
    }
    const bg='M-120 -66 H120 Q162 -66 162 -25 V19 Q162 60 120 60 H42 Q42 78 61 93 Q24 88 5 60 H-120 Q-162 60 -162 19 V-25 Q-162 -66 -120 -66';
    const tile=rect(-86,-36,206,66,17,'#9bd5b1')+rect(-86,-40,206,66,17,'#d2efd9')+
      pen('M-18 -36V23M51 -36V23','#acd8b6',2.7)+rect(-81,-35,196,56,13,'none','stroke="#fffef3" stroke-width="3.5" stroke-dasharray="7 6"')+berry(-51,-8,3,.37,-9)+
      pen('M-9 -5H80','#6bb68d',4.3,'stroke-dasharray="3 10"')+dot(85,-5,7,'#60ba93')+
      g(81,6,use('finger',0,0,.7,-24),1,0,'class="handDemo"');
    const body=path(bg,'#f0cda3','transform="translate(0 6)"')+path(bg,'#fffefa','stroke="#f7d7ae" stroke-width="3.5"')+'<g id="hintSample">'+g(-120,-3,bulb(.72))+tile+'</g><g id="liveTally" aria-hidden="true"></g>';
    html('bubble',button('hint','hint','兔兔提示，顯示下一塊的切法',-162,-66,324,126,body,44));
  }
  function score(state){
    const n=state.p.clues.length,done=state.slices.length;
    const dx=Math.min(73,347/n), k=Math.min(1.14,dx/61);
    let pieces='';
    for(let i=0;i<n;i++){
      
      const body=i<done?use('slice'):path('M-26 -6L3 -22Q24 -19 27 -8V17L-26 23Z','#fffbeb','stroke="#dfbc8a" stroke-width="3.4" stroke-linejoin="round"')+pen('M-24 -5L25 -10 M-24 9L25 3','#e9c89d',3.1)+path('M-24 -7L4 -20Q20 -18 25 -11Z','#f5d8b2');
      pieces+=g((i-(n-1)/2)*dx,42,`<g class="${i===done-1?'pop':''}">${body}</g>`,k);
    }
    const status=txt(-27,-4,done,46,state.win?'#45a57c':'#81452c','class="numeral"')+pen('M6 -36L-6 -5','#d1a077',5)+txt(29,-4,n,41,'#9e6645','class="numeral"');
    html('score',status+pieces);
    $('score').setAttribute('aria-label',`已切好 ${done} 塊，共 ${n} 塊`);
  }
  function bunny(){
    const ears=`<g id="ears">
      <g transform="translate(11 -68) rotate(-18)"><g id="earL">
        <ellipse cy="-38" rx="27" ry="70" fill="#edbd93"/>
        <ellipse cy="-40" rx="25" ry="66" fill="url(#bun)"/>
        <ellipse cy="-43" rx="14" ry="48" fill="url(#innerEar)"/>
        <ellipse cx="-4" cy="-62" rx="5" ry="19" fill="#ffc8bc"/>
      </g></g>
      <g transform="translate(101 -61) rotate(32)"><g id="earR">
        <ellipse cy="-43" rx="28" ry="77" fill="#edbd93"/>
        <ellipse cy="-46" rx="26" ry="72" fill="url(#bun)"/>
        <ellipse cy="-46" rx="15" ry="51" fill="url(#innerEar)"/>
        <ellipse cx="-5" cy="-66" rx="5" ry="22" fill="#ffc8bc"/>
      </g></g></g>`;
    const hat=`<g transform="translate(53 -84) rotate(7)"><g id="chefHat">
      <path d="M-40 -37 L-32 3 Q0 14 33 4 L40 -38" fill="#eab588"/>
      <path d="M-37 -35 L-29 0Q0 9 30 1L37 -36" fill="url(#hat)"/>
      <path d="M-41 -25 C-68 -30 -63 -66 -32 -66 C-25 -96 20 -96 29 -68 C59 -76 76 -29 42 -25 Q0 -17 -41 -25" fill="#e9bd92"/>
      <path d="M-39 -28 C-64 -31 -59 -65 -30 -63 C-23 -93 18 -93 28 -64 C59 -71 73 -30 41 -28 Q0 -20 -39 -28" fill="url(#hat)"/>
      <path d="M-27 -39Q-26 -27 -14 -26M26 -39Q26 -28 16 -26" fill="none" stroke="#f6dcb9" stroke-linecap="round" stroke-width="4"/>
      <path d="M-30 -10Q0 -4 30 -10L30 -1Q0 8 -30 -1Z" fill="#fc8986"/>
      ${berry(0,-13,0,.19,-12)}
    </g></g>`;
    const face=`<g transform="translate(47 -12) rotate(-5)">
      <path d="M-92 4C-86 -50 -54 -83 0 -83S87 -49 94 4C104 51 62 79 0 79S-102 50 -92 4" fill="#edbd93"/>
      <path d="M-89 3C-83 -47 -52 -80 0 -80S84 -47 91 3C99 45 59 73 0 73S-98 46 -89 3" fill="url(#bun)"/>
      <path d="M-86 -3Q-48 -78 43 -56Q10 -83 -34 -68Q-77 -53 -86 -3" fill="#fffdf5"/>
      <ellipse cx="-7" cy="35" rx="45" ry="30" fill="#fffdf4" opacity=".85"/>
      <g class="blink">
        ${[-47,36].map(x=>oval(x,9,10,13,'#683c2a')+dot(x-2.4,4.5,3.5,'white')+dot(x+3,14,1.7,'#c98a59')).join('')}
      </g>
      ${[-66,57].map(x=>oval(x,28,17,11,'#ffaba4')+pen(`M${x-5} 26l-2 4M${x+2} 26l-2 4M${x+9} 26l-2 4`,'#ffdbcb',2.6)).join('')}
      <path d="M-19 36Q-8 38 6 34Q5 51 -6 51Q-16 51 -19 36" fill="#9b463e"/>
      <path d="M-14 46Q-7 37 2 44Q-7 55 -14 46" fill="#f88a8c"/>
      <path d="M-28 31 Q-22 45 -6 30 Q8 45 16 31" fill="none" stroke="#814732" stroke-width="4.7" stroke-linecap="round"/>
      <path d="M-6 30V24" fill="none" stroke="#814732" stroke-width="4.2"/>
      <path d="M-15 21Q-18 14 -6 15Q6 14 3 21Q-6 32 -15 21" fill="#dd7472"/>
      <ellipse cx="-10" cy="18" rx="3" ry="1.7" fill="#ffd8bb"/>
    </g>`;
    const body=`<circle cx="135" cy="115" r="29" fill="#ebbc90"/><circle cx="136" cy="113" r="26" fill="url(#bun)"/>
      <path d="M0 29 Q-36 84 -9 137Q-42 135 -40 160 Q-38 169 -11 167 L98 167 Q134 164 129 124 Q120 57 93 32" fill="#e8b48c"/>
      <path d="M4 31 Q-32 89 -2 140Q-37 137 -36 159 Q-32 165 -9 163 L98 163 Q130 160 125 127 Q114 53 91 33" fill="url(#bun)"/>
      <path d="M-2 50 Q22 60 75 43Q89 98 102 132 Q42 155 -9 136 Q-16 84 -2 50" fill="url(#apronChecks)"/>
      <path d="M12 53 Q38 67 63 50L83 129Q45 149 2 130" fill="url(#hat)"/>
      <path d="M66 158 Q69 107 107 109 Q128 109 126 133 Q123 164 100 164H48 Q42 148 66 148" fill="url(#bun)"/>
      <path d="M53 163Q44 151 66 148 M68 151Q62 120 91 111" fill="none" stroke="#edbb8e" stroke-width="4" stroke-linecap="round"/>
      <path d="M42 162Q37 153 46 146Q51 142 61 144 Q48 134 48 124 Q48 116 57 113 Q88 105 111 76Q125 61 111 53Q101 46 91 54Q64 79 28 80Q-15 75 -13 102C-9 122 11 124 35 121Q28 136 30 158" fill="none"/>
      <path d="M12 49 Q-5 42 -14 56 L-5 74 L27 63 Q46 80 71 71L62 50Z" fill="#dd4156"/>
      <path d="M24 60 Q-9 38 -10 58 Q-14 83 24 65 Q60 88 57 63 Q58 40 24 60" fill="url(#pink)"/>
      <circle cx="24" cy="62" r="10" fill="#e74759"/>
      ${berry(43,115,0,.19,14)}`;
    const server=`<g transform="translate(-41 92) rotate(-26)"><g id="serverTilt">
      <path d="M-6 -53V-75 L-30 -93Q-38 -99 -33 -113L-6 -184 Q0 -195 6 -184 L34 -113Q40 -99 30 -93L6 -75V-53Z" fill="#83a5aa"/>
      <path d="M-3 -48V-77 L-29 -97Q-34 -101 -30 -113L-4 -183 Q0 -190 4 -183L31 -112 Q36 -101 29 -97L3 -77V-48Z" fill="url(#glass)"/>
      <path d="M-3 -180L-26 -111L24 -128L6 -177Z" fill="#fff" opacity=".77"/>
      <path d="M-26 -104L25 -120L29 -110L-14 -95Z" fill="#fff" opacity=".66"/>
      <path d="M-7 -59 Q-16 -59 -14 -47L-12 8Q-11 22 1 22Q14 21 14 9V-51Q14 -59 8 -59Z" fill="#9d5738"/>
      <rect x="-10" y="-58" width="20" height="75" rx="9" fill="url(#wood)"/>
      <rect x="-14" y="-60" width="28" height="13" rx="5" fill="url(#gold)"/>
      <circle cx="0" cy="6" r="4" fill="#ffd680"/>
      ${spark(17,-138,.97,'#fff',2)}
    </g></g>`;
    const paws=`<path d="M76 65Q36 86 -16 74C-48 65 -55 103 -19 108Q42 125 87 89" fill="#e6b389"/>
      <path d="M77 62Q36 84 -15 71C-47 64 -50 98 -16 104Q39 119 86 86" fill="url(#bun)"/>
      <ellipse cx="-56" cy="68" rx="13" ry="17" transform="rotate(-24 -56 68)" fill="#eab993"/>
      <ellipse cx="-57" cy="66" rx="10" ry="15" transform="rotate(-24 -57 66)" fill="url(#bun)"/>
      <path d="M-29 90l2 6M-21 88l2 7" stroke="#f2c39a" stroke-width="2.8" stroke-linecap="round"/>`;
    const table=`<path d="M-170 105L-178 165L-164 165L-151 106M-79 104L-66 165L-53 165L-59 105Z" fill="url(#bronze)"/>
      <path d="M-167 112L-175 162L-167 162L-154 113 M-76 110L-64 162H-56L-61 111" fill="#e6a36b"/>
      ${rect(-186,87,143,26,10,'#a36037')+rect(-187,84,145,24,9,'url(#wood)')+pen('M-176 90H-56','#ffd29b',4)}
      ${oval(-115,78,58,9,'#8fc7b6')+oval(-115,75,59,8,'#fffdf3')+use('slice',-125,58,.94,0)+sugarPile(-122,43,.41)+berry(-121,31,0,.19,10)}
    `;
    html('baker',oval(0,168,194,16,'#d39752','opacity=".19"')+
      `<g id="bunnyJump"><g id="bunnyTap" data-egg="bunny" role="button" tabindex="0" aria-label="拍拍兔兔甜點師">${ears+body+face+hat}${hit(-32,-164,171,321,80)}${focusRect(-47,-177,212,340,100)}</g>
        <g data-egg="server" role="button" aria-label="蛋糕鏟" tabindex="0">${server}${g(-79,12,hit(-33,-96,66,188,33)+focusRect(-33,-96,66,188,32),1,-26)}</g>
        <g pointer-events="none">${paws}</g>
      </g>${table}${spark(-152,-87,.69,'#fbc152',.35)+heart(164,-43,.76,16)+spark(176,27,.56,'#ffbc4c',1.8)}`);
  }
  function cakeBoard(p){
    const size=CONFIG.frosting/Math.max(p.rows,p.cols);
    const w=size*p.cols,h=size*p.rows,x=-w/2,y=-h/2;
    grid={x,y,w,h,size,cols:p.cols,rows:p.rows};
    const box=(pad,offset,r,fill,more='')=>rect(x-pad,y-pad+offset,w+pad*2,h+pad*2,r,fill,more);
    let tray=box(51,24,65,'#a76126','opacity=".2" filter="url(#blur)"')+
       box(52,18,65,'#cd834f')+box(52,14,65,'url(#edge)')+box(52,7,65,'#ffe3af')+
       box(52,1,65,'#e9b579')+box(51,-2,65,'#f2c58e')+box(48,-3,63,'#fffef3')+box(42,-1,59,'url(#trayTop)')+
       box(8,1,30,'#fffdf1')+box(7,-3,30,'#ecc694')+box(4,-1,27,'#edbe78');
    for(let side=0;side<4;side++){
      const length=side%2?h:w, n=Math.round(length/54);
      for(let i=0;i<n;i++){
        const along=(i+.5)*length/n-length/2;
        const xx=[along,w/2+27,-along,-w/2-27][side], yy=[-h/2-28,along,h/2+26,-along][side];
        const j=side*13+i;
        const col=C.sugar[(i*3+side*2)%C.sugar.length];
        const piece=j%5===3 || j%7===2?dot(0,1.5,5.9,'#c1895f','opacity=".22"')+dot(0,0,5.8,col)+dot(-1.5,-1.5,2,'#fff','opacity=".48"'):
          rect(-11,-2.5,22,7.5,4,'#c18b60','opacity=".19"')+rect(-11,-4,22,7.5,4,col)+pen('M-7 -1.5H2','#fff',1.65,'opacity=".43"');
        tray+=g(xx,yy,`<g data-egg="sprinkle"><g class="treat">${piece}</g>${hit(-11,-4,22,8,7)}</g>`,1,[38,-30,58,-40,-10,-51,45][j%7]+90*side);
      }
    }
    for(let u of [-1,1])for(let v of [-1,1])tray+=g(u*(w/2+17),v*(h/2+16),`<g data-egg="sprinkle"><g class="treat">${daisy(0,0,.62,15)}</g>${hit(-13,-13,26,26,12)}</g>`);
    html('tray',tray);
    let base=box(0,0,25,'url(#cakeTop)')+box(-4,0,21,'none','stroke="#fffcf2" stroke-width="6" opacity=".91"');
    let touch='';
    for(let r=0;r<p.rows;r++)for(let c=0;c<p.cols;c++){
      const a=x+c*size,b=y+r*size;
      const seed=29*r+13*c;
      const dots=[[.16,.19,3.2],[.21,.16,1.9],[.78,.85,2.5],[.83,.79,3.7],[.85,.86,1.5]].map(([rx,ry,rad])=>
        dot(a+(seed%3?1-rx:rx)*size,b+(seed%2?ry:1-ry)*size,rad*size/171,'#ecbb6c','opacity=".37"')).join('');
      base+=rect(a+5,b+5,size-10,size-10,18,'url(#butter)','opacity=".53"')+dots;
      touch+=hit(a,b,size,size,0);
    }
    let lines='';
    for(let c=1;c<p.cols;c++)lines+=`M${x+c*size} ${y+1}v${h-2}`;
    for(let r=1;r<p.rows;r++)lines+=`M${x+1} ${y+r*size}h${w-2}`;
    base+=pen(lines,'#fffdf1',7,'opacity=".88"')+pen(lines,'#deb484',4,'stroke-dasharray="10 10"');
    html('cake',base);
    html('cells',touch);
    $('cells').setAttribute('data-action','cell');
    $('cells').setAttribute('aria-hidden','true');
    $('surface').querySelector('.focusRing')?.remove();
    $('surface').insertAdjacentHTML('beforeend', focusRect(x,y,w,h,29));
    for(let el of ['tutorial','preview','counter','guide','cursor','boardFX'])html(el,'');
  }
  function metrics(q){
    const {x,y,size}=grid;
    const l=x+q.c1*size, t=y+q.r1*size, w=(q.c2-q.c1+1)*size, h=(q.r2-q.r1+1)*size;
    return {l,t,w,h,x:l+w/2,y:t+h/2};
  }
  function tile(q,status='done') {
    const {l,t,w,h}=metrics(q);
    const pad=grid.size<125?5.5:8.5, r=Math.min(23,grid.size*.137);
    const fill=(pad2,col,more='')=>rect(l+pad2,t+pad2,w-2*pad2,h-2*pad2,r,col,more);
    const id=q.clueIdx%9;
    const edge=C.edge[id], tone=C.icing[id];
    if(status==='over')return `<g class="pulse">${fill(pad,'#ffac95','opacity=".72" stroke="#f1977e" stroke-width="5" stroke-dasharray="10 9"')}</g>`;
    if(status==='less')return fill(pad,'#fff8e4','fill-opacity=".52" stroke="#efba66" stroke-width="5" stroke-dasharray="11 9"');
    const ghost=status==='active';
    const color=ghost?'#fff1a4':tone;
    let art=fill(pad,ghost?'#fac450':edge,`opacity="${ghost?'.87':'.8'}"`)+fill(pad+2,color,'transform="translate(0 -2.5)"');
    let dividers='';
    for(let i=q.c1+1;i<=q.c2;i++)dividers+=`M${grid.x+grid.size*i} ${t+pad+2}v${h-pad*2-5}`;
    for(let i=q.r1+1;i<=q.r2;i++)dividers+=`M${l+pad+3} ${grid.y+grid.size*i}h${w-pad*2-6}`;
    art+=pen(dividers,ghost?'#f3c552':edge,3.2,'opacity=".35"');
    art+=fill(pad+4,'none','stroke="#fffefa" stroke-width="4.4" stroke-dasharray="12 10" stroke-linecap="round"');
    if(ghost)art+=spark(l+w-30,t+33,1,'white')+spark(l+37,t+h-29,.78,'#fff',1)+spark(l+w*.79,t+h*.72,.64,'#fff',2);
    return art;
  }
  function drawPieces(state,animate=false){
    const {p,slices}=state;
    html('cuts',slices.map((q,i)=>`<g class="sliceTile ${animate && i===slices.length-1?'pop':''}">${tile(q)}</g>`).join(''));
    const k=grid.size/181;
    let fruit='';
    p.clues.forEach((clue,j)=>{
      const slice=slices.find(b=>b.clueIdx===j);
      const {x,y}=slice?metrics(slice):{x:grid.x+(clue.c+.5)*grid.size, y:grid.y+(clue.r+.5)*grid.size};
      const a=slice?0:[-10,10,12,-8,10,-6,13,-11,-6][j%9];
      const amt=slice?Math.min(1.52,k*(slice.c2>slice.c1 && slice.r2>slice.r1?1.34:1.03)):k;
      const shine=`<g transform="translate(34 -32)"><g class="glint">${path('M0 -5Q1 0 5 0Q0 1 0 5Q-1 0 -5 0Q0 -1 0 -5','#fff3d6')}</g></g>`;
      fruit+=g(x,y,`<g ${animate&&slice&&slice===slices.at(-1)?'class="pop"':''}>${oval(0,54,47,11,'#b25431','opacity=".18" filter="url(#blur)"')}${berry(0,0,clue.value,1,a)}${shine}</g>`,amt,0,`id="berry${j}"`);
    });
    html('fruit',fruit);
    score(state);
  }
  function preview(q,ev,last) {
    const kind=ev.valid?'active':(!ev.overlap && ev.targets<=1 && (!ev.target || ev.area<ev.target))?'less':'over';
    html('preview',tile({...q,clueIdx:0},kind));
    const {l,t,w,h}=metrics(q);
    let x=last.c===q.c2?l+w-17:l+17, y=last.r===q.r2?t+19:t+h-19;
    if(w===grid.size && h>grid.size) x=l+w-13;
    const color=kind==='active'?'#40b48a':kind==='over'?'#ea8167':'#d38b3e';
    if($('hintSample')) {
      $('hintSample').setAttribute('visibility','hidden');
      let mini='';
      if(ev.target){
        const space=Math.min(45,157/ev.target);
        mini=berry(-109,-5,ev.target,.54,-10);
        for(let i=0;i<ev.target;i++) {
          const dx=7+(i-(ev.target-1)*.5)*space;
          const f=i<ev.area?color:'#ffeace';
          mini+=rect(dx-space*.43,-4-space*.43,space*.86,space*.86,6,f);
          if(i<ev.area)mini+=dot(dx,-4,space*.135,'#fff8e9');
        }
        if(ev.valid)mini+=dot(117,-5,23,color)+pen('M104 -5l9 9 16 -18','white',6);
        else mini+=txt(117,7,ev.area,35,color,'class="numeral"');
      }else{
        mini=g(-97,-3,bulb(.77))+berry(26,-5,0,.48,-9)+txt(25,11,'1',35,'#fff','class="numeral"');
        mini+=pen('M79 -3l11 11 22 -26','#6fb898',7);
      }
      html('liveTally',mini);
    }
    html('counter',g(x,y,dot(0,2,27,'#be8c55','opacity=".3"')+dot(0,0,26,'#fffefa')+dot(0,0,22,color)+txt(0,10,ev.area,28,'#fff','class="numeral"')));
  }
  function clearPreview(){
    html('preview','');html('counter','');
    if($('hintSample')){$('hintSample').removeAttribute('visibility');html('liveTally','');}
  }
  function showGuide(q,remove=false,clue=null){
    html('tutorial','');html('guide','');
    if(!q)return;
    const {l,t,w,h}=metrics(q), s=grid.size;
    const pad=s<126?7:11, inset=s>=190?13:9;
    const col=remove?'#f38c73':'#f68b8e';
    html('tutorial',rect(l+inset,t+inset,w-inset*2,h-inset*2,23,remove?'none':'#ffd7c7',`fill-opacity=".47" stroke="${col}" stroke-width="4" stroke-dasharray="13 10" stroke-linecap="round" class="shine"`));
    const k=Math.min(1.15,s/145);
    let end={x:l+w-s*.5,y:t+h-s*.5};
    if(remove)end={x:l+w/2,y:t+h/2};
    const start={x:l+s*.5,y:t+s*.5};
    if(clue && !remove) {
      if(clue.c===q.c2)[start.x,end.x]=[end.x,start.x];
      if(clue.r===q.r2)[start.y,end.y]=[end.y,start.y];
    }
    const len=Math.hypot(end.x-start.x,end.y-start.y);
    const angle=Math.atan2(end.y-start.y,end.x-start.x)*180/Math.PI;
    const line=len>0 && !remove?g(start.x,start.y,pen(`M${s*.41} 0H${len-16}`,col,6.4,'stroke-dasharray="2 15"')+pen(`M${len-52} -13L${len-37} 0L${len-52} 13`,col,7),1,angle):'';
    const tip=dot(0,0,20,'#fffaf0','opacity=".79"')+dot(0,0,13,'#ffb8a2')+dot(0,0,7,col)+
      pen('M-15 -22L-24 -35M2 -29L4 -41M19 -22L31 -34','#ffb444',5)+
      g(10,20,use('finger',0,0,.91,-28),1,0,'id="pointerArt"');
    const hand=g(end.x,end.y,tip,k,0,'id="demoFinger"');
    if(line)$('tutorial').insertAdjacentHTML('beforeend',line);
    html('guide',hand+spark(l+w-pad-26,t+pad+28,.85,'#ffb44c',.8)+spark(l+pad+32,t+h-pad-28,.65,'#ffb44c',.2));
    if(!reduce && $('pointerArt')) {
      if(clue&&!remove){
        const dx=(start.x-end.x),dy=(start.y-end.y);
        $('demoFinger').animate([
          {translate:dx+'px '+dy+'px',opacity:.25},{translate:dx+'px '+dy+'px',opacity:1,offset:.15},
          {translate:'0px 0px',opacity:1,offset:.65},{translate:'0px 0px',opacity:1,offset:.9},{translate:'0px 0px',opacity:.2}
        ],{duration:2150,iterations:3,easing:'ease-in-out'});
      }
      $('pointerArt').firstElementChild.animate([{translate:'0 0'},{translate:'-3px -8px'},{translate:'0 0'}],{duration:1250,iterations:Infinity,easing:'ease-in-out'});
    }
  }
  function cursor(point){
    html('cursor',point?rect(grid.x+grid.size*point.c+9,grid.y+grid.size*point.r+9,grid.size-18,grid.size-18,17,'none','stroke="#9779ca" stroke-width="6"'):'');
  }
  function resize(){
    const bounds=svg.getBoundingClientRect();
    const inverse=svg.getScreenCTM().inverse();
    const top=new DOMPoint(bounds.left,bounds.top).matrixTransform(inverse);
    const bottom=new DOMPoint(bounds.right,bounds.bottom).matrixTransform(inverse);
    const vw=bottom.x-top.x, vh=bottom.y-top.y;
    const ratio=vw/vh, portrait=ratio<1.19;
    const scale=portrait ? Math.min(vw/840,vh/1090) : vh/900;
    const w=portrait?840:Math.min(1900,vw/scale),h=portrait?Math.min(1860,vh/scale):900;
    const ox=top.x+(vw-w*scale)/2, oy=top.y+(vh-h*scale)/2;
    tf('scene',tr(ox,oy,scale));
    let cx,cy,bs,ls,rs,left,right;
    if(!portrait){
      const side=Math.min(776,w*.484);
      left=(w-side)*.482; right=w-left-side;
      ls=Math.min(1.14,(left-26)/413);rs=Math.min(.98,(right-28)/390);
      cx=left+side/2;cy=441;bs=side/760;
      const bx=w-right*.5;
      tf('ribbon',tr(left*.5,218,ls));
      tf('controls',tr(bx,91,rs));
      tf('bubble',tr(bx,244,rs*.9));
      tf('baker',tr(bx,508,rs));
      tf('score',tr(bx,733,rs));
    }else{
      const side=Math.min(762,h-520);
      cx=w/2;cy=h*.5-10;bs=side/760;ls=.85;rs=.82;
      const header=cy-side/2;
      const topY=header*.48;
      tf('ribbon',tr(221,topY-13,Math.min(1.02,(header-22)/355)));
      tf('controls',tr(625,topY-46,.92));
      tf('score',tr(620,topY+54,.85));
      const under=cy+side/2+18;
      const k=Math.min(1.02,(h-under-38)/351);
      tf('baker',tr(594,(under+h)*.5-4,k));
      tf('bubble',tr(210,(under+h)*.5-10,1));
    }
    tf('board',tr(cx,cy,bs));
    layout={w,h,ls,rs,left,right,cx,cy,bs,portrait,vw:vw/scale,vh:vh/scale,scale,ox,oy};
    scenery();
  }
  function toScene(clientX,clientY) {
    const pt=new DOMPoint(clientX,clientY).matrixTransform(svg.getScreenCTM().inverse());
    return{x:(pt.x-layout.ox)/layout.scale,y:(pt.y-layout.oy)/layout.scale};
  }
  function pointCell(pt,clamp) {
    const x=(pt.x-layout.cx)/layout.bs-grid.x,y=(pt.y-layout.cy)/layout.bs-grid.y;
    const pad=clamp?Math.min(grid.size*.8,96):CONFIG.pad;
    if(x< -pad||x>grid.w+pad||y< -pad||y>grid.h+pad)return null;
    const c=Math.min(grid.cols-1,Math.max(0,Math.floor(x/grid.size)));
    const r=Math.min(grid.rows-1,Math.max(0,Math.floor(y/grid.size)));
    return {r,c};
  }
  function illustratedRule(i){
    let demo='',panelColor=['#ffebda','#fdf1c8','#dff3e4'][i];
    if(i===0){
      demo=rect(-104,-38,208,76,17,'#ffaeb4')+rect(-99,-33,198,66,13,'none','stroke="#fff" stroke-width="3" stroke-dasharray="7 6"')+
        pen('M-34 -33V33 M34 -33V33','#ff9298',3)+berry(-68,-2,3,.43,-10)+pen('M-23 0H73','#fff',5,'stroke-dasharray="3 10"')+dot(72,0,8,'#fff')+use('finger',77,10,.7,-26);
    } else if(i===1){
      demo=rect(-75,-75,150,150,20,'#ffda79')+pen('M0 -73V73M-73 0H73','#eaba5c',3)+rect(-69,-69,138,138,14,'none','stroke="#fff" stroke-width="4" stroke-dasharray="8 8"')+berry(0,0,4,.69,5)+spark(-48,-47,.67,'#fff')+spark(49,42,.5,'#fff',1);
    }else{
      demo=rect(-81,-70,79,140,14,'#91ddb2')+rect(3,-70,78,140,14,'#cab6e9')+pen('M-81 0H-4M4 0H80','#fff9f1',3)+berry(-42,-5,2,.49,-8)+berry(43,-5,2,.49,11)+
        dot(73,53,29,'#48b585')+pen('M59 53l11 10 18 -22','#fff',7);
    }
    return rect(-129,-101,258,202,26,panelColor)+demo;
  }
  function bigButton(label,id,action,w=244){
    const a=rect(-w/2,-32,w,75,37,'#cb4b5c')+rect(-w/2,-38,w,75,37,'url(#band)')+txt(0,11,label,32,'#fff','stroke="white" stroke-width="1"');
    return button(id,action,label,-w/2,-38,w,80,a,38);
  }
  function helpContent(){
    const rules=[
      ['拖出長方形','按住一格拖到另一格，','也能依序點兩個對角。'],
      ['一塊一顆草莓','數字就是這塊的格數。','草莓上寫 4，就切四格。'],
      ['分完整盤蛋糕','每一格都要切到，','兩塊蛋糕不能重疊。']
    ];
    if(layout.portrait){
      return txt(0,-454,'怎麼玩',54,C.ink,strokeText)+g(-135,-474,berry(0,0,0,.38,-16))+
        rules.map(([a,b,c],i)=>g(0,-296+i*222,g(-223,0,illustratedRule(i),.93)+txt(121,-45,a,41,C.ink,strokeText)+txt(121,14,b,31,'#8f5b41')+txt(121,64,c,31,'#8f5b41'))).join('')+
        rect(-350,273,700,123,30,'#fff1d7')+txt(0,322,'點燈泡看提示。點切好的蛋糕就能撤回。',31)+
        txt(0,369,'按住重置鍵 0.8 秒就能重來。',31,'#a36647')+
        g(0,469,bigButton('知道了','ok','close'),1.19);
    }
    return txt(0,-266,'怎麼玩',50,C.ink,strokeText)+g(-130,-286,berry(0,0,0,.36,-16))+
      rules.map(([a,b,c],i)=>g((i-1)*292,-118,illustratedRule(i)+txt(0,154,a,30,C.ink,strokeText)+txt(0,197,b,23,'#8f5b41')+txt(0,234,c,23,'#8f5b41'))).join('')+
      rect(-424,151,848,80,28,'#fff1d7')+g(-373,192,bulb(.61))+
      txt(12,183,'點兔兔旁的燈泡看提示。點切好的蛋糕就能撤回。',24)+
      txt(12,215,'按住右上角的圓形重置鍵 0.8 秒，就能重來。',23,'#a36647')+
      g(0,291,bigButton('知道了','ok','close'));
  }
  function levelsContent(state){
    const isBonus=state.page===1, tall=layout.portrait;
    const cleared=Object.keys(state.done).filter(k=>state.done[k]).length;
    let out=txt(0,tall?-456:-282,cleared===BOARDS.length?'全部完成！':'選擇關卡',tall?48:45,C.ink,strokeText)+
      g(tall?-276:-347,tall?-469:-295,use('sweetStar',-39,-1,.6)+txt(24,9,cleared+' / 36',26,'#aa673c','class="numeral"'));
    for(let i=0;i<2;i++) {
      const names=['主線  1 – 6','挑戰  7 – 36'];
      const label=names[i],a=state.page===i;
      out+=g(i?150:-150,tall?-360:-207,button('page'+i,'page'+i,label,-136,-31,272,62,rect(-136,-31,272,62,31,a?'url(#band)':'#ffebcd')+txt(0,10,label,28,a?'white':C.ink),31,`aria-pressed="${a}"`));
    }
    for(let i=isBonus?6:0;i<(isBonus?BOARDS.length:6);i++){
      const p=BOARDS[i], current=i===state.index,won=state.done[i], num=i+1;
      const k=isBonus?i-6:i, cols=isBonus?(tall?5:6):(tall?2:3);
      const row=Math.floor(k/cols);
      const x=(k%cols-(cols-1)/2)*(isBonus?(tall?143:137):(tall?337:280));
      const y=isBonus?(tall?-230+row*135:-100+row*98):(tall?-163+row*261:-44+row*230);
      const w=isBonus?(tall?114:106):(tall?298:245),h=isBonus?(tall?105:70):(tall?220:194);
      const face=rect(-w/2,-h/2+5,w,h,23,current?'#d55068':won?'#89be9a':'#efc895')+rect(-w/2,-h/2,w,h,23,current?'url(#band)':won?'#d5efdd':'#fff0ce');
      let art=face;
      if(!isBonus)art+=berry(0,-35,0,.48,(i%2?12:-10))+txt(0,31,'第 '+num+' 關',33,current?'white':C.ink)+txt(0,72,`${p.rows} × ${p.cols}`,26,current?'#fff6dc':'#a46c4c','class="numeral"');
      else art+=txt(0,tall?16:12,num,tall?46:36,current?'white':C.ink,'class="numeral"');
      if(won)art+=use('sweetStar',w/2-11,-h/2+9,isBonus?.47:.73,12);
      out+=g(x,y,button('lv'+i,'stage-'+i,'第 '+num+' 關，'+p.rows+' 乘 '+p.cols+(won?'，已完成':''),-w/2,-h/2,w,h,art,22));
    }
    return out;
  }
  function modal(state,focus=true){
    const open=!!state.modal;
    const panel=$('panel');
    if(!open){
      if(panel.childElementCount){
        html('panel','');
        panel.removeAttribute('role');panel.removeAttribute('aria-modal');panel.removeAttribute('aria-label');
        for(const group of $('scene').children)group.removeAttribute('inert');
        if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
      }
      return;
    }
    if(!panel.childElementCount)priorFocus=document.activeElement;
    const {w,h,vw,vh}=layout;
    const dim=rect((w-vw)/2-20,(h-vh)/2-20,vw+40,vh+40,0,'#562b25','opacity=".42" data-action="close"');
    const help=state.modal==='help';
    const {portrait:tall}=layout;
    const W=tall?790:940,H=tall?1124:737;
    const close=g(tall?318:399,tall?-476:-298,button('close','close','關閉',-32,-32,64,64,dot(0,0,32,'#ffe8c8')+pen('M-11 -11L11 11 M-11 11L11 -11','#a16543',6),32));
    const body=rect(-W/2,8-H/2,W,H,52,'#d9a26c')+rect(-W/2,-3-H/2,W,H,52,'url(#butter)')+
      rect(13-W/2,10-H/2,W-26,H-26,44,'none','stroke="#f5d9ae" stroke-width="3.5" stroke-dasharray="11 9"')+
      (help?helpContent():levelsContent(state))+close;
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',help?'怎麼玩':'選擇關卡');
    for(const group of $('scene').children)if(group!==panel)group.setAttribute('inert','');
    html('panel',dim+g(w/2,h/2,`<g class="ease">${body}</g>`,Math.min((w-46)/W,(h-62)/(H+13))));
    if(focus)$('close').focus({preventScroll:true});
  }
  function mount(state){
    definitions(); resize(); controls(); bunny(); refresh(state);
  }
  function refresh(state){
    for(const id of ['effects','panel','boardFX'])html(id,'');
    ribbon(state);hintBubble(state);cakeBoard(state.p);drawPieces(state);
  }
  return {svg,$,html,g,rect,oval,path,dot,pen,txt,spark,heart,berry,use,tr,reduce,NS,
    mount,refresh,resize,ribbon,controls,hintBubble,score,timer,showGuide,clearPreview,preview,
    cursor,drawPieces,metrics,toScene,pointCell,modal,
    get grid(){return grid;},get layout(){return layout;}};
})();
// 6. INPUT · One active pointer. A second finger never commits or cancels a slice.
const INPUT = (() => {
  const R=RENDERER, svg=R.svg;
  let pointer=null, hold=null, frame=0, armedKey=null;
  const locate=e=>R.toScene(e.clientX,e.clientY);
  const equal=(a,b)=>a && b && a.r===b.r && a.c===b.c;
  function finishHold() {
    if(!hold||hold.fired)return;
    hold.fired=true;
    R.timer(1); GAME.reset();
    setTimeout(()=>{if(!hold||hold.fired)R.timer(0);},200);
  }
  function beginHold() {
    if(hold)return;
    hold={time:performance.now(),fired:false};
    function update(now){
      if(!hold||hold.fired)return;
      const t=Math.max(0,(now-hold.time)/CONFIG.hold);
      R.timer(t);
      if(t>=1)finishHold();
      else frame=requestAnimationFrame(update);
    }
    frame=requestAnimationFrame(update);
  }
  function stopHold(quiet=false){
    if(!hold)return;
    cancelAnimationFrame(frame);
    if(!hold.fired&&!quiet&&performance.now()-hold.time>=CONFIG.hold)finishHold();
    if(!hold.fired){
      R.timer(0);
      if(!quiet){ EASTER_EGGS.wiggle(R.$('reset').firstElementChild);AUDIO.play('boop');GAME.say('請按住重置鍵 0.8 秒'); }
    }
    hold=null;
  }
  function actionable(node) {return node?.closest?.('[data-action],[data-egg]');}
  function invoke(node) {
    if(!node)return;
    if(node.dataset.egg)EASTER_EGGS.tap(node);
    else if(node.dataset.action!=='reset'&&node.dataset.action!=='cell')GAME.action(node.dataset.action);
  }
  function down(e) {
    if(pointer||armedKey||e.button!==0||!e.isPrimary)return;
    AUDIO.unlock();
    const node=actionable(e.target);
    if(GAME.state.modal && !R.$('panel').contains(e.target))return;
    if(!node){if(!GAME.state.modal)GAME.cancel();return;}
    e.preventDefault();
    const start=locate(e),act=node.dataset.action;
    const cell=act==='cell'?R.pointCell(start,false):null;
    if(act==='cell'&&!cell)return;
    pointer={id:e.pointerId,node,act,start,cell,last:cell,hasDragged:false,abandoned:false};
    try{svg.setPointerCapture(e.pointerId);}catch{}
    if(act==='reset')beginHold();
    if(act==='cell'){
      svg.classList.add('dragging');
      GAME.begin(cell);
    }
  }
  function move(e) {
    const p=pointer;
    if(!p||e.pointerId!==p.id)return;
    e.preventDefault();
    const pt=locate(e);
    if(p.act==='cell'){
      const cell=R.pointCell(pt,true);
      if(!cell) {
        p.hasDragged=true;p.last=null;R.clearPreview();return;
      }
      if(equal(cell,p.last))return;
      p.last=cell;
      if(!equal(cell,p.cell))p.hasDragged=true;
      GAME.move(cell,p.hasDragged);
    } else {
      const bounds=p.node.getBoundingClientRect();
      if(e.clientX<bounds.left-8||e.clientX>bounds.right+8||e.clientY<bounds.top-8||e.clientY>bounds.bottom+8) {
        p.abandoned=true;
        if(p.act==='reset')stopHold(true);
      }
    }
  }
  function up(e){
    const p=pointer;
    if(!p||p.id!==e.pointerId)return;
    pointer=null;e.preventDefault();
    svg.classList.remove('dragging');
    if(p.act==='reset'){stopHold(p.abandoned);return;}
    if(p.act==='cell'){
      const cell=R.pointCell(locate(e),true);
      if(!cell){GAME.cancel();return;}
      GAME.end(cell,p.hasDragged||!equal(p.cell,cell));return;
    }
    if(!p.abandoned)invoke(p.node);
  }
  function abort(e){
    if(e?.pointerId!=null && (!pointer||e.pointerId!==pointer.id))return;
    const playing=pointer?.act==='cell';
    pointer=null;armedKey=null;stopHold(true);
    svg.classList.remove('dragging');
    if(playing)GAME.cancel();
  }
  function keys(e){
    const state=GAME.state;
    if(e.key==='Escape'){
      e.preventDefault();abort();state.modal?GAME.action('close'):GAME.cancel();return;
    }
    if(pointer||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Tab'&&state.modal){
      const nodes=[...R.$('panel').querySelectorAll('[tabindex="0"]')], index=nodes.indexOf(document.activeElement);
      e.preventDefault();
      nodes[(index+(e.shiftKey?-1:1)+nodes.length)%nodes.length]?.focus();return;
    }
    if(!state.modal&&e.key.startsWith('Arrow')){
      e.preventDefault(); AUDIO.unlock();R.$('surface').focus({preventScroll:true});GAME.arrow(e.key);return;
    }
    if(e.key!=='Enter'&&e.key!==' ')return;
    e.preventDefault();
    if(e.repeat)return;
    AUDIO.unlock();
    if(e.target===R.$('surface')&&!state.modal) {GAME.tapKey();return;}
    const node=actionable(e.target);
    if(!node)return;
    if(node.dataset.action==='reset'){armedKey=e.key;beginHold();}
    else invoke(node);
  }
  function bind(){
    svg.addEventListener('pointerdown',down);
    svg.addEventListener('pointermove',move);
    svg.addEventListener('pointerup',up);
    svg.addEventListener('pointercancel',abort);
    svg.addEventListener('lostpointercapture',abort);
    svg.addEventListener('contextmenu',e=>e.preventDefault());
    svg.addEventListener('click',e=>{
      if(e.detail!==0||e.pointerType||pointer)return;
      AUDIO.unlock();invoke(actionable(e.target));
    });
    document.addEventListener('keydown',keys);
    document.addEventListener('keyup',e=>{
      if(armedKey&&e.key===armedKey){armedKey=null;stopHold();}
    });
    R.$('surface').addEventListener('blur',()=>R.cursor(null));
    window.addEventListener('blur',()=>abort());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)abort();});
    let resizeFrame;
    window.addEventListener('resize',()=>{
      cancelAnimationFrame(resizeFrame);
      resizeFrame=requestAnimationFrame(()=>{abort();R.resize();if(GAME.state.modal)R.modal(GAME.state);});
    });
  }
  return {bind};
})();
// 7. EASTER_EGGS · Pastry chef, little sounds and local particle effects.
const EASTER_EGGS = (() => {
  const R=RENDERER, $=R.$;
  function play(el,frames,duration,origin='center',delay=0) {
    if(R.reduce||!el?.animate)return;
    el.style.transformBox='fill-box';el.style.transformOrigin=origin;
    el.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel());
    return el.animate(frames,{duration,delay,easing:'ease-in-out'});
  }
  const motion=(el,steps,ms=500,origin='center',delay=0)=>play(el,steps.map(transform=>({transform})),ms,origin,delay);
  const wiggle=el=>motion(el,['translateX(0)','translateX(-6px) rotate(-3deg)','translateX(5px) rotate(3deg)','translateX(-3px)','translateX(0)'],370);
  function delight(high=false){
    motion($('earL'),['rotate(0)','rotate(-19deg)','rotate(10deg)','rotate(-9deg)','rotate(0)'],575,'50% 92%');
    motion($('earR'),['rotate(0)','rotate(21deg)','rotate(-12deg)','rotate(8deg)','rotate(0)'],626,'45% 93%');
    motion($('chefHat'),['translateY(0)','translateY(-22px) rotate(-5deg)','translateY(2px)','translateY(-9px)','translateY(0)'],631,'50% 90%',43);
    if(high)motion($('bunnyJump'),['none','translateY(3px) scale(1.04,.94)','translateY(-37px) scale(.97,1.04)','translateY(0)','translateY(-20px)','translateY(0)'],990,'50% 100%');
  }
  function tap(el){
    switch(el.dataset.egg){
      case 'bunny': AUDIO.play('chirp');delight();break;
      case 'server': AUDIO.play('clink');motion($('serverTilt'),['none','rotate(-26deg)','rotate(9deg)','rotate(-8deg)','none'],630,'50% 91%');break;
      case 'sprinkle': AUDIO.play('tinkle');motion(el.querySelector('.treat'),['none','translateY(-11px) rotate(22deg) scale(1.8)','translateY(0) rotate(-13deg) scale(.88)','none'],438);break;
      default: AUDIO.play('plop');motion(el.querySelector('.treat'),['none','scale(1.24,.71)','translateY(-13px) scale(.87,1.18)','scale(1.06,.93)','none'],493,'50% 90%');
    }
  }
  function fade(el,frames,duration,delay=0) {
    if(!el)return;
    if(R.reduce||!el.animate){el.remove();return;}
    el.style.transformBox='fill-box';el.style.transformOrigin='center';
    const anim=el.animate(frames,{duration,delay,easing:'ease-out',fill:'both'});
    anim.onfinish=()=>el.remove();
  }
  function burst(q,remove=false) {
    if(R.reduce)return;
    const {x,y,w,h}=R.metrics(q);
    for(let i=0;i<8;i++) {
      const a=Math.PI*i/4+.2;
      const dx=Math.cos(a),dy=Math.sin(a);
      const el=document.createElementNS(R.NS,'g');
      const px=x+dx*w*.32,py=y+dy*h*.32;
      el.innerHTML=remove?R.dot(px,py,6+i%3*3,'#fffef3'):R.spark(px,py,.8+i%3*.24,i%2?'#fff':'#ffd75c');
      $('boardFX').appendChild(el);
      fade(el,[{opacity:0,transform:'scale(.4)'},{opacity:1,offset:.2,transform:'scale(1.05)'},{opacity:0,transform:`translate(${dx*36}px,${dy*31-19}px) scale(.4)`}],495,i%3*29);
    }
  }
  function celebrate(state) {
    AUDIO.play('victory');delight(true);
    if(R.reduce)return;
    [...state.slices].sort((a,b)=>a.r1-b.r1||a.c1-b.c1).forEach((q,i)=>{
      const {x,y,w,h}=R.metrics(q);
      motion($('berry'+q.clueIdx)?.firstElementChild,['scale(1)','translateY(-12px) scale(1.12)','scale(1)'],460,'center',165+i*89);
      const layer=document.createElementNS(R.NS,'g');
      layer.innerHTML=R.rect(x-w/2+12,y-h/2+12,w-24,h-24,15,'#fffffa','opacity=".28"')+R.spark(x-w*.31,y-h*.22,1.57,'white')+R.spark(x+w*.31,y+h*.28,1.1,'#fffef6');
      $('boardFX').appendChild(layer);
      fade(layer,[{opacity:0,transform:'scale(.85)'},{opacity:1,offset:.46,transform:'scale(1)'},{opacity:0}],650,190+i*89);
    });
    $('stars').querySelectorAll('use').forEach((el,i)=>{
      play(el,[{scale:1},{scale:1.42,rotate:'-9deg'},{scale:1}],500,'center',250+i*153);
    });
    const {w,h}=R.layout;
    for(let i=0;i<69;i++){
      const el=document.createElementNS(R.NS,'g');
      const s=Math.random()*5+5;
      const color=['#f28f92','#fed172','#8dcfaf','#f6a690','#b9a1de','#92cddd'][i%6];
      el.innerHTML=i%4===0?R.heart(0,0,.64,0,color):R.rect(-s/2,-s,s*1.2,s*2,i%3===0?6:2,color);
      $('effects').appendChild(el);
      const x=w*Math.random();
      const shift=120*(Math.random()-.5), spin=Math.round(Math.random()*720)-360;
      const frames=[0,.28,.62,1].map(t=>({offset:t,opacity:t===1?0:.94,
        transform:`translate(${x+Math.sin(t*9)*shift}px,${-25+1.13*h*t}px) rotate(${spin*t*2}deg)`}));
      const obj=el.animate(frames,{duration:1850+Math.random()*1050,delay:Math.random()*830,fill:'both',easing:'ease-in'});
      obj.onfinish=()=>el.remove();
    }
  }
  function invalid(){
    const ghost=$('preview').firstElementChild;
    if(!ghost)return;
    const el=document.createElementNS(R.NS,'g');el.appendChild(ghost);$('boardFX').appendChild(el);
    fade(el,[{opacity:1,transform:'translateX(0)'},{opacity:1,transform:'translateX(-6px)'},{opacity:.9,transform:'translateX(5px)'},{opacity:.45,transform:'translateX(-4px)'},{opacity:0,transform:'none'}],390);
  }
  return {tap,delight,wiggle,burst,invalid,celebrate};
})();
// 8. GAME · Main game and optional challenge book share one ruleset.
const GAME = (() => {
  const R=RENDERER, E=EASTER_EGGS;
  const state={index:0,p:PRESETS[0],slices:[],drag:null,anchor:null,win:false,modal:'',page:0,done:{},book:{}};
  const same=(a,b)=>a && b && a.r===b.r && a.c===b.c;
  let clearHint, keyPos={r:0,c:0};
  function say(s){R.$('status').textContent=s;}
  function load(){
    try {
      const data=JSON.parse(KPBStorage('cake-slicing').get(CONFIG.store)||'{}');
      if(data.audio===false)AUDIO.set(false);
      if(Number.isInteger(data.index)&&BOARDS[data.index])state.index=data.index;
      BOARDS.forEach((p,i)=>{
        if(data.done?.[i]===true)state.done[i]=true;
        const s=data.book?.[i];
        if(!Array.isArray(s)||!s.length||s.length>p.clues.length)return;
        if(!s.every(q=>q&&Number.isInteger(q.clueIdx)&&p.clues[q.clueIdx]))return;
        if(ENGINE.evaluateSlices(p,s).allValid)state.book[i]=s.map(({r1,c1,r2,c2,clueIdx})=>({r1,c1,r2,c2,clueIdx}));
      });
    } catch {}
    state.p=BOARDS[state.index];
    state.slices=state.book[state.index]||[];
    state.win=ENGINE.evaluateSlices(state.p,state.slices).isWin;
  }
  function save(){
    state.book[state.index]=state.slices.slice();
    try{KPBStorage('cake-slicing').set(CONFIG.store,JSON.stringify({index:state.index,done:state.done,book:state.book,audio:AUDIO.enabled}));}catch{}
  }
  function clearGuide(){clearTimeout(clearHint);R.showGuide(null);}
  function tutorial(){
    if(!state.index&&!state.slices.length&&!state.modal)R.showGuide(state.p.solution[0]);
  }
  function hint(){
    cancel();
    if(state.win)return;
    const {p,slices}=state;
    const wrong=slices.find(s=>!p.solution.some(t=>ENGINE.same(t,s)));
    const next=wrong||p.solution.find(t=>!slices.some(s=>s.clueIdx===t.clueIdx));
    if(!next)return;
    R.showGuide(next,!!wrong,p.clues[next.clueIdx]);
    if(wrong){
      E.wiggle(R.$('berry'+wrong.clueIdx).firstElementChild);
      say('點一下提示的蛋糕，先撤回這一塊。');
    }else{
      say(`從第 ${next.r1+1} 排第 ${next.c1+1} 格，拖到第 ${next.r2+1} 排第 ${next.c2+1} 格。`);
    }
    E.delight(); AUDIO.play('hint');clearHint=setTimeout(clearGuide,CONFIG.hintDuration);
  }
  function cancel(){
    state.drag=null;state.anchor=null;R.clearPreview();clearGuide();R.cursor(null);
  }
  function at(cell){return state.slices.findIndex(q=>ENGINE.inside(q,cell));}
  function rectangle(a,b){
    return {r1:Math.min(a.r,b.r),c1:Math.min(a.c,b.c),r2:Math.max(a.r,b.r),c2:Math.max(a.c,b.c)};
  }
  function assess(q){return ENGINE.evaluateSlices(state.p,[...state.slices,q]).entries.at(-1);}
  function drawDrag(a,b){
    const q=rectangle(a,b), ev=assess(q);
    R.preview(q,ev,b);
    return {q,ev};
  }
  function begin(cell){
    clearGuide();R.cursor(null);R.clearPreview();
    keyPos=cell;
    state.drag={start:cell,last:cell,placed:at(cell)};
    if(state.drag.placed<0) {
      drawDrag(state.anchor||cell,cell);
      AUDIO.play('tick');
    }
  }
  function move(cell,dragged){
    const d=state.drag;if(!d)return;
    if(dragged)state.anchor=null;
    d.last=cell;
    const {ev}=drawDrag(d.start,cell);
    if(!ev.overlap)AUDIO.play('tick');
  }
  function report(){
    say(state.win?`第 ${state.index+1} 關完成！`:`已切好 ${state.slices.length} 塊，還剩 ${state.p.clues.length-state.slices.length} 塊。`);
  }
  function remove(i){
    const [q]=state.slices.splice(i,1);
    if(state.win){state.win=false;R.html('effects','');R.html('boardFX','');R.hintBubble(state);}
    R.drawPieces(state);E.burst(q,true);AUDIO.play('puff');report();save();
  }
  function attempt(a,b){
    const {q,ev}=drawDrag(a,b);
    if(!ev.valid){
      E.invalid();R.clearPreview();AUDIO.play('boop');
      say(ev.overlap?'這裡已經切過了，點一下就能撤回。':ev.targets!==1?'每塊蛋糕要有一顆草莓。':`切了 ${ev.area} 格，這顆草莓需要 ${ev.target} 格。`);
      return;
    }
    R.clearPreview();q.clueIdx=ev.clueIdx;state.slices.push(q);
    state.win=ENGINE.evaluateSlices(state.p,state.slices).isWin;
    AUDIO.play('slice');R.drawPieces(state,true);E.burst(q);
    if(state.win){
      state.done[state.index]=true;
      R.hintBubble(state);E.celebrate(state);
    }
    save();report();
  }
  function end(cell,dragged){
    const d=state.drag;if(!d)return;
    state.drag=null;R.clearPreview();
    if(!dragged && d.placed>=0){state.anchor=null;remove(d.placed);return;}
    if(!dragged&&!state.anchor){
      state.anchor=cell;drawDrag(cell,cell);
      say(`已選第 ${cell.r+1} 排第 ${cell.c+1} 格，請點另一個角。`);return;
    }
    const first=dragged?d.start:state.anchor;
    state.anchor=null;
    if(same(first,cell)){AUDIO.play('tick');return;}
    attempt(first,cell);
  }
  function reset(){
    cancel();state.slices=[];state.win=false;keyPos={r:0,c:0};
    R.refresh(state); tutorial();AUDIO.play('reset');save();say('這一關重新開始。');
  }
  function popup(name){
    cancel();state.modal=name;state.page=state.index>=6?1:0;
    R.modal(state);
    if(!name)tutorial();
  }
  function stage(i){
    if(!BOARDS[i])return;
    cancel();state.modal='';R.modal(state);
    state.index=i;state.p=BOARDS[i];
    const history=state.book[i]||[];
    state.slices=ENGINE.evaluateSlices(state.p,history).isWin?[]:history.slice();
    state.win=false;keyPos={r:0,c:0};
    R.refresh(state);save();tutorial();
    say(`第 ${i+1} 關，${state.p.rows} 排，每排 ${state.p.cols} 格。`);
  }
  function action(id){
    if(!id)return;
    if(id==='sound'){
      AUDIO.set(!AUDIO.enabled);AUDIO.unlock();AUDIO.play('plop');
      const el=R.$('sound');
      const focus=document.activeElement===el;
      R.controls();if(focus)R.$('sound').focus({preventScroll:true});
      save();return;
    }
    if(id==='hint'){hint();return;}
    AUDIO.play('click');
    if(id==='levels'||id==='help'){popup(id);return;}
    if(id==='close'){popup('');return;}
    if(id==='page0'||id==='page1'){state.page=Number(id.at(-1));R.modal(state,false);R.$(id).focus({preventScroll:true});return;}
    if(id.startsWith('stage-')){stage(Number(id.slice(6)));return;}
    if(id==='next'&&state.win) {
      if(state.index===BOARDS.length-1)popup('levels');
      else stage(state.index+1);
    }
  }
  function arrow(key) {
    const {rows,cols,clues}=state.p;
    const r=Math.max(0,Math.min(rows-1,keyPos.r+(key==='ArrowUp'?-1:key==='ArrowDown'?1:0)));
    const c=Math.max(0,Math.min(cols-1,keyPos.c+(key==='ArrowLeft'?-1:key==='ArrowRight'?1:0)));
    keyPos={r,c};clearGuide();R.cursor(keyPos);
    if(state.anchor)drawDrag(state.anchor,keyPos);
    const b=clues.find(x=>same(keyPos,x));
    say(`第 ${r+1} 排第 ${c+1} 格${b?'，草莓 '+b.value:''}${at(keyPos)>=0?'，已切好':''}`);
  }
  function tapKey(){begin(keyPos);end(keyPos,false);R.cursor(keyPos);}
  function boot(){
    load();R.mount(state);INPUT.bind();tutorial();
  }
  return {state,boot,reset,cancel,action,begin,move,end,say,arrow,tapKey};
})();
// 9. SELF_CHECK · Run on every launch, including offline launches.
const SELF_CHECK = (() => {
  const keys=new Set();
  let passed=true;
  function check(condition,label) {
    console.assert(condition,label);
    if(!condition)passed=false;
  }
  check(PRESETS.length===6,'Six main levels');
  BOARDS.forEach((p,i)=>{
    const tag='Level '+(i+1)+' · ';
    check(p.clues.reduce((n,b)=>n+b.value,0)===p.rows*p.cols,tag+'area sum');
    const points=p.clues.map(b=>b.r*p.cols+b.c);
    check(new Set(points).size===points.length&&p.clues.every(b=>Number.isInteger(b.value)&&b.value>=2&&b.r>=0&&b.c>=0&&b.r<p.rows&&b.c<p.cols),tag+'clue positions');
    const result=ENGINE.evaluateSlices(p,p.solution);
    check(result.isWin&&!result.overlap&&result.coveredCount===p.rows*p.cols&&p.solution.every((q,k)=>q.clueIdx===result.entries[k].clueIdx),tag+'embedded exact cover');
    check(ENGINE.countSolutions(p,2)===1,tag+'one solution');
    const key=p.rows+'x'+p.cols+'|'+p.clues.map(b=>[b.r,b.c,b.value].join(',')).sort().join('|');
    check(!keys.has(key),tag+'distinct puzzle');keys.add(key);
  });
  check(ENGINE.rectMask(5,5,5,5,6)===(1n<<35n),'Bottom-right high bit');
  if(passed)console.info(`SELF_CHECK · ${PRESETS.length} main + ${EXTRAS.length} bonus levels passed. All ${BOARDS.length} exact covers are distinct and unique.`);
  return passed;
})();
GAME.boot();
