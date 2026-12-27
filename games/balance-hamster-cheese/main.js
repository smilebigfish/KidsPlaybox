'use strict';

// Catalog and subset solver. A slot counts only a player's own piece.
const EASY_TRAY = [1,2,3,4], HARD_TRAY = [1,1,2,2,3,4];
const pad = n => String(n).padStart(2,'0');
const EASY_LEVELS = Array.from({length:12},(_,i)=>({
  id:pad(i+1),hamsters:[i<10?i+1:i-5],tray:EASY_TRAY,...(i<10?{}:{exactCount:i-8})
}));
const HARD_LEVELS = [
  {hamsters:[3,2]}, {hamsters:[4,2]}, {hamsters:[4,3]}, {hamsters:[5,4]},
  {hamsters:[5],lockedRight:[2]}, {hamsters:[4,3],lockedRight:[2]},
  {hamsters:[5,4],lockedRight:[3]}, {hamsters:[6,4],lockedRight:[4]},
  {hamsters:[4],exactCount:3}, {hamsters:[6],exactCount:3},
  {hamsters:[4,3],exactCount:2}, {hamsters:[6,3],exactCount:3},
  {hamsters:[4],leftExtras:[1]}, {hamsters:[5],leftExtras:[2]},
  {hamsters:[4,2],leftExtras:[3],lockedRight:[1]},
  {hamsters:[4],mystery:true}, {hamsters:[6],mystery:true,exactCount:2},
  {hamsters:[5,3],mystery:true,lockedRight:[2]}
].map((level,i)=>({id:pad(i+1),tray:HARD_TRAY,...level}));
const CATALOG = [EASY_LEVELS,HARD_LEVELS];
const sum = values => (values||[]).reduce((a,b)=>a+b,0);

function findSubsetSolution(availableWeights, target, exactCount = null) {
  if (target < 0) return null;
  if (exactCount !== null && exactCount < 0) return null;
  if (exactCount === 0) return target === 0 ? [] : null;
  if (exactCount === null && target === 0) return [];
  const n = availableWeights.length;
  const maxK = exactCount !== null ? exactCount : n;
  const dp = Array.from({length:maxK+1},()=>Array(target+1).fill(null));
  dp[0][0] = [];
  for (let i=0;i<n;i++) {
    const w = availableWeights[i];
    for (let k=maxK;k>=1;k--) {
      for (let s=target;s>=w;s--) {
        if (dp[k][s]===null && dp[k-1][s-w]!==null)
          dp[k][s]=dp[k-1][s-w].concat(i);
      }
    }
  }
  if (exactCount!==null) return dp[exactCount][target];
  for (let k=0;k<=maxK;k++) if (dp[k][target]!==null) return dp[k][target];
  return null;
}
function getLevelNeededWeight(lvl) {
  return sum(lvl.hamsters)+sum(lvl.leftExtras)-sum(lvl.lockedRight);
}
function isLevelSolvable(lvl) {
  return findSubsetSolution(lvl.tray,getLevelNeededWeight(lvl),lvl.exactCount??null)!==null;
}
const rand = (min,max)=>min+Math.floor(Math.random()*(max-min+1));
const chance = p=> Math.random()<p;
const fingerprint = l=>JSON.stringify([l.hamsters,l.leftExtras||[],l.lockedRight||[],l.exactCount??0,!!l.mystery]);
function randomPuzzle(mode,previous) {
  const valid = l=>getLevelNeededWeight(l)>0 && isLevelSolvable(l) && fingerprint(l)!==fingerprint(previous);
  for (let attempt=0;attempt<50;attempt++) {
    const goal = mode? rand(4,11) : rand(1,10);
    const candidate = {hamsters:[goal],tray:mode?HARD_TRAY:EASY_TRAY,random:true};
    if (mode) {
      if (goal>7 || chance(.6)) {
        const b = rand(Math.max(1,goal-7),Math.floor(goal/2));
        candidate.hamsters=[goal-b,b];
      }
      if (chance(.38)) candidate.lockedRight=[rand(1,3)];
      if (chance(.34)) candidate.leftExtras=[rand(1,2)];
      if (chance(.42)) candidate.exactCount=rand(2,3);
      if (chance(.25)) candidate.mystery=true;
    } else if (chance(.30)) {
      const counts=[2,3].filter(k=>findSubsetSolution(candidate.tray,goal,k)!==null);
      if (counts.length) candidate.exactCount=counts[rand(0,counts.length-1)];
    }
    if(valid(candidate)) return candidate;
  }
  return {...CATALOG[mode].find(valid),random:true};
}

// Mechanical coordinates. A single uniform zoom projects the mechanism onto the board.
const cx=800, cy=445, L=290, hLink=17, ZOOM=1.46, UNIT_H=36;
const height = n=>n*UNIT_H;
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const lerp=(a,b,t)=>a+(b-a)*t;
const toDeg = r=>r*180/Math.PI;
function geometry(theta) {
  const x=L*Math.cos(theta), y=L*Math.sin(theta);
  return {
    panLeft:{x:cx-x,y:cy-y,rotation:0},
    panRight:{x:cx+x,y:cy+y,rotation:0},
    pivots:[cy-hLink,cy+hLink].map(y0=>({x:cx,y:y0,rotation:theta}))
  };
}
function project(point) {return {x:800+(point.x-cx)*ZOOM,y:473+(point.y-cy)*ZOOM-81}}
function validateLevels() {
  console.assert(EASY_LEVELS.length===12 && HARD_LEVELS.length===18);
  for (const level of [...EASY_LEVELS,...HARD_LEVELS]) {
    console.assert(isLevelSolvable(level),'Invalid level',level.id);
    console.assert(getLevelNeededWeight(level)>0 && (level.exactCount??0)<=level.tray.length);
  }
  console.assert(HARD_LEVELS[10].hamsters.join(',')==='4,3' &&
    findSubsetSolution(HARD_TRAY,getLevelNeededWeight(HARD_LEVELS[10]),2).join(',')==='4,5');
  for (let w=1;w<=4;w++) console.assert(height(w)===w*UNIT_H);
  for(let i=-25;i<=25;i++) {
    const g=geometry(i/100);
    g.pivots.forEach((pivot,index)=>{
      for(const side of [-1,1]) {
        const pan=side===-1?g.panLeft:g.panRight;
        const x=pivot.x+side*L*Math.cos(pivot.rotation), y=pivot.y+side*L*Math.sin(pivot.rotation);
        console.assert(pan.rotation===0 && Math.abs(x-pan.x)<1e-8 &&
          Math.abs(y-(pan.y+(index?1:-1)*hLink))<1e-8,'Linkage alignment');
      }
    });
  }
}
validateLevels();

