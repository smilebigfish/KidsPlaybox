'use strict';


// Each cell owns four ports. A direction of travel is always the exit of the last tile.
const N=1,E=2,S=4,W=8, DIR=[N,E,S,W],
 OPP={1:4,2:8,4:1,8:2}, DR={1:-1,2:0,4:1,8:0}, DC={1:0,2:1,4:0,8:-1};
const rotCW=m=>((m<<1)|(m>>3))&15;
function uniqueMasks(mask){
  const set=new Set();
  for(let n=0;n<4;n++,mask=rotCW(mask)) set.add(mask);
  return [...set];
}
const choices={I:uniqueMasks(5), L:uniqueMasks(3)};
const pick=a=>a[Math.floor(Math.random()*a.length)], range=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=range(0,i); [a[i],a[j]]=[a[j],a[i]]}
  return a;
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const isRoad=c=>c&&(c.type==='L'||c.type==='I');
function next(k,d,cols,rows){
  const x=k%cols+DC[d],y=Math.floor(k/cols)+DR[d];
  return (x<0||x>=cols||y<0||y>=rows)?-1:y*cols+x;
}
const dist=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w));
const toward=(a,b,w)=>a+1===b?E:a-1===b?W:a+w===b?S:N;
const pathSignature=L=>L.walk.join('.')+'/'+L.gates.join('.');

class LevelGenerator {
  // Fixed routes below use the very same validator as procedurally grown boards.
  static backup=[
    null,
    {walk:[4,5,1,2,6,7],gates:[],pets:[1],decoys:[]},
    {walk:[5,6,7,8,3,2,7,12,17,13,14],gates:[17,13],pets:[6],decoys:[[11,3],[16,5],[18,3]]},
    {walk:[12,13,19,20,21,1,2,8,14,20,26,27,28,22,16,17],gates:[21,1],pets:[8,16],decoys:[[3,3],[9,3],[10,3],[15,3]]}
  ];
  static create(tier,prev='',intro=false){
    for(let i=0;i<120;i++){
      const seed=this.grow(tier,intro&&i<45);
      if(!seed) continue;
      const level=this.compose(tier,seed);
      if(pathSignature(level)===prev||this.countSolutions(level)!==1) continue;
      this.check(level);
      return this.scramble(level,intro);
    }
    const level=this.compose(tier,this.backup[tier]);
    this.check(level);
    return this.scramble(level);
  }
  // Random DFS. A selected interior square must be crossed on both axes.
  // Its first visit reserves a straight. Only perpendicular re-entry promotes it to a bridge.
  static grow(tier,intro){
    const w=tier+3,h=tier+2,total=w*h,special=tier!==1,hard=tier===3;
    const row=()=>special&&Math.random()<.90?range(1,h-2):range(0,h-1);
    const start=(intro?1:row())*w,goal=(intro?2:row())*w+w-1;
    const joint=special?(hard?range(1,3)*w+range(2,3):pick([7,12])):-2;
    const min=[0,6,11,15][tier], max=[0,8,14,20][tier], ideal=range(min,max);
    const trail=[start],seen=new Uint8Array(total),gates=[];
    seen[start]=15;
    let fuel=hard?1800:760;
    function search(p,d,jumped){
      if(--fuel<0||p<0||trail.length>=max) return false;
      const n=trail.length+1;
      if(p===goal){
        if(d!==E||n<min||special&&(!jumped||seen[joint]!==15))return false;
        trail.push(p);return true;
      }
      if(n>=max||jumped&&n+dist(p,goal,w)>max)return false;
      if(p===joint){
        const lane=d|OPP[d];
        if(seen[p]&lane) return false;
        seen[p]|=lane;trail.push(p);
        if(search(next(p,d,w,h),d,jumped))return true;
        trail.pop();seen[p]^=lane;return false;
      }
      if(seen[p]) return false;
      trail.push(p);seen[p]=15;
      function routes(k,wasJump){
        const moves=shuffle(DIR.slice()).filter(v=>{
          const q=next(k,v,w,h);
          return q>=0&&seen[q]!==15&&(q!==goal||v===E);
        });
        if(special){
          const target=seen[joint]!==15?joint:goal;
          const weighted=moves.map(v=>{
            const q=next(k,v,w,h);
            return [v,Math.random()*2.2+((trail.length>=ideal-4||target===joint)?dist(q,target,w):.18*dist(q,target,w))];
          });
          moves.splice(0,moves.length,...weighted.sort((a,b)=>a[1]-b[1]).map(t=>t[0]));
        }
        for(const v of moves)if(search(next(k,v,w,h),v,wasJump))return true;
        return false;
      }
      function portal(){
        if(!special||jumped||n>max-2||n<3)return false;
        const possible=[];
        for(let j=0;j<total;j++){
          if(j===goal||j===joint||seen[j]||dist(p,j,w)<2)continue;
          const outer=j%w===0||j%w===w-1;
          possible.push([j,Math.random()*3+(outer?2:0)+Math.abs(n+1+dist(j,goal,w)-ideal)*.24]);
        }
        possible.sort((a,b)=>a[1]-b[1]);
        for(const [j] of possible.slice(0,6)){
          if(fuel<=0)break;
          gates.push(p,j);trail.push(j);seen[j]=15;
          if(routes(j,true))return true;
          gates.length=0;trail.pop();seen[j]=0;
        }
        return false;
      }
      const jumpFirst=special&&!jumped&&n>=3&&(Math.random()<.24||n>=ideal-3);
      if(jumpFirst&&portal()||fuel>0&&routes(p,jumped)||!jumpFirst&&fuel>0&&portal())return true;
      seen[p]=0;trail.pop();return false;
    }
    if(!search(start+1,E,false))return null;
    if(intro&&(gates.some(g=>g%w===0||g%w===w-1)||trail.filter(p=>p%w===0||p%w===w-1).length>2)) return null;
    return {walk:trail,gates,pets:intro&&tier===2?[start+1]:undefined};
  }
  static compose(tier,seed){
    const cols=tier+3,rows=tier+2,{walk,gates}=seed,required=tier===3?2:1;
    const cells=Array.from({length:cols*rows},(_,k)=>({k,r:Math.floor(k/cols),c:k%cols,type:'empty',mask:0,locked:true,hasRescue:false}));
    const start=walk[0],goal=walk.at(-1);
    const L={tier,cols,rows,start,goal,walk,gates,cells,required};
    for(let i=0;i<walk.length;i++){
      const k=walk[i],cell=cells[k];
      if(k===start){Object.assign(cell,{type:'start',mask:E});continue}
      if(k===goal){Object.assign(cell,{type:'goal',mask:W});continue}
      if(gates.includes(k)){
        const a=k===gates[0];
        Object.assign(cell,{type:'portal',mask:toward(k,walk[i+(a?-1:1)],cols),pair:gates[a?1:0]});
      }else if(cell.type!=='empty'){
        Object.assign(cell,{type:'bridge',mask:15,locked:true});
      }else{
        const mask=toward(k,walk[i-1],cols)|toward(k,walk[i+1],cols);
        Object.assign(cell,{type:mask===5||mask===10?'I':'L',mask,locked:false});
      }
    }
    const plain=walk.filter(k=>isRoad(cells[k]));
    const first=plain.slice(0,Math.ceil(plain.length/2)),last=plain.slice(Math.ceil(plain.length/2));
    const pets=seed.pets||[pick(first),pick(last)].slice(0,required);
    pets.forEach((k,i)=>Object.assign(cells[k],{hasRescue:true,pet:i?'kitten':'puppy'}));
    const available=shuffle(cells.filter(c=>c.type==='empty'));
    const num=tier===1?0:tier===2?Math.min(10-plain.length,range(2,3)):Math.min(18-plain.length,Math.max(4,range(13,17)-plain.length));
    // Place decoys in little groups. Prefer the middle of the board to the corners.
    const decoys=seed.decoys||[];
    if(!seed.decoys)for(let i=0;i<num;i++){
      let best,highest=-100;
      for(const c of available){
        if(decoys.some(a=>a[0]===c.k))continue;
        const touching=DIR.filter(d=>decoys.some(a=>a[0]===next(c.k,d,cols,rows))).length;
        const s=touching*1.9+Math.random()*2+(c.c>0&&c.c<cols-1?2:0);
        if(s>highest){best=c;highest=s}
      }
      decoys.push([best.k,pick([3,5,3])]);
    }
    for(const [k,m] of decoys)Object.assign(cells[k],{type:m===3?'L':'I',mask:m,locked:false,decoy:true});
    const decor=available.filter(c=>c.type==='empty').sort((a,b)=>b.r-a.r);
    const pond=pick(decor.slice(0,Math.max(1,Math.ceil(decor.length*.65))));
    if(pond)pond.type='pond';
    const rest=shuffle(decor.filter(c=>c!==pond)), layouts=shuffle(['grove','orchard','fir']);
    // Avoid making the same landmark twice in neighbouring cells.
    let rocks=Math.floor((rest.length+1)/3);
    for(const c of rest){
      const near=DIR.map(d=>cells[next(c.k,d,cols,rows)]).filter(Boolean);
      if(rocks>0&&near.every(other=>other.type!=='rock')){
        c.type='rock';rocks--;
      }
    }
    let treeIndex=0;
    for(const c of rest){
      c.flip=!!range(0,1);
      if(c.type==='rock')continue;
      const near=DIR.map(d=>cells[next(c.k,d,cols,rows)]?.variant);
      let j=0;
      while(j<2&&near.includes(layouts[(treeIndex+j)%3]))j++;
      c.type='tree';c.variant=layouts[(treeIndex+j)%3];treeIndex++;
    }
    for(const c of cells)c.solution=c.mask;
    return L;
  }
  // Route count, not the number of irrelevant orientations of unused pieces.
  // 'live' restricts all pieces to the orientations currently shown.
  static countSolutions(L,live=false){
    const {cells,cols,rows,start,required}=L, visited=new Set();
    let count=0;
    function visit(k,d,hits){
      if(k<0||count>=2)return;
      const cell=cells[k],enter=OPP[d],{type,mask,r,c}=cell;
      const key=`${r},${c},${type==='bridge'?(enter&5?'V':'H'):'0'}`;
      if(visited.has(key)||type==='start')return;
      if(type==='goal'){
        if((enter&mask)&&hits===required)count++;
        return;
      }
      visited.add(key);
      const go=(from,exit)=>visit(next(from,exit,cols,rows),exit,hits);
      if(type==='bridge')go(k,d);
      else if(type==='portal'&&enter===mask){
        const b=cells[cell.pair],other=`${b.r},${b.c},0`;
        if(!visited.has(other)){
          visited.add(other);go(b.k,b.mask);visited.delete(other);
        }
      }else if(isRoad(cell)){
        if(cell.hasRescue)hits++;
        for(const m of live||cell.locked?[mask]:choices[type]){
          if(m&enter)go(k,m^enter);
        }
      }
      visited.delete(key);
    }
    visit(start+1,E,0);
    return count;
  }
  static check(L){
    const {walk,gates,cells,cols,rows,required,tier}=L;
    function assert(ok,reason){console.assert(ok,reason);if(!ok)throw Error(reason)}
    assert(this.countSolutions(L)===1&&this.countSolutions(L,true)===1,'Unique path');
    assert(new Set(gates).size===gates.length&&(!gates.length||dist(...gates,cols)>=2),'Portal separation');
    assert(gates.length===(tier===1?0:2)&&walk.filter(k=>cells[k].type==='bridge').length===(tier===1?0:2),'Special tiles');
    const pets=cells.filter(c=>c.hasRescue);
    assert(pets.length===required&&pets.every(c=>isRoad(c)&&walk.includes(c.k)),'Rescue stops');
    for(let i=1;i<walk.length;i++){
      const a=cells[walk[i-1]],b=cells[walk[i]];
      if(a.pair===b.k) continue;
      const d=toward(a.k,b.k,cols);
      assert(next(a.k,d,cols,rows)===b.k&&(a.mask&d)&&(b.mask&OPP[d]),'Road stitching');
    }
  }
  static scramble(L,intro=false){
    const real=shuffle(L.cells.filter(c=>isRoad(c)&&!c.decoy&&!c.locked));
    const target=Math.min(real.length,[0,2,range(3,4),range(5,7)][L.tier]);
    // On the first tier, leave the pet's lane in place so both arrow hints are visible.
    if(L.tier===1||intro)real.sort((a,b)=>Number(a.hasRescue)-Number(b.hasRescue));
    const wrong=real.slice(0,target);
    for(const c of wrong){
      const turns=c.type==='I'?1:L.tier===1?3:L.tier===2?pick([1,2,3,3,3]):pick([1,2,3]);
      for(let i=0;i<turns;i++)c.mask=rotCW(c.mask);
    }
    // Bias spare curves toward one another so the lawn still reads as a road puzzle.
    for(let pass=0;pass<2;pass++)for(const c of L.cells.filter(c=>c.decoy)){
      let best=-100;
      for(const m of choices[c.type]){
        let s=Math.random()*1.5;
        for(const d of DIR)if(m&d){
          const v=L.cells[next(c.k,d,L.cols,L.rows)];
          s+=!v?-3:v.mask&OPP[d]?3:isRoad(v)?1:0;
        }
        if(s>best){best=s;c.mask=m}
      }
    }
    for(const c of L.cells.filter(isRoad))c.angleDeg=90*choices[c.type].indexOf(c.mask);
    L.hints=wrong.sort((a,b)=>Number(a.hasRescue)-Number(b.hasRescue)).slice(0,2).map(c=>c.k);
    console.assert(!this.countSolutions(L,true)&&wrong.length>=2,'Unsolved opening');
    return L;
  }
}


