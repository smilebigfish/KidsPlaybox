'use strict';
// 1. CONFIG
const CONFIG=Object.freeze({
  chapters:['晨光草地','櫻花小徑','湖畔森林','楓葉山丘','星光樹林'],pageSize:6,
  width:1600,height:900,holdMs:800,swapMs:560,snapMs:320,extra:14,
  paper:'#FAF5EA',ink:'#4A3525',red:'#D64545',redShade:'#B83232',gold:'#F2B705',light:'#F9D976',
  meadow:['#88B064','#759D54','#A3C67C'],bark:['#B08454','#8C6239','#5E4026'],
  species:['藍知更鳥','紅雀','綠繡眼','金絲雀','橙胸知更鳥','紫鷦鷯','長尾山雀'],
  // crown, shadow, wing, deep feather, breast, bib, highlight
  plumage:[
    ['#63b8ed','#347cbb','#398ac9','#245487','#fff6d8','#f5ad6f','#bdeafa'],
    ['#fc6848','#d53328','#de3c2e','#92251f','#ff9461','#f65236','#ffc18c'],
    ['#b4d857','#76a842','#80af3a','#3e7134','#fff5bc','#f2df62','#e5f691'],
    ['#ffe863','#f7b52a','#ffc634','#ce7d1c','#fff4ae','#ffe068','#fffbb0'],
    ['#bd885d','#8e5939','#99623a','#66412c','#fff4d4','#ff913a','#f2bf84'],
    ['#c197e9','#9063bb','#996bc6','#684696','#ffe0ef','#e7ade1','#edd1ff'],
    ['#8cd5cf','#419b9d','#398c95','#266773','#fff8eb','#ffd1b2','#c9f7e8']
  ]
});
// 2. PRESETS — the list order also supplies each stump's stable ID.
const PRESETS=(()=>{
  function stage(key,scale,coords,types,initialAssignment,edges,expectedCrossings,minRange){
    return {key,scale,stumps:coords.map(([x,y],id)=>({x,y,id})),
      birds:types.map((type,id)=>({id,type,color:CONFIG.plumage[type][0],species:CONFIG.species[type]})),
      initialAssignment,edges,expectedCrossings,minRange};
  }
  return [
    stage('first',1.17,[[268,595],[620,315],[1107,435],[881,750]],[2,0,1,3],
      [0,1,2,3],[[0,1],[0,2],[0,3],[1,2],[1,3]],1,[1,1]),
    stage('orchard',1.04,[[251,516],[638,302],[1097,399],[972,748],[411,748]],[4,0,1,5,2],
      [0,1,2,3,4],[[0,1],[0,2],[0,4],[1,3],[2,3],[2,4]],2,[1,2]),
    stage('hollow',.95,[[236,490],[558,347],[904,301],[1110,551],[859,766],[363,741]],[0,3,5,2,1],
      [-1,0,1,2,3,4],[[0,1],[0,2],[0,3],[0,4],[1,2],[1,4],[3,4]],2,[2,2]),
    stage('hexagon',.94,[[236,514],[552,340],[932,281],[1151,509],[929,751],[443,753]],[3,5,0,2,1,4],
      [0,1,2,3,4,5],[[0,1],[0,5],[1,2],[1,3],[1,4],[2,4],[2,5],[3,4]],3,[2,2]),
    stage('grove',.91,[[238,493],[607,293],[996,289],[1125,511],[931,760],[395,756],[704,555]],[4,0,1,3,2,5],
      [0,1,2,-1,3,4,5],[[0,1],[0,2],[0,3],[0,4],[1,4],[1,5],[2,3],[2,5],[4,5]],4,[2,3]),
    stage('family',.89,[[241,508],[557,303],[973,281],[1132,507],[927,759],[423,754],[675,510]],[2,0,1,5,3,4,6],
      [0,1,2,3,4,5,6],[[0,4],[0,5],[1,2],[1,3],[1,6],[2,3],[2,6],[3,5],[4,5],[4,6],[5,6]],4,[3,3]),
    stage('petal1',0.92,[[231,520],[574,312],[1012,317],[1132,656],[712,761],[342,741]],[0,3,2,4,1,6],
      [0,1,2,3,4,5],[[0,2],[0,5],[1,3],[1,5],[2,3],[2,4],[3,4]],3,[2,2]),
    stage('petal2',0.92,[[265,476],[672,282],[1097,447],[922,755],[428,740],[604,532]],[0,2,5,6,4],
      [-1,0,1,2,3,4],[[0,1],[0,2],[0,4],[1,2],[1,3],[1,4],[2,4],[3,4]],3,[2,2]),
    stage('petal3',0.92,[[267,619],[564,335],[1098,330],[850,746],[517,764],[849,525]],[4,3,2,6,0,5],
      [0,1,2,3,4,5],[[0,2],[0,4],[1,3],[1,4],[1,5],[2,3],[2,5],[3,5]],3,[2,2]),
    stage('petal4',0.92,[[242,470],[583,307],[1087,372],[969,752],[526,745],[803,503]],[0,4,2,3,6],
      [0,1,2,-1,3,4],[[0,1],[0,2],[0,3],[1,3],[1,4],[2,4],[3,4]],2,[2,2]),
    stage('petal5',0.92,[[241,505],[637,283],[923,337],[1140,532],[884,760],[400,758]],[0,2,3,6,5,1],
      [0,1,2,3,4,5],[[0,2],[0,3],[0,5],[1,3],[1,5],[2,4],[4,5]],5,[3,3]),
    stage('petal6',0.83,[[237,549],[547,325],[844,285],[1143,450],[1040,736],[676,765],[333,749]],[6,2,1,5,0,3,4],
      [0,1,2,3,4,5,6],[[0,1],[0,3],[0,6],[1,5],[1,6],[2,3],[2,4],[2,5],[4,5]],4,[3,3]),
    stage('brook1',0.865,[[253,507],[565,275],[988,306],[1133,594],[858,740],[425,772],[657,522]],[0,2,5,1,6,3],
      [0,1,2,3,4,5,-1],[[0,2],[1,3],[1,5],[2,3],[2,4],[2,5],[3,4],[4,5]],4,[3,3]),
    stage('brook2',0.865,[[274,491],[697,284],[1089,424],[1135,729],[770,751],[366,741],[559,484]],[6,4,2,5,1,3],
      [0,1,2,3,-1,4,5],[[0,3],[0,4],[1,2],[1,3],[1,5],[2,3],[2,4],[2,5],[4,5]],4,[3,3]),
    stage('brook3',0.865,[[238,460],[565,330],[1036,272],[1134,545],[1009,769],[478,752],[696,544]],[0,2,3,6,4,5,1],
      [0,1,2,3,4,5,6],[[0,1],[0,5],[0,6],[1,3],[1,5],[2,3],[2,4],[2,6],[3,4],[5,6]],3,[3,3]),
    stage('brook4',0.865,[[244,584],[588,313],[1061,280],[1137,594],[880,749],[474,715],[803,523]],[0,6,4,3,5,1],
      [0,1,2,3,4,5,-1],[[0,1],[0,2],[0,5],[1,3],[1,4],[1,5],[2,4],[3,4],[4,5]],4,[3,3]),
    stage('brook5',0.865,[[243,485],[599,331],[1072,283],[1121,687],[801,745],[313,737],[757,527]],[2,5,4,1,6,3,0],
      [0,1,2,3,4,5,6],[[0,4],[0,6],[1,5],[1,6],[2,3],[2,4],[3,4],[3,6],[4,5],[5,6]],4,[3,3]),
    stage('brook6',0.865,[[254,500],[614,311],[963,300],[1135,719],[819,743],[332,756],[550,510]],[0,1,4,6,2,3,5],
      [0,1,2,3,4,5,6],[[0,4],[0,5],[1,2],[1,3],[1,4],[1,6],[2,4],[2,6],[3,4],[4,6],[5,6]],4,[4,4]),
    stage('maple1',0.865,[[243,524],[580,280],[1035,319],[1132,757],[431,744],[607,507],[877,557]],[0,4,6,5,2,1],
      [0,1,2,3,4,5,-1],[[0,1],[0,3],[0,4],[1,5],[2,3],[2,4],[3,5],[4,5]],3,[3,3]),
    stage('maple2',0.865,[[267,503],[611,314],[1056,291],[1076,746],[529,756],[835,502],[330,744]],[0,4,2,6,5,1,3],
      [0,1,2,3,4,5,6],[[0,2],[0,3],[0,5],[0,6],[1,5],[1,6],[2,3],[2,5],[4,5],[4,6]],5,[4,4]),
    stage('maple3',0.865,[[228,470],[550,286],[990,309],[1115,569],[916,762],[347,719],[585,535]],[2,3,0,4,6,1],
      [0,1,2,3,4,5,-1],[[0,1],[0,2],[0,5],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]],3,[4,4]),
    stage('maple4',0.85,[[224,494],[574,273],[1071,302],[1059,746],[344,758],[489,494],[799,531]],[2,5,6,4,3,1,0],
      [0,1,2,3,4,5,6],[[0,3],[0,4],[0,5],[1,2],[1,5],[2,3],[2,6],[3,5],[3,6],[4,5],[4,6]],3,[4,4]),
    stage('maple5',0.865,[[224,470],[595,288],[1033,286],[1121,742],[273,755],[762,734],[569,496]],[4,3,2,5,6,1],
      [0,1,2,3,4,5,-1],[[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,3],[2,4],[2,5],[3,5]],5,[4,4]),
    stage('maple6',0.865,[[226,517],[592,304],[1019,321],[1131,628],[767,742],[394,750],[524,553]],[2,5,6,3,0,1],
      [0,1,2,3,4,5,-1],[[0,1],[0,2],[0,5],[1,2],[1,3],[1,4],[2,3],[2,4],[2,5],[3,4]],5,[4,4]),
    stage('moon1',0.865,[[227,504],[576,302],[1056,299],[1106,683],[711,767],[281,742],[817,501]],[4,5,2,1,0,3,6],
      [0,1,2,3,4,5,6],[[0,4],[0,5],[0,6],[1,4],[1,5],[2,3],[2,6],[3,6],[4,5],[4,6],[5,6]],5,[4,4]),
    stage('moon2',0.865,[[250,463],[568,270],[944,285],[1134,579],[866,753],[364,709],[700,516]],[2,4,0,6,5,1],
      [0,1,2,3,4,5,-1],[[0,1],[0,2],[0,4],[0,5],[1,3],[2,3],[2,4],[2,5],[4,5]],4,[4,4]),
    stage('moon3',0.865,[[222,500],[550,272],[1012,315],[1117,667],[714,731],[245,755],[806,521]],[0,5,2,4,6,3,1],
      [0,1,2,3,4,5,6],[[0,1],[0,2],[0,5],[0,6],[1,4],[1,5],[1,6],[2,3],[3,6],[4,5],[4,6]],5,[5,5]),
    stage('moon4',0.865,[[221,474],[545,277],[976,330],[1115,750],[621,735],[304,757],[675,497]],[0,1,2,4,6,5],
      [0,1,-1,2,3,4,5],[[0,3],[0,4],[0,5],[1,3],[1,4],[1,5],[2,3],[2,5],[3,4],[3,5],[4,5]],5,[5,5]),
    stage('moon5',0.865,[[253,477],[634,303],[1049,279],[1124,746],[739,733],[275,742],[825,496]],[4,2,5,6,0,3,1],
      [0,1,2,3,4,5,6],[[0,2],[0,4],[0,5],[0,6],[1,5],[1,6],[2,3],[3,4],[4,5],[4,6],[5,6]],5,[5,5]),
    stage('moon6',0.835,[[232,522],[562,282],[1033,304],[1122,749],[692,733],[263,741],[775,514]],[0,6,1,3,4,5,2],
      [0,1,2,3,4,5,6],[[0,1],[0,2],[0,4],[0,6],[1,2],[1,4],[1,5],[1,6],[2,6],[3,4],[3,6],[4,6]],6,[6,6])
  ];
})();

// 2b. GENERATOR — after the 30 drawn levels, endless random puzzles per difficulty.
// Birds start on stumps 0..n-1 in an order where no strings cross; the shuffle must be untanglable.
const DIFFS={easy:{label:'簡單',birds:[4,5],edges:[4,6],swaps:[1,2]},normal:{label:'普通',birds:[5,6],edges:[6,8],swaps:[2,3]},hard:{label:'困難',birds:[6,7],edges:[8,11],swaps:[3,5]}};
const GENERATOR=(()=>{
  const between=([a,b])=>a+Math.floor(Math.random()*(b-a+1));
  const shuffled=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function stumps(n){
    for(let t=0;t<300;t++){
      const pts=[];
      while(pts.length<n){
        const p={x:250+Math.random()*880,y:290+Math.random()*470};
        if(pts.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>215))pts.push(p);
      }
      if(pts.length===n)return pts.map(({x,y},id)=>({x:Math.round(x),y:Math.round(y),id}));
    }
    return null;
  }
  function make(diff){
    const D=DIFFS[diff];
    for(let t=0;t<300;t++){
      const n=between(D.birds),pts=stumps(n);if(!pts)continue;
      const all=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)all.push([i,j]);
      const edges=[],want=between(D.edges);
      for(const e of shuffled(all)){
        if(edges.length>=want)break;
        if(edges.every(([a,b])=>!ENGINE.segmentsIntersect(pts[e[0]],pts[e[1]],pts[a],pts[b])))edges.push(e);
      }
      if(edges.length<D.edges[0]||new Set(edges.flat()).size<n)continue;
      const types=shuffled([0,1,2,3,4,5,6]).slice(0,n);
      const preset={key:'gen-'+diff,scale:n>6?.86:.92,stumps:pts,
        birds:types.map((type,id)=>({id,type,color:CONFIG.plumage[type][0],species:CONFIG.species[type]})),
        initialAssignment:[...Array(n).keys()],edges,expectedCrossings:0,minRange:[0,0]};
      for(let k=0;k<80;k++){
        const a=shuffled(preset.initialAssignment),crossings=ENGINE.evaluateBoard(preset,a).crossings;
        if(!crossings)continue;
        const m=ENGINE.findMinSwapsToUntangle(preset,a);
        if(m>=D.swaps[0]&&m<=D.swaps[1])return {...preset,initialAssignment:a,expectedCrossings:crossings,minRange:[m,m]};
      }
    }
    return PRESETS[0]; // ponytail: 300 tries never failed in testing; the fallback only avoids a blank board
  }
  return {make};
})();

