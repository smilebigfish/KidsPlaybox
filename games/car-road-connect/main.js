'use strict';
(()=>{
const $=id=>document.getElementById(id),svg=$('game'),PI=Math.PI;
const C=['#E05A4E','#5C9FD4','#F2C54E','#6BA86E','#E88CA5','#EE8E42'];
const D=['#ac3929','#356d9e','#c78a1f','#438347','#c15779','#c15e28'];
const LIGHT=['#fb8871','#89c8ed','#ffdf72','#9ccc7b','#fcb7cc','#ffb65b'];
const V=['消防車','警車','挖土機','垃圾車','小巴士','郵務車'];
const paper='#fff5df', ink='#623a23', line='#955930',edge='#f7efe4';
const url=s=>'url(#'+s+')', pos=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')';
const setPos=(id,x,y,s=1)=>$(id).setAttribute('transform',pos(x,y,s));
const rect=(x,y,w,h,r,f,s='none',sw=1,ext='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+ext+'/>';
const circle=(x,y,r,f,s='none',sw=1,ext='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+ext+'/>';
const path=(d,f,s='none',w=1,ext='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+ext+'/>';
const label=(x,y,text,size,extra='')=>'<text x="'+x+'" y="'+y+'" style="font-size:'+size+'px" '+extra+'>'+text+'</text>';
const use=(id,x=0,y=0,scale=1,extra='')=>'<use href="#'+id+'" transform="'+pos(x,y,scale)+'" '+extra+'/>';
const g=(s,attr='')=>'<g '+attr+'>'+s+'</g>';
const at=(x,y,s,t=1,a=0)=>g(s,'transform="'+pos(x,y,t)+' rotate('+a+')"');
const shadow=(s,type='shade')=>g(s,'filter="'+url(type)+'"');
const gradient=(id,colors,radial=false)=>'<'+(radial?'radialGradient id="'+id+'" cx=".38" cy=".2" r=".87"':'linearGradient id="'+id+'" x2="0" y2="1"')+'>'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</'+(radial?'radialGradient':'linearGradient')+'>';
const shade=(id,h,std,alpha)=>'<filter id="'+id+'" x="-80%" width="260%" y="-80%" height="290%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="'+h+'" stdDeviation="'+std+'" flood-color="#5c3014" flood-opacity="'+alpha+'"/></filter>';
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}

// 修改這裡的尺寸、顏色數、轉彎數即可調整各難度。尺寸為 [列, 欄, 顏色數]。
const PRESETS = [
  {name:'簡單', sizes:[[4,4,3]], bends:[2,5], minLen:3, maxLen:8},
  {name:'普通', sizes:[[4,5,4],[5,5,4]], bends:[4,9], minLen:3, maxLen:10},
  {name:'困難', sizes:[[5,6,5],[5,6,6]], bends:[6,14], minLen:3, maxLen:11}
];
const FIRST = {rows:4,cols:4,pairs:[[6,13],[0,11],[9,15]],solution:[[6,5,4,8,12,13],[0,1,2,3,7,11],[9,10,14,15]]};
const last = a=>a[a.length-1];
const pick = (a,rng=Math.random)=>a[Math.floor(rng()*a.length)];
function mix(a,rng=Math.random){
  for(let i=a.length-1;i>0;i--){
    let j=Math.floor(rng()*(i+1)); [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const dist=(a,b,c)=>Math.abs(a%c-b%c)+Math.abs(Math.floor(a/c)-Math.floor(b/c));
function adjacent(rows,cols) {
  return Array.from({length:rows*cols},(_,i)=>[i-cols,i+cols,i-1,i+1].filter(j=>j>=0&&j<rows*cols&&dist(i,j,cols)===1));
}
function valid({rows,cols,pairs,solution}){
  if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows<1||cols<1||rows*cols>30||
    !Array.isArray(pairs)||!Array.isArray(solution)||pairs.length!==solution.length||pairs.length<1||pairs.length>6)return false;
  let mask=0;
  for(let i=0;i<pairs.length;i++){
    const p=solution[i];
    if(!p||p.length<2||p[0]!==pairs[i][0]||last(p)!==pairs[i][1])return false;
    for(let t=0;t<p.length;t++){
      const x=p[t];
      if(!Number.isInteger(x)||x<0||x>=rows*cols||(mask & (1<<x))||(t&&dist(x,p[t-1],cols)!==1))return false;
      mask|=1<<x;
    }
  }
  return mask===((1<<(rows*cols))-1);
}
// 沿格子擴展路線，計算至第二組完整解為止。搜尋太久就捨棄這題。
function solutionCount({rows,cols,pairs}, limit=2,budget=20000){
  const next=adjacent(rows,cols), full=(1<<(rows*cols))-1;
  const todo=pairs.slice().sort(([a,b],[x,y])=>dist(a,b,cols)-dist(x,y,cols));
  let used=0,count=0;
  for(const [a,b] of todo)used|=1<<a|1<<b;
  function dfs(k,head,mask){
    if(count>=limit||--budget<0)return;
    const goal=todo[k][1];
    if(head===goal){
      if(k===todo.length-1){if(mask===full)count++;}
      else dfs(k+1,todo[k+1][0],mask);
      return;
    }
    for(const x of next[head])if(x===goal||!(mask & 1<<x))dfs(k,x,mask|1<<x);
  }
  dfs(0,todo[0][0],used);
  return budget<0?-1:count;
}
function keyOf(p){
  return p.rows+'x'+p.cols+'_'+p.pairs.map(([a,b])=>Math.min(a,b)+'-'+Math.max(a,b)).sort().join('.');
}
// 從蛇形的滿盤長路出發，隨機翻轉首尾區段，切成數條不重疊的道路。
function carve(cfg,[rows,cols,k],rng,avoid,attempts=200){
  const n=rows*cols,nb=adjacent(rows,cols);
  let walk=Array.from({length:n},(_,i)=>Math.floor(i/cols)%2?i+cols-1-2*(i%cols):i);
  function bend(){
    if(rng()<.5)walk.reverse();
    let j=walk.indexOf(pick(nb[walk[0]],rng));
    if(j>1)for(let a=0,b=j-1;a<b;a++,b--)[walk[a],walk[b]]=[walk[b],walk[a]];
  }
  for(let i=0;i<n*3;i++)bend();
  for(let att=0;att<attempts;att++){
    for(let i=0;i<11;i++)bend();
    let paths=[],turns=0;
    const conflicts=[];
    for(let a=0;a<n;a++){
      conflicts[a]=n;
      for(let b=a+3;b<n;b+=2)if(dist(walk[a],walk[b],cols)===1){conflicts[a]=b;break;}
    }
    function cut(start,left){
      if(!left)return start===n&&turns>=cfg.bends[0]&&turns<=cfg.bends[1];
      const min=Math.max(cfg.minLen,n-start-cfg.maxLen*(left-1)),
        max=Math.min(cfg.maxLen,n-start-cfg.minLen*(left-1));
      const ends=[];
      for(let m=min;m<=max;m++){
        let ok=true;
        for(let t=start;t<start+m-2;t++)if(conflicts[t]<start+m){ok=false;break;}
        if(!ok)break;
        ends.push(start+m);
      }
      for(const end of mix(ends,rng)){
        const p=walk.slice(start,end);
        let add=0;
        for(let j=2;j<p.length;j++)if(p[j]-p[j-1]!==p[j-1]-p[j-2])add++;
        turns+=add;paths.push(p);
        if(turns<=cfg.bends[1]&&cut(end,left-1))return true;
        paths.pop();turns-=add;
      }
      return false;
    }
    if(!cut(0,k))continue;
    mix(paths,rng).forEach(p=>{if(rng()<.5)p.reverse()});
    let candidate={rows,cols,pairs:paths.map(p=>[p[0],last(p)]),solution:paths};
    if(!avoid.has(keyOf(candidate))&&valid(candidate)&&solutionCount(candidate)===1)return candidate;
  }
  return null;
}
// 內建樣本只用於離線自檢和隨機出題備援，不限制遊玩次數。
function runSelfCheck(){
  const levels=BANK.flat(),keys=new Set(),errors=[];
  let validLevels=0;
  if(levels.length!==50)errors.push('樣本數量錯誤');
  levels.forEach((p,i)=>{
    try{
      if(!valid(p))throw Error('路線有誤');
      if(keys.has(keyOf(p)))throw Error('題目重複');
      if(solutionCount(p)!==1)throw Error('解答數量有誤');
      keys.add(keyOf(p));validLevels++;
    }catch(e){errors.push([i,e.message]);}
  });
  const report={totalLevels:levels.length,validLevels,errors};
  console.info('[SELF_CHECK]',report);
  return report;
}
function generate(i,history,rng=Math.random){
  const avoid=new Set(history),cfg=PRESETS[i];
  const fresh=carve(cfg,pick(cfg.sizes,rng),rng,avoid);
  if(fresh)return fresh;
  const pool=BANK[i].filter(p=>!avoid.has(keyOf(p))&&valid(p));
  return pick(pool.length?pool:BANK[i],rng);
}

const BANK = [[{"rows":4,"cols":4,"pairs":[[6,13],[0,11],[9,15]],"solution":[[6,5,4,8,12,13],[0,1,2,3,7,11],[9,10,14,15]]},{"rows":4,"cols":4,"pairs":[[12,5],[6,13],[15,4]],"solution":[[12,8,9,5],[6,10,14,13],[15,11,7,3,2,1,0,4]]},{"rows":4,"cols":4,"pairs":[[15,6],[3,12],[7,10]],"solution":[[15,14,13,9,5,6],[3,2,1,0,4,8,12],[7,11,10]]},{"rows":4,"cols":4,"pairs":[[6,15],[8,11],[12,5]],"solution":[[6,10,14,15],[8,4,0,1,2,3,7,11],[12,13,9,5]]},{"rows":4,"cols":4,"pairs":[[13,1],[12,6],[0,5]],"solution":[[13,14,15,11,7,3,2,1],[12,8,9,10,6],[0,4,5]]},{"rows":4,"cols":4,"pairs":[[8,10],[5,12],[3,4]],"solution":[[8,9,10],[5,6,7,11,15,14,13,12],[3,2,1,0,4]]},{"rows":4,"cols":4,"pairs":[[10,3],[4,7],[0,9]],"solution":[[10,6,2,3],[4,8,12,13,14,15,11,7],[0,1,5,9]]},{"rows":4,"cols":4,"pairs":[[3,14],[5,10],[13,6]],"solution":[[3,7,11,15,14],[5,9,10],[13,12,8,4,0,1,2,6]]},{"rows":4,"cols":4,"pairs":[[11,0],[2,10],[6,3]],"solution":[[11,15,14,13,12,8,4,0],[2,1,5,9,10],[6,7,3]]},{"rows":4,"cols":4,"pairs":[[6,3],[0,7],[15,4]],"solution":[[6,2,3],[0,1,5,9,10,11,7],[15,14,13,12,8,4]]},{"rows":4,"cols":4,"pairs":[[14,8],[0,15],[9,12]],"solution":[[14,10,6,5,4,8],[0,1,2,3,7,11,15],[9,13,12]]},{"rows":4,"cols":4,"pairs":[[12,7],[3,4],[0,5]],"solution":[[12,13,14,15,11,7],[3,2,6,10,9,8,4],[0,1,5]]},{"rows":4,"cols":4,"pairs":[[4,7],[0,10],[3,6]],"solution":[[4,8,12,13,14,15,11,7],[0,1,5,9,10],[3,2,6]]},{"rows":4,"cols":4,"pairs":[[6,3],[15,0],[7,1]],"solution":[[6,2,3],[15,14,13,12,8,4,0],[7,11,10,9,5,1]]},{"rows":4,"cols":4,"pairs":[[3,4],[10,5],[6,8]],"solution":[[3,2,1,0,4],[10,9,5],[6,7,11,15,14,13,12,8]]},{"rows":4,"cols":4,"pairs":[[6,4],[5,10],[8,3]],"solution":[[6,2,1,0,4],[5,9,10],[8,12,13,14,15,11,7,3]]},{"rows":4,"cols":4,"pairs":[[13,1],[10,12],[6,0]],"solution":[[13,14,15,11,7,3,2,1],[10,9,8,12],[6,5,4,0]]},{"rows":4,"cols":4,"pairs":[[15,10],[3,9],[14,2]],"solution":[[15,11,10],[3,7,6,5,9],[14,13,12,8,4,0,1,2]]}],[{"rows":4,"cols":5,"pairs":[[7,19],[15,6],[14,8],[9,10]],"solution":[[7,12,17,18,19],[15,16,11,6],[14,13,8],[9,4,3,2,1,0,5,10]]},{"rows":5,"cols":5,"pairs":[[12,15],[20,3],[16,6],[8,17]],"solution":[[12,7,2,1,0,5,10,15],[20,21,22,23,24,19,14,9,4,3],[16,11,6],[8,13,18,17]]},{"rows":4,"cols":5,"pairs":[[9,0],[5,18],[19,12],[8,11]],"solution":[[9,4,3,2,1,0],[5,10,15,16,17,18],[19,14,13,12],[8,7,6,11]]},{"rows":5,"cols":5,"pairs":[[4,17],[6,12],[15,18],[20,11]],"solution":[[4,9,14,19,24,23,22,17],[6,7,12],[15,10,5,0,1,2,3,8,13,18],[20,21,16,11]]},{"rows":4,"cols":5,"pairs":[[6,14],[11,7],[3,0],[13,4]],"solution":[[6,5,10,15,16,17,18,19,14],[11,12,7],[3,2,1,0],[13,8,9,4]]},{"rows":5,"cols":5,"pairs":[[6,0],[16,8],[14,15],[9,5]],"solution":[[6,1,0],[16,17,18,13,8],[14,19,24,23,22,21,20,15],[9,4,3,2,7,12,11,10,5]]},{"rows":4,"cols":5,"pairs":[[14,18],[4,13],[7,11],[3,12]],"solution":[[14,19,18],[4,9,8,13],[7,6,11],[3,2,1,0,5,10,15,16,17,12]]},{"rows":5,"cols":5,"pairs":[[8,24],[6,16],[17,9],[18,1]],"solution":[[8,13,14,19,24],[6,11,16],[17,12,7,2,3,4,9],[18,23,22,21,20,15,10,5,0,1]]},{"rows":4,"cols":5,"pairs":[[8,18],[19,2],[1,12],[11,7]],"solution":[[8,13,18],[19,14,9,4,3,2],[1,0,5,10,15,16,17,12],[11,6,7]]},{"rows":5,"cols":5,"pairs":[[23,1],[24,2],[12,8],[7,18]],"solution":[[23,22,21,20,15,10,5,0,1],[24,19,14,9,4,3,2],[12,13,8],[7,6,11,16,17,18]]},{"rows":4,"cols":5,"pairs":[[14,1],[13,15],[12,19],[0,10]],"solution":[[14,9,4,3,2,1],[13,8,7,6,11,16,15],[12,17,18,19],[0,5,10]]},{"rows":5,"cols":5,"pairs":[[16,4],[15,14],[18,9],[17,6]],"solution":[[16,11,10,5,0,1,2,3,4],[15,20,21,22,23,24,19,14],[18,13,8,9],[17,12,7,6]]},{"rows":4,"cols":5,"pairs":[[8,4],[9,19],[7,17],[6,18]],"solution":[[8,3,4],[9,14,19],[7,2,1,0,5,10,15,16,17],[6,11,12,13,18]]},{"rows":5,"cols":5,"pairs":[[3,22],[23,7],[12,4],[24,14]],"solution":[[3,2,1,0,5,10,15,20,21,22],[23,18,17,16,11,6,7],[12,13,8,9,4],[24,19,14]]},{"rows":4,"cols":5,"pairs":[[12,14],[13,4],[15,3],[1,10]],"solution":[[12,17,18,19,14],[13,8,9,4],[15,16,11,6,7,2,3],[1,0,5,10]]},{"rows":5,"cols":5,"pairs":[[1,18],[16,6],[7,24],[17,8]],"solution":[[1,0,5,10,15,20,21,22,23,18],[16,11,6],[7,2,3,4,9,14,19,24],[17,12,13,8]]}],[{"rows":5,"cols":6,"pairs":[[24,28],[0,10],[2,11],[27,25],[29,6]],"solution":[[24,18,19,20,21,22,28],[0,1,7,8,9,10],[2,3,4,5,11],[27,26,25],[29,23,17,16,15,14,13,12,6]]},{"rows":5,"cols":6,"pairs":[[28,18],[0,7],[10,15],[11,16],[29,17],[19,6]],"solution":[[28,27,26,25,24,18],[0,1,7],[10,9,15],[11,5,4,3,2,8,14,20,21,22,16],[29,23,17],[19,13,12,6]]},{"rows":5,"cols":6,"pairs":[[19,24],[22,7],[10,21],[8,18],[9,29]],"solution":[[19,25,24],[22,28,27,26,20,14,13,7],[10,16,15,21],[8,2,1,0,6,12,18],[9,3,4,5,11,17,23,29]]},{"rows":5,"cols":6,"pairs":[[22,10],[6,18],[23,20],[7,0],[19,24],[16,13]],"solution":[[22,21,15,9,10],[6,12,18],[23,29,28,27,26,20],[7,1,0],[19,25,24],[16,17,11,5,4,3,2,8,14,13]]},{"rows":5,"cols":6,"pairs":[[7,12],[29,3],[19,15],[21,18],[28,6]],"solution":[[7,13,12],[29,23,17,11,5,4,3],[19,20,14,15],[21,27,26,25,24,18],[28,22,16,10,9,8,2,1,0,6]]},{"rows":5,"cols":6,"pairs":[[10,19],[2,9],[0,14],[11,3],[22,15],[6,25]],"solution":[[10,16,17,23,29,28,27,26,20,19],[2,8,9],[0,1,7,13,14],[11,5,4,3],[22,21,15],[6,12,18,24,25]]},{"rows":5,"cols":6,"pairs":[[22,1],[11,15],[2,13],[19,14],[28,10]],"solution":[[22,21,27,26,25,24,18,12,6,0,1],[11,5,4,3,9,15],[2,8,7,13],[19,20,14],[28,29,23,17,16,10]]},{"rows":5,"cols":6,"pairs":[[2,15],[8,0],[19,24],[21,5],[25,11],[6,20]],"solution":[[2,3,9,15],[8,7,1,0],[19,18,24],[21,22,16,10,4,5],[25,26,27,28,29,23,17,11],[6,12,13,14,20]]},{"rows":5,"cols":6,"pairs":[[18,23],[12,10],[13,8],[19,15],[4,21]],"solution":[[18,24,25,26,27,28,29,23],[12,6,0,1,2,3,9,10],[13,7,8],[19,20,14,15],[4,5,11,17,16,22,21]]},{"rows":5,"cols":6,"pairs":[[4,22],[13,8],[24,10],[14,21],[25,20],[26,23]],"solution":[[4,5,11,17,16,22],[13,7,8],[24,18,12,6,0,1,2,3,9,10],[14,15,21],[25,19,20],[26,27,28,29,23]]},{"rows":5,"cols":6,"pairs":[[22,13],[1,19],[7,0],[10,5],[4,28]],"solution":[[22,21,27,26,25,24,18,12,13],[1,2,8,14,20,19],[7,6,0],[10,11,5],[4,3,9,15,16,17,23,29,28]]},{"rows":5,"cols":6,"pairs":[[7,19],[20,27],[28,2],[22,9],[15,8],[26,1]],"solution":[[7,13,19],[20,21,27],[28,29,23,17,11,5,4,3,2],[22,16,10,9],[15,14,8],[26,25,24,18,12,6,0,1]]},{"rows":5,"cols":6,"pairs":[[19,7],[1,15],[20,8],[29,9],[23,2]],"solution":[[19,13,7],[1,0,6,12,18,24,25,26,27,21,15],[20,14,8],[29,28,22,16,10,9],[23,17,11,5,4,3,2]]},{"rows":5,"cols":6,"pairs":[[25,29],[7,12],[22,15],[9,16],[6,23],[24,8]],"solution":[[25,26,27,28,29],[7,13,12],[22,21,15],[9,10,16],[6,0,1,2,3,4,5,11,17,23],[24,18,19,20,14,8]]},{"rows":5,"cols":6,"pairs":[[28,0],[27,10],[14,25],[6,15],[26,19]],"solution":[[28,29,23,17,11,5,4,3,2,1,0],[27,21,22,16,10],[14,13,12,18,24,25],[6,7,8,9,15],[26,20,19]]},{"rows":5,"cols":6,"pairs":[[22,12],[14,7],[6,1],[9,2],[15,4],[5,18]],"solution":[[22,21,20,19,13,12],[14,8,7],[6,0,1],[9,3,2],[15,16,10,4],[5,11,17,23,29,28,27,26,25,24,18]]}]];

class RoadBoard{
  constructor(p){
    if(!valid(p))throw Error('無效的題目');
    this.p=p;this.n=p.rows*p.cols;this.cols=p.cols;
    this.pins=Array(this.n).fill(-1);
    p.pairs.forEach(([a,b],i)=>{this.pins[a]=this.pins[b]=i});
    this.clear();
  }
  clear(){this.paths=this.p.pairs.map(()=>[]);this.active=-1}
  get tail(){return this.active<0?-1:last(this.paths[this.active])}
  owner(x){return this.pins[x]>=0?this.pins[x]:this.paths.findIndex(a=>a.includes(x))}
  linked(i){const a=this.paths[i];return a.length>1&&this.pins[last(a)]===i}
  get fullPairs(){return this.paths.every((_,i)=>this.linked(i))}
  get filled(){
    let n=0;for(const path of this.paths)for(const x of path)if(this.pins[x]<0)n++;
    return n+2*this.paths.length;
  }
  get solved(){return this.filled===this.n&&this.fullPairs}
  importRoads(paths){
    if(!Array.isArray(paths)||paths.length!==this.paths.length)return false;
    let visited=0;
    for(let i=0;i<paths.length;i++){
      let a=paths[i];if(!Array.isArray(a)||(a.length&&this.pins[a[0]]!==i))return false;
      for(let j=0;j<a.length;j++){
        const x=a[j];
        if(!Number.isInteger(x)||x<0||x>=this.n||(visited&1<<x)||(j>0&&dist(a[j-1],x,this.cols)!==1))return false;
        if(this.pins[x]!==-1&&(this.pins[x]!==i||(j!==0&&j!==a.length-1)))return false;
        visited|=1<<x;
      }
    }
    this.paths=paths.map(a=>a.slice());return true;
  }
  begin(x){
    const pin=this.pins[x],i=this.active;
    if(i>=0&&!this.linked(i)&&this.tail!==x&&dist(x,this.tail,this.cols)===1&&(pin<0||pin===i))return this.step(x);
    if(pin>=0){
      const old=this.paths[pin];this.active=pin;this.paths[pin]=[x];
      return old.length>1?'erase':'start';
    }
    const col=this.owner(x);
    if(col<0)return '';
    this.active=col;
    const a=this.paths[col],j=a.indexOf(x);
    if(j===a.length-1)return 'start';
    a.length=j+1;return 'erase';
  }
  can(x){
    let k=this.active;
    return k>=0&&x>=0&&x<this.n&&dist(this.tail,x,this.cols)===1&&(this.pins[x]===-1||this.pins[x]===k)&&(!this.linked(k)||this.paths[k].includes(x));
  }
  step(x){
    if(!this.can(x))return '';
    let k=this.active,a=this.paths[k],j=a.indexOf(x);
    if(j>=0){a.length=j+1;return 'erase'}
    const other=this.owner(x);
    if(other!==-1&&other!==k)this.paths[other].length=this.paths[other].indexOf(x);
    a.push(x);
    return this.linked(k)?'link':'pop';
  }
  // 依手指經過格線的順序補齊快速滑動，先測試兩個可能的正交方向。
  drag(x,onChange){
    if(this.active<0||this.tail===x||x<0||x>=this.n)return;
    const c=this.cols,tx=x%c,ty=Math.floor(x/c),from=this.tail;
    const dx=Math.abs(tx-from%c),dy=Math.abs(ty-Math.floor(from/c));
    let ix=0,iy=0;
    while(this.tail!==x&&ix+iy<dx+dy){
      let p=this.tail,ax=Math.sign(tx-p%c),ay=Math.sign(ty-Math.floor(p/c));
      const firstX=(1+2*ix)*dy<=(1+2*iy)*dx;
      const xx=p+ax,yy=p+ay*c;
      let q=firstX?xx:yy,alt=firstX?yy:xx;
      if(!this.can(q)||(this.linked(this.active)===false&&q!==x&&this.pins[q]===this.active&&this.can(alt)&&this.pins[alt]===-1))q=alt;
      const what=this.step(q);
      if(!what)break;
      if(q===xx)ix++;else iy++;
      onChange(what,q);
      if(what==='link'||this.solved)break;
    }
  }
  hint(){
    const unfinished=[],offRoute=[];
    this.p.solution.forEach((s,i)=>{
      const a=this.paths[i];
      const backwards=a[0]===last(s);
      if(a.some((x,j)=>x!==(backwards?s[s.length-1-j]:s[j])))offRoute.push(i);
      if(!this.linked(i))unfinished.push(i);
    });
    if(this.active>=0&&unfinished.includes(this.active))return this.active;
    return unfinished[0]??offRoute[0]??0;
  }
}

function wood(){
  const rng=seeded(76514);
  const tile=document.createElement('canvas');tile.width=tile.height=256;
  const paint=tile.getContext('2d'),grain=paint.createImageData(256,256);
  for(let i=0;i<grain.data.length;i+=4){
    let light=rng()>.49;
    grain.data.set(light?[255,250,215,Math.floor(rng()*18)]:[94,39,12,Math.floor(rng()*9)],i);
  }
  paint.putImageData(grain,0,0);
  let fibers='';
  for(let i=0;i<285;i++){
    const x=Math.floor(rng()*900),y=Math.floor(rng()*560),w=32+Math.floor(rng()*350),v=Math.floor(rng()*18)-9;
    const d=`M${x} ${y}q${w*.35} ${v} ${w} ${v*.52}q${-w*.61} ${-v*.03+1+rng()*2} ${ -w} ${-v*.52}`;
    const f=path(d,rng()>.49?'#fff3c6':'#9c4e24','none',0,`opacity="${(.024+rng()*.061).toFixed(3)}"`);
    fibers+=f;if(x+w>900)fibers+=at(-900,0,f);
  }
  for(let [x,y] of [[130,83],[668,251],[230,446],[749,517]]){
    let knot='';
    for(let i=0;i<5;i++){
      const w=12+11*i,h=2.8+2.5*i;
      knot+=path(`M${-w} 0Q-2 ${-h} ${w} 0Q1 ${h} ${-w} 0Z`,i?'none':'#ab6531','#955323',1.25);
    }
    fibers+=at(x,y,g(knot,'opacity=".082"'),1,2);
  }
  $('textures').innerHTML=`
  <radialGradient id="deskLight" cx=".46" cy=".37" r=".82"><stop stop-color="#f8e2c1"/><stop offset=".67" stop-color="#efd1a7"/><stop offset="1" stop-color="#d9b58d"/></radialGradient>
  <pattern id="paperTexture" width="256" height="256" patternUnits="userSpaceOnUse"><image width="256" height="256" href="${tile.toDataURL()}"/></pattern>
  <pattern id="oak" width="900" height="560" patternUnits="userSpaceOnUse">${fibers}</pattern>
  <pattern id="maple" width="450" height="280" patternUnits="userSpaceOnUse"><g transform="scale(.5)">${fibers}</g></pattern>`;
  $('desk').innerHTML=['deskLight','oak','paperTexture'].map(f=>rect(0,0,'100%','100%',0,url(f))).join('');
}
const STAR='M-3 -15Q0 -21 3 -15L7 -7L16 -5.5Q21 -4.5 17 0L11 6L12.5 15Q13 20 8 17.5L0 13L-8 17.5Q-13 20 -12.5 15L-11 6L-17 0Q-21 -4.5 -16 -5.5L-7 -7Z';
function definitions(){
  const gradients={
    cream:['#fffcf0','#fff4d9','#f7e3c5'],rim:['#fffdf3','#f9ebd1','#e3ba8e'],
    oakFace:['#f5cb90','#eab574','#e8ac69','#f0bd7e'],bevel:['#fff1cc','#ffdfae','#c48249'],
    frame:['#dfa568','#ba7940','#a36036'],well:['#9a5932','#c48650','#ffe5b2'],
    inset:['#ead2ae','#f6e6c9','#fff5de'],slot:['#f9ecd5','#fff6e4','#fff9e9'],
    gold:['#ffe889','#ffcc50','#ffb440'],twinkle:['#fff69e','#ffda53','#ffad26'],
    clay:['#bb7443','#95532a'],mint:['#b6dc8d','#88c270','#62a45a'],
    darkGreen:['#77b478','#558956'],sky:['#86c6ed','#4d98d1','#3375b1'],glass:['#ebfaff','#b9dfec','#82b9d7'],
    metal:['#fffdf0','#c7c6be','#989a96'],rubber:['#686269','#443d41'],
    fur:['#e4dfd2','#bdbab7','#a4a09e'],ear:['#ffebd6','#e5b8aa'],nose:['#72615a','#44312c','#342724'],
    hat:['#6daee1','#487dba','#235488'],brim:['#455776','#273348'],vest:['#ffbf5c','#f58639','#dc6027'],
    log:['#f1b876','#bf7a47','#915334'],lime:['#dbe77e','#89b952','#5f8c3d']
  };
  let defs=shade('shade',5,3.2,.37)+shade('tiny',2,1.4,.35)+shade('large',8,6,.32)+
    '<filter id="soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>';
  for(const [id,col] of Object.entries(gradients))defs+=gradient(id,col);
  C.forEach((hex,i)=>{
    defs+=gradient('token'+i,[LIGHT[i],hex,hex,D[i]],true)+gradient('paint'+i,[LIGHT[i],hex,D[i]]);
  });
  defs+=`
  <g id="star">
    ${path(STAR,'#db8323','#98552c',2.8)}
    <g transform="translate(0 -1.7) scale(.96)">${path(STAR,url('twinkle'),'#fff4a9',1.7)}</g>
    <path d="M-12 -2L-5 -3L-1 -11" fill="none" stroke="#fffce6" stroke-width="2.8"/>
  </g>
  <path id="spark" d="M-2 -11Q0 -17 2 -11Q3 -3 9 -2Q14 0 9 2Q3 3 2 11Q0 17 -2 11Q-3 3 -9 2Q-14 0 -9 -2Q-3 -3 -2 -11" fill="#ffce50" stroke="#fff6d7" stroke-width="2.7"/>
  <g id="sprig">
    <path d="M0 0Q10 -17 24 -20" stroke="#754326" stroke-width="4" fill="none"/>
    <path d="M9 -11Q-13 -24 5 -42Q19 -32 9 -11M14 -12Q30 -34 46 -18Q33 1 14 -12" fill="url(#lime)" stroke="#735434" stroke-width="2.3"/>
    <path d="M9 -12L5 -30M16 -12L33 -17" fill="none" stroke="#608340" stroke-width="2.3"/>
    <path d="M1 -30Q0 -33 5 -37M25 -18Q29 -21 36 -19" fill="none" stroke="#f7f9ae" stroke-width="2"/>
  </g>
  <g id="dotBase">
   <circle r="45" cy="2.4" fill="#d2a075" stroke="#a86940" stroke-width="1.6"/>
   <circle r="45" fill="url(#rim)" stroke="#d6b690" stroke-width="1"/>
   <circle r="43.4" cy="-.5" fill="#fff7e6" stroke="#fffdf7" stroke-width="1.5"/>
  </g>`;
  C.forEach((hex,i)=>{
    defs+=`<g id="dot${i}">${use('dotBase')}
      ${circle(0,0,37,D[i],D[i],1.45)}
      ${circle(0,-1.6,36.3,url('token'+i),LIGHT[i],1)}
      ${circle(0,-1.6,36.2,url('paperTexture'))}
      <path d="M-28 -15A31 31 0 0 1 -8 -31" stroke="#fffbe0" opacity=".45" stroke-width="3.6" fill="none"/>
      <path d="M-3 -32L0 -32" stroke="#fffbe0" opacity=".55" stroke-width="3.6"/>
      <path d="M-24 23Q0 43 25 21" stroke="${D[i]}" opacity=".32" stroke-width="2.3" fill="none"/>
    </g>`;
  });
  $('assets').innerHTML=defs+vehicles();
}
function frame(w,h,r=28,depth=6){
  return shadow(rect(0,depth,w,h,r,url('frame'),'#965931',2.4)+
    rect(0,0,w,h,r,url('oakFace'),'#a2663b',2.7)+
    rect(2.8,2.2,w-5.6,h-5,r-2,'none',url('bevel'),3.6)+
    rect(5,5,w-10,h-10,r-4,'none','#d49453',1.3)+
    rect(3,2,w-6,h-4,r-2,url('maple'))+
    rect(0,0,w,h,r,url('paperTexture')),h>300?'large':'shade');
}
function pill(w,h,fill='cream',outline='#a46940',base='#cc8c55',r=h/2){
  const x=-w/2,y=-h/2;
  return rect(x,y+4,w,h,r,base,outline,2.3)+rect(x,y,w,h,r,url(fill),outline,2.3,'class="face"')+
    rect(x+3,y+2.6,w-6,h-6,r-2.7,'none',fill==='cream'?'#fffdf4':'#fff2c0',2.1)+
    rect(x+2,y+2,w-4,h-4,r-2,url('paperTexture'));
}
function ribbon(){
  const tail='M-78 2L-166 11Q-175 12 -170 22L-147 44L-158 76Q-161 84 -151 82L-84 66Q-79 65 -80 58Z';
  const front='M-139 -7Q-144 -18 -133 -21Q0 -52 133 -21Q144 -18 139 -7L130 49Q129 56 120 54Q0 30 -120 54Q-129 56 -130 49Z';
  let side=path(tail,'#bd7b48',line,2.6)+path(tail,url('cream'),'#e3b47b',3.3,'transform="translate(-6 4) scale(.91 .87)"')+
    path('M-128 52L-85 64L-91 35Z','#b77742',line,2.6);
  let card=side+g(side,'transform="scale(-1 1)"')+path(front,'#c7884e',line,3.2,'transform="translate(0 5)"')+
    path(front,url('cream'),'#bb7e47',3)+path(front,'none','#fffdf4',2.6,'transform="translate(0 .5) scale(.977 .92)"')+
    path(front,url('paperTexture'))+path('M-127 -12Q0 -40 127 -12M-116 45Q0 22 116 45','none','#d0a16e',1.5,'stroke-dasharray="3.4 5"')+
    '<path id="arc" d="M-135 33Q0 3 135 33" fill="none"/><text style="font-size:34.3px;letter-spacing:1.05px"><textPath href="#arc" startOffset="50%">車車鋪路連連樂</textPath></text>';
  return shadow(at(83,-21,use('sprig'),1.23,-2)+at(-89,-27,use('sprig'),1.05,-69)+
    at(0,-61,path('M-12 24L12 24L17 42L-16 42Z','#bc7848',line,2.5))+
    at(0,-61,path(STAR,paper,ink,10)+path(STAR,paper,paper,7)+use('star'),1.16,-8)+card)+
    at(49,-56,use('spark'),.65,8)+at(-48,-57,use('spark'),.51,-6);
}
function modesArt(){
  let parts=at(-122,-122,frame(244,244,38,5)+rect(10,10,224,224,30,'#b77d4e','#93552e',2.4)+rect(10,10,224,224,30,url('maple')));
  PRESETS.forEach(({name},i)=>{
    const on=mode===i;
    const stars=Array.from({length:i+1},(_,j)=>at(-42+32*(j-i/2),0,use('star'),.768,on?[-9,7,-3][j]:0)).join('');
    let disc=pill(211,63,on?'gold':'cream',on?'#904a25':'#965e37',on?'#cd742a':'#d6a773',22);
    if(on)disc+=rect(-98,-24,196,48,16,'none','#e6912f',1.4,'stroke-dasharray="3 4"');
    let check=on?at(-111,-2,shadow(circle(0,1,20,'#508d44','#83552e',1.9)+circle(0,-1,18,url('mint'),'#fff8e6',4)+path('M-8 -1L-2 5L8 -7','none','white',5),'tiny')):'';
    parts+=g(g(disc+stars+label(49,10,name,28,'letter-spacing="2"')+check,'class="press"'),`transform="translate(0 ${(i-1)*73-2})" id="mode${i}" class="control" role="radio" tabindex="0" aria-label="${name}" aria-checked="${on}"`);
  });return parts;
}
function buttons(){
  const round=(r,inner)=>shadow(g(circle(0,4,r,'#bb7c48','#935630',2.4)+circle(0,0,r,url('oakFace'),'#985c31',2.4,'class="face"')+
    circle(0,-1,r-3,'none','#ffe3ad',2)+circle(0,0,r-8,url('clay'),'#a06233',1)+
    circle(0,-1,r-12,url('cream'),'#92522e',1.5)+circle(0,-2,r-15,'none','#fffdf1',2)+circle(0,0,r,url('paperTexture'))+inner,'class="press"'));
  $('help').innerHTML=round(45,`<path d="M-13 -11C-11 -30 17 -26 13 -9C11 -1 0 -2 0 9" fill="none" stroke="#704021" stroke-width="9"/><circle cy="21" r="5" fill="#704021"/>`);
  $('reset').innerHTML=round(48,label(0,7,'重置',24)+
    circle(0,0,39,'none','#ffce49',5.4,'id="ring" transform="rotate(-90)" stroke-dasharray="0 246" opacity="0"'))+label(0,76,'按住 0.8 秒',18,'stroke-width=".6"');
  $('sound').innerHTML=round(38,path('M-17 -5L-11 -5L-3 -13Q0 -15 0 -12V12Q0 15 -3 13L-11 5H-17Z',ink,ink,2)+
    path('M6 -6Q11 0 6 6M12 -12Q22 0 12 12','none',ink,3.8,'id="loud"')+path('M6 -5L16 5M6 5L16 -5','none',ink,3.8,'id="quiet"'));
  let die=at(-62,0,rect(-21,-18,42,42,10,'#e8c08a',ink,2.5)+rect(-21,-22,42,42,10,'#fffae7',ink,2.5)+
    [[-10,-11],[10,9],[-10,9],[10,-11],[0,-1]].map(([x,y])=>circle(x,y,3.65,x?'#785239':'#df6547')).join(''),1,-14);
  $('swap').innerHTML=shadow(g(pill(212,72,'mint','#80522d','#54824a',32)+die+label(27,10,'換一題',28,'letter-spacing="1.7"'),'class="press"'));
  $('again').innerHTML=shadow(g(pill(69,65)+path('M13 -4A14 14 0 1 1 -9 -11L-5 -14M-16 -14L-5 -14L-6 -3','none',ink,5),'class="press"'));
  $('next').innerHTML=shadow(g(pill(224,69,'gold')+at(-68,-1,use('star'),.93,-10)+label(18,11,'下一題',32,'letter-spacing="2"'),'class="press"'));
}
function speech(win=false){
  let d='M-102 -53H102Q126 -53 126 -30V28Q126 52 102 52H-54Q-59 63 -48 79Q-73 75 -83 52H-102Q-126 52 -126 28V-30Q-126 -53 -102 -53Z';
  return shadow(path(d,'#bd7a43',line,16,'transform="translate(0 4)"')+path(d,'#e9b979','#a5673c',15)+path(d,'#eeb978','#f6cd95',10)+
    path(d,url('cream'),'#9f633a',2)+path(d,'none','#fffdf1',2.8,'transform="scale(.977 .94)"')+path(d,url('paperTexture'))+
    (win?label(3,12,'全部完成！',32,'letter-spacing="2"')+at(-94,-3,use('spark'))+at(97,10,use('spark'),.72):
    label(7,-7,'連滿全部格子，',27,'letter-spacing="1"')+label(3,29,'車車出發！',29,'letter-spacing="2"')));
}
function progressArt(){
  let flag=path('M-5 13V-16','none',ink,3.2)+path('M-5 -15H12L8 -8L12 -1H-5Z','#ee7355',ink,2.3);
  return shadow(pill(243,40,'oakFace','#9d6336','#c7884c',19)+
    rect(-114,-13,228,26,13,url('clay'),'#935637',1.5)+
    '<clipPath id="meterWindow">'+rect(-112,-11,224,22,11,'white')+'</clipPath>'+
    g(rect(-112,-11,0,22,9,url('gold'),'#fca52b',1,'id="meter"')+path('M-104 -6H104','none','#fff3ae',2.2),'clip-path="url(#meterWindow)"')+
    at(0,33,pill(122,36,'cream','#a4643b','#c78443',13)+label(0,7,'',22,'id="total"'))+
    at(114,0,circle(0,1,21,'#d3a16d','#915832',2)+circle(0,-1,20,url('cream'),line,1.4)+at(-2,0,flag,.92)),'tiny');
}


function mascot(){
return `
<defs>
  <path id="stump" d="M-66 79C-73 82 -66 103 -80 117Q-89 126 -75 126L-55 125Q-60 139 -45 135Q-16 127 -1 129Q35 139 46 135Q53 135 51 126Q89 134 77 117Q67 105 67 82Q66 64 0 65Q-54 65 -66 79Z"/>
  <path id="earBack" d="M-39 -95C-51 -137 -95 -130 -104 -99Q-110 -84 -104 -74Q-106 -64 -96 -53Q-80 -37 -59 -48L-47 -60Z"/>
  <path id="cheek" d="M-65 -64C-63 -95 -46 -113 -3 -112Q58 -117 65 -65C76 -21 36 -13 -1 -13C-37 -11 -74 -24 -65 -64Z"/>
  <path id="cap" d="M-47 -116C-56 -130 -44 -137 -23 -148Q-4 -160 9 -155C39 -146 63 -135 51 -119L40 -108Q-7 -104 -40 -104Z"/>
  <path id="visor" d="M-43 -108Q-2 -118 42 -106Q33 -93 12 -94Q-25 -94 -43 -105Z"/>
  <path id="hand" d="M-45 2C-64 1 -83 -12 -89 -26Q-93 -37 -84 -37Q-82 -46 -74 -39Q-67 -42 -64 -31L-60 -29Q-55 -39 -50 -33Q-46 -22 -36 -18Z"/>
  <path id="coat" d="M-34 -14Q0 -28 34 -14L44 38Q15 50 0 43Q-12 50 -45 39Z"/>
  <g id="koEar">
    <use href="#earBack" fill="url(#fur)"/>
    <path d="M-65 -59Q-82 -44 -91 -65Q-98 -81 -88 -94Q-79 -104 -65 -96Q-58 -90 -55 -80" fill="url(#ear)" stroke="#936f5c" stroke-width="2.1"/>
    <path d="M-101 -83Q-101 -100 -89 -105L-96 -104Q-86 -120 -71 -116" stroke="#f4ede2" stroke-width="4.5" fill="none"/>
    <path d="M-88 -87Q-79 -99 -68 -88L-76 -87Q-66 -86 -63 -79M-94 -65L-90 -61" stroke="#c0947b" stroke-width="2.3" fill="none"/>
  </g>
  <g id="boot">
    <path d="M-36 36L-34 66Q-44 76 -33 79Q-26 81 -14 78L-9 43Z" fill="url(#fur)"/>
    <path d="M-37 76Q-36 71 -33 71M-32 77Q-31 73 -29 73" fill="none" stroke="#826657" stroke-width="1.8"/>
  </g>
  <g id="eye">
    <ellipse cx="-31" cy="-66" rx="7.6" ry="10" fill="#43291c" stroke="#43291c" stroke-width="1.8"/>
    <ellipse cx="-32" cy="-62" rx="4.7" ry="3.3" fill="#865438" stroke="none"/>
    <circle cx="-33" cy="-70" r="3.2" fill="white" stroke="none"/>
    <circle cx="-28.5" cy="-65" r="1.4" fill="white" stroke="none"/>
  </g>
  <g id="badge">
    <path d="M-11 -6Q-3 -6 0 -11Q4 -6 11 -6Q13 9 0 13Q-12 9 -11 -6Z" fill="url(#gold)" stroke="#6b442e" stroke-width="2.3"/>
    <path d="M-7 -3L0 -6L6 -3M-7 0Q-7 4 -3 6" stroke="#fff3ad" fill="none" stroke-width="2.2"/>
    ${use('star',0,1,.29)}
  </g>
</defs>
<g stroke="#624435" stroke-width="2.9" fill="none">
 <g filter="url(#shade)">
  <g stroke="#fff6df" stroke-width="16">
   <use href="#stump" fill="#fff6df"/><path d="M64 108L91 86L101 93L86 103L68 109M80 89L91 70L96 74L85 99"/>
  </g>
  <g transform="translate(68 109) scale(.75) rotate(11)"><use href="#sprig"/></g>
  <use href="#stump" fill="url(#log)"/>
  <path d="M-65 92Q-65 115 -78 121L-55 119L-49 105L-52 129L-35 127L-28 99M-22 126L-17 112M-3 105L-6 123Q19 122 44 131L39 102M47 104L51 121L71 124Q60 117 59 96" stroke="none" fill="#a45831" opacity=".54"/>
  <path d="M-55 98L-60 110M-43 96Q-48 117 -50 121M-21 107L-25 119M24 103L27 119M30 113L32 124M53 96L55 111M4 104L6 114" stroke="#82462b" stroke-width="1.7"/>
  <path d="M-59 92L-59 98M-36 100L-39 118M17 103L18 112M49 103L51 117" stroke="#ffcb8c" stroke-width="2.5"/>
  <ellipse cy="82" rx="66.5" ry="15.5" fill="#fdcd88"/>
  <ellipse cy="82" rx="56.5" ry="11" fill="none" stroke="#bc7642" stroke-width="1.7"/>
  <ellipse cy="82" rx="41" ry="7.5" fill="#e9a364" stroke="#bf8046" stroke-width="1.6"/>
  <path d="M-43 94L-39 89M27 96L24 90M48 92L45 87" stroke-width="2" stroke="#ad6337"/>
 </g>
 <g id="friend">
  <g fill="#fff6df" stroke="#fff6df" stroke-width="16">
    <use href="#coat"/><use href="#boot"/><use href="#boot" transform="scale(-1 1)"/>
    <path d="M28 -13Q58 -9 67 24Q69 34 57 35L37 22Z"/>
    <use href="#cheek"/><use href="#cap"/><use href="#earBack"/><use href="#earBack" transform="scale(-1 1)"/>
  </g>
  <use href="#boot"/><use href="#boot" transform="scale(-1 1)"/>
  <path d="M-27 36Q-26 60 0 63Q23 60 27 36Z" fill="#b6ada4"/>
  <path d="M-32 26V50Q1 56 35 50L34 23" fill="#456994"/>
  <path d="M48 0Q69 13 68 30Q66 38 62 34Q56 42 51 34Q46 36 44 31L36 12" fill="url(#fur)"/>
  <path d="M57 36L55 29M63 33L61 27" stroke-width="1.8"/>
  <path d="M30 -16Q43 -16 58 3L43 19L30 9" fill="url(#sky)"/>
  <path d="M50 -1L39 12" stroke="#c0e2ee" stroke-width="3"/>
  <g id="arm">
   <use href="#hand" stroke="#fff6df" stroke-width="15" fill="#fff6df"/>
   <use href="#hand" fill="url(#fur)"/>
   <path d="M-84 -36L-79 -30M-74 -38L-71 -32M-62 -28Q-69 -25 -70 -21" stroke-width="2"/>
   <path d="M-33 -17Q-43 -14 -53 -24L-63 -3Q-45 12 -26 9" fill="url(#sky)"/>
   <path d="M-50 -17L-58 -2" stroke="#b4e0f1" stroke-width="2.7"/>
  </g>
  <use href="#coat" fill="url(#vest)"/>
  <path d="M-19 -15L0 11L19 -15" fill="url(#sky)"/>
  <path d="M-14 -5L0 -11L12 -6M0 11V42" stroke-width="2.1"/>
  <path d="M-24 -11L-31 23M25 -13L31 22M-40 22Q2 33 40 22" stroke="#b7a645" stroke-width="12"/>
  <path d="M-24 -11L-31 23M25 -13L31 22M-40 22Q2 33 40 22" stroke="#fff6a0" stroke-width="8"/>
  <path d="M-41 36Q-20 43 -5 40M7 40Q25 42 40 36" stroke-width="2" stroke="#ffcc71"/>
  <g id="face">
   <use href="#koEar"/><use href="#koEar" transform="scale(-1 1)"/>
   <use href="#cheek" fill="url(#fur)"/>
   <path d="M-59 -69Q-54 -88 -41 -95M-58 -60L-59 -56M57 -68Q53 -83 45 -88" stroke="#efe8dc" stroke-width="4"/>
   <path d="M-59 -41Q-49 -22 -21 -21M56 -39Q46 -24 31 -23" stroke="#928982" stroke-width="3"/>
   <ellipse cy="-41" rx="29" ry="21.5" fill="#f1e5d2" stroke="none"/>
   <g fill="#f29b80" opacity=".72" stroke="none"><ellipse cx="-44" cy="-51" rx="11" ry="6.5"/><ellipse cx="44" cy="-51" rx="11" ry="6.5"/></g>
   <path d="M-49 -50L-47 -53M-43 -50L-41 -53M40 -50L42 -53M46 -50L48 -53" stroke="#ffceac" stroke-width="2"/>
   <path d="M-36 -84Q-32 -89 -26 -86M27 -86Q32 -88 36 -84"/>
   <g id="eyes"><use href="#eye"/><use href="#eye" transform="scale(-1 1)"/></g>
   <path d="M-15 -42Q-1 -36 15 -42Q11 -25 0 -25Q-10 -25 -15 -42Z" fill="#592c26" stroke-width="2.3"/>
   <path d="M-8 -31Q0 -38 9 -31Q1 -21 -8 -31" stroke="none" fill="#f28373"/>
   <path d="M-17 -46Q-7 -40 0 -47Q11 -40 17 -46" stroke-width="2.2"/>
   <path d="M-13 -58C-12 -83 12 -81 13 -58Q14 -46 0 -47Q-14 -46 -13 -58Z" fill="url(#nose)" stroke="#432d24" stroke-width="2.5"/>
   <ellipse cx="-5" cy="-65" rx="3.6" ry="6.3" transform="rotate(28 -5 -65)" fill="#cdbdb0" stroke="none"/>
   <g transform="rotate(5 0 -116)">
    <use href="#cap" fill="url(#hat)"/>
    <path d="M-43 -127Q-28 -142 0 -150Q19 -148 40 -135" stroke="#92c8f1" stroke-width="3.5"/>
    <path d="M-42 -117Q0 -129 44 -117L42 -106Q0 -116 -42 -107Z" fill="url(#brim)" stroke-width="2"/>
    <path d="M-41 -111Q1 -123 43 -111" stroke="#ffcf58" stroke-width="3.7"/>
    <use href="#visor" fill="url(#brim)"/>
    <path d="M-27 -102L-20 -108M-17 -101L-10 -108" stroke="#748399" stroke-width="3"/>
    <use href="#badge" transform="translate(0 -133) scale(1.06)"/>
   </g>
  </g>
 </g>
</g>`;
}

function vehicles(){
 const trim='#593c2b',a=(d,f='none',w=2.5)=>path(d,f,trim,w),
  r=(x,y,w,h,c,b=4)=>rect(x,y,w,h,b,c,trim,2.3),
  tire=x=>at(x,20,circle(0,0,11.5,url('rubber'),trim,2.7)+circle(0,0,6.2,url('metal'),trim,1.7)+circle(0,0,2.1,trim)),
  glint=(x,y)=>at(x,y,path('M-5 4L1 -4M2 4L6 -1','none','white',2.5)),
  beacon=(x,y)=>at(x,y,r(-7,-10,14,12,'#e85340',5)+path('M-3 -5L-2 -7','none','#ffdeb4',2.6)+r(-9,-2,18,4,'#eee4c8',2)),
  wheelBase=(l=-31,z=32)=>r(-52,13,106,9,'#e2d9cb')+r(46,4,7,8,'#ffdc60',2)+r(-53,5,6,8,'#ed6047',2)+tire(l)+tire(z),
  cab=i=>a('M16 17V-22Q16 -26 21 -26H36Q40 -26 42 -21L52 -2V15Q52 18 48 18Z',url('paint'+i))+
   a('M22 -19H36L44 -3H22Z',url('glass'),2)+glint(31,-11)+path('M22 3H28','none',trim,2.5);
 let out='';
 function car(i,shape,body){
   let edgeLine=path(shape,'#fff5df','#fff7e5',9.3);
   out+=`<g id="vehicle${i}">${edgeLine}${body}</g>`;
 }
 const truck='M-51 20V-13H-44V-27H10V-17H18V-31H35L39 -24L51 -2L53 19H43Q33 40 21 20H-20Q-31 41 -42 20Z';
 car(0,truck,r(-51,-16,68,33,url('paint0'))+cab(0)+beacon(28,-26)+
   r(-44,-10,21,25,'#dfdcd1',2)+path('M-40 -5H-27M-40 1H-27M-40 7H-27','none',trim,1.8)+
   circle(-4,0,11,'#ffeecc',trim,2)+circle(-4,0,6,'#d49d58',trim,2)+path('M-4 0H7V9','none',trim,1.9)+
   at(-17,-22,r(-34,-6,68,11,'#feeed8',2)+Array.from({length:7},(_,j)=>path('M'+(-27+9*j)+' -4v7','none',trim,1.9)).join(''),1,-8)+wheelBase());
 car(1,'M-51 19V-3L-34 -9L-22 -24H-10V-33H6V-24H17L34 -8L50 -1L53 20H42Q31 40 20 20H-20Q-30 41 -42 20Z',
   a('M-51 13V-1Q-51 -6 -43 -7L-35 -8L-24 -22Q-21 -26 -15 -26H13Q20 -26 24 -20L35 -7L46 -4Q52 -3 52 6V17H-51Z','#fffdf0')+
   a('M-28 -7L-18 -20H-5V-7ZM1 -20H14L26 -7H1Z',url('glass'),2)+glint(-15,-14)+glint(12,-14)+
   a('M-50 0H-21L-17 14H-50ZM21 -1H49L52 15H17Z',url('sky'),1.8)+
   beacon(-2,-26)+use('badge',0,5,.66)+path('M-28 -2H-23','none',trim,2.2)+wheelBase(-31,32));
 car(2,'M-54 -12L-51 -25L-36 -19L-24 -34L7 -15L11 -23H31L38 4L51 9L51 19L43 26H-15L-23 20L-17 7L-10 0L-24 -19L-35 4L-46 6L-55 -2Z',
   a('M-4 2L-27 -27L-41 -6L-48 -11L-34 -35Q-31 -39 -26 -36L14 -11Z',url('gold'))+
   a('M-26 -27L-7 -10M-44 -14L-36 -28','none',2.4)+
   a('M-53 -15L-37 -9L-35 1L-24 5Q-55 13 -53 -15Z',url('metal'))+
   circle(-29,-30,3.5,paper,trim,1.8)+circle(-44,-10,3,paper,trim,1.9)+
   r(-11,-7,61,21,url('gold'))+a('M-7 2L1 -25Q2 -28 6 -28H25Q29 -28 29 -24V2Z',url('gold'))+
   a('M0 -5L6 -22H21V-5Z',url('glass'),2)+glint(12,-14)+path('M35 0H44M35 5H44','none',trim,2)+
   r(-22,10,72,19,url('rubber'),10)+r(-16,14,60,11,url('metal'),6)+[-9,3,15,27,40].map(x=>circle(x,19.5,3.3,'#826d55',trim,1.5)).join(''));
 car(3,truck,a('M-51 8L-53 -8L-39 -29H11Q15 -29 15 -24V15H-44Z',url('paint3'))+
   a('M-52 -6L-36 -16L-41 13L-54 8Z','#61904d')+
   [-27,-16,-5,6].map(x=>path('M'+x+' -23v31','none','#397446',3)+path('M'+(x+2)+' -23v30','none','#b5d88c',1.7)).join('')+
   cab(3)+r(23,-31,11,5,'#ffbf37',2)+wheelBase());
 const van='M-52 19V-21L-46 -27H30L42 -18L52 0V19H42Q31 41 21 20H-20Q-30 41 -42 19Z';
 car(4,van,r(-52,-28,99,45,url('paint4'),9)+a('M25 -26H38L51 -4V17H22Z',C[4])+
   [-45,-23,-1].map(x=>r(x,-22,18,17,url('glass'),3)+glint(x+9,-14)).join('')+
   a('M24 -22H35L44 -5H24Z',url('glass'),2)+glint(31,-14)+path('M-45 5H46','none','#fff3de',4)+at(0,5,use('star'),.54)+wheelBase());
 car(5,van,r(-52,-29,68,44,url('paint5'))+cab(5)+r(-38,-20,40,26,paper,3)+a('M-36 -18L-18 -5L0 -18M-35 4L-23 -8M-1 4L-13 -8','none',2)+
   path('M-48 -10H-43M-48 -4H-43M7 -10H11M7 -4H11','none','#ffe6b5',2.3)+wheelBase());
 return out;
}
function legendArt(n){
  let out=frame(620,79,24,4)+rect(9,8.5,602,62,16,url('cream'),'#ab7043',1.9)+rect(10,9,600,60,16,url('paperTexture'));
  const w=592/n,s=Math.min(1.03,(w-6)/166);
  for(let i=0;i<n;i++){
    const x=14+w*(i+.5);
    if(i)out+=path(`M${x-w/2} 23v34`,'none','#dab487',1.7,'stroke-dasharray="3 5"');
    out+=at(x,40,shadow(use('dot'+i,-60,0,.47)+path('M-30 0H-10M-17 -7L-10 0L-17 7','none','#965f38',3.7)+use('vehicle'+i,39,0,.723),'tiny'),s);
  }
  return out;
}

const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let mode=0,board,dx,dy,unit,phase='play',history=[],gesture=null,resetHold=null,muted=false;
let demo=false,tipTimeout=0,driveId=0,kbdCell=-1,kbdInk=false,koalaTimer;
function layout(){
  const ratio=svg.clientWidth/Math.max(1,svg.clientHeight),tall=ratio<1.18;
  const place=(list)=>list.forEach(([id,x,y,s])=>setPos(id,x,y,s));
  let decor='';
  if(!tall){
    const w=Math.min(1510,Math.max(1280,720*ratio,1280+(1280/ratio-720)*.41));
    const height=Math.min(1120,Math.max(720,w/ratio));
    const extra=(height-720)*.5,off=(w-1280)*(ratio<1.78?.49:.33);
    svg.setAttribute('viewBox',`${(1280-w)/2} ${-extra} ${w} ${height}`);
    const bc=1+Math.min(.19,Math.max(0,Math.min((w-1280)/682,extra/930))),left=165-off,right=1116+off;
    place([['board',640-310*bc,312-280*bc,bc],['legend',640-310*bc,612+(bc-1)*270,bc],
      ['title',left,112-extra*.45,.84],['modes',left,350,1+Math.min(.057,extra/1700)],['swap',left,575+extra*.35,1.05],
      ['help',right-8,74-extra*.44],['sound',right-103,74-extra*.44],['reset',right+97,74-extra*.44],
      ['speech',right,233-extra*.23,.96],['koala',right,463,.94+extra/1680],['koalaHit',right,463,.94+extra/1680],
      ['progress',right-3,631+extra*.54],['reward',640,654+(bc-1)*285,bc]]);
    decor=at(left-101,190-extra*.19,use('spark'),.75,-8)+at(left+96,508+extra*.15,use('spark'),.78,11)+
      at(left+114,491+extra*.12,use('spark'),.4,12)+at(right-125,450,use('spark'),.61,-11)+
      at(right+119,386,use('spark'),.7,7)+at(right+102,363,use('spark'),.38,15)+
      at(left-101,622+extra*.35,use('sprig'),.88,-82)+at(left-99,639+extra*.39,use('spark'),.51)+
      at(left+104,197-extra*.24,acorn(),.79,24);
    $('modes').innerHTML=modesArt();
  }else{
    // 直向模式將操作區改成橫排，方形螢幕讓無尾熊站在兩顆按鈕之間。
    const compact=ratio>.81;
    const H=compact?1012:1188;
    svg.setAttribute('viewBox','0 0 668 '+H);
    const by=234;
    place([['board',24,by],['legend',24,by+582],['title',162,73,.744],
      ['modes',334,178,.9],['sound',359,57,.94],['help',454,57,.93],['reset',570,57,.92],
      ['speech',450,985,.88],['koala',compact?329:154,compact?959:1014,compact?.325:.6],
      ['koalaHit',compact?329:154,compact?959:1014,compact?.325:.6],
      ['progress',compact?520:467,compact?945:1107,.91],['swap',compact?144:153,compact?956:1128,.93],
      ['reward',334,by+621,1]]);
    $('modes').innerHTML=modesArt();
    const rows=[...$('modes').querySelectorAll('[role=radio]')];
    $('modes').replaceChildren(...rows);
    rows.forEach((row,i)=>row.setAttribute('transform',pos((i-1)*232,0,.98)));
  }
  $('speech').style.visibility=tall&&ratio>.81?'hidden':'visible';
  $('art').innerHTML=decor;
  setPos('next',48,-1);setPos('again',-122,-1);
}
function acorn(){
  return shadow(path('M-14 2C-16 19 2 26 4 24Q19 15 14 -1Z',url('log'),ink,2)+
    path('M0 -7Q-4 -17 2 -21','none','#73421f',5)+path('M-18 1Q-18 -12 0 -12Q17 -12 18 1Q17 7 0 7Q-16 7 -18 1Z','#93552d',ink,2.2)+
    path('M-7 12L-4 16M-10 -4L-7 -1M-1 -6L2 -3M7 -3L10 0','none','#edbd75',2.5),'tiny');
}
function center(x){return [18+(x%board.cols+.5)*dx,18+(Math.floor(x/board.cols)+.5)*dy]}
function cellAt(e){
  const matrix=svg.getScreenCTM();if(!matrix)return -1;
  let v=svg.createSVGPoint();v.x=e.clientX;v.y=e.clientY;
  let {x,y}=v.matrixTransform(matrix.inverse()).matrixTransform($('board').transform.baseVal.consolidate().matrix.inverse());
  if(x<4||y<4||x>616||y>556)return -1;
  let col=Math.max(0,Math.min(board.cols-1,Math.floor((x-18)/dx)));
  let row=Math.max(0,Math.min(board.p.rows-1,Math.floor((y-18)/dy)));
  return row*board.cols+col;
}
function slots(){
  dx=584/board.cols;dy=524/board.p.rows;unit=Math.min(dx,dy);
  let body=frame(620,560,31,7);
  const w=dx-10,h=dy-10,r=unit*.117;
  for(let x=0;x<board.n;x++){
    let [cx,cy]=center(x);
    body+=at(cx-w/2,cy-h/2,rect(-2,0,w+4,h+3,r+2,'#ffe3af')+
      rect(-1.8,-1.5,w+3.6,h+3,r+2,url('well'),'#b77a44',1.2)+
      rect(1,2.7,w-2,h-2.8,r-.4,url('inset'))+
      rect(2.4,5,w-4.8,h-5.6,r-1.5,url('slot'))+
      rect(1,2,w-2,h-3,r-1,url('paperTexture')));
  }
  for(let [x,y] of [[16,16],[604,16],[16,544],[604,544]]){
    body+=at(x,y,circle(0,1,5.1,'#ffda99')+circle(0,0,4.7,'#b87942','#ad6c37',1)+circle(-1,-1,2.9,'#dba064'));
  }
  $('slots').innerHTML=body;
  $('legend').innerHTML=legendArt(board.paths.length);
  $('dots').innerHTML=board.p.pairs.map((pair,i)=>pair.map(x=>{
    let [a,b]=center(x);return at(a,b,shadow(use('dot'+i,0,0,1,`id="pin${x}"`),'shade'),unit*.00726);
  }).join('')).join('');
  $('progress').innerHTML=progressArt();
}
function roadD(cells){
  const p=cells.map(center),bend=unit*.299;
  let d='M'+p[0].join(' ');
  for(let j=1;j<p.length-1;j++){
    let [x,y]=p[j],a=p[j-1],b=p[j+1];
    if(a[0]===b[0]||a[1]===b[1])continue;
    const toward=q=>(x+Math.sign(q[0]-x)*bend)+' '+(y+Math.sign(q[1]-y)*bend);
    d+='L'+toward(a)+'Q'+x+' '+y+' '+toward(b);
  }
  return d+'L'+last(p).join(' ');
}
function roadArt(a,i){
  if(a.length<2)return '';
  const d=roadD(a),p=(color,w,ext='')=>path(d,'none',color,unit*w,ext);
  return p('#a67147',.492,'transform="translate(0 3)" opacity=".8"')+
    p('#d8b38b',.487)+p(edge,.466)+p('#fff9e9',.428)+
    p(D[i],.355)+p(C[i],.34,'transform="translate(0 -.65)"')+p(url('paperTexture'),.34)+
    p('#fff9e8',.037,`id="track${i}" stroke-dasharray="${unit*.122} ${unit*.125}"`);
}
function paintBoard(){
  $('roads').innerHTML=board.paths.map(roadArt).join('');
  const f=board.filled,n=board.n;
  $('meter').setAttribute('width',224*f/n);$('total').textContent=f+' / '+n;
  $('progress').setAttribute('aria-valuenow',f);$('progress').setAttribute('aria-valuemax',n);
  let extra='';
  if(phase==='play'){
    if(board.active>=0&&!board.linked(board.active)){
      const k=board.active,[x,y]=center(board.tail),start=board.pins[board.tail]>=0;
      extra+=circle(x,y,unit*(start?.39:.235),'none',D[k],3,'class="pulse"');
      if(!start)extra+=circle(x,y,unit*.1,LIGHT[k],paper,3);
    }
    if(board.fullPairs&&f<n)for(let x=0;x<n;x++)if(board.owner(x)<0){
      let [a,b]=center(x);
      extra+=rect(a-dx/2+10,b-dy/2+10,dx-20,dy-20,14,'#ffe088','#e7ac4e',2.7,'class="empty" stroke-dasharray="7 7"');
    }
    if(kbdCell>=0){
      let [a,b]=center(kbdCell);
      extra+=rect(a-dx/2+9,b-dy/2+9,dx-18,dy-18,12,'none',kbdInk?'#6e4731':'#317b94',4,'stroke-dasharray="8 6"');
    }
  }
  $('extras').innerHTML=extra;
}
function hand(){
  return `<g transform="rotate(-27)" stroke="#a76343" stroke-width="2.6">
   <path d="M-9 45L-9 2C-9 -12 9 -12 9 2V26Q17 16 25 27Q35 22 41 33Q55 30 55 48V63Q55 76 44 87V96H-4V86Q-20 73 -28 51Q-31 39 -22 38Q-16 37 -9 48Z" fill="#ffceaa" stroke="#fff5dc" stroke-width="9"/>
   <path d="M-9 45L-9 2C-9 -12 9 -12 9 2V26Q17 16 25 27Q35 22 41 33Q55 30 55 48V63Q55 76 44 87V96H-4V86Q-20 73 -28 51Q-31 39 -22 38Q-16 37 -9 48Z" fill="#ffccaa"/>
   <path d="M9 26V38M25 27V38M41 33V42M-10 45L-7 54" fill="none"/>
   <rect x="-5.5" y="-4" width="11" height="13" rx="5" fill="#ffe0c5" stroke="#dc9971" stroke-width="1.6"/>
   <rect x="-10" y="84" rx="5" width="59" height="17" fill="url(#sky)" stroke="#fff5df" stroke-width="4"/>
  </g>`;
}
let tutorialId=0;
function stopHint(){
  clearTimeout(tipTimeout);cancelAnimationFrame(tutorialId);
  $('guides').innerHTML='';$('extras').querySelector('#pointerDemo')?.remove();demo=false;
}
function showHint(intro=false){
  if(phase!=='play')return;
  stopHint();
  demo=intro;
  const k=intro?0:board.hint(),a=board.p.solution[k].slice(),col=C[k];
  if(board.paths[k][0]===last(a))a.reverse();
  const d=roadD(a);
  $('guides').innerHTML=g(
    path(d,'none','#ffe885',unit*.47,'opacity=".8" filter="url(#soft)"')+
    path(d,'none',paper,unit*.39)+path(d,'none',col,unit*.32,`opacity="${intro?.32:.87}"`)+
    (intro?path(d,'none',col,unit*.32,'id="handTrace" stroke-dasharray="0 999"'):'')+
    path(d,'none','#fffcf0',unit*.042,'id="hintLine" stroke-dasharray="14 12" class="ghost"'),intro?'':'class="pulse"')+
    a.filter((_,j)=>j===0||j===a.length-1).map(x=>{let [b,c]=center(x);return circle(b,c,.36*unit,'none','#ffd35a',6,'class="pulse"')}).join('');
  if(!intro){tipTimeout=setTimeout(stopHint,2000);return}
  if(reduce.matches){tipTimeout=setTimeout(stopHint,4100);return}
  const guide=$('hintLine'),len=guide.getTotalLength(),t0=performance.now();
  $('extras').innerHTML='<g id="pointerDemo">'+shadow(circle(0,0,18,'#ffeb7b','#fffee2',3,'class="pulse"')+hand(),'tiny')+'</g>';
  function teach(now){
    if(!demo||!$('pointerDemo'))return;
    const t=((now-t0)%5400),v=Math.min(1,Math.max(0,(t-580)/3500)),p=guide.getPointAtLength(v*len);
    $('guides').firstElementChild.setAttribute('opacity',String(.55+.45*Math.min(1,Math.max(0,(4870-t)/530),t/550)));
    $('handTrace').setAttribute('stroke-dasharray',(v*len)+' '+(len+1));
    setPos('pointerDemo',p.x,p.y,unit/132);
    $('pointerDemo').setAttribute('opacity',Math.min(1,t/220,Math.max(0,(4840-t)/450)));
    tutorialId=requestAnimationFrame(teach);
  }
  tutorialId=requestAnimationFrame(teach);
}

let ctx,bus,prevPop=-1;
function unlock(){
  if(muted)return;
  try{
    if(!ctx){
      const Player=window.AudioContext||window.webkitAudioContext;if(!Player)return;
      ctx=new Player();bus=ctx.createGain();bus.gain.value=.42;bus.connect(ctx.destination);
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch(e){}
}
function tone(freq,len,level,after=0,end=freq,kind='sine'){
  if(muted||!ctx||!bus)return;
  const t=ctx.currentTime+after,osc=ctx.createOscillator(),vol=ctx.createGain();
  osc.type=kind;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+len*.77);
  vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(level,t+.011);
  vol.gain.exponentialRampToValueAtTime(.0001,t+len);
  osc.connect(vol);vol.connect(bus);osc.start(t);osc.stop(t+len+.01);
}
function chime(freq,t=0){
  tone(freq,.64,.28,t);tone(freq*2,.17,.05,t);tone(freq*3,.073,.045,t);
}
function beep(t=0){
  [0,.18].forEach((dt,j)=>{
    const f=j?520:437;
    tone(f,.29,.21,t+dt,f*1.07,'triangle');tone(f*1.26,.27,.12,t+dt,f*1.37);
  });
}
function playSound(what){
  if(muted||!ctx)return;
  if(what==='pop'||what==='start'){
    if(ctx.currentTime-prevPop<.046)return;
    prevPop=ctx.currentTime;
    const f=325+Math.min(9,board.paths[board.active]?.length||0)*32;
    tone(f,.149,.38,0,f*.69);tone(1110,.053,.044,0,820);
  }else if(what==='erase'){tone(372,.22,.27,0,164)}
  else if(what==='link'){chime(523.25);chime(784,.123)}
  else if(what==='win'){beep(.06);[523.25,659.25,784,1046.5].forEach((v,i)=>chime(v,.47+i*.155))}
  else if(what==='swap'){tone(336,.19,.28,0,475);tone(492,.24,.24,.1,650)}
  else if(what==='hint'){tone(625,.33,.19,0,735);tone(870,.38,.17,.13,920)}
}
function soundIcon(){
  $('quiet').style.display=muted?'':'none';$('loud').style.display=muted?'none':'';
  $('sound').setAttribute('aria-pressed',!muted);
  if(bus)bus.gain.value=muted?0:.42;
}
function sparkle(x){
  let e=$('pin'+x);if(!e)return;
  e.classList.remove('pop');e.getBoundingClientRect();e.classList.add('pop');
}
function celebrate(){
  stopHint();cancelAnimationFrame(driveId);cancelHold();gesture=null;kbdInk=false;board.active=-1;
  phase='drive';paintBoard();$('koala').classList.add('happy');
  $('speech').innerHTML=speech(true);$('live').textContent='全部完成！車車出發！';
  $('reward').setAttribute('hidden','');$('reward').setAttribute('aria-hidden','true');$('legend').style.visibility='visible';
  $('help').setAttribute('aria-label','再看一次車車出發');
  playSound('win');
  const slow=reduce.matches;
  const cars=board.paths.map((a,i)=>{
    const track=$('track'+i),length=track.getTotalLength();
    const j=a.findIndex((x,k)=>k&&Math.abs(x-a[k-1])===1);
    return {i,mirror:j>0&&a[j]<a[j-1],track,length,duration:slow?920:Math.min(4500,930+length/unit*392),trail:[]};
  });
  $('trucks').innerHTML=cars.map(({i})=>`<g id="exhaust${i}"></g><g id="car${i}">${shadow(i===2?g(use('vehicle'+i),'transform="scale(-1 1)"'):use('vehicle'+i),'tiny')}</g>`).join('');
  cars.forEach(car=>{car.el=$('car'+car.i);car.gas=$('exhaust'+car.i)});
  const duration=Math.max(...cars.map(c=>c.duration)),start=performance.now(),box=svg.viewBox.baseVal;
  const flecks=Array.from({length:slow?0:66},(_,j)=>{
    let fromLeft=j%2===0;
    return {x:box.x+box.width*(fromLeft?.12:.88),y:box.y+box.height*.72,
      vx:(fromLeft?1:-1)*(.05+Math.random()*.49)*box.width,vy:box.height*(.85+Math.random()*.83),
      spin:200+Math.random()*460,delay:Math.random()*.47,w:6+Math.random()*7};
  });
  $('confetti').innerHTML=flecks.map(({w},j)=>rect(-w/2,-w*.36,w,w*.72,2,C[j%6],'none',0,'opacity="0"')).join('');
  let pieces=Array.from($('confetti').children);
  function frameDrive(now){
    if(phase!=='drive')return;
    const elapsed=now-start;
    for(const car of cars){
      const {i,el,track,length,duration:ms,trail}=car;
      const pct=Math.min(1,Math.max(0,(elapsed-120)/ms)),v=pct-.58*Math.sin(2*PI*pct)/(2*PI);
      const t=v*length,pt=track.getPointAtLength(t);
      const a=track.getPointAtLength(Math.max(0,t-unit*.088)),b=track.getPointAtLength(Math.min(length,t+unit*.088));
      let angle=Math.atan2(b.y-a.y,b.x-a.x)*180/PI;
      // 水平向左時將車身左右翻面。直路上延續上一個彎的朝向。
      if(Math.abs(b.x-a.x)>.025)car.mirror=b.x<a.x;
      if(car.mirror)angle+=angle>0?-180:180;
      if(pct===1){
        const stop=Math.min(1,Math.max(0,(elapsed-ms-120)/300));
        angle*=1-stop*stop*(3-2*stop);
      }
      const scale=unit/146*Math.min(1,.7+elapsed/540);
      el.setAttribute('transform',`translate(${pt.x} ${pt.y}) rotate(${angle}) scale(${car.mirror?-scale:scale} ${scale})`);
      if(!slow){
        if(pct>.02&&pct<.98&&(!trail.length||elapsed-last(trail).birth>109)){
          const q=track.getPointAtLength(Math.max(0,t-unit*.39));
          trail.push({birth:elapsed,x:q.x,y:q.y,side:Math.random()>.5?1:-1});
        }
        while(trail.length&&elapsed-trail[0].birth>483)trail.shift();
        car.gas.innerHTML=trail.map((p,j)=>{
          let u=(elapsed-p.birth)/483;
          return g(circle(p.x+p.side*8*u,p.y-u*12,3+6*u,'#fff9e7')+
            (j===0?use('spark',p.x+15*p.side,p.y-17,.5):''),`opacity="${1-u}"`);
        }).join('');
      }
      if(!car.arrived&&pct===1){car.arrived=true;sparkle(last(board.paths[i]));chime([523,659,784,880,988,1047][i],0)}
    }
    flecks.forEach((p,j)=>{
      const t=elapsed/1000-p.delay;if(t<0)return;
      const x=p.x+t*p.vx,y=p.y-t*p.vy+.79*t*t*box.height;
      pieces[j].setAttribute('transform',`translate(${x} ${y}) rotate(${t*p.spin}) scale(1 ${.37+.63*Math.abs(Math.cos(t*7))})`);
      pieces[j].setAttribute('opacity',Math.max(0,Math.min(.92,2.35-t)));
    });
    if(elapsed<duration+450)driveId=requestAnimationFrame(frameDrive);
    else{
      phase='done';$('confetti').innerHTML='';$('reward').removeAttribute('hidden');$('reward').removeAttribute('aria-hidden');
      $('legend').style.visibility='hidden';$('koala').classList.remove('happy');
      $('live').textContent='全部完成！可以選下一題。';
      if(document.activeElement===$('input')&&kbdCell>=0)$('next').focus();
    }
  }
  frameDrive(start);
}
const SAVE='car-road-fill.4';
function save(){
  try{
    KPBStorage('car-road-connect').set(SAVE,JSON.stringify({mode,history,muted,p:board.p,paths:board.paths,completed:board.solved,demo}));
  }catch(e){}
}
function remember(){
  const key=keyOf(board.p);
  history=[...history.filter(k=>k!==key),key].slice(-15);
}
function showBoard(){
  cancelAnimationFrame(driveId);cancelHold();stopHint();
  gesture=null;phase='play';kbdCell=-1;kbdInk=false;
  $('reward').setAttribute('hidden','');$('reward').setAttribute('aria-hidden','true');$('legend').style.visibility='visible';$('confetti').innerHTML='';$('trucks').innerHTML='';
  $('koala').classList.remove('happy');$('speech').innerHTML=speech();$('help').setAttribute('aria-label','提示一條路線');
  layout();slots();paintBoard();remember();soundIcon();
  $('live').textContent=PRESETS[mode].name+'，'+board.p.rows+' 列 '+board.p.cols+' 欄。'+V.slice(0,board.paths.length).join('、');
}
function newPuzzle(newMode=mode){
  mode=newMode;board=new RoadBoard(generate(mode,history));showBoard();playSound('swap');save();
}
function load(){
  let intro=true;
  try{
    let s=JSON.parse(KPBStorage('car-road-connect').get(SAVE));
    if(s&&Number.isInteger(s.mode)&&PRESETS[s.mode]&&valid(s.p)&&PRESETS[s.mode].sizes.some(([r,c,k])=>r===s.p.rows&&c===s.p.cols&&k===s.p.pairs.length)){
      history=Array.isArray(s.history)?s.history.slice(-15):[];
      mode=s.mode;muted=!!s.muted;
      board=new RoadBoard(s.p);
      if(!board.importRoads(s.paths))board.clear();
      if(s.completed||board.solved)board=new RoadBoard(generate(mode,history));
      intro=!!s.demo&&!s.completed&&mode===0&&keyOf(board.p)===keyOf(FIRST);
    }
  }catch(e){board=null}
  if(!board){mode=0;board=new RoadBoard(FIRST)}
  if(intro)board.paths[1]=board.p.solution[1].slice();
  showBoard();if(intro)showHint(true);save();
}
let holdId=0;
function cancelHold(){
  resetHold=null;cancelAnimationFrame(holdId);$('ring')?.setAttribute('opacity','0');
  $('ring')?.setAttribute('stroke-dasharray','0 246');$('reset').classList.remove('active');
}
function hold(key){
  if(resetHold||gesture)return;
  resetHold={key,start:performance.now()};$('reset').classList.add('active');
  function progress(now){
    if(!resetHold)return;
    const t=Math.max(0,Math.min(1,(now-resetHold.start)/800));
    $('ring').setAttribute('opacity',String(t>0?1:0));$('ring').setAttribute('stroke-dasharray',`${245.05*t} 246`);
    if(t<1)holdId=requestAnimationFrame(progress);
    else{board.clear();showBoard();playSound('erase');save();$('live').textContent='已重置'}
  }
  holdId=requestAnimationFrame(progress);
}
function wire(){
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerdown',unlock,{passive:true,capture:true});
  document.addEventListener('keydown',unlock,{capture:true});
  const field=$('input');
  function changed(what,x){
    if(!what)return;
    playSound(what);
    if(what==='link'||what==='start')sparkle(x);
    if(what==='link')$('live').textContent=V[board.active]+'連好了！';
  }
  function finishUpdate(){
    if(board.solved){celebrate();save()}else paintBoard();
  }
  function move(e){
    if(!gesture||e.pointerId!==gesture.id||phase!=='play')return;
    const x=cellAt(e);if(x<0||x===gesture.prev)return;
    gesture.prev=x;
    board.drag(x,changed);finishUpdate();
  }
  function finish(e){
    if(!gesture||e.pointerId!==gesture.id)return;
    if(e.type==='pointerup')move(e);
    gesture=null;
    if(board.active>=0&&board.linked(board.active))board.active=-1;
    save();
  }
  field.addEventListener('pointerdown',e=>{
    if(e.button!==0||gesture||resetHold||phase!=='play'||!e.isPrimary)return;
    e.preventDefault();const x=cellAt(e);if(x<0)return;
    stopHint();kbdCell=-1;kbdInk=false;
    const what=board.begin(x);
    if(what){
      gesture={id:e.pointerId,prev:x};
      field.setPointerCapture(e.pointerId);changed(what,x);
    }
    finishUpdate();save();
  });
  field.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(type,finish);
  field.addEventListener('focus',()=>{if(phase==='play'){stopHint();kbdCell=0;paintBoard()}});
  field.addEventListener('blur',()=>{kbdCell=-1;kbdInk=false;if(phase==='play'){paintBoard()}});
  field.addEventListener('keydown',e=>{
    if(phase!=='play'||gesture||resetHold)return;
    const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-board.cols,ArrowDown:board.cols}[e.key];
    if(dir){
      e.preventDefault();const x=kbdCell+dir;
      if(x>=0&&x<board.n&&dist(kbdCell,x,board.cols)===1){
        if(!kbdInk||board.can(x)){kbdCell=x;if(kbdInk)changed(board.step(x),x)}
        if(board.active>=0&&board.linked(board.active)){board.active=-1;kbdInk=false}
      }
    }else if(e.key===' '||e.key==='Enter'){
      e.preventDefault();if(e.repeat)return;
      if(kbdInk){board.active=-1;kbdInk=false}
      else{const t=board.begin(kbdCell);kbdInk=!!t;changed(t,kbdCell)}
    }else if(e.key==='Escape'){board.active=-1;kbdInk=false}
    else return;
    finishUpdate();save();
  });
  function act(id){
    if(gesture||resetHold)return;
    if(id==='help'){
      if(phase==='play'){showHint();playSound('hint');save()}
      else if(phase==='done')celebrate();
    }else if(id==='koalaHit'){
      beep();clearTimeout(koalaTimer);$('koala').classList.remove('hello');$('koala').getBoundingClientRect();$('koala').classList.add('hello');
      koalaTimer=setTimeout(()=>$('koala').classList.remove('hello'),1999);
    }else if(id==='sound'){
      muted=!muted;unlock();soundIcon();if(!muted)chime(659);save();
    }else if(id==='again'&&phase==='done'){celebrate()}
    else if(id==='swap'||id==='next')newPuzzle();
    else if(id.startsWith('mode')&&Number(id.slice(-1))!==mode)newPuzzle(Number(id.slice(-1)));
  }
  const buttonOf=e=>e.target.closest('.control,#koalaHit');
  svg.addEventListener('click',e=>{let b=buttonOf(e);if(b&&b.id!=='reset')act(b.id)});
  svg.addEventListener('pointerdown',e=>{
    const b=buttonOf(e);if(!b||e.button!==0||!e.isPrimary)return;
    if(b.id==='reset'){b.setPointerCapture(e.pointerId);hold(e.pointerId)}
    else b.classList.add('active');
  });
  for(let type of ['pointerup','pointercancel','lostpointercapture']){
    window.addEventListener(type,e=>{
      document.querySelectorAll('.active').forEach(el=>{if(el.id!=='reset')el.classList.remove('active')});
      if(resetHold&&e.pointerId===resetHold.key)cancelHold();
    });
  }
  $('reset').addEventListener('pointermove',e=>{
    if(!resetHold||e.pointerId!==resetHold.key)return;
    const b=$('reset').getBoundingClientRect();
    if(e.clientX<b.left-9||e.clientX>b.right+9||e.clientY<b.top-9||e.clientY>b.bottom+9)cancelHold();
  });
  svg.addEventListener('keydown',e=>{
    const b=buttonOf(e);if(!b)return;
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(e.repeat)return;
      if(b.id==='reset')hold('key');
      else{
        act(b.id);if(b.id.startsWith('mode'))$(b.id).focus();
        if(b.id==='next'||b.id==='again')field.focus();
      }
    }
  });
  window.addEventListener('keyup',e=>{if(resetHold?.key==='key'&&(e.key===' '||e.key==='Enter'))cancelHold()});
  $('reset').addEventListener('blur',()=>{if(resetHold?.key==='key')cancelHold()});
  const suspend=()=>{cancelHold();gesture=null;save()};
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('resize',()=>{gesture=null;layout()});
}
function init(){
  window.__SELF_CHECK__=runSelfCheck;
  runSelfCheck();wood();definitions();$('title').innerHTML=ribbon();$('koala').innerHTML=mascot();
  buttons();load();wire();
}
init();
})();
