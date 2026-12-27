'use strict';
// All game state uses row-major indices. A card is a movable pattern unless
// its row and column have been supplied. Presets are part of the givens.
const SHAPES = ['round','square','triangle'], COLORS = ['pink','white','brown'];
const ITEMS = Array.from({length:9}, (_,id)=>({id, shape:SHAPES[Math.floor(id/3)], color:COLORS[id%3]}));
const range = n => Array.from({length:n},(_,i)=>i);
const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
const randomStream = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function shuffled(a,rng){
  const out=a.slice();
  for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out;
}
const requirement = (id,kind='exact')=>kind==='exact' ? {exactId:id} : {[kind]:ITEMS[id][kind]};
function pattern(h,w,cells,r,c){
  const parts = [];
  cells.forEach((req,i)=>{if(req)parts.push({rOffset:Math.floor(i/w),cOffset:i%w,requirement:req})});
  return {type:'subgrid',rows:h,cols:w,cells:parts,r,c};
}
const SOLVER = (()=>{
  const bits = new Uint8Array(512);
  for(let i=1;i<512;i++)bits[i]=bits[i>>1]+(i&1);
  const allows=(req,id)=>!!ITEMS[id] && (req.exactId==null||req.exactId===id) &&
     (!req.color||req.color===ITEMS[id].color) && (!req.shape||req.shape===ITEMS[id].shape);
  const maskFor = req=>ITEMS.reduce((m,p)=>allows(req,p.id)?m|(1<<p.id):m,0);
  function placements(card,n){
    if(card.type!=='subgrid'){
      const req=card.requirement || (card.type==='exact'?{exactId:card.exactId??card.id}:card);
      return [[{index:card.r*n+card.c,mask:maskFor(req)}]];
    }
    const choices=[];
    for(let r=0;r<=n-card.rows;r++)for(let c=0;c<=n-card.cols;c++){
      if((card.r!=null && card.r!==r) || (card.c!=null && card.c!==c))continue;
      choices.push(card.cells.map(x=>({index:(r+x.rOffset)*n+c+x.cOffset,mask:maskFor(x.requirement)})));
    }
    return choices;
  }
  function search(data,n,limit=Infinity){
    const clues=Array.isArray(data)?{cards:data}:data;
    const ids=clues.ids || (n===3?range(9):[0,1,3,4]), total=n*n;
    const all=ids.reduce((m,id)=>m|1<<id,0), start=new Uint16Array(total).fill(all);
    const fail={count:0,first:null};
    if(bits[all]!==total)return fail;
    (clues.fixed || []).forEach((id,i)=>{if(id!=null)start[i]&=1<<id});
    const rules=[];
    for(const card of clues.cards){
      const opts=placements(card,n);
      if(!opts.length)return fail;
      if(opts.length===1) {
        for(const test of opts[0]){
          if(test.index<0||test.index>=total)return fail;
          start[test.index]&=test.mask;
        }
      } else rules.push(opts);
    }
    let count=0,first=null;
    // Intersect domains with every currently feasible alignment of each pattern.
    // Branch on cells, never on alignments, so two matching offsets cannot
    // cause the same completed board to be counted twice.
    function visit(dom){
      let used=0,changed;
      do{
        changed=false; used=0;
        for(let i=0;i<total;i++){
          const m=dom[i];
          if(!m)return;
          if((m&(m-1))===0){if(used&m)return; used|=m}
        }
        for(let i=0;i<total;i++)if(bits[dom[i]]>1 && (dom[i]&used)){
          dom[i]&=~used;changed=true;if(!dom[i])return;
        }
        for(const choices of rules){
          let viable=0;const union=new Uint16Array(total);
          options:for(const tests of choices){
            for(const t of tests)if(!(dom[t.index]&t.mask))continue options;
            viable++;
            const allowed=dom.slice();
            for(const t of tests)allowed[t.index]&=t.mask;
            for(let i=0;i<total;i++)union[i]|=allowed[i];
          }
          if(!viable)return;
          for(let i=0;i<total;i++)if(dom[i]!==union[i]){dom[i]=union[i];changed=true}
        }
      }while(changed);
      let cell=-1,min=10;
      for(let i=0;i<total;i++){const b=bits[dom[i]];if(b>1&&b<min){cell=i; min=b}}
      if(cell<0){
        count++;
        if(!first)first=Array.from(dom,m=>31-Math.clz32(m));
        return;
      }
      let available=dom[cell];
      while(available && count<limit){
        const branch=dom.slice();branch[cell]=available&-available;
        available&=available-1;visit(branch);
      }
    }
    if(!rules.length && start.every(m=>m===all)){
      let count=1;for(let i=2;i<=total;i++)count*=i;
      return {first:ids.slice(),count:Math.min(count,limit)};
    }
    visit(start);
    return {count,first};
  }
  function solvePuzzle(board,clues,size){
    const {count,first}=search(clues,size,2);
    if(count!==1)return null;
    let index=board.findIndex((v,i)=>v==null&&!board.includes(first[i]));
    if(index<0)index=board.indexOf(null);
    if(index<0)index=board.findIndex((v,i)=>v!==first[i]);
    if(index<0)return null;
    return {index,id:first[index],from:board.indexOf(first[index]),solution:first};
  }
  function locate(card,answer,n){
    return placements(card,n).find(tests=>tests.every(t=>(1<<answer[t.index])&t.mask)).map(t=>t.index);
  }
  return {countSolutions:(clues,size)=>search(clues,size).count, solvePuzzle,search,allows,locate};
})();
const {countSolutions,solvePuzzle}=SOLVER;
function makeLevels(){
  const rand=randomStream(0xCAFE2026), signatures=new Set(), result={2:[],3:[]};
  const classic=[0,4,8,7,2,3,5,6,1], exact=id=>requirement(id);
  function add(n,no,answer,stock,cards){
    const key=answer.join('');
    if(signatures.has(key)||(n===3&&no!==5&&key===classic.join('')))return false;
    const fixed=answer.map(id=>stock.includes(id)?null:id);
    const clues={ids:answer.slice().sort((a,b)=>a-b),fixed,cards};
    const test=SOLVER.search(clues,n,2);
    if(test.count!==1 || test.first.join('')!==key)return false;
    signatures.add(key);
    const highlights=cards.map(card=>SOLVER.locate(card,answer,n));
    result[n].push({n,no,answer,fixed,stock,cards,clues,highlights});
    return true;
  }
  for(let n of [2,3])for(let no=1;no<=(n===2?10:12);no++){
    if(n===3 && no===5){
      const cards=[pattern(1,3,[{color:'pink'},{shape:'square'},exact(8)]),
        pattern(2,2,[exact(7),exact(2),exact(5),{color:'pink'}]),
        pattern(1,3,[{shape:'triangle'},{color:'brown'},exact(3)])];
      if(!add(3,5,classic,[8,7,3,6],cards))throw Error('Invalid reference level');
      continue;
    }
    for(let attempt=0;attempt<1000;attempt++){
      let ids=range(9);
      if(n===2){
        const shapes=shuffled([0,3,6],rand).slice(0,2), colors=shuffled([0,1,2],rand).slice(0,2);
        ids=shapes.flatMap(s=>colors.map(c=>s+c));
      }
      const answer=shuffled(ids,rand);
      const free=n===2?(no<5?2:3):(no<6?4:no<10?5:6);
      const stock=shuffled(ids,rand).slice(0,free);
      const cards=[];
      if(n===2){
        const count=no<=3?1:2, groups=Array.from({length:count},()=>Array(4).fill(null));
        stock.forEach((id,j)=>{
          const how=(no<=2 || (no<8 && j===0))?'exact':(rand()<.5?'shape':'color');
          groups[j%count][answer.indexOf(id)]=requirement(id,how);
        });
        if(no>=5 && no<8)groups[1][answer.indexOf(stock[2])]=requirement(stock[2],groups[0][answer.indexOf(stock[2])].shape?'color':'shape');
        for(const group of groups)cards.push(pattern(2,2,group));
      }else{
        const rows=[[0,0,1,3],[1,0,1,3],[2,0,1,3]];
        const corners=[[0,0,2,2],[0,1,2,2],[1,0,2,2],[1,1,2,2]];
        let layout=no<=3?rows:no===4||no===7||no===9||no===12?corners:
          no===6||no===11?[rows[0],corners[2],corners[3]]:[corners[0],corners[1],rows[2]];
        for(const [r,c,h,w] of shuffled(layout,rand)){
          const group=range(w*h).map(i=>answer[(r+Math.floor(i/w))*n+c+i%w]);
          if(!group.some(id=>stock.includes(id)))break;
          const anchor=Math.floor(rand()*group.length);
          const reqs=group.map((id,j)=>{
            const showExact=j===anchor || rand()<(no<=2?.54:no<=6?.24:.10);
            return requirement(id,showExact?'exact':rand()<.51?'color':'shape');
          });
          cards.push(pattern(h,w,reqs));
        }
        if(cards.length!==layout.length)continue;
      }
      if(add(n,no,answer,stock,cards))break;
    }
    if(result[n].length!==no)throw Error('Puzzle generation exhausted');
  }
  return result;
}
const LEVELS=makeLevels();
function findSlot(x,y,spec,pad=12){
  const {cx,cy,step,n}=spec;
  const left=cx-step*n/2,top=cy-step*n/2;
  if(x<left-pad||x>left+step*n+pad||y<top-pad||y>top+step*n+pad)return -1;
  return clamp(Math.floor((y-top)/step),0,n-1)*n+clamp(Math.floor((x-left)/step),0,n-1);
}
function SELF_CHECK(){
  const check=(ok,what)=>{if(!ok)throw Error('SELF_CHECK: '+what)};
  const keys=new Set();
  for(const n of [2,3]){
    check(LEVELS[n].length===(n===2?10:12),'level count');
    check(countSolutions([],n)>1,'empty board');
    for(const p of LEVELS[n]){
      const key=p.answer.join('');
      check(!keys.has(key),'duplicate');keys.add(key);
      check(countSolutions(p.clues,n)===1,'unique '+n+'-'+p.no);
      check(new Set(p.fixed.filter(x=>x!==null).concat(p.stock)).size===n*n,'inventory');
      const b=p.fixed.slice();
      for(let k=0;k<p.stock.length;k++){
        const hint=solvePuzzle(b,p.clues,n);
        check(hint && b[hint.index]===null && !b.includes(hint.id),'hint');
        b[hint.index]=hint.id;
      }
      check(b.join('')===key,'answer');
      check(p.highlights.every(h=>h.every(i=>i>=0&&i<n*n)),'card placement');
    }
    const spec={cx:800,cy:510,step:576/n,n};
    const seen=new Set();
    for(let i=0;i<n*n;i++){
      const x=512+(i%n+.5)*spec.step,y=222+(Math.floor(i/n)+.5)*spec.step;
      for(const dx of [-.49,0,.49])for(const dy of [-.49,0,.49])
        check(findSlot(x+dx*spec.step,y+dy*spec.step,spec)===i,'snap overlap');
      seen.add(findSlot(x,y,spec));
    }
    check(seen.size===n*n && findSlot(-10,900,spec)===-1 && findSlot(1099,809,spec)===n*n-1,'bounds');
  }
  check(countSolutions([{type:'exact',r:0,c:0,id:0},{type:'exact',r:1,c:0,id:0}],3)===0,'invalid');
  return Object.freeze({passed:true,levels:keys.size});
}
const VERIFIED=SELF_CHECK();