// 3. ENGINE — operations on geometry and permutations, independent of the UI.
const ENGINE=(()=>{
  const same=(a,b)=>a.x===b.x && a.y===b.y;
  const ccw=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const on=(a,b,p)=>p.x>=Math.min(a.x,b.x)&&p.x<=Math.max(a.x,b.x)&&p.y>=Math.min(a.y,b.y)&&p.y<=Math.max(a.y,b.y);
  function segmentsIntersect(a,b,c,d){
    if(same(a,c)||same(a,d)||same(b,c)||same(b,d)||same(a,b)||same(c,d)) return false;
    const p=ccw(a,b,c),q=ccw(a,b,d),r=ccw(c,d,a),s=ccw(c,d,b);
    if(p===0&&on(a,b,c)||q===0&&on(a,b,d)||r===0&&on(c,d,a)||s===0&&on(c,d,b)) return true;
    return ((p<0&&q>0)||(p>0&&q<0)) && ((r<0&&s>0)||(r>0&&s<0));
  }
  function getIntersectionPoint(a,b,c,d){
    if(!segmentsIntersect(a,b,c,d))return null;
    const u=ccw(c,d,a),v=ccw(c,d,b);
    if(u===v){
      // The midpoint of the common interval is unique even for vertical overlaps.
      return {x:(Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x))+Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x)))/2,
              y:(Math.max(Math.min(a.y,b.y),Math.min(c.y,d.y))+Math.min(Math.max(a.y,b.y),Math.max(c.y,d.y)))/2};
    }
    const t=u/(u-v);
    return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)};
  }
  function positions(preset,assignment){
    const pts=[];
    assignment.forEach((id,i)=>{if(id!==-1)pts[id]=preset.stumps[i]});
    return pts;
  }
  function evaluateBoard(preset,assignment,coords=positions(preset,assignment)){
    const intersectingEdgeIndices=new Set(), crossingPoints=[],edges=preset.edges;
    for(let i=0;i<edges.length;i++){
      const [a,b]=edges[i];
      for(let j=0;j<i;j++){
        const [c,d]=edges[j];
        if(a===c||a===d||b===c||b===d)continue;
        const p=getIntersectionPoint(coords[a],coords[b],coords[c],coords[d]);
        if(p){intersectingEdgeIndices.add(i);intersectingEdgeIndices.add(j);crossingPoints.push(p)}
      }
    }
    return {crossings:crossingPoints.length,intersectingEdgeSet:intersectingEdgeIndices,intersectingEdgeIndices,crossingPoints,isWin:crossingPoints.length===0};
  }
  function swapped(a,i,j){
    const b=a.slice(); b[i]=a[j]; b[j]=a[i]; return b;
  }
  function shortestPath(preset,from=preset.initialAssignment){
    if(evaluateBoard(preset,from).isWin)return [];
    // Fixed stump geometry lets every BFS node use the same segment conflict table.
    const n=from.length,at=new Uint8Array(n),segment=new Uint8Array(n*n),lines=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      segment[i*n+j]=segment[j*n+i]=lines.length;
      lines.push([preset.stumps[i],preset.stumps[j]]);
    }
    const conflict=lines.map(([p,q])=>lines.reduce((m,[r,s],i)=>segmentsIntersect(p,q,r,s)?m|(1<<i):m,0));
    function clear(b){
      for(let i=0;i<n;i++)if(b[i]>=0)at[b[i]]=i;
      let active=0;
      for(const [u,v] of preset.edges){
        const line=segment[at[u]*n+at[v]];
        if(conflict[line]&active)return false;
        active|=1<<line;
      }
      return true;
    }
    // For equally short solutions, prefer the first swap leaving the fewest knots.
    const key=a=>String.fromCharCode(...a);
    const queue=[],seen=new Set([key(from)]);
    for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++){
      const a=swapped(from,i,j),test=evaluateBoard(preset,a);
      if(test.isWin)return [[i,j]];
      queue.push({a,move:[i,j],prev:null,score:test.crossings});
      seen.add(key(a));
    }
    queue.sort((x,y)=>x.score-y.score);
    for(let h=0;h<queue.length;h++){
      const node=queue[h];
      for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++){
        const a=swapped(node.a,i,j),k=key(a);
        if(seen.has(k))continue;
        seen.add(k);
        if(clear(a)){
          const path=[[i,j]];
          for(let t=node;t;t=t.prev)path.push(t.move);
          return path.reverse();
        }
        queue.push({a,move:[i,j],prev:node});
      }
    }
    return null;
  }
  function findMinSwapsToUntangle(preset,from=preset.initialAssignment){
    return shortestPath(preset,from)?.length??Infinity;
  }
  return Object.freeze({ccw,segmentsIntersect,getIntersectionPoint,positions,evaluateBoard,swapped,shortestPath,findMinSwapsToUntangle});
})();
// 4. AUDIO — all sounds are synthesized locally.
const AUDIO=(()=>{
  let ctx,bus,buffer,enabled=true;
  function unlock(){
    try{
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC)return;
        ctx=new AC();bus=ctx.createGain();bus.gain.value=enabled?.36:0;bus.connect(ctx.destination);
        buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.4),ctx.sampleRate);
        const data=buffer.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{ctx=null}
  }
  function tone(a,b,d,v=.18,delay=0,type='sine',attack=.013){
    if(!ctx||!enabled)return;
    const start=ctx.currentTime+delay,o=ctx.createOscillator(),gain=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(a,start);o.frequency.exponentialRampToValueAtTime(b,start+d*.79);
    gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(v,start+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,start+d);
    o.connect(gain);gain.connect(bus);o.start(start);o.stop(start+d+.03);
  }
  function air(freq,delay=.01,d=.25){
    if(!ctx||!enabled)return;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay;
    src.buffer=buffer;filter.type='bandpass';filter.frequency.setValueAtTime(freq,t);
    filter.frequency.exponentialRampToValueAtTime(freq*.36,t+d);filter.Q.value=1.2;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.049);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    src.connect(filter);filter.connect(g);g.connect(bus);src.start(t);src.stop(t+d+.02);
  }
  function mallet(f,t=0){
    tone(f,f*.996,.64,.29,t,'sine',.004);tone(f*3.97,f*3.93,.103,.054,t,'sine',.003);
    tone(f*2,f*2,.14,.042,t,'triangle',.005);
  }
  function bird(i){
    const notes=[659.25,784,880,1046.5,1174.66,1318.51,1567.98,1760,2093];
    const f=notes[[3,2,1,5,0,4,6][i]],song=[[3,5],[3,2,1],[1,2,3],[5,6,5],[2,0],[4,6,5],[8,7,6]][i].map(n=>notes[n]/f);
    song.forEach((m,j)=>{tone(f*m*.9,f*m,.205,.128,j*.105,'sine',.033);tone(f*m*1.8,f*m*2,.15,.021,j*.105)});
  }
  function owl(){[0,.31].forEach((t,i)=>{tone(393-i*52,285-i*35,.49,.27,t,'sine',.075);tone(795-i*98,570-i*66,.28,.045,t,'sine',.057)})}
  return {unlock,bird,owl,pluck:(f=440)=>{tone(f*1.18,f,.3,.17,0,'triangle');tone(f*2,f*1.98,.15,.05)},
    clear:()=>{mallet(880);mallet(1318.5,.105)},swap:()=>{air(1700);tone(280,660,.27,.094,0,'sine',.04)},
    basket:()=>{air(4100,0,.23);tone(370,600,.18,.14,0,'triangle');mallet(523,.12)},
    win:()=>[523.25,659.25,784,1046.5,1318.5,1568].forEach((f,i)=>mallet(f,i*.112)),
    toggle(){enabled=!enabled;if(bus)bus.gain.setTargetAtTime(enabled?.36:0,ctx.currentTime,.01);if(enabled)mallet(659)},
    get enabled(){return enabled}};
})();