// SVG brush helpers. All drawings use local game units, never bitmap textures.
const $=id=>document.getElementById(id),layer=name=>$('layer-'+name);
const tint=(s)=>!s?'none':s[0]==='@'?`url(#${s.slice(1)})`:s;
const pen=(f,s,w=1)=>`fill="${tint(f)}"${s?` stroke="${tint(s)}" stroke-width="${w}"`:''}`;
const p=(d,f,s,w,a='')=>`<path d="${d}" ${pen(f,s,w)} ${a}/>`;
const o=(x,y,r,f,s,w,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${pen(f,s,w)} ${a}/>`;
const e=(x,y,rx,ry,f,s,w,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${pen(f,s,w)} ${a}/>`;
const rect=(x,y,w,h,r,f,s,sw,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${pen(f,s,sw)} ${a}/>`;
const g=(content,t='',a='')=>`<g ${t?`transform="${t}"`:''} ${a}>${content}</g>`;
const use=(href,x=0,y=0,s=1,rot=0,a='')=>`<use href="#${href}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" ${a}/>`;
const at=(x=0,y=0,s=1)=>`translate(${x} ${y}) scale(${s})`;
const op=v=>`opacity="${v}"`, rep=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('');
const art=(name,svg)=>`<g id="${name}">${svg}</g>`;
const shadow=(id,dy,blur,color,opacity,dx=0)=>`<filter id="${id}" x="-55%" y="-55%" width="210%" height="230%" color-interpolation-filters="sRGB"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${blur}" flood-color="${color}" flood-opacity="${opacity}"/></filter>`;
const filter=name=>`filter="url(#${name})"`;
function grad(id,colors,type='v',params=''){
  const radial=type==='r',tag=radial?'radialGradient':'linearGradient';
  const xy=radial?'':type==='v'?'x2="0" y2="1"':type==='h'?'x2="1" y2="0"':'x2=".6" y2="1"';
  return `<${tag} id="${id}" ${xy} ${params}>`+colors.split(' ').map((item,i,all)=>{
    const [color,alpha,offset]=item.split('/');
    return `<stop offset="${offset??i/(all.length-1)}" stop-color="#${color}" stop-opacity="${alpha??1}"/>`;
  }).join('')+`</${tag}>`;
}
const candyStar='M-2.6 -5.5 Q0 -11.4 2.6 -5.5 L3.9 -3.2 7.5 -2.6 Q11.6 -2.1 8.8 1 L5.9 3.8 6.5 7.4 Q7.2 11.8 3.4 9.6 L0 7.8 -3.4 9.6 Q-7.2 11.8 -6.5 7.4 L-5.9 3.8 -8.8 1 Q-11.6 -2.1 -7.5 -2.6 L-3.9 -3.2 Z';
const heartPath='M0 8.4 C-2.8 7 -10 2 -10 -3 A5.5 5.5 0 0 1 0 -6.3 A5.5 5.5 0 0 1 10 -3 C10 2 3 7 0 8.4Z';
const crossPath='M-3-9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3Z';
const pts='M0 -6 Q.6 -.7 4.8 0 Q.6 .7 0 6 Q-.6 .7 -4.8 0 Q-.6 -.7 0 -6';
function palette(){
  const values={
    park:['a4d86e b4de73 95cd60 7ec05a 5e9e47','r','cx=".49" cy=".39" r=".83"'],
    sand:['fff0be f0d9a8 e8c789','d'],
    water:['8fe8e3 80d6e0 4aaec2 438fb9','d'],lagoon:['a3f5ee 73dce9 46b3cd','r','cx=".4" cy=".68" r=".7"'],
    bevel:'fffef7 f8f1de f6efd9 eee6cf dfd4ba',bevelLip:'fffde8 fff9e8 d8c9ae c7c3a6',
    rim:['f9f8e4 e4d8b8 bcb097','r','cx=".36" cy=".22" r=".8"'],
    tray:'4f8e87 72bfc2 89d3cd 67bfc0 4b9ba1',socket:'41887e 66b3a3 396e61',
    tile:'9ad66f a9dc70 a5d96b 87c95a 72b652',grass:['d4eb7b aee56d b3e170 90ca58','r','cx=".44" cy=".34" r=".84"'],
    tileEdge:'709d4e 578b41 426f44', portalEdge:'81d2c2 4db5ba 337e8d',
    gateGrass:['67bde1 89e3e0 77d6d1 5bbcbc','r','r=".7"'],
    road:['7a828c 69717b 626a75 5a626b','d','gradientUnits="userSpaceOnUse" gradientTransform="scale(100)"'], curb:'fff7e6 efead8 decfae',
    cement:['b9c1c1 f4f7f6 dde3e8 bec6ca 9ca8b3','h'],
    leaf:['d4ec6a 9ed653 6bb54e 3f9755 328253','r','cx=".37" cy=".12" r=".86"'],
    lime:['e9ef77 acd950 75b94b 49984d','r','cx=".38" cy=".12" r=".93"'],
    pine:['a5dc64 67bf5a 419e61 247966','r','cx=".32" cy=".12" r=".91"'],
    trunk:['79422c c28449 a8653c 7a462a','h'],
    rock:['e1dbbf b3b6a9 909699 676d7d','d'],
    rockFace:['c9c8b9 b0b1ab 7c818d','d'],duck:'fff9a4 ffd644 ffa719',
    red:'ff9b7d ff6253 f34543 cc3534', roof:'ff9677 ff685a df413c',
    ruby:['ffaf92 ff7162 f14743 cb3438','r','cx=".35" cy=".2" r=".8"'],
    ivory:'fffef7 fff6db f5ddb7',van:'ffffff f7fcff e9f7fb c5d5e1',
    sky:['e1ffff 86e6f7 52bce5 4083b0','d'], glass:['bcf4ff 6ec7ed 4a96c6 3378a7','d'],
    tyre:'6c7584 303849 262d3a',hub:'f6fdff b5cdde 8697a7',
    blue:'7beaff 379bf3 2b69cf',coral:'ffb9a2 ff917a ff6b5c',
    fur:['ffdd92 fbbd62 e58936','d'],cream:'fffef3 fff0d3 f7d6a3',ear:['c97b38 a55828 7c3f20','d'],
    eye:'6b402b 362732 241f31',pink:'ffc1d3 ff7fa3 ff4371 e92f61',bubble:'ffffff fff7ed ffe4dd',
    gold:['fff6a2 ffda47 ffba23 f58a14','d'],goldBevel:'ffdb60 f89d24 d36921',
    swirl:['22154d 291456 462087 5f2ca8 9358ef 43d4f1 ad66e6','r'],
    trail:['ffa6ff 9666fd 48f7ff ffffff','d'],whisp:['ffffff 93fbff 80a6ff d58aff ffe3ff','d'],
    core:['1b103f/.88 2e145f/.9 421580/.7 7435bf/0','r'],
    cyanRibbon:['fff5ff 71ffff 47dffc aa79ff e390ff','d'],
    mint:'bdf474 74db39 48c144 249755',
    frosted:'ffffff/.89 e1ffa7/.32 a9df9b/.35 c2e88b/.49 efffcf/.78',
    ice:'ffffff/.9 c0f4ff/.61 40aacd/.66 57bdd3/.8 caf9ff/.94',
    gleam:'ffffff/.85 ffffff/.09',shineBar:'ffffff/.7 ffffff/0',
    yellowGlow:['ffffda/1 fffdbb/.82 ffdb51/0','r'],
    pinkGlow:['fff8e6/1 ffb1ce/.64 ff59a3/0','r'],
    redGlow:['ffded4/1 ff5148/.76 ff6658/0','r'],blueGlow:['e6ffff/1 55cdff/.75 379dff/0','r'],
    violetGlow:['9450ff/1 ae5af9/.83 8351fd/.57 c049ff/0','r'],
    shineGlow:['ffffff/1 fffcdf/.74 ffe374/0','r'],
    beam:['ffef79/.6 fff190/.29 fff6af/0','h'],
    soft:['233a44/.48 1e3447/.31 1a404b/0','r'],
    canopyShade:['4e9835/.55 378b35/.3 338041/0','r'],
    shadowLane:['203449/0 18213e/.55 141b33/.8 222c49/.67 2c3044/0','h']
  };
  return Object.entries(values).map(([id,v])=>grad(id,...(Array.isArray(v)?v:[v]))).join('')+
    shadow('baseShadow',6,5,'#244c42',.48,1)+shadow('softShadow',1.6,1.45,'#174039',.34,.25)+
    shadow('pop',1,1,'#4c3524',.26)+shadow('whiteShadow',1,1.5,'#1f4531',.45)+
    shadow('hudShadow',6,4.2,'#184942',.43,1)+shadow('icyShadow',2.1,1,'#1c6176',.63)+
    shadow('glow',0,2.6,'#ffdd59',.96)+shadow('magic',0,2.1,'#e2baff',1)+
    shadow('sparkle',0,1.6,'#fff9ba',1)+shadow('halo',0,3,'#ffbf48',.9)+
    `<clipPath id="tileClip">${rect(0,0,100,100,9,'#fff')}</clipPath>`+
    art('cross',p(crossPath,'@red','#ae3f36',1))+
    art('plus',p(crossPath,'#fffdf2','#fffdf2',.7))+
    art('spark',o(0,0,9,'@shineGlow',null,0,op(.65))+p(pts,'#fffee2'))+
    art('star',p(candyStar,'@goldBevel','#a26123',1.2)+g(p(candyStar,'@gold','#ffed80',.92),'scale(.82) translate(0 .3)')+p('M-7 -.7 L-2.7 -1.4 -.5 -5.9 Q1-7 1.2 -4 L2 -.8 Q0 1 -7 .4','#fff9c8')+e(-2.6,6,1.5,.55,'#ffe377'))+
    art('heart',p(heartPath,'@pink','#d55166',.84)+p('M-7 -3 Q-5 -8 -1.7 -5',null,'#ffeef7',1.7)+o(-7.5,-.7,.7,'#fff'))+
    art('aid',g(rect(-10,-3.85,20,7.7,3.3,'#ffcf99','#b06b50',.84)+rect(-3.6,-3.35,7.2,6.7,1.6,'#fff3db')+[-1,1].map(x=>o(x*6,-1,.6,'#c38359')+o(x*6,1,.6,'#c38359')).join('')+use('cross',0,0,.26),'rotate(-28)'));
}


// The same small illustrated props are reused in the distant park and on the board.
const greenInk='#356946', grassInk='#487744';
function natureDefs(){
  const flowers=['#fffef5','#ffd84d','#ffadb2','#fff8bf'].map((f,i)=>art('flower'+i,
    e(.3,1.6,4.1,2.9,'#416937',null,1,op(.3))+
    rep(5,n=>e(0,-2,1.63,2.3,f,'#fffedf',.14,`transform="rotate(${72*n})"`))+
    o(0,.3,1.53,'#da9137')+o(0,-.1,1.44,i===1?'#f29924':'#ffd84d')+o(-.36,-.63,.58,'#fff992'))).join('');
  const leaves=p('M-15 23 C-21 22 -23 18 -22 14 C-27 11 -27 5 -23 2 C-26 -2 -22 -9 -18 -9 C-20 -15 -14 -20 -9 -19 C-6 -25 4 -26 8 -20 C15 -22 20 -15 18 -10 C24 -10 26 -4 23 0 C28 4 28 11 23 14 Q24 22 16 22 Q13 28 6 25 Q-1 30 -7 25 Q-12 27 -15 23Z','currentColor',greenInk,1.15);
  const clump=(id,paint)=>art(id,
    leaves.replace('currentColor',tint(paint))+
    p('M-23 -1 Q-18 4 -15 2 Q-14 9 -8 7 Q-4 12 2 7 Q9 11 13 3 Q20 6 23 -1 Q22 7 19 9 Q23 14 15 17 Q8 17 9 21 Q0 19 -4 24 L-8 21 Q-18 23 -18 16 Q-23 15 -23 11 Q-19 12 -20 7Z','#327c46',null,1,op(.29))+
    p('M-16 -8 Q-16 -16 -8 -15 Q-6 -24 4 -21 Q10 -15 11 -16 Q18 -15 16 -10 Q16 -8 14 -7 Q12 -10 10 -10 Q6 -7 5 -11 Q0 -7 -4 -11 Q-9 -8 -12 -10Z','#f6f981',null,1,op(.27))+
    p('M-19 -5 Q-17 -11 -13 -6 Q-12 -4 -16 -4 Q-20 -3 -19 -5 M-9 -3 Q-6 -10 -1 -6 Q-3 -1 -7 -1Z M5 -4 Q5 -9 10 -6 Q9 -2 5 -4 M-18 6 Q-15 2 -12 6 Q-14 10 -18 6 M-4 14 Q-3 10 4 11 Q3 16 -4 14 M12 8 Q14 3 18 6 Q16 10 12 8','#d0ec72',null,1,op(.37))+
    p('M-20 -1 Q-18 -4 -15 -2 Q-16 0 -20 -1 M-13 2 Q-9 -1 -9 3 Q-12 6 -13 2 M10 -12 Q16 -12 14 -8 Q9 -9 10 -12 M7 13 Q14 9 12 14 Q9 17 7 13 M-17 12 Q-14 9 -12 13 Q-15 15 -17 12','#dcfa88',null,1,op(.28))+
    p('M-13 -14 Q-10 -17 -8 -16 M-5 -20 Q-2 -22 1 -21',null,'#fffca2',1.15,op(.56)));
  const tree=(id,cl)=>art(id,
    e(0,0,21,5,'@canopyShade')+
    p('M-5 0 Q-2 -5 -3 -15 Q-3 -20 -13 -27 L-11 -30 Q-6 -26 -3 -25 L-5 -38 4 -38 3 -22 Q8 -24 12 -33 L15 -28 Q13 -24 4 -16 Q2 -11 5 -.4 Q4 2 -5 0Z','@trunk','#654929',1.15)+
    p('M-1 -3 L-1 -15 Q-1 -18 -7 -23 M0 -20 L1 -29',null,'#ffc674',.9,op(.63))+
    p('M-2 -13 Q-9 -19 -15 -26 L-12 -28 Q-6 -20 -2 -19 M3 -11 Q9 -15 14 -22 L12 -25 Q7 -18 3 -17','@trunk','#6e4b2e',.91)+
    use(cl,0,-44,.93));
  const bush=art('bush',
    e(0,0,18,4.8,'@canopyShade')+p('M-14 -1 Q-19 -3 -15 -8 Q-18 -13 -11 -15 Q-11 -21 -4 -19 Q-1 -25 5 -20 Q11 -22 12 -15 Q18 -14 15 -8 Q19 -1 11 0 Q8 3 4 1 Q0 3 -5 1 Q-10 3 -14 -1Z','@leaf',greenInk,1.1)+
    p('M-14 -8 Q-8 -5 -7 -9 Q-3 -3 2 -8 Q8 -4 12 -11 Q12 -4 7 -3 Q-3 0 -10 -3Z','#357840',null,1,op(.45))+
    p('M-11 -11 Q-12 -14 -6 -13 Q-6 -8 -11 -11 M-5 -16 Q-4 -21 1 -17 Q-1 -12 -5 -16 M5 -13 Q7 -18 11 -15 Q10 -11 5 -13','#d1ed74',null,1,op(.75)));
  const shrub=art('shrub',use('bush')+use('flower2',-7,-8,.54)+use('flower1',1,-14,.49)+use('flower2',6,-6,.52));
  return flowers+clump('lush','@leaf')+clump('fresh','@lime')+clump('deep','@pine')+tree('tree','lush')+tree('pear','fresh')+tree('cedar','deep')+bush+shrub+
    art('sprig',p('M-6 0 Q-11 -4 -11 -8 Q-7 -8 -4 0 M-2 0 Q-5 -9 0 -13 Q3 -8 1 0 M4 0 Q6 -9 11 -8 Q10 -3 6 0','#609d46'))+
    art('grassTips',p('M-9 0 Q-12 -6 -17 -8 Q-12 -10 -7 -6 L-8 -14 Q-2 -11 1 -4 Q3 -15 9 -17 L6 -6 Q12 -12 16 -10 Q9 -6 9 0','@lime',grassInk,1))+
    art('apple',p('M0 -3 Q-2 -8 1 -10',null,'#79502a',1.4)+p('M0 -7 Q4 -12 7 -10 Q6 -6 0 -7','@leaf',greenInk,.7)+p('M0 -4 C-10 -9 -7 7 -2 6 Q-.8 5 1 6 C6 8 10 -7 0 -4Z','@ruby','#ac4530',.75)+e(-3,-1.9,1.4,1,'#ffe89f'))+
    art('snail',p('M-6 1 Q4 2 4 -5 Q6 -9 9 -5 Q11 -1 7 3 Q2 6 -7 3Z','@gold','#98572e',.9)+o(-2,-3,5.7,'@coral','#97552b',.87)+p('M-1 -2 q-3 1 -3 -2 q3 -3 5 0 q2 4 -3 5 M5 -4 l-1 -4 M8 -5 l2 -3',null,'#8a4c2c',1)+o(4,-8,1,'#4c3636')+o(10,-8,1,'#4c3636'))+
    art('flyer',g(p('M0 1 C-14 -2 -11 -12 -7 -10 Q0 -9 0 -1 C4 -13 15 -11 10 -4 L4 1 Q11 2 6 6 Q3 9 0 3 Q-5 10 -7 5 Q-9 0 0 1Z','@gold','#ae7230',1)+p('M-5 -5 L-3 -3 M7 -6 L4 -4',null,'#fff9cc',2.8)+p('M0 -3 L0 3',null,'#744023',2.6),'rotate(24)'));
}
function grove(c){
  const variants={
    grove:use('cedar',65,63,.8)+use('tree',35,76,1.03)+use('pear',64,78,.56)+use('shrub',25,82,.86)+use('bush',37,88,.55)+use('flower0',74,82,1.1)+use('flower1',83,74,.89)+use('flower2',84,85,.69),
    orchard:use('tree',63,68,.9)+use('pear',30,77,.73)+use('apple',65,36,.61)+use('apple',50,29,.52)+use('apple',26,50,.52)+use('shrub',73,82,1)+use('bush',56,87,.64)+use('flower1',16,79,.95)+use('flower0',28,85,.9),
    fir:use('cedar',34,65,.73)+use('bush',32,73,1.21)+use('tree',63,81,1.07)+use('bush',40,86,.79)+use('flower0',17,80,.91)+use('flower2',26,85,.69)+use('grassTips',80,83,.62)
  };
  return g(e(50,76,47,13,'@canopyShade')+variants[c.variant],c.flip?'translate(100 0) scale(-1 1)':'');
}
function boulder(flip){
  const ink='#555e61';
  const stone=(x,y,r,rot)=>g(
    p('M-23 -3 Q-25 -7 -15 -29 L-4 -35 Q0 -37 4 -35 L14 -31 Q18 -30 20 -24 L25 -9 Q26 -2 20 -1 L7 1 -13 1Z','@rock',ink,1.15)+
    p('M-22 -4 L-14 -27 -8 -21 Q0 -20 -1 -15 L-3 -4 -8 0 -16 -1Z','#777e87',null,1,op(.56))+
    p('M-14 -28 L-1 -34 Q4 -35 14 -30 L8 -24 -2 -21 -8 -22Z','#e1dfcb')+
    p('M-13 -28 L-6 -23 -1 -22 7 -24 13 -29 M-1 -22 L1 -17',null,'#f9f7e8',.99,op(.82))+
    p('M0 -20 L8 -23 15 -29 20 -22 23 -11 18 -15 14 -10 8 -7 4 -8Z','#d3d1bf',null,1,op(.46))+
    p('M-14 -10 L-10 -15 -9 -10 -11 -6Z M15 -27 L17 -25 19 -21Z','#efefe5',null,1,op(.45)),
    `${at(x,y,r)} rotate(${rot})`);
  return g(e(48,74,45,13,'@canopyShade')+use('bush',24,60,.93)+use('grassTips',82,61,1)+use('grassTips',21,69,.9)+stone(50,70,1.37,-5)+stone(23,76,.72,5)+stone(75,73,.74,-10)+stone(53,81,.46,-3)+use('grassTips',34,79,.55)+use('grassTips',86,75,.49)+use('flower1',13,74,.63),flip?'translate(100 0) scale(-1 1)':'');
}
function duckPond(){
  const pool='M10 55 Q11 33 32 29 C45 24 61 24 68 34 Q72 39 79 41 Q92 46 91 60 C91 74 76 82 55 83 Q34 85 18 74 Q8 68 10 55Z';
  const reeds=(x,y,f)=>g(e(0,0,9.2,2,'#74cede','#c3f9ee',.7)+
    p('M0 0 Q2 -20 12 -29 Q7 -16 4 0 Q6 -11 15 -15 Q10 -10 7 0 M-1 0 Q-6 -12 -11 -15 Q-5 -15 -3 -10 Q-4 -19 -9 -25 Q0 -17 1 0','@leaf','#38734d',.9)+
    p('M2 -2 Q-1 -24 -3 -28 M5 -1 Q6 -25 9 -32',null,'#526539',1.05)+
    p('M-2 -21 l-1.5 -6 M8 -24 l1.8 -6',null,'#844d28',3.8)+p('M-2.4 -22 l-1.4 -4 M7.7 -25 l1.2 -4',null,'#bb7841',1.55),`translate(${x} ${y}) scale(${f} ${Math.abs(f)})`);
  const bird=p('M-13 -2 C-11 -1 -9 0 -7 -1 Q-2 -3 1 -2 C-6 -12 6 -17 10 -11 Q14 -7 10 -2 C15 6 7 10 0 10 C-9 11 -14 6 -13 -2Z','@duck','#ac702a',1)+
    p('M10 -7 Q15 -5 15 -7 Q18 -6 14 -3 Q12 -2 9 -4Z','#ff9a2c','#bd6128',.86)+o(6.5,-8,1.33,'#46332b')+o(6.8,-8.6,.48,'#fff')+e(5,-4.7,2.1,1,'#ff9e46')+
    p('M0 -9 Q1 -13 5 -12',null,'#fffde1',1.4)+
    g(p('M-10 1 Q-7 2 -4 1 Q2 -1 3 4 Q2 8 -5 6 Q-9 6 -10 1Z','#ffdb49','#e29b23',.93)+p('M-7 3 Q-4 2 -2 3',null,'#fff39b',1.2),'','id="wing"');
  return e(51,62,45,27,'@canopyShade')+p(pool,'#ccac65','#557d4c',1.2)+p(pool,'@lagoon','#6fada0',.9,'transform="translate(3 6) scale(.94 .91)"')+
    p('M23 45 Q29 35 47 35 M36 38 L44 37 M74 69 Q63 77 48 77 M15 60 Q12 55 17 50 M67 45 L72 48 M24 70 L33 74',null,'#e7fff3',1.35,op(.77))+
    reeds(23,55,-.87)+reeds(75,54,1.12)+e(49,66,19,5.4,'#52bad7','#b6ffff',1)+e(49,66,15.6,3.4,'#429eb4','#ebfff9',.77)+
    g(g(g(bird,'','id="duck"'),'','class="duck"'),at(49,56,.98))+
    use('shrub',24,81,.8)+use('shrub',74,82,.74)+use('grassTips',35,82,.41)+use('grassTips',62,84,.34);
}


function park(){
  const path1='M-185 243 C115 391 206 252 318 213 S507 73 500 -139',
        path2='M1060 1070 C1100 799 1212 706 1362 652 C1504 603 1525 514 1772 579',
        bank='M1178 -120 C1133 29 1162 121 1283 144 C1385 166 1415 159 1453 243 Q1493 341 1658 310 L1884 -112 Z';
  const path=d=>p(d,null,'#80ad52',116)+p(d,null,'#dfc28c',107)+p(d,null,'@sand',97)+p(d,null,'#fff6ce',90,op(.08));
  const lily=(x,y,s)=>g(e(0,5,20,11,'#2b8198',null,1,op(.5))+p('M-18 -3 C-12 -15 20 -12 21 -1 C24 14 -15 16 -19 3 L-5 1Z','@leaf','#329785',1.2)+p('M-12 -4 Q0 -10 11 -5',null,'#cfeb7b',2.4),at(x,y,s));
  const rings=(x,y,s)=>g(e(0,0,14,5,null,'#f8ffff',1.6,op(.75))+p('M-29 0 C-27 -14 25 -13 27 -2 M-25 5 Q-15 15 15 10 M22 8 Q27 7 28 4 M-35 6 Q-24 23 13 18',null,'#d9fffa',2.5,op(.68)),at(x,y,s),'class="shine"');
  const flowers=[[114,191,3,1],[136,169,2,.85],[185,149,0,1.06],[156,186,0,.53],[99,140,2,.64],[118,224,1,.7],[126,696,0,1.38],[194,730,1,1.18],[211,678,2,.88],[161,700,0,.56],[1488,438,1,1.24],[1468,418,2,.69],[1446,460,0,.78],[1424,725,0,1.19],[1463,690,1,.84],[1483,737,2,1.06],[1412,783,2,.85],[294,60,1,.7],[138,506,1,.9],[1357,338,0,.69],[247,544,0,.85],[1392,866,1,.62]];
  const tips=[[222,363],[179,315],[182,521],[77,639],[140,806],[337,875],[227,792],[320,36],[245,138],[1399,243],[1361,401],[1426,497],[1359,771],[1436,836],[1361,276],[55,395],[225,630],[49,250],[1161,838],[945,18],[1549,631],[1300,28],[328,693]];
  return rect(-300,-300,2200,1500,0,'@park')+
    p('M-80 18 Q240 -18 285 -65 Q234 125 86 167 L-80 213Z M-100 761 Q156 554 283 650 T680 945 L-100 1012Z M1341 926 Q1361 789 1599 730 L1729 1031Z M1636 307 C1551 309 1345 472 1442 493 Q1610 521 1705 415Z','#539f46',null,1,op(.25))+
    p('M-100 389 C65 429 175 376 290 276 S578 66 701 -32 L1457 -145 Q1020 404 1200 667 Q684 714 423 981 Q227 685 -114 656Z','#d8ed77',null,1,op(.19))+
    path(path1)+path(path2)+
    [[74,292,11],[105,307,6],[243,218,8],[198,263,5],[464,38,9],[489,44,4],[1525,550,10],[1501,570,5],[1587,563,11],[1317,706,8],[1113,877,12],[1140,885,5]].map(([x,y,s])=>e(x,y,s,s*.47,'#c5a36a',null,1,op(.4))).join('')+
    p(bank,'@water','#94b667',77)+p(bank,'@water','#e1c78f',69)+p(bank,'@water','#f4dfac',57)+p(bank,'@water','#b1ebe0',13)+
    p('M1207 -35 Q1154 109 1304 129 C1426 142 1437 177 1475 244 Q1527 306 1622 287 M1242 -21 Q1192 31 1235 73 M1524 273 Q1551 287 1584 278 M1438 141 Q1509 163 1505 208',null,'#c2f9ee',6,op(.47))+
    p('M1176 44 Q1177 118 1267 137 M1200 -8 Q1187 8 1199 33 M1365 149 Q1420 153 1443 196 M1468 255 Q1485 288 1532 297 M1557 156 Q1569 157 1589 169',null,'#d6fff5',3.4,op(.66))+
    rings(1534,209,.91)+rings(1324,105,.61)+lily(1558,267,.55)+lily(1523,252,.95)+use('flower2',1522,247,2.33)+use('flower0',1522,244,1.36)+
    g(tips.map(([x,y],i)=>use('sprig',x,y,1.05+i%3*.36,i%2?8:-12)).join(''),'',op(.54))+
    g(use('cedar',19,569,2.39)+use('pear',84,596,1.44)+use('bush',29,575,1.87)+
      use('deep',18,186,1.99)+use('fresh',-20,154,1.73)+
      use('deep',1586,389,2.06)+use('lush',1635,336,1.9)+
      use('grassTips',173,808,2.5)+use('deep',18,724,2.48)+use('deep',201,893,2.79)+use('lush',60,856,4.34)+use('fresh',-37,893,2.75)+
      use('deep',1576,719,2.59)+use('grassTips',1440,828,2.27)+use('lush',1579,857,4.3)+use('deep',1415,920,2.93)+use('fresh',1629,880,2.8),'',op(.95))+
    flowers.map(([x,y,n,s])=>use('flower'+n,x,y,s*3.03)).join('')+
    g(use('flyer',197,436,1.41,14)+use('flyer',1383,548,1.04,-58),'','class="fly"');
}
function frame(w,h){
  const surround=(m,r,f,s,sw,b=0,a='')=>rect(-m,b-m,w+m*2,h+2*m,r,f,s,sw,a);
  const rivet=(x,y)=>g(o(0,1.2,4.35,'#fffcde')+o(0,0,4.2,'#c4b999','#9a9178',.42)+o(0,-.3,3.57,'@rim','#efe6d2',.45)+e(-1.1,-1.9,1.45,.91,'#fffef3'),at(x,y));
  return surround(23.8,37,'#948e74','#477964',1,2.5,filter('baseShadow'))+
    surround(24,37,'@bevelLip','#597f6b',1.45,1.2)+surround(23.5,36.5,'@bevel','#fcfaed',.84)+
    surround(21.3,34.4,null,'#fffef2',1,0,op(.78))+
    p(`M-20 9 Q-16 -19 15 -20 H${w-20}`,null,'#ffffff',1.6,op(.77))+
    surround(10.6,24.3,'#d3c7ae','#fffbea',2.1,.64)+surround(9.6,23.6,'@tray','#b8ab90',2,1)+
    surround(8,22,null,'#2f7268',.85,1.5,op(.74))+surround(6.85,20.5,null,'#a2dcd0',1,2.4,op(.48))+
    [49,w-49].map(x=>rivet(x,-16.45)+rivet(x,h+17.5)).join('')+
    [48,h-48].map(y=>rivet(-16.6,y)+rivet(w+16.6,y)).join('');
}
function lawn(c){
  const portal=c.type==='portal', lift=['portal','bridge','start','goal'].includes(c.type),frameColor=portal?'#377783':'#436f43';
  const turf=portal?'@gateGrass':'@tile', gloss=portal?'#cefff5':'#eeff9b';
  let bits='';
  if(!portal){
    for(let j=0;j<4;j++){
      const n=(c.k*17+j*5+Math.floor(c.k/3))%13,x=(j%2===0?11:78)+n*.7,y=(j<2?11:78)+n*.65;
      if(n%4===0) bits+=e(x,y,4,3,'#78b550',null,1,op(.31))+e(x+6,y-3,2,1.4,'#83b64d',null,1,op(.39));
      else if(n%3===0||n===7)bits+=use('sprig',x+1,y+3,.44+n*.013,n%2?8:-12,op(.59));
      else if(n%3===2)bits+=p(`M${x} ${y+1}q-3 -2 -2 -4 q2 0 2 4 m3 0 q0 -4 3 -5 q-1 4 -3 5`,'#eeff9e',null,1,op(.63));
      if(isRoad(c)&&n===5&&!c.hasRescue)bits+=use('flower0',x,y,.86)+use('flower1',x+8,y+3,.59);
    }
  }
  return rect(1.2,2,97.6,98,11,'@socket','#4a897a',.74)+
    rect(2.5,3.87,95,94.7,10,portal?'@portalEdge':'@tileEdge',frameColor,.84,lift?filter('softShadow'):'')+
    rect(2.4,1.55,95.2,94.55,10,turf,frameColor,1.12)+
    rect(3.26,2.53,93.45,92.4,9,portal?'@gateGrass':'@grass',gloss,.61,op(.65))+
    rect(4,3.2,92,90.9,8.7,null,gloss,.68,op(.47))+
    p('M4 32 V12 Q4 3.3 13 3.3 H85 Q96 3.3 96 13 V26 Q61 15 4 32','@shineBar',null,1,op(.34))+
    p('M4 79 L4 85 Q4 94 14 94 H85 Q94 94 96 84 V79 Q94 92 85 92 L13 92 Q6 91 4 79',gloss,null,1,op(.47))+bits;
}


// Tall screens get a taller illustration with continuous banks and winding paths.
// The bends track the top and bottom of the board, leaving room for the controls.
function portraitPark(h){
  const t=Math.max(245,h*.5-395),b=h-t;
  const path=d=>p(d,null,'#87b657',117)+p(d,null,'#dfc28c',107)+p(d,null,'@sand',97)+p(d,null,'#fff8d6',90,op(.093));
  const shores='M725 -131 C742 -22 777 118 956 155 C1072 178 962 320 1241 359 L1241 -131Z';
  const blossoms=(x,y,scale)=>g(use('flower0',0,0,4.3)+use('flower1',42,-21,3.94)+use('flower2',39,18,3.44)+use('flower0',-34,17,2.58),at(x,y,scale));
  const topMeadow=path(`M416 -133 C536 97 334 ${t*.25} 239 ${t*.49} S-66 ${t*.72} -184 ${t*.65}`)+
    p(shores,'@water','#8eb95d',64)+p(shores,'@water','#e7cb90',56)+p(shores,'@water','#fff2bd',45)+p(shores,'@water','#b5efe5',11)+
    p('M753 2 Q800 116 962 139 Q1017 149 1025 220 M768 -20 Q811 86 933 118 M1050 246 Q1069 283 1120 293',null,'#e1fff2',5.1,op(.65))+
    e(1086,205,24,10,null,'#d2ffef',1.9,op(.69))+e(1086,205,41,17,null,'#d2ffef',2.33,'opacity=".56" stroke-dasharray="49 15"')+
    g(use('tree',-6,0,3.32)+use('pear',73,32,1.96)+use('shrub',11,51,2),at(28,.44*t))+
    g(use('cedar',1028,11,3.04)+use('tree',1119,37,3.48)+use('shrub',982,49,1.95)+use('grassTips',1091,55,1.44),at(0,t-61))+
    blossoms(192,t*.32,.85)+blossoms(593,t*.68,1.06)+blossoms(202,t*.95,.89)+blossoms(932,t*.84,.69)+
    use('sprig',763,t*.61,1.85)+use('sprig',304,t*.79,1.67)+use('sprig',148,t*.88,2.1)+use('sprig',554,130,1.66)+
    g(use('flyer',454,t*.64,2.43,25)+use('flyer',778,t*.82,1.84,-43),'','class="fly"');
  const bottomMeadow=path(`M1242 ${b+t*.3} C918 ${b+t*.3} 859 ${b+t*.6} 757 ${b+t*.64} S526 ${h-36} 561 ${h+144}`)+
    g(use('tree',14,0,3.45)+use('cedar',149,28,2.34)+use('bush',42,51,2.72)+use('shrub',110,53,1.97),at(0,b+t*.4))+
    blossoms(258,b+t*.63,1.26)+blossoms(809,h-112,1.04)+blossoms(1019,b+t*.19,.95)+blossoms(323,b+t*.19,.78)+
    use('sprig',448,h-98,2.29)+use('sprig',789,b+t*.35,1.83)+use('sprig',357,b+t*.42,1.92)+use('sprig',1007,h-222,2.03)+
    g(use('flyer',352,b+t*.56,2.36,-39),'','class="fly"')+
    use('deep',-9,h-162,3.42)+use('deep',240,h+27,3.8)+use('grassTips',196,h-120,2.85)+use('lush',81,h-24,5.19)+use('fresh',-9,h+2,3.28)+
    use('deep',1126,h-205,3.45)+use('deep',889,h+48,3.75)+use('lush',1041,h-55,4.65)+use('fresh',1138,h-15,3.82);
  return rect(-2,-2,1124,h+4,0,'@park')+
    p(`M0 0 H648 C633 ${t*.57} 241 ${t} 0 ${t*1.22}Z M1120 ${b-50}Q739 ${b+t*.19} 0 ${b+t*.82} V${h} H1120Z`,'#d9ed7b',null,1,op(.25))+
    p(`M0 ${h} V${b+t*.44} Q180 ${h-151} 578 ${h+54} M1120 ${h-339} Q916 ${h-222} 821 ${h} H1120`,'#589e48',null,1,op(.28))+
    topMeadow+bottomMeadow;
}


// World-space roads are 100 units per tile. End caps never round off at grid edges.
function road(d,deck=false,short=false){
  const stroke=(width,paint,attr='')=>`<path d="${d}" fill="none" stroke="${tint(paint)}" stroke-width="${width}" stroke-linecap="butt" ${attr}/>`;
  return stroke(48,'#897e64')+stroke(47,'#d4c8ad')+stroke(45.8,deck?'#eef3f5':'#efeada')+
    stroke(47.5,'#968971',`stroke-dasharray=".59 18" stroke-dashoffset="-6" opacity=".66"`)+
    stroke(41.45,'#9f988b')+stroke(40,'#626974')+stroke(38.25,'@road')+
    stroke(35.5,'#b7c2c7')+stroke(33.6,'@road')+
    stroke(2.26,'#f7c948',`stroke-dasharray="${short?'9 10':'10 10'}" stroke-dashoffset="-5"`)+
    stroke(1.53,'#ffe075',`stroke-dasharray="${short?'9 10':'10 10'}" stroke-dashoffset="-5"`);
}
const straightD='M50 0 V100', bendD='M50 0 A50 50 0 0 0 100 50';
function overpass(){
  const railing=x=>g(
    rect(-2.95,4,6,92,1.9,'#757e83','#464f58',.62)+
    rep(6,i=>rect(-3.28,5+i*17.2,6.45,5.3,1,'#a2a8ad','#4e5a62',.5)+rect(-3.3,4+i*17.2,6.45,4.4,.7,'#d9e2e3','#626e76',.6))+
    rect(-1.92,3,3.84,93,1.72,'@cement','#536577',.74)+
    p('M-.8 5 V94',null,'#fffdf1',.92)+rep(5,i=>p(`M-1.55 ${14+i*17}h3.11`,null,'#9baaba',.61)),`translate(${x} 0)`);
  return rect(8,25,84,50,1,'@shadowLane')+
    p('M22 15 L86 23 89 86 25 80Z','#2d4350',null,1,op(.35))+
    rect(23.5,4,53,92,2.5,'#48585b')+road(straightD,true)+
    rect(32,1,36,98,0,'@gleam',null,1,op(.09))+
    g('','','class="over-gold"')+railing(25.9)+railing(74.1);
}
function routeTile(c){
  if(isRoad(c)){
    const paving=c.type==='I'?straightD:bendD;
    const edges=c.type==='I'?[0,180]:[0,90];
    const join=edges.map(a=>p('M26 .4 H74',null,'#343e44',.72,`transform="rotate(${a} 50 50)" opacity=".35"`)).join('');
    return g(g(road(paving)+join,'',`class="road" id="road${c.k}" style="transform:rotate(${c.angleDeg}deg)"`),'','clip-path="url(#tileClip)"');
  }
  if(c.type==='bridge')return road('M0 50H100');
  if(c.type==='portal')return g(road('M50 0 V50',false,true),`rotate(${DIR.indexOf(c.mask)*90} 50 50)`);
  if(c.type==='start')return road('M14 50H100');
  if(c.type==='goal')return road('M0 50H59');
  return '';
}
function arrows(){
  const arrow=p('M-34 -10 A36 36 0 0 1 12 -34',null,'#fffefa',4.1)+p('M9 -41 L22 -29 5 -29 Z','#fffefa','#fffefa',.64);
  return g(g(arrow+g(arrow,'rotate(180)'),at(50,50)+' rotate(-22)',filter('whiteShadow')),'','class="arrowhint"');
}
function spiral(angle,scale){
  return g(p('M-2 0 C-7 -22 26 -28 32 -7 C39 14 22 32 2 33 C26 31 33 8 27 -5 C19 -21 -4 -20 -2 0Z','@whisp')+
    p('M-1 -8 C10 -28 43 -9 28 15 M20 23 Q15 28 6 29',null,'#e1ffff',1.18,op(.92)),`rotate(${angle}) scale(${scale})`);
}
function portal(c){
  const dust=rep(16,i=>{
    const a=i*2.4,r=23+(i*7)%15;
    return o(Math.cos(a)*r,Math.sin(a)*r,.49+(i%3)*.18,['#f6ddff','#eefefd','#65ffff'][i%3]);
  });
  const rot=g(o(0,0,32,'none','#bf7cff',4,op(.75))+p('M-31 -13 A34 34 0 0 1 32 -11 M30 14 Q25 32 5 34 M-23 23 A32 32 0 0 1 -28 -15',null,'#eca7ff',1.7)+
    o(0,0,29.7,'none','#a1dcff',2,op(.5))+spiral(7,1)+spiral(186,.85)+spiral(78,.74)+
    p('M-23 14 C-35 -2 -23 -23 -6 -23 C12 -23 19 -10 14 1 Q17 -13 1 -17 C-14 -22 -30 -5 -23 14 M24 -12 C35 8 16 31 -4 26 C-19 23 -25 9 -14 -3 C-29 21 4 27 16 16 Q26 7 24 -12Z','@cyanRibbon')+dust,'','class="whirl"');
  const loop=g(p('M23 23 C40 6 26 -26 5 -24 C-14 -23 -21 -4 -14 6 Q-22 -7 -7 -22 C11 -38 42 -13 31 15 Z','@trail')+
    p('M-33 7 A36 36 0 0 1 24 -27 M-24 29 A38 38 0 0 0 32 16 M-15 15 A20 20 0 0 0 20 -1',null,'#fff0ff',1.4,op(.72))+
    use('spark',-25,25,.69)+use('spark',21,-23,.61),'','class="whirl other"');
  const badge=g(o(0,1,9,'#86508a','#794080',.75)+o(0,0,8.38,'@gold','#985328',.64)+o(0,0,7,'#8a49bf','#fffaad',.76)+use('star',0,-.3,.631)+p('M-6 -5 Q-3 -8 1 -7.5',null,'#fffedb',1.1),c.pair>c.k?'translate(26 -26)':'translate(-26 26)',filter('pop'));
  return g(g(o(0,0,48,'@violetGlow')+o(0,0,34.2,'@swirl','#efcaff',1.4)+
    g(loop+rot,'',filter('magic'))+o(0,0,20,'@core')+
    use('spark',-30,-29,1.04)+use('spark',28,30,.85)+g(use('spark',-14,36,.51)+use('spark',13,-39,.48)+use('spark',-38,-4,.66)+use('spark',40,8,.48),'','class="shine"')+badge,'',`id="gate${c.k}"`),at(50,50));
}


// The garage, ambulance and hospital use a shallow three-quarter projection.
function garage(){
  const edge='#964239';
  return g(
    p('M3 34 Q4 10 31 5 Q52 3 60 20 L60 56 5 75Z','#af5c50',edge,1)+
    p('M4 28 L14 30 Q24 13 37 12 Q53 10 58 23 V60 L18 78 4 74Z','@ivory','#91604d',1)+
    p('M4 27 L17 29 V77 L4 73Z','#f1c1a4','#ab6c57',.75)+
    p('M21 71 V40 Q21 31 29 29 L49 22 Q55 21 55 28 V61Z','#6e6364','#8c6256',1.15)+
    p('M23 68 V41 Q23 33 31 31 L50 24 Q54 24 54 30 V63Z','#484755')+
    p('M4 66 L17 69 23 66 V76 L16 80 4 76Z','@red',edge,1)+
    p('M5 67 L16 70 22 68 M16 70 L16 78',null,'#ffac89',.88)+
    p('M1 31 L2 12 Q4 2 13 2 L36 2 Q53 0 62 18 L58 20 Q49 6 34 13 Q20 20 16 34 L14 36 L2 33Z','@roof',edge,1.2)+
    p('M2 30 L12 32 C14 20 27 0 46 5 Q22 -5 6 10Z','#ff8c71',null,1,op(.65))+
    p('M3 29 L12 32 C16 10 43 -8 59 15',null,'#ffc0a2',1.52)+
    p('M14 36 Q20 16 35 12 Q49 7 58 20',null,'#bc3431',1.8)+
    g(use('cross',0,0,.78),'translate(36 21.8) skewY(-17)')+
    p('M24 40 V36 L28 33 M32 32 L45 27',null,'#a29084',.87,op(.78)),'','clip-path="url(#tileClip)"');
}
function vehicleArt(){
  const body='#435369',red='#b33939';
  const wheel=(x,y)=>g(e(1.3,-.2,6.1,7.2,'#283343','#374155',1.35)+e(0,0,5.72,7,'@tyre','#303c4c',.84)+e(0,0,3.38,4.63,'@hub','#252e40',.8)+e(.5,.4,1.9,2.74,'#8193a4','#ebf6ff',.6)+p('M-1.8 -3.2 Q1 -5 2 -2',null,'#fff',.81),`${at(x,y)} rotate(-13)`);
  const glass=(d)=>p(d,'@glass',body,1.1);
  const light=(x,y,s)=>g(o(0,0,8,'@yellowGlow',null,1,'class="ray"')+rect(-2.8,-2.5,5.5,5.2,1.52,'#ffdf62','#a76c37',.73)+rect(-1.98,-2,3.96,3.56,1.34,'#fffcc7')+o(-.45,-.5,1.35,'#fff'),at(x,y,s));
  const lamp=(x,col,w)=>g(rect(-5.6,-3.6,11.3,6,2.66,col,'#48516a',.79)+p('M-3.6 -.9 Q-3.3 -2.45 -1 -2.45 L2.3 -2.45',null,'#fff',1.14,op(.9))+o(3,1,.59,'#fff'),`translate(${x} 0) scale(${w} 1)`);
  return g(
    g(e(0,17,40,11,'@soft')+e(-4,15,29,5.1,'#253947',null,1,op(.53)),'','id="carShade"')+
    g(
      g(p('M29 6 L72 -3 74 20 29 12Z','@beam')+p('M18 13 L60 7 65 34 18 19Z','@beam'),'','class="ray" id="headbeams"')+
      p('M-34 1 L-34 12 15 24 34 15 34 7Z','#2c3b4b','#323844',.91)+
      e(29,11,5.1,7.4,'@tyre',body,.64)+
      p('M-34 9 L-34 -12 Q-34 -16 -30 -17 L-17 -23 Q-15 -24 -9 -23 L22 -18 Q25 -17 26 -15 L34 0 Q36 5 36 11 Q36 15 33 16 L22 21 Q20 22 16 21 L-31 13 Q-34 12 -34 9Z','@van',body,1.3)+
      p('M-33 -14 L-18 -21 Q-15 -23 -10 -22 L21 -17.5 L7 -10Z','@van')+
      p('M-32 -15 L6 -9 Q9 -8 10 -6 L17 9 17 20 -31 12 Q-34 11 -34 9 V-12Z','@van')+
      p('M8 -8 L23 -15 Q24 -15 25 -13 L32 0 Q34 3 29 5 L19 9 Q16 10 15 7 L8 -5 Q7 -7 8 -8Z','#ecfbff',body,.69)+
      glass('M10 -6 L22 -12 Q24 -13 25 -10 L30 0 Q31 2 28 3 L19 7 Q17 8 16 6 L10 -4Z')+
      p('M11 -5 L17 -8 24 4 19 6Z M20 -9 L22 -10 28 2 26 3Z','#c8faff',null,1,op(.58))+
      p('M18 5 L23 3 M26 2 L28 1',null,'#33729a',.96)+
      glass('M-1 -7 Q0 -8 4 -7 Q6 -7 7 -5 L12 6 Q13 8 10 7 L.5 5 Q-1 4 -1 2Z')+
      p('M1 -6 L4 -5 9 5 6 4Z','#cbf5ff',null,1,op(.64))+
      p('M-33 .4 L15 9.4 L17 14.2 L-33 5Z','@red',red,.37)+
      p('M-32 1 L14 10',null,'#ff917d',.79)+
      p('M-4 -10 L-4 16 M-32 8 L14 16 M7 -9 L-31 -15',null,'#91a2b3',.66)+
      glass('M-15 -9 Q-15 -11 -13 -10 L-8 -9 Q-6 -8.5 -6 -6 L-6 -1 Q-6 1 -8 1 L-13 0 Q-15 -.3 -15 -2Z')+
      p('M-14 -8 L-11 -8 -7 0 -10 -1Z','#a5e7ff',null,1,op(.58))+
      g(use('cross',0,0,.62),'translate(-24 -5.8) skewY(10)')+
      p('M-31 -12 V-4 M-18 4 V7 H-15 M-1 7 L2 7.5',null,'#8998a8',.72)+
      p('M-34 5 V9 L-32 9 V5Z','#ff584b','#9f4c42',.52)+
      p('M17 10 L34 3 35 11 19 19 16 17Z','@van')+
      p('M21 13 L31 9 31 13 22 17Z','#4e6574','#364957',.81)+
      p('M22 14 L30 10.7 M23 15 L30 12',null,'#9ab3bc',.47)+
      p('M17 20 L34 13 Q37 12 36 15 Q36 17 33 18 L21 23 Q16 24 14 21Z','@hub',body,.83)+
      p('M20 21 L33 15',null,'#f7ffff',1.02)+
      light(18,14,.99)+light(33.3,7.8,.85)+
      p('M11 6 L12 1 Q13 -1 15 1 L16 6 Q16 9 12 8Z','#536479','#31405a',.83)+p('M13 2 L13 5',null,'#afc1ca',1.1)+
      p('M-3 -13 L14 -20 21 -18 5 -10Z','#53697c','#3d5568',.79)+
      g(lamp(0,'@blue',.95)+lamp(10,'#f5fcff',.5)+lamp(14,'@red',.91),'translate(2 -15) rotate(-22)')+
      g(o(1,-15,12,'@blueGlow',null,1,'class="beacon"')+o(15,-20.3,12.6,'@redGlow',null,1,'class="beacon" style="animation-delay:-.28s"'),'','id="sirenGlow"')+
      g(p('M-1 -15 L2 -16 M13 -20 L16 -21',null,'#fcfffb',1.4))+
      wheel(-22,12)+wheel(8,18.1),
      '','id="carBody"'),'','id="carModel"');
}
function hospitalBase(){
  const ink='#95574c', edge='#665752';
  const window=(x,y,w=6,h=9)=>g(rect(0,0,w,h,.85,'@sky','#42637a',.8)+p(`M1 1.1 L${w-1} ${h*.69} V${h-2} L1 3.5Z`,'#e7ffff',null,0,op(.53))+p(`M0 ${h+.7} h${w}`,null,'#fffdf2',.69),at(x,y));
  const wing=(x,y)=>g(rect(0,0,22,38,1,'@ivory',edge,.94)+p('M0 33 H22 V38 H0Z','@coral',ink,.76)+
    window(3,6,6,9)+window(3,19,6,9)+window(12,6,6,9)+window(12,19,6,9)+
    rect(-1,-3,23,5,1,'@roof',ink,.85)+p('M-1 -3 L6 -8 H25 L22 -3Z','#ffa189',ink,.79),`translate(${x} ${y}) skewY(9)`);
  return e(58,79,43,11,'@canopyShade')+use('bush',27,37,.9)+
    p('M24 73 L60 86 93 75 44 59Z','#77975e')+
    wing(21,33)+
    p('M66 26 L80 20 80 74 66 83Z','#d4e0e0',edge,.88)+
    p('M79 43 L94 36 V72 L79 80Z','#d3e2e3',edge,.84)+
    g(window(81,84,5,8)+window(88,84,4.5,8)+window(81,96,5,8)+window(88,96,4.5,8),'skewY(-24)')+
    p('M79 75 L94 68 94 73 79 80Z','@coral',ink,.74)+
    p('M77 36 L94 30 95 36 79 44Z','@red',ink,.81)+
    wing(59,40)+
    p('M33 21 L67 26 V82 L33 76Z','@van',edge,.89)+
    p('M33 27 L67 32 V37 L33 32Z','#b5b4ae',null,1,op(.5))+
    p('M33 72 L67 77 V82 L33 76Z','@coral',ink,.76)+
    g(window(37,32,7,10)+window(46.4,32,7,10)+window(55.8,32,7,10),'skewY(9)')+
    p('M39 77 V56 L59 59 V80Z','#294859','#684439',1)+
    g(p('M40 77 V58 L49 59 V78Z','@glass','#3c6b87',.7)+p('M41 62 L47 72 V76 L41 67Z','#b9f9ff',null,1,op(.58)),'','id="doorLeft"')+
    g(p('M49 78 V59 L58 61 V79Z','@glass','#3c6b87',.7)+p('M50 63 L57 73 V77 L50 67Z','#b9f9ff',null,1,op(.58)),'','id="doorRight"')+
    p('M37 77 V58 L40 58 40 77Z M58 80 V60 L61 60 V80Z','#fffdf8','#826c60',.75)+
    p('M39 77 L59 80 56 82 34 79Z','#c6d7d6','#718179',.7)+use('shrub',82,79,.51);
}
function hospitalRoof(){
  const edge='#91483e';
  return g(
    g(p('M68 24 V-4',null,'#815b41',1.7)+o(68,-4,1.75,'@gold',edge,.54)+p('M68 -3 Q75 -7 79 -4 T91 -4 L91 9 Q85 13 80 10 Q73 7 68 11Z','@red',edge,.62)+g(p(heartPath,'#fff7ea','#fff9ed',.45)+use('cross',0,-.8,.52),at(79.4,2.8,.76)),'','id="flag" visibility="hidden"')+
    p('M30 18 L45 9 83 16 68 25Z','#ffc3ad',edge,1.12)+
    p('M35 18 L46 12 76 17 67 22Z','#e37561','#b8514c',.73)+
    p('M40 18 L47 14 74 18 67 22Z','#ff9b86')+
    p('M30 18 L68 25 68 33 30 26Z','@roof',edge,.88)+p('M68 25 L83 16 83 23 68 33Z','#c43f3c',edge,.88)+
    p('M32 19 L67 26 81 18 M35 17 L46 10 80 16',null,'#ffe7c3',.97)+
    g(e(1,1,10.4,11.1,'#a8413a',edge,.93)+e(0,0,10.1,10.5,'@ruby',edge,.85)+use('plus',0,0,.737)+p('M-7 -5 Q-5 -9 0 -9',null,'#ffb69f',1.33),'translate(49 24) skewY(8)')+
    p('M35 55 L39 52 62 56 60 60Z','#ffbca1',edge,.82)+p('M35 55 L60 59 V63 L35 59Z','@roof',edge,.76)+p('M60 59 L62 56 62 61 60 63Z','#c3473c',edge,.7)+
    g('','','id="hospitalFriends"'),'','id="roofDetails"');
}


// Portrait origin is the centre of the head. The waiting pose is never rotated with the road.
function petArt(pet,healed=false){
  const cat=pet==='kitten',ink='#824426',brown='#693a26',fur=cat?'@coral':'@fur';
  const toe=(x,y)=>g(e(0,0,4,2.55,'@cream',ink,.81)+p('M-1.5 1.9 l.3 -1.4 M1.4 1.8 l.12 -1.2',null,'#c28a66',.57),at(x,y));
  const tail=g(p('M-9 23 Q-22 24 -20 12 Q-16 18 -13 17 Q-11 17 -9 19Z',fur,ink,1)+p('M-17.3 20.1 Q-20.4 18 -19.7 13 Q-17.6 16.5 -16 17Z','#fffbe4'),'','class="tail"');
  const body=tail+
    p('M-8 7 C-12 14 -15 20 -12 24 Q-8 29 3 27 Q9 28 8 20 L7 8Z',fur,ink,1)+
    p('M-1 11 Q1 11 7 8 Q11 17 4 26 L-1 26 Q-6 17 -1 11Z','@cream')+
    p('M-8 21 Q-7 25 -2 25 M-7 14 Q-4 13 -2 20 L0 25',null,ink,.83)+toe(-8,25)+toe(4,25.4)+toe(-1,26)+
    g(p('M6 13 Q9 14 12 11 C15 7 19 11 16 15 Q12 19 7 19',fur,ink,.89)+e(15,11,3.82,3.64,'@cream',ink,.8)+o(15.5,12,1.32,'#ef9178')+o(13.1,10.4,.69,'#eb966e')+o(15,9.5,.63,'#eb966e')+o(17.2,10.1,.69,'#eb966e'),'','class="wavepaw"')+
    p('M-8 9 L7 10 7 13 Q2 16 -8 12Z','@red',ink,.81)+o(2,14,1.79,'@gold',ink,.63)+o(1.6,13.6,.67,'#fffeb1');
  const ears=cat?p('M-12 -1 Q-18 -17 -13 -16 L-3 -10 Q2 -12 6 -10 L12 -16 Q16 -15 13 -1Z',fur,ink,1)+p('M-11 -6 L-13 -13 -6 -9 M8 -8 L12 -13 12 -5','#ffadb0'):
    p('M6 -9 Q12 -12 16 -6 C20 -3 22 1 19 4 C15 8 11 4 8 0Z','@ear',brown,1);
  const cap=g(p('M-11 -8 Q-10 -18 0 -17 Q7 -17 10 -10Z','@blue','#255486',.86)+
    p('M-10 -9 Q-8 -15 -2 -16 Q-6 -13 -4 -9Z','#91e2ff')+o(-1,-17.3,1.47,'#3f91d1','#305c85',.6)+
    p('M-4 -9 Q-1 -13 10 -12 Q18 -10 15 -8 Q12 -9 8 -9 Q1 -8 -4 -8Z','@blue','#25466b',.83)+
    p('M-2 -10 Q5 -12 12 -10',null,'#caf7ff',.88)+o(2,-14,1,'#fffcdc'));
  const eye=x=>g(e(0,0,1.86,2.39,'@eye','#48262a',.51)+o(-.45,-.82,.81,'#fff')+o(.64,1,.38,'#fff3d1'),at(x,0));
  const head=ears+p('M-12 1 Q-14 -11 -2 -12 Q10 -14 14 -3 Q17 3 12 8 Q6 14 -2 12 Q-14 11 -12 1Z',fur,ink,1.04)+
    (cat?p('M-5 -10 L-3 -6 -1 -10 M1 -11 L3 -5 5 -11 M-11 1 L-7 3 -11 4 M14 0 L11 2 14 3','#cc593a'):
      p('M-2 -10 C2 -7 -2 -1 -3 2 Q-12 4 -8 8 Q0 13 8 10 Q13 8 12 4 Q9 1 6 1 C4 -3 6 -9 2 -10Z','@cream')+
      p('M-7 -9 C-12 -12 -15 -7 -18 -4 Q-24 1 -20 5 C-14 10 -10 5 -8 0 Q-5 -5 -7 -9Z','@ear',brown,1)+p('M-19 1 Q-18 -2 -15 -3 L-11 -7',null,'#e7a45d',1.51))+
    e(-6,4,2.36,1.21,'#f9826e',null,1,op(.73))+e(11,3.26,1.89,1.1,'#f9816e',null,1,op(.75))+
    g(eye(-3.5)+eye(8),'','class="eyes"')+
    e(2.9,5.5,6.73,4.83,'@cream')+
    p('M-.4 5.7 Q3 5 6.3 5.5 Q5.6 9 3 9.1 Q.4 9 -.4 5.7Z','#6d3231','#5e2c24',.68)+
    p('M1 7.6 Q3 6 5.1 7.4 Q3.6 10.3 1 7.6Z','#ff8995')+
    p('M-1.64 4.5 Q.4 7.3 2.9 4.5 Q5 7 7.48 4.4',null,brown,.76)+
    p('M.5 3 Q.3 1.2 3 1.5 Q6 1.3 5.49 3 Q3 6.5 .5 3Z',cat?'#fa7683':'@eye',brown,.59)+e(2.1,2.4,1,.44,'#fff')+
    (cat?p('M-6 5 L-14 4 M-6 6 L-13 7 M11 5 L17 4 M11 6 L17 7',null,brown,.55)+use('flower0',-10,-8,.98):cap);
  return body+g(head,'rotate(-6)')+(healed?use('aid',-5,-5,.53,4):'');
}
function speech(aid=false){
  return o(0,0,17,'@pinkGlow')+
    p('M-8 7 L-11 12 0 10 Q11 10 11 0 A11 11 0 1 0 -8 7Z','@bubble','#dd8879',.87)+
    (aid?use('aid',0,0,.78):use('heart',0,.15,.671))+e(-5.85,-6.8,1.8,.95,'#fff');
}
function placePet(c){
  const v=c.mask===5, left=c.mask===9||c.mask===12;
  c.px=v?23:left?72:27;
  c.py=v?41:c.mask===3||c.mask===9?62:25.5;
  c.balloon=left?-1:1;
  return g(g(
    e(0,25.6,16,3.1,'@soft')+g(petArt(c.pet),'',`id="petPose${c.k}"`)+
    g(g(speech(),'','class="bubble"'),at(20*c.balloon,-10,.88),`id="speech${c.k}"`)+
    rect(-18,-17,36,40,11,'transparent'),'','id="buddy'+c.k+'"'),at(c.c*100+c.px,c.r*100+c.py,.966),
    `data-action="pet" data-k="${c.k}" aria-label="${c.pet==='puppy'?'小狗':'小貓'}" role="button" tabindex="0"`);
}


// Rounded, high-contrast, wordless controls with an invisible margin for little hands.
const action=(id,label,more='')=>`data-action="${id}" role="button" aria-label="${label}" tabindex="0" ${more}`;
const TIER_KEY={1:'easy',2:'normal',3:'hard'}, KEY_TIER={easy:1,normal:2,hard:3};
const DIFF_LABELS=(window.KPBDiffPicker&&KPBDiffPicker.labels)||{easy:'簡單',normal:'普通',hard:'困難'};
function diffLabel(tier){
  const key=TIER_KEY[tier]||'normal';
  return (window.KPBDiffPicker&&KPBDiffPicker.label(key))||DIFF_LABELS[key];
}
function starBar(tier){
  const name=diffLabel(tier);
  return g(rect(-6,-8,202,84,42,'transparent')+
    g(g(rect(0,0,190,66,33,'@frosted','#faffe4',1.7)+
    rect(3,3,184,60,31,null,'#dfffda',1.54,op(.54))+
    rect(10,4,170,32,18,'@gleam',null,1,op(.48))+
    p('M12 19 Q18 10 26 9',null,'#fff',4.27,op(.84))+
    p('M167 58 Q176 56 180 49',null,'#feffe6',2.1,op(.63))+
    `<text x="95" y="43" text-anchor="middle" fill="#2d6a45" font-size="28" font-weight="700" font-family="PingFang TC,Noto Sans TC,sans-serif">${name}</text>`,'',filter('hudShadow')),'','class="press"')+
    rect(0,0,190,66,33,null,null,1,'class="focus"'),'',
    action('difficulty',`目前難度${name}，點一下選擇難度`,'id="difficulty"'));
}
const speakerIcon=mute=>p('M-17 -5 Q-17 -8 -14 -8 H-9 L0 -15 Q4 -18 4 -12 V13 Q4 17 0 15 L-9 8 H-14 Q-17 8 -17 5Z','#f7ffff','#327496',1.59)+
  (mute?p('M10 -6 L21 6 M21 -6 L10 6',null,'#ff806b',4.48):
  p('M10 -7 Q17 0 10 7 M16 -12 Q27 0 16 12',null,'#2a7090',5.4)+p('M10 -7 Q17 0 10 7 M16 -12 Q27 0 16 12',null,'#f5ffff',3.04));
const honkIcon=p('M-13 3 L-9 15 Q-8 19 -3 16 L-2 14 -7 3Z','#f8ffff','#367596',1.48)+
    p('M-16 -6 Q-20 -6 -20 0 Q-20 6 -16 6 L-10 6 Q0 6 9 13 Q13 16 13 11 V-11 Q13 -17 9 -14 Q0 -6 -10 -6 Z','#f9ffff','#347797',1.57)+
    p('M9 -9 V9',null,'#c0e8f6',2)+p('M17 -7 L20 -10 M18 0 L23 0 M17 7 L20 10',null,'#32708a',4.61)+
    p('M17 -7 L20 -10 M18 0 L23 0 M17 7 L20 10',null,'#f1fcff',2.73);
function resetIcon(){
  const shape='M11 -10 A15 15 0 1 0 14 6';
  return p(shape,null,'#367591',8.44)+p(shape,null,'#f8ffff',5.59)+p('M14 -19 L16 -5 2 -5Z','#f6ffff','#367591',1.13)+p('M11 -12 L13 -11',null,'#fff',4.8);
}
function marble(id,label,glyph,green=false){
  return g(o(0,0,39,'transparent')+
    g(g(o(0,1,33,green?'#258059':'#4694af','#508c9e',1.1)+o(0,-1.3,32.52,green?'@mint':'@ice','#ebffff',1.55)+
      o(0,-1,29.1,null,green?'#f6ffaf':'#cdf5ff',1.45,op(.57))+
      e(0,-15,25,13.8,'@gleam',null,1,op(.51))+
      p('M-21 -17 Q-17 -23 -11 -24',null,'#fff',4.85,op(.85))+o(-24,-11,1.6,'#ffffff')+
      p('M11 25 Q21 21 24 15',null,'#ebfffd',2.14,op(.62))+
      g(glyph,'',`id="${id}Icon" ${filter('icyShadow')}`),'',filter('hudShadow')),'','class="press"')+
    (id==='reset'?o(0,0,35,'none','#fff39b',4.1,'id="progress" transform="rotate(-90)" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"'):'')+
    o(0,0,35,null,null,1,'class="focus"'),'',action(id,label,`id="${id}"`));
}
function controls(tier,mute){
  return starBar(tier)+marble('audio','音效',speakerIcon(mute))+marble('hint','喇叭提示',honkIcon)+marble('reset','長按換新關卡',resetIcon())+
    g(marble('next','下一關',p('M-16 -5 L-3 -5 -3 -13 Q-3 -20 3 -15 L18 -2 Q21 0 18 3 L3 16 Q-3 20 -3 14 V6 H-16 Q-18 6 -18 3 V-2 Q-18 -5 -16 -5Z','#fffef4','#318c4b',1.47),true)+
      marble('replay','重播救援',p('M-4 -8 L8 0 -4 8Z','#fff')+g(resetIcon(),'scale(-1.04 1.04)')),'','id="afterWin" visibility="hidden"');
}


const boardLayers=['board-frame','tiles','golden-path','ambulance-under','bridge-overpass','portals','ambulance-main','overlays','fx'];
const center=c=>({x:c.c*100+50,y:c.r*100+50});
const tileAt=c=>at(c.c*100,c.r*100);
const localPt=(c,d)=>({x:c.c*100+50+50*(DC[d]||0),y:c.r*100+50+50*(DR[d]||0)});
const move=(id,t)=>{const el=$(id);if(el)el.setAttribute('transform',t)};
const show=(id,yes)=>$(id)?.setAttribute('visibility',yes?'visible':'hidden');
const vanish=id=>$(id)?.remove();
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
function tween(ms,step){
  return new Promise(resolve=>{
    const start=performance.now();
    function tick(now){
      const x=clamp((now-start)/ms);
      step(x);
      if(x<1)requestAnimationFrame(tick);else resolve();
    }
    requestAnimationFrame(tick);
  });
}
const ease=t=>t*t*(3-2*t), hump=t=>Math.sin(Math.PI*t);
const degrees=180/Math.PI;
function kick(el,frames,ms=450,easing='ease-in-out',origin='50% 50%'){
  if(!el)return;
  el.style.transformBox='fill-box';el.style.transformOrigin=origin;
  return el.animate(frames.map(transform=>({transform})),{duration:ms,easing});
}
class SvgBuilder {
  constructor(){
    $('defs').innerHTML=palette()+natureDefs()+art('parkScene',park());
    this.won=0;
    this.backShape='';
    this.size();
  }
  draw(L,mute){
    this.L=L;this.won=0;
    boardLayers.forEach(k=>{layer(k).replaceChildren()});
    layer('board-frame').innerHTML=frame(L.cols*100,L.rows*100);
    const tiles=[],top=[],portals=[],overlay=[];
    for(const c of L.cells){
      let item='',label='',t=c.type;
      if(t==='tree'){item=grove(c);label='樹叢'}
      if(t==='rock'){item=boulder(c.flip);label='石頭'}
      if(t==='pond'){item=duckPond();label='小鴨'}
      if(t==='start'){item=garage();label='車庫'}
      if(t==='goal'){
        item=hospitalBase();label='醫院';
        overlay.push(g(g(hospitalRoof(),'','id="hospitalRoof"'),tileAt(c),action('hospital',label)));
      }
      if(t==='bridge'){
        top.push(g(overpass(),tileAt(c),'id="overpass"'));
        label='高架橋';
      }
      if(t==='portal'){
        portals.push(g(portal(c),tileAt(c),'class="deco"'));
        label='傳送門';
      }
      if(isRoad(c)){
        label=c.type==='L'?'轉動彎道':'轉動直路';
        if(c.hasRescue)overlay.push(placePet(c));
      }
      const slug=c.k;
      tiles.push(g(
        lawn(c)+routeTile(c)+g(item,'',`id="scenery${c.k}"`)+
        rect(.1,.1,99.8,99.8,4,'transparent',null,0,'class="focus"'),
        tileAt(c),action('tile',label,`data-k="${slug}" id="cell${slug}"`)));
    }
    layer('tiles').innerHTML=tiles.join('');
    layer('bridge-overpass').innerHTML=top.join('');
    layer('portals').innerHTML=portals.join('');
    layer('overlays').innerHTML=g(L.hints.map(k=>g(arrows(),tileAt(L.cells[k]))).join(''),'','id="arrows" class="deco"')+
      overlay.join('');
    layer('ambulance-main').innerHTML=g(g(vehicleArt(),'','id="suspension"')+rect(-36,-24,72,48,11,'transparent'),'',action('car','救護車','id="car"'));
    layer('hud').innerHTML=controls(L.tier,mute);
    this.parkCar();
    this.size();
  }
  parkCar(){
    const c=this.L.cells[this.L.start];
    layer('ambulance-main').append($('car'));
    $('car').removeAttribute('opacity');
    $('car').classList.remove('hot');
    move('car',at(c.c*100+57,c.r*100+49,.98));
    move('suspension','');move('carShade','');move('carBody','');
  }
  backdrop(w,h){
    const key=[w,h].join(',');
    if(key===this.backShape)return;
    this.backShape=key;
    // Keep illustrated scenery outside the playfield at every aspect ratio.
    layer('bg').innerHTML=h/w<.84
      ?g(use('parkScene'),`scale(${w/1600} ${h/900})`)
      :g(portraitPark(h*1120/w),`scale(${w/1120})`);
  }
  size(){
    const ww=innerWidth,hh=innerHeight||1,aspect=ww/hh;
    const w=Math.max(1120,900*aspect),h=w/aspect;
    this.vw=w;this.vh=h;
    $('world').setAttribute('transform',`scale(${1600/w} ${900/h})`);
    this.backdrop(w,h);
    if(!this.L)return;
    const {rows,cols}=this.L;
    const hudScale=clamp(Math.max(1,(42*w/ww)/66,w<1200&&aspect<1?1.45:1),1,2.17);
    const hpad=Math.min(31*hudScale,w*.037), pillClear=50*h/Math.max(1,hh);
    const htop=Math.max(pillClear,Math.min(31*hudScale,h*.043));
    const fy=htop+33*hudScale;
    const bw=cols*100+50,bh=rows*100+54;
    const full=(h-92)/bh;
    const fitsSide=(w-full*bw)*.5>hpad+243*hudScale;
    const row=fitsSide?0:fy+41*hudScale+15;
    const spaceBelow=Math.max(108,101*hudScale);
    const unit=Math.min((w-48)/bw,mix(fitsSide?h-92:h-row-32,h-row-spaceBelow-32,this.won)/bh);
    const boardH=unit*bh;
    const cy=mix(fitsSide?h/2:row+(h-row-25)/2, row+(h-row-spaceBelow-15)/2+5,this.won);
    this.bx=w/2-cols*50*unit;
    this.by=cy-rows*50*unit-1*unit;
    this.unit=unit;
    boardLayers.forEach(id=>move('layer-'+id,at(this.bx,this.by,unit)));
    move('difficulty',at(hpad,htop,hudScale));
    ['reset','hint','audio'].forEach((id,i)=>move(id,at(w-hpad-(33+i*81)*hudScale,fy,hudScale)));
    const winY=Math.min(h-53*hudScale,cy+boardH/2+60*hudScale);
    move('next',at(w/2,winY,hudScale*1.32));
    move('replay',at(w/2+99*hudScale,winY,.91*hudScale));
  }
  async finishLayout(to){
    const from=this.won;
    if(!to)show('afterWin',false);
    await tween(335,t=>{this.won=mix(from,to,ease(t)); this.size()});
    if(to){
      show('afterWin',true);
      kick($('next').querySelector('.press'),['scale(.3)','scale(1.09)','scale(1)'],350);
    }
  }
  clearGuide(){
    const a=$('arrows');if(!a)return;
    a.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=()=>a.remove();
    a.removeAttribute('id');
  }
}


// Small Web Audio instrument rack. One master gain silences even scheduled notes.
class SoundEngine{
  constructor(){this.muted=false;this.ctx=null;this.siren=null}
  unlock(){
    try{
      if(!this.ctx){
        const AudioCtx=window.AudioContext||window.webkitAudioContext;
        if(!AudioCtx)return;
        this.ctx=new AudioCtx();
        this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:.53;
        this.master.connect(this.ctx.destination);
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    }catch{this.ctx=null}
  }
  toggle(){
    this.muted=!this.muted;
    if(this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.53,this.ctx.currentTime,.009);
    if(!this.muted)this.chord([660,880],.09,.2);
  }
  note(f,hz,dur,vol=.12,delay=0,type='sine',attack=.009){
    if(!this.ctx||this.muted)return;
    const ctx=this.ctx,t=ctx.currentTime+delay,osc=ctx.createOscillator(),env=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(f,t);
    osc.frequency.exponentialRampToValueAtTime(hz,t+dur);
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(vol,t+attack);
    env.gain.exponentialRampToValueAtTime(.0001,t+dur);
    osc.connect(env).connect(this.master);osc.start(t);osc.stop(t+dur+.025);
  }
  chord(a,gap=.1,len=.5){
    a.forEach((f,i)=>{
      this.note(f,f,len,.16,i*gap,'sine',.014);
      this.note(2*f,2*f,len*.54,.04,i*gap,'sine',.012);
    });
  }
  playClick(){
    this.note(550,136,.096,.22,0,'triangle',.003);
    this.note(1060,590,.052,.05,0,'sine',.002);
    this.note(480,700,.086,.052,.053,'sine',.004);
  }
  playHorn(){
    for(const t of [0,.171]){
      this.note(698.46,698.46,.24,.16,t,'triangle',.027);
      this.note(349.23,347,.23,.095,t,'sine',.023);
      this.note(1396.91,1397,.168,.032,t,'sine',.024);
    }
  }
  playSiren(){
    if(!this.ctx||this.siren)return;
    const ctx=this.ctx,t=ctx.currentTime,osc=ctx.createOscillator(),env=ctx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(660,t);
    for(let i=0;i<28;i++){
      osc.frequency.setValueAtTime(i%2?880:660,t+i*.31+.18);
      osc.frequency.linearRampToValueAtTime(i%2?660:880,t+i*.31+.31);
    }
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(.048,t+.16);
    env.gain.setTargetAtTime(0,t+8,.08);
    osc.connect(env).connect(this.master);osc.start(t);osc.stop(t+8.6);
    this.siren={osc,env};
  }
  soften(active){
    if(!this.siren)return;
    const time=this.ctx.currentTime;
    this.siren.env.gain.cancelScheduledValues(time);
    this.siren.env.gain.setTargetAtTime(active?.012:.048,time,.052);
  }
  stopSiren(){
    if(!this.siren)return;
    const {osc,env}=this.siren,t=this.ctx.currentTime;
    this.siren=null;
    env.gain.cancelScheduledValues(t);env.gain.setTargetAtTime(0,t,.022);
    try{osc.stop(t+.12)}catch{}
  }
  playPortal(out){
    if(out){this.note(240,1640,.38,.12);this.chord([880,1319],.06,.34)}
    else{this.note(990,145,.43,.12);this.note(1210,215,.32,.08,.04,'triangle')}
  }
  chirp(cat){
    const q=cat?1.42:1;
    this.note(475*q,927*q,.16,.16,0,'triangle',.027);
    this.note(790*q,463*q,.19,.12,.106,'sine',.024);
  }
  playRescue(kitty){
    this.chord([523.25,659.25,783.99],.112,.61);this.chirp(kitty);
  }
  playDuck(){
    [0,.174].forEach(t=>{
      this.note(512,241,.155,.12,t,'triangle',.024);
      this.note(720,315,.135,.083,t,'sine',.016);
    });
  }
  playRustle(rock){
    if(!this.ctx||this.muted)return;
    const ctx=this.ctx,n=Math.floor(ctx.sampleRate*.235);
    const b=ctx.createBuffer(1,n,ctx.sampleRate),v=b.getChannelData(0);
    for(let i=0;i<n;i++)v[i]=(Math.random()*2-1)*(1-i/n)*Math.min(1,i/512)*.15;
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    noise.buffer=b;filter.type='bandpass';filter.frequency.value=rock?440:2450;
    noise.connect(filter).connect(this.master);noise.start();
    this.note(rock?204:727,rock?87:861,.23,.1,.01,'triangle');
  }
  playBoost(){this.chord([587,740,880,1175,1480],.048,.31)}
  playWin(){this.chord([523,659,784,1047,880,1047,1318],.13,.67);this.note(392,392,1,.075,.63)}
}


const colours=['#fff18a','#ff849c','#61dbff','#d9a2ff','#affd9e','#ffb05f','#fffdf5'];
function svgNode(host,markup){
  const node=document.createElementNS('http://www.w3.org/2000/svg','g');
  node.innerHTML=markup;host.append(node);return node;
}
class ParticleFX{
  constructor(){this.items=[];this.frame=0}
  clear(){
    this.items=[];cancelAnimationFrame(this.frame);this.frame=0;
    layer('fx').replaceChildren();
  }
  make(markup,ms,draw,delay=0){
    if(this.items.length>175)return;
    const node=svgNode(layer('fx'),markup);
    node.setAttribute('opacity','0');
    this.items.push({node,ms,draw,at:performance.now()+delay});
    if(!this.frame)this.frame=requestAnimationFrame(t=>this.tick(t));
  }
  tick(now){
    this.items=this.items.filter(f=>{
      const t=(now-f.at)/f.ms;
      if(t>=1||!f.node.isConnected){f.node.remove();return false}
      if(t>=0){
        const [x,y,s=1,r=0,alpha=1,sY=s]=f.draw(t);
        f.node.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${s} ${sY})`);
        f.node.setAttribute('opacity',clamp(alpha));
      }
      return true;
    });
    this.frame=this.items.length?requestAnimationFrame(t=>this.tick(t)):0;
  }
  smoke(x,y,size=1,delay=0){
    const plume=o(0,0,4.6,'#f7fcff')+o(-4,0,2.83,'#fff')+o(3,1,3,'#d7eef9')+o(-1,-2,3,'#fff');
    this.make(plume,490,t=>[x-5*t,y-11*t,.37+size*t,16*t,.79*(1-t)],delay);
  }
  float(x,y,design='heart',size=1,delay=0){
    const item=design==='aid'?speech(true):design==='heart'?o(0,0,15,'@pinkGlow')+use('heart'):use(design);
    this.make(item,830,t=>[x+6*Math.sin(t*5),y-36*t,size*(.22+clamp(t*3.7)),-9+19*t,clamp((1-t)*4)],delay);
  }
  burst(x,y,n=9,r=33,hearts=false){
    for(let i=0;i<n;i++){
      const a=Math.PI*2*i/n+Math.random()*.27,f=r*(.76+Math.random()*.53),s=.41+Math.random()*.45;
      const item=i%3===0?use(hearts?'heart':'star',0,0,.72):use('spark');
      this.make(item,range(455,760),t=>{
        const d=f*(.24+1-(1-t)**2);
        return [x+d*Math.cos(a),y+d*Math.sin(a)+t*t*7,s*(.32+hump(t)),i%3===0?t*142:t*37,clamp((1-t)*3)];
      },i*8);
    }
  }
  ripple(x,y){
    for(let i=0;i<3;i++)this.make(e(0,0,25,10,null,i%2?'#96faff':'#ecffff',1.33),730,
      t=>[x,y,.26+.86*t,0,1-t],i*115);
  }
  confetti(x,y,n=56){
    for(let i=0;i<n;i++){
      const vx=range(-220,186),vy=range(-291,-74),color=pick(colours),q=range(2,6),a=range(-300,300);
      const item=i%5===0?use('star',0,0,.57):i%4===0?o(0,0,2.4,color):rect(-1.9,-4.4,3.8,8.8,1,color);
      this.make(item,range(1230,2090),t=>[x+vx*t+Math.sin(t*q+q)*11,y+vy*t+345*t*t,1,t*a,clamp((1-t)*3.1),i%5===0?1:Math.cos(q*Math.PI*t)],i*4);
    }
  }
  rainbow(x,y,a){
    for(let i=0;i<6;i++){
      const dx=-Math.sin(a)*(i-2.5)*3,dy=Math.cos(a)*(i-2.5)*3;
      this.make(o(0,0,2.7,colours[i]),420,t=>[x+dx-15*Math.cos(a)*t,y+dy-14*Math.sin(a)*t+6*t,1-t*.66,0,1-t]);
    }
    this.make(use('spark'),370,t=>[x-4*t,y-10*t,.67+Math.sin(t*3)*.38,44*t,1-t]);
  }
}
function wobble(item,deg=6,ms=480){
  kick(item,[0,-deg,deg,-deg*.6,deg*.37,0].map(v=>`rotate(${v}deg)`),ms,'ease-in-out','50% 90%');
}
class EasterEggs{
  constructor(game){this.game=game;this.last=new Map();this.peek=0}
  ready(key,ms=235){
    const now=performance.now();
    if(now-(this.last.get(key)??-10000)<ms)return false;
    this.last.set(key,now);return true;
  }
  horn(){
    if(!this.ready('horn',340))return;
    const {L,sound,fx}=this.game,car=$('car');
    const {x,y}=center(L.cells[L.start]);
    sound.playHorn();
    kick($('carBody'),['translateY(0)','translateY(-3px) rotate(-6deg)','translateY(1px)','translateY(-3px) rotate(-4deg)','translateY(0)'],467,'ease-in-out','50% 90%');
    car.classList.add('hot');
    $('sirenGlow').animate([{opacity:1},{opacity:.26},{opacity:1}],{duration:500});
    setTimeout(()=>{if(this.game.state==='play')car.classList.remove('hot')},565);
    fx.smoke(x-29,y+7,1.23);fx.smoke(x-33,y+2,1.18,122);
    fx.make(p('M3 -3 L10 -9 M5 2 L15 2 M3 7 L10 12',null,'#fff990',2.72),443,t=>[x+39,y-7,1+t*.36,0,1-t]);
  }
  pet(c){
    if(!this.ready(c.k,370))return;
    const {sound,fx}=this.game;
    sound.chirp(c.pet==='kitten');
    kick($('petPose'+c.k),['translateY(0) rotate(0)','translateY(-9px) rotate(-10deg)','translateY(-4px) rotate(9deg)','translateY(0) scale(1.07,.94)','scale(1)'],522,'ease-in-out','50% 88%');
    fx.float(c.c*100+c.px+10,c.r*100+c.py-7,'heart',.72);
  }
  gate(c){
    if(!this.ready('gate',460))return;
    const {L,sound,fx}=this.game;
    sound.playPortal(true);
    for(const k of [c.k,c.pair]){
      const {x,y}=center(L.cells[k]);
      kick($('gate'+k),['scale(1)','scale(.84)','scale(1.13)','scale(.96)','scale(1)'],650);
      fx.burst(x,y,11,42,true);
    }
  }
  landscape(c){
    if(!this.ready(c.k,400))return;
    const {sound,fx}=this.game,{x,y}=center(c);
    if(c.type==='pond'){
      sound.playDuck();fx.ripple(x,y+15);
      kick($('duck'),['rotate(0)','translateY(-5px) rotate(135deg)','translateY(-4px) rotate(275deg)','rotate(360deg)'],580);
      kick($('wing'),['rotate(0)','rotate(47deg)','rotate(-10deg)','rotate(44deg)','rotate(0)'],555,'ease','95% 50%');
    }else{
      const tree=c.type==='tree';
      wobble($('scenery'+c.k),tree?6:4);
      sound.playRustle(!tree);
      if(Math.random()<.55){
        if(tree)fx.make(use('apple'),1110,t=>[x+6+18*t,y-7+clamp(2.5*t*t)*41-5*Math.max(0,Math.sin((t-.64)*15))*(t>.64),.88,92*t,clamp((1-t)*6)]);
        else fx.make(use('snail'),1870,t=>[x+14+18*t,y+29-hump(t)*4,clamp(Math.sin(t*3.14)*3),0,1]);
      }
    }
  }
  hospital(won){
    if(!this.ready('hospital',340))return;
    const {L,fx,sound}=this.game,{x,y}=center(L.cells[L.goal]);
    this.bounce();
    if(won){
      this.peek++;
      this.windows(this.peek);
      fx.confetti(x,y-21,29);sound.playBoost();
    }else{
      fx.float(x,y-17,'heart',.8);sound.chord([660,784],.109,.29);
    }
  }
  bounce(){
    for(const element of [$('scenery'+this.game.L.goal),$('hospitalRoof')]){
      kick(element,['scale(1)','scale(1.07,.86)','scale(.95,1.09)','scale(1.03,.97)','scale(1)'],521,'ease-in-out','50% 92%');
    }
  }
  windows(cycle=0){
    const pets=this.game.L.cells.filter(c=>c.pet).map(c=>c.pet);
    if(cycle%2){
      if(pets.length>1)pets.reverse();
      else pets.push('kitten');
    }
    const n=pets.length;
    const friends=pets.map((pet,i)=>{
      const x=n===1?49:39.5+i*19;
      return g(rect(-9,-6,18,19,2.5,'#396c81','#fbfcf0',1.42)+
        g(g(petArt(pet,true),at(0,-.6,.465)),'',`class="windowGuest"`)+
        rect(-10,11,20,3,1,'@coral','#a24f42',.79),at(x,40+i*2));
    }).join('');
    $('hospitalFriends').innerHTML=friends;
    document.querySelectorAll('.windowGuest').forEach(el=>kick(el,['translateY(6px) scale(.45)','translateY(-1px) scale(1.12)','scale(1)'],443));
  }
  boost(){
    const g=this.game;
    if(!this.ready('boost',460)||g.state!=='drive'||g.motion?.under)return;
    const m=g.motion;
    m.boostUntil=performance.now()+560;
    g.sound.playBoost();g.fx.burst(m.x,m.y,10,34);
    kick($('suspension'),['translateY(0)','translateY(-10px) rotate(-16deg)','translateY(-6px) rotate(-6deg)','translateY(0)'],353,'ease-out','20% 95%');
  }
}


const xy=pt=>`${pt.x} ${pt.y}`;
const lerpPt=(a,b,f)=>({x:mix(a.x,b.x,f),y:mix(a.y,b.y,f)});
// Two quadratic fillets approximate a quarter circle. Their end tangents are
// exactly parallel to the adjacent straight, even at the outer edge of a curve.
function fillet(a,q,b){
  const mid=lerpPt(q,lerpPt(a,b,.5),.585786438);
  return ` Q${xy(lerpPt(a,q,.414213562))} ${xy(mid)} Q${xy(lerpPt(b,q,.414213562))} ${xy(b)}`;
}
class RouteAnimator{
  constructor(game){
    this.game=game;this.L=game.L;this.fx=game.fx;this.sound=game.sound;
    this.parts=[];this.total=0;this.flip=false;this.under=false;
    this.boostUntil=0;this.lastPuff=0;this.lastTrail=0;
    this.car=$('car');
    this.build();
  }
  // Only the animation distance visits the full route. Each portal closes a
  // path element, so the seam between paired gates has no drawable length.
  build(){
    const {walk,gates,cells,start}=this.L;
    let part;
    const host=layer('golden-path');
    host.replaceChildren();
    const begin=pos=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg','path');
      node.setAttribute('fill','none');
      node.setAttribute('d','M'+xy(pos));host.append(node);
      part={node,d:'M'+xy(pos),len:0,stops:[],bridges:[],entry:pos,offset:this.total};
      this.parts.push(part);
    };
    const add=cmd=>{
      part.d+=cmd;part.node.setAttribute('d',part.d);part.len=part.node.getTotalLength();
    };
    const finish=()=>{
      const {d,node,len}=part,i=this.parts.length,id='goldMask'+i;
      this.total+=len;
      const mask=`<mask id="${id}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-20" y="-20" width="660" height="560">`+
        p(d,null,'#fff',27,`id="reveal${i}" stroke-dasharray="${len+4}" stroke-dashoffset="${len+4}"`)+`</mask>`;
      const gold=p(d,null,'#ffaa25',11,op(.19))+p(d,null,'#ffcb3f',6.5,op(.35))+
        p(d,null,'#fff5a4',3.22,'class="route" stroke-dasharray="9 7"')+p(d,null,'#ffffff',1.46,'class="route" stroke-dasharray="9 7"');
      svgNode(host,`<defs>${mask}</defs>`+g(gold,'',`mask="url(#${id})"`));
      part.mask=$('reveal'+i);
      part.node=node;
      for(const b of part.bridges)if(b.vertical){
        const slot=document.querySelector('.over-gold');
        slot.innerHTML=p('M50 0 V100',null,'#ffca31',9,op(.3))+p('M50 0 V100',null,'#fff59e',3.2,'class="route" stroke-dasharray="9 7"');
        slot.setAttribute('opacity',0);b.slot=slot;
      }
    };
    const s=center(cells[start]);
    begin({x:s.x+7,y:s.y});
    add(' L'+xy(localPt(cells[start],E)));
    for(let i=1;i<walk.length;i++){
      const c=cells[walk[i]],mid=center(c),before=part.len;
      if(c.type==='goal'){
        add(` Q${mid.x-25} ${mid.y} ${mid.x-17} ${mid.y+9} Q${mid.x-10} ${mid.y+18} ${mid.x-1} ${mid.y+18}`);
        part.goal=true;finish();break;
      }
      if(c.type==='portal'&&c.k===gates[0]){
        add(' L'+xy(mid));part.out=c;finish();continue;
      }
      if(c.type==='portal'){
        begin(mid);part.in=c;
        add(' L'+xy(localPt(c,c.mask)));continue;
      }
      const a=localPt(c,toward(c.k,walk[i-1],this.L.cols));
      const b=localPt(c,toward(c.k,walk[i+1],this.L.cols));
      add(c.type==='L'?fillet(a,mid,b):' L'+xy(b));
      const at=(before+part.len)*.5;
      if(c.hasRescue)part.stops.push({at,c});
      if(c.type==='bridge')part.bridges.push({at,vertical:a.x===b.x});
    }
    console.assert(this.parts.length===1+gates.length/2&&this.parts.every(f=>f.len>0),'Separate nonempty drives');
  }
  async ignition(){
    this.game.state='ignite';
    this.car.classList.add('hot');
    const {x,y}=this.parts[0].entry;
    this.fx.smoke(x-32,y+8,1.32);this.fx.smoke(x-37,y+5,1.45,170);
    this.sound.playHorn();
    kick($('carBody'),['scale(1)','scale(1.05,.87)','scale(.96,1.07)','scale(1.05,.9)','scale(1)'],448,'ease-in-out','50% 88%');
    const wave=svgNode(layer('fx'),use('spark',0,0,2.13)+o(0,0,4,'#fffdd6'));
    await tween(478,t=>{
      const waveAt=t*this.total;
      for(const part of this.parts){
        const amt=clamp((waveAt-part.offset)/part.len);
        part.mask.setAttribute('stroke-dashoffset',(1-amt)*(part.len+4));
        if(amt>0&&amt<=1&&waveAt<=part.offset+part.len+1){
          const {x,y}=part.node.getPointAtLength(part.len*amt);
          wave.setAttribute('transform',at(x,y));
        }
        for(const b of part.bridges)if(b.slot)b.slot.setAttribute('opacity',clamp((waveAt-part.offset-b.at+49)/45));
      }
    });
    wave.remove();this.sound.playSiren();
  }
  sample(part,d){
    const point=part.node.getPointAtLength(d);
    const a=part.node.getPointAtLength(Math.max(0,d-1.18)),b=part.node.getPointAtLength(Math.min(part.len,d+1.18));
    return {x:point.x,y:point.y,angle:Math.atan2(b.y-a.y,b.x-a.x)};
  }
  pose(part,d,scale=1,spin=0){
    const {x,y,angle}=this.sample(part,d),cos=Math.cos(angle);
    this.x=x;this.y=y;this.angle=angle;
    if(cos<-.15)this.flip=true;
    else if(cos>.15)this.flip=false;
    const bridge=part.bridges.find(b=>Math.abs(b.at-d)<63);
    const rise=bridge?ease(1-Math.abs(d-bridge.at)/63):0;
    const tunnel=!!(bridge&&!bridge.vertical);
    if(tunnel!==this.under){
      this.under=tunnel;
      layer(tunnel?'ambulance-under':'ambulance-main').append(this.car);
      this.sound.soften(tunnel);
      if(!tunnel)this.sound.note(395,535,.194,.126,0,'triangle');
    }
    this.car.setAttribute('opacity',1-(tunnel?.45*rise:0));
    const high=bridge?.vertical?rise:0;
    move('carShade',`translate(0 ${high*2.74}) scale(${1+high*.09} ${1+high*.12})`);
    let scaleHere=.96+.08*high;
    if(part.goal&&part.len-d<48){
      const enter=ease(1-(part.len-d)/48);
      scaleHere*=1-.96*enter;
      this.car.setAttribute('opacity',clamp((1-enter)*4));
      move('doorLeft',`translate(${-7*enter} 0)`);move('doorRight',`translate(${7*enter} 0)`);
    }
    move('car',`translate(${x} ${y}) rotate(${angle*degrees+spin}) scale(${scaleHere*scale}) scale(1 ${this.flip?-1:1})`);
    if(this.game.state==='drive'&&!this.under&&scaleHere>.62){
      const now=performance.now(),px=x-29*cos,py=y-29*Math.sin(angle);
      if(now-this.lastPuff>129){this.fx.smoke(px,py,.71);this.lastPuff=now}
      if(now<this.boostUntil&&now-this.lastTrail>25){
        this.fx.rainbow(px,py,angle);this.lastTrail=now;
      }
    }
  }
  async drive(part,from,to,ms){
    this.game.state='drive';
    // Short acceleration and braking ramps around each stop, with nearly constant cruise speed.
    const ramp=.135;
    await tween(ms,t=>{
      const q=t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)**2/(2*ramp):t-ramp/2;
      this.pose(part,mix(from,to,clamp(q/(1-ramp))));
    });
  }
  async rescue(c){
    this.game.state='rescue';
    this.sound.soften(true);this.sound.playRescue(c.pet==='kitten');
    const buddy=$('buddy'+c.k);
    const from={x:c.c*100+c.px,y:c.r*100+c.py};
    const a=this.angle,door={x:this.x-5*Math.cos(a),y:this.y-5*Math.sin(a)};
    this.fx.float(from.x,from.y-9,'heart',1.1);
    this.fx.float(from.x+15*c.balloon,from.y-2,'aid',.87,130);
    kick($('carBody'),['rotate(0)','rotate(5deg) translateY(2px)','rotate(-2deg)','rotate(0)'],288);
    show('speech'+c.k,false);
    let sparkle=false;
    await tween(881,t=>{
      const u=clamp((t-.16)/.69),f=ease(u);
      const x=(door.x-from.x)*f/.966,y=((door.y-from.y)*f-39*4*u*(1-u))/.966;
      const s=(1+.11*hump(u))*(1-ease(clamp((u-.47)/.53)));
      buddy.setAttribute('transform',`translate(${x} ${y}) rotate(${17*hump(u)}) scale(${s})`);
      if(!sparkle&&t>.65){
        sparkle=true;this.fx.burst(door.x,door.y,11,31,true);
        kick($('carBody'),['scale(1)','scale(1.06,.91)','scale(1)'],200);
      }
    });
    buddy.setAttribute('visibility','hidden');
    this.sound.soften(false);
  }
  async jump(part,nextPart){
    this.game.state='jump';
    this.sound.soften(true);this.sound.playPortal(false);
    const entry=center(part.out),exit=center(nextPart.in);
    this.fx.burst(entry.x,entry.y,12,36);
    kick($('gate'+part.out.k),['scale(1)','scale(1.17)','scale(.96)','scale(1)'],447);
    await tween(268,t=>this.pose(part,part.len,1-ease(t),360*ease(t)));
    show('car',false);
    this.fx.burst(exit.x,exit.y,16,43);
    await wait(200);
    this.pose(nextPart,0,0);show('car',true);
    this.sound.playPortal(true);
    kick($('gate'+nextPart.in.k),['scale(1)','scale(1.18)','scale(1)'],351);
    await tween(264,t=>this.pose(nextPart,0,1+2.3*(t-1)**3+1.3*(t-1)**2));
    this.sound.soften(false);
  }
  async arrive(){
    this.game.state='arrival';
    this.sound.stopSiren();this.sound.playWin();
    show('car',false);this.game.eggs.bounce();
    const q=center(this.L.cells[this.L.goal]);
    this.fx.burst(q.x,q.y-9,17,59,true);
    this.fx.confetti(q.x,q.y-20,64);this.fx.confetti(this.L.cols*47,85,52);
    show('flag',true);
    kick($('flag'),['scaleY(.01)','scaleY(1.1)','scaleY(1)'],405,'ease-out','50% 100%');
    this.game.eggs.windows(0);
    await tween(196,t=>{
      move('doorLeft',`translate(${(t-1)*7} 0)`);move('doorRight',`translate(${(1-t)*7} 0)`);
    });
    await this.game.art.finishLayout(1);
    this.game.state='won';
  }
  async run(){
    await this.ignition();
    const budget=[0,2980,2980,2760][this.L.tier];
    for(let i=0;i<this.parts.length;i++){
      const f=this.parts[i];let d=0;
      const events=f.stops.map(s=>({...s,stop:true})).concat({at:f.len});
      for(const ev of events){
        await this.drive(f,d,ev.at,budget*(ev.at-d)/this.total);
        if(ev.stop)await this.rescue(ev.c);
        d=ev.at;
      }
      if(f.out)await this.jump(f,this.parts[i+1]);
    }
    await this.arrive();
  }
}


class RescueGame{
  constructor(){
    this.sound=new SoundEngine();
    this.art=new SvgBuilder();this.fx=new ParticleFX();
    this.eggs=new EasterEggs(this);this.state='new';
    this.store=window.KPBStorage?KPBStorage('ambulance-rescue'):null;
    const saved=this.store&&this.store.get('diff');
    const start=KEY_TIER[saved]||2;
    this.level(start,start===2);this.input();
    if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>TIER_KEY[this.L.tier]||'normal',setDiff:key=>this.setDiff(key)});
  }
  setDiff(key){
    const tier=KEY_TIER[key];
    if(!tier||tier===this.L.tier)return;
    this.store&&this.store.set('diff',key);
    this.level(tier);
    if(window.KPBDiffPicker)KPBDiffPicker.refresh();
  }
  level(tier,intro=false){
    this.state='new';this.stopPress();this.cancelHint();
    this.sound.stopSiren();this.fx.clear();
    clearTimeout(this.rotateTimer);
    const last=this.L?pathSignature(this.L):'';
    this.L=LevelGenerator.create(tier,last,intro);
    this.motion=null;this.eggs.last.clear();this.eggs.peek=0;
    this.art.draw(this.L,this.sound.muted);
    this.state='play';this.syncAudio();
  }
  syncAudio(){
    $('audioIcon').innerHTML=speakerIcon(this.sound.muted);
    $('audio').setAttribute('aria-pressed',String(!this.sound.muted));
  }
  cancelHint(){
    clearTimeout(this.hintTimer);
    this.hintAnim?.cancel();
    this.hintAnim=null;vanish('hintGlow');
  }
  hint(){
    this.eggs.horn();
    this.cancelHint();this.art.clearGuide();
    const c=this.L.walk.map(k=>this.L.cells[k]).find(c=>isRoad(c)&&!c.locked&&c.mask!==c.solution);
    if(!c)return;
    const a=choices[c.type].indexOf(c.solution)*90;
    const d=c.type==='L'?bendD:straightD;
    const sign=g(rect(2.85,2,94.3,94.53,10,'#fff57c','#ffde52',4,op(.53))+
      rect(3,2.2,94,94,10,null,'#fffdb9',2.6)+
      g(p(d,null,'#ffca35',8,op(.49))+p(d,null,'#fffbd3',3.26,'stroke-dasharray="7 7" class="route"'),`rotate(${a} 50 50)`)+
      arrows(),tileAt(c),`id="hintGlow" ${filter('glow')}`);
    layer('golden-path').innerHTML=sign;
    $('hintGlow').animate([{opacity:.65},{opacity:1,offset:.12},{opacity:.83,offset:.85},{opacity:0}],{duration:1200});
    this.hintAnim=kick($('road'+c.k).parentElement, [0,-5,5,-5,4,-3,0].map(n=>`rotate(${n}deg)`),1180);
    this.hintTimer=setTimeout(()=>this.cancelHint(),1200);
  }
  rotate(c){
    if(!isRoad(c)||c.locked||this.state!=='play')return;
    const time=performance.now();
    if(time-(c.lastTurn??-500)<95)return;
    c.lastTurn=time;
    this.cancelHint();this.art.clearGuide();
    this.sound.playClick();c.mask=rotCW(c.mask);c.angleDeg+=90;
    $('road'+c.k).style.transform=`rotate(${c.angleDeg}deg)`;
    // Lock on the same input that solves the route. Start driving only once
    // the last spring settles, so taps on neighbouring tiles cannot steal a win.
    const connected=LevelGenerator.countSolutions(this.L,true)===1;
    if(connected){this.state='settle';this.stopPress()}
    clearTimeout(this.rotateTimer);
    this.rotateTimer=setTimeout(()=>{
      if(LevelGenerator.countSolutions(this.L,true)===1)this.celebrate();
      else if(this.state==='settle')this.state='play';
    },224);
  }
  async celebrate(replay=false){
    this.state='locked';this.stopPress();this.cancelHint();
    const L=this.L;
    try{
      if(replay){
        this.fx.clear();this.eggs.peek=0;
        layer('golden-path').replaceChildren();
        document.querySelector('.over-gold')?.replaceChildren();
        $('hospitalFriends').replaceChildren();show('flag',false);
        for(const c of L.cells.filter(c=>c.hasRescue)){
          move('buddy'+c.k,'');show('buddy'+c.k,true);show('speech'+c.k,true);
        }
        this.art.parkCar();show('car',true);
        await this.art.finishLayout(0);
      }
      this.motion=new RouteAnimator(this);
      await this.motion.run();
    }catch(error){
      console.error(error);this.sound.stopSiren();this.fx.clear();
      this.art.draw(L,this.sound.muted);
      await this.art.finishLayout(1);this.state='won';
    }
  }
  doAction(el){
    if(!el?.isConnected)return;
    const a=el.dataset.action,c=this.L.cells[Number(el.dataset.k)];
    if(a==='audio'){this.sound.toggle();this.syncAudio();return}
    if(this.state==='drive'&&a==='car'){this.eggs.boost();return}
    if(!this.interactive)return;
    if(a==='difficulty'){
      this.sound.chord([523,784,1047],.085,.32);
      if(window.KPBDiffPicker)KPBDiffPicker.open();
      return;
    }
    if(a==='next'){
      this.sound.chord([523,784,1047],.085,.32);
      this.level(this.L.tier);return;
    }
    if(a==='hospital'||c?.type==='goal'){this.eggs.hospital(this.state==='won');return}
    if(this.state==='won'){
      if(a==='replay')this.celebrate(true);
      if(a==='hint'){this.sound.playHorn();this.eggs.hospital(true)}
      return;
    }
    if(a==='hint'){this.hint();return}
    if(a==='car'||c?.type==='start'){this.eggs.horn();return}
    if(a==='pet'){this.eggs.pet(c);return}
    if(a==='tile'){
      if(isRoad(c))this.rotate(c);
      else if(c.type==='portal')this.eggs.gate(c);
      else if(c.type==='bridge'){wobble($('overpass'),1.5,300);this.sound.note(341,467,.28,.11)}
      else this.eggs.landscape(c);
    }
  }
  get interactive(){return this.state==='play'||this.state==='won'}
  stopPress(){
    if(!this.held)return;
    this.held.el.classList.remove('pressed');
    if(this.held.timer)clearTimeout(this.held.timer);
    this.held.ring?.cancel();
    this.held=null;
  }
  longReset(press){
    if(this.held!==press||!this.interactive)return;
    this.stopPress();this.sound.playBoost();this.level(this.L.tier);
  }
  startPress(el,id,x=0,y=0){
    if(!el||this.held)return;
    this.sound.unlock();
    const a=el.dataset.action;
    if(a==='car'&&this.state==='drive'){this.eggs.boost();return}
    if(!this.interactive&&a!=='audio')return;
    const press=this.held={el,id,x,y,begin:performance.now()};
    el.classList.add('pressed');
    if(a==='reset'){
      press.ring=$('progress').animate([{strokeDashoffset:'1'},{strokeDashoffset:'0'}],{duration:800,fill:'forwards'});
      press.timer=setTimeout(()=>this.longReset(press),800);
    }
  }
  endPress(id){
    const h=this.held;
    if(!h||h.id!==id)return;
    if(h.el.dataset.action==='reset'&&performance.now()-h.begin>=800){this.longReset(h);return}
    this.stopPress();
    if(h.el.dataset.action!=='reset')this.doAction(h.el);
  }
  input(){
    const root=$('game'),find=event=>event.target.closest('[data-action]');
    root.addEventListener('pointerdown',event=>{
      if(event.button!==0||!event.isPrimary)return;
      event.preventDefault();
      const el=find(event);if(!el)return;
      this.startPress(el,event.pointerId,event.clientX,event.clientY);
      if(root.hasPointerCapture?.(event.pointerId)===false){
        try{root.setPointerCapture(event.pointerId)}catch{}
      }
    });
    root.addEventListener('pointermove',event=>{
      const h=this.held;
      if(!h||h.id!==event.pointerId)return;
      const limit=Math.max(24,Math.min(55,innerWidth*.06));
      if(Math.hypot(event.clientX-h.x,event.clientY-h.y)>limit)this.stopPress();
    });
    root.addEventListener('pointerup',e=>this.endPress(e.pointerId));
    for(const kind of ['pointercancel','lostpointercapture'])root.addEventListener(kind,e=>{if(this.held?.id===e.pointerId)this.stopPress()});
    root.addEventListener('keydown',e=>{
      if(e.key!=='Enter'&&e.key!==' ')return;
      e.preventDefault();if(!e.repeat)this.startPress(find(e),'key');
    });
    root.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' ')this.endPress('key')});
    root.addEventListener('click',e=>{
      if(e.detail===0&&!e.pointerType&&!this.held){this.sound.unlock();this.doAction(find(e))}
    });
    window.addEventListener('blur',()=>this.stopPress());
    window.addEventListener('resize',()=>this.art.size());
    document.addEventListener('visibilitychange',()=>{
      this.stopPress();
      const ctx=this.sound.ctx;if(!ctx)return;
      if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{});
    });
    for(const type of ['contextmenu','gesturestart','gesturechange','dblclick','dragstart'])
      document.addEventListener(type,e=>e.preventDefault(),{passive:false});
  }
}
const game=new RescueGame();
