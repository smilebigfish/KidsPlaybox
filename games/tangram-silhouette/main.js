'use strict';
const CONFIG={
  width:1600,height:900,unit:132,hold:800,snap:.45,
  ids:['LT1','LT2','MT','SQ','PL','ST1','ST2'],
  colors:['#F25C54','#3A7CE8','#F28C38','#F6C83A','#2EC49E','#9B5DE5','#2AB7A9'],
  names:['紅色大三角形','藍色大三角形','橘色三角形','黃色正方形','綠色平行四邊形','紫色小三角形','青色小三角形'],
  modes:[{label:'簡單',radius:.73,auto:true,flip:true,seams:true},{label:'普通',radius:.45,auto:false,flip:true,seams:true},{label:'困難',radius:.45,auto:false,flip:false,seams:false}],
  sets:[[5,6,3],[0,2,5,3],[0,2,5,3,4],[0,1,2,3,4,5,6],[0,1,2,3,4,5,6]]
};
const PRESETS={
  // 座標先以斜向格表示，再轉為整數格，避免浮點數覆蓋誤差。
  icons:[
    ['小帆船','230321 335331 335344 23333424 03132414 303141 132324'],
    ['小房子','022022 222042 123223 23333424 12232413 132414 322333'],
    ['小狐狸','222444 335351 012112 12222313 12130403 000111 202111'],
    ['小貓咪','141634 343616 123223 13232414 36465545 111222 313222'],
    ['火箭','111331 313313 113120 13232414 14243525 031213 324333'],
    ['天鵝','252345 454365 254536 11212212 12232413 011112 152425'],
  ],
  seeds:[
[313,626,939,1252,1565,2191,2504,2817,4069,7199,9390,10955,11268,11894,13772,15024,15337,15650,17215,18467],
[313,1252,1565,2191,3130,4069,4382,5008,5634,5947,6260,6886,7199,7512,8451,9077,10642,11268,11581,12207],
[313,626,1252,1565,1878,2191,2504,2817,3443,3756,4069,4382,5321,6573,6886,8451,9077,10016,10329,10955],
[5008,11581,14711,17528,30361,31926,34117,44133,49767,56966,60096,62287,68234,81067,90144,91709,97969,99534,101099,104229],
[22536,36934,57905,61348,65104,70738,75746,85762,91396,92022,96717,99847,107046,117688,127704,134277,138972,141476,153370,156187],
]
};
const ENGINE=(()=>{
  const {ids,sets}=CONFIG, type=i=>[0,0,2,3,4,5,5][i];
  const xy=s=>s.match(/../g).map(pair=>pair.split('').map(Number));
  const grid=([x,y])=>[x-y,x+y],screen=([x,y])=>[(x+y)/2,(y-x)/2];
  const plus=([x,y],[a,b])=>[x+a,y+b], sub=([x,y],[a,b])=>[x-a,y-b];
  function bounds(p){let x=p.map(t=>t[0]),y=p.map(t=>t[1]),l=Math.min(...x),r=Math.max(...x),t=Math.min(...y),b=Math.max(...y);
    return {l,r,t,b,w:r-l,h:b-t,c:[(l+r)/2,(t+b)/2]}}
  function normalize(p){let {l,t}=bounds(p);return p.map(([x,y])=>[x-l,y-t])}
  function turn(p,r){return p.map(([x,y])=>[[x,y],[-y,x],[-x,-y],[y,-x]][r%4])}
  const key=p=>normalize(p).map(t=>t.join(',')).sort().join(':');
  const moves=[[0,-2],[2,0],[0,2],[-2,0]];
  function decompose(p){
    let out=[],{l,t,r,b}=bounds(p);
    for(let x=l;x<r;x++)for(let y=t;y<b;y++)for(let d=0;d<4;d++){
      const [u,v]=moves[d],X=x*6+3+u,Y=y*6+3+v;
      let sides=p.map(([a,b],j)=>{let [c,e]=p[(j+1)%p.length];return(c-a)*(Y-b*6)-(e-b)*(X-a*6)});
      if(sides.every(k=>k>=0)||sides.every(k=>k<=0))out.push([x,y,d])
    }return out
  }
  const tables=['002002','002002','002011','00101101','00102111','001001','001001'].map((s,i)=>{
    const list=[];
    for(let r=0;r<4;r++){
      let raw=xy(s);
      if(i===4&&r>1)raw=raw.map(([x,y])=>[-x,y]);
      let p=normalize(turn(raw,i===4?r%2:r).map(grid));
      if(list.some(o=>o.key===key(p)))continue;
      const pts=p.map(screen),box=bounds(pts);
      list.push({r:list.length,p,pts,box,cells:decompose(p),key:key(p)})
    }return list
  });
  function piece(i,r,x,y){
    let a=tables[i][r],offset=[x,y],center=plus(a.box.c,screen(offset));
    return {i,r,x,y,center,pts:a.pts.map(q=>plus(q,screen(offset)))}
  }
  const code=([x,y,d])=>x*4096+y*4+d;
  const triangles=o=>tables[o.i][o.r].cells.map(([x,y,d])=>[o.x+x,o.y+y,d]);
  function canonicalKeyD4(mask,width,height){
    // The dense mask uses the target's lexicographically sorted quarter-cell dictionary.
    let cells=mask.cells||mask;
    if(typeof mask==='bigint'){
      cells=[];
      for(let j=0;j<width*height*4;j++)if(mask&(1n<<BigInt(j)))cells.push([Math.floor(j/4)%width,Math.floor(j/(4*width)),j%4])
    }
    let dots=cells.map(([x,y,d])=>[6*x+moves[d][0],6*y+moves[d][1]]),best;
    for(let mirror=0;mirror<2;mirror++){
      for(let n=0;n<4;n++){
        let low=Infinity,top=Infinity;
        for(let [x,y] of dots){low=Math.min(x,low);top=Math.min(y,top)}
        let v=dots.map(([x,y])=>(x-low)*512+y-top).sort((a,b)=>a-b).join('.');
        if(best===undefined||v<best)best=v;
        dots=dots.map(([x,y])=>[-y,x])
      }dots=dots.map(([x,y])=>[-x,y])
    }return best
  }
  function build(solution,allowFlip,name='',tier=4){
    let cells=solution.flatMap(triangles).sort((a,b)=>code(a)-code(b)),index=new Map(cells.map((c,j)=>[code(c),1n<<BigInt(j)]));
    if(cells.length!==index.size||cells.length>64)return null;
    let mask=(1n<<BigInt(cells.length))-1n;
    const level={name,solution,allowFlip,tier,cells,index,mask,ids:solution.map(z=>z.i),box:bounds(solution.flatMap(z=>z.pts))};
    for(let o of solution)o.mask=toMask(level,o);
    return level
  }
  function toMask(l,o){
    if(!tables[o.i]?.[o.r]||(!l.allowFlip&&o.i===4&&o.r>1)||!Number.isInteger(o.x)||!Number.isInteger(o.y))return 0n;
    let m=0n;
    for(let [x,y,d] of tables[o.i][o.r].cells){let a=l.index.get((o.x+x)*4096+(o.y+y)*4+d);if(!a)return 0n;m|=a}
    return m
  }
  function prepare(l){
    if(l.options)return;
    l.options={};l.byCell=l.cells.map(()=>[]);
    for(let i of new Set(l.ids.map(type))){
      let rows=l.options[i]=[];
      for(let a of tables[i]){
        if(i===4&&!l.allowFlip&&a.r>=2)continue;
        let [u,v,dir]=a.cells[0];
        for(let [x,y,d] of l.cells){
          if(d!==dir)continue;
          let mask=toMask(l,{i,r:a.r,x:x-u,y:y-v});if(!mask)continue;
          let row={...piece(i,a.r,x-u,y-v),mask};
          rows.push(row);
          a.cells.forEach(([dx,dy,f])=>l.byCell[l.lookup.get((x-u+dx)*4096+(y-v+dy)*4+f)].push(row));
        }
      }
    }
  }
  function options(l,i){if(!l.lookup)l.lookup=new Map(l.cells.map((c,j)=>[code(c),j]));prepare(l);return l.options[type(i)]||[]}
  // MRV branches on a single uncovered triangle. Repeated shapes share one stock count.
  function solve(l,placed=[],limit=1){
    options(l,0);
    let left=Array(7).fill(0),bits=[...l.index.values()],path=[],count=0,answer,used=0n;
    for(let i of l.ids)left[type(i)]++;
    for(let o of placed){if((used&o.mask)||--left[type(o.i)]<0)return {count:0};used|=o.mask}
    function visit(m){
      if(m===l.mask){if(!count)answer=path.slice();count++;return}
      let best=null;
      for(let k=0;k<bits.length;k++)if(!(m&bits[k])){
        let choices=[];
        for(let o of l.byCell[k])if(left[o.i]&&!(o.mask&m))choices.push(o);
        if(!choices.length)return;
        if(!best||choices.length<best.length)best=choices
      }
      for(let o of best){
        left[o.i]--;path.push(o);visit(m|o.mask);path.pop();left[o.i]++;
        if(count>=limit)return
      }
    }
    visit(used);return {count,answer}
  }
  function countSolutions(l,limit=2){return solve(l,[],limit).count}
  function evaluatePlacement(l,placedPieces){
    let coveredMask=0n,overlap=false,outOfBounds=false,seen=new Set(),n=0;
    for(let o of placedPieces){
      let m=toMask(l,o);if(!m||!l.ids.includes(o.i)||seen.has(o.i))outOfBounds=true;
      seen.add(o.i);if(m&coveredMask)overlap=true;coveredMask|=m
    }
    for(let v=coveredMask;v;v&=v-1n)n++;
    return {coveredMask,overlap,outOfBounds,coveragePct:100*n/l.cells.length,isWin:!outOfBounds&&!overlap&&coveredMask===l.mask&&seen.size===l.ids.length}
  }
  function icon([name,s]){
    let sol=s.split(' ').map((str,i)=>{
      let p=xy(str).map(grid),a=tables[i].find(o=>o.key===key(p));
      if(!a)throw Error(name+' '+str);
      let {l,t}=bounds(p);return piece(i,a.r,l,t)
    });
    let level=build(sol,true,name);if(!level)throw Error(name+' overlap');return level
  }
  // Seeded edge growth. A point joint is also possible for the smallest sets.
  function generate(tier,seed){
    let rand=()=>{seed=seed*16807%2147483647;return seed/2147483647},pick=a=>a[Math.floor(rand()*a.length)];
    let order=sets[tier].slice(),sol=[],occupied=new Set(),vertices=[],flip=tier===4;
    while(order.length){
      let i=order.splice(Math.floor(rand()*order.length),1)[0],best=null,score=-1;
      for(let j=0;j<(sol.length?32:1);j++){
        let a=pick(i===4&&!flip?tables[i].slice(0,2):tables[i]),base=sol.length?pick(vertices):[0,0];
        let [x,y]=sub(base,pick(a.p)),hits=0,bad=false;
        for(let [u,v,d] of a.cells){
          let b=(x+u)*4096+(y+v)*4;
          if(occupied.has(b+d)){bad=true;break}
          if(occupied.has(b+(d+1)%4))hits++;
          if(occupied.has(b+(d+3)%4))hits++;
          if(occupied.has(b+[-4,4096,4,-4096][d]+(d+2)%4))hits++;
        }
        if(bad)continue;
        let n=(hits?2+Math.min(hits,5)*.4:0)+rand()*(tier===0?20:1.8);
        if(n>score){score=n;best=piece(i,a.r,x,y)}
      }
      if(!best)return null;
      sol.push(best);triangles(best).forEach(c=>occupied.add(code(c)));
      vertices.push(...tables[i][best.r].p.map(q=>plus(q,[best.x,best.y])))
    }return build(sol,flip,'',tier)
  }
  function generateVerifiedPack(targetCount=100){
    let out=[],keys=new Set();
    function add(l){
      if(!l)return false;
      let k=canonicalKeyD4(l);
      if(keys.has(k)||(!l.name&&countSolutions(l)!==1))return false;
      l.key=k;keys.add(k);out.push(l);return true
    }
    PRESETS.icons.forEach(a=>add(icon(a)));
    for(let t=0;t<5;t++)for(let seed of PRESETS.seeds[t]||[])add(generate(t,seed));
    for(let seed=245441;out.length<targetCount;seed++)add(generate(1+seed%4,seed));
    return out
  }
  return {piece,tables,turn,grid,screen,type,sub,plus,bounds,build,icon,options,solve,countSolutions,generateVerifiedPack,canonicalKeyD4,evaluatePlacement,generate}
})();
const AUDIO=(()=>{
  let ctx,enabled=true;
  function unlock(){
    try{let AC=window.AudioContext||window.webkitAudioContext;if(!ctx&&AC)ctx=new AC();if(ctx?.state==='suspended')ctx.resume()}catch{}
  }
  function tone(hz,delay=0,duration=.21,volume=.1,bend=1){
    if(!ctx||!enabled)return;
    const t=ctx.currentTime+delay;
    for(let ratio of [1,2.98]){
      let osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.setValueAtTime(hz*ratio,t);osc.frequency.exponentialRampToValueAtTime(hz*ratio*bend,t+duration);
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume/(ratio**1.6),t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+duration/Math.sqrt(ratio));
      osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+duration+.02)
    }
  }
  function play(s,n=0){
    if(s==='snap'){tone(157,0,.085,.12,.6);tone([330,392,440,523,587,659,784][n-1]||440,.015,.42,.15)}
    else if(s==='win')[523,659,784,1046].forEach((f,j)=>tone(f,.14*j+.14,.65,.11));
    else if(s==='fox')[493,659,988].forEach((f,j)=>tone(f,.09*j,.25,.08,1.08));
    else if(s==='air'||s==='flip')tone(740,0,.34,.047,s==='air'?1.6:.45);
    else if(s==='remove')tone(210,0,.18,.095,.45);
    else if(s==='rotate')tone(640,0,.105,.075,.8);
    else tone(355,0,.135,.084,1.58)
  }
  return {unlock,play,toggle(){enabled=!enabled;if(enabled)play('tap')},get on(){return enabled}}
})();
const RENDERER=(()=>{
  const $=id=>document.getElementById(id),svg=$('game'),stage=$('stage'),C=CONFIG.colors;
  const g=(x,y,s,k=1,extra='')=>`<g transform="translate(${x} ${y}) scale(${k})" ${extra}>${s}</g>`;
  const rect=(x,y,w,h,r,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`;
  const circle=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
  const path=(d,c='none',extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
  const stroke=(c,w=3)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const line=(d,c,w=3)=>path(d,'none',stroke(c,w));
  const text=(x,y,s,z,c='#64442e',extra='')=>`<text x="${x}" y="${y+z*.345}" text-anchor="middle" font-size="${z}" fill="${c}" ${extra}>${s}</text>`;
  const poly=(p,c,e='')=>`<polygon points="${p.join(' ')}" fill="${c}" ${e}/>`;
  const hit=(x,y,w,h)=>rect(x-13,y-13,w+26,h+26,18,'transparent','class="hit"');
  function action(id,label,s,extra=''){return `<g role="button" aria-label="${label}" tabindex="0" data-act="${id}" ${extra}>${s}</g>`}
  const cream='#fffaf0',brown='#805330',rim='#d9b27b',dark='#2c4a5e',light='#ffdf6a';
  const art={
    undo:'M-18 -6H5C23 -6 23 15 6 15H-4M-8 -16L-19 -6L-8 4',
    reset:'M16 -5A17 17 0 1 0 16 7M16 -17V-5H4',
    rotate:'M16 -5A17 17 0 1 0 16 7M16 -17V-5H4',
    flip:'M-17 -8H17L9 -16M17 8H-17L-9 16',
    close:'M-13 -13L13 13M13 -13L-13 13',
    prev:'M7 -15L-8 0L7 15',more:'M-7 -15L8 0L-7 15',
    next:'M-19 0H19M3 -16L19 0L3 16',
    sound:'M-18 -7H-11L0 -16V16L-11 7H-18ZM8 -8Q15 0 8 8M15 -15Q28 0 15 15',
    mute:'M-18 -7H-11L0 -16V16L-11 7H-18ZM9 -6L21 6M9 6L21 -6',
    hint:'M-7 8C-7 2 -14 1 -14 -7A14 14 0 0 1 14 -7C14 1 7 2 7 8ZM-5 15H5M-2 21H2',
    help:'M-10 -10C-10 -23 12 -23 12 -10C12 -2 1 -3 1 5M1 16V17',
    shuffle:'M-19 -11H-13C-3 -11 3 11 12 11H19L13 5M19 11L13 17M-19 11H-13Q-9 11 -6 6M6 -7Q8 -11 13 -11H19L13 -17M19 -11L13 -5'
  };
  function icon(id,c=brown,k=1){return g(0,0,line(art[id],c,id==='help'?6:4.4),k)}
  function btn(id,x,y,label,r=36,fill='url(#paper)',glyph=id,col=brown){
    return g(x,y,action(id,label,circle(0,0,r+13,'transparent','class="hit"')+`<g class="face" filter="url(#soft)">`+circle(0,3,r,'#cfa063')+circle(0,0,r,fill,stroke(id==='reset'?'#edaa29':rim,id==='reset'?6:2.7))+circle(0,0,r-5,'none',stroke('#ffffff96',2))+icon(glyph,col,r/36)+(id==='reset'?circle(0,0,r,'none','id="meter" pathLength="100" stroke="#29b598" stroke-width="8" stroke-dasharray="0 100" transform="rotate(-90)"'):'')+'</g>'))
  }
  function pill(id,x,y,w,h,label,front,fill='url(#paper)',edge=rim){
    return g(x,y,action(id,label,hit(-w/2,-h/2,w,h)+'<g class="face" filter="url(#soft)">'+rect(-w/2,-h/2+3,w,h,h/2,edge)+rect(-w/2,-h/2,w,h,h/2,fill,stroke(edge,2.5))+front+'</g>'))
  }
  function sparkle(x,y,s,c){return g(x,y,path('M0 -14Q2 -2 11 0Q2 2 0 14Q-2 2 -11 0Q-2 -2 0 -14',c),s)}
  function fox(){
    return `<g stroke-linecap="round" stroke-linejoin="round">
    <path d="M-100 122L22 96L103 120L-18 155Z" fill="#ffd891" stroke="#b46d38" stroke-width="4"/>
    <path d="M-100 122L-18 152L-18 222L-100 192Z" fill="#dd9249" stroke="#b46d38" stroke-width="4"/>
    <path d="M-18 152L103 120V190L-18 222Z" fill="#efb865" stroke="#b46d38" stroke-width="4"/>
    <path d="M-89 132V181L-29 202V156ZM-10 160L94 133V183L-10 210ZM-89 132L-29 199M-8 203L92 136" fill="none" stroke="#c17a39" stroke-width="5"/>
    <g class="tail" stroke="#b85220" stroke-width="4">
    <path d="M25 95Q82 107 88 51Q95 5 151 16C128 32 163 81 119 110Q82 136 27 118Z" fill="url(#fur)"/>
    <path d="M89 46Q98 6 151 16Q133 29 140 65L123 52L115 65L109 45L98 53Z" fill="#fff2cd" stroke="none"/></g>
    <path d="M-44 29Q-72 33 -97 5Q-113 -15 -122 -1Q-137 14 -107 41Q-82 65 -46 67M-43 22Q-63 60 -61 99Q-65 126 2 131Q66 133 55 88L37 17Z" fill="url(#fur)" stroke="#ae4c22" stroke-width="4"/>
    <path d="M-102 33L-93 11Q-109 -14 -122 -2Q-137 13 -107 41Z" fill="#754025"/>
    <path d="M-6 42C-46 36 -56 118 -19 120Q22 130 22 89Q15 58 -6 42" fill="#fff2ce"/>
    <path d="M-35 108Q-57 78 -73 108L-93 101Q-102 128 -64 150Q-41 149 -25 124M14 114C46 83 68 98 58 120L20 155Q-4 149 0 130" fill="#ed792b" stroke="#ab4d22" stroke-width="4"/>
    <path d="M-57 148Q-71 115 -85 106Q-110 97 -103 118Q-87 154 -63 155ZM20 155Q33 143 38 132C31 118 5 114 -2 130Q-2 149 20 155" fill="#744129" stroke="#5d3423" stroke-width="3"/>
    <path d="M35 51Q44 82 15 104" fill="none" stroke="#ac4e26" stroke-width="5"/>
    <path d="M31 87Q-3 109 9 116Q27 121 37 97" fill="#764124"/>
    <path d="M-62 19L-37 63L-18 46L12 73L22 43L64 47L34 16" fill="#ffce29" stroke="#be711b" stroke-width="4"/>
    <g class="ears" stroke="#a64b24" stroke-width="5">
    <path d="M-82 -16Q-110 -69 -87 -111Q-48 -100 -29 -68L34 -66Q65 -103 91 -94Q105 -51 76 -10Z" fill="#f4802b"/>
    <path d="M-82 -51Q-91 -76 -85 -94Q-68 -89 -51 -70M56 -61Q68 -76 84 -79Q86 -57 74 -42" fill="#ffdda7" stroke="none"/></g>
    <path d="M-88 -21Q-70 -83 -10 -81Q52 -85 76 -22L92 -6L83 -5L92 5Q53 48 -9 46Q-67 45 -105 -3L-94 -4L-103 -15Z" fill="url(#fur)" stroke="#ab4d22" stroke-width="4"/>
    <path d="M-99 -4Q-66 -17 -31 3Q-13 13 9 5Q52 -14 86 5Q57 43 -9 44Q-66 43 -99 -4" fill="#fff3d3"/>
    <path d="M-62 -42L-54 -44M29 -42L37 -40" stroke="#ffdfac" stroke-width="6"/>
    <g class="blink" fill="#4b2c24">
    <ellipse cx="-51" cy="-20" rx="8.5" ry="12"/><ellipse cx="32" cy="-19" rx="8.5" ry="12"/>
    <circle cx="-53" cy="-25" r="3.4" fill="white"/><circle cx="30" cy="-24" r="3.4" fill="white"/></g>
    <g fill="#ff9578"><ellipse cx="-69" cy="-5" rx="12" ry="6"/><ellipse cx="51" cy="-3" rx="12" ry="6"/></g>
    <path d="M-25 12Q-10 17 4 12Q1 32 -10 32Q-21 31 -25 12" fill="#612b25"/>
    <path d="M-19 24Q-10 18 -1 24Q-10 37 -19 24" fill="#ff7972"/>
    <path d="M-32 8Q-22 20 -10 6Q2 20 12 8" fill="none" stroke="#582f23" stroke-width="3.6"/>
    <path d="M-21 0C-23 -9 4 -8 1 0Q-9 14 -21 0" fill="#4b2c24"/>
    <g class="cap" stroke="#2a5472" stroke-width="4">
    <circle cx="4" cy="-119" r="7" fill="#79c3e3"/>
    <path d="M-58 -81Q-53 -124 5 -116Q54 -114 55 -63Z" fill="url(#blue)"/>
    <path d="M-32 -82Q-25 -111 4 -116Q27 -102 24 -74" fill="none" stroke-width="2.7"/>
    <path d="M-73 -79Q-54 -98 20 -83L55 -65Q44 -57 26 -62Q-23 -77 -73 -73Z" fill="#4493c1"/>
    <circle cx="-4" cy="-98" r="12" fill="#ffe7a1" stroke-width="2.5"/>
    <path d="M-4 -107L1 -96L-10 -90Z" fill="#f07a42" stroke="none"/></g></g>`
  }
  let layout;
  function resize(){
    const w=innerWidth,h=innerHeight,aspect=w/h,portrait=aspect<1.14;
    let W=portrait?940:1600,H=Math.max(portrait?1280:830,Math.min(portrait?1850:1170,W/aspect));
    let s=Math.min(w/W,h/H)/Math.max(w/1600,h/900);
    stage.setAttribute('transform',`translate(${800-W*s/2} ${450-H*s/2}) scale(${s})`);
    let x=32,y=portrait?205:130,bw=portrait?876:1051,bh=portrait?H*.615-180:H-162;
    let tw=portrait?566:456,th=portrait?H*.30:Math.min(467,H*.425),tx=portrait?342:1114,ty=H-th-32;
    layout={W,H,x,y,bw,bh,tx,ty,tw,th,portrait}
  }
  function banner(){
    let title='七巧剪影拼圖'.split('').map((t,j)=>g(91+j*68,0,text(0,3,t,64,'#34536a',stroke('#fffefa',15))+text(0,3,t,64,'#2c4558',stroke('#30495b',8))+text(0,-1,t,64,[C[0],C[2],C[4],'#f9c43c',C[1],C[5]][j],stroke(['#ff645e','#ff9541','#32c8a2','#f9c43c','#4e91ff','#a770f1'][j],1)),1,`transform-origin="0 0"`)).join('');
    let logo=path('M-2 -29H32V5Z',C[0])+path('M-6 -25V8H27Z',C[1])+path('M-10 -17V9H-35Z',C[3])+path('M-38 13H39L19 32H-19Z',C[4])+path('M-3 -33L-3 -47L16 -33Z',C[2]);
    return g(67,66,'<g filter="url(#soft)">'+logo+title+'</g>',layout.portrait?.94:1.08)
  }
  function difficulty(mode){
    let label=CONFIG.modes[mode].label,c='white';
    return g(layout.portrait?466:875,layout.portrait?157:66,
      rect(-209,-33,418,68,34,'#eed6ad')+rect(-209,-35,418,66,33,'#f7e9ce',stroke('#e5c99b',2))+
      action('diff','目前難度'+label+'，點一下選擇難度',hit(-160,-24,320,48)+'<g filter="url(#soft)">'+rect(-150,-29,300,58,30,['#27b596','#418bda','#a56cda'][mode])+line('M-120 -23H120','#ffffff55',3)+'</g>'+[0,1,2].map(i=>rect(-108+10*i,12-(10+i*8),7,10+i*8,3,i<=mode?c:'#ffffff66')).join('')+text(28,0,label,28,c)),layout.portrait?1.17:.97)
  }
  function waves(width,y,h,period){
    let d=`M0 ${y}`;for(let j=0;j<width/period;j++)d+=`q${period/4} -20 ${period/2} 0t${period/2} 0`;
    return d+`V${h}H0Z`
  }
  function bird(x,y,k){
    return g(x,y,action('bird','小海鷗',hit(-45,-16,90,32)+'<g class="float">'+path('M-45 -11Q-17 -18 0 1Q18 -18 45 -11Q16 -6 0 15Q-12 -4 -45 -11','#dab584')+'</g>'),k)
  }
  function base(S){
    const {x,y,bw:w,bh:h,portrait,tx,ty,tw,th}=layout;
    let d=`<defs><clipPath id="field">${rect(6,6,w-12,h-12,30,'white')}</clipPath></defs>`;
    d+='<g filter="url(#shadow)">'+rect(-3,1,w+6,h+6,40,'#c69960')+rect(-3,-4,w+6,h+6,40,'url(#wood)',stroke('#d6ac71',3))+rect(1,0,w-2,h-2,36,'none',stroke('#fff3d9',4))+'</g>';
    d+='<g clip-path="url(#field)">'+rect(0,0,w,h,0,'url(#sky)')+circle(w*.15,h*.255,60,'#ffe3a0','opacity=".63"')+
      path(`M25 ${h*.29}q4 -20 34 -19q17 -47 62 -26q25 -12 42 15q30 -2 40 30Z`,'#fffdf4')+
      path(waves(w,h*.78,h,181),'#faeac9')+path(waves(w,h*.85,h,150),'#f7e1b8')+rect(0,0,w,h,0,'url(#grid)')+
      [[101,h*.817],[202,h*.874],[w-223,h*.816],[w-126,h*.882]].map(([a,b])=>g(a,b,line('M-47 0q12 10 24 0t24 0t24 0t24 0','#dcb581',4))).join('')+'</g>';
    d+=rect(8,8,w-16,h-16,29,'none',stroke('#deb982',3))+bird(165,h*.17,.73)+bird(231,h*.22,.47)+bird(w-156,h*.26,.81)+bird(w-224,h*.2,.48);
    d+=sparkle(124,h*.56,.84,'#f4ce75')+sparkle(156,h*.52,.48,'#f4ce75')+sparkle(w-145,h*.57,1.05,'#f2cf87');
    let controls=['undo','sound','help','reset'].map((v,j)=>btn(v,(j-1.5)*112,0,['上一步','音效','玩法說明','長按 0.8 秒重置'][j],j===3?40:36,'url(#paper)',j===1&&!AUDIO.on?'mute':v)).join('');
    let bg=banner()+difficulty(S.mode)+g(portrait?733:1347,65,controls,portrait?.86:1)+g(x,y,d);
    bg+=g(tx,ty,'<g filter="url(#shadow)">'+rect(0,5,tw,th,35,'#d6aa6c')+rect(0,0,tw,th,35,'url(#paper)',stroke('#d8ae74',3))+rect(7,7,tw-14,th-14,29,'none',stroke('#f3dfbd',3))+'</g>');
    $('back').innerHTML=bg
  }
  function figure(S){
    let {tx,ty,tw,th,portrait}=layout;
    let rx=portrait?146:tx+tw*.63,ry=portrait?ty+th*.548:ty-(ty-149)*.405,k=portrait?Math.min(.91,th/460):Math.min(1.19,(ty-139)/318);
    let f=g(rx,ry,action('fox','小狐狸',hit(-127,-120,265,277)+'<g id="fox">'+fox()+'</g>'),k);
    let speech=S.won?['拼好了！','再來玩一張吧！']:S.message||[S.level.name?'拖曳拼片，':'找找看，',S.level.name?'拼出'+S.level.name+'吧！':'哪一塊放這裡？'];
    let bubble=path('M-90 -58H88Q118 -58 118 -28V21Q118 48 91 48H65Q64 64 81 78Q50 75 32 48H-90Q-119 48 -119 20V-29Q-119 -58 -90 -58Z','#fffefa',stroke('#dcb985',3))+text(0,-26,speech[0],24)+text(0,12,speech[1],speech[1].length>7?23:26,'#a4562e');
    f+=g(portrait?163:tx+105,portrait?ty+31:178+(ty-465)*.105,'<g filter="url(#soft)">'+bubble+'</g>',portrait?.93:.97);
    let spark=action('spark','彩色三角形',hit(-29,-31,62,60)+path('M-24 -17L-28 4L-6 -2Z',C[3])+path('M13 -28L30 -6L3 -6Z',C[1])+path('M9 8L17 26L28 11Z',C[0]));
    if(!portrait)f+=g(tx+tw-55,171,spark)+g(tx+42,ty-94,action('spark','小音符',hit(-21,-26,48,52)+path('M-12 6V-17L19 -25V9C19 22 -3 23 3 12Q6 6 14 7V-13L-7 -8V14C-7 25 -27 25 -25 15Q-24 7 -12 6','#edaa54')))+sparkle(tx+94,ty-143,.77,'#f2c66c');
    let label=rect(-105,-25,210,52,26,'#fff0d2',stroke('#dab681',3))+text(16,-1,'七巧板托盤',25)+path('M-83 10L-72 -10L-62 10Z',C[0])+path('M-69 -10H-50L-59 7Z',C[4]);
    $('panel').innerHTML=f+g(tx,ty,rect(2,1,tw-4,th-3,34,'url(#paper)',stroke('#deb982',3))+rect(9,8,tw-18,th-16,27,'none',stroke('#f8e7c8',3)))+g(tx+tw/2,ty,label)
  }
  function init(){
    $('defs').insertAdjacentHTML('beforeend',C.map((c,i)=>`<linearGradient id="p${i}" x1="0" y1="0" x2=".45" y2="1"><stop stop-color="white"/><stop offset=".001" stop-color="${c}"/><stop offset="1" stop-color="color-mix(in srgb,${c} 87%, #c6341b)"/></linearGradient>`).join(''));
    resize()
  }
  function points(o,size){return o.pts.map(p=>p.map((a,j)=>(a-o.center[j])*size))}
  function tile(o,size,ghost=false){
    let p=points(o,size),i=o.i,c=C[i],edge=`color-mix(in srgb,${c} 74%,#633726)`;
    if(ghost)return poly(p,c,`opacity=".17"`)+poly(p,'none',stroke(c,3)+' stroke-dasharray="7 8" opacity=".56"')+line('M-9 0L-3 6L10 -7',edge,4);
    let a=p[0],b=p[1],z=p[p.length-1],cut=[a,...[b,z].map(q=>q.map((v,j)=>a[j]+(v-a[j])*(i===3?.51:.4)))];
    return '<g filter="url(#soft)">'+g(0,3,poly(p,edge,stroke(edge,5)))+poly(p,'url(#p'+i+')',stroke(edge,5))+poly(p,'none',stroke(c,2.5))+poly(cut,'url(#'+(i%2?'stripes':'dots')+')','opacity=".27"')+line(`M${p.map(([x,y])=>[x*.94,y*.94]).join('L')}Z`,'#ffffff52',3)+'</g>'
  }
  function geometry(S){
    let {x,y,bw:w,bh:h,tx,ty,tw,th}=layout,l=S.level,box=l.box;
    let u=Math.min((w-182)/box.w,(h-171)/box.h,CONFIG.unit*1.7),cx=x+w/2,cy=y+(h-74)/2;
    let project=p=>p.map((v,j)=>[cx,cy][j]+(v-box.c[j])*u);
    let spots=[[.2,.32],[.568,.32],[.816,.795],[.508,.8],[.219,.804],[.855,.23],[.862,.493]];
    let traySize=Math.min(tw*.154,th*.19);
    const slots={};
    for(let i of l.ids){
      let [a,b]=spots[i],count=l.ids.length;
      if(count<7){
        let j=[0,2,4,3,5,6].filter(v=>l.ids.includes(v)).indexOf(i);
        [a,b]=(count===3?[[.5,.34],[.27,.75],[.73,.75]]:count===4?[[.27,.34],[.735,.34],[.27,.776],[.735,.776]]:[[.25,.32],[.74,.32],[.23,.775],[.565,.78],[.84,.77]])[j]
      }
      let r=S.rot[i],b0=ENGINE.tables[i][r].box;
      let size=count===7?Math.min(traySize,(i===4?tw*.32:i===2?tw*.277:tw*.31)/b0.w,(i===4||i===2?th*.305:th*.39)/b0.h):Math.min(tw*(count===5?.32:.38)/b0.w,th*.338/b0.h,tw*.24);
      slots[i]={x:tx+a*tw,y:ty+b*th,size}
    }
    Object.assign(layout,{project,u,slots})
  }
  function mini(l,x,y,w,h,c=dark){
    let k=Math.min(w/l.box.w,h/l.box.h);
    return g(x,y,l.solution.map(o=>poly(o.pts.map(p=>ENGINE.sub(p,l.box.c).map(v=>v*k)),c,stroke(c,1.3))).join(''))
  }
  function board(S){
    let {x,y,bw:w,bh:h,u,project}=layout,l=S.level,mode=CONFIG.modes[S.mode];
    let shape=l.solution.map(o=>poly(o.pts.map(project),dark,stroke(dark,11))).join('');
    let seams=S.guides.map(o=>poly(o.pts.map(project),'none',stroke('#87b1c4',3.4)+' stroke-dasharray="9 9" opacity=".73"')).join('');
    let body=`<g id="shadowShape" style="transition:opacity .45s;opacity:${S.won?0:1}">${shape}${mode.seams?seams:''}</g>`;
    if(S.hint)body+='<g class="hint">'+poly(S.hint.pts.map(project),'#ffde7044',stroke('#ffde70',6)+' stroke-dasharray="12 9"')+'</g>';
    let n=S.placed.length,N=l.ids.length;
    let menu=[0,1,2,3].map(j=>rect(-52+j%2*17,-15+Math.floor(j/2)*17,14,14,4,[C[0],C[3],C[4],C[1]][j])).join('');
    body+=pill('gallery',x+113,y+h-58,151,60,'選圖',menu+text(22,0,'選圖',26))+
      btn('shuffle',x+251,y+h-58,'隨機換圖',30)+btn('hint',x+w-69,y+66,'提示一塊',34,'#ffdd73');
    let title=l.name||'自由拼圖';
    body+=S.won?pill('next',x+w/2,y+h-58,229,66,'下一張',text(-22,0,'再玩一張',28,'white')+g(76,0,icon('next','white',.74)),'#27b493','#158c76'):
      g(x+w/2,y+h-58,rect(-111,-29,222,58,28,'#fff6e3',stroke('#dfbd89',2.5))+mini(l,-70,0,39,37,'#99663d')+text(21,-2,title,28));
    body+=g(x+w-143,y+h-60,text(0,-14,n+' / '+N,27)+Array.from({length:N},(_,j)=>circle((j-(N-1)/2)*24,18,8.8,j<n?'#ffc232':'#e1c49c',j<n?stroke('#db971b',1.4):'')).join(''));
    $('board').innerHTML=body
  }
  function drawPieces(S){
    let {slots,u,project}=layout,items='',ghosts='';
    let indices=S.level.ids.slice().sort((a,b)=>(a===S.selected)-(b===S.selected));
    for(let i of indices){
      let sl=slots[i],placed=S.placed.find(o=>o.i===i),o=placed||ENGINE.piece(i,S.rot[i],0,0),[x,y]=placed?project(o.center):[sl.x,sl.y],size=placed?u:sl.size;
      if(placed)ghosts+=g(sl.x,sl.y,tile(ENGINE.piece(i,S.rot[i],0,0),sl.size,true));
      let p=points(o,size),sel=S.selected===i;
      items+=g(x,y,action('piece',CONFIG.names[i],poly(p,'transparent',stroke('transparent',26)+' class="hit"')+(sel?poly(p,'none',stroke('#ffcf4f',13)):'')+`<g id="pop${i}">${tile(o,size)}</g>`,`data-i="${i}"`),1,`id="piece${i}"`)
    }
    $('pieces').innerHTML=ghosts+`<g class="${S.won?'win':''}">${items}</g>`;
    $('tools').innerHTML='';
    if(S.selected!==null&&!S.won){
      let i=S.selected,p=S.placed.find(o=>o.i===i),sl=slots[i],pos=p?project(p.center):[sl.x,sl.y],flip=i===4&&S.level.allowFlip;
      let x=Math.min(layout.W-99,Math.max(97,pos[0])),y=pos[1]-(p?u:sl.size)*ENGINE.tables[i][S.rot[i]].box.h/2-54;
      if(y<54)y=pos[1]+(p?u:sl.size)*ENGINE.tables[i][S.rot[i]].box.h/2+54;
      $('tools').innerHTML=(i!==3?btn('rotate',x-(flip?45:0),y,'旋轉 90 度',33):'')+(flip?btn('flip',x+45,y,'左右翻面',33,'#c9f6e8'):'')
    }
  }
  function draw(S,full=true){geometry(S);if(full)base(S);figure(S);board(S);drawPieces(S);dialog(S)}
  function dragging(o,pos,preview){
    let {project,u}=layout;
    $('tools').innerHTML=(preview?poly(preview.pts.map(project),'#fff6b98c',stroke('#ffd763',6)):'')+g(...pos,tile(o,u),'1','opacity=".91" pointer-events="none"')
  }
  function dialog(S){
    if(!S.modal){$('modal').innerHTML='';return}
    let {W,H}=layout,help=S.modal==='help',k=Math.min((W-42)/1000,(H-50)/740,1.26),s='';
    s+=rect(-500,-370,1000,740,44,'#fffbef',stroke('#d5ab70',5))+rect(-489,-359,978,718,37,'none',stroke('#f0d9b2',3));
    s+=text(0,-308,help?'怎麼玩？':'選一張剪影',40)+btn('close',430,-304,'關閉',31);
    if(help){
      let rows=[['拖曳拼片','把彩色拼片拖到對應的陰影，放手就會吸住。'],['調整方向','點一下拼片，再按旋轉。部分綠色拼片能翻面。'],['需要提示','點燈泡看一塊的位置。放錯時，拖出拼圖板就能取回。'],['重新開始','按住重置 0.8 秒清空拼圖，按回轉箭頭可退一步。']];
      let figs=[path('M-68 -20V24H-24Z',C[0])+line('M-13 0H6M-2 -7L6 0L-2 7',brown,4)+path('M19 -20V24H63Z',dark),g(-35,0,icon('rotate'))+g(34,0,icon('flip')),circle(0,0,32,'#ffdf76')+icon('hint'),circle(0,0,32,'#ffefcc',stroke('#efa923',5))+icon('reset')];
      rows.forEach(([title,desc],j)=>{let y=-208+j*117;
        s+=g(-373,y,figs[j])+text(-275,y-23,title,28,'#9a532e','style="text-anchor:start"')+text(-275,y+23,desc,24,'#664a34','style="text-anchor:start"')
      });
      s+=text(0,216,['簡單會自動轉向和翻面，吸附範圍也最大。','普通需要自己旋轉拼片，翻面會自動完成。','困難會隱藏分隔線，旋轉和翻面都由你完成。'][S.mode],24,'#167e6b');
      s+=pill('hint',0,295,258,65,'提示一塊',g(-83,0,icon('hint'))+text(25,0,'提示一塊',28),'#ffdf71','#e2a641')
    }else{
      const list=GAME.filtered(),pages=Math.ceil(list.length/12);
      ['全部','經典','3 塊','4 塊','5 塊','7 塊'].forEach((v,j)=>{
        let on=S.filter===j;
        s+=pill('filter'+j,-377+j*151,-222,127,51,v,text(0,0,v,24,on?'white':brown),on?'#27b596':'#fff5db',on?'#13947b':rim)
      });
      list.slice(S.page*12,S.page*12+12).forEach((l,j)=>{
        let x=-343+j%4*229,y=-111+Math.floor(j/4)*148,on=l===S.level;
        s+=g(x,y,action('choose'+l.id,l.name||'剪影',hit(-100,-59,200,118)+rect(-102,-61,204,122,20,on?'#dff7e9':'#fff4dc',stroke(on?'#25ad90':'#edce9e',3))+mini(l,0,l.name?-12:0,120,l.name?69:92)+text(0,37,l.name||'',21)))
      });
      s+=btn('prev',-156,299,'上一頁',30)+text(0,298,(S.page+1)+' / '+pages,27)+btn('more',156,299,'下一頁',30)
    }
    $('modal').innerHTML=action('close','關閉',rect(-2000,-2000,6000,6000,0,'#19334672'))+g(W/2,H/2,s,k)
  }
  return {init,resize,draw,drawPieces,board,dialog,figure,dragging,$,svg,stage,get L(){return layout}}
})();
const INPUT=(()=>{
  const R=RENDERER,svg=R.svg;
  let active=null,raf,holding=false;
  function pos(e){
    let p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    let v=p.matrixTransform(svg.getScreenCTM().inverse()).matrixTransform(R.stage.getCTM().inverse().multiply(svg.getCTM()));
    return [v.x,v.y]
  }
  function hold(){
    const start=performance.now();active.startTime=start;holding=true;
    function step(t){
      if(!holding)return;
      let f=Math.max(0,(t-start)/CONFIG.hold);
      R.$('meter')?.setAttribute('stroke-dasharray',Math.min(100,f*100)+' 100');
      if(f>=1){holding=false;active.fired=true;GAME.reset();return}
      raf=requestAnimationFrame(step)
    }
    raf=requestAnimationFrame(step)
  }
  function cancel(){
    holding=false;cancelAnimationFrame(raf);R.$('meter')?.setAttribute('stroke-dasharray','0 100');
    svg.classList.remove('dragging');if(active?.drag)R.draw(GAME.S,false);active=null
  }
  function down(e){
    if(active||e.button!==0||!e.isPrimary)return;
    AUDIO.unlock();GAME.idle();
    let el=e.target.closest('[data-act]'),act=el?.dataset.act||'clear',S=GAME.S;
    if(S.modal&&!R.$('modal').contains(e.target))return;
    if(S.won&&act==='piece')return;
    e.preventDefault();svg.setPointerCapture(e.pointerId);
    active={act,el,pid:e.pointerId,start:pos(e)};
    if(act==='reset')hold();
    if(act==='piece'){
      let i=Number(el.dataset.i),p=S.placed.find(o=>o.i===i),sl=R.L.slots[i];
      let c=p?R.L.project(p.center):[sl.x,sl.y];
      let delta=ENGINE.sub(c,active.start);
      Object.assign(active,{i,delta,p,o:p||ENGINE.piece(i,S.rot[i],0,0)});
      AUDIO.play('pick')
    }
  }
  function move(e){
    if(active?.pid!==e.pointerId)return;
    let a=active,v=pos(e),dist=Math.hypot(...ENGINE.sub(v,a.start));
    if(a.act!=='piece'){if(dist>(a.act==='reset'?45:30))cancel();return}
    if(!a.drag&&dist<6)return;
    if(!a.drag){a.drag=true;svg.classList.add('dragging');R.$('piece'+a.i).setAttribute('opacity','.15')}
    let center=ENGINE.plus(v,a.delta);
    a.candidate=GAME.nearest(a.i,center,v);
    R.dragging(a.o,center,a.candidate)
  }
  function up(e){
    if(active?.pid!==e.pointerId)return;
    move(e);let a=active;if(!a)return;
    a.finished=a.drag;a.drag=false;cancel();
    if(a.act==='reset'){
      if(!a.fired&&performance.now()-a.startTime>=CONFIG.hold)GAME.reset();
      else if(!a.fired){EASTER_EGGS.animate(a.el,'wiggle');GAME.say(['按住 0.8 秒','就能重新拼！'])}
    }else if(a.finished)GAME.drop(a.i,a.candidate,a.p,pos(e));
    else if(a.act==='piece')GAME.select(a.i);
    else GAME.press(a.act,a.el)
  }
  function bind(){
    svg.addEventListener('pointerdown',down);svg.addEventListener('pointermove',move);
    svg.addEventListener('pointerup',up);
    for(let name of ['pointercancel','lostpointercapture'])svg.addEventListener(name,e=>{if(active?.pid===e.pointerId)cancel()});
    window.addEventListener('blur',cancel);
    svg.addEventListener('contextmenu',e=>e.preventDefault());
    window.addEventListener('resize',()=>{cancel();R.resize();R.draw(GAME.S)});
    window.addEventListener('keydown',e=>{
      if(active)return;
      let el=e.target.closest?.('[data-act]'),act=el?.dataset.act;
      if(e.key==='Escape'){GAME.press(GAME.S.modal?'close':'clear');return}
      if(!act||![' ','Enter'].includes(e.key)||e.repeat)return;
      e.preventDefault();AUDIO.unlock();
      if(GAME.S.modal&&!R.$('modal').contains(el))return;
      if(act==='piece')GAME.select(+el.dataset.i);
      else if(act==='reset'){active={act,el};hold()}
      else GAME.press(act,el)
    });
    window.addEventListener('keyup',e=>{if(active?.act==='reset'&&!active.pid&&[' ','Enter'].includes(e.key))cancel()})
  }
  return {bind,get busy(){return !!active}}
})();
const EASTER_EGGS=(()=>{
  const R=RENDERER;
  function animate(el,cls){
    if(!el)return;el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls);
    function end(e){if(e.target!==el)return;el.classList.remove(cls);el.removeEventListener('animationend',end)}
    el.addEventListener('animationend',end)
  }
  function tap(act,el){
    if(act==='fox'){animate(R.$('fox'),'dance');AUDIO.play('fox')}
    else{animate(el,act==='bird'?'lift':'spin');AUDIO.play('air')}
  }
  function snap(o){
    let [x,y]=R.L.project(o.center);
    animate(R.$('pop'+o.i),'pop');
    let c=document.createElementNS('http://www.w3.org/2000/svg','circle');
    for(let [attr,v] of Object.entries({cx:x,cy:y,r:16,fill:'none',stroke:'#ffdf67','stroke-width':9}))c.setAttribute(attr,v);
    c.style.animation='ring .59s ease-out forwards';R.$('effects').append(c);setTimeout(()=>c.remove(),680)
  }
  function celebrate(){
    AUDIO.play('win');animate(R.$('fox'),'dance');
    const {W,H}=R.L;
    for(let j=0;j<70;j++){
      let part=document.createElementNS('http://www.w3.org/2000/svg','g');
      part.setAttribute('transform',`translate(${Math.random()*W} -100)`);
      part.innerHTML=`<path fill="${CONFIG.colors[j%7]}" d="${j%2?'M0 0h14v24H0Z':'M-10 7L0 -11L12 7Z'}" style="--dx:${Math.random()*360-180}px;--dy:${H+240}px;animation:fall ${1.5+Math.random()*1.4}s ${Math.random()*.76}s linear forwards"/>`;
      R.$('effects').append(part);setTimeout(()=>part.remove(),3900)
    }
  }
  return {tap,animate,snap,celebrate}
})();
const GAME=(()=>{
  const R=RENDERER,E=ENGINE;
  let pack,keys,idleTimer,speechTimer;
  const KEYS=['easy','normal','hard'],store=window.KPBStorage?.('tangram-silhouette');
  const saved=store?.get('diff');
  const S={level:null,mode:Math.max(0,KEYS.indexOf(saved)),rot:[],placed:[],guides:[],hint:null,modal:null,filter:0,page:0,selected:null,won:false,done:new Set(),history:[]};
  if(S.mode<0)S.mode=0;
  function idle(){
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{if(!S.won&&!S.modal&&!INPUT.busy&&S.selected===null&&S.mode===0&&!S.hint)hint();else idle()},22000)
  }
  function say(lines,duration=4000){
    clearTimeout(speechTimer);S.message=lines;R.figure(S);
    speechTimer=setTimeout(()=>{S.message=null;R.figure(S)},duration)
  }
  function ready(l,example=false){
    clearTimeout(speechTimer);idle();R.$('effects').replaceChildren();
    Object.assign(S,{level:l,placed:example?l.solution.filter(o=>[0,3,4].includes(o.i)):[],rot:Array(7).fill(0),selected:null,hint:null,history:[],modal:null,message:null,won:false,guides:l.solution});
    for(let o of l.solution)S.rot[o.i]=S.mode===0?o.r:Math.floor(Math.random()*E.tables[o.i].length);
    if(!l.allowFlip)S.rot[4]%=2;
    R.draw(S)
  }
  function snapshot(){
    S.history.push({won:S.won,placed:S.placed.slice(),rot:S.rot.slice(),guides:S.guides.slice()});if(S.history.length>80)S.history.shift()
  }
  function undo(){
    if(!S.history.length){say(['還沒有','可以復原的動作']);return}
    Object.assign(S,S.history.pop(),{selected:null,hint:null,message:null});R.$('effects').replaceChildren();R.draw(S,false)
  }
  function reset(){
    let old=S.history;snapshot();ready(S.level);S.history=old;AUDIO.play('remove')
  }
  function select(i){
    if(S.won)return;S.selected=i===S.selected?null:i;if(S.hint&&E.type(S.hint.i)!==E.type(i)){S.hint=null;R.board(S)}R.drawPieces(S);
    if(i===3)say(['正方形不用轉，','直接拖曳就好！'])
  }
  function adjust(act){
    let i=S.selected;if(i===null||i===3)return;
    snapshot();let r=S.rot[i];
    if(i===4)S.rot[i]=act==='flip'?(r+2)%4:(r%2===0?r+1:r-1);
    else S.rot[i]=(r+1)%4;
    if(S.placed.some(o=>o.i===i)){S.placed=S.placed.filter(o=>o.i!==i);updateGuides()}
    if(S.hint&&E.type(S.hint.i)!==E.type(i))S.hint=null;R.draw(S,false);EASTER_EGGS.animate(R.$('pop'+i),'pop');AUDIO.play(act)
  }
  function updateGuides(){
    let result=E.solve(S.level,S.placed);
    S.guides=result.count?[...S.placed,...result.answer]:S.level.solution
  }
  function nearest(i,c,v){
    let mode=CONFIG.modes[S.mode],l=S.level,other=S.placed.filter(o=>o.i!==i),taken=other.reduce((a,b)=>a|b.mask,0n),u=R.L.u;
    let best=null,score=Infinity;
    for(let o of E.options(l,i)){
      if(o.mask&taken)continue;
      if(!mode.auto&&o.r!==S.rot[i]&&!(i===4&&mode.flip&&o.r%2===S.rot[i]%2))continue;
      let center=R.L.project(o.center);
      let dist=Math.min(Math.hypot(...E.sub(c,center)),Math.hypot(...E.sub(v,center))+.055*u)/u;
      if(dist>mode.radius)continue;
      let guided=S.guides.some(p=>p.mask===o.mask&&E.type(p.i)===E.type(i));
      if(!guided&&mode.auto&&!E.solve(l,[...other,{...o,i}]).count)continue;
      let cost=dist+(guided?0:.11)+(o.r!==S.rot[i] ? .035 : 0);
      if(cost<score){best={...o,i};score=cost}
    }
    return best
  }
  function drop(i,o,old,end){
    let sl=R.L.slots[i];
    S.selected=null;S.hint=null;S.message=null;
    if(o||old){
      snapshot();S.placed=S.placed.filter(p=>p.i!==i);
      if(o){S.placed.push(o);S.rot[i]=o.r}
      updateGuides()
    }
    S.won=E.evaluatePlacement(S.level,S.placed).isWin;
    R.draw(S,false);
    if(o){
      AUDIO.play('snap',S.placed.length);EASTER_EGGS.snap(o);
      if(S.won){S.done.add(S.level.id);EASTER_EGGS.celebrate()}
    }else{
      AUDIO.play('remove');
      R.$('piece'+i).animate?.([{transform:`translate(${end[0]}px,${end[1]}px) scale(${R.L.u/sl.size})`,opacity:.65},{transform:`translate(${sl.x}px,${sl.y}px) scale(1)`,opacity:1}],{duration:245,easing:'ease-out'});
      if(!old&&S.mode!==0){S.selected=i;R.drawPieces(S);say(i===4&&S.level.allowFlip?['試試旋轉','或是翻面！']:i===3?['試試別的','空位吧！']:['點一下旋轉，','再試試看！'])}
    }
  }
  function hint(){
    S.modal=null;
    if(S.won){R.draw(S,false);return}
    let sol=E.solve(S.level,S.placed);
    if(!sol.count){
      let remove=S.placed.find(p=>E.solve(S.level,S.placed.filter(q=>q!==p)).count)||S.placed[S.placed.length-1];
      S.selected=remove.i;S.hint=null;R.draw(S,false);say(['把亮起的拼片','先拖出來吧！']);return
    }
    let remaining=S.guides.filter(o=>!S.placed.some(p=>p.mask===o.mask)),next=remaining.find(o=>E.type(o.i)===E.type(S.selected))||remaining[0]||sol.answer[0];
    let i=S.level.ids.find(i=>E.type(i)===E.type(next.i)&&!S.placed.some(o=>o.i===i));
    S.selected=i;S.hint=next;R.draw(S,false);
    say(['把這一塊','放到虛線裡！'],5600)
  }
  function filtered(){return pack.filter(l=>S.filter===0||(S.filter===1?l.name:l.ids.length===[0,0,3,4,5,7][S.filter]))}
  function random(sameCount=false){
    const count=sameCount?S.level.ids.length:0;
    const choose=items=>items[Math.floor(Math.random()*items.length)];
    const pickFromPack=()=>{
      let candidates=pack.filter(l=>l!==S.level&&(!count||l.ids.length===count));
      let fresh=candidates.filter(l=>!S.done.has(l.id));
      ready(choose(fresh.length?fresh:candidates))
    };
    if(count===3)return pickFromPack();
    const t=count===4?1:count===5?2:count===7?choose([3,4]):choose([1,2,3,4]);
    const start=performance.now();
    for(let j=0;j<125&&performance.now()-start<90;j++){
      let l=E.generate(t,Math.floor(Math.random()*2147483645)+1);
      if(!l||Math.max(l.box.w,l.box.h)>2*Math.min(l.box.w,l.box.h))continue;
      let k=E.canonicalKeyD4(l);
      if(keys.has(k)||E.countSolutions(l,2)!==1||!E.evaluatePlacement(l,l.solution).isWin)continue;
      l.key=k;l.id=pack.length;keys.add(k);pack.push(l);return ready(l)
    }
    pickFromPack()
  }
  function press(act,el){
    idle();
    if(['fox','bird','spark'].includes(act)){EASTER_EGGS.tap(act,el);return}
    if(['rotate','flip'].includes(act)){adjust(act);return}
    if(act!=='clear'&&act!=='sound')AUDIO.play('tap');
    if(act==='diff'){if(window.KPBDiffPicker)KPBDiffPicker.open();return}
    if(act.startsWith('mode'))return;
    if(act.startsWith('filter')){S.filter=+act.slice(6);S.page=0;R.dialog(S);return}
    if(act.startsWith('choose')){ready(pack[+act.slice(6)]);return}
    switch(act){
      case 'prev':case 'more':{let n=Math.ceil(filtered().length/12);S.page=(S.page+(act==='prev'?-1:1)+n)%n;R.dialog(S);break}
      case 'help':case 'gallery':S.modal=act;R.dialog(S);break;
      case 'close':S.modal=null;R.dialog(S);break;
      case 'sound':AUDIO.toggle();R.draw(S);break;
      case 'shuffle':random();break;
      case 'next':random();break;
      case 'hint':hint();break;
      case 'undo':undo();break;
      case 'clear':S.selected=null;S.hint=null;R.draw(S,false);break
    }
  }
  function setDiff(key){
    let m=KEYS.indexOf(key);if(m<0||m===S.mode)return;
    if(S.mode===0&&m!==0)for(let i of S.level.ids){if(!S.placed.some(o=>o.i===i))S.rot[i]=(S.rot[i]+1)%(i===4&&!S.level.allowFlip?2:E.tables[i].length)}
    S.mode=m;S.selected=null;S.hint=null;store?.set('diff',key);
    if(m===0)for(let o of S.level.solution)if(!S.placed.some(p=>p.i===o.i))S.rot[o.i]=o.r;
    R.draw(S);say([['我會幫你','轉好方向！'],['點選拼片，','自己轉方向！'],['藏起分隔線，','挑戰自己吧！']][m]);
    if(window.KPBDiffPicker)KPBDiffPicker.refresh()
  }
  function start(levels){
    pack=levels;keys=new Set(pack.map(l=>l.key));pack.forEach((l,j)=>l.id=j);R.init();
    if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[S.mode],setDiff});
    random();INPUT.bind()
  }
  return {start,S,filtered,press,drop,nearest,select,reset,say,idle,setDiff}
})();
const SELF_CHECK=(()=>{
  const begin=performance.now(),LEVEL_PACK=ENGINE.generateVerifiedPack(106);
  let passed=true;
  function verify(ok,what){console.assert(ok,what);if(!ok)passed=false}
  verify(LEVEL_PACK.length>=100,'題目數量');
  verify(new Set(LEVEL_PACK.map(l=>l.key)).size===LEVEL_PACK.length,'D4 去重');
  for(let l of LEVEL_PACK){
    const r=ENGINE.evaluatePlacement(l,l.solution);
    verify(r.isWin&&r.coveragePct===100&&!r.overlap&&!r.outOfBounds,'覆蓋檢查');
    verify(l.name?ENGINE.countSolutions(l)>0:ENGINE.countSolutions(l)===1,'解答檢查')
  }
  console.log('七巧剪影拼圖 | '+LEVEL_PACK.length+' 款 | '+Math.round(performance.now()-begin)+' ms | '+(passed?'PASS':'FAIL'));
  GAME.start(LEVEL_PACK);
  return {LEVEL_PACK,passed}
})();