// 5. RENDERER — vector paper pieces, background, play field, and wooden instruments.
const RENDERER=(()=>{
  const $=id=>document.getElementById(id),svg=$('forest'),brown=CONFIG.ink,edge='#5c371f',rim='#8d5529';
  const G=(t,s,a='')=>`<g transform="${t}" ${a}>${s}</g>`,T=(x,y,s=1,r=0)=>`translate(${x} ${y}) rotate(${r}) scale(${s})`;
  const P=(d,f='none',s='none',w=2,a='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
  const E=(x,y,rx,ry,f,s='none',w=2,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
  const C=(x,y,r,f,s='none',w=2,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
  const R=(x,y,w,h,r,f,s='none',sw=2,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${a}/>`;
  const U=(name,x=0,y=0,s=1,r=0,extra='')=>`<use href="#${name}" transform="${T(x,y,s,r)}" ${extra}/>`;
  const label=(x,y,txt,size,color='#4c2c18',weight=1.3,attrs='')=>`<text x="${x}" y="${y}" style="font-size:${size}px;fill:${color};stroke:${color};stroke-width:${weight}px" ${attrs}>${txt}</text>`;
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),fill=id=>`url(#${id})`;
  const def=(id,content)=>`<g id="${id}">${content}</g>`;
  const btn=(id,name,extra='')=>`role="button" tabindex="0" data-act="${id}" aria-label="${name}" ${extra}`;
  const hit=(x,y,rx,ry=rx)=>E(x,y,rx+CONFIG.extra,ry+CONFIG.extra,'transparent','none',0,'class="hit"');
  const hitBox=(x,y,w,h,r)=>R(x-14,y-14,w+28,h+28,r+14,'transparent','none',0,'class="hit"');
  const glow=(x,y,s)=>U('lightspot',x,y,s);
  function grad(id,colors,rad=false,hor=false){
    const tag=rad?'radialGradient':'linearGradient';
    return `<${tag} id="${id}" ${rad?'cx="48%" cy="44%" r="60%"':hor?'x2="100%" y2="0%"':'x2="0%" y2="100%"'}>${colors.map((v,i)=>`<stop offset="${100*i/(colors.length-1)}%" stop-color="${v.split('/')[0]}" stop-opacity="${v.split('/')[1]??1}"/>`).join('')}</${tag}>`;
  }
  let seed=91;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const ink=(d,w=2,c=edge)=>P(d,'none',c,w);
  function die(d,f,sw=3.5,wide=8){
    return G('translate(0 6)',P(d,'#9d6137',edge,wide+sw+2))+P(d,'#f8d69b',edge,wide+sw+2)+P(d,'#ffebbc','#ffdea2',wide+sw-1)+P(d,f,brown,sw);
  }
  function gradients(){
    return grad('sky',['#f9efd9','#fff9ec','#fff4db','#f7efa9'])+
      grad('field',['#e4e892','#c5d778','#9cbe5a'])+grad('lawn',['#fff2bc','#eced9e','#d4df82','#c8d470'],true)+
      grad('moss',['#b6d757','#8daf49','#59823c'])+grad('leafy',['#b8d362','#8db34f','#507d40'])+
      grad('shadeLeaf',['#82ae52','#538647','#335e3f'])+grad('paleLeaf',['#d4e379','#97ba55','#7fa947'])+
      grad('seal',['#fff8dc','#ffedbd','#f4cd8d'])+grad('scroll',['#ffefcb','#ffedc4','#f4d49c'])+
      grad('honey',['#ffed92','#ffc63a','#e8981c'])+grad('oak',['#996039','#d39451','#f3c17e','#bf753d','#87502d'],false,true)+
      grad('trunk',['#875235','#af7142','#ce9557','#aa6e3f','#865231','#6a402a'],false,true)+
      grad('facewood',['#e4ab66','#f8d598','#ffdfae'])+grad('scarf',['#b4d057','#82ae42','#4e813b'])+
      grad('owlFeathers',['#d59754','#b7743e','#814a2d'])+grad('snow',['#fffbe9','#fdf3d4','#f1c278'])+
      grad('halo',['#fffed8/.92','#fff4a5/.68','#ffe772/.03','#ffe66a/0'],true)+grad('woodrim',['#e9b474','#c07b40','#935228'])+
      grad('yarnRed',['#ff8e65','#ef4b3a','#bf2e2c'])+grad('deepRed',['#f45c40','#ca3027','#952727'])+
      grad('yarnGold',['#fff3a0','#f7c53c','#ea9919'])+grad('yarnGreen',['#9cdccd','#48a798','#357e7f'])+
      grad('rope0',['#ffc68a','#ff7360','#e84638','#b62424','#882121'])+grad('rope1',['#fff3ab','#ffe576','#ffcf32','#f8b822','#c97a16'])+
      grad('groundshade',['#75532f/.35','#866632/.18','#8d672b/0'],true)+
      CONFIG.plumage.map((c,i)=>grad('plume'+i,[c[6],c[0],c[0],c[1]])+grad('wing'+i,[c[0],c[2],c[3]])+grad('breast'+i,[c[5],c[4],c[4]])).join('')+
      `<filter id="tooth" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch" seed="14"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <filter id="soft" x="-35%" y="-35%" width="174%" height="190%"><feDropShadow dx="1" dy="6" stdDeviation="4" flood-color="#60341b" flood-opacity=".29"/></filter>
      <filter id="shade" x="-35%" y="-50%" width="180%" height="210%"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-color="#46200c" flood-opacity=".3"/></filter>`;
  }
  function nature(){
    const blade='M0 0 Q-23 -27 -3 -58 Q21 -36 0 0Z';
    const sprig=ink('M0 0 Q-2 -64 2 -118',4,'#5c552d')+rep(7,i=>U(i%3===0?'bud':'leaf',0,-14-i*15,.7-i*.026,i===6?2:(i%2?-56:58)));
    const bush='M-109 36 Q-145 12 -114 -4 Q-125 -46 -85 -41 Q-84 -69 -49 -61 C-36 -98 9 -88 13 -67 Q51 -89 65 -49 Q110 -59 105 -18 Q145 -10 114 23 Q92 49 69 40 Q46 58 22 39 Q-7 58 -35 41 Q-70 61 -87 36 Q-100 44 -109 36Z';
    const shroom=P('M-8 -33 Q-9 -17 -14 -8 Q-16 3 0 3 Q16 3 14 -7 Q9 -21 10 -34Z',fill('snow'),edge,3)+
      P('M-11 -29 L-9 -16 Q5 -14 11 -17 L9 -29Z','#bb7340', 'none',0,'opacity=".5"')+
      P('M-35 -27 Q-27 -58 -6 -62 Q15 -68 36 -32 Q43 -18 12 -20 Q-43 -14 -35 -27Z',fill('yarnRed'),edge,3.6)+
      ink('M-28 -32 Q-13 -59 2 -55',3,'#ffb075')+E(-15,-38,6,5,'#fff2cb')+E(3,-51,5,4,'#fff8df')+E(17,-33,8,6,'#ffebc8')+E(-2,-27,3,2,'#fff2cb');
    const star='M-6 -22 Q0 -34 6 -22 L12 -12 L24 -10 Q36 -8 27 2 L18 11 L20 24 Q21 34 10 29 L0 23 L-12 29 Q-23 33 -21 21 L-18 10 L-28 1 Q-36 -8 -24 -10 L-12 -12Z';
    const shine='M0 -16 C2 -6 4 -2 13 0 C4 2 2 5 0 16 C-2 5 -4 2 -13 0 C-5 -2 -2 -5 0 -16Z';
    const butterfly=P('M-2 -3 Q-29 -38 -33 -15 Q-35 2 -16 6 Q-30 23 -11 20 Q-3 19 0 6 Q6 23 18 18 Q29 13 17 4 Q36 -3 31 -20 Q26 -34 1 -4Z',fill('honey'),'#87522e',2.8)+
      P('M-4 -4 Q-21 -26 -26 -17 Q-27 -5 -4 -4M3 -4 Q22 -27 24 -17 Q26 -7 3 -4','#fff5a1')+
      ink('M-8 -16 Q1 -12 0 -4 Q3 -15 10 -18',2.1)+E(0,1,3.4,11,'#744721')+C(-13,11,3,'#e57937')+C(12,9,3,'#e57937');
    return def('lightspot',C(0,0,32,fill('halo')))+def('spark',glow(0,0,1.1)+P(shine,'#fffdef','#ffda6c',1.4))+
      def('littleStar',die(star,fill('honey'),3,7)+P('M-22 -5 L-9 -8 L0 -23 L4 -12 L-10 -1 L-15 2Z','#fff2a3')+ink('M-14 21 L0 14 L14 21',2.5,'#e29526'))+
      def('leaf',P(blade,fill('leafy'),'#51542b',2.8)+P('M0 -4 Q5 -26 -3 -54 Q-15 -26 0 -4Z','#c4db66','none',1,'opacity=".65"')+ink('M0 1 Q-5 -24 -2 -46 M-2 -14 L6 -26 M-2 -22 L-9 -31',1.9,'#526332'))+
      def('bud',P(blade,fill('paleLeaf'),'#62642e',2.5)+ink('M0 2 Q-6 -28 -2 -47',2,'#6a7e36'))+
      def('fern',sprig)+def('mushroom',shroom)+def('flutter',butterfly)+
      def('grass',P('M-23 2 Q-26 -9 -32 -17 Q-18 -17 -13 -7 Q-15 -22 -12 -30 Q-4 -28 0 -9 Q4 -24 16 -29 Q11 -17 11 -10 Q18 -16 29 -15 Q21 -10 19 1',fill('leafy'),'#5a642c',2.4)+ink('M-8 1 L-10 -12 M3 1 L9 -12',1.8,'#c0dc61'))+
      def('grass2',P('M-14 0 Q-26 -23 -19 -19 Q-12 -15 -9 -1M-5 -1 Q-10 -34 -2 -31 Q3 -31 -1 0M4 -2 Q14 -22 18 -19 Q20 -14 8 0Z','#769637'))+
      ['shadeLeaf','leafy','paleLeaf'].map((c,i)=>def('bush'+i,P(bush,fill(c),['#42572e','#607336','#8e9d45'][i],2.5)+
        P('M-113 -11 Q-125 -43 -83 -38 Q-83 -67 -48 -58 C-33 -98 8 -81 12 -64 Q54 -85 62 -45 Q101 -50 99 -23 Q87 -43 60 -34 Q51 -67 16 -51 Q-28 -79 -42 -44 Q-69 -52 -74 -24 Q-93 -31 -113 -11Z','#fff8ac','none',1,'opacity=".26"')+
        rep(26,j=>{
          const x=(rand()-.5)*180,y=rand()*59-38;
          return E(x,y,rand()*4+1,rand()*2+1,j%3?'#fcf893':'#304e25','none',0,`opacity=".24" transform="rotate(${j%2?32:-24} ${x} ${y})"`);
        })+ink('M-52 -25 q11 1 13 10 q1 -8 10 -12 M42 6 q8 -2 13 5 q2 -8 11 -10',2.3,'#4b6729aa'))).join('')+
      ['#fff9dc','#ffc250','#ff9973'].map((c,j)=>def('daisy'+j,rep(8,i=>G(`rotate(${i*45})`,E(0,-11,5.6,10,c,'#845c2d',1.55)))+C(0,0,7.6,'#ee9f25','#84592b',1.7)+E(-1,-2,5.5,3.6,'#ffdf59')+C(-2,-3,1.7,'#fffaad'))).join('');
  }
  function tree(right){
    const trunk='M-90 90 Q55 103 65 233 C74 288 161 277 244 170 L287 196 Q213 284 177 308 Q119 350 60 341 C-13 466 72 754 171 780 Q124 790 103 779 L166 829 Q107 820 50 795 L-78 822Z';
    const b=P(trunk,fill('trunk'),edge,5.2)+
      P('M-48 157 Q32 168 42 260 Q86 326 169 287 Q116 331 49 329 Q10 451 28 628 Q-31 525 -48 157Z','#804728')+
      ink('M36 728 C23 633 56 621 26 500 Q10 392 52 305 M76 741 Q26 568 47 534 M96 773 L52 736 M114 770 Q75 741 62 665 M26 302 Q19 213 -7 190 M88 332 Q200 302 246 224 M143 289 Q183 269 214 226',4,'#774627')+
      ink('M63 669 Q33 498 51 411 M34 430 L32 468 M123 769 Q94 757 78 706 M60 287 Q100 313 128 300',4.2,'#e6ab65')+
      E(22,583,18,47,'#a6673a','#754427',3)+E(22,582,9,27,'#704127')+
      G('translate(46 417) rotate(70)',U('fern',0,0,.69))+U('bush0',54,776,1.03)+U('bush1',112,804,.76);
    const crown=U('bush0',74,155,1.63)+U('bush0',213,117,1.08)+U('bush1',314,65,1.31)+U('bush1',80,59,1.86)+U('bush2',183,-5,1.2)+U('bush2',348,-12,.88)+U('bush2',9,-15,1.4)+
      G('translate(217 188)',G('',U('leaf',0,0,.94,154)+U('bud',1,0,.72,116)+U('leaf',1,-1,.6,76),'class="sway"'))+
      G('translate(19 219)',G('',U('leaf',0,0,1.08,143)+U('leaf',0,0,.8,95),'class="sway"'));
    return G(right?'translate(1600 0) scale(-1 1)':'translate(-4 0) scale(.82 .69)',b+crown);
  }
  function flowers(side){
    const left=!side;
    let v=U('bush0',6,867,1.42)+U('bush1',109,925,1.44)+U('bush2',239,925,.71)+U('bush0',338,944,.81);
    v+=G('translate(54 817) rotate(-9)',G('',U('fern',0,0,1.13)+U('fern',0,13,.92,41),'class="sway"'));
    v+=U('fern',145,912,1.13,12)+U('leaf',179,872,.89,52)+U('grass',244,883,1.02)+U('grass',98,809,.89);
    for(let i=0;i<6;i++){
      const x=26+i*37+rand()*12,y=813+Math.sin(i*2)*26+i*12;
      v+=ink(`M${x} ${y+70} q-8 -37 0 -70`,3.7,'#526230')+U(i===3?'daisy1':'daisy0',x,y,rand()*.39+.6,i*12);
    }
    return G(left?'':'translate(1600 0) scale(-1 1)',v);
  }
  let cam={w:1600,h:900,portrait:false},layout={};
  // Each chapter reuses the same moving paper pieces over its own clearing.
  const seasons=[
    {hill:'#e8edc1',valley:'#d4e4a6',bank:'#f3f0a3',path:'#f0e79a'},
    {hill:'#f8ced0',valley:'#eebabc',bank:'#fff2bd',path:'#fbecb7',
     sky:['#ffdddc','#fff4e6','#ffebc9','#fff5d5'],field:['#e0e6a7','#c4da8e','#94bd68'],lawn:['#fff5c9','#f0edac','#d8e196','#c7da84'],
     leafy:['#ffaabb','#eb8a9b','#ba6676'],shadeLeaf:['#eca1aa','#cb6e82','#934f65'],paleLeaf:['#ffe1d1','#ffc3c6','#ef94a8']},
    {hill:'#b2d9ce',valley:'#9dccba',bank:'#e3f6b7',path:'#ddf7a9',
     sky:['#a6def9','#e8faff','#fffae0','#fff6cf'],field:['#cde7a2','#9fd090','#72b784'],lawn:['#fff6c9','#e3efae','#bfdf99','#a7d68d'],
     leafy:['#8fd476','#52ad79','#368358'],shadeLeaf:['#5fb489','#348269','#236456'],paleLeaf:['#bce795','#80d396','#61b483']},
    {hill:'#f8d58d',valley:'#eec27b',bank:'#ffdfa3',path:'#fbe3a8',
     sky:['#ffd594','#fff2cd','#ffebc8','#ffdd7c'],field:['#ffda87','#e6b568','#cda454'],lawn:['#fff2bd','#ffdf99','#f9cd80','#f0c081'],
     leafy:['#ffb354','#ea793e','#bb4627'],shadeLeaf:['#ef8740','#b65132','#873b2b'],paleLeaf:['#ffe577','#ffb53f','#da6e23']},
    {hill:'#8b91c6',valley:'#6c80ac',bank:'#8fafb9',path:'#84aebb',
     sky:['#344784','#666fae','#aaa1cf','#c8c3dd'],field:['#729da8','#498795','#3a7081'],lawn:['#b8cfbc','#94c1b7','#74abb2','#6298a3'],
     leafy:['#658ab2','#396884','#294a64'],shadeLeaf:['#3c7185','#2d4f74','#22304c'],paleLeaf:['#94b1c6','#6698ae','#457893']}
  ];
  const originalStops={};
  function paintSeason(season){
    for(const id of ['sky','field','lawn','leafy','shadeLeaf','paleLeaf']){
      const stops=[...$(id).children];
      if(!originalStops[id])originalStops[id]=stops.map(s=>s.getAttribute('stop-color'));
      const colors=season[id]||originalStops[id];
      stops.forEach((el,i)=>el.setAttribute('stop-color',colors[i]));
    }
  }
  function blossom(){
    return rep(5,i=>G(`rotate(${i*72})`,P('M0 0 C-11 -5 -16 -28 -4 -25 L0 -21 Q9 -32 11 -18 Q12 -7 0 0Z','#ffe5e4','#ab5a57',1.9)+ink('M0 -4 L-2 -13',2.2,'#f499a8')))+C(0,0,5,'#ffda55','#9d5333',1.5);
  }
  function maple(){
    return P('M-2 17 L-14 20 L-13 14 L-28 6 L-22 1 L-25 -10 L-13 -6 L-11 -13 L-6 -8 L-6 -20 L0 -31 L6 -19 L6 -7 L13 -14 L13 -7 L26 -9 L22 2 L28 6 L13 14 L14 19 L2 17Z','#e97b35','#883f25',2)+
      ink('M0 30 V-21 M-18 -2 L0 12 L17 0',2,'#943d23')+ink('M-8 7 L-19 5 M4 3 L3 -12',1.7,'#ffcf68');
  }
  function chapterArt(page){
    const {portrait,w,h}=cam;
    const x=portrait?w*.61:layout.mapX(783),y=portrait?166:94;
    if(page===4){
      const moon=P('M7 -43 A44 44 0 1 0 42 20 Q-21 25 7 -43Z',fill('honey'),'#684c38',3.6)+
        ink('M-5 -35 Q-44 -16 -29 15',3.5,'#fff8b0')+U('spark',24,-12,.86)+U('spark',4,1,.54);
      return G(T(x,y,.94,-10),glow(0,0,3.5)+moon)+
        rep(32,i=>{
          const px=(.175+.65*rand())*w,py=rand()*(portrait?325:222);
          return G(T(px,py,.25+.52*rand()),G('',U('spark'),`class="starShine" style="animation-delay:-${i*.21}s"`));
        })+
        rep(19,i=>{
          const px=w*(.04+.9*rand()),py=h*(.39+.56*rand());
          return G(T(px,py,.4+rand()*.45),G('',glow(0,0,1.22)+C(0,0,5,'#fff9b0'),`class="flowerDrift" style="animation-delay:-${.25*i}s"`));
        });
    }
    const flutter=G(T(x,y,.86,17),G('',U('flutter'),'class="flowerDrift"'));
    if(!page)return flutter;
    if(page===2){
      const cloud=P('M-86 4 Q-91 -14 -59 -14 Q-58 -39 -30 -33 Q-9 -70 21 -37 Q48 -44 55 -19 Q96 -22 91 4Z','#fffdf1','#c4e5e8',2.8);
      return flutter+G(T(x-129,y-37,.56),cloud,'opacity=".82"')+G(T(x+245,y-51,.74),cloud,'opacity=".66"');
    }
    const icon=page===1?'cherry':'maple';
    let extras=rep(17,i=>G(T(rand()*(w-95)+45,h*(.5+.48*rand()),.29+rand()*.39,rand()*350),U(icon),'opacity=".72"'));
    if(!portrait)extras+=G(`scale(${w/1600} ${h/900})`,[[57,233,.78],[91,248,.54],[1173,92,.8],[1212,59,.55],[1246,151,1],[1321,202,.7],[1472,244,.67],[1552,178,.8],[99,83,.66],[187,26,.58],[209,847,.87],[1477,807,.82]].map(([tx,ty,s])=>U(icon,tx,ty,s,rand()*300)).join(''));
    extras+=rep(13,i=>G(T(w*(.12+rand()*.78),rand()*h*.7+60,.58+rand()*.41,rand()*347),
      G('',page===1?P('M0 0 Q-19 -4 -11 -21 L-6 -18 L-2 -23 Q11 -6 0 0Z','#ffd1d4','#cc7783',1.2):U(icon,0,0,.58),
        `class="sway" style="animation-delay:-${i*.4}s"`)));
    return flutter+extras;
  }
  function lakeside(){
    const shore=P('M0 284 Q263 272 602 295 T1600 280 V480 H0Z','#79cddb')+
      ink('M0 294 Q430 285 678 307 T1600 291',9,'#a4e4ed')+
      P('M-10 333 Q192 308 327 346 Q610 379 1047 328 T1650 331 V466 H-10Z','#98dde7');
    return shore+rep(30,i=>{
      const x=rand()*1500,y=298+rand()*88;
      return R(x,y,rand()*53+9,rand()*3+2,2,i%2?'#defcfd':'#62bcca','none',0,'opacity=".73"');
    })+[[188,343],[304,319],[1262,327],[1354,352],[882,302]].map(([x,y],i)=>
      E(x,y,24,6,'#7bb75b','#487c4a',2)+U('daisy0',x,y-9,i%2?.46:.63,-14)).join('');
  }
  function scenery(stage){
    const page=Math.floor(stage/CONFIG.pageSize)%CONFIG.chapters.length,season=seasons[page];
    paintSeason(season);
    seed=541+page*23;
    const {w,h,portrait}=cam;
    let land=R(0,0,w,h,0,fill('sky'));
    const sky=P('M-80 409 Q170 218 451 350 Q669 400 874 289 Q1163 182 1646 366 L1646 970 H-80Z',season.hill)+
      P('M-70 345 Q182 273 432 366 Q700 482 1070 355 Q1350 227 1700 310 L1700 940 H-70Z',season.valley);
    let woods='';
    for(let i=0;i<18;i++){
      const x=i*100-20,y=361+Math.cos(i*.68)*31+rand()*18,s=.62+rand()*.7;
      woods+=G(T(x,y,s),ink('M0 74 Q4 0 0 -31 M2 21 L-24 -6 M1 37 L19 11',6,'#a4ad67')+U('bush'+(1+i%2),0,-30,.75),'opacity=".32"');
    }
    if(page===2)woods+=lakeside();
    let clearing=P('M-42 402 Q203 357 421 355 Q685 327 910 331 Q1379 323 1701 426 L1714 963 H-42Z',fill('field'))+
      P('M-10 466 Q76 444 198 462 Q124 469 -57 516 M1087 391 Q1322 362 1588 479 L1684 441 Q1459 321 1087 391',season.bank)+
      P('M133 549 Q189 403 461 331 Q755 252 1067 348 C1171 380 1292 497 1278 619 Q1273 737 1082 787 Q725 917 369 817 Q135 765 133 549Z',fill('lawn'))+
      P('M-60 676 Q58 640 219 712 Q359 769 454 806 Q210 752 105 757 L-46 767 M1088 818 Q1304 672 1517 715 Q1333 726 1088 818',season.path,'none',1,'opacity=".6"');
    let flecks='';
    for(let i=0;i<146;i++){
      const x=rand()*1600,y=366+rand()*532,s=.31+rand()*.59;
      flecks+=i%3===0?U('grass2',x,y,s,-14+rand()*28,`opacity="${.24+rand()*.26}"`):
        E(x,y,rand()*17+3,rand()*3+1,i%2?'#fff7ae':'#a2b44f','none',0,`opacity=".36"`);
    }
    for(let j=0;j<9;j++){
      const x=[132,158,449,488,520,760,1032,1185,1236][j],y=[571,598,812,826,804,862,805,751,716][j];
      flecks+=U('grass2',x,y,.61)+U(j%3?'daisy0':'daisy1',x-9,y-8,.46,j*8);
    }
    const side=U('bush1',4,409,1.2)+U('bush2',111,442,.66)+U('bush1',1503,430,1.3)+U('bush2',1592,411,1.1);
    const groundTransform=`scale(${w/1600} ${h/900})`;
    if(portrait){
      const horizon=Math.min(510,h*.34),stretch=(h-horizon)/555;
      land+=G(`translate(0 ${horizon-330}) scale(${w/1600} 1)`,sky+woods);
      land+=G(`translate(0 ${horizon-350*stretch}) scale(${w/1600} ${stretch})`,clearing);
      land+=rep(139,i=>{
        const x=rand()*w,y=horizon+rand()*(h-horizon-194),s=.4+rand()*.53;
        return i%14===0?U(i%28?'daisy1':'daisy0',x,y,s*.73,8*i):i%3===0?U('grass2',x,y,s,0,'opacity=".42"'):E(x,y,rand()*15+3,rand()*3+1,i%2?'#fff7ae':'#a2b44f','none',0,'opacity=".45"');
      });
      land+=G(`translate(0 ${horizon-340}) scale(${w/1600} 1)`,side);
    }else land+=G(groundTransform,sky+woods+clearing+flecks+side);
    let fore='';
    if(!portrait){
      land+=G(groundTransform,tree(false)+tree(true));
      const sx=w/1600,sy=h/900;
      fore+=G(`scale(${sx} ${sy})`,P('M1024 936 Q1251 760 1454 774 Q1597 771 1668 669 L1668 969Z',fill('paleLeaf'),'#89913e',3)+flowers(false)+flowers(true)+
        U('mushroom',1251,855,1.05,10)+U('mushroom',1195,869,.66,-12)+U('grass',1276,868,.66)+U('grass',1168,876,.82)+U('daisy0',1105,873,.64)+U('daisy0',1143,853,.5)+
        U('grass',354,897,1.16)+U('leaf',333,905,.93,-31)+U('bud',342,899,.83,47));
    }else{
      land+=G(`scale(${w/1600} 1.22)`,U('bush0',70,17,2.1)+U('bush1',345,-3,1.28)+U('bush1',1462,25,1.9));
      fore+=G(`translate(0 ${h-900})`,P('M-30 766 Q170 640 404 783 Q568 852 790 776 Q1119 657 1273 757 V939 H-30Z',fill('paleLeaf'),'#80a349',3)+flowers(false)+G(`translate(${w-1600} 0)`,flowers(true))+U('grass',488,838,.93,-11)+U('mushroom',422,872,.95)+U('mushroom',378,882,.62,-8)+U('daisy0',641,863,.85)+U('grass',722,885,1.1)+U('daisy1',700,876,.57));
    }
    const motes=rep(34,i=>{
      const x=25+rand()*(w-50),y=rand()*(h*.8)+h*.13;
      return G(T(x,y),G('',C(0,0,1.6+rand()*3.2,'#ffffd9'),`class="flowerDrift" style="animation-delay:-${rand()*4}s;opacity:.77"`));
    });
    // Keep all paper noise on this one stationary background surface.
    $('land').innerHTML=land;
    $('grain').innerHTML=R(0,0,w,h,0,'#ad8548','none',0,'filter="url(#tooth)" opacity=".125" style="mix-blend-mode:multiply"');
    $('borders').innerHTML=fore+G('',motes)+chapterArt(page);
  }
  function birdArt(i){
    const a=CONFIG.plumage[i],red=i===1,blue=i===0,green=i===2,orange=i===4;
    const crest=red?'C-28 -151 11 -153 33 -181 Q41 -170 34 -159 L48 -165 Q49 -151 40 -144':
      i===5?'Q-30 -149 -45 -159 Q-22 -167 3 -153 Q2 -163 -8 -170 Q19 -169 25 -151 Q37 -150 42 -144':
      i===3?'Q-32 -147 -37 -157 Q-25 -161 -9 -152 Q-16 -166 -22 -164 Q6 -170 19 -151 Q35 -150 42 -144':
      'Q-29 -154 14 -152 Q31 -152 42 -144';
    const body=`M-66 -61 Q-61 -88 -35 -106 ${crest} Q66 -131 65 -104 Q81 -75 61 -46 Q47 -22 16 -19 Q-11 -15 -43 -31 L-83 -13 Q-95 -8 -100 -19 Q-111 -17 -113 -27 Q-114 -32 -105 -37Z`;
    const foot=ink('M-20 -26 L-10 -5 L-21 -1 M-11 -6 Q1 -8 6 -2 M-10 -6 L-4 2 M7 -23 L17 -7 L11 -3 M17 -7 Q30 -10 36 -5 M18 -7 L26 0',5,brown)+ink('M-20 -25 L-10 -6 L-19 -2 M-11 -6 Q1 -8 5 -2 M7 -22 L17 -7 M17 -7 Q28 -10 35 -5 M18 -7 L25 -1',1.9,'#ce8143');
    const tail=P('M-64 -60 L-107 -32 Q-116 -22 -100 -20 Q-98 -12 -84 -14 L-39 -32Z',a[3],brown,2.6)+
      ink('M-102 -22 Q-83 -37 -57 -48 M-90 -19 L-69 -31 M-103 -28 L-87 -39',2.7,a[2])+ink('M-96 -26 L-79 -38',2.5,a[6]);
    const belly=P('M-47 -49 Q-10 -52 6 -90 Q24 -114 61 -100 Q77 -78 62 -50 Q40 -11 -12 -23 Q-32 -28 -47 -49Z',fill('breast'+i))+
      P('M-27 -33 Q22 -14 57 -49 Q37 -18 -2 -23Z','#a75e27','none',1,'opacity=".19"')+
      ink('M9 -46 q2 6 6 1 M26 -53 q2 6 6 0 M40 -64 q1 6 6 2 M30 -38 q5 3 8 -3',2.8,i===1?'#ffd393':'#fffbe4');
    const face=red?P('M14 -111 Q16 -127 36 -125 L61 -117 L63 -106 Q58 -88 40 -86 Q21 -84 19 -99 L7 -97Z','#58322b')+
      ink('M-10 -141 Q11 -148 27 -163 M0 -137 L28 -150',3.2,'#ff9d69'):
      orange?P('M1 -111 C7 -141 54 -145 63 -111 Q62 -101 67 -88 C69 -48 15 -47 10 -85 Q-7 -90 1 -111Z','#f78c36'):i===6?P('M-14 -114 Q1 -147 32 -138 Q62 -136 63 -101 L48 -83 L-10 -91Z','#fff9dc'):'';
    const cheek=E(9,-88,14,8.1,red?'#ff997c':'#ff9876','none',0,'opacity=".78"')+ink('M2 -87 l3 -4 M10 -86 l3 -4',1.8,'#ffd0a9');
    const wing='M-15 -86 Q-43 -112 -68 -70 Q-77 -55 -91 -44 Q-97 -35 -83 -35 Q-88 -25 -64 -29 Q-39 -27 -13 -49 Q5 -66 -15 -86Z';
    const wingDetails=P(wing,fill('wing'+i),brown,3.5)+
      P('M-19 -83 Q-43 -103 -66 -64 Q-49 -71 -28 -59 Q-8 -58 -19 -83Z',a[0])+
      ink('M-19 -84 Q-45 -99 -60 -70 M-84 -42 Q-59 -42 -39 -59 M-73 -35 Q-51 -36 -34 -49',3,a[6])+
      ink('M-81 -35 Q-64 -35 -48 -44 M-65 -56 Q-49 -52 -39 -63 Q-29 -56 -19 -67 M-52 -67 Q-44 -62 -37 -71 Q-31 -65 -24 -74',2.6,a[3])+
      ink('M-54 -59 Q-46 -59 -42 -64 M-35 -64 Q-29 -62 -23 -68 M-53 -71 L-45 -72',2.3,a[6]);
    return def('bird'+i,die(body,fill('plume'+i),3.5,9)+tail+belly+
      ink('M-27 -109 Q-23 -131 0 -140 M-8 -134 L5 -140',3.4,a[6])+face+cheek+
      G('',U('eye',32,-111,green?1.08:1),'class="eye" style="transform-origin:32px -111px"')+
      P('M54 -103 Q63 -98 82 -105 L68 -94 Q60 -93 54 -103Z',red?'#ee5c28':'#e68423',brown,2.8)+
      P('M53 -105 Q61 -111 66 -113 L84 -105 Q71 -100 53 -103Z',red?'#ff8a43':'#ffbe45',brown,3)+
      ink('M63 -108 L69 -108',1.8,'#fff6ad')+foot+
      G('',wingDetails,'class="feather" style="transform-origin:-24px -74px"'));
  }
  function stumps(){
    const log='M-60 -39 Q-60 -56 -31 -60 Q20 -73 53 -52 Q66 -47 63 -29 L62 3 L69 31 Q72 39 60 40 Q54 49 38 47 Q29 59 -6 53 Q-31 55 -42 50 Q-67 50 -69 38 L-65 17Z';
    const slice='M-60 -41 C-47 -70 56 -68 63 -40 Q65 -29 49 -23 Q40 -20 36 -20 L32 -10 L28 -18 Q3 -12 -27 -17 L-33 -11 L-36 -19 Q-61 -25 -60 -41Z';
    const glowTop=P('M-52 -41 Q-32 -63 30 -54 Q59 -49 54 -37 C49 -21 -41 -16 -52 -36Z',fill('facewood'),'#a16031',2.2)+
      E(0,-39,39,12,'none','#c28a4b',1.9)+E(2,-39,24,7,'none','#ca8d50',1.7)+
      ink('M-9 -39 Q0 -44 9 -38 Q2 -35 -4 -38 M-44 -50 L-33 -46 M39 -32 L55 -28 M-24 -29 L-31 -23',1.8,'#bb7b3e');
    const moss=P('M-55 -29 Q-36 -15 -14 -19 Q-15 -9 -23 -8 Q-21 4 -30 2 Q-36 -3 -36 -8 Q-45 -4 -49 -11 Q-60 -12 -55 -29Z',fill('moss'),'#655b2e',2.3)+
      ink('M-51 -21 Q-43 -14 -36 -17 M-34 -13 Q-30 -9 -25 -14',3,'#cee567');
    const logArt=P('M45 -6 Q66 -9 78 -29 L87 -21 L61 15Z',fill('trunk'),edge,3.3)+E(82,-26,6.3,4,'#f8cb81',edge,2,'transform="rotate(44 82 -26)"')+
      P(log,fill('trunk'),brown,3.9)+P('M-60 -28 Q-1 -3 60 -29 L62 -13 Q-5 10 -60 -11Z','#69371e','none',0,'opacity=".3"')+
      ink('M-51 -21 L-53 18 L-59 40 M-41 40 Q-36 21 -40 6 M-28 -19 L-26 15 L-30 42 M-8 50 Q-3 35 -6 11 M16 -17 Q13 23 19 51 M42 -21 L40 -1 L44 30 M53 -15 L55 36',2.9,'#794428')+
      ink('M-45 0 L-46 19 M-34 28 L-36 42 M-19 -10 L-18 11 M-19 19 L-22 39 M-11 29 L-13 43 M21 -11 L23 34 M34 23 L36 46 M49 1 L52 26',2.9,'#e5ac6c')+
      E(30,19,6,11,'#9c5b35','#744226',2.2)+E(30,19,2.4,6,'#6d4027')+
      P(slice,'#efbc77',edge,3.4)+glowTop+moss+
      U('grass',-58,40,.81,-18)+U('grass',60,43,.78,16)+U('grass',49,51,.55,4)+
      E(-55,49,9,5,'#ce9a59','#7b5a30',2)+E(-40,52,5,3,'#e8bd77','#7b5a30',1.8);
    return def('log',logArt)+def('seat',E(0,47,106,29,fill('groundshade'))+E(0,46,77,13,'#967637','none',0,'opacity=".26"')+
      G('',logArt,'filter="url(#shade)"'))+
      def('eye',C(0,0,14,'#fff3d2',brown,2.4)+C(1.2,.25,11.8,'#603925')+C(2,0,9.4,'#291e1b')+C(5,-5,4.2,'#fff')+C(-3,4,1.85,'#ffe8c9'))+
      CONFIG.plumage.map((_,i)=>birdArt(i)).join('');
  }
  function ropeArt(){
    const loops=['M-13 -1 C-28 -25 3 -40 12 -18 C18 -3 4 7 -3 2','M-2 -10 C-24 -19 -35 12 -14 18 C6 23 10 3 -2 -3','M-4 5 C-5 29 26 24 22 2 C19 -16 -6 -14 -5 0','M-12 -5 Q-1 -12 4 -1 Q7 9 16 11'];
    const knot=E(1,6,29,25,'#772c18','none',0,'opacity=".23"')+loops.map((d,j)=>
      ink(d,15,'#73241d')+ink(d,11.5,'#b62324')+ink(d,8.5,'#e83d30')+G('translate(-1 -1.8)',ink(d,3.4,'#ff7956'))+
      P(d,'none','#812719',2.5,'stroke-dasharray="1 9" opacity=".63"')).join('');
    return def('knot',knot)+[0,1].map(k=>{
      const dark=k?'#97511c':'#842021',mid=k?'#ffca31':'#eb4b37',lit=k?'#fff294':'#ff9373';
      const peg=E(0,4,16,10,'#592911','none',1,'opacity=".46"')+E(0,0,14,10,mid,dark,3)+
        [-1,0,1].map((j)=>G(`translate(${j*7} 0) rotate(${j*-12+11})`,R(-5,-11,10,22,5,mid,dark,2.3)+ink('M-1 -7 Q-3 -3 -2 2',3,lit))).join('');
      return def('peg'+k,peg)+`<pattern id="twine${k}" width="13" height="16" patternUnits="userSpaceOnUse" x="0" y="-8" viewBox="0 0 13 16">`+
        R(0,0,13,16,0,fill('rope'+k))+rep(3,i=>G(`translate(${(i-1)*13} 0)`,P('M-2 16 Q1 5 12 -1 L16 -1 Q5 5 1 16Z',k?'#c47713':'#992320')+
        ink('M2 14 Q4 6 15 0',2.4,lit)+ink('M6 12 L10 7',1.2,k?'#fff78f':'#ff9c78')))+`</pattern>`;
    }).join('');
  }
  function owlArt(){
    const body='M-59 -134 Q-87 -49 -44 -16 L-23 -7 Q7 6 52 -15 Q85 -45 60 -135Z';
    const head='M-70 -165 Q-81 -178 -81 -210 Q-63 -190 -38 -193 Q0 -216 39 -193 Q61 -190 81 -211 Q84 -182 70 -165 Q84 -123 48 -99 Q-3 -69 -53 -103 Q-84 -124 -70 -165Z';
    const face='M-1 -156 Q-41 -202 -64 -161 Q-79 -112 -1 -101 Q76 -112 64 -159 Q40 -203 -1 -156Z';
    const eye=E(0,0,21,22,'#e9ad39',edge,2.7)+C(0,-1,16,'#46291b')+C(-1,-2,12.7,'#281b1a')+
      C(5,-8,5.8,'white')+C(-6,2,2.5,'#ffecbd')+ink('M-16 11 Q-3 26 12 15',2,'#fff0a1');
    const scarf=P('M-70 -114 Q-5 -91 68 -116 Q82 -109 77 -88 Q80 -73 41 -69 L34 -27 Q27 -20 6 -30 L14 -65 Q-47 -64 -73 -83 Q-81 -89 -70 -114Z',fill('scarf'),brown,3.8)+
      ink('M-73 -100 Q-12 -75 74 -101 M-71 -89 Q-6 -65 74 -89 M11 -57 L37 -52 M10 -45 L35 -40 M9 -35 L34 -30',3.3,'#4a7334')+
      rep(10,i=>ink(`M${-63+14*i} ${-109+11*Math.sin(i*Math.PI/10)} l${i<5?-6:5} 28`,2.8,'#466232'))+
      ink('M12 -67 L7 -31 M41 -73 L33 -29 M23 -62 L18 -29 M32 -62 L27 -27',2.6,'#3f672e')+
      ink('M-64 -109 Q-9 -87 61 -111',2.5,'#cbe576')+
      rep(5,i=>ink(`M${9+i*6} ${-29+i} l-2 8`,4,'#4d7631'));
    const wing=P('M-43 -98 Q-87 -104 -85 -28 Q-84 -12 -64 -27 Q-34 -48 -43 -98Z',fill('owlFeathers'),brown,3.7)+
      ink('M-79 -47 Q-62 -50 -56 -76 M-72 -37 Q-54 -47 -50 -58',2.8,'#6f3926')+
      ink('M-73 -70 q-2 13 7 5 M-65 -83 q-3 13 7 5 M-77 -57 L-71 -60',3,'#eaa563');
    const feet=rep(2,i=>G(`translate(${i?28:-28} -3)`,rep(3,j=>G(`translate(${j*9-10} 0) rotate(12)`,P('M-5 0 Q-6 -13 2 -12 Q9 -10 6 0 L2 9Z','#f9b841',brown,2.5)))));
    return die(body,fill('owlFeathers'),3.7,8)+E(0,-61,52,51,fill('snow'),edge,2.5)+
      rep(3,j=>rep(4-j,k=>ink(`M${-34+22*k+j*9} ${-63+j*15} q5 15 11 0`,3,'#bd834b')))+
      G('',wing,'id="owlLeft" style="transform-origin:-46px -80px"')+
      G('scale(-1 1)',G('',wing,'id="owlRight" style="transform-origin:-46px -80px"'))+
      G('',die(head,fill('owlFeathers'),3.6,7)+P(face,fill('snow'),edge,2.9)+
        P('M-73 -195 Q-63 -184 -42 -183 Q-16 -178 0 -158 Q-20 -173 -39 -171 Q-66 -173 -73 -195 M73 -195 Q66 -184 42 -183 Q16 -178 0 -158 Q20 -173 39 -171 Q66 -173 73 -195','#f7cb8b',edge,2.2)+
        ink('M-17 -189 q4 11 9 0 M6 -190 q4 11 9 0 M-5 -179 q5 10 10 0',3.2,'#8a502d')+
        G('',G(T(-34,-145),eye)+G(T(34,-145),eye),'id="owlEyes" style="transform-origin:0 -145px"')+
        E(-49,-122,10,5,'#f8a47a')+E(49,-122,10,5,'#f8a47a')+
        P('M-11 -122 Q-1 -149 11 -122 L0 -108Z',fill('honey'),brown,3.1)+ink('M-4 -124 L-1 -127',2.3,'#fff4ad'),
        'id="owlHead" style="transform-origin:0 -102px"')+
      G('',scarf,'id="scarf" style="transform-origin:0 -92px"')+feet;
  }
  function basketArt(){
    const yarn=(id,col)=>C(0,0,32,fill(id),edge,3)+
      rep(6,i=>ink(`M${-28+i*6} ${-11-i*3} Q${9+i*5} ${-1-i*3} ${-1+i*5} ${29-i*3}`,2.7,col))+
      rep(3,i=>ink(`M${-30+i*3} ${3+i*6} Q${-1+i*5} ${-13+i*3} ${19+i*5} ${-24+i*7}`,2.8,col))+
      ink('M-23 -12 Q-16 -24 -3 -26',2.4,'#fff4b9');
    const basket=P('M-69 -62 Q-62 -7 -48 -3 Q-25 12 37 3 Q61 0 69 -62Z',fill('oak'),edge,3.9)+
      rep(5,j=>G(`translate(0 ${j*10})`,ink(`M${-64+j*2.5} -52 Q0 ${-27-j*3} ${65-j*2.5} -52`,2.5,'#8e5129')+
        ink(`M${-63+j*3} -49 Q0 ${-24-j*3} ${63-j*3} -49`,2.5,'#f7be73')+
        rep(6,k=>ink(`M${-50+k*17+(j%2)*8} ${-55+8*Math.sin((k+.5)*.49)} l${k<3?1:-1} 5`,2,'#995628'))))+
      ink('M-71 -64 Q-13 -36 69 -64',14,edge)+ink('M-71 -64 Q-13 -36 69 -64',8,'#dda25f')+
      rep(12,i=>ink(`M${-68+i*11.9} ${-68+14*Math.sin(i*.27)} l-4 7`,2.8,'#814717'));
    return E(0,3,99,18,fill('groundshade'))+E(0,-65,73,21,'#66381e',edge,4)+
      G(T(0,-85,.99,-18),yarn('yarnGreen','#2c6b68'))+G(T(-34,-70,1,17),yarn('yarnGold','#b56624'))+
      G('',G(T(32,-72,1.07,-23),yarn('yarnRed','#922b29')),'id="ball"')+
      ink('M-59 -61 C-62 -171 55 -182 59 -60',15,edge)+ink('M-59 -61 C-62 -171 55 -182 59 -60',9,'#dda05d')+
      P('M-59 -61 C-62 -171 55 -182 59 -60','none','#82502a',8,'stroke-dasharray="1 10"')+basket+
      ink('M43 -73 C97 -54 53 1 99 3 Q125 0 109 -12 Q99 -19 87 -2 Q82 9 60 11',7,'#82291c')+
      ink('M43 -73 C97 -54 53 1 99 3 Q125 0 109 -12 Q99 -19 87 -2 Q82 9 60 11',3.7,'#ed5438');
  }
  function woodland(){
    const {w,h,portrait}=cam;
    const owlX=w-166,owlY=portrait?h-81:Math.round(h*.556);
    const bX=portrait?w*.226:w-210,bY=portrait?h-77:h-55;
    const branch=P('M191 28 Q126 21 96 5 Q48 -23 -48 -12 L-106 -46 L-93 -12 Q-158 4 -247 -15 Q-192 12 -127 12 L-192 39 Q-190 48 -173 44 Q-113 16 -37 15 Q96 12 186 96Z',fill('trunk'),edge,4.3)+
        ink('M155 40 Q87 1 33 6 M137 39 Q50 6 -28 12 M-65 5 Q-139 14 -181 3 M-154 30 L-113 14',3,'#714125')+
        ink('M105 19 Q52 -8 -35 -5 M-94 -3 Q-134 5 -194 1',3,'#efb376')+
        G('translate(-208 -7)',G('',U('leaf',0,0,.86,-64)+U('bud',0,1,.71,-11)+U('leaf',-1,-2,.79,-124),'class="sway"'))+
        U('leaf',-167,36,.83,-123)+U('bud',-174,35,.76,-171)+U('bud',-103,-30,.58,25);
    const tagX=portrait?-426:-60,tagY=portrait?-70:111;
    const hangs=portrait?'':[-61,61].map(x=>ink(`M${tagX+x} 3 v${tagY-22}`,9,edge)+ink(`M${tagX+x} 3 v${tagY-22}`,4,'#dfac61')).join('');
    layout.tag={x:owlX+tagX,y:owlY+tagY};
    $('friends').innerHTML=G(T(owlX,owlY),G('',branch+hangs,'class="pass"')+
      G(T(0,0,portrait?1.1:1),owlArt()+hit(0,-104,91,113),btn('owl','貓頭鷹','id="owl"')))+
      G(T(bX,bY,portrait?1.2:1.04),basketArt()+hitBox(-77,-157,170,171,50),btn('basket','毛線籃','id="basket"'))+
      G(T(layout.tag.x,layout.tag.y,portrait?1.18:1),'<g id="count"></g><g id="advance"></g>','id="sign"');
  }
  function plaque(w,h){
    const x=w/2,y=h/2;
    return R(-x,-y+6,w,h,17,'#8a4f26',edge,4)+R(-x,-y,w,h,17,fill('woodrim'),edge,3.7)+
      R(-x+7,-y+7,w-14,h-14,12,fill('scroll'),'#995628',2.1)+
      ink(`M${-x+17} ${-y+12} q33 -3 ${w*.47} 0 M${x-16} ${y-14} q-37 3 ${-w*.46} 0`,1.9,'#fff3cb')+
      ink(`M${-x+9} -7 l21 -2 M${-x+9} 1 h9 M${x-10} 8 l-26 -3 M${x-11} 14 l-14 -2`,2,'#d7984a');
  }
  function counter(n,won,stage){
    const last=false;
    const key=n+':'+won;
    if($('count').dataset.value===key)return;
    $('count').dataset.value=key;
    const icon=n===0?U('littleStar',-35,0,.94)+ink('M-47 1 l9 8 l17 -20',6,'#825115')+
       U('spark',-63,-19,.54):U('knot',-37,1,.95);
    $('count').innerHTML=G('',G('',plaque(174,84)+icon+label(33,18,String(n),50,'#542f19',1.4)+hitBox(-87,-42,174,90,20),'filter="url(#shade)"'),
      btn('hint',n?`還有 ${n} 個結，提示下一步`:'已經解開所有的結','class="woodButton"'));
    $('advance').innerHTML=won?G(T(cam.portrait?185:141,0,cam.portrait?1.05:.83),G('',woodDisc(last?rep(4,i=>R(-22+i%2*25,-22+Math.floor(i/2)*25,19,19,5,'#96ba51','#514624',3)):
      P('M-28 -9 H-3 V-25 Q-2 -32 5 -26 L32 -3 Q35 0 32 3 L5 26 Q-2 32 -3 25 V9 H-28Z','#83b341','#4e4722',4)+
      ink('M-20 -3 H5 V-17 L19 -5',3.5,'#d3ed75')),'class="ready"'),btn('next','下一關','class="woodButton"')):'';
  }
  function woodDisc(icon){
    return G('',C(0,6,57,'#824925',edge,4)+C(0,0,58,fill('woodrim'),edge,4)+C(0,-1,53,'none','#f7c77f',2.8)+
      C(0,-1,46,fill('seal'),edge,3)+C(0,-2,42,'none','#fffae4',2.8)+
      ink('M-33 -36 L-36 -40 M-26 44 L-23 40 M40 25 L44 28 M16 -47 L18 -51',2.8,'#8a4929')+
      icon+C(0,0,60,'none','#ffe077',4,'class="rimLight"')+hit(0,2,60,62),'filter="url(#shade)"');
  }
  function banner(stage){
    const scroll='M-193 8 Q-169 -16 -75 -22 Q76 -36 193 7 L173 91 Q2 41 -174 92Z';
    const tail='M-133 11 L-236 57 L-207 79 L-216 128 Q-181 113 -125 106 L-126 64Z';
    const small='M-108 57 L-96 103 L-108 131 Q-20 124 108 131 L96 102 L108 57Z';
    const feather=P('M0 1 Q-8 -13 -7 -25 L-14 -24 Q-26 -60 -14 -78 Q9 -73 14 -36 L9 -35 L13 -28 Q16 -16 0 1Z',fill('snow'),edge,2.7)+
        P('M-16 -53 Q-21 -65 -13 -75 Q3 -66 7 -52 L-2 -57 L0 -48 L-8 -55 L-10 -47Z','currentColor')+
        ink('M0 7 Q2 -37 -9 -60 M0 -14 L-9 -25 M1 -24 L9 -38',1.8)+U('peg0',0,1,.72);
    const ribbon=P(tail,fill('woodrim'),edge,3.8)+ink('M-226 58 L-202 78 L-209 118 Q-179 106 -136 101 M-211 60 L-187 50 M-197 86 L-173 82',2.5,'#f3c383')+
      P('M-175 87 L-128 68 L-130 103Z','#9b5c32',edge,3);
    const pins=rep(2,j=>G(`scale(${j?-1:1} 1)`,C(-163,-6,12,'#d48b48',edge,3)+C(-163,-6,7,'#61351c')+
        ink('M-164 -5 Q-179 -4 -156 21',9,'#802e20')+ink('M-164 -5 Q-179 -4 -156 21',5,'#e34230')+
        G(T(-151,69,.89,-22),ink('M0 6 Q-1 16 -7 25',6,'#a52f20')+feather,`color="${j?'#45a0db':'#ef7247'}"`)));
    const title=Array.from('小鳥解紅線').map((ch,i)=>G(T((i-2)*54,(i-2)**2*3.5,1,(i-2)*3.8),label(0,43,ch,51,'#512e17',2.3))).join('');
    return G('',P(small,fill('scroll'),edge,3.2)+ink('M-93 124 Q3 118 93 124',1.6,'#db9955')+
        ribbon+G('scale(-1 1)',ribbon)+die(scroll,fill('scroll'),3,7)+
        ink('M-178 12 Q-16 -39 178 12 M-161 80 Q0 38 161 80',2,'#d99858')+title+
        pins+label(-17,113,`第 ${stage+1} 關`,stage<9?31:28,'#553119',1.3)+
        rep(4,i=>R(49+i%2*13,91+Math.floor(i/2)*13,10,10,2.5,'#83502a'))+
        rep(3,i=>G(T((i-1)*63,167+(i===1?1:0),i===1?.87:.78,(i-1)*6),U('littleStar')+U('spark',-10,-10,.43)))+
        hitBox(-235,-29,470,158,44)+hitBox(-101,131,202,68,31),'filter="url(#shade)"');
  }
  function controls(stage){
    const {w,portrait}=cam,s=portrait?Math.min(1.16,w/960):1;
    const lx=portrait?255:250,hx=portrait?w-251:w-237,rx=w-88;
    const reset=ink('M16 -26 A19 19 0 1 0 19 -8',6.3,'#62391c')+P('M20 -38 L21 -19 L2 -20Z','#62391c')+
       label(0,25,'0.8s',20,'#634020',.7);
    const question=ink('M-16 -14 C-15 -36 20 -32 16 -12 Q16 -5 4 1 Q-1 4 -1 9',10,'#62391c')+C(-1,24,6,'#62391c');
    $('controls').innerHTML=G(T(lx*s,55*s,s),banner(stage),btn('stages','第 '+(stage+1)+' 關，選擇關卡'))+
     G(T(hx,93,s),woodDisc(question),btn('help','怎麼玩','class="woodButton"'))+
     G(T(rx,93,s),G('',woodDisc(reset)+C(0,0,64,'none','#87562a',3,'opacity=".44"')+
       C(0,0,64,'none','#ffce33',9,'transform="rotate(-90)" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity="0" id="timer"'),'id="resetPose"'),
       btn('reset','按住 0.8 秒重置本關','class="woodButton" id="reset"'));
  }
  function measure(preset){
    const rect=svg.getBoundingClientRect(),r=rect.width/Math.max(1,rect.height),portrait=r<.965;
    const w=portrait?1160:Math.max(1600,r*900),h=w/r;
    const visibleW=Math.min(1600,900*r),z=visibleW/w;
    const dx=(1600-w*z)/2,dy=(900-h*z)/2;
    cam={w,h,z,dx,dy,portrait};
    $('camera').setAttribute('transform',`translate(${dx} ${dy}) scale(${z})`);
    const scale=portrait?Math.min(1.2,Math.max(.76,(h-610)/795)):Math.min(1.13,1+(h-900)/2500);
    const mapX=x=>portrait? (x-695)*.894+w*.5 : x*w/1600;
    const top=280+scale*212,bottom=h-407;
    const mapY=y=>portrait?top+(y-281)*(bottom-top)/479 : y*h/900;
    layout={scale:scale*preset.scale,pts:preset.stumps.map(({x,y,id})=>({x:mapX(x),y:mapY(y),id})),mapX,mapY};
  }
  function point(event){
    const {dx,dy,z}=cam;
    const pt=svg.createSVGPoint();pt.x=event.clientX;pt.y=event.clientY;
    const user=pt.matrixTransform(svg.getScreenCTM().inverse());
    return {x:(user.x-dx)/z,y:(user.y-dy)/z};
  }
  function renderPieces(state){
    const {preset,assignment}=state,{pts,scale:s}=layout;
    $('bases').innerHTML=pts.map(({x,y,id})=>G(T(x,y,s),U('seat')+hitBox(-76,-64,155,119,42),
      btn('seat-'+id,assignment[id]<0?'空樹樁':preset.birds[assignment[id]].species+'的樹樁',`id="stump${id}"`))).join('');
    $('flock').innerHTML=preset.birds.map(({type,id,species})=>{
      const mark=$('bird'+type).innerHTML;
      return G('',G('',G('',G('',mark,'class="birdPose"'),'class="jump"'),'class="lift"')+hitBox(-115,type===1?-183:-173,201,type===1?186:176,68),
        btn('bird-'+id,species,`class="bird" id="piece${id}" aria-pressed="false"`));
    }).join('');
    $('strings').innerHTML=preset.edges.map((_,i)=>G('',
      R(0,-5,0,17,7,'#6b3919','none',0,'opacity=".22"')+R(0,-8,0,16,7,'#ffda62','none',1,'class="pulse"')+
      R(0,-7.5,0,15,7,fill('twine1'),'#995821',2.6)+
      G('',G('',U('spark',0,0,.92)+U('spark',22,-13,.44)+C(-17,-11,2.5,'#ffface'),`class="starShine" style="animation-delay:-${i*.72}s"`)),
      `id="thread${i}"`)).join('');
    $('pegs').innerHTML=preset.birds.map(({id})=>G('',U('peg1'),`id="tie${id}"`)).join('');
    $('knots').innerHTML=''; $('hints').innerHTML='';
    for(const id of assignment)if(id>=0)$('flock').appendChild($('piece'+id));
  }
  function posts(state,selected,hover=-1){
    const {assignment,preset}=state;
    const {pts,scale:s}=layout;
    $('glows').innerHTML=pts.map(({x,y,id})=>{
      const pick=id===selected,over=id===hover,free=assignment[id]<0;
      if(!pick&&!over&&!free)return '';
      let img=E(0,-12,102,62,fill('halo'));
      if(pick||over)img+=E(0,0,99,66,'none','#f6ac15',10)+E(0,-1,99,66,'none','#fff9b1',5)+glow(0,-101,5.5);
      else img+=E(0,0,91,59,'none','#fffbd1',5,'stroke-dasharray="10 12"');
      return G(T(x,y,s),G('',img,'class="ready"'));
    }).join('');
    preset.birds.forEach(({id})=>{
      const bird=$('piece'+id),chosen=selected>=0&&assignment[selected]===id;
      bird.setAttribute('aria-pressed',String(chosen));
      bird.querySelector('.lift').classList.toggle('chosen',chosen&&!state.drag);
    });
  }
  function yarn(state,coords,snapshot,moving=[],lift=0){
    const {preset,assignment}=state,{scale:s}=layout;
    const tangled=snapshot.intersectingEdgeIndices;
    const reds=new Set();
    preset.edges.forEach(([a,b],i)=>{
      const A=coords[a],B=coords[b],dx=B.x-A.x,dy=B.y-A.y;
      const size=Math.min(1.12,s),length=Math.hypot(dx,dy)/size,angle=Math.atan2(dy,dx)*180/Math.PI;
      const node=$('thread'+i),[shadow,aura,strand,gleam]=node.children;
      const bad=tangled.has(i),k=bad?0:1;
      node.setAttribute('transform',T(A.x,A.y,size,angle));
      for(const el of [shadow,aura,strand])el.setAttribute('width',length);
      if(node.dataset.key!==String(k)){
        node.dataset.key=k;
        strand.setAttribute('fill',fill('twine'+k));strand.setAttribute('stroke',bad?'#842421':'#a45b15');
        aura.style.display=gleam.style.display=bad?'none':'';
      }
      if(bad){reds.add(a);reds.add(b)}
      else{
        gleam.setAttribute('transform',T(length*(i%3===0?.61:i%3===1?.39:.51),-11,1,-angle));
        aura.setAttribute('y',state.won?-14:-10);aura.setAttribute('height',state.won?28:20);
        aura.setAttribute('fill',state.won?'#fff9ab':'#f9da65');
      }
    });
    const knots=$('knots'),size=Math.min(s,1.06)*(preset.edges.length>7?.82:1.04);
    while(knots.childElementCount>snapshot.crossings)knots.lastElementChild.remove();
    while(knots.childElementCount<snapshot.crossings){
      knots.insertAdjacentHTML('beforeend',G('',G('',glow(0,0,2.23)+
        rep(7,j=>G(`rotate(${j*360/7})`,ink('M0 -40 v-8',3.7,'#fffaac')))+
        U('knot'),'class="knotMotion"')));
    }
    snapshot.crossingPoints.forEach(({x,y},i)=>knots.children[i].setAttribute('transform',T(x,y,size*(coords.some(p=>Math.hypot((x-p.x)/(87*s),(y-p.y+122*s)/(87*s))<1)?.74:1))));
    preset.birds.forEach(({id,species})=>{
      const {x,y}=coords[id],node=$('piece'+id),peg=$('tie'+id),floating=moving.includes(id);
      peg.setAttribute('transform',T(x,y,s));
      peg.firstElementChild.setAttribute('href','#peg'+(reds.has(id)?0:1));
      const face=x<layout.mapX(718)?1:-1;
      const zoom=s*(floating&&state.drag?1.075:1);
      node.setAttribute('transform',`translate(${x} ${y-s*39-(floating?lift:0)}) scale(${face*zoom} ${zoom})`);
      node.classList.toggle('moving',floating);
      if(!floating){
        const seat=assignment.indexOf(id);
        $('stump'+seat)?.setAttribute('aria-label',species+'的樹樁');
      }
    });
    const empty=assignment.indexOf(-1);if(empty>=0)$('stump'+empty).setAttribute('aria-label','空樹樁');
    counter(snapshot.crossings,state.won,state.stage);
  }
  function routine(state){
    const points=ENGINE.positions({stumps:layout.pts},state.assignment);
    yarn(state,points,ENGINE.evaluateBoard(state.preset,state.assignment,points));
    posts(state,state.selected);
  }
  function draw(state){
    measure(state.preset);scenery(state.stage);woodland();controls(state.stage);
    renderPieces(state);routine(state);$('celebration').innerHTML='';
    if(state.modal)modal(state);
  }
  function bring(ids){ids.forEach(id=>{if(id!==-1)$('flock').append($('piece'+id))})}
  function target(p,exclude=-1,assignment=[]){
    let distance=Infinity,answer=-1;
    layout.pts.forEach(({x,y,id})=>{
      if(id===exclude)return;
      const s=layout.scale,dx=(x-p.x)/s,dy=(y-p.y)/s;
      const d=Math.min(Math.hypot(dx/101,(dy-5)/81),assignment[id]===-1?Infinity:Math.hypot(dx/119,(dy-118)/108));
      if(d<=1.17&&d<distance){distance=d;answer=id}
    });
    return answer;
  }
  function hint(from,to,assignment){
    if(assignment[from]===-1)[from,to]=[to,from];
    const {scale:s,pts}=layout,a=pts[from],b=pts[to],ax=a.x,ay=a.y-86*s,bx=b.x,by=b.y-(assignment[to]<0?40:92)*s;
    const d=`M${ax} ${ay} Q${(ax+bx)/2} ${Math.max(50,(ay+by)/2-135)} ${bx} ${by}`;
    $('hints').innerHTML=G('',P(d,'none','#9e571e',12,'stroke-dasharray="3 17" class="guidePath"')+
      P(d,'none','#fff0a7',7,'stroke-dasharray="3 17" class="guidePath"')+
      [a,b].map(({x,y,id},i)=>G(T(x,y-75*s,s),G('',E(0,0,126,141,'none','#b77521',10)+E(0,0,126,141,'none','#fffb95',6)+
        C(75,-104,26,'#ffdb54',edge,3)+label(75,-93,i+1,32)+U('spark',-91,-97,1.1),'class="ready"'))).join(''));
  }
  function stageBook(state){
    const {w,h,portrait}=cam,tall=portrait&&h/w>1.21;
    const page=state.page,first=page*CONFIG.pageSize,colors=['#b3d776','#ffb8c4','#85d5da','#ffbb6b','#bfb7ee'];
    const W=tall?706:974,H=tall?1050:718,top=-H/2;
    const fit=Math.min((w-74)/(W+34),(h-55)/(H+30),tall?1.75:1.3);
    const paper=R(-W/2,top+9,W,H,38,'#824621',edge,5)+R(-W/2,top,W,H,38,fill('woodrim'),edge,5)+
      R(15-W/2,top+15,W-30,H-30,28,fill('seal'),edge,3);
    const close=G(T(W/2-40,top+45,.74),woodDisc(ink('M-17 -17 L17 17 M-17 17 L17 -17',8)),btn('close','關閉','class="woodButton"'));
    const count=state.cleared.size;
    const head=U('leaf',-141,top+79,.69,-61)+U('bud',-141,top+79,.58,-16)+
      label(0,top+80,'選擇關卡',48)+U('bud',139,top+77,.64,45);
    const step=tall?126:174,tW=step-28;
    const tabs=CONFIG.chapters.map((title,i)=>{
      const on=page===i,lo=i*CONFIG.pageSize+1,hi=Math.min(lo+CONFIG.pageSize-1,PRESETS.length);
      return G(T((i-2)*step,top+145),
        R(-tW/2,-31,tW,67,19,on?'#90552e':'#ca975a',on?edge:'#996338',2.8)+
        R(-tW/2,-33,tW,62,18,on?colors[i]:'#fff3d0',on?edge:'#b87a3e',on?4:2.5)+
        label(0,8,lo+'–'+hi,tall?25:29,'#4c2c18',1.25)+hitBox(-tW/2,-33,tW,68,17),
        btn('page-'+i,`第 ${lo} 到 ${hi} 關，${title}`,`aria-pressed="${on}"`));
    }).join('');
    const current=PRESETS.slice(first,first+CONFIG.pageSize);
    const titleY=top+(tall?244:236),header=G(T(0,titleY),ink('M-204 -10 h86 M118 -10 h86',2.6,'#c58d4a')+
      label(0,0,CONFIG.chapters[page],33,'#59331e',1.2)+C(-105,-10,5,'#be7336')+C(105,-10,5,'#be7336'));
    const grid=current.map((p,n)=>{
      const i=first+n,done=state.cleared.has(i),active=state.stage===i,cols=tall?2:3;
      const x=(n%cols-(cols-1)/2)*(tall?292:274),y=top+(tall?391:355)+Math.floor(n/cols)*(tall?224:189);
      const height=tall?184:154,hh=height/2,bd=active?'#904719':'#b37b40';
      const birdType=[0,4,2,3,5,1,6][(page*3+n)%7];
      return G(T(x,y),R(-116,-hh+6,232,height,21,'#d49858',bd,3)+
        R(-116,-hh,232,height,21,active?colors[page]:'#fffae3',bd,active?4.5:2.5)+
        U('bird'+birdType,5,hh-63,tall?.62:.5)+label(0,hh-19,`第 ${i+1} 關`,28)+
        (done?U('littleStar',86,27-hh,.6):'')+hitBox(-116,-hh,232,height+6,21),
        btn('level-'+i,`第 ${i+1} 關${done?'，已過關':''}`,active?'aria-current="true"':''));
    }).join('');
    const footer=G(T(0,H/2-(tall?62:55)),U('littleStar',-118,-9,.53)+
      label(18,1,count===PRESETS.length?'全部通關！':`已過關 ${count} / ${PRESETS.length}`,28,'#603919',.92));
    return R(0,0,w,h,0,'#30200f','none',0,'opacity=".51" data-act="close"')+
      G(T(w/2,h/2,fit),G('',paper+head+tabs+header+grid+footer+close,'role="dialog" aria-modal="true" aria-label="選擇關卡"'));
  }
  function modal(state){
    const {modal:kind,stage}=state,el=$('dialog'),{w,h,portrait}=cam;
    for(const id of ['game','controls','friends']){
      $(id).setAttribute('aria-hidden',kind?'true':'false');
      $(id).querySelectorAll('[role=button]').forEach(n=>n.setAttribute('tabindex',kind?-1:0));
    }
    if(!kind){el.innerHTML='';return}
    if(kind==='stages'){el.innerHTML=stageBook(state);return}
    const close=G(T(402,-269,.7),woodDisc(ink('M-17 -17 L17 17 M-17 17 L17 -17',8)) ,btn('close','關閉','class="woodButton"'));
    let content='';
    const font='#542f18';
    const smallBird=(x,y,id,left=false)=>G(`translate(${x} ${y-7}) scale(${left?-.414:.414} .414)`,U('seat')+U('bird'+id,0,-40));
    const medallion=(x,y,t)=>G(T(x,y),C(0,0,21,'#fed967','#91501f',2.8)+label(0,9,t,25,font,1));
    const card=(x,y,title,art,caption)=>G(T(x,y),R(-177,-91,354,207,24,'#fff8dc','#d89d51',2.4)+art+label(0,67,title,28)+label(0,98,caption,21,'#784421',.65));
    const button=(x,y,a,t)=>G(T(x,y),plaque(215,74)+label(0,10,t,27)+hitBox(-107,-37,214,80,17),btn(a,t,'class="woodButton"'));
    if(kind==='help'){
      content=label(0,-222,'怎麼玩',48)+
       label(0,-166,'交換小鳥的位置，讓每條紅線都變成金色！',27,font,.72)+
       card(-190,-42,'點選兩隻小鳥',
         smallBird(-80,18,0)+smallBird(79,18,1,true)+medallion(-140,-56,1)+medallion(141,-56,2),
         '各點一下，就會交換。')+
       card(190,-42,'拖到樹樁上',
         smallBird(-92,18,2)+U('seat',92,11,.43)+P('M-53 -41 Q6 -85 86 -22','none','#d69225',7,'stroke-dasharray="5 13"')+
         P('M59 -19 L97 -14 L86 -46Z','#d69225'),
         '空樹樁也可以停喔！')+
       G('translate(0 131)',U('knot',-307,-6,.63)+label(-158,3,'紅結數變成 0 就過關',24,font,.55)+
         G('translate(69 -5) scale(.34)',woodDisc(ink('M18 -14 A23 23 0 1 0 22 4 M20 -22 L19 -7 L6 -10',9)))+
         label(214,3,'按住 0.8 秒可重置',24,font,.55))+
       button(-246,212,'sound',AUDIO.enabled?'音效開啟':'音效關閉')+button(0,212,'stages','選擇關卡')+
       (state.won?button(246,212,'next','下一關'):button(246,212,'hint','提示下一步'));
    }
    if(portrait && h/w>1.22){
      const boxH=1040;
      const frame=R(-319,-boxH/2+9,638,boxH,37,'#81451f',edge,6)+
        R(-319,-boxH/2,638,boxH,37,fill('woodrim'),edge,5)+R(-305,-boxH/2+15,610,boxH-30,30,fill('seal'),edge,3.7);
      const shut=G(T(282,46-boxH/2,.77),woodDisc(ink('M-17 -17 L17 17 M-17 17 L17 -17',8)),btn('close','關閉','class="woodButton"'));
      const head=label(0,boxH/-2+91,'怎麼玩',51)+U('leaf',-195,boxH/-2+88,.85,-51)+U('bud',-190,boxH/-2+93,.68,2);
      const detail=
        label(0,-372,'換換位置，讓紅線都變成金色！',30,font,.9)+
        G(T(0,-235,1.26),card(0,0,'點選兩隻小鳥',smallBird(-80,18,0)+smallBird(79,18,1,true)+medallion(-140,-56,1)+medallion(141,-56,2),'各點一下，就會交換。'))+
        G(T(0,47,1.26),card(0,0,'拖到樹樁上',smallBird(-92,18,2)+U('seat',92,11,.43)+P('M-53 -41 Q6 -85 86 -22','none','#d69225',7,'stroke-dasharray="5 13"')+P('M59 -19 L97 -14 L86 -46Z','#d69225'),'空樹樁也可以停喔！'))+
        U('knot',-175,234,.64)+label(20,244,'紅結數變成 0 就過關',28,font,.7)+
        G('translate(-175 286) scale(.33)',woodDisc(ink('M18 -14 A23 23 0 1 0 22 4 M20 -22 L19 -7 L6 -10',9)))+
        label(20,295,'按住 0.8 秒可重置',28,font,.7)+
        button(-124,360,'sound',AUDIO.enabled?'音效開啟':'音效關閉')+button(124,360,'stages','選擇關卡')+
        (state.won?button(0,450,'next','下一關'):button(0,450,'hint','提示下一步'));
      el.innerHTML=R(0,0,w,h,0,'#30200f','none',0,'opacity=".51" data-act="close"')+G(T(w/2,h/2,Math.min((w-68)/660,(h-90)/(boxH+28))),G('',frame+head+detail+shut,
        `class="reveal" role="dialog" aria-modal="true" aria-label="怎麼玩"`));
      return;
    }
    const fit=Math.min((w-54)/928,(h-48)/690,portrait?1.24:1.17);
    el.innerHTML=R(0,0,w,h,0,'#30200f','none',0,'opacity=".51" data-act="close"')+G(T(w/2,h/2,fit),G('',
      R(-438,-301,876,611,37,'#81451f',edge,6)+R(-438,-310,876,611,37,fill('woodrim'),edge,5)+
      R(-424,-295,848,581,29,fill('seal'),edge,3.7)+ink('M-385 -280 H-168 M-386 270 H-200 M200 270 H386',3,'#efc480')+
      U('leaf',-350,-213,.81,-46)+U('bud',-345,-213,.65,16)+U('leaf',341,-210,.71,59)+content+close,
      `class="reveal" role="dialog" aria-modal="true" aria-label="怎麼玩"`));
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motion(el,frames,time,extra={}){
    if(el&&!reduced&&el.animate)return el.animate(frames,{duration:time,easing:'ease-in-out',...extra});
  }
  function burst(points){
    if(reduced)return;
    const target=$('celebration');
    for(const {x,y} of points){
      const wrapper=document.createElementNS(svg.namespaceURI,'g');
      wrapper.setAttribute('transform',T(x,y));
      wrapper.innerHTML=rep(9,i=>G('',U('spark',0,0,.46+rand()*.41)));
      target.appendChild(wrapper);
      [...wrapper.children].forEach((p,i)=>{
        const a=i*Math.PI*2/9,r=61+rand()*60;
        motion(p,[{transform:'scale(.25)',opacity:.8},{opacity:1,offset:.36},{transform:`translate(${Math.sin(a)*r}px,${Math.cos(a)*r}px) scale(.55)`,opacity:0}],580+rand()*145);
      });
      setTimeout(()=>wrapper.remove(),725);
    }
  }
  function confetti(){
    if(reduced)return;
    const g=document.createElementNS(svg.namespaceURI,'g');
    g.innerHTML=rep(55,i=>G(T(rand()*cam.w,-45-rand()*110),G('',P('M0 0 Q-15 -12 -6 -27 Q17 -22 0 0Z',['#ff8662','#f5bd37','#f6d38a','#9ccb59','#fc9dba','#ffe765'][i%6],'#a86835',1.1))));
    $('celebration').append(g);
    [...g.children].forEach(n=>{
      const m=(rand()-.5)*302;
      motion(n.firstElementChild,[{transform:'translate(0,0) rotate(0deg)'},{transform:`translate(${-m}px,${cam.h*.5}px) rotate(217deg)`,opacity:.95,offset:.55},{transform:`translate(${m}px,${cam.h+190}px) rotate(475deg)`,opacity:.15}],2280+rand()*1310,{delay:rand()*600,easing:'linear'});
    });
    setTimeout(()=>g.remove(),4300);
  }
  function progress(f){
    $('timer').setAttribute('stroke-dashoffset',1-f);
    $('timer').setAttribute('opacity',f>0?1:0);
  }
  function wiggle(){
    motion($('resetPose'),[0,-8,7,-5,3,0].map(a=>({transform:`rotate(${a}deg)`})),450);
    $('reset').classList.add('glowing');setTimeout(()=>$('reset').classList.remove('glowing'),500);
  }
  function init(){seed=72;$('art').innerHTML=gradients()+nature()+stumps()+ropeArt()+def('cherry',blossom())+def('maple',maple())}
  function announce(s){$('status').textContent=s}
  return {$,svg,init,draw,bring,posts,yarn,point,target,routine,hint,modal,motion,burst,confetti,reduced,progress,wiggle,announce,
    get layout(){return layout},get camera(){return cam}};
})();
// 6. INPUT — one active pointer owns a gesture, including outside the SVG.
const INPUT=(()=>{
  const {svg,point}=RENDERER;
  let active=null,frame=0,alarm=0;
  function cancelRing(){
    clearTimeout(alarm);cancelAnimationFrame(frame);
    if(RENDERER.$('timer'))RENDERER.progress(0);
  }
  function finishHold(){
    if(!active||active.act!=='reset'||active.done||active.aborted)return;
    if(performance.now()-active.time<CONFIG.holdMs)return;
    active.done=true;cancelRing();GAME.reset();
  }
  function ring(){
    if(!active||active.act!=='reset'||active.aborted||active.done)return;
    const f=Math.min(1,(performance.now()-active.time)/CONFIG.holdMs);
    RENDERER.progress(f);
    if(f>=1)finishHold();else frame=requestAnimationFrame(ring);
  }
  function start(act,id,p){
    if(active||GAME.busy)return;
    AUDIO.unlock();
    const seat=GAME.seatOf(act);
    active={id,act,seat,p,time:performance.now(),done:false,aborted:false,drag:false};
    if(act==='reset'){
      alarm=setTimeout(finishHold,CONFIG.holdMs+2);frame=requestAnimationFrame(ring);
    }
  }
  function abort(){
    if(!active)return;
    const a=active;active=null;cancelRing();
    if(a.drag)GAME.cancelDrag();
    if(typeof a.id==='number'&&svg.hasPointerCapture(a.id))svg.releasePointerCapture(a.id);
  }
  function end(where){
    if(!active)return;
    const a=active;
    if(a.act==='reset'){
      finishHold();cancelRing();
      if(!a.done&&!a.aborted){RENDERER.wiggle();AUDIO.pluck(316);RENDERER.announce('按住 0.8 秒就能重新開始')}
    }
    active=null;
    if(a.aborted||a.act==='reset')return;
    if(a.drag){GAME.drop(where);return}
    if(a.seat!==-1)GAME.tap(a.seat);else GAME.action(a.act);
  }
  function move(p){
    if(!active||active.aborted||active.done)return;
    const a=active,d=Math.hypot(p.x-a.p.x,p.y-a.p.y);
    if(a.seat!==-1){
      if(!a.drag&&d>12&&GAME.canDrag(a.seat)){a.drag=true;GAME.pick(a.seat,a.p)}
      if(a.drag)GAME.dragTo(p);
      else if(d>55)a.aborted=true;
    }else if(d>(a.act==='reset'?68:48)){a.aborted=true;cancelRing()}
  }
  function init(){
    svg.addEventListener('pointerdown',e=>{
      if(active||GAME.busy||e.button!==0||!e.isPrimary)return;
      e.preventDefault();
      const act=e.target.closest('[data-act]')?.dataset.act||'ground';
      start(act,e.pointerId,point(e));svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove',e=>{
      if(!active||e.pointerId!==active.id)return;
      e.preventDefault();move(point(e));
    });
    svg.addEventListener('pointerup',e=>{
      if(!active||active.id!==e.pointerId)return;
      e.preventDefault();
      const p=point(e);move(p);end(p);
      if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
    });
    for(const name of ['pointercancel','lostpointercapture'])svg.addEventListener(name,e=>{if(active?.id===e.pointerId)abort()});
    svg.addEventListener('contextmenu',e=>e.preventDefault());
    window.addEventListener('blur',abort);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)abort()});
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape'){abort();GAME.action(GAME.modal?'close':'ground');return}
      if(e.key==='Tab'&&GAME.modal){
        const all=[...RENDERER.$('dialog').querySelectorAll('[role=button]')];
        if(all.length){
          e.preventDefault();
          const idx=all.indexOf(document.activeElement);
          all[(idx+(e.shiftKey?-1:1)+all.length)%all.length].focus({preventScroll:true});
        }
        return;
      }
      if((e.code!=='Space'&&e.key!=='Enter')||e.repeat)return;
      const act=e.target.closest?.('[data-act]')?.dataset.act;
      if(act){e.preventDefault();start(act,'keys',{x:0,y:0})}
    });
    window.addEventListener('keyup',e=>{
      if(active?.id==='keys'&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();end(active.p)}
    });
  }
  return {init,abort};
})();

// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
  const {$,motion}=RENDERER;
  const frames=list=>list.map(transform=>({transform}));
  const blink=(el,slow=false)=>motion(el,frames(['scaleY(1)','scaleY(.09)','scaleY(.09)','scaleY(1)']),slow?480:188);
  function bird(id,voice=true,delay=0){
    const piece=$('piece'+id);
    if(!piece)return;
    if(voice)AUDIO.bird(GAME.preset.birds[id].type);
    motion(piece.querySelector('.jump'),frames(['translateY(0)','translateY(-33px) rotate(4deg)','translateY(0)','translateY(-9px)','translateY(0)']),580,{delay});
    motion(piece.querySelector('.feather'),frames(['rotate(0deg)','rotate(42deg)','rotate(-5deg)','rotate(33deg)','rotate(0deg)']),540,{delay});
    blink(piece.querySelector('.eye'));
  }
  function owl(clap=false){
    if(!clap)AUDIO.owl();
    blink($('owlEyes'),true);
    motion($('owlHead'),frames(['rotate(0deg)','rotate(-12deg)','rotate(8deg)','rotate(0deg)']),875);
    motion($('scarf'),frames(['scale(1)','scale(1.13)','scale(.99)','scale(1.065)','scale(1)']),740);
    if(clap)for(const wing of ['owlLeft','owlRight'])motion($(wing),frames(['rotate(0deg)','rotate(-53deg)','rotate(11deg)','rotate(0deg)']),400,{iterations:3});
  }
  function basket(){
    AUDIO.basket();motion($('ball'),frames(['translate(0,0)','translate(-10px,-60px) rotate(9deg)','translate(0,0)','translate(2px,-16px)','translate(0,0)']),700);
  }
  function win(){
    AUDIO.win();owl(true);GAME.preset.birds.forEach(({id})=>bird(id,false,id*110));
    RENDERER.confetti();
  }
  function init(){
    setInterval(()=>{
      if(GAME.modal||document.hidden||GAME.busy)return;
      if(Math.random()<.25)blink($('owlEyes'),true);
      else blink($('piece'+Math.floor(Math.random()*GAME.preset.birds.length))?.querySelector('.eye'));
    },2100);
  }
  return {owl,basket,bird,win,init};
})();