// Vector artwork. Short paths form fibres and small flecks of pigment. All
// illustrations, including the clue miniatures, share the same SVG definitions.
const $=id=>document.getElementById(id);
const attr=(node,values)=>{for(const k in values)node.setAttribute(k,values[k]);return node};
const show=(el,on)=>{el.style.display=on?'':'none';el.setAttribute('aria-hidden',on?'false':'true')};
const put=(node,x=0,y=0,s=1,sy=s)=>node.setAttribute('transform',`translate(${x} ${y}) scale(${s} ${sy})`);
const use=(id,props='')=>`<use href="#${id}" ${props}/>`;
const path=(d,fill,stroke='none',width=0,props='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${props}/>`;
const line=(d,col,w,props='')=>path(d,'none',col,w,props);
const rect=(x,y,w,h,r,f,s='none',sw=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${o}/>`;
const circle=(x,y,r,f,s='none',sw=0,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${o}/>`;
const trans=(contents,x=0,y=0,s=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${contents}</g>`;
const group=(name,art,props='')=>`<g id="${name}" ${props}>${art}</g>`;
const rnd=randomStream(357013);
const fix=x=>Number(x.toFixed(2));
const join=(n,fn)=>range(n).map(fn).join('');
function paper(w,h,m,scale){
  return join(7,i=>{
    const n=i===6?m/55:i>3?m/8:m;
    const d=join(Math.floor(n),()=>{
      const x=fix(w*rnd()),y=fix(h*rnd()),a=rnd()*6.28,b=(.15+rnd()*(i===6?4.2:i>3?1.35:.6))*scale;
      return `M${x} ${y}l${fix(Math.cos(a)*b)} ${fix(Math.sin(a)*b)}`;
    });
    return line(d,i%2?'#fffbed':'#835431',[.46,.72,.98,1.2,.63,1.8,.8][i]*scale,`opacity="${[.17,.22,.07,.13,.14,.11,.2][i]}"`);
  });
}
$('flax').innerHTML=paper(389,353,1650,1.05);
$('grain').innerHTML=paper(119,109,1550,.86);
$('fibers').innerHTML=paper(267,233,980,1.46);
const coverage=(d,alpha=.46)=>path(d,'url(#grain)','none',0,`opacity="${alpha}"`);
const flavors=[
  {side:'url(#roseSide)',face:'url(#berry)',ink:'#843e34',shade:'#a44243',light:'#ffdfc3',rim:'#efa099'},
  {side:'url(#custard)',face:'url(#vanilla)',ink:'#8e6642',shade:'#b28d53',light:'#fffdf1',rim:'#f2deb3'},
  {side:'url(#darkSide)',face:'url(#cacao)',ink:'#4f2a1b',shade:'#53291c',light:'#d1936d',rim:'#975a40'}
];
const roundD='M0 -62C35 -62 62 -35 62 0C62 35 36 62 0 62C-35 62 -62 36 -62 1C-62 -35 -36 -62 0 -62Z';
const squareD='M-41 -58Q1 -62 43 -57Q55 -55 57 -43Q62 -3 57 41Q55 55 43 57Q-2 62 -43 57Q-55 55 -57 42Q-62 0 -57 -42Q-55 -56 -41 -58Z';
const cubeD='M-9 -51Q0 -55 9 -51L51 -28Q60 -23 60 -12L61 12Q61 23 52 29L10 53Q1 58 -10 53L-51 30Q-61 25 -61 15L-60 -13Q-60 -24 -51 -29Z';
const tartD='M-61 11Q-65 18 -62 26L-52 50Q-49 55 -39 56Q2 61 43 55Q51 54 53 48L62 24Q65 18 60 10Q37 -26 10 -44Q0 -53 -11 -44Q-39 -23 -61 11Z';
const pastryEdge='M-60 12Q-60 6 -54 4Q-53 -3 -46 -5Q-46 -12 -39 -13Q-39 -20 -32 -21Q-31 -28 -24 -29Q-22 -37 -15 -37Q-12 -44 -7 -43Q0 -53 8 -43Q15 -44 18 -37Q25 -38 28 -30Q35 -29 36 -22Q42 -21 44 -14Q51 -12 51 -6Q58 -3 57 3Q64 7 61 15Q66 25 55 27Q50 35 41 30Q33 38 23 32Q13 39 4 33Q-4 40 -14 33Q-24 38 -32 32Q-41 36 -48 30Q-58 32 -59 24Q-66 21 -60 12Z';
const ganache='M-49 14C-37 -5 -14 -29 -3 -34Q0 -36 5 -33Q35 -10 49 14Q53 21 45 22Q8 26 -44 22Q-54 21 -49 14Z';
const pinkFrost='M-32 -43C-26 -47 1 -55 -10 -45C-15 -40 -38 -28 -43 -18C-49 -6 -38 -7 -23 -17C-2 -31 16 -42 26 -38C42 -30 3 -14 -18 3C-46 26 -36 35 -15 20C0 10 26 -10 38 -9C57 -6 23 11 13 24C2 37 7 44 20 37Q33 28 36 34';
const whiteFrost='M-50 -27C-44 -39 -18 -53 -7 -55C1 -57 -14 -45 -23 -36C-47 -13 -65 10 -51 4C-24 -9 17 -55 30 -49C41 -45 5 -23 -22 7C-56 43 -46 43 -28 29C-6 13 35 -28 47 -24C57 -20 26 4 9 26C-10 52 -10 54 9 38C23 26 42 8 51 8C59 10 21 34 24 44';
function piping(d,tone='white',w=6){
  const pal={
    white:['#824221','#d7a272','#f8e2bb','#fff8dd'],
    ivory:['#a27442','#c5a164','#f8e6bc','#fffdf0'],
    cocoa:['#371c12','#4d2115','#945638','#c58764'],
    pink:['#7a3229','#b75351','#f09692','#ffd0bd']
  }[tone];
  return line(d,pal[0],w+2.2,'transform="translate(.7 1.7)" opacity=".35"')+
    line(d,pal[1],w+1,'transform="translate(.3 .65)"')+line(d,pal[2],w)+
    line(d,pal[3],w*.45,'transform="translate(-.65 -.85)" opacity=".87"');
}
function truffle(id){
  const c=flavors[id];
  let face=circle(0,1,62.5,c.side,c.ink,3.6)+circle(-.6,-1.6,60.7,c.face,c.shade,1.2)+
    line('M-56 -13Q-43 -55 -5 -58',c.light,3.6,'opacity=".33"')+
    line('M-52 24C-27 72 44 67 57 9',c.shade,5.5,'opacity=".14"')+
    path('M-48-21Q-38-51-8-51C-17-48-27-43-31-31C-37-23-42-18-48-21Z',c.light,'none',0,'opacity=".25"');
  if(id===0)face+=piping(pinkFrost,'white',5.5);
  if(id===1){
    face+=piping('M-15 36C-55 22 -37 -49 10 -46C49 -44 48 8 13 7C-12 6 -11 -24 3 -19','ivory',6.6)+
      line('M-49-17C-61 17 -32 51 12 48',c.shade,4,'opacity=".45"')+
      line('M-49 -20C-61 16 -32 49 12 46',c.light,3.2)+
      line('M26 36Q51 26 54 0','#ac7841',5.5,'opacity=".33"')+
      line('M25 34Q49 24 53 0','#fffae1',3.7);
  }
  if(id===2)face+=piping('M-51 -13C-57 22 -2 37 24 15C58 -15 31 -59 -4 -46C-34 -35 -23 -4 -3 -11C14 -17 7 -33 0 -27','cocoa',7.9)+
    line('M-39-18Q-36-33-23-39','#ffdcaa',5,'opacity=".19"')+
    line('M-45 26Q-12 59 28 33','#552817',4.8,'opacity=".2"');
  return face+coverage(roundD);
}
function praline(id){
  const c=flavors[id%3];
  return path(squareD,c.side,c.ink,3.5,'transform="translate(0 1)"')+
    path(squareD,c.face,c.shade,2,'transform="translate(-1 -4) scale(.947 .91)"')+
    line('M-52 -15Q-52 -44 -44 -48Q-36 -53 -6 -52',c.light,3,'opacity=".62"')+
    line('M-41 46Q0 50 40 46Q48 45 50 35',c.shade,4,'opacity=".42"')+
    piping(whiteFrost,id===4?'ivory':'white',id===4?5.1:4.25)+coverage(squareD,.5);
}
function cube(id,mini=false){
  const c=flavors[id%3];
  const top='M-8 -49Q0 -53 8 -49L50 -26Q58 -21 50 -15L10 9Q0 15 -10 9L-51 -15Q-57 -21 -50 -26Z';
  return path(cubeD,c.side,c.ink,3.4)+
    path('M0 13L51-15Q58-19 58-9V14Q58 22 49 27L6 51Q0 54 0 49Z',c.shade,'none',0,'opacity=".3"')+
    path(top,id===3?'url(#roseTop)':c.face,c.rim,2)+
    line('M-55 -17L-11 8Q0 16 11 8L53-17',c.light,4,'opacity=".62"')+
    line('M-47 -25L-8-46Q0-50 9-45L48-24',c.light,2.5,'opacity=".47"')+
    line('M-3 17L-2 49',c.light,3.6,'opacity=".53"')+
    path('M-9 11Q-2 17 -2 34L0 34Q-1 18 8 11Z',c.light,'none',0,'opacity=".58"')+
    (mini?'':piping('M-34-34Q-30-39-21-35C-2-29 22-13 30-5Q34-2 35 36','pink',5.2)+
      piping('M-35 39Q-35 13-33 0C-33-7-21-14-5-23Q20-39 29-37Q34-37 35-34','pink',5.3))+
    coverage(cubeD);
}
function creamPeak(pink){
  const main=pink?'#f7adab':'#fff7dd',rim=pink?'#a14242':'#c6a26b',shade=pink?'#d87473':'#e0c18b',white=pink?'#ffe3ce':'#fffef3';
  const shell='M-37 15Q-47 1-31-5Q-30-15-19-18Q-10-19-6-29Q-4-35 2-30C13-22 28-22 30-10Q44-3 38 10Q34 18 18 17Q2 24-11 18Q-29 22-37 15Z';
  return `<g filter="url(#soft)">`+path(shell,shade,rim,2.6)+path(shell,main,'none',0,'transform="translate(-1 -1) scale(.93 .91)"')+
    path('M-33-4Q-13-6-12-12Q0-18-4-28Q5-20-3-12Q-11-4-33-4ZM-28 17C-31-5 13 7 8-24Q18 2-12 6Q-25 9-28 17ZM-6 18Q25 5 18-18Q32 4 5 18ZM19 16Q31 9 28-8Q42 7 19 16Z',shade,'none',0,'opacity=".95"')+
    line('M-34 5Q-27-1-16-1M-23-9Q-6-12-5-20M-18 13Q2 9 9 0',white,5,'opacity=".84"')+
    line('M8 12Q20 6 21-5',white,3.7,'opacity=".68"')+'</g>';
}
function tart(id,mini=false){
  const c=flavors[id%3],brown=id===8;
  return path(tartD,c.side,c.ink,3.4)+
    join(11,i=>{const x=i*10-50;return line(`M${x} 22L${x*.86} ${48-3*Math.abs(x)/50}`,i%2?c.shade:c.light,6,'opacity=".19"')})+
    line('M-45 51Q-2 57 44 51',c.shade,4,'opacity=".42"')+
    path(pastryEdge,brown?'#9d6345':id===7?'#f0d4a4':'#c97657',c.ink,2.9)+
    line('M-58 20Q-55 28-47 26Q-40 32-33 28Q-22 34-15 29Q-6 35 3 30Q10 35 22 28Q32 33 42 26Q50 30 56 24',c.light,2.9,'opacity=".68"')+
    path(ganache,c.face,c.ink,2.6)+
    line('M-44 15Q-20-15 0-29',c.light,3,'opacity=".56"')+
    (brown||mini?piping('M-35 3C-31-7 -3-27 2-24C11-20-46 14-30 9C-16 3 8-17 15-13C25-8-29 19-12 16C-2 14 19-2 26 0C30 2 0 20 18 16Q32 10 37 13',brown?'cocoa':'ivory',3.4):id===7?creamPeak(false):trans(creamPeak(true),0,-4,.67))+
    coverage(tartD,.53);
}
function sweetDefs(){
  return ITEMS.map(({id})=>{
    const d=id<3?roundD:id===3?cubeD:id<6?squareD:tartD;
    const art=id<3?truffle(id):id===3?cube(3):id<6?praline(id):tart(id);
    const mini=id>=3&&id<6?cube(id,true):id>=6?tart(id,true):use('sweet'+id);
    const stockD=id<3?roundD:id===3?cubeD:id<6?squareD:tartD;
    return group('sweet'+id,art)+group('mini'+id,mini)+
      group('shadow'+id,path(d,'#59301c','none',0,'transform="translate(2 6) scale(1.027)" opacity=".45" filter="url(#blur5)"')+
        path(d,'#381b10','none',0,'transform="translate(.6 3)" opacity=".36" filter="url(#blur2)"'))+
      group('dent'+id,
        path(stockD,'#efd4ad','#f8dcb4',5,'transform="translate(0 3) scale(1.19 1.22)"')+
        path(stockD,'url(#recess)','#8a6340',3.4,'transform="scale(1.19 1.22)"')+
        path(stockD,'url(#grain)','#ab845b',2,'transform="translate(1 2) scale(1.155 1.17)"')+
        path(stockD,'none','#704b33',2,'transform="translate(-1 -2) scale(1.17 1.17)" opacity=".54"'));
  }).join('');
}


function polar(t,r){return fix(Math.sin(t)*r)+' '+fix(Math.cos(t)*r)}
function cupDefs(){
  const count=32,ang=Math.PI*2/count;
  const edge='M'+join(count,i=>`${polar(i*ang,85.5+rnd())} L${polar((i+.5)*ang,81+rnd())} L`).slice(0,-1)+'Z';
  const folds=join(count,i=>{
    const a=i*ang;
    return path(`M${polar(a,86)}L${polar(a+ang/2,81.2)}L${polar(a+ang*.39,52)}L${polar(a,52)}Z`,'#75441e','none',0,`opacity="${fix(.11+rnd()*.13)}"`)+
      path(`M${polar(a,86)}L${polar(a-ang/2,81.2)}L${polar(a-ang*.51,52)}L${polar(a,52)}Z`,'#fff4de','none',0,`opacity="${fix(.11+rnd()*.27)}"`)+
      line(`M${polar(a,84.5)}L${polar(a,54)}`,'#fff2dc',1.05,'opacity=".32"');
  });
  const center=circle(0,0,53.2,'url(#cupBase)','#a17b51',1,'opacity=".99"')+
    join(9,i=>{let x=10.7*(i-4),y=fix(Math.sqrt(51*51-x*x));return line(`M${x} -${y}V${y}`,'#8d6037',2,'opacity=".06"')+
      line(`M${x+2} -${y}V${y}`,'#ffedc2',2,'opacity=".11"')})+
    line('M-51 14A53 53 0 0 1 40 -34','#865937',3.8,'opacity=".37"')+
    line('M-40 35A53 53 0 0 0 52 3','#fde5be',2,'opacity=".44"');
  return group('paperCup',
    rect(-87,-84,174,174,18,'#efcfab','#edd2af',2)+
    rect(-86,-86,172,172,17,'url(#well)','#875f40',2.9)+
    rect(-82,-82,164,164,15,'none','#775136',2.2,'opacity=".47"')+
    rect(-82,-78,164,162,14,'url(#grain)','none',0,'opacity=".56"')+
    path(edge,'#5a3319','#4b2817',2,'transform="translate(1 4)" filter="url(#blur5)" opacity=".45"')+
    path(edge,'url(#cup)','#6a452c',3.7)+folds+path(edge,'url(#cupLight)')+center+
    path(edge,'url(#grain)','#754d31',1.2,'opacity=".67"'));
}
function inkMarks(){
  const dashed='stroke-dasharray="7 7"';
  function wax(i){
    const hue=['#ee9696','#f1d9a7','#8e5841'][i];
    const light=['#ffbbb1','#fff4d5','#bd8263'][i];
    let d='';
    for(let j=0;j<42;j++){
      const a=-56+j*2.76,x0=Math.max(-29,a-29), x1=Math.min(29,a+29),y0=a-x0,y1=a-x1;
      const jx=()=>fix(rnd()*5-2.5);
      d+=`M${fix(x0+jx())} ${fix(y0+jx())}Q${fix(a/2+jx())} ${fix(a/2+jx())} ${fix(x1+jx())} ${fix(y1+jx())}`;
    }
    return group('color'+i,line(d,hue,6.3,'opacity=".85"')+line(d,hue,3.6)+line(d,light,.85,'opacity=".25"')+rect(-30,-30,60,60,5,'url(#grain)'));
  }
  return group('shape0',circle(0,0,31,'none','#73513d',3,dashed))+
    group('shape1',rect(-31,-30.5,62,61,6,'none','#73513d',3,dashed))+
    group('shape2',line('M-27 28Q-35 28-31 21L-3-25Q0-30 4-24L31 22Q35 28 28 28Z','#73513d',3,dashed))+
    join(3,wax);
}
function frame(w,h,r=24,type='cream',m=12){
  const x=-w/2,y=-h/2;
  return `<g filter="url(#lift)">`+
    rect(x,y+4,w,h,r,'url(#edge)','#825a3a',2.2)+
    rect(x,y,w,h,r,'url(#kraft)','#a37955',2.45)+
    rect(x+2.5,y+2.5,w-5,h-6,r-2,'none','#fff0ce',2,'opacity=".65"')+
    rect(x+m,y+m+2,w-m*2,h-m*2,r*.55,'#e5c7a2','#f6ddb6',2.9)+
    rect(x+m,y+m,w-m*2,h-m*2,r*.55,`url(#${type})`,'#755137',3.25)+
    rect(x+m+3,y+m+2,w-m*2-6,h-m*2-7,r*.5,'none','#d9b685',2,'opacity=".25"')+
    rect(x+2,y+2,w-4,h-4,r-1,'url(#grain)','none',0,'opacity=".39"')+
    rect(x+2,y+2,w-4,h-4,r-1,'url(#fibers)','none',0,'opacity=".32"')+'</g>';
}
function woodenBox(){
  return `<g filter="url(#deepLift)">`+
    rect(-335,-334,670,673,27,'#a7805c','#916542',2.45)+
    rect(-335,-336,670,671,26,'url(#kraft)','#a47c57',2.8)+
    rect(-332,-333,664,664,23,'none','#f7e0bc',2.6,'opacity=".8"')+
    rect(-323,-323,646,646,17,'url(#boxEdge)','#66412c',3.5)+
    rect(-320,-320,640,640,15,'none','#e1b388',3.5,'opacity=".79"')+
    rect(-313,-314,626,629,12,'url(#boardWall)','#89583a',2.7)+
    path('M-313-312H312L294-294H-294Z','#5c3222','none',0,'opacity=".43"')+
    path('M-312 312H312L293 294H-294Z','#a86d4d','none',0,'opacity=".52"')+
    path('M-312-311L-295-295V295L-312 311Z','#d49a75','none',0,'opacity=".21"')+
    path('M312-311L295-295V295L312 311Z','#5c321f','none',0,'opacity=".28"')+
    line('M-328 -328L-291-291M328 -328L291 -291M-328 328L-291 291M328 328L291 291','#553222',2.8,'opacity=".53"')+
    line('M-329 -324L-292-287M325 -328L288 -291M-329 325L-293 289M325 328L288 291','#f0c491',1.4,'opacity=".3"')+
    rect(-298,-298,596,596,14,'url(#base)','#54311e',3.45)+
    rect(-294,-295,588,589,10,'none','#8c5736',2,'opacity=".19"')+
    rect(-334,-334,668,668,25,'url(#grain)','none',0,'opacity=".7"')+
    rect(-332,-332,664,664,25,'url(#fibers)','none',0,'opacity=".6"')+'</g>';
}
function bow(){
  return `<g stroke="#995040" stroke-width="3.1">`+
    path('M-19 7Q-60 69-122 61L-105 34-126 9Q-74 26-32-6ZM20 7Q60 69 122 61L105 34 126 9Q74 26 32-6Z','url(#ribbon)','#944837',3.3)+
    join(2,i=>`<g transform="scale(${i===0?1:-1} 1)">`+
      path('M10-11Q101-90 99-23C100 29 53 19 12 9Z','url(#ribbon)','#995040',3.2)+
      path('M26 0Q91-41 89-14Q86 11 26 6Z','#b25250','#ae5149',2.2)+
      line('M22 -13Q71 -50 85 -39','#ffe3cc',5,'opacity=".73"')+'</g>')+
    rect(-21,-21,42,43,13,'url(#ribbon)','#944837',3.2)+line('M-14 -5Q-14-15 4-15','#ffdbc3',4)+'</g>';
}
function makeLid(){
  return group('lidPanel',frame(688,688,30,'karton',13)+
    rect(-309,-309,618,618,20,'none','#a27951',4,'stroke-dasharray="8 10"')+
    rect(-43,-345,86,692,6,'url(#ribbon)','#9c5543',3)+rect(-345,-43,690,86,5,'url(#ribbon)','#9c5543',3)+
    line('M-32-338V338M32-338V338M-338-32H338M-338 32H338','#ffebd3',2.6,'stroke-dasharray="6 7"')+
    rect(-341,-341,682,682,20,'url(#grain)','none',0,'opacity=".56"')+trans(bow(),0,0,1.87,-5));
}
function badge(){
  const outer='M-21-29L-13-44Q0-58 14-43L19-39H119Q145-39 145-13V17Q145 42 120 42H37Q28 55 11 48L0 43-13 50Q-35 58-37 37L-36 20-48 5Q-58-12-43-24Z';
  return `<g filter="url(#lift)">`+path(outer,'url(#edge)','#80573c',2.7,'transform="translate(0 4)"')+
    path(outer,'url(#kraft)','#a78159',2.7)+
    rect(0,-29,134,60,14,'url(#ivory)','#71492e',3.4)+rect(-6,-27,46,56,9,'#f8efdb')+
    path(outer,'url(#grain)','none',0,'opacity=".57"')+trans(use('star'),0,1,1.015)+'</g>'+
    '<text id="number" class="digits" x="84" y="18">05</text>';
}
function action(name,index,label,content,hit,extra=''){
  return `<g role="button" tabindex="0" aria-label="${label}" data-act="${name}" data-i="${index}" id="${name}${index}" ${extra}>${content}${hit}</g>`;
}
const hitRect=(x,y,w,h)=>rect(x,y,w,h,0,'transparent','none',0,'class="hit"');
const hitCircle=r=>circle(0,0,r,'transparent','none',0,'class="hit"');
const ngrid=(n,col)=>join(n*n,i=>{const step=n===2?17.6:12.6;return rect(((i%n)-n/2)*step+1.35,(Math.floor(i/n)-n/2)*step+1.35,step-2.7,step-2.7,n===2?3.3:2.3,col)});
function toolbar(){
  const toggler=frame(189,78,33,'trayBase',7)+
    [2,3].map((n,i)=>trans(action('mode',n,n===2?'四格，簡單':'九格，進階',
      group('active'+n,rect(-42,-31,84,62,24,'url(#honey)','#875333',2.7)+rect(-38.5,-27.5,77,55,20,'none','#fff1bc',2.2)+rect(-40,-30,80,59,20,'url(#grain)'))+
      group('inactive'+n,rect(-42,-31,84,62,24,'url(#cream)','#976f48',2.3)+rect(-40,-29,80,58,21,'url(#grain)','none',0,'opacity=".4"'))+
      ngrid(n,'#74482f'),hitRect(-44,-49,88,98)),i?43:-43,0)).join('');
  return group('leftHud',action('levels',0,'選擇關卡',badge(),hitRect(-63,-62,222,124))+
    trans(toggler,277,0))+
    group('rightHud',['soundOn','bulb','restart','question'].map((id,i)=>
      trans(action(['sound','hint','reset','help'][i],0,['音效','提示','按住 0.8 秒，重新開始','遊戲說明'][i],
        group('pop'+i,`<g filter="url(#lift)">${use('btn')}</g>`+use(id,`id="icon${i}"`))+
        (i===2?'<circle id="progress" r="38.8" stroke="#f9b32a" stroke-width="6.7" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)" visibility="hidden"/>':''),hitCircle(56)),i*104,0)).join(''));
}
function nextButton(){
  const ribbon=path('M-10-27Q-91-39-120-20L-103 2-117 29Q-71 19-15 35ZM10-27Q91-39 120-20L103 2 117 29Q71 19 15 35Z','url(#ribbon)','#975344',3.1)+
    rect(-77,-30,154,74,15,'#b76356','#88432f',2.2)+rect(-77,-37,154,74,15,'url(#ribbon)','#88432f',2.4)+
    rect(-69,-30,138,60,11,'none','#ffe6d1',2.7,'stroke-dasharray="5 6"')+
    trans(use('btn'),0,0,1.17)+path('M-9-20Q-14-23-14-16V16Q-14 23-8 20L20 4Q26 0 20-4Z','url(#gold)','#7a4827',3.6);
  return action('play',0,'下一關',group('nextArt',ribbon,'filter="url(#lift)"'),hitRect(-127,-58,254,116));
}


const labels=['草莓圓巧克力','香草圓巧克力','可可圓巧克力','草莓方糖','香草方糖','可可方糖','草莓三角塔','香草三角塔','可可三角塔'];
const svgText=(x,y,s,value,other='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="#5d3b28" font-weight="700" text-anchor="middle" ${other}>${value}</text>`;
const sheetDims={help:[858,642],tall:[566,1008],levels:[824,598]};
function helpSheet(){
  const label=(y,txt)=>svgText(105,y,26,txt,'text-anchor="middle"');
  const track=line('M-43 0H31','#b77c41',5,'stroke-dasharray="2 11"')+path('M22 -8L34 0 22 8','none','#ad7441',4);
  const diagrams=[
    trans(use('paperCup'),60,0,.45)+trans(use('sweet0'),-62,0,.52)+track,
    rect(-97,-32,194,64,1,'#fff7e5','#785136',2.8)+line('M-32 -32V32M32 -32V32','#785136',2.8)+
      trans(use('color0'),-64,0,.75)+trans(use('shape1'),0,0,.78)+trans(use('mini8'),64,0,.4),
    join(3,i=>trans(rect(-23,-18,46,36,6,'url(#cream)','#906440',2.6)+trans(use(['mini0','shape2','color2'][i]),0,0,i===0?.225:.32),-85+32*i,-12+11*i,1,-11+12*i))+
      trans(track,19,0,.52)+trans(ngrid(3,'#936442'),72,0,1.6)+line('M82 17L91 28 110 3','#608159',7),
    trans(use('btn')+use('restart')+circle(0,0,39,'none','#efac30',6,'stroke-dasharray="189 300" transform="rotate(-90)"'),0,0,.91)
  ];
  const copy=[['把甜點拖進空紙托','也可以先點甜點，再點空位。'],['看圖找線索','色塊看顏色，虛線看形狀，甜點圖要配對。'],['把線索拼在一起','點一下線索卡，看看亮起來的是哪幾格。'],['按住重來鍵 0.8 秒','點燈泡看下一步，點星星選關。']];
  const tall=svgText(0,-418,36,'甜點九宮格推理')+
    join(4,i=>trans(
      (i<3?line('M-232 95H232','#c8a276',2,'stroke-dasharray="3 8" opacity=".65"'):'')+
      trans(diagrams[i],0,-47,.79)+svgText(0,20,29,copy[i][0])+
      svgText(0,61,23,['也可以先點甜點，再點空位。','看顏色、虛線形狀，或找一樣的甜點。','點線索卡，看看哪些格子會亮起來。','點燈泡看下一步，點星星選關。'][i]),0,-292+192*i))+
    svgText(0,399,23,'九宮格第 05 關有三張線索。')+
    svgText(0,434,23,'配上盒內的甜點，只有一種排法。');
  const wide=svgText(0,-242,40,'甜點九宮格推理')+
    join(4,i=>trans(
      (i<3?line('M-358 57H358','#c8a276',2,'stroke-dasharray="3 8" opacity=".65"'):'')+
      trans(diagrams[i],-239,0)+label(-7,copy[i][0])+svgText(105,29,21.2,copy[i][1],'font-weight="500"'),0,-158+114*i))+
    svgText(0,275,20,'九宮格第 05 關的三張線索，配上盒內的甜點，只有一種排法。');
  return group('helpWide',frame(...sheetDims.help,33,'cream',16)+wide)+
    group('helpTall',frame(...sheetDims.tall,33,'cream',16)+tall);
}
function levelSheet(){
  return svgText(0,-228,38,'選擇關卡')+
    group('pickerMode',group('label2',ngrid(2,'#966443'))+group('label3',ngrid(3,'#966443')))+
    svgText(0,-162,25,'九宮格','id="pickerText"')+
    join(12,i=>action('choose',i+1,'第 '+(i+1)+' 關',
      group('chooseArt'+i,rect(-78,-52,156,104,19,'url(#karton)','#e19732',4,'visibility="hidden" id="selected'+i+'"')+
        frame(141,91,19,'cream',7)+
        svgText(0,11,36,String(i+1).padStart(2,'0'),'class="digits newnum"')+
        trans(group('starDone'+i,use('star')),54,-32,.53)),
      hitRect(-83,-58,166,116)));
}
function cluePool(i){
  const ink=join(9,k=>group('mark'+i+k,
    rect(-43.5,-43.5,87,87,0,'none','#6e503a',2.95)+use('sweet0',`id="markIcon${i}${k}"`)));
  const card=use('face0',`id="paper${i}"`)+
    rect(-158,-90,316,180,20,'none','#ffc357',6,`id="cardGlow${i}" filter="url(#halo)" opacity="0"`)+group('diagram'+i,ink);
  return action('card',i,`線索卡 ${i+1}`,group('cardLift'+i,card),rect(-177,-107,354,214,0,'transparent','none',0,`id="cardArea${i}" class="hit"`));
}
function cellPool(i){
  const ring=(id,r,sw,col)=>rect(-r,-r,2*r,2*r,19,'none',col,sw,`id="${id}${i}" filter="url(#halo)" opacity="0"`);
  return action('cell',i,'空紙托',group('cupTap'+i,use('paperCup'))+ring('peek',86,4.6,'#ffdd7e')+
    ring('target',85,6,'#ffe18e')+hitRect(-98,-98,196,196));
}
function candyPool(i){
  return action('piece',i,labels[i],group('wiggle'+i,
    circle(0,0,72,'#fff7bf','#f3b637',4.5,`opacity="0" id="pick${i}" filter="url(#halo)"`)+
    use('shadow'+i)+use('sweet'+i)),hitRect(-78,-78,156,156));
}
const artHeights=[196,218,150,300,246,270];
function buildScene(){
  $('art').innerHTML=sweetDefs()+cupDefs()+inkMarks()+
    artHeights.map((h,i)=>group('face'+i,frame(330,h,24,'ivory'))).join('')+
    group('crate0',frame(239,660,27,'trayBase',13))+
    group('crate1',frame(322,660,27,'trayBase',13))+
    group('crate2',frame(842,210,27,'trayBase',13))+
    group('crate3',frame(239,533,27,'trayBase',13))+
    group('crate4',frame(239,620,27,'trayBase',13));
  $('boxBase').innerHTML=woodenBox();
  $('cells').innerHTML=join(9,cellPool);
  $('supply').innerHTML=use('crate0','id="trayArt"')+rect(-132,-342,264,684,21,'transparent','none',0,'class="hit" id="trayArea" data-act="tray"');
  $('reservoirs').innerHTML=join(6,i=>use('dent0',`id="reservoir${i}"`));
  $('cards').innerHTML=join(4,cluePool);
  $('candies').innerHTML=join(9,candyPool);
  $('toolbar').innerHTML=toolbar();
  $('lid').innerHTML=makeLid();
  $('next').innerHTML=nextButton();
  $('feedback').innerHTML=group('trail',join(7,i=>circle(0,0,5,'#ffde80','#be7738',1.7,`id="point${i}"`))+use('sweet0','id="ghost" opacity=".82"'))+
    group('hand',use('glint'));
  $('following').innerHTML=group('moving',use('shadow0','id="dragShade" transform="translate(0 7)"')+use('sweet0','id="dragArt"'));
  const colors=['#f8be53','#e78389','#8dbfb5','#b2ce82','#efa273','#f7d383','#d397b9'];
  $('particles').innerHTML=join(63,i=>group('fx'+i,i<3?use(['glint','heart','glint'][i]):
    i%3===0?trans(use('star'),0,0,.26):i%3===1?circle(0,0,6.5,colors[i%7],'#906240',.8):
      path('M-7 8L2 -9 9 6Z',colors[i%7],'#9d6948',1),'style="display:none"'));
  $('dialog').innerHTML=group('helpSheet',helpSheet())+
    group('levelsSheet',frame(...sheetDims.levels,33,'cream',16)+levelSheet())+
    action('close',0,'關閉',use('btn')+use('cross'),hitCircle(57));
  $('modal').setAttribute('aria-hidden','true');
  show($('next'),false);show($('following'),false);show($('trail'),false);show($('hand'),false);
}
const svg=$('scene'),stage=$('stage');
const saved=(()=>{
  try{return JSON.parse(KPBStorage('dessert-grid-logic').get('sweet-cups-v1')) || {}}catch{return {}}
})();
const completed=new Set(Array.isArray(saved.done)?saved.done:[]);
let sound=saved.sound!==false;
const current={2:clamp(parseInt(saved.easy)||1,1,10),3:clamp(parseInt(saved.hard)||5,1,12)};
let size=saved.mode===2?2:3,level,board,won=false,picked=null,modal=null;
let layout,modeSnapshot={},modalFocus,liveHint=null,input=null;
const save=()=>{try{KPBStorage('dessert-grid-logic').set('sweet-cups-v1',JSON.stringify({easy:current[2],hard:current[3],mode:size,done:[...completed],sound}))}catch{}};
const idKey=(n,no)=>n+'-'+no;
const pos=(x,y,s=1)=>({x,y,s});
const place=(node,p)=>put(node,p.x,p.y,p.s);
const getHome=id=>layout.tray.spots[level.stock.indexOf(id)];
const atPiece=id=>board.indexOf(id)>=0?layout.cells[board.indexOf(id)]:getHome(id);
function measure(){
  const w=svg.clientWidth||innerWidth,h=svg.clientHeight||innerHeight,ratio=w/h,portrait=ratio<.94;
  const scale=Math.min(w/1600,h/900);
  const spaceW=w/scale,spaceH=h/scale;
  const W=portrait?900:1600;
  const H=portrait?clamp(W/ratio,1380,1880):clamp(W/ratio,900,1250);
  const factor=Math.min(spaceW/W,spaceH/H);
  put(stage,800-W*factor/2,450-H*factor/2,factor);
  const more=(H-900)/350,drop=H-1380;
  const b=portrait?1+Math.min(.14,drop*.0005):1+.155*more;
  const cx=W/2,cy=portrait?480+drop*.27:510+more*196;
  const step=576/size*b, pieceScale=step/192;
  const cells=range(size*size).map(i=>pos(cx+(i%size-(size-1)/2)*step,cy+(Math.floor(i/size)-(size-1)/2)*step,pieceScale));
  const count=level.stock.length,many=count>4;
  const tray=portrait ? {...pos(450,cy+336*b+139+drop*.098),w:842,h:210,type:2} :
    {...pos(many?208-12*more:218-34*more,cy,many?1+.055*more:1+.12*more),w:many?322:239,h:count===2?533:count===3?620:660,type:many?1:count===2?3:count===3?4:0};
  tray.spots=range(count).map(i=>{
    const dx=portrait?(i-(count-1)/2)*Math.min(222,801/count):many?(i===4&&count===5?0:(i%2-.5)*146):0;
    const dy=portrait?0:many?(Math.floor(i/2)-1)*198:(i-(count-1)/2)*(count===2?234:count===3?192:152);
    const s=portrait?Math.min(1.11,4.98/count):(many?.83:count<4?1.19:1);
    return pos(tray.x+dx*tray.s,tray.y+dy*tray.s,s*tray.s);
  });
  const len=level.cards.length,cardScale=portrait?Math.min(1.2,(842-(len-1)*17)/(len*330)):1+.063*more;
  const remaining=H-(tray.y+113),lowCenter=H-remaining/2;
  const cards=level.cards.map((card,i)=>{
    if(portrait && len===4 && remaining>=416){
      const sc=Math.min(1.2,(remaining-82)/440);
      return {...pos(450+(i%2-.5)*(330*sc+27),lowCenter+(Math.floor(i/2)-.5)*(218*sc+24),sc),type:1,h:218};
    }
    if(portrait && len===3 && remaining>=419){
      const cluster=level.cards.findIndex(c=>c.rows===2);
      const solo=cluster>=0?cluster:1;
      const sc=Math.min(1.18,(remaining-64)/426);
      const lone=i===solo;
      const sy=lone?Math.min(1.25,sc*1.17):sc;
      const type=lone?3:0;
      const dir=lone?1:-1;
      const x=450+dir*(330*(lone?sc:Math.min(1.25,sc*1.17))+23)/2;
      const y=lowCenter+(lone?0:(i===((solo===0)?1:0)?-1:1)*(196*sc+23)/2);
      return {...pos(x,y,sy),h:artHeights[type],type};
    }
    let type=portrait?(len===4?3:len===3?5:4):len===4?2:len===3?(i===1?1:0):3;
    const x=portrait?450+(i-(len-1)/2)*(cardScale*330+17):1371+28*more;
    const y=portrait?(tray.y+113+H)/2:cy+(i-(len-1)/2)*(len===4?170:len===3?232:328)*cardScale;
    return {...pos(x,y,cardScale),h:artHeights[type],type};
  });
  const hud=portrait?.967:1+.14*more;
  const left=portrait?pos(66,73+drop*.05,hud):pos(93,86+more*31,hud);
  const right=portrait?pos(840-312*hud,left.y,hud):pos(1600-85*hud-312*hud,left.y,hud);
  const next=portrait?pos(450,tray.y,.99):pos(800,left.y,hud);
  return {W,H,portrait,factor,cx,cy,step,n:size,b,cells,tray,cards,left,right,next,scale:scale*factor};
}
function drawCard(i){
  const node=$('card'+i),d=layout.cards[i],card=level.cards[i];
  show(node,!!card);if(!card)return;
  place(node,d);attr($('paper'+i),{href:'#face'+d.type});
  attr($('cardArea'+i),{width:354,height:d.h+24,y:-d.h/2-12});
  attr($('cardGlow'+i),{y:-d.h/2+6,height:d.h-12});
  const unit=Math.min(260/card.cols,(d.h-(d.type===2?39:54))/card.rows,(level.n===2||layout.portrait)?115:88);
  const reads=[];
  for(let k=0;k<9;k++){
    const row=Math.floor(k/card.cols),col=k%card.cols,g=$('mark'+i+k),icon=$('markIcon'+i+k);
    show(g,k<card.rows*card.cols);if(k>=card.rows*card.cols)continue;
    put(g,(col-(card.cols-1)/2)*unit,(row-(card.rows-1)/2)*unit,unit/87);
    const entry=card.cells.find(e=>e.rOffset===row&&e.cOffset===col);
    show(icon,!!entry);if(!entry){reads.push('空白');continue}
    const t=entry.requirement,ci=COLORS.indexOf(t.color),si=SHAPES.indexOf(t.shape);
    const href=t.exactId!=null?(size===2?'sweet':'mini')+t.exactId:ci>=0?'color'+ci:'shape'+si;
    reads.push(labels[t.exactId] || ['粉紅色','奶油白色','可可色'][ci] || ['圓形','正方形','三角形'][si]);
    attr(icon,{href:'#'+href,transform:t.exactId!=null?'scale(.495)':'scale(1)'});
  }
  node.setAttribute('aria-label',`線索卡 ${i+1}，${card.rows} 排 ${card.cols} 欄，${reads.join('、')}`);
}
function positionPiece(id){
  const g=$('piece'+id),p=atPiece(id),locked=level.fixed.includes(id),at=board.indexOf(id);
  show(g,!!p);if(!p)return;
  place(g,p);
  attr(g,{'data-locked':locked,'aria-pressed':picked===id,
    'aria-label':labels[id]+(at>=0?'，第 '+(Math.floor(at/size)+1)+' 排第 '+(at%size+1)+' 格':'，在托盤')+(locked?'，固定':'')});
}
function updatePieces(){
  for(let i=0;i<9;i++){
    positionPiece(i);
    if(i<board.length)attr($('cell'+i),{'aria-label':`第 ${Math.floor(i/size)+1} 排第 ${i%size+1} 格，${labels[board[i]]||'空紙托'}`,tabindex:board[i]===null?'0':'-1'});
  }
}
function positionDialog(){
  if(!modal)return;
  const tall=modal==='help' && layout.portrait;
  const [w,h]=sheetDims[tall?'tall':modal];
  show($('helpTall'),tall);show($('helpWide'),!tall);
  const r=Math.min(1.28,(svg.clientWidth-22)/w,(svg.clientHeight-32)/h);
  const k=Math.min(svg.clientWidth/1600,svg.clientHeight/900);
  put($('dialog'),800,450,r/k);
  put($('close0'),w/2-58,-h/2+57,.74);
}
function drawScene(){
  layout=measure();
  const {cx,cy,b,left,right,next,tray,cells}=layout;
  put($('boxBase'),cx,cy,b);put($('lid'),cx,cy,b);
  place($('leftHud'),left);place($('rightHud'),right);
  place($('next'),next);
  attr($('trayArt'),{href:'#crate'+tray.type});
  place($('supply'),tray);
  attr($('trayArea'),{x:-tray.w/2-12,y:-tray.h/2-12,width:tray.w+24,height:tray.h+24});
  for(let i=0;i<9;i++){
    show($('cell'+i),i<cells.length);
    if(i<cells.length)place($('cell'+i),cells[i]);
    if(i<6){
      const p=tray.spots[i],g=$('reservoir'+i);
      show(g,!!p);
      if(p){place(g,p);attr(g,{href:'#dent'+level.stock[i]})}
    }
    if(i<4)drawCard(i);
  }
  updatePieces();
  for(const n of [2,3]){
    show($('active'+n),size===n);show($('inactive'+n),size!==n);
    attr($('mode'+n),{'aria-pressed':size===n});
  }
  const num=String(level.no).padStart(2,'0');
  if($('number').textContent!==num)$('number').firstChild.nodeValue=num;
  attr($('levels0'),{'aria-label':`第 ${num} 關，點此選關`});
  soundIcon();positionDialog();
}
function soundIcon(){
  attr($('icon0'),{href:sound?'#soundOn':'#soundOff'});
  attr($('sound0'),{'aria-pressed':sound,'aria-label':sound?'關閉音效':'開啟音效'});
}


// The first gesture unlocks audio on touch devices. All sound is synthesized.
const audio=(()=>{
  let ctx,out,noise;
  function unlock(){
    try{
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC)return;
        ctx=new AC();out=ctx.createGain();out.gain.value=sound?.42:0;out.connect(ctx.destination);
        noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.6),ctx.sampleRate);
        const wave=noise.getChannelData(0);
        for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1;
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function mute(){if(out)out.gain.setTargetAtTime(sound?.42:0,ctx.currentTime,.012)}
  function note(f,d,v,delay=0,end=f,type='sine'){
    const start=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(f,start);
    if(f!==end)osc.frequency.exponentialRampToValueAtTime(end,start+d*.78);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(v,start+.007);
    gain.gain.exponentialRampToValueAtTime(.0001,start+d);
    osc.connect(gain);gain.connect(out);
    osc.start(start);osc.stop(start+d+.01);
  }
  function breeze(delay,len,center,tone,vol){
    const t=ctx.currentTime+delay,b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    b.buffer=noise;f.type='bandpass';f.Q.value=.96;
    f.frequency.setValueAtTime(center,t);f.frequency.exponentialRampToValueAtTime(tone,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+len*.19);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    b.connect(f);f.connect(g);g.connect(out);b.start(t,Math.random()*.04);b.stop(t+len);
  }
  function wood(freq,delay,vol=.35){
    note(freq,.37,vol,delay,freq*.995);note(freq*3.01,.12,vol*.18,delay);note(freq*.55,.074,vol*.26,delay);
  }
  function play(name){
    if(!sound||!ctx||ctx.state==='closed')return;
    switch(name){
      case 'paper':
        for(let i=0;i<5;i++)breeze(.021*i,.044+Math.random()*.044,1800+Math.random()*2400,970,.074+Math.random()*.09);
        break;
      case 'drop':wood(523.25,0);note(1440,.19,.072,.042);note(1975,.25,.042,.084);break;
      case 'tap':note(260,.17,.4,0,118);breeze(0,.07,870,80,.24);break;
      case 'boing':note(395,.12,.21,0,239);note(236,.26,.22,.073,580);break;
      case 'swish':breeze(0,.34,3600,452,.12);note(698,.25,.08,.05,1050);break;
      case 'slide':breeze(0,.48,460,2380,.24);breeze(.12,.35,1870,520,.19);break;
      case 'hint':wood(783.99,.012,.23);wood(1046.5,.14,.23);break;
      case 'win':
        [523.25,659.25,784,1046.5,987.77,1174.66,1567.98].forEach((f,i)=>{
          wood(f,i*.118,.26);note(f*2,.55,.048,i*.118+.023);
        });
        [523.25,659.25,784,1046.5].forEach((f,i)=>note(f,.82,.11,.83+i*.05));break;
      default:wood(740,0,.14);
    }
  }
  return {unlock,play,mute};
})();


const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clips=new Map();
function halt(node){
  const a=clips.get(node);
  if(a){a.onfinish=null;a.cancel();clips.delete(node)}
}
function motion(node,frames,ms,opts={},done){
  halt(node);
  if(!node.animate){if(done)done();return}
  const duration=reduced.matches?Math.min(125,ms):ms;
  const a=node.animate(frames,{duration,easing:'ease-in-out',...opts,delay:reduced.matches?0:(opts.delay||0)});
  clips.set(node,a);
  a.onfinish=()=>{clips.delete(node);if(done)done()};
  return a;
}
function transforms(node,values,ms,opts,done){return motion(node,values.map(transform=>({transform})),ms,opts,done)}
const rest='translate(0px,0px) scale(1) rotate(0deg)';
const translate=(x,y)=>`translate(${x}px,${y}px)`;
const pulse=(el,times=2)=>motion(el,[{opacity:.1},{opacity:1,offset:.24},{opacity:.94,offset:.67},{opacity:0}],790,{iterations:times});
function liftCard(i){
  transforms($('cardLift'+i),[rest,'translate(0px,-9px) scale(1.026) rotate(-.9deg)','translate(0px,-6px) scale(1.017) rotate(.7deg)',rest],510);
  if(level.cards.length===4){
    transforms($('diagram'+i),[rest,'scale(1.16)','scale(1.13)',rest],1270);
  }
}
function choosePiece(id){
  if(picked!=null){
    const last=$('pick'+picked);last.setAttribute('opacity',0);
    $('piece'+picked).setAttribute('aria-pressed','false');
  }
  picked=id;
  if(id!=null){
    $('pick'+id).setAttribute('opacity','.88');$('piece'+id).setAttribute('aria-pressed','true');
  }
}
function tinyStars(p){
  for(let i=0;i<3;i++){
    const node=$('fx'+i);
    show(node,true);
    const dx=(i-1)*65,dy=-63+(i===1?-20:16),s=p.s;
    const t=(x,y,k,deg)=>translate(p.x+x*s,p.y+y*s)+` scale(${k*s}) rotate(${deg}deg)`;
    motion(node,[{transform:t(dx*.5,dy*.45,.03,0),opacity:0},
      {transform:t(dx,dy,1.1,10),opacity:1,offset:.37},{transform:t(dx*1.36,dy-62,.5,-9),opacity:0}],640,
      {delay:i*44,fill:'backwards',easing:'ease-out'},()=>show(node,false));
  }
}
function bounce(id){
  const swirl=id===0||id===2;
  transforms($('wiggle'+id),[rest,'translate(0px,6px) scale(1.12,.83) rotate(-6deg)',
    `translate(0px,-12px) scale(.93,1.13) rotate(${swirl?45:8}deg)`,
    'translate(0px,2px) scale(1.04,.94) rotate(-7deg)','translate(0px,-2px) scale(.98,1.04) rotate(3deg)',rest],555);
  tinyStars(atPiece(id));audio.play(swirl?'swish':'boing');
}
function tapCup(i){
  transforms($('cupTap'+i),[rest,'scale(.932)', 'scale(1.015)',rest],297);
  audio.play('tap');
}
function peek(i){
  clearHint();choosePiece(null);
  liftCard(i);audio.play('paper');pulse($('cardGlow'+i),1);
  for(let k=0;k<9;k++)halt($('peek'+k));
  level.highlights[i].forEach(k=>pulse($('peek'+k),3));
}
let closeCard=-1;
function nearClue(id,p){
  const index=layout.cards.findIndex(({x,y,s,h},i)=>
    Math.abs(x-p.x)<217*s && Math.abs(y-p.y)<(h/2+56)*s &&
    level.cards[i].cells.some(({requirement:r})=>SOLVER.allows(r,id)));
  if(index===closeCard)return;
  clearAffinity();
  if(index>=0){
    closeCard=index;
    const g=$('cardGlow'+index);halt(g);g.setAttribute('opacity','.95');
    transforms($('cardLift'+index),[rest,'rotate(-1.1deg) scale(1.023)','rotate(.8deg) scale(1.02)',rest],410);
  }
}
function clearAffinity(){
  if(closeCard!==-1)$('cardGlow'+closeCard).setAttribute('opacity',0);
  closeCard=-1;
}
function clearHint(){
  if(!liveHint)return;
  const {index}=liveHint;
  halt($('ghost'));halt($('trail'));show($('trail'),false);
  halt($('peek'+index));liveHint=null;
}
function guide(){
  if(won){celebrate(false);return}
  clearHint();
  const h=solvePuzzle(board,level.clues,size);
  if(!h)return;
  liveHint=h;choosePiece(h.id);audio.play('hint');
  pulse($('peek'+h.index),4);
  const from=atPiece(h.id),to=layout.cells[h.index],g=$('ghost');
  attr(g,{href:'#sweet'+h.id});
  const loc=u=>pos(from.x+(to.x-from.x)*u,from.y+(to.y-from.y)*u-57*Math.sin(u*Math.PI),from.s*(1-u)+to.s*u);
  for(let i=0;i<7;i++)place($('point'+i),loc((i+1)/8));
  show($('trail'),true);
  const frames=range(17).map(i=>{
    const p=loc(i/16);return {transform:translate(p.x,p.y)+` scale(${p.s*.86})`,opacity:i===0||i===16?0:.73,offset:i/16};
  });
  motion(g,frames,1530,{iterations:2},()=>{if(liveHint===h)show($('trail'),false)});
}
function gliding(id,start,kind='place'){
  const end=atPiece(id);
  const x=(start.x-end.x)/end.s,y=(start.y-end.y)/end.s;
  const duration=kind==='return'?340:Math.min(370,192+Math.hypot(x,y)*.18);
  const from=translate(x,y)+` scale(${start.s/end.s})`,to='translate(0px,0px) scale(1)';
  motion($('wiggle'+id),[{transform:from},{transform:'translate(0px,3px) scale(1.07,.91)',offset:.72},
    {transform:'translate(0px,-3px) scale(.97,1.05)',offset:.89},{transform:to}],duration,{easing:'cubic-bezier(.18,.6,.48,1)'});
}
function settle(id,index,start,returnHome=false){
  clearHint();choosePiece(null);disableTarget();clearAffinity();
  show($('following'),false);show($('piece'+id),true);
  const old=board.indexOf(id);
  if(won || level.fixed.includes(id))return;
  if(returnHome&&old!==-1){
    board[old]=null;updatePieces();gliding(id,start,'return');audio.play('boing');return;
  }
  if(index<0 || level.fixed[index]!=null || old===index || index>=board.length){
    gliding(id,start,'return');audio.play('boing');return;
  }
  // Only the player's pieces may trade places. A displaced piece from a tray
  // move goes to its own original recess, never an arbitrary empty location.
  const other=board[index],before=other==null?null:atPiece(other);
  if(old>=0)board[old]=other;
  board[index]=id;
  updatePieces();
  if(other!=null)gliding(other,before,'return');
  gliding(id,start);
  audio.play('drop');
  if(board.every((value,k)=>value===level.answer[k])){
    won=true;completed.add(idKey(size,level.no));save();celebrate(true);
  }else if(!board.includes(null)){
    for(let i=0;i<board.length;i++)if(board[i]!==level.answer[i]){
      pulse($('peek'+i),2);
    }
    transforms($('pop1'),[rest,'scale(1.14) rotate(-9deg)','scale(1.1) rotate(7deg)',rest],675,{iterations:2,delay:275});
  }
}
function confetti(){
  const {cx,cy,b,H}=layout;
  for(let i=3;i<63;i++){
    const elem=$('fx'+i),side=i%2?1:-1;
    const x=cx+side*301*b, y=cy+(i%4<2?-1:1)*285*b;
    const dx=(Math.random()-.74)*side*630*b, up=135+Math.random()*371;
    const spin=(Math.random()-.5)*1000,turn=Math.random()*160;
    const frames=range(21).map(k=>{
      const t=k/20,py=y-4*up*t*(1-t)+(H-y+55)*t*t;
      return {transform:translate(x+t*dx+Math.sin(t*8)*13,py)+` rotate(${turn+spin*t}deg) scale(${b*.96} ${b*(.22+.83*Math.abs(Math.cos(t*8+turn)))})`,
        opacity:Math.min(1,t*12,(1-t)*5),offset:t};
    });
    show(elem,true);
    motion(elem,frames,1180+Math.random()*660,{delay:Math.random()*210,fill:'backwards',easing:'linear'},()=>show(elem,false));
  }
}
function celebrate(first){
  const start=level;
  const dance=()=>{
    if(!won || start!==level)return;
    audio.play('win');if(!reduced.matches)confetti();
    board.forEach(id=>transforms($('wiggle'+id),[rest,'translate(0px,4px) scale(1.11,.88)',
      'translate(0px,-24px) scale(.95,1.08) rotate(5deg)','translate(0px,-29px) scale(.97,1.04) rotate(-3deg)',
      'translate(0px,3px) scale(1.08,.91)',rest],542,{iterations:2}));
    show($('next'),true);
    transforms($('nextArt'),['translate(0px,24px) scale(.03) rotate(-13deg)','translate(0px,-6px) scale(1.08) rotate(5deg)','scale(.96) rotate(-3deg)',rest],
      565,{delay:first?350:0,fill:'backwards'});
  };
  clearTimeout(winTimer);winTimer=setTimeout(dance,first&&!reduced.matches?277:0);
}
let winTimer=0;
function lidOpen(){
  const lid=$('lid');
  if(reduced.matches){show(lid,false);return}
  show(lid,true);audio.play('slide');
  transforms($('lidPanel'),[rest,'translate(0px,4px) scale(1.012) rotate(-.8deg)',
    `translate(0px,${-(layout.cy+575+layout.H*.25)/layout.b}px) scale(1.04) rotate(-5deg)`],
    729,{easing:'cubic-bezier(.34,.1,.52,1)'},()=>show(lid,false));
}
function openModal(type){
  choosePiece(null);clearHint();audio.play('paper');
  modal=type;modalFocus=document.activeElement;
  stage.setAttribute('aria-hidden','true');stage.setAttribute('inert','');
  show($('helpSheet'),type==='help');show($('levelsSheet'),type==='levels');
  attr($('modal'),{'aria-label':type==='help'?'遊戲說明':'選擇關卡','aria-hidden':'false'});
  if(type==='levels'){
    const name=size===2?'四格':'九宮格';
    $('pickerText').firstChild.nodeValue=name;
    put($('pickerMode'),size===2?-56:-69,-170,.85);
    show($('label2'),size===2);show($('label3'),size===3);
    for(let i=0;i<12;i++){
      const node=$('choose'+(i+1)),row=Math.floor(i/4);
      show(node,i<LEVELS[size].length);
      const cleared=completed.has(idKey(size,i+1)),sel=level.no===i+1;
      put(node,(i%4-1.5+(size===2&&row===2?1:0))*174,row*122-69);
      show($('starDone'+i),cleared);
      attr($('selected'+i),{visibility:sel?'visible':'hidden'});
      attr(node,{'aria-label':`第 ${i+1} 關${cleared?'，已過關':''}${sel?'，目前關卡':''}`});
    }
  }
  show($('modal'),true);positionDialog();
  motion($('modal'),[{opacity:0},{opacity:1}],159);
  $('close0').focus({preventScroll:true});
}
function closeModal(){
  show($('modal'),false);modal=null;$('modal').setAttribute('aria-hidden','true');
  stage.removeAttribute('aria-hidden');stage.removeAttribute('inert');
  if(modalFocus && modalFocus.focus)modalFocus.focus({preventScroll:true});
}
function loadLevel(n,no,resume=false){
  if(modal)closeModal();
  clearTimeout(winTimer);
  if(input)cancelInput();
  clearHint();choosePiece(null);clearAffinity();disableTarget();
  for(const [g] of clips)halt(g);
  for(let i=0;i<63;i++)show($('fx'+i),false);
  show($('following'),false);
  size=n;current[n]=no;level=LEVELS[n][no-1];
  board=resume&&modeSnapshot[n]?.no===no?modeSnapshot[n].board.slice():level.fixed.slice();
  won=board.every((v,i)=>v===level.answer[i]);show($('next'),won);
  drawScene();lidOpen();save();
}
function switchMode(n){
  if(n===size){transforms($('mode'+n),[rest,'scale(.91)',rest],210);audio.play('click');return}
  modeSnapshot[size]={no:level.no,board:board.slice()};
  loadLevel(n,current[n],true);
}


// Pointer coordinates are converted through both the letterboxed SVG and the
// responsive playfield. The visible piece follows the finger once per frame.
const clock=()=>performance.now();
function localPoint(e){
  const p=svg.createSVGPoint();
  p.x=e.clientX;p.y=e.clientY;
  const q=p.matrixTransform(svg.getScreenCTM().inverse());
  const {factor,W,H}=layout;
  return {x:(q.x-800)/factor+W/2,y:(q.y-450)/factor+H/2};
}
let hovered=-1,raf=0,holdingKey=false;
function disableTarget(){
  if(hovered!==-1)$('target'+hovered).setAttribute('opacity',0);
  hovered=-1;
}
function targetSlot(pt){
  const j=findSlot(pt.x,pt.y,layout,layout.b*12);
  return j>=0 && level.fixed[j]===null?j:-1;
}
function overSupply(pt){
  const t=layout.tray;
  return Math.abs(pt.x-t.x)<=t.s*t.w/2+12 && Math.abs(pt.y-t.y)<=t.s*t.h/2+12;
}
function startMoving(d){
  choosePiece(null);clearHint();
  d.moving=true;d.start=atPiece(d.i);
  audio.play('paper');
  halt($('wiggle'+d.i));
  attr($('dragArt'),{href:'#sweet'+d.i});attr($('dragShade'),{href:'#shadow'+d.i});
  show($('piece'+d.i),false);
  show($('following'),true);stage.classList.add('dragging');
}
function follow(d){
  const p=d.point,slot=targetSlot(p),s=layout.cells[0].s;
  if(hovered!==slot){
    disableTarget();hovered=slot;
    if(slot>=0)$('target'+slot).setAttribute('opacity',1);
  }
  const x=p.x+(d.start.x-d.origin.x)*.35,y=p.y+(d.start.y-d.origin.y)*.35;
  const scale=(slot<0?Math.max(d.start.s,.86*s):s)*1.07;
  const magnet=slot<0?0:.26;
  const q=slot<0?p:layout.cells[slot];
  d.displayed=pos(clamp(x*(1-magnet)+q.x*magnet,52*scale,layout.W-52*scale),
    clamp(y*(1-magnet)+q.y*magnet,55*scale,layout.H-55*scale),scale);
  place($('following'),d.displayed);
  nearClue(d.i,p);
}
function scheduleMove(){
  if(raf)return;
  raf=requestAnimationFrame(()=>{
    raf=0;
    if(input?.moving)follow(input);
  });
}
function activate(name,i){
  if(modal && name!=='close' && name!=='choose')return;
  if(name==='piece'){
    if(!won&&picked!==null&&picked!==i&&board.includes(i)&&!level.fixed.includes(i)){
      settle(picked,board.indexOf(i),atPiece(picked));return;
    }
    const wasGuided=liveHint?.id===i;
    clearHint();bounce(i);
    if(!won)choosePiece(level.fixed.includes(i)||(picked===i&&!wasGuided)?null:i);
  }else if(name==='cell'){
    if(board[i]!=null){activate('piece',board[i]);return}
    if(picked!=null && !won)settle(picked,i,atPiece(picked));
    else tapCup(i);
  }else if(name==='tray'){
    if(picked!=null&&board.includes(picked))settle(picked,-1,atPiece(picked),true);
    else{clearHint();choosePiece(null);audio.play('tap')}
  }else if(name==='card')peek(i);
  else if(name==='help')openModal('help');
  else if(name==='levels')openModal('levels');
  else if(name==='close'){closeModal();audio.play('paper')}
  else if(name==='choose')loadLevel(size,i);
  else if(name==='hint')guide();
  else if(name==='sound'){sound=!sound;audio.mute();soundIcon();save();if(sound)audio.play('click')}
  else if(name==='mode')switchMode(i);
  else if(name==='play' && won){
    const count=LEVELS[size].length;
    let next=level.no%count+1;
    if(level.no===count){
      const fresh=LEVELS[size].find(p=>!completed.has(idKey(size,p.no)));
      if(fresh)next=fresh.no;
    }
    loadLevel(size,next);
  }else if(name==='blank') {choosePiece(null);clearHint()}
}
let pressFrame=0;
function startHold(d){
  const el=$('progress');
  halt(el);attr(el,{visibility:'visible','stroke-dashoffset':'100'});d.t0=clock();
  function step(){
    if(input!==d||d.cancelled)return;
    const t=clamp((clock()-d.t0)/800,0,1);
    el.setAttribute('stroke-dashoffset',100*(1-t));
    if(t<1)pressFrame=requestAnimationFrame(step);else completeHold(d);
  }
  step();
}
function completeHold(d){
  if(input!==d || d.cancelled)return;
  input=null;cancelAnimationFrame(pressFrame);holdingKey=false;
  $('progress').setAttribute('visibility','hidden');
  loadLevel(size,level.no);audio.play('tap');
}
function stopHold(hint){
  cancelAnimationFrame(pressFrame);
  const el=$('progress'),off=Number(el.getAttribute('stroke-dashoffset'));
  if(hint)transforms($('pop2'),[rest,'rotate(-12deg)','rotate(9deg)','rotate(-5deg)',rest],415);
  motion(el,[{strokeDashoffset:off,opacity:1},{strokeDashoffset:hint?Math.min(off,69):off,opacity:.94},{strokeDashoffset:100,opacity:0}],
    hint?427:155,{},()=>attr(el,{visibility:'hidden','stroke-dashoffset':100}));
}
function endPointer(){
  const d=input;input=null;
  if(!d)return;
  cancelAnimationFrame(raf);raf=0;
  if(d.pointer!=null && svg.hasPointerCapture?.(d.pointer))svg.releasePointerCapture(d.pointer);
  stage.classList.remove('dragging');
  return d;
}
function cancelInput(){
  const d=endPointer();holdingKey=false;
  if(!d)return;
  if(d.name==='reset')stopHold(false);
  if(d.moving){
    show($('following'),false);show($('piece'+d.i),true);
    gliding(d.i,d.displayed||d.start,'return');
  }
  disableTarget();clearAffinity();
}
function pointerStart(e){
  if(input||!e.isPrimary||e.button!==0)return;
  e.preventDefault();audio.unlock();
  const node=e.target.closest('[data-act]'),name=node?.dataset.act||'blank',i=Number(node?.dataset.i||0);
  if(modal&&!['close','choose'].includes(name))return;
  const pt=localPoint(e);
  const d=input={name,i,x:e.clientX,y:e.clientY,origin:pt,point:pt,pointer:e.pointerId,canMove:name==='piece'&&!won&&!level.fixed.includes(i)};
  try{svg.setPointerCapture(e.pointerId)}catch{}
  if(name==='reset')startHold(d);
  const b=['sound','hint','reset','help'].indexOf(name);
  if(b>=0)transforms($('pop'+b),[rest,'translate(0px,3px) scale(.90)',rest],182);
}
function pointerMove(e){
  const d=input;
  if(!d||d.pointer!==e.pointerId||d.cancelled)return;
  d.point=localPoint(e);
  const distance=Math.hypot(e.clientX-d.x,e.clientY-d.y);
  if(d.name==='reset'){
    if(distance>Math.max(24,layout.scale*55)){d.cancelled=true;stopHold(false)}
    return;
  }
  if(!d.canMove){
    if(distance>Math.max(14,layout.scale*21))d.cancelled=true;
    return;
  }
  if(!d.moving && distance>=6)startMoving(d);
  if(d.moving)scheduleMove();
}
function pointerEnd(e){
  if(!input||input.pointer!==e.pointerId)return;
  pointerMove(e);
  if(input.name==='reset'&&!input.cancelled&&clock()-input.t0>=800){completeHold(input);return}
  const d=endPointer();if(!d||d.cancelled)return;
  if(d.moving){
    follow(d);
    settle(d.i,targetSlot(d.point),d.displayed,overSupply(d.point));
  }else if(d.name==='reset')stopHold(true);
  else activate(d.name,d.i);
}
function keydown(e){
  if(e.key==='Escape'){
    cancelInput();if(modal)closeModal();else{clearHint();choosePiece(null)}
    return;
  }
  if(modal&&e.key==='Tab'){
    const controls=Array.from($('modal').querySelectorAll('[tabindex="0"]')).filter(x=>x.getClientRects().length);
    e.preventDefault();
    controls[(controls.indexOf(document.activeElement)+(e.shiftKey?-1:1)+controls.length)%controls.length].focus({preventScroll:true});return;
  }
  if(e.repeat||input||!['Enter',' '].includes(e.key))return;
  const target=e.target.closest('[data-act]');if(!target)return;
  e.preventDefault();audio.unlock();
  const {act,i}=target.dataset;
  if(act==='reset'){holdingKey=true;input={name:'reset'};startHold(input)}
  else activate(act,Number(i));
}
function keyup(e){
  if(!holdingKey||!['Enter',' '].includes(e.key))return;
  if(input?.name==='reset'){input=null;stopHold(true)}
  holdingKey=false;
}
function installInput(){
  svg.addEventListener('pointerdown',pointerStart);
  svg.addEventListener('pointermove',pointerMove);
  svg.addEventListener('pointerup',pointerEnd);
  for(const name of ['pointercancel','lostpointercapture'])svg.addEventListener(name,e=>{if(input?.pointer===e.pointerId)cancelInput()});
  svg.addEventListener('contextmenu',e=>e.preventDefault());
  svg.addEventListener('dragstart',e=>e.preventDefault());
  svg.addEventListener('click',e=>{
    if(e.detail!==0||input||e.pointerType)return;
    const target=e.target.closest('[data-act]');
    if(!target)return;
    audio.unlock();
    if(target.dataset.act==='reset')stopHold(true);
    else activate(target.dataset.act,Number(target.dataset.i||0));
  });
  window.addEventListener('keydown',keydown);
  window.addEventListener('keyup',keyup);
  window.addEventListener('blur',cancelInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()});
  let resize=0;
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(resize);
    resize=requestAnimationFrame(()=>{cancelInput();clearHint();drawScene()});
  });
}

buildScene();
installInput();
loadLevel(size,current[size]);
