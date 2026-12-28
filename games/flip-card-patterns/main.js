'use strict';

// Infinite boards. All positions use zero-based indexes. The five parameters
// below are the only generator inputs needed for each difficulty.
const modes = [
  { lengths:[6], patterns:['AB'], holes:[1], covers:[1], count:2 },
  { lengths:[6,7,8], patterns:['AB','AAB','ABB','ABC'], holes:[1,2], covers:[1,2], count:3 },
  { lengths:[8,9], patterns:['AABB','ABAC','ABBC','ABC'], holes:[2,3], covers:[2,3], count:3 }
];
const colors = [
  {name:'藍色三角形',hex:'#3A78C9',mark:'triangle',hz:392},
  {name:'紅色圓形',hex:'#EE6352',mark:'circle',hz:440},
  {name:'黃色菱形',hex:'#F6C344',mark:'diamond',hz:523.25},
  {name:'綠色加號',hex:'#5BB9A8',mark:'plus',hz:587.33}
];
const toyNames = ['氣球','風箏','風車'];
const range = n => Array.from({length:n},(_,i)=>i);
const pick = a => a[Math.floor(Math.random()*a.length)];
function shuffled(items){
  const a = items.slice();
  for(let i=a.length-1;i>0;--i){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
// Search all colors at all 3 candidate periods. A period-2 word written
// twice is not a new period-4 word. Count distinct completions only.
function solutions(seq,unknown,limit=2) {
  const answers=new Set();
  for(let p=2;p<=4;p++){
    const slots=Array(p).fill(-1);
    let ok=true;
    for(let i=0;i<seq.length;i++){
      if(unknown.includes(i)) continue;
      const k=i%p;
      if(slots[k]!==-1 && slots[k]!==seq[i]) {ok=false;break}
      slots[k]=seq[i];
    }
    if(!ok) continue;
    function search(k){
      if(answers.size>=limit) return;
      if(k===p){
        for(let d=1;d<p;d++){
          if(p%d===0 && slots.every((v,i)=>v===slots[i%d])) return;
        }
        answers.add(seq.map((_,i)=>slots[i%p]).join(''));
        return;
      }
      if(slots[k]!==-1) return search(k+1);
      for(let c=0;c<4 && answers.size<limit;c++){
        slots[k]=c;search(k+1);
      }
      slots[k]=-1;
    }
    search(0);
    if(answers.size>=limit) break;
  }
  return [...answers];
}
function combos(n,k){
  const sets=[];
  function go(start,current){
    if(current.length===k) {sets.push(current);return}
    for(let i=start;i<=n-k+current.length;i++) go(i+1,[...current,i]);
  }
  go(0,[]);return sets;
}
const maskBank=new Map();
function masks(pattern,n,k){
  const key=pattern+'-'+n+'-'+k;
  if(!maskBank.has(key)){
    const sample=range(n).map(i=>'ABC'.indexOf(pattern[i%pattern.length]));
    const good=combos(n,k).filter(holes=>solutions(sample,holes).length===1);
    const spaced=good.filter(a=>a.every((v,i)=>!i || v-a[i-1]>1));
    maskBank.set(key,spaced.length?spaced:good);
  }
  return maskBank.get(key);
}
function makeRow(mode,pattern,previous){
  const m=modes[mode], ids=shuffled([0,1,2,3]);
  if(previous && new Set(pattern).size===2 && ids.slice(0,2).every(id=>previous.seq.includes(id))){
    [ids[1],ids[2]]=[ids[2],ids[1]];
  }
  let n,holes;
  for(const size of shuffled(m.lengths)) {
    for(const k of shuffled(m.holes)){
      const valid=masks(pattern,size,k);
      if(valid.length){n=size;holes=pick(valid).slice();break}
    }
    if(holes) break;
  }
  const seq=range(n).map(i=>ids['ABC'.indexOf(pattern[i%pattern.length])]);
  const free=range(n).filter(i=>!holes.includes(i));
  let covers, best=-Infinity;
  for(const k of shuffled(m.covers)){
    for(const candidate of shuffled(combos(free.length,k))){
      const chosen=candidate.map(i=>free[i]);
      if(solutions(seq,[...holes,...chosen]).length<2) continue;
      const visible=free.filter(i=>!chosen.includes(i));
      const grade=new Set(visible.map(i=>seq[i])).size*2 -
        chosen.filter((v,i)=>i && v-chosen[i-1]===1).length*2 -
        chosen.filter(i=>holes.includes(i-1)||holes.includes(i+1)).length*0.35 +
        Math.random()*1.55;
      if(grade>best) {best=grade;covers=chosen}
    }
    if(covers) break;
  }
  if(!covers) throw Error('No informative cover for '+pattern);
  return {seq,holes,covers};
}
function generate(mode){
  const m=modes[mode], rows=[], forms=shuffled(m.patterns);
  for(let j=0;j<m.count;j++){
    const row=makeRow(mode,forms[j%forms.length],rows[j-1]);
    rows.push(row);
  }
  return rows;
}
const firstBoard=[
  {seq:[0,1,0,1,0,1],holes:[0],covers:[2]},
  {seq:[2,3,3,2,3,3],holes:[1],covers:[4]},
  {seq:[0,1,2,0,1,2,0],holes:[4],covers:[1]}
];
function validateBoard(rows,mode){
  const m=modes[mode];
  if(rows.length!==m.count) throw Error('Row count');
  let informative=false;
  for(const {seq,holes,covers} of rows){
    const all=[...holes,...covers], map=new Map();
    if(all.some(i=>!Number.isInteger(i)||i<0||i>=seq.length) || new Set(all).size!==all.length) throw Error('Positions');
    if(!m.lengths.includes(seq.length)||!m.holes.includes(holes.length)||!m.covers.includes(covers.length)) throw Error('Limits');
    if(!seq.every(id=>Number.isInteger(id)&&id>=0&&id<4)) throw Error('Colors');
    const word=seq.map(id=>{if(!map.has(id))map.set(id,'ABC'[map.size]);return map.get(id)}).join('');
    if(!m.patterns.some(p=>p.repeat(Math.ceil(seq.length/p.length)).slice(0,seq.length)===word)) throw Error('Pattern');
    const valid=solutions(seq,holes);
    if(valid.length!==1 || valid[0]!==seq.join('')) throw Error('Ambiguity');
    if(solutions(seq,all).length>=2) informative=true;
  }
  if(!informative) throw Error('Redundant clues');
  return true;
}
function runSelfCheck(testCount=12){
  const result={totalLevels:0,uniqueValid:0,errors:[]};
  const marks={'#EE6352':'circle','#3A78C9':'triangle','#F6C344':'diamond','#5BB9A8':'plus'};
  if(colors.length!==4 || new Set(colors.map(c=>c.hex)).size!==4 || !colors.every(c=>marks[c.hex]===c.mark))
    result.errors.push('Color / symbol mapping');
  function test(mode,source){
    result.totalLevels++;
    try{validateBoard(source(),mode);result.uniqueValid++}
    catch(e){result.errors.push({mode,reason:e.message})}
  }
  test(1,()=>firstBoard);
  for(let mode=0;mode<3;mode++){
    for(let i=0;i<testCount;i++)test(mode,()=>generate(mode));
  }
  console.info('[SELF_CHECK]',result);
  return result;
}
const byId = id=>document.getElementById(id);
const board=byId('board'), game=byId('game'), palette=byId('palette'),
  help=byId('help'), reset=byId('reset'), sound=byId('sound'), next=byId('next'),
  statusLine=byId('status'), diffPlaque=byId('diffPlaque'), diffLabel=byId('diffLabel');
const DIFFS=['easy','normal','hard'], DIFF_NAMES=['簡單','普通','困難'];
const store=window.KPBStorage('flip-card-patterns');
function readMode(){
  try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}
  return 1;
}
function persistMode(){try{store.set('diff',DIFFS[mode])}catch{}}
function paintDiff(){
  const name=DIFF_NAMES[mode];
  diffLabel.textContent=name;
  diffPlaque.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
  window.KPBDiffPicker?.refresh();
}
const btnNext=next.querySelector('span'), speech=byId('speech');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const speak=text=>{statusLine.textContent=text};
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
const repeatClass=(node,name)=>{
  node.classList.remove(name);void node.offsetWidth;node.classList.add(name);
};
// Sound effects are synthesized locally. Only user input may unlock audio.
let ctx=null,master=null,audible=true;
function unlock(){
  if(!audible)return;
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio) return;
    if(!ctx){
      ctx=new Audio();master=ctx.createGain();master.gain.value=.6;master.connect(ctx.destination);
    }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  }catch(e){ctx=null}
}
function note(start,end,duration,volume,delay=0,shape='sine'){
  if(!audible||!ctx||!master) return;
  const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay;
  osc.type=shape;
  osc.frequency.setValueAtTime(start,t);
  osc.frequency.exponentialRampToValueAtTime(end,t+duration*.7);
  amp.gain.setValueAtTime(.0001,t);
  amp.gain.exponentialRampToValueAtTime(volume,t+.009);
  amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(amp);amp.connect(master);osc.start(t);osc.stop(t+duration+.01);
  osc.onended=()=>{osc.disconnect();amp.disconnect()};
}
function marimba(hz,delay=0){
  note(hz,hz,.44,.24,delay);note(hz*3,hz*3,.12,.049,delay);
  note(hz*2,hz*2,.21,.038,delay);
}
function tick(open=true){note(open?320:480,open?480:320,.14,.18,0,'triangle')}
function pop(){note(282,590,.185,.23);note(510,690,.17,.08,.04)}
function chime(all){
  const pitches=all?[523.25,659.25,783.99,1046.5]:[392,493.88,587.33];
  pitches.forEach((h,i)=>marimba(h,.08+.124*i));
}
function silenceOld(){
  if(!ctx||!master) return;
  const before=master;
  before.gain.setTargetAtTime(0,ctx.currentTime,.013);
  setTimeout(()=>before.disconnect(),120);
  master=ctx.createGain();master.gain.value=.6;master.connect(ctx.destination);
}
document.addEventListener('pointerdown',unlock,{passive:true});
document.addEventListener('keydown',unlock);
sound.addEventListener('click',()=>{
  audible=!audible;pressed(sound,audible);
  if(audible){unlock();marimba(523.25)}else silenceOld();
});
// Each difficulty keeps its own unfinished board while the game stays open.
let mode=readMode(), active=-1, selected=-1, current, won=false, cells=[], hintTimer, hold=null;
const games=[null,null,null],history=[[],[],[]],revealTimers=new Map();
const newState=rows=>({rows:rows.map(r=>({...r,fill:Array(r.seq.length).fill(-1),done:false,seen:new Set()})),peeks:0});
const signature=rows=>JSON.stringify(rows.map(r=>[r.seq,r.holes,r.covers]));
function fresh(){
  let rows;
  for(let attempt=0;attempt<64;attempt++){
    rows=generate(mode);
    if(!history[mode].includes(signature(rows))) break;
  }
  validateBoard(rows,mode);
  history[mode].push(signature(rows));
  if(history[mode].length>16)history[mode].shift();
  return newState(rows);
}
const mark = (id,x,y,scale=1)=>'<use href="#'+colors[id].mark+'" transform="translate('+x+' '+y+') scale('+scale+')"/>';
function imageFor(type,id){
  const base='<svg class="toy" aria-hidden="true" viewBox="0 0 100 108"';
  if(id<0) return base.replace('class="toy"','class="toy outline"')+' fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round"><use href="#blank'+type+'"/></svg>';
  const toy=type===2?
    '<path d="M50 50V103" stroke="#ae955f" stroke-width="5.4" stroke-linecap="round"/><g transform="translate(0 -4)"><g class="rotor"><use href="#rotorArt"/></g></g>':
    '<use href="#toy'+type+'"/>';
  return base+' style="color:'+colors[id].hex+'">'+toy+mark(id,50,[42,39,46][type],type===2?.9:.93)+'</svg>';
}
const tile='<span class="tile"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#tileFace"/></svg></span>';
function face(type,id){
  return '<span class="face">'+imageFor(type,id)+'</span>';
}
const swatches=colors.map((c,id)=>{
  const button=document.createElement('button');
  button.className='swatch';
  button.style.setProperty('--paint',c.hex);
  button.setAttribute('aria-label',c.name);
  button.innerHTML='<svg viewBox="-16 -16 32 32" aria-hidden="true">'+mark(id,0,0,1.03)+'</svg>';
  button.addEventListener('click',()=>{
    if(won)return;
    clearHint();
    selected=selected===id?-1:id;
    marimba(c.hz);
    updatePalette();
  });
  palette.append(button);
  return button;
});
function updatePalette(){
  const row=current.rows[active];
  swatches.forEach((swatch,i)=>{
    pressed(swatch,selected===i);
    swatch.classList.toggle('dim',!!row && !row.seq.includes(i));
  });
  byId('tailColor').setAttribute('stop-color',selected<0?'#ee7464':colors[selected].hex);
}
function focusRow(index){
  active=index;
  [...board.children].forEach((row,i)=>row.classList.toggle('active',i===index));
  updatePalette();
}
function clearPeeks(){
  revealTimers.forEach(timer=>clearTimeout(timer));
  revealTimers.clear();
}
function clearHint(){
  clearTimeout(hintTimer);
  for(const el of document.querySelectorAll('.hinted'))el.classList.remove('hinted');
}
function slotLabel(row,j,i){
  return toyNames[j]+'，第 '+(i+1)+' 格，'+(row.fill[i]<0?'空白，點一下換顏色':colors[row.fill[i]].name+'，點一下換顏色');
}
function showClue(j,i,millis=2200){
  const row=current.rows[j], cell=cells[j][i];
  if(row.done||won)return;
  clearHint();focusRow(j);current.peeks++;row.seen.add(i);
  clearTimeout(revealTimers.get(cell));
  if(!cell.classList.contains('open'))tick();
  cell.classList.add('open');
  const label=toyNames[j]+'，第 '+(i+1)+' 格，'+colors[row.seq[i]].name;
  cell.setAttribute('aria-label',label);speak(label);
  revealTimers.set(cell,setTimeout(()=>{
    cell.classList.remove('open');
    cell.setAttribute('aria-label',toyNames[j]+'，第 '+(i+1)+' 格，翻開線索');
    revealTimers.delete(cell);tick(false);
  },millis));
}
function burst(cell,count){
  if(reduced.matches) return;
  const ring=document.createElement('span');
  ring.className='spark';
  for(let i=0;i<count;i++){
    const dot=document.createElement('i');
    const t=i*Math.PI*2/count, radius=2.2+Math.random()*1.7;
    dot.style.setProperty('--dx',Math.cos(t)*radius+'rem');
    dot.style.setProperty('--dy',Math.sin(t)*radius+'rem');
    dot.style.setProperty('--c',colors[i%4].hex);
    ring.append(dot);
  }
  cell.append(ring);setTimeout(()=>ring.remove(),790);
}
function showSolved(j,animate){
  const row=current.rows[j], strip=board.children[j];
  strip.classList.add('done');strip.classList.remove('active');
  strip.setAttribute('aria-label',toyNames[j]+'，完成');
  cells[j].forEach((cell,i)=>{
    if(revealTimers.has(cell)){
      clearTimeout(revealTimers.get(cell));
      revealTimers.delete(cell);
    }
    if(row.covers.includes(i))cell.classList.add('open');
    cell.removeAttribute('tabindex');
    cell.setAttribute('aria-label',colors[row.seq[i]].name+toyNames[j]);
    if(cell.tagName==='BUTTON'){
      cell.setAttribute('aria-disabled','true');cell.tabIndex=-1;
    }
    if(animate)cell.classList.add('wave');
  });
  if(animate) {
    speak(toyNames[j]+'完成！');
    burst(cells[j][row.holes[0]],current.peeks<=current.rows.length?14:8);
  }
}
function celebrate(){
  if(reduced.matches)return;
  const party=byId('party');
  for(let i=0;i<58;i++){
    const bit=document.createElement('i');
    bit.style.cssText='--x:'+Math.random()*100+'%;--y:-4%;--drift:'+(Math.random()-.5)*22+
      'vw;--wait:'+Math.random()*.58+'s;--speed:'+(1.55+Math.random()*1.15)+'s;background:'+pick(['#f68671','#8ab8eb','#ffcb67','#77d2bb','#f9aaa7']);
    if(i%3===0)bit.style.borderRadius='50%';
    bit.onanimationend=()=>bit.remove();party.append(bit);
  }
}
function finish(animate){
  won=true;selected=-1;focusRow(-1);
  game.classList.add('win');
  speech.textContent='全部完成！';
  btnNext.textContent='下一題';
  byId('next').querySelector('.frontCard').setAttribute('stroke','#53b6a1');
  byId('next').querySelector('.cardQ').setAttribute('color','#53b6a1');
  swatches.forEach(b=>b.disabled=true);help.disabled=true;
  if(animate){celebrate();speak('全部完成！可以玩下一題。')}
}
function paint(j,i){
  const row=current.rows[j],cell=cells[j][i];
  if(row.done||won) return;
  clearHint();focusRow(j);
  const candidates=[...new Set(row.seq)].sort((a,b)=>a-b);
  const last=row.fill[i];
  const cycle=candidates[(candidates.indexOf(last)+1)%candidates.length];
  // A second tap on the same painted spot always offers another choice.
  if(selected>=0 && last===selected){selected=-1;updatePalette()}
  row.fill[i]=selected>=0 ? selected : cycle;
  cell.querySelector('.piece').innerHTML=face(j,row.fill[i]);
  cell.classList.add('painted');
  cell.setAttribute('aria-label',slotLabel(row,j,i));
  repeatClass(cell,'pop');pop();
  if(row.holes.every(h=>row.fill[h]===row.seq[h])){
    row.done=true;
    showSolved(j,true);
    focusRow(-1);
    const all=current.rows.every(r=>r.done);
    chime(all);
    if(all)finish(true);
  }
}
function giveHint(){
  if(won)return;
  clearHint();
  const order=range(current.rows.length).filter(j=>!current.rows[j].done);
  if(order.includes(active))order.unshift(...order.splice(order.indexOf(active),1));
  for(const j of order){
    const row=current.rows[j];
    const cover=row.covers.find(i=>!row.seen.has(i));
    if(cover!==undefined){showClue(j,cover,1800);return}
  }
  const j=order[0],row=current.rows[j],i=row.holes.find(h=>row.fill[h]!==row.seq[h]);
  const cell=cells[j][i],id=row.seq[i];
  focusRow(j);marimba(colors[id].hz);
  cell.style.setProperty('--hint',colors[id].hex);
  cell.classList.add('hinted');swatches[id].classList.add('hinted');
  speak(toyNames[j]+'第 '+(i+1)+' 格，試試'+colors[id].name);
  hintTimer=setTimeout(clearHint,1800);
}
help.addEventListener('click',giveHint);
function createCell(row,j,i){
  const isBlank=row.holes.includes(i),isCover=row.covers.includes(i);
  const cell=document.createElement(isBlank||isCover?'button':'div');
  const label=toyNames[j]+'，第 '+(i+1)+' 格，';
  cell.className='cell '+(isBlank?'blank':isCover?'cover':'fixed');
  cell.style.setProperty('--delay',(.055*i)+'s');
  let inner=face(j,isBlank?row.fill[i]:row.seq[i]);
  if(isBlank){
    cell.setAttribute('aria-label',slotLabel(row,j,i));
    if(row.fill[i]>=0)cell.classList.add('painted');
    cell.addEventListener('click',()=>paint(j,i));
  }else if(isCover){
    inner='<span class="reveal">'+inner+'</span>'+tile;
    cell.setAttribute('aria-label',label+'翻開線索');
    cell.addEventListener('click',()=>showClue(j,i));
  }else{
    cell.setAttribute('role','img');
    cell.setAttribute('aria-label',label+colors[row.seq[i]].name);
    cell.addEventListener('click',()=>{
      if(!row.done){clearHint();focusRow(j);repeatClass(cell,'pop');marimba(colors[row.seq[i]].hz)}
    });
  }
  cell.innerHTML='<span class="piece">'+inner+'</span>';
  return cell;
}
function fitRows(){
  for(const strip of board.children){
    const width=strip.clientWidth;
    const n=strip.childElementCount;
    strip.classList.toggle('wrap',width/n<48);
  }
}
function draw(){
  cancelHold();clearHint();clearPeeks();silenceOld();
  current=games[mode];active=-1;selected=-1;won=false;
  game.classList.remove('win');
  byId('party').replaceChildren();
  btnNext.textContent='換一題';
  next.querySelector('.frontCard').setAttribute('stroke','#ffd379');
  next.querySelector('.cardQ').setAttribute('color','#ffd379');
  speech.innerHTML='<span>點問號偷看，</span><span>再塗空白！</span>';
  swatches.forEach(b=>b.disabled=false);help.disabled=false;
  paintDiff();
  board.replaceChildren();
  cells=current.rows.map((row,j)=>{
    const strip=document.createElement('div');
    strip.className='row';strip.setAttribute('role','group');
    strip.setAttribute('aria-label',toyNames[j]);
    strip.style.setProperty('--n',row.seq.length);
    strip.style.setProperty('--cols',Math.ceil(row.seq.length/2));
    const group=row.seq.map((_,i)=>createCell(row,j,i));
    strip.append(...group);board.append(strip);return group;
  });
  current.rows.forEach((r,j)=>{if(r.done)showSolved(j,false)});
  if(current.rows.every(r=>r.done))finish(false);
  fitRows();updatePalette();repeatClass(board,'arrive');
}
diffPlaque.addEventListener('click',()=>{window.KPBDiffPicker?.open()});
function setDiff(key){
  const i=DIFFS.indexOf(key);
  if(i<0||i===mode)return;
  mode=i;persistMode();
  if(!games[mode])games[mode]=fresh();
  draw();marimba(colors[i].hz);speak(DIFF_NAMES[i]);
}
next.addEventListener('click',()=>{
  games[mode]=fresh();
  draw();tick();speak('新題目');
});
function cancelHold(){
  if(hold){clearTimeout(hold.timer);hold=null}
  reset.classList.remove('holding');
}
function startHold(key){
  if(hold)return;
  reset.classList.remove('nudge');reset.classList.add('holding');
  hold={key,timer:setTimeout(()=>{
    cancelHold();
    games[mode]=newState(current.rows);
    draw();marimba(392);speak('已重置');
  },800)};
}
function release(key){
  if(hold&&hold.key===key){cancelHold();repeatClass(reset,'nudge')}
}
reset.addEventListener('pointerdown',ev=>{
  if(ev.button!==0||hold)return;
  reset.setPointerCapture(ev.pointerId);
  startHold(ev.pointerId);
});
reset.addEventListener('pointermove',ev=>{
  if(!hold||hold.key!==ev.pointerId)return;
  const r=reset.getBoundingClientRect();
  if(ev.clientX<r.left-5||ev.clientX>r.right+5||ev.clientY<r.top-5||ev.clientY>r.bottom+5)cancelHold();
});
reset.addEventListener('pointerup',ev=>release(ev.pointerId));
for(const evt of ['pointercancel','lostpointercapture'])reset.addEventListener(evt,ev=>{
  if(hold&&hold.key===ev.pointerId)cancelHold();
});
reset.addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat) startHold('key')}
});
reset.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')release('key')});
reset.addEventListener('contextmenu',e=>e.preventDefault());
reset.addEventListener('blur',cancelHold);
window.addEventListener('blur',cancelHold);
window.addEventListener('resize',fitRows,{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cancelHold();silenceOld();
    for(const cell of revealTimers.keys()){
      cell.classList.remove('open');cell.setAttribute('aria-label','翻開線索');
    }
    clearPeeks();clearHint();
  }
});
document.addEventListener('pointerdown',e=>{
  if(reduced.matches)return;
  const b=byId('buddyArt').getBoundingClientRect();
  const sign=matchMedia('(max-aspect-ratio:1/1)').matches?-1:1;
  const dx=(e.clientX-b.left-b.width/2)*sign,dy=e.clientY-b.top-b.height*.3;
  const a=Math.atan2(dy,dx);
  byId('pupil').style.transform='translate('+(2.6+2.9*Math.cos(a))+'px,'+2.9*Math.sin(a)+'px)';
},{passive:true});
window.__SELF_CHECK__=runSelfCheck();
window.runSelfCheck=runSelfCheck;
if(mode===1){
validateBoard(firstBoard,1);
history[1].push(signature(firstBoard));
games[1]=newState(firstBoard);
}else games[mode]=fresh();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff});
draw();