// 8. GAME
const GAME=(()=>{
  const V=RENDERER,{$}=V,storeKey='little-birds-cleared-1';
  const state={stage:0,page:0,diff:'normal',preset:PRESETS[0],assignment:[],selected:-1,drag:null,won:false,modal:null,cleared:new Set()};
  let raf=0,animating=false,commit=null,lastTap={id:-1,time:0},lastFocus=null;
  const coords=()=>ENGINE.positions({stumps:V.layout.pts},state.assignment);
  const evaluate=points=>ENGINE.evaluateBoard(state.preset,state.assignment,points);
  const clearHint=()=>{$('hints').innerHTML=''};
  // Save each unfinished board separately so changing chapters never erases a puzzle.
  const trailKey='little-birds-last',boardKey=p=>`little-birds-board-${p.key}`;
  const stageKey='little-birds-stage',diffKey='little-birds-diff',genKey='little-birds-generated';
  // Preset boards keep their own saves; a generated board is saved whole, with its stage number.
  function enter(i,preset,restart){
    cancelAnimationFrame(raf);animating=false;commit=null;state.modal=null;
    const previous=restart?null:recall(boardKey(preset));
    const useSaved=Array.isArray(previous)&&previous.length===preset.stumps.length&&
      preset.initialAssignment.every(id=>previous.includes(id))&&!ENGINE.evaluateBoard(preset,previous).isWin;
    const assignment=useSaved?previous:preset.initialAssignment.slice();
    Object.assign(state,{stage:i,page:Math.floor(i/CONFIG.pageSize)%CONFIG.chapters.length,preset,assignment,won:false,selected:-1,drag:null});
    lastTap={id:-1,time:0};V.svg.classList.remove('carrying');
    save(stageKey,i);
    if(i<PRESETS.length){save(trailKey,preset.key);if(restart)save(boardKey(preset),null)}
    else save(genKey,{stage:i,preset,assignment:restart?null:assignment});
    V.draw(state);V.modal(state);V.announce(`第 ${i+1} 關，有 ${ENGINE.evaluateBoard(preset,assignment).crossings} 個結`);
  }
  function generated(i,restart=false){
    const saved=restart?null:recall(genKey);
    const preset=saved&&saved.stage===i&&saved.preset?saved.preset:GENERATOR.make(state.diff);
    enter(i,preset,restart);
    if(saved&&saved.stage===i&&Array.isArray(saved.assignment)&&!ENGINE.evaluateBoard(preset,saved.assignment).isWin){
      state.assignment=saved.assignment;V.draw(state);
    }
  }
  function recall(k){try{return JSON.parse(KPBStorage('bird-untangle-string').get(k))}catch{return null}}
  function save(k,v){try{KPBStorage('bird-untangle-string').set(k,JSON.stringify(v))}catch{}}
  function level(i,restart=false){
    if(i>=PRESETS.length){generated(i,restart);return}
    const preset=PRESETS[i];if(!preset)return;
    enter(i,preset,restart);
  }
  function reset(){
    AUDIO.pluck(392);level(state.stage,true);
    V.motion($('game'),[{opacity:.53},{opacity:1}],365);
  }
  function showModal(kind){
    if(!state.modal&&kind)lastFocus=document.activeElement;
    if(kind==='stages')state.page=Math.floor(state.stage/CONFIG.pageSize)%CONFIG.chapters.length;
    state.modal=kind;V.modal(state);
    if(kind){const dialog=$('dialog').querySelector('[role=dialog]');dialog.setAttribute('tabindex',-1);dialog.focus({preventScroll:true})}
    else if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  }
  function select(i){
    state.selected=i;V.posts(state,i);
    if(i!==-1){
      AUDIO.pluck(440+state.assignment[i]*34);V.announce('已選取'+state.preset.birds[state.assignment[i]].species);
    }
  }
  function helpMove(){
    if(state.won){EASTER_EGGS.owl();return}
    select(-1);
    const path=ENGINE.shortestPath(state.preset,state.assignment);
    if(path?.length){
      const [i,j]=path[0];V.hint(i,j,state.assignment);
      const name=k=>state.assignment[k]<0?'空樹樁':state.preset.birds[state.assignment[k]].species;
      V.announce(`交換${name(i)}和${name(j)}`);AUDIO.clear();
    }
  }
  function action(a){
    if(animating||state.drag)return;
    if(a==='sound'){
      AUDIO.toggle();V.modal(state);$('dialog').querySelector('[data-act=sound]')?.focus({preventScroll:true});return;
    }
    if(a==='ground'){
      if(!state.modal){clearHint();select(-1)}
      return;
    }
    if(a==='help'||a==='stages'){AUDIO.pluck(510);showModal(a);return}
    if(a==='close'){showModal(null);return}
    if(a.startsWith('page-')&&state.modal==='stages'){
      const n=Number(a.slice(5));
      if(!CONFIG.chapters[n]||state.page===n)return;
      state.page=n;AUDIO.pluck(450+32*n);V.modal(state);
      $('dialog').querySelector(`[data-act="${a}"]`)?.focus({preventScroll:true});return;
    }
    if(a.startsWith('diff-')&&state.modal==='stages'){
      const d=a.slice(5);if(!DIFFS[d])return;
      state.diff=d;save(diffKey,d);AUDIO.pluck(560);
      level(Math.max(state.stage+1,PRESETS.length));paintDiffs();return;
    }
    if(a.startsWith('level-')){
      const i=Number(a.slice(6));AUDIO.pluck(640);
      if(i===state.stage&&!state.won){showModal(null);return}
      level(i);return;
    }
    if(a==='hint'){if(state.modal)showModal(null);helpMove();return}
    if(a==='next'&&state.won){AUDIO.pluck(659);level(state.stage+1);return}
    if(a==='owl')EASTER_EGGS.owl();
    if(a==='basket')EASTER_EGGS.basket();
  }
  function seatOf(act){
    if(act.startsWith('seat-'))return Number(act.slice(5));
    if(act.startsWith('bird-'))return state.assignment.indexOf(Number(act.slice(5)));
    return -1;
  }
  function tap(i){
    if(state.modal||animating)return;
    clearHint();
    const id=state.assignment[i],previous=state.selected,now=performance.now();
    if(state.won){if(id!==-1)EASTER_EGGS.bird(id);return}
    if(i===previous){
      if(lastTap.id===id&&now-lastTap.time<670)EASTER_EGGS.bird(id);
      else select(-1);
    }else if(previous>=0)swap(previous,i);
    else if(id>=0)select(i);
    else {V.motion($('stump'+i).firstElementChild,[{opacity:.5},{opacity:1}],275);AUDIO.pluck(285)}
    lastTap={id,time:now};
  }
  function pick(i,press){
    clearHint();
    const id=state.assignment[i],home=V.layout.pts[i],points=coords();
    state.drag={i,id,press,home,position:home,points,over:-1,before:evaluate(points)};
    state.selected=-1;V.svg.classList.add('carrying');
    V.bring([id]);V.posts(state,-1);AUDIO.pluck(381);
  }
  function dragTo(p){
    const d=state.drag;if(!d)return;
    const {w,h}=V.camera;
    d.position={x:Math.max(38,Math.min(w-38,d.home.x+p.x-d.press.x)),y:Math.max(96,Math.min(h-32,d.home.y+p.y-d.press.y))};
    const next=V.target(p,d.i,state.assignment);
    if(next!==d.over){
      if(next>=0)AUDIO.pluck(522);
      d.over=next;V.posts(state,-1,d.over);
    }
    d.points[d.id]=d.position;
    const snapshot=evaluate(d.points);
    if(snapshot.crossings<d.before.crossings&&performance.now()-(d.lastTone||0)>240){
      AUDIO.pluck(710);d.lastTone=performance.now();
    }
    d.before=snapshot;V.yarn(state,d.points,snapshot,[d.id],14);
  }
  function cancelDrag(){
    state.drag=null;state.selected=-1;V.svg.classList.remove('carrying');V.routine(state);
  }
  function drop(p){
    const d=state.drag;
    if(!d)return;
    const j=V.target(p,d.i,state.assignment);
    state.drag=null;V.svg.classList.remove('carrying');
    swap(d.i,j<0?d.i:j,d.position);
  }
  function settle(i,j,before){
    animating=false;commit=null;
    if(i!==j)state.assignment=ENGINE.swapped(state.assignment,i,j);
    const points=coords(),after=evaluate(points);
    state.won=after.isWin;
    V.yarn(state,points,after);V.posts(state,-1);
    if(i===j)return;
    const cleared=[...before.intersectingEdgeSet].some(k=>!after.intersectingEdgeSet.has(k));
    if(after.crossings<before.crossings)V.burst(before.crossingPoints.filter(p=>!after.crossingPoints.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<10)));
    if(state.stage<PRESETS.length)save(boardKey(state.preset),after.isWin?null:state.assignment);
    else save(genKey,{stage:state.stage,preset:state.preset,assignment:after.isWin?null:state.assignment});
    if(after.isWin){
      state.cleared.add(state.stage);
      save(storeKey,[...state.cleared]);
      if(state.stage<PRESETS.length)save(trailKey,PRESETS[state.stage+1]?.key||null);
      V.announce('全部解開了！可以前往下一關。');EASTER_EGGS.win();
    }else{
      V.announce(`還有 ${after.crossings} 個結`);
      if(cleared)AUDIO.clear();else AUDIO.pluck(339);
    }
  }
  function swap(i,j,release=null){
    if(animating)return;
    state.selected=-1;V.posts(state,-1);animating=true;
    const {assignment}=state,a=assignment[i],b=assignment[j],pts=V.layout.pts;
    const start=coords(),before=evaluate(start),A=pts[i],B=pts[j],source=release||A;
    V.bring([b,a]);if(i!==j)AUDIO.swap();
    const time=performance.now(),duration=V.reduced?55:release?CONFIG.snapMs:CONFIG.swapMs;
    function arc(p,q,t,k){
      const len=Math.hypot(q.x-p.x,q.y-p.y)||1;
      const offset=4*t*(1-t)*Math.min(102,len*.245)*k;
      return {x:p.x+(q.x-p.x)*t-(q.y-p.y)/len*offset,y:p.y+(q.y-p.y)*t+(q.x-p.x)/len*offset};
    }
    commit=()=>settle(i,j,before);
    function step(now){
      const f=Math.min(1,Math.max(0,(now-time)/duration)),t=f*f*(3-2*f);
      if(f>=1){commit();return}
      const points=start.slice();
      points[a]=arc(source,B,t,release?.3:1);
      if(i!==j&&b>=0)points[b]=arc(B,A,t,1);
      V.yarn(state,points,evaluate(points),[a,b],26*Math.sin(t*Math.PI)+(release?14*(1-t):0));
      raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
  }
  // Difficulty buttons sit on the page, clear of the SVG HUD; picking one starts a fresh random level.
  function mountDiffs(){
    const bar=document.createElement('div');
    bar.id='diffs';bar.setAttribute('role','group');bar.setAttribute('aria-label','隨機出題難度');
    bar.innerHTML=Object.keys(DIFFS).map(k=>`<button type="button" data-diff="${k}">${DIFFS[k].label}</button>`).join('');
    bar.addEventListener('click',e=>{
      const d=e.target.dataset?.diff;if(!d||GAME.busy)return;
      state.diff=d;save(diffKey,d);AUDIO.pluck(560);
      level(Math.max(state.stage+1,PRESETS.length));paintDiffs();
    });
    document.body.appendChild(bar);paintDiffs();
  }
  function paintDiffs(){
    document.querySelectorAll('#diffs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.diff===state.diff)));
  }
  function init(){
    const saved=recall(storeKey);
    if(Array.isArray(saved))state.cleared=new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<PRESETS.length));
    const key=recall(trailKey),last=PRESETS.findIndex(p=>p.key===key);
    const unplayed=PRESETS.findIndex((p,i)=>!state.cleared.has(i));
    const savedDiff=recall(diffKey);if(DIFFS[savedDiff])state.diff=savedDiff;
    const savedStage=recall(stageKey);
    V.init();
    level(Number.isInteger(savedStage)&&savedStage>=PRESETS.length?savedStage:last>=0?last:Math.max(0,unplayed));
    INPUT.init();EASTER_EGGS.init();mountDiffs();
    let resizeFrame=0;
    window.addEventListener('resize',()=>{
      cancelAnimationFrame(resizeFrame);
      resizeFrame=requestAnimationFrame(()=>{
        INPUT.abort();if(commit){cancelAnimationFrame(raf);commit()}
        V.draw(state);V.modal(state);
      });
    });
  }
  return {init,reset,seatOf,action,tap,pick,dragTo,cancelDrag,drop,
    canDrag:i=>!state.won&&!state.modal&&state.assignment[i]>=0,
    get busy(){return animating},get preset(){return state.preset},get modal(){return state.modal},
    get stage(){return state.stage},get diff(){return state.diff},get assignment(){return state.assignment.slice()}};
})();