const $=id=>document.getElementById(id);
const game=$('game'), motionOff=matchMedia('(prefers-reduced-motion: reduce)').matches;
const attr=(el,a,v)=>el.setAttribute(a,v);
const move=(el,v)=>attr(el,'transform',v);
const tr=(x=0,y=0,s=1)=>`translate(${x} ${y}) scale(${s})`;
const use=(id,x=0,y=0,s=1)=>`<use href="#${id}" transform="${tr(x,y,s)}"/>`;
const action=(id,label)=>`id="${id}" role="button" aria-label="${label}" tabindex="0"`;
const hit=(x,y,w,h,r=14)=>`<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
function replay(el,cls,duration=500) {
  el.classList.remove(cls);
  void el.getBoundingClientRect();
  el.classList.add(cls);
  if(!el._timers) el._timers={};
  clearTimeout(el._timers[cls]);
  el._timers[cls]=setTimeout(()=>el.classList.remove(cls),duration);
}
// Rounded, hand-lettered numerals stay identical across tablets, including offline.
const digits={
  '0':'M0-13C-12-13-12 13 0 13C12 13 12-13 0-13Z',
  '1':'M-6-7 -1-12Q1-14 1-11V13',
  '2':'M-8-7C-6-16 9-15 8-6Q8-2 3 2L-8 12Q-9 13-7 13H9',
  '3':'M-8-9C-3-16 9-13 8-6Q7 0-2-1C12-2 11 13 0 13Q-6 13-9 8',
  '4':'M-2-13-9 3Q-10 5-8 5H9M6-13V13',
  '5':'M8-12H-6L-7-1C0-5 9-3 9 5C8 14-3 15-9 10',
  '6':'M7-11C-5-18-11 0-8 8C-5 16 10 14 8 5Q7-5-7 0',
  '7':'M-9-12H8Q10-12 8-9Q-1 2-3 13',
  '8':'M0 0C-10-1-11-13 0-13C10-13 10-1 0 0C-12 2-12 13 0 13C12 13 12 2 0 0',
  '9':'M-6 11C6 19 12-2 7-9C3-16-10-13-8-5Q-7 4 8-1',
  '?':'M-8-7C-7-16 9-15 8-6Q8-3 4 0L1 3V4M1 13V13.1'
};
function lettering(value,x=0,y=0,size=1,color='#663C22',border='') {
  const chars=[...String(value)], path=chars.map((c,i)=>`<path transform="translate(${(i-(chars.length-1)/2)*28+(c==='1'?1:0)} 0)" d="${digits[c]}"/>`).join('');
  return `<g class="decoration" transform="${tr(x,y,size)}" fill="none">${border?`<g stroke="${border}" stroke-width="13">${path}</g>`:''}<g stroke="${color}" stroke-width="7.5">${path}</g></g>`;
}

function dialArc(r1,r2,a,b) {
  const p=(r,t)=>[800+r*Math.sin(t),351-r*Math.cos(t)].join(' ');
  return `M${p(r1,a)}A${r1} ${r1} 0 0 1 ${p(r1,b)}L${p(r2,b)}A${r2} ${r2} 0 0 0 ${p(r2,a)}Z`;
}
function drawDial() {
  const band=dialArc(195,124,-Math.PI/2,Math.PI/2);
  const partition=.382;
  $('dial').innerHTML=`
    <g filter="url(#shadow)" class="decoration">
      <path d="${band}" transform="translate(0 5)" fill="url(#edge)" stroke="#906640" stroke-width="17"/>
      <path d="${band}" transform="translate(0 4)" fill="url(#edge)" stroke="#C2A072" stroke-width="13"/>
      <path d="${band}" fill="url(#kraft)" stroke="#AD8255" stroke-width="17"/>
      <path d="${band}" fill="url(#kraft)" stroke="#ECD4AE" stroke-width="13.5"/>
      <path d="M602 342A198 198 0 0 1 998 342" fill="none" stroke="#FFF1CB" stroke-width="3" opacity=".76"/>
      <path d="${dialArc(189,131,-1.541,1.541)}" fill="url(#red)" stroke="#A5503E" stroke-width="3.7"/>
      <path d="${dialArc(189,131,-partition,partition)}" fill="url(#green)" stroke="#587E45" stroke-width="3.6"/>
      <path d="M615 337A185 185 0 0 1 985 337" fill="none" stroke="white" stroke-width="3" opacity=".22"/>
      <path d="M631 315H651M949 315H969M959 305V325" fill="none" stroke="#FFEDD0" stroke-width="6.6" opacity=".95"/>
    </g>
    <g class="decoration" transform="translate(800 373)">
      <circle r="30" fill="url(#wood)" stroke="#7A4926" stroke-width="4"/>
      <g id="needle">
        <path d="M-17-24-4-151Q0-162 5-151L18-24Q25 2 0 3Q-22 2-17-24Z" fill="#704120" opacity=".18" transform="translate(5 4)"/>
        <path d="M-18-8-4.2-152Q0-163 4.2-152L18-8Q24 22 0 22Q-23 22-18-8Z" fill="url(#upright)" stroke="#704022" stroke-width="3.7"/>
        <path d="M-13-12-1-144M-5-27 0-98" stroke="#F4C17E" stroke-width="3" fill="none"/>
        <path d="M8-26 3-105" stroke="#9B592E" stroke-width="1.8"/>
      </g>
      <circle r="22.4" fill="url(#wood)" stroke="#754124" stroke-width="3.5"/>
      ${use('brass',0,0,1.38)}
    </g>
    <g ${action('chime','敲響天平的星星')} transform="translate(800 191)">
      <circle class="sunshine decoration" r="68" fill="url(#glow)"/>
      <g class="star-art origin"><g id="starBump" filter="url(#tinyShadow)">${use('star',0,0,1.12)}</g></g>
      <circle class="hit focus-ring" r="40"/>
    </g>`;
}
function drawTray(tall=false) {
  if(tall) {
    // Two recessed shelves keep the small pieces clear of the tall stack.
    const shelf=(top,base)=> {
      const t=top,b=base,y=b-87;
      return '<g transform="translate(0 '+t+')">'+
        '<rect x="205" y="0" width="1190" height="'+(b-t+5)+'" rx="30" stroke="#FFEFCA" stroke-width="4.5" fill="#FFEFCA"/>'+
        '<rect x="205" y="0" width="1190" height="'+(b-t)+'" rx="30" stroke="#926137" stroke-width="4" fill="url(#well)"/>'+
        '<path d="M210 40 Q210 9 243 9H251V'+(y-t)+'L217 '+(b-t-13)+' Q208 '+(b-t-19)+' 208 '+(b-t-49)+'Z" fill="#B58A56" opacity=".6"/>'+
        '<path d="M1390 40 Q1390 9 1357 9H1349V'+(y-t)+'L1383 '+(b-t-13)+' Q1392 '+(b-t-19)+' 1392 '+(b-t-49)+'Z" fill="#B58A56" opacity=".6"/>'+
        '<path d="M252 13V'+(y-t)+'M1348 13V'+(y-t)+'" stroke="#AB7942" stroke-width="4" opacity=".6"/>'+
        '<path d="M224 '+(b-t-6)+' L247 '+(y-t+12)+' Q252 '+(y-t)+' 266 '+(y-t)+' H1334 Q1348 '+(y-t)+' 1354 '+(y-t+12)+' L1376 '+(b-t-6)+' Q1370 '+(b-t-2)+' 1360 '+(b-t-2)+'H240 Q232 '+(b-t-2)+' 224 '+(b-t-6)+'Z" fill="url(#kraft)" stroke="#B68B5A" stroke-width="3"/>'+
        '</g>';
    };
    $('tray').innerHTML='<g filter="url(#shadow)">'+
      '<rect x="180" y="662" width="1240" height="606" rx="53" fill="url(#edge)" stroke="#93653A" stroke-width="4"/>'+
      '<rect x="180" y="650" width="1240" height="606" rx="53" fill="url(#kraft)" stroke="#AD814F" stroke-width="4"/>'+
      '<rect x="187" y="657" width="1226" height="592" rx="45" fill="none" stroke="#F3DFB8" stroke-width="5"/>'+
      shelf(672,864)+shelf(890,1224)+'</g>';
    return;
  }
  const top=650, bottom=856;
  const out=`M285 ${top}H1315Q1340 ${top} 1353 674L1414 778Q1420 787 1420 799V${bottom-26}Q1420 ${bottom} 1394 ${bottom}H206Q180 ${bottom} 180 ${bottom-26}V799Q180 787 186 778L247 674Q260 ${top} 285 ${top}Z`;
  const inside=`M288 668H1312Q1328 668 1336 684L1394 800Q1400 814 1385 814H215Q200 814 206 800L264 684Q272 668 288 668Z`;
  $('tray').innerHTML=`
    <ellipse cx="800" cy="${bottom-4}" rx="680" ry="33" fill="url(#cast)"/>
    <g filter="url(#shadow)">
      <path d="${out}" fill="url(#edge)" stroke="#9B7048" stroke-width="2.8"/>
      <path d="M181 808Q182 821 209 821H1391Q1418 821 1419 808V${bottom-29}Q1419 ${bottom-6} 1393 ${bottom-6}H207Q181 ${bottom-6} 181 ${bottom-29}Z" fill="url(#kraft)"/>
      <path d="M194 783L253 678Q264 655 286 655H1314Q1336 655 1347 678L1406 783" fill="none" stroke="#F6E6C6" stroke-width="6"/>
      <path d="${inside}" fill="url(#well)" stroke="#9F764D" stroke-width="3.2"/>
      <path d="M278 672V731L232 812H215Q204 812 207 802L265 685Q269 676 278 672M1322 672V731L1368 812H1385Q1396 812 1393 802L1335 685Q1331 676 1322 672" fill="#88613D" opacity=".28"/>
      <path d="M234 812L269 742Q278 726 296 726H1304Q1322 726 1331 742L1366 812" fill="url(#kraft)" stroke="#B68B5A" stroke-width="2.6"/>
      <path d="M280 676V728M1320 676V728" stroke="#8B5F3C" stroke-width="3.4" opacity=".43"/>
      <path d="M206 820H1394" stroke="#FFF0D3" stroke-width="5" opacity=".7"/>
      <path d="M198 837Q207 846 223 846H1377Q1393 846 1402 837" fill="none" stroke="#B08557" stroke-width="2.5" opacity=".42"/>
    </g>`;
}
function roundButton(id,x,label,art,y=80,s=1) {
  return `<g ${action(id,label)} class="control" transform="${tr(x,y,s)}">
    <g class="press"><g filter="url(#shadow)">${use('medal')}</g>${art}</g>
    <circle r="59" class="hit focus-ring"/></g>`;
}
function buildUI() {
  $('toolbar').innerHTML=`
    <g id="choose">
      <g transform="translate(42 80)">
        <g filter="url(#shadow)">
          <rect y="-41" width="264" height="94" rx="47" fill="url(#edge)" stroke="#956A40" stroke-width="2.2"/>
          <rect y="-47" width="264" height="94" rx="47" fill="url(#kraft)" stroke="#AA7C4F" stroke-width="2.5"/>
          <rect x="4" y="-43" width="256" height="86" rx="43" fill="none" stroke="#FBE5BE" stroke-width="2.7"/>
          <rect x="10" y="-37.5" width="244" height="75" rx="37.5" fill="url(#well)" stroke="#916137" stroke-width="3.4"/>
          <g id="modeGlow" filter="url(#tinyShadow)">
            <rect x="12" y="-36" width="121" height="74" rx="37" fill="#D58B35"/>
            <rect x="12" y="-37.5" width="121" height="73" rx="36.5" fill="url(#active)" stroke="#F9D681" stroke-width="2.6"/>
            <path d="M20-10Q27-32 52-32H92Q110-32 119-20" stroke="#FFF9C8" stroke-width="3.8" fill="none"/>
          </g>
        </g>
        <g ${action('easy','簡單，12 關')} transform="translate(72 0)">
          ${use('wedge',0,0,1.04)}${hit(-79,-63,139,126,36)}
        </g>
        <g ${action('hard','困難，18 關')} transform="translate(192 0)">
          ${use('wedge',-1,-12,.69)}${use('wedge',-18,11,.68)}${use('tinyHam',21,13,.78)}
          ${hit(-60,-63,139,126,36)}
        </g>
      </g>
      ${[-1,1].map(dir=>`<g ${action(dir<0?'prev':'next',dir<0?'上一關':'下一關')} class="control" transform="translate(${447+dir*91} 80)">
        <g class="press"><g filter="url(#shadow)"><use href="#chevron" transform="scale(${dir} 1)"/></g></g>${hit(-41,-57,82,114)}</g>`).join('')}
      <g transform="translate(447 80)" id="medallion" class="decoration">
        <g filter="url(#shadow)">${use('medal')}</g><g id="counter"></g>
      </g>
      ${roundButton('random',633,'隨機出題',`<g id="rolling">${use('die-art')}</g>`)}
    </g>
    <g id="tools">
      ${roundButton('hint',1153,'提示',use('bulb',0,2,1.03))}
      ${roundButton('audio',1272,'關閉音效',`<path d="M-24-8H-16L-4-18Q0-22 0-16V16Q0 22-4 18L-16 8H-24Z" fill="#754524" stroke="#754524" stroke-width="3.4"/>
        <g fill="none" stroke="#754524" stroke-width="4.4"><path id="waves" d="M6-8Q12 0 6 8M13-13Q23 0 13 13M20-18Q34 0 20 18"/><path id="muted" d="M8-8 24 8M8 8 24-8" display="none"/></g>`)}
      ${roundButton('reset',1391,'長按 0.8 秒重置',use('reset-art')+'<circle r="42" id="reset-progress" pathLength="1" fill="none" stroke="#F69C22" stroke-width="6" transform="rotate(-90)"/>')}
      ${roundButton('help',1510,'遊戲玩法',lettering('?',0,-1,1.31))}
    </g>`;
  $('celebrate').innerHTML=`<g transform="translate(800 547)"><g class="appear">
    <rect x="-141" y="-59" width="282" height="126" rx="60" fill="url(#edge)" stroke="#976637" stroke-width="2.6" filter="url(#shadow)"/>
    <rect x="-141" y="-64" width="282" height="124" rx="60" fill="url(#kraft)" stroke="#A37242" stroke-width="2.5"/>
    ${roundButton('again',-75,'再出一題',use('die-art'),-3,1.04)}
    <g ${action('advance','下一關')} class="control" transform="translate(51 -3)">
      <g class="press" filter="url(#tinyShadow)">
        <rect x="-72" y="-44" width="144" height="95" rx="46" fill="#BD7A31" stroke="#925626" stroke-width="3"/>
        <rect x="-72" y="-47" width="144" height="92" rx="46" fill="url(#active)" stroke="#A96324" stroke-width="3"/>
        <rect x="-66" y="-41" width="132" height="80" rx="40" fill="none" stroke="#FFE8A0" stroke-width="3"/>
        <path d="M-9-21 13 0-9 21" fill="none" stroke="#794424" stroke-width="14"/>
      </g>${hit(-75,-60,160,120,55)}
    </g></g></g>`;
}
function updateUI() {
  move($('modeGlow'),tr(mode*119));
  for(const [i,id] of ['easy','hard'].entries()){
    attr($(id),'aria-pressed',mode===i);
    $(id).style.cssText=mode===i?'':'--cheddar:#C19C69;--slice:#E3C293;--glint:#EACE9E;--crust:#886033;opacity:.72';
  }
  $('counter').innerHTML=lettering(pad(current[mode]+1),0,-1,1.01)+(level.random?`<g transform="translate(31 30)"><circle r="17" fill="url(#active)" stroke="#986239" stroke-width="2.2"/>${use('die-art',0,0,.5)}</g>`:'');
  attr($('medallion'),'aria-label',level.random?'隨機題':`第 ${current[mode]+1} 關`);
  $('live').textContent=(mode?'困難':'簡單')+(level.random?'隨機題':`第 ${current[mode]+1} 關`);
}


// The front counting face is n units high. The folded lid shows its depth.
const cheeseColors = [
  null,
  ['#F7E384','#FFE995','#F2C655','#FFF4AB','#BF8A2B','#EBB73E'],
  ['#F2C94C','#FFDB68','#EEAF38','#FFE684','#B77B23','#E9A433'],
  ['#EFA44F','#FFBF62','#E69038','#FFD182','#AC6428','#D97D30'],
  ['#E28546','#F6A04F','#DB7635','#FFB964','#A65826','#C7652B']
];
function foodDefs() {
  const defs=game.querySelector('defs');
  for(let i=1;i<=4;i++){
    const [base,hi,lo,top,edge,hole]=cheeseColors[i];
    defs.insertAdjacentHTML('beforeend',`
      <linearGradient id="face${i}" x1=".19" y1="0" x2=".62" y2="1"><stop stop-color="${hi}"/><stop offset=".54" stop-color="${base}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
      <linearGradient id="lid${i}" x2=".1" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${hi}"/></linearGradient>
      <radialGradient id="hole${i}" cx=".7" cy=".78" r=".83"><stop stop-color="${base}"/><stop offset=".68" stop-color="${hole}"/><stop offset="1" stop-color="${edge}" stop-opacity=".84"/></radialGradient>`);
  }
}
function hole(n,x,y,r,sy=1) {
  return `<g transform="translate(${x} ${y}) scale(1 ${sy})">
    <circle r="${r+.65}" cy="1.6" fill="#FFF6BD" opacity=".54"/>
    <circle r="${r}" fill="url(#hole${n})"/><path d="M${-r*.84} ${-r*.44}Q${-r*.3} ${-r*1.16} ${r*.56} ${-r*.75}" stroke="${cheeseColors[n][4]}" stroke-width="1.2" fill="none" opacity=".62"/>
  </g>`;
}
function cheese(n) {
  const h=height(n), [,,,top,edge]=cheeseColors[n];
  const notch=n===1?'M-60-10V-12Q-50-21-60-26V-31':'M-60-10';
  const side=n===1?'V-24Q50-16 60-10':'';
  const front=`${notch}L-60 ${6-h}Q-60 ${-h}-53 ${-h}H53Q60 ${-h} 60 ${6-h}${side}V-6Q60 0 54 0H24${n===1?'':'Q16-9 8 0'}H-54Q-60 0-60-6Z`;
  let seams='',spots='';
  const table=[[],[[7,5.5]],[[9,6],[5,9]],[[6,9],[9,5],[6,8]],[[6.2,10],[8,6],[5,8],[9,5.5]]][n];
  for (let i=0;i<n;i++) {
    const y=-h+i*UNIT_H;
    if (i>0) seams+=`<path d="M-59 ${y}H-21M21 ${y}H59" stroke="${edge}" opacity=".69" fill="none" stroke-width="2.3"/>
        <path d="M-56 ${y+2}H-24M24 ${y+2}H56" stroke="${top}" opacity=".62" fill="none" stroke-width="1.5"/>
        <path d="M-60 ${y-6}q5 6 0 12M60 ${y-6}q-5 6 0 12" stroke="${edge}" opacity=".56" stroke-width="2.8" fill="none"/>`;
    spots+=hole(n,-38-(i%2)*2,y+15+(i%2)*2,table[i][0])+hole(n,39+(i%2)*2,y+19-(i%2)*3,table[i][1]);
  }
  return `<g>
    <path d="M-60 ${6-h}L-59 ${1-h}L-47 ${-9-h}Q-41 ${-8-h}-40 ${-14-h}L-38 ${-16-h}Q-36 ${-18-h}-32 ${-18-h}H36Q39 ${-18-h} 42 ${-15-h}L58 ${-1-h}L60 ${6-h}Z" fill="url(#lid${n})" stroke="${edge}" stroke-width="3.2"/>
    ${hole(n,-20,-h-9,9,.46)}${hole(n,19,-h-12,6.2,.4)}
    <path d="${front}" fill="url(#face${n})" stroke="${edge}" stroke-width="3.2"/>
    <path d="M-51 ${3-h}H50" stroke="${top}" stroke-width="3.3" opacity=".82"/>
    <path d="M56 ${6-h}V-6Q56-4 51-4H27M-54-4H5" stroke="${edge}" stroke-width="4" fill="none" opacity=".17"/>
    ${seams}${spots}${hole(n,n===1?28:-7,-h+1,8.6,.54)}
    ${lettering(n,0,-h/2+.6,n===1?.78:1.04,'#794122')}
  </g>`;
}
function pancakes(n) {
  const h=height(n);let layers='';
  for(let i=0;i<n;i++){
    layers+=`<g transform="translate(0 ${-i*UNIT_H})">
      <path d="M-65-24C-65-54 65-54 65-24V-18C64 7-64 7-65-18Z" fill="url(#bread)" stroke="#A75926" stroke-width="3.2"/>
      <path d="M-59-19C-53-7 42-2 58-18" fill="none" stroke="#FFF1B3" stroke-width="3" opacity=".79"/>
      <path d="M-63-27C-54-49 51-50 64-27C66-8-64-5-63-27Z" fill="url(#breadTop)" stroke="#AC5724" stroke-width="2.6"/>
      <path d="M-52-25Q-50-21-34-20M42-24 47-26" stroke="#FFD98A" stroke-width="2.9" opacity=".8" fill="none"/>
    </g>`;
  }
  return `<g>${layers}
    <g transform="translate(0 ${-h+UNIT_H})">
      <ellipse cy="-30" rx="64.3" ry="19" fill="url(#breadTop)" stroke="#A85E26" stroke-width="3.1"/>
      <path d="M-49-33Q-42-40-25-40M-54-29-50-27M32-23Q44-24 48-29" fill="none" stroke="#FFE294" stroke-width="3.4"/>
      <path d="M18-39C47-41 58-31 49-23Q44-20 45-13Q47-5 41-5C35-6 43-20 31-21C3-23-30-17-32-28Q-31-33-13-36Z" fill="url(#syrup)" stroke="#CD792D" stroke-width="1.3"/>
      <path d="M-23-46 0-53 24-46V-36L1-27-23-36Z" fill="#F5C756" stroke="#AE6A28" stroke-width="2.6"/>
      <path d="M-22-44V-36L0-28V-36Z" fill="#FFECA1"/>
      <path d="M-24-46 0-55 24-46 0-36Z" fill="#F7E89E" stroke="#BF7930" stroke-width="2.2"/>
      <path d="M-19-46 0-38 17-45" fill="none" stroke="#FFF7C4" stroke-width="3.1"/>
    </g>
    ${lettering(n,0,-h*.49,1.17,'#683C23','#FFF1BD')}</g>`;
}
const foodArt=n=>mode && n>2?pancakes(n):cheese(n);
const foodName=n=>`${n} 單位${mode && n>2?'鬆餅':'起司'}`;
function hamsterArt(baby) {
  const smile=baby?`<path d="M-2-117Q6-108 11-119Q16-109 24-117" fill="none" stroke="#5A321E" stroke-width="2.8"/>`:
  `<g class="mouth local">
    <path d="M-4-118Q4-114 11-119Q15-114 25-118Q21-95 11-97Q1-97-4-118Z" stroke="#622F1F" fill="#6B3523" stroke-width="2.4"/>
    <path d="M3-104Q10-111 18-103Q10-93 3-104Z" fill="#F58E81"/>
    <path d="M7-117H16V-113Q15-109 11-110Q7-110 7-113Z" fill="#FFFAE5" stroke="#643520" stroke-width="1.6"/>
    <path d="M-6-120Q-4-111 6-115L11-119Q21-109 27-120" fill="none" stroke="#602F1A" stroke-width="2.5"/>
  </g>`;
  return `<g filter="url(#tinyShadow)">
    <use href="#ham-cut" y="2" stroke="#A87846" stroke-width="21.5" fill="#C7A173"/>
    <use href="#ham-cut" stroke="#EAD1A6" stroke-width="18" fill="url(#kraft)"/>
    <use href="#ham-coat"/>
    <g class="head">
      <g><g class="ham-ear">${use('earShape',-48,-177)}</g><g class="ham-ear"><use href="#earShape" transform="translate(53 -179) scale(-1 1)"/></g></g>
      <use href="#ham-head"/>
      ${[-1,1].map((side,i)=>`
        <g class="cheek local">
          <ellipse cx="${9+side*45}" cy="-109" rx="24" ry="18" fill="url(#fluff)"/>
          <ellipse cx="${9+side*49}" cy="-119" rx="18" ry="11.7" fill="url(#blush)"/>
          <path d="M${9+side*49-3}-122l-1 3m7-3-1 3" stroke="#F88B80" stroke-width="1.6" opacity=".5" fill="none"/>
        </g>
        <g transform="translate(${9+side*31} ${-142-i})">
          <g class="ham-eye"><use href="#glass-eye"/></g>
          <path class="happy-eye" d="M-8 2Q-1-9 8 2" fill="none" stroke="#673920" stroke-width="4.1"/>
        </g>`).join('')}
      ${smile}
      <g class="nose local">
        <path d="M11-124V-119" fill="none" stroke="#61351D" stroke-width="2.4"/>
        <path d="M4-132Q11-135 18-132C22-130 14-124 11-124Q6-124 3-129Q2-131 4-132Z" fill="url(#rose)" stroke="#8E503B" stroke-width="1.7"/>
        <path d="M7-131H11" stroke="#FFDAC3" stroke-width="1.9"/>
      </g>
    </g>
    <g class="paw local"><use href="#ham-paws"/></g>
  </g>`;
}
const fixedStyle='--coat:url(#biscuit);--shade:#C3996C;--shine:#FFF4D9';
function badge(weight,mystery=false) {
  return `<circle cy="3" r="38" fill="#C39867" stroke="#7F4F2D" stroke-width="2.8"/>
    <circle r="38" fill="url(#${mystery?'lilac':'ivory'})" stroke="${mystery?'#88618F':'#73401F'}" stroke-width="3.5"/>
    <path d="M-31-9Q-22-36 7-32" fill="none" stroke="#FFFBDE" stroke-width="3.2" opacity=".84"/>
    ${lettering(mystery?'?':weight,0,-1,weight===10&&!mystery?1:1.13,mystery?'#775184':'#62351F')}`;
}
function drawLeft() {
  const dual=level.hamsters.length>1, extras=level.leftExtras?.length||0;
  const positions=dual?(extras?[[-106,.69],[16,.52]]:[[-65,1.02],[88,.744]]):
    extras?[[-59,1]]:[[0,1.135]];
  $('friends').innerHTML=level.hamsters.map((v,i)=>`
    <g ${action('friend'+i,level.mystery?'神祕小倉鼠':'重量 '+v+' 的小倉鼠')} class="friend ${i?'baby':''}" style="${i?fixedStyle:''}" transform="${tr(positions[i][0],-3,positions[i][1])}">
      ${hamsterArt(i)}${hit(-103,-219,206,223,68)}
    </g>`).join('');
  $('badges').innerHTML=level.hamsters.map((v,i)=>`
    <g transform="${tr(positions[i][0],dual||extras ? 16 : 5,dual&&extras ? .81 : dual||extras ? 1 : .92)}" filter="url(#tinyShadow)">
      <g id="badge${i}" class="origin">${badge(v,level.mystery)}</g>
      <circle class="hit" data-friend="${i}" r="41" style="cursor:pointer"/>
    </g>`).join('');
  $('leftFood').innerHTML=(level.leftExtras||[]).map(n=>`<g transform="${tr(dual?120:101,0,dual?.72:.97)}" filter="url(#tinyShadow)">${foodArt(n)}</g>`).join('');
  positions.forEach((p,i)=>{
    const el=$('friend'+i);
    el.homeScale=p[1];el.homeX=p[0];
    tap(el,()=>pet(i));
  });
}
function drawRules() {
  const items=[
    [use('ham-photo',-35,22,.193)+use('ham-photo',10,22,.191)+`<g style="${fixedStyle}">${use('ham-photo',39,22,.13)}</g>`,'左上切換難度，簡單有 12 關（1–4 起司），困難有 18 關（6 塊起司與鬆餅）。'],
    [`<rect x="-46" y="-19" width="40" height="40" rx="8" fill="#FFF4CC" stroke="#AE763B" stroke-width="3.3" stroke-dasharray="4 6"/>${use('lock-art',26,0)}`,'點一下或拖曳食物到右盤，再點一下就能拿回來。虛線框要剛好放滿，鎖住的食物不能移走喔！'],
    [use('ham-photo',-7,24,.24)+`<g transform="translate(15 12) scale(.4)">${badge(0,true)}</g>`,'遇到問號小倉鼠，可以放食物試試重量，平衡後會揭曉數字！'],
    [`<path d="M-38 20A38 38 0 0 1 38 20" stroke="#E06B58" stroke-width="16" fill="none"/><path d="M-16-14Q0-22 16-14" stroke="#7FB076" stroke-width="16" fill="none"/><path d="M-5 20 0-6 5 20Z" fill="#A8753C"/>${use('brass',0,20,.64)}${use('star',0,-16,.63)}`,'讓指針停在中間綠色星星區，小倉鼠就會開心地鼓起臉頰吃掉！'],
    [use('die-art',-29,0,.86)+`<circle cx="28" cy="0" r="23" fill="url(#ivory)" stroke="#C58E57" stroke-width="3"/>${use('reset-art',28,0,.71)}`,'點骰子可無限隨機出題。長按重置鈕 0.8 秒清空秤盤。']
  ];
  $('rules').innerHTML=items.map(([art,label])=>`<div class="rule"><svg viewBox="-58 -32 116 64" aria-hidden="true">${art}</svg><p>${label}</p></div>`).join('');
}


// A small synthesized wooden percussion and bell instrument. No audio assets.
let audioCtx=null, soundOn=true, output=null, noise=null;
function unlockAudio(){
  if(!soundOn) return;
  try{
    if(!audioCtx) {
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context) return;
      audioCtx=new Context();
      output=audioCtx.createGain();output.gain.value=.54;output.connect(audioCtx.destination);
      noise=audioCtx.createBuffer(1,Math.round(audioCtx.sampleRate*.42),audioCtx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    if(audioCtx.state!=='running') audioCtx.resume().catch(()=>{});
  }catch(_){}
}
function tone(hz,duration,gain=.2,delay=0,endHz=hz,type='sine'){
  if(!soundOn||!audioCtx||!output)return;
  const t=audioCtx.currentTime+delay;
  const voice=audioCtx.createOscillator(), env=audioCtx.createGain();
  voice.type=type;voice.frequency.setValueAtTime(hz,t);
  voice.frequency.exponentialRampToValueAtTime(endHz,t+duration*.82);
  env.gain.setValueAtTime(.0001,t);
  env.gain.exponentialRampToValueAtTime(gain,t+Math.min(.009,duration*.14));
  env.gain.exponentialRampToValueAtTime(.0001,t+duration);
  voice.connect(env);env.connect(output);voice.start(t);voice.stop(t+duration+.012);
}
function brush(high,low,len,delay=0,volume=.11){
  if(!soundOn||!audioCtx||!noise)return;
  const t=audioCtx.currentTime+delay;
  const src=audioCtx.createBufferSource(), band=audioCtx.createBiquadFilter(), env=audioCtx.createGain();
  src.buffer=noise;band.type='bandpass';band.Q.value=1.2;
  band.frequency.setValueAtTime(high,t);band.frequency.exponentialRampToValueAtTime(low,t+len);
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+.016);
  env.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(band);band.connect(env);env.connect(output);src.start(t);src.stop(t+len);
}
function ding(note,delay=0){
  tone(note,.51,.21,delay);tone(note*3,.15,.043,delay);tone(note*2,.33,.06,delay);
}
function squeak(d=0) {
  tone(1030,.12,.11,d,1760);tone(1560,.12,.086,d+.08,1140);
}
function sfx(name,w=1){
  if(!soundOn)return;
  switch(name){
    case 'tick':tone(720,.09,.12,0,390);tone(1080,.064,.054,0,690);break;
    case 'drop':{
      const f=340-w*43;
      tone(f,.21,.31,0,f*.63);tone(f*2.6,.09,.12,0,f*1.53);
      brush(1900,300,.12);tone(192,.21,.052,.04,284,'triangle');break;
    }
    case 'knock':tone(238,.13,.19,0,137);tone(211,.12,.14,.11,108);break;
    case 'off':tone(344,.15,.19,0,792);break;
    case 'lock':tone(1290,.28,.15);tone(1956,.245,.08);tone(2700,.11,.053);break;
    case 'bell':ding(880);tone(1320,.84,.105,.02);break;
    case 'sweep':brush(3200,200,.4,0,.26);[587,494,392,294].forEach((v,i)=>tone(v,.18,.09,i*.055,v*.85));break;
    case 'win':[523,659,784,1047,1319].forEach((n,i)=>ding(n,i*.112));squeak(.65);break;
    case 'nom':tone(430,.092,.18,0,196);brush(2500,1200,.095,0,.17);tone(568,.076,.115,.09,258);break;
  }
}
function toggleAudio() {
  soundOn=!soundOn;
  if(soundOn) unlockAudio();
  if(output) output.gain.setTargetAtTime(soundOn?.54:0,audioCtx.currentTime,.01);
  attr($('muted'),'display',soundOn?'none':'inline');
  attr($('waves'),'display',soundOn?'inline':'none');
  attr($('audio'),'aria-label',soundOn?'關閉音效':'開啟音效');
  attr($('audio'),'aria-pressed',soundOn);
  if(soundOn)ding(660);
}

// Game state and reflow. All targets are in local playfield coordinates.
let mode=0, current=[0,0], level=EASY_LEVELS[0];
let pieces=[],placed=[], grabbed=null, theta=0,omega=0,steady=0,won=false;
let last=performance.now(),winningAt=0,clock=0,particles=[],confetti=[];
let stageLeft,stageRight,portrait=false,tallTray=false;
let pendingReset=null,hintTimer=0;

const placedSum=()=>sum(placed.map(item=>item.n));
const limit=()=>level.exactCount??null;
const capacityFull=()=>limit()!==null && placed.length>=limit();
const activeSolve=()=>!won && !grabbed && placed.every(p=>p.landed);
const announce=msg=>{$('live').textContent=msg};
const getHome=(item)=>{
  const i=item.index,N=pieces.length;
  if(tallTray){
    const cols=N/2,row=Math.floor(i/cols);
    return {x:800+(i%cols-(cols-1)/2)*(cols===2?443:352),y:row?1198:841,s:1.68};
  }
  const step=mode?174:216;
  return {x:800+(i-(N-1)/2)*step,y:792,s:mode?1:1.025};
};
function responsive() {
  const ratio=innerWidth/innerHeight;
  portrait=ratio<1.04;
  const h=portrait?clamp(1600/ratio,1500,3120):900;
  tallTray=portrait&&h>=1880;
  attr(game,'viewBox',`0 0 1600 ${h}`);
  if(portrait) {
    const scale=1.205, stack=tallTray?1268:856;
    const used=(stack-144)*scale;
    const top=(h-used)*.5-12;
    const ctrl=Math.min(2.13,(h-used)/330);
    move($('scene'),`translate(800 ${top}) scale(${scale}) translate(-800 -144)`);
    move($('choose'),`translate(800 ${top*.49}) scale(${ctrl}) translate(-362 -80)`);
    move($('tools'),`translate(800 ${h-top*.48-10}) scale(${ctrl}) translate(-1332 -80)`);
  } else {
    const padding=clamp(1600/ratio-900,0,380);
    const zoom=1+Math.min(.103,padding/2050);
    move($('scene'),'translate(800 '+(450+padding*.08)+') scale('+zoom+') translate(-800 -450)');
    move($('choose'),tr(0,-padding*.28));move($('tools'),tr(0,-padding*.28));
  }
  drawTray(tallTray);
  drawHomes();
  if(grabbed) cancelGrab();
  for(const p of pieces) if(!p.onPan&&!p.flight) p.pos=getHome(p);
  wake();
}
function drawHomes() {
  $('homes').innerHTML=pieces.map(item=>{
    const {x,y,s}=getHome(item),h=height(item.n);
    const outline=mode&&item.n>2?`M-64-20V${13-h}C-64 ${-22-h} 64 ${-22-h} 64 ${13-h}V-20C64 5-64 5-64-20Z`:
      `M-60-5V${-h}L-41 ${-h-17}H39L60 ${-h}V-5Q60 0 55 0H-55Q-60 0-60-5Z`;
    return `<g transform="${tr(x,y,s)}">
      <ellipse cy="-1" rx="88" ry="11" fill="url(#cast)"/>
      <g id="home${item.index}" opacity="0">
        <path d="${outline}" fill="#946336" fill-opacity=".135" stroke="#FFEDC2" stroke-width="4" transform="translate(0 3)"/>
        <path d="${outline}" stroke="#A97742" stroke-width="2.6" stroke-dasharray="7 8" fill="none"/>
        ${lettering(item.n,0,-h/2,item.n===1?.72:.94,'#BA8E5B')}
      </g></g>`;
  }).join('');
}
function buildPieces() {
  pieces=level.tray.map((n,index)=>({index,n,onPan:false,landed:false,flight:null}));
  $('foods').innerHTML=pieces.map(({n,index:i})=>{
    const h=height(n),width=mode&&n>2?131:120;
    return `<g ${action('item'+i,foodName(n)+'，放上右盤')} class="food" data-piece="${i}">
      <g class="hoverable origin">
        <g class="halo">
          <rect x="${-width/2-11}" y="${-h-29}" width="${width+22}" height="${h+40}" rx="19" fill="#FFF6A3" fill-opacity=".64" stroke="#FFEA87" stroke-width="10"/>
          <rect x="${-width/2-11}" y="${-h-29}" width="${width+22}" height="${h+40}" rx="19" fill="none" stroke="#DF8D13" stroke-width="4.4" stroke-dasharray="9 9"/>
        </g>
        <g class="blockArt" filter="url(#tinyShadow)">${foodArt(n)}</g>
      </g>
      ${hit(-width/2-21,-h-40,width+42,h+62,17)}
    </g>`;
  }).join('');
  drawHomes();
  for(const p of pieces){
    p.el=$('item'+p.index);p.art=p.el.querySelector('.blockArt');p.pos=getHome(p);
    move(p.el,tr(p.pos.x,p.pos.y,p.pos.s));
    bindFood(p);
  }
}
function panGeometry() {
  const frozen=level.lockedRight?.length||0;
  const count=frozen+(limit()??placed.length);
  const gap=Math.min(154,350/Math.max(1,count)),s=Math.min(1,gap/145);
  const x=i=>(i-(count-1)/2)*gap;
  return {frozen,count,gap,s,x};
}
function updateSlots() {
  const {frozen,s,x,gap}=panGeometry();
  const slots=limit()||0;
  $('slots').innerHTML=Array.from({length:slots},(_,i)=>{
    const w=gap-10,h=Math.min(135,150*s);
    return `<rect x="${x(i+frozen)-w/2}" y="${-h-4}" width="${w}" height="${h}" rx="15"
      stroke="${i<placed.length?'#96A259':'#BD8F58'}" stroke-width="3.7" stroke-dasharray="9 9"
      fill="${i<placed.length?'#BDDD90':'#FEDFA5'}" fill-opacity=".22"/>`;
  }).join('');
  const lock=$('lock0');
  if(lock)move(lock,tr(x(0),-1,s));
}
function drawLock() {
  $('locked').innerHTML=(level.lockedRight||[]).map((n,i)=>`<g ${action('lock'+i,'已鎖定的'+foodName(n))}>
    <g class="lock-shape origin" filter="url(#tinyShadow)">${foodArt(n)}${use('lock-art',50,-10,.9)}</g>
    ${hit(-76,-height(n)-34,151,height(n)+47)}</g>`).join('');
  if($('lock0'))tap($('lock0'),()=>{replay($('lock0').firstElementChild,'shake');sfx('lock')});
}
function destFor(p) {
  if(!p.onPan)return getHome(p);
  const {s,x,frozen}=panGeometry();
  return {x:stageRight.x+x(frozen+placed.indexOf(p)),y:stageRight.y-1,s:Math.min(s,(stageRight.y-139)/(height(p.n)+21))};
}
function fly(p,duration=325,arc=42,landing=false) {
  p.flight={from:{...p.pos},start:clock,duration:motionOff?48:duration,arc:motionOff?0:arc,landing};
  wake();
}
function arrange(except=null) {
  updateSlots();
  for(const p of placed) {
    if(p===except || p.flight?.landing) continue;
    fly(p,225,3);
  }
  for(const p of pieces){
    const g=$('home'+p.index);
    if(g)attr(g,'opacity',p.onPan||grabbed?.p===p&&grabbed.dragging?'.72':0);
    attr(p.el,'aria-label',foodName(p.n)+(p.onPan?'，放回食物盒':'，放上右盤'));
  }
}
function clearHint(){
  clearTimeout(hintTimer);
  for(const p of pieces)p.el.classList.remove('suggest','remove');
}
function hint(){
  if(won){replay($('advance').querySelector('.press'),'shake');ding(880);return}
  if(grabbed)return;
  clearHint();
  const remaining=getLevelNeededWeight(level)-placedSum();
  const slotsLeft=limit()===null?null:limit()-placed.length;
  const available=pieces.filter(p=>!p.onPan);
  const sol=remaining>=0&&(slotsLeft===null||slotsLeft>=0)?
    findSubsetSolution(available.map(p=>p.n),remaining,slotsLeft):null;
  if(sol!==null&&sol.length===0){
    replay($('starBump'),'shine',800);ding(880);return;
  }
  const p=sol?available[sol[0]]:[...placed].sort((a,b)=>b.n-a.n)[0];
  if(!p)return;
  p.el.classList.add('suggest');
  if(!sol)p.el.classList.add('remove');
  announce((sol?'試著放上':'先拿回')+foodName(p.n));
  ding(sol?698:440);hintTimer=setTimeout(clearHint,6000);
}
function put(p,drag=false) {
  if(won||p.onPan)return;
  clearHint();steady=0;
  if(capacityFull()) {
    replay($('slots'),'shake');sfx('knock');
    fly(p,295,drag?30:9);
    announce('格子放滿了，先拿回一塊吧');return;
  }
  p.onPan=true;p.landed=false;placed.push(p);
  arrange(p);fly(p,drag?185:370,drag?10:55,true);
}
function take(p,drag=false){
  if(won||!p.onPan)return;
  clearHint();steady=0;
  placed=placed.filter(v=>v!==p);
  p.onPan=false;p.landed=false;
  arrange();fly(p,drag?220:350,drag?14:59);
  announce('右盤重量 '+(sum(level.lockedRight)+placedSum()));
  omega-=.125;sfx('off');
}
function shakeScale(){
  omega+=theta>.19?-.37:.37;replay($('starBump'),'shine',770);
  sfx('bell');burst(800,191,7);wake();
}
function pet(index){
  const el=$('friend'+index);
  if(!el)return;
  replay(el,'puff',920);squeak();
  burst(stageLeft.x+el.homeX+47,stageLeft.y-166*el.homeScale,4);wake();
}
function resetBoard(){
  if(won){loadLevel(level);sfx('sweep');announce('秤盤已重置');return}
  cancelGrab();clearHint();steady=0;
  announce('秤盤已重置');
  const old=placed.slice();
  placed=[];
  old.forEach((p,i)=>{
    p.onPan=false;p.landed=false;fly(p,330+i*32,26+i*2);
  });
  arrange();omega=-.13;sfx('sweep');wake();
}
function loadLevel(lvl) {
  cancelGrab();clearHint();placed=[];level=lvl;
  game.classList.remove('won');attr($('celebrate'),'aria-hidden','true');
  won=false;steady=0;omega=0;
  theta=clamp(-getLevelNeededWeight(level)*.085,-.25,.25);
  $('party').replaceChildren();$('bursts').replaceChildren();particles=[];confetti=[];
  drawLeft();drawLock();buildPieces();updateSlots();updateUI();
  drawScale();wake();
}
function choose(i){
  if(mode===i && !level.random && !won)return;
  mode=i;loadLevel(CATALOG[mode][current[mode]]);
}
function step(dir){
  const count=CATALOG[mode].length;
  current[mode]=(current[mode]+dir+count)%count;
  loadLevel(CATALOG[mode][current[mode]]);
  ding(dir===1?660:494);
}
function roll() {
  loadLevel(randomPuzzle(mode,level));replay($('rolling'),'die-roll');
  [0,.065,.14].forEach((d,i)=>tone(340+i*100,.09,.13,d,260+i*84));
}


// Input. Use the root CTM, then undo the optional portrait framing.
function point(event){
  const local=new DOMPoint(event.clientX,event.clientY).matrixTransform(game.getScreenCTM().inverse());
  return local.matrixTransform($('scene').transform.baseVal.consolidate().matrix.inverse());
}
const pressedKey=e=>e.key==='Enter'||e.key===' ';
function tap(el,cb) {
  let down=null;
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0||grabbed||down!==null||pendingReset)return;
    el.setPointerCapture(e.pointerId);down=e.pointerId;el.classList.add('pressed');
  });
  function end(e){
    if(down!==e.pointerId)return;
    down=null;el.classList.remove('pressed');
    const r=el.getBoundingClientRect();
    if(e.type==='pointerup'&&e.clientX>r.left-7&&e.clientX<r.right+7&&e.clientY>r.top-7&&e.clientY<r.bottom+7)cb();
  }
  el.addEventListener('pointerup',end);
  el.addEventListener('lostpointercapture',end);
  el.addEventListener('pointercancel',end);
  el.addEventListener('keydown',e=>{
    if(pressedKey(e)&&!e.repeat){e.preventDefault();if(!grabbed&&!pendingReset)cb()}
  });
  el.addEventListener('click',e=>{if(e.detail===0&&!grabbed&&!pendingReset)cb()});
}
function bindFood(p){
  p.el.addEventListener('pointerdown',e=>{
    if(e.button!==0||won||grabbed||p.flight||pendingReset||!$('veil').hidden)return;
    const start=point(e);
    game.setPointerCapture(e.pointerId);
    grabbed={p,id:e.pointerId,start,from:{...p.pos},dragging:false,offsetY:e.pointerType==='touch'?15:4};
    steady=0;
    clearHint();sfx('tick');
    e.preventDefault();wake();
  });
  const toggle=()=>{
    if(!won&&!grabbed&&!p.flight&&!pendingReset){sfx('tick');p.onPan?take(p):put(p)}
  };
  p.el.addEventListener('keydown',e=>{if(pressedKey(e)&&!e.repeat){e.preventDefault();toggle()}});
  p.el.addEventListener('click',e=>{if(e.detail===0)toggle()});
}
function isOverPan(pt,p){
  return (Math.abs(pt.x-stageRight.x)<=218 && pt.y>=stageRight.y-193 && pt.y<=stageRight.y+78) ||
    (Math.abs(p.pos.x-stageRight.x)<=213 && p.pos.y>=stageRight.y-120 && p.pos.y<=stageRight.y+58);
}
function moveGrab(e) {
  if(!grabbed||e.pointerId!==grabbed.id)return;
  const {p,start,from,offsetY}=grabbed,pt=point(e);
  const dx=pt.x-start.x,dy=pt.y-start.y;
  if(!grabbed.dragging){
    if(Math.hypot(dx,dy)<=8)return;
    grabbed.dragging=true;
    $('carry').append(p.el);p.el.classList.add('taken');
    attr(p.art,'filter','url(#lift)');
    attr($('home'+p.index),'opacity','.72');
    if(!p.onPan) $('magnet').classList.add('ready');
  }
  const s=1.06*(p.onPan?Math.max(.88,from.s):from.s);
  p.pos={x:pt.x+(from.x-start.x)*s/from.s,y:pt.y+(from.y-start.y)*s/from.s-offsetY,s};
  const a=$('scene').transform.baseVal.consolidate().matrix;
  move(p.el,`matrix(${a.a} ${a.b} ${a.c} ${a.d} ${a.e} ${a.f}) ${tr(p.pos.x,p.pos.y,s)}`);
  $('magnet').classList.toggle('near',isOverPan(pt,p)&&!p.onPan);
}
function releaseGrab(e){
  if(!grabbed||e.pointerId!==grabbed.id)return;
  moveGrab(e);
  const {p,dragging}=grabbed;
  const inside=isOverPan(point(e),p);
  clearCarry();
  if(!dragging){
    if(p.onPan)take(p);else put(p);
  }else if(!p.onPan&&inside) put(p,true);
  else if(p.onPan&&!inside) take(p,true);
  else fly(p,295,24);
  wake();
}
function clearCarry(){
  if(!grabbed)return;
  const {p,dragging,id}=grabbed;
  grabbed=null;
  if(game.hasPointerCapture(id))game.releasePointerCapture(id);
  if(dragging){
    $('foods').append(p.el);p.el.classList.remove('taken');p.last='';
    attr(p.art,'filter','url(#tinyShadow)');
    move(p.el,tr(p.pos.x,p.pos.y,p.pos.s));
  }
  $('magnet').classList.remove('ready','near');
  attr($('home'+p.index),'opacity',p.onPan?'.72':0);
}
function cancelGrab(e){
  if(!grabbed||e&&e.pointerId!==grabbed.id)return;
  const p=grabbed.p;
  clearCarry();fly(p,255,15);
}
function startReset(e) {
  if(pendingReset||grabbed||e.type==='pointerdown'&&e.button!==0)return;
  if(e.pointerId!==undefined)$('reset').setPointerCapture(e.pointerId);
  $('reset').classList.add('holding','pressed');
  const token={id:e.pointerId,start:performance.now(),completed:false};
  pendingReset=token;
  token.commit=()=>{
    if(pendingReset!==token||token.completed)return;
    token.completed=true;
    $('reset').classList.remove('pressed');resetBoard();
  };
  token.timer=setTimeout(token.commit,800);
}
function endReset(e) {
  if(!pendingReset || e&&e.pointerId!==pendingReset.id)return;
  const r=pendingReset;clearTimeout(r.timer);
  if(e&&(e.type==='pointerup'||e.type==='keyup')&&!r.completed){
    if(performance.now()-r.start>=800)r.commit();
    else{replay($('reset').querySelector('.press'),'shake');sfx('tick')}
  }
  pendingReset=null;
  $('reset').classList.remove('holding','pressed');wake();
}
function openGuide(){
  cancelGrab();endReset();$('veil').hidden=false;
  attr(game,'aria-hidden','true');$('rules').scrollTop=0;$('close').focus();
}
function closeGuide(){
  $('veil').hidden=true;game.removeAttribute('aria-hidden');$('help').focus({preventScroll:true});wake();
}
function bindControls(){
  document.addEventListener('pointerdown',unlockAudio,true);
  game.addEventListener('pointermove',moveGrab);
  game.addEventListener('pointerup',releaseGrab);
  game.addEventListener('pointercancel',cancelGrab);
  game.addEventListener('lostpointercapture',cancelGrab);
  window.addEventListener('blur',()=>{cancelGrab();endReset()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelGrab();endReset()}else wake();
  });
  const buttons={
    easy:()=>choose(0),hard:()=>choose(1),prev:()=>step(-1),next:()=>step(1),
    random:roll,hint,audio:toggleAudio,help:openGuide,chime:shakeScale,
    again:roll,advance:()=>step(1)
  };
  for(const [id,cb] of Object.entries(buttons))tap($(id),cb);
  $('badges').addEventListener('pointerup',e=>{
    if(e.target.dataset.friend!==undefined&&!grabbed)pet(Number(e.target.dataset.friend));
  });
  $('reset').addEventListener('pointerdown',startReset);
  ['pointercancel','pointerup','lostpointercapture'].forEach(k=>$('reset').addEventListener(k,endReset));
  $('reset').addEventListener('keydown',e=>{if(pressedKey(e)){e.preventDefault();if(!e.repeat)startReset(e)}});
  $('reset').addEventListener('keyup',e=>{if(pressedKey(e))endReset(e)});
  $('reset').addEventListener('blur',()=>{if(pendingReset?.id===undefined)endReset()});
  $('veil').addEventListener('click',e=>{if(e.target===$('veil'))closeGuide()});
  $('close').addEventListener('click',closeGuide);
  document.addEventListener('keydown',e=>{
    unlockAudio();
    if(!$('veil').hidden){
      if(e.key==='Escape')closeGuide();
      if(e.key==='Tab'){e.preventDefault();$('close').focus()}
      return;
    }
    if(e.key==='Escape'){cancelGrab();endReset();clearHint();return}
    if(grabbed||e.repeat||pendingReset)return;
    if(e.key==='ArrowRight')step(1);
    if(e.key==='ArrowLeft')step(-1);
    if(e.key==='?')openGuide();
  });
  window.addEventListener('resize',responsive);
}

function drawScale() {
  const g=geometry(theta);
  move($('panLeft'),`translate(${g.panLeft.x} ${g.panLeft.y})`);
  move($('panRight'),`translate(${g.panRight.x} ${g.panRight.y})`);
  for(const [i,piv] of g.pivots.entries()){
    move($(i?'barB':'barA'),`translate(${piv.x} ${piv.y}) rotate(${toDeg(piv.rotation)})`);
  }
  move($('needle'),`rotate(${toDeg(theta*2.2)})`);
  stageLeft=project(g.panLeft);stageRight=project(g.panRight);
  if($('lock0')){
    const {s,x}=panGeometry();
    move($('lock0'),tr(x(0),-1,Math.min(s,(stageRight.y-139)/(height(level.lockedRight[0])+21))));
  }
  const room=stageLeft.y-139;
  for(const el of $('friends').children){
    const s=Math.min(room/218,el.homeScale);
    if(el.lastScale!==s){move(el,tr(el.homeX,-3,s));el.lastScale=s}
  }
}
function dynamics(dt) {
  const rightWeight=sum(level.lockedRight)+sum(placed.filter(p=>p.landed).map(p=>p.n));
  const leftWeight=sum(level.hamsters)+sum(level.leftExtras);
  const diff=rightWeight-leftWeight;
  const target=clamp(diff*.085,-.25,.25);
  const accel=36*(target-theta)-5.8*omega;
  omega+=accel*dt;theta+=omega*dt;
  if(Math.abs(theta)>.26){theta=clamp(theta,-.26,.26);omega*=-.115}
  if(Math.abs(theta-target)<.00012 && Math.abs(omega)<.0007){theta=target;omega=0}
  if(activeSolve()&&!pendingReset&&diff===0 && Math.abs(theta)<.03 && (limit()===null||placed.length===limit())) {
    steady+=dt;
    if(steady>=.65)victory();
  } else steady=0;
  return Math.abs(theta-target)>.000001||Math.abs(omega)>.00001||steady>0;
}
function renderPiece(p){
  if(grabbed?.p===p && grabbed.dragging)return;
  const dest=destFor(p);
  let pos=dest;
  if(p.flight) {
    const f=p.flight, a=f.from, t=clamp((clock-f.start)/f.duration,0,1);
    const smooth=t*t*(3-2*t);
    const bump=4*t*(1-t);
    pos={x:lerp(a.x,dest.x,smooth),y:lerp(a.y,dest.y,smooth)-bump*f.arc,s:lerp(a.s,dest.s,smooth)*(1+.045*bump)};
    if(t===1) {
      p.flight=null;
      if(f.landing&&p.onPan){
        p.landed=true;
        omega+=.35+p.n*.08;
        sfx('drop',p.n);announce('右盤重量 '+(sum(level.lockedRight)+placedSum()));
      }
    }
  }
  p.pos=pos;
  if(won&&p.onPan){
    const i=placed.indexOf(p),to=$('friend'+(i%level.hamsters.length));
    const t=motionOff?1:clamp((clock-winningAt-200-i*138)/585,0,1);
    const tx=stageLeft.x+to.homeX+11,ty=stageLeft.y-110*to.homeScale;
    if(t>0){
      const k=t*t*(3-2*t);
      pos={x:lerp(dest.x,tx,k),y:lerp(dest.y,ty,k)-Math.sin(t*Math.PI)*103,s:dest.s*Math.pow(1-t,.86)};
      if(t>=.98&&!p.eaten){
        p.eaten=true;sfx('nom');burst(tx,ty,8,true);
        attr(p.el,'visibility','hidden');
      }
    }
  }
  const transform=tr(pos.x,pos.y,pos.s);
  if(p.last!==transform){move(p.el,transform);p.last=transform}
}
function burst(x,y,n,crumbs=false){
  const palette=crumbs?['#F4C252','#D37B35','#FFE689']:['#FFC136','#FFF5A4','#F4A22E'];
  for(let i=0;i<n;i++) {
    const el=document.createElementNS(game.namespaceURI,'g');
    const color=palette[i%palette.length];
    el.innerHTML=crumbs&&i%2?`<circle r="4" fill="${color}"/>`:`<use href="#spark" color="${color}"/>`;
    $('bursts').append(el);
    const a=Math.PI*2*i/n;
    particles.push({el,x,y,vx:Math.cos(a)*rand(38,92),vy:Math.sin(a)*rand(42,86)-25,start:clock,life:rand(420,790)});
  }
}
function victory(){
  steady=0;won=true;winningAt=clock;clearHint();
  game.classList.add('won');attr($('celebrate'),'aria-hidden','false');announce('平衡了！小倉鼠開飯囉！');
  for(const p of pieces){
    p.el.style.pointerEvents='none';p.el.setAttribute('tabindex','-1');
    p.el.querySelector('.hit').style.pointerEvents='none';
  }
  level.hamsters.forEach((v,i)=>{
    const el=$('friend'+i),b=$('badge'+i);
    replay(el,'feast',2420);
    if(level.mystery) {
      replay(b,'badge-flip',635);
      setTimeout(()=>{
        if(!b.isConnected||!won)return;
        b.innerHTML=badge(v);attr(el,'aria-label','重量 '+v+' 的小倉鼠');
        burst(stageLeft.x+el.homeX,stageLeft.y+16,12);wake();
      },295);
    }
  });
  burst(800,191,13);
  if(!motionOff){
    const colors=['#EFA538','#E9856E','#7FB076','#F5CC50','#B799BD','#9AC5B6'];
    for(let i=0;i<58;i++) {
      const el=document.createElementNS(game.namespaceURI,'g'),color=colors[i%6];
      el.innerHTML=i%6===0?`<use href="#spark" color="${color}"/>`:`<rect x="-5" y="-9" width="10" height="18" rx="2.5" fill="${color}"/>`;
      $('party').append(el);
      confetti.push({el,x:rand(140,1460),y:rand(-240,90),speed:rand(250,399),a:rand(0,60),spin:rand(-240,240)});
    }
  }
  sfx('win');
}
function animateExtras(){
  particles=particles.filter(o=>{
    const t=(clock-o.start)/o.life;
    if(t>=1){o.el.remove();return false}
    move(o.el,tr(o.x+o.vx*t,o.y+o.vy*t+25*t*t,Math.sin(t*Math.PI)));
    return true;
  });
  const seconds=(clock-winningAt)/1000;
  confetti=confetti.filter(o=>{
    const y=o.y+seconds*o.speed;
    if(y>965||seconds>3.65){o.el.remove();return false}
    move(o.el,`translate(${o.x+39*Math.sin(o.a+seconds*3.4)} ${y}) rotate(${o.a+o.spin*seconds}) scale(${Math.cos(seconds*6+o.a)} 1)`);
    if(seconds>2.44)attr(o.el,'opacity',Math.max(0,(3.64-seconds)/1.2));
    return true;
  });
}
// Stop requesting frames once the linkage and all traveling pieces are at rest.
let raf=0;
function wake(){
  if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}
}
function frame(time) {
  const elapsed=clamp((time-last)/1000,0,.22);
  last=time;clock+=elapsed*1000;
  if(!$('veil').hidden||document.hidden){raf=0;return}
  // Keep the spring stable even when a tablet skips a display frame.
  const steps=Math.max(1,Math.ceil(elapsed*60));
  const dt=Math.min(.05,elapsed/steps);
  let moving=false;
  for(let i=0;i<steps;i++)moving=dynamics(dt);
  drawScale();
  for(const p of pieces)renderPiece(p);
  animateExtras();
  const keep=moving||particles.length||confetti.length||grabbed||pieces.some(p=>p.flight)||
    Math.abs(omega)>.00001||won&&clock-winningAt<2240;
  raf=keep?requestAnimationFrame(frame):0;
}
foodDefs();drawDial();buildUI();drawRules();bindControls();loadLevel(level);responsive();