// 9. SELF_CHECK — verify all levels before drawing the first bird.
const SELF_CHECK=(()=>{
  let pass=true;
  const seen=new Set(),results=[];
  const check=(test,message)=>{console.assert(test,message);if(!test)pass=false};
  check(PRESETS.length===CONFIG.chapters.length*CONFIG.pageSize,'stage count');
  for(const p of PRESETS){
    const {key,stumps,birds,edges,initialAssignment:a,minRange}=p;
    check(!seen.has(key),key+' duplicated');seen.add(key);
    check(stumps.length<=7&&stumps.every(({id,x,y},i)=>id===i&&Number.isFinite(x)&&Number.isFinite(y)&&x>0&&x<1600&&y>0&&y<900),key+' coordinates');
    check(new Set(stumps.map(pt=>pt.x+','+pt.y)).size===stumps.length,key+' overlapping stumps');
    check(a.length===stumps.length&&new Set(a).size===a.length&&a.every(id=>id===-1||birds[id]?.id===id)&&birds.every((b,i)=>b.id===i&&a.includes(i)),key+' assignment');
    check(edges.every(([i,j])=>i!==j&&birds[i]&&birds[j])&&new Set(edges.map(e=>[...e].sort().join(','))).size===edges.length,key+' edges');
    const n=ENGINE.evaluateBoard(p,a).crossings,m=ENGINE.findMinSwapsToUntangle(p);
    check(n>=1&&n===p.expectedCrossings,key+' initial crossings');
    check(m>=1&&m<Infinity&&m>=minRange[0]&&m<=minRange[1],key+' min swaps');
    results.push([n,m]);
  }
  for(const d of Object.keys(DIFFS))for(let k=0;k<12;k++){
    const p=GENERATOR.make(d),D=DIFFS[d],m=ENGINE.findMinSwapsToUntangle(p);
    check(p.key!==PRESETS[0].key,d+' generated');
    check(p.birds.length>=D.birds[0]&&p.birds.length<=D.birds[1]&&p.edges.length>=D.edges[0],d+' size');
    check(ENGINE.evaluateBoard(p,p.initialAssignment).crossings>=1&&m>=D.swaps[0]&&m<=D.swaps[1],d+' solvable in range');
  }
  if(pass)console.info('小鳥解紅線｜'+PRESETS.length+' 關驗證通過（初始交點／最少交換） '+results.map(v=>v.join('/')).join(' · '));
  return {pass,results};
})();
GAME.init();
