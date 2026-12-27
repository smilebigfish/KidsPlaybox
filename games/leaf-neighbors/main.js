'use strict';
// Each row is written from left to right. The first square is the low bit.
// 1 = the animal on the badge, x = another animal, . = meadow.
// The paired strings are independent row and column clues, in display order.
function makeLevel(animal, lines, row, col, count, previewMs) {
  const cells = lines.join('');
  const mask = what => [...cells].reduce((m, c, i) => c === what ? m | (1 << i) : m, 0);
  return Object.freeze({
    animal, rows:lines.length, cols:lines[0].length,
    rowClues:Object.freeze(Array.from(row,Number)), colClues:Object.freeze(Array.from(col,Number)),
    targetMask:mask('1'), distractorMask:mask('x'), targetCount:count, previewMs
  });
}
const starter = (a, b, r, c) => makeLevel(a,b,r,c,1,4000);
const basic   = (a, b, r, c) => makeLevel(a,b,r,c,2,3500);
const middle  = (a, b, r, c) => makeLevel(a,b,r,c,2,3000);
const master  = (a, b, r, c) => makeLevel(a,b,r,c,3,2500);
const LEVELS = Object.freeze([
  starter('ladybug',   ['...', '.1.', '...'], '010','010'),
  starter('ladybug',   ['1..', '...', '...'], '100','100'),
  starter('bee',       ['...', '...', '..1'], '001','001'),
  starter('butterfly', ['.1.', '...', '...'], '100','010'),
  starter('ladybug',   ['...', '1..', '...'], '010','100'),
  starter('snail',     ['..1', '...', '...'], '100','001'),

  basic('ladybug',     ['....', '.11.', '....'], '020','0110'),
  basic('bee',         ['.1..', '....', '.1..'], '101','0200'),
  basic('butterfly',   ['1..1', '....', '....'], '200','1001'),
  basic('snail',       ['....', '...1', '...1'], '011','0002'),
  basic('bee',         ['....', '....', '1.1.'], '002','1010'),
  basic('ladybug',     ['1...', '....', '1...'], '101','2000'),
  basic('snail',       ['....', '.1.1', '....'], '020','0101'),
  basic('butterfly',   ['..1.', '..1.', '....'], '110','0020'),

  middle('ladybug',    ['...x', '1..1', '....', '....'], '0200','1001'),
  middle('bee',        ['..1.', '....', 'x.1.', '....'], '1010','0020'),
  middle('snail',      ['....', '.x..', '....', '11..'], '0002','1100'),
  middle('butterfly',  ['...1', '....', '...x', '...1'], '1001','0002'),
  middle('bee',        ['.1.1', '...x', 'x...', '....'], '2000','0101'),
  middle('snail',      ['....', '.1.x', '.1..', 'x...'], '0110','0200'),
  middle('butterfly',  ['.x..', '..x.', '1.1.', '....'], '0020','1010'),
  middle('ladybug',    ['1...', '1..x', '....', '.x..'], '1100','2000'),

  master('ladybug',    ['..x.', '1.11', '....', '.x..'], '0300','1011'),
  master('butterfly',  ['.1..', 'x1..', '....', '.1.x'], '1101','0300'),
  master('bee',        ['11..', '1.x.', '...x', '....'], '2100','2100'),
  master('snail',      ['..x.', '...1', '.x..', '.1.1'], '0102','0102'),
  master('butterfly',  ['1..1', 'x..x', '1...', '..x.'], '2010','2001'),
  master('ladybug',    ['.x..', '.1.1', '..x.', '.1x.'], '0201','0201'),
  master('snail',      ['x.1.', '...x', '1.1.', '.x..'], '1020','1020'),
  master('bee',        ['...1', '.xx.', 'x..1', '...1'], '1011','0003')
]);
const ANIMALS = Object.freeze({ladybug:'瓢蟲', bee:'蜜蜂', butterfly:'蝴蝶', snail:'蝸牛'});
function popcount(m) {
  let n = 0;
  for (;m;m &= m-1) n++;
  return n;
}
function rangeClues(rows,cols,mask) {
  const r = Array(rows).fill(0), c = Array(cols).fill(0);
  for (let i=0;i<rows*cols;i++) if (mask & (1<<i)) {
    r[Math.floor(i/cols)]++; c[i%cols]++;
  }
  return [r,c];
}
// Enumerate row masks with the right weight. A branch can only survive when
// each remaining column count fits into the remaining rows.
function solve(rows,cols,rowClues,colClues,limit=2,required=0,forbidden=0) {
  const options=Array.from({length:cols+1},()=>[]);
  for(let bits=0;bits<1<<cols;bits++) options[popcount(bits)].push(bits);
  let solutionsFound=0, solution=0;
  function visit(r,remaining,mask) {
    if (r===rows) {
      if (remaining.every(n=>n===0)) {solutionsFound++; solution=mask;}
      return;
    }
    const offset=r*cols, line=((1<<cols)-1)<<offset;
    for(const bits of options[rowClues[r]] || []) {
      const placed=bits<<offset;
      if ((placed&forbidden) || (required & line & ~placed)) continue;
      const next=remaining.map((k,c)=>k-((bits>>c)&1));
      if(next.some(k=>k<0 || k>rows-r-1)) continue;
      visit(r+1,next,mask|placed);
      if(solutionsFound>=limit) return;
    }
  }
  visit(0,colClues,0);
  return {solutionsFound,solution};
}
// Compare puzzles under the symmetries of the board. The search animal
// is part of a puzzle: a 3x3 board alone has just three single-cell orbits.
function canonicalPuzzle(L){
  const forms=[];
  let a=Array.from({length:L.rows},(_,r)=>Array.from({length:L.cols},(_,c)=>{
    const bit=1<<(r*L.cols+c);
    return (L.targetMask&bit)?'1':(L.distractorMask&bit)?'x':'.';
  }));
  for(let i=0;i<4;i++){
    const rows=a.map(line=>line.join(''));
    forms.push(rows.join('/'),rows.reverse().join('/'));
    a=a[0].map((_,j)=>a.map(line=>line[j]).reverse());
  }
  return L.animal+'|'+forms.sort()[0];
}
function runSelfCheck() {
  function requireCheck(pass,message){ if(!pass) throw new Error(message); }
  requireCheck(LEVELS.length===30,'關卡總數錯誤');
  const layouts=new Set();
  for(const [index,L] of LEVELS.entries()){
    const {rows,cols,targetMask,distractorMask,targetCount,rowClues,colClues,previewMs,animal}=L;
    const check=(pass,text)=>requireCheck(pass,'第 '+(index+1)+' 關，'+text);
    const [h,w,n,lo,hi,t]=index<6?[3,3,1,0,0,4000]:
      index<14?[3,4,2,0,0,3500]:index<22?[4,4,2,1,2,3000]:[4,4,3,2,3,2500];
    check(rows>=3&&rows<=4&&cols>=3&&cols<=4&&rows===h&&cols===w,'棋盤尺寸錯誤');
    const cap=1<<(rows*cols);
    check(targetMask>0&&targetMask<cap&&distractorMask>=0&&distractorMask<cap,'位置超出棋盤');
    check((targetMask&distractorMask)===0,'動物位置重疊');
    check(popcount(targetMask)===targetCount&&targetCount===n,'目標數量錯誤');
    check(popcount(distractorMask)>=lo&&popcount(distractorMask)<=hi,'其他動物數量錯誤');
    check(previewMs===t&&ANIMALS[animal],'記憶時間或動物錯誤');
    const [r,c]=rangeClues(rows,cols,targetMask);
    check(r.join()===rowClues.join()&&c.join()===colClues.join(),'提示數字錯誤');
    const answer=solve(rows,cols,rowClues,colClues,2);
    check(answer.solutionsFound===1&&answer.solution===targetMask,'線索無法確定唯一解');
    const key=canonicalPuzzle(L);
    check(!layouts.has(key),'棋盤重複'); layouts.add(key);
  }
  console.log("SELF_CHECK PASSED: 30/30 levels verified");
}
// Audio begins only after a user gesture. Each note has a soft attack and a
// finite envelope so repeated taps cannot leave a running oscillator behind.
const soundFX = (() => {
  let context, mix, noise;
  function unlock() {
    if (prefs.muted) return;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if(!Audio) return;
        context = new Audio();
        mix = context.createGain();
        mix.gain.value = 0.32;
        mix.connect(context.destination);
        noise=context.createBuffer(1, Math.ceil(context.sampleRate*.27), context.sampleRate);
        const samples=noise.getChannelData(0);
        for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      }
      if (context.state==='suspended') context.resume().catch(()=>{});
    } catch {context=undefined;}
  }
  function voice(hz,delay,duration,amplitude,kind='sine',slide=1) {
    const start=context.currentTime+delay;
    const wave=context.createOscillator(), volume=context.createGain();
    wave.type=kind; wave.frequency.setValueAtTime(hz,start);
    if (slide!==1) wave.frequency.exponentialRampToValueAtTime(hz*slide,start+duration);
    volume.gain.setValueAtTime(.0001,start);
    volume.gain.exponentialRampToValueAtTime(amplitude,start+.012);
    volume.gain.exponentialRampToValueAtTime(.0001,start+duration);
    wave.connect(volume);volume.connect(mix);
    wave.start(start);wave.stop(start+duration+.02);
  }
  function rustle(){
    const start=context.currentTime, wave=context.createBufferSource();
    const filter=context.createBiquadFilter(), volume=context.createGain();
    wave.buffer=noise;filter.type='bandpass';filter.Q.value=.68;
    filter.frequency.setValueAtTime(780,start);
    filter.frequency.exponentialRampToValueAtTime(2900,start+.1);
    filter.frequency.exponentialRampToValueAtTime(1150,start+.24);
    volume.gain.setValueAtTime(.0001,start);
    volume.gain.linearRampToValueAtTime(.095,start+.07);
    volume.gain.exponentialRampToValueAtTime(.0001,start+.25);
    wave.connect(filter); filter.connect(volume); volume.connect(mix); wave.start();
  }
  function play(what) {
    if (prefs.muted||!context||context.state!=='running') return;
    switch(what){
      case 'leaf': rustle();break;
      case 'wood': voice(475,0,.12,.26,'sine',.82);voice(308,.115,.17,.19,'sine',.82); break;
      case 'find': [659.25,830.61,987.77].forEach((f,i)=>voice(f,i*.075,.58,.235));break;
      case 'win': [523.25,659.25,784,1046.5,1318.51].forEach((f,i)=>{
        voice(f,.05+i*.114,.78,.19); voice(f*.5,.05+i*.114,.84,.10,'triangle');
      });break;
      case 'hint': voice(587.33,0,.31,.17);voice(880,.115,.43,.17);break;
      case 'tap': voice(558,0,.18,.2,'sine',1.08);break;
    }
  }
  function toggle() {
    prefs.muted=!prefs.muted;
    if(!prefs.muted) unlock();
    if (context && mix) mix.gain.setTargetAtTime(prefs.muted?0:.32, context.currentTime, .012);
    if(!prefs.muted) play('hint');
  }
  return { unlock, play, toggle };
})();
const $ = id => document.getElementById(id);
const game=$('game'), board=$('board'), book=$('book'), finish=$('finish');
const mediaMotion=matchMedia('(prefers-reduced-motion: reduce)');
const storageKey='under-the-leaves.27.v1';
const prefs={current:0,solved:[],muted:false};
function readPrefs(){
  try{
    const saved=JSON.parse(KPBStorage('leaf-neighbors').get(storageKey));
    if(!saved) return;
    if(Number.isInteger(saved.current)&&LEVELS[saved.current]) prefs.current=saved.current;
    if(Array.isArray(saved.solved)) prefs.solved=[...new Set(saved.solved.filter(n=>Number.isInteger(n)&&LEVELS[n]))];
    prefs.muted=saved.muted===true;
  }catch{}
}
function persist(){
  try{KPBStorage('leaf-neighbors').set(storageKey,JSON.stringify(prefs))}catch{}
}
let level,phase,found=0,seen=0,tiles=[],lines=[],tries=0,previousHint=-1;
const jobs=new Map();
function isPaused(){return document.hidden || book.open || finish.open}
function cancel(key){
  if(jobs.has(key)){
    clearTimeout(jobs.get(key).id);
    jobs.delete(key);
  }
}
function arm(key,job){
  job.start=performance.now();
  job.id=setTimeout(()=>{
    if(jobs.get(key)!==job) return;
    if(isPaused()){job.id=null; job.left=0; return}
    jobs.delete(key);job.run();
  },job.left);
}
function later(key,delay,run){
  cancel(key);
  const job={run,left:delay,start:0,id:null};
  jobs.set(key,job);
  if(!isPaused()) arm(key,job);
}
function freeze(){
  for (const job of jobs.values()) if(job.id!==null){
    clearTimeout(job.id);job.id=null;
    job.left=Math.max(0,job.left-(performance.now()-job.start));
  }
  abortHold();
}
function thaw(){
  if(isPaused()) return;
  for (const [key,job] of jobs) if(job.id===null) arm(key,job);
}
function changePhase(next){
  phase=game.dataset.phase=next;
  $('leaves').setAttribute('aria-busy',String(phase==='memory'||phase==='closing'));
}
function icon(name,css='',vb='0 0 120 116'){
  return '<svg class="'+css+'" aria-hidden="true" viewBox="'+vb+'"><use href="#'+name+'"/></svg>';
}
function restartAnimation(el,css){
  el.classList.remove(css); void el.offsetWidth; el.classList.add(css);
}
const promptText=()=> '找找'+ANIMALS[level.animal]+'在哪裡！';
function speak(phrase,time=0){
  cancel('normalPrompt');
  if($('words').textContent!==phrase){
    $('words').textContent=phrase;
    restartAnimation($('words'),'speak');
  }
  if(time>0) later('normalPrompt',time,()=>speak(promptText()));
}
function praise(){
  restartAnimation($('frog'),'happy');
  later('grin',1140,()=>$('frog').classList.remove('happy'));
}
function progress(animate=false){
  const n=popcount(found);
  $('found').textContent=n;
  $('total').textContent=level.targetCount;
  $('score').setAttribute('aria-label','已找到 '+n+' 隻，共 '+level.targetCount+' 隻');
  if(animate) restartAnimation($('found'),'pop');
  const stars=Math.round(3*n/level.targetCount);
  [...$('rating').children].forEach((el,i)=>el.classList.toggle('lit',i<stars));
  for(const line of lines){
    line.el.classList.toggle('checked',line.count>0&&popcount(line.mask&found)===line.count);
  }
}
function buildClues(){
  lines=[];
  function axis(type,clues){
    const parent=$(type), row=type==='rows';
    parent.replaceChildren();
    clues.forEach((count,index)=>{
      const el=document.createElement('div');
      el.className='paper pill'+(count?'':' zero');
      el.setAttribute('role','img');
      el.setAttribute('aria-label','第 '+(index+1)+(row?' 橫排':' 直排')+'有 '+count+' 隻'+ANIMALS[level.animal]);
      el.innerHTML=icon(level.animal)+'<b>'+count+'</b>';
      let mask=0;
      for(let p=0;p<(row?level.cols:level.rows);p++) mask|=1<<(row?index*level.cols+p:p*level.cols+index);
      lines.push({el,mask,row,index,count});
      parent.append(el);
    });
  }
  axis('columns',level.colClues);axis('rows',level.rowClues);
}
function squareName(i){
  return '第 '+(Math.floor(i/level.cols)+1)+' 橫排，第 '+(i%level.cols+1)+' 直排';
}
function labelTile(i,revealed=false){
  const tile=tiles[i],known=found&(1<<i);
  const thing=tile.dataset.animal;
  const label=known?'已找到'+ANIMALS[level.animal]:revealed?(ANIMALS[thing]||'草地'):'葉片';
  tile.setAttribute('aria-label',squareName(i)+'，'+label);
  if (known) tile.setAttribute('aria-disabled','true');
}
function buildTiles(){
  const frag=document.createDocumentFragment();
  const others=Object.keys(ANIMALS).filter(a=>a!==level.animal);
  tiles=[];
  let nextCritter=prefs.current%others.length;
  for(let i=0;i<level.rows*level.cols;i++){
    const bit=1<<i, target=!!(bit&level.targetMask);
    const what=target?level.animal:(bit&level.distractorMask)?others[nextCritter++%others.length]:'meadow';
    const el=document.createElement('button');
    el.type='button';el.className='tile';el.dataset.animal=what;el.dataset.cell=i;
    const sparkle=target?icon('twinkle','spark','0 0 32 32')+icon('twinkle','spark two','0 0 32 32'):'';
    const lid='<span class="leafWrap">'+icon('leaf','lid','0 0 160 160')+
      ((i+prefs.current*2)%7===1?icon('droplets','dew','0 0 160 160'):'')+'</span>';
    const back='<span class="under '+(target?'wanted':what==='meadow'?'grass':'critter')+'">'+
      icon(what,'animal',what==='meadow'?'0 0 120 110':'0 0 120 116')+sparkle+'</span>';
    el.innerHTML=back+lid;
    tiles.push(el);
    labelTile(i);frag.append(el);
  }
  $('leaves').replaceChildren(frag);
}
function moveHand(index){
  const hand=$('guide');
  hand.style.left=(index%level.cols*100/(level.cols-1))+'%';
  hand.style.top=(Math.floor(index/level.cols)*100/(level.rows-1))+'%';
  hand.style.transform='translate(-'+hand.style.left+',-'+hand.style.top+')';
  hand.hidden=false;
}
function clearGuidance(){
  cancel('tutorial');cancel('hintOff');cancel('point');
  $('guide').hidden=true;
  for(const line of lines) line.el.classList.remove('litClue');
}
function begin(index){
  for(const key of jobs.keys()) cancel(key);
  abortHold();clearGuidance();
  const allDone=prefs.solved.length===LEVELS.length;
  prefs.current=index;persist();level=LEVELS[index];
  found=0;seen=0;tries=0;previousHint=-1;
  game.className=level.rows===4?'four':level.cols===4?'wide':'three';
  $('level').textContent='第 '+(index+1)+' 關';
  $('choose').setAttribute('aria-label','選擇關卡，目前第 '+(index+1)+' 關'+(allDone?'，已完成全部關卡':''));
  $('targetIcon').setAttribute('href','#'+level.animal);
  $('target').setAttribute('aria-label','尋找目標，'+ANIMALS[level.animal]+'。點一下再看一次位置');
  board.setAttribute('aria-label',level.rows+' 橫排、'+level.cols+' 直排，找出 '+level.targetCount+' 隻'+ANIMALS[level.animal]);
  $('frog').classList.remove('happy');
  $('startOver').classList.remove('prompt');
  document.querySelector('.effects').replaceChildren();
  buildClues();buildTiles();progress();
  peek(true);
}
function peek(initial=false){
  if(!initial&&(phase==='won'||phase==='done')) return;
  clearGuidance(); cancel('closeLeaves');cancel('openLeaves');cancel('startPlay');cancel('hintQueued');
  changePhase('memory');
  speak('記住'+ANIMALS[level.animal]+'的位置！');
  for(let i=0;i<tiles.length;i++){
    cancel('miss'+i);tiles[i].classList.remove('shake');
  }
  function lift(){
    soundFX.play('leaf');
    tiles.forEach((el,i)=>{el.classList.add('open');labelTile(i,true)});
    later('closeLeaves',level.previewMs,cover);
  }
  if(initial){
    void board.offsetWidth;
    later('openLeaves',70,lift);
  }else lift();
}
function cover(){
  changePhase('closing');
  soundFX.play('leaf');
  tiles.forEach((el,i)=>{
    if(!(found&(1<<i))) el.classList.remove('open');
    labelTile(i);
  });
  later('startPlay',mediaMotion.matches?10:315,()=>{
    changePhase('play');speak(promptText());
    if(prefs.current===0 && prefs.solved.length===0 && tries===0){
      later('tutorial',2400,()=>{
        if(phase==='play'&&!found&&tries===0) moveHand(Math.log2(level.targetMask));
      });
    }
  });
}
// A hint is proved by excluding a square, then trying to satisfy the
// displayed numbers. If impossible, that square is forced. No answer lookup.
function forcedLines(){
  const {rows,cols,rowClues,colClues}=level;
  let forced=0;
  for (let i=0;i<rows*cols;i++){
    const bit=1<<i;
    if((found|seen)&bit) continue;
    if(solve(rows,cols,rowClues,colClues,1,found,seen|bit).solutionsFound===0) forced|=bit;
  }
  return lines.map(line=>({...line,needed:line.count-popcount(line.mask&found),certain:line.mask&forced}))
    .filter(line=>line.needed>0&&line.needed===popcount(line.certain))
    .sort((a,b)=>a.needed-b.needed||Number(b.row)-Number(a.row)||a.index-b.index);
}
function hint(){
  if(phase==='done'||phase==='won') return;
  if(phase==='memory'||phase==='closing'){
    // Let a single tap during the flash carry through into the search.
    if(phase==='memory'&&jobs.has('openLeaves')) return;
    cancel('closeLeaves');cancel('startPlay');
    cover(); later('hintQueued',360,hint);return;
  }
  const forced=forcedLines();
  if(!forced.length) return;
  clearGuidance();
  previousHint=(previousHint+1)%forced.length;
  const line=forced[previousHint], index=Math.log2(line.certain&-line.certain);
  line.el.classList.add('litClue');
  speak(line.row?'看看這一橫排！':'看看這一直排！',4700);
  soundFX.play('hint');
  later('point',470,()=>moveHand(index));
  later('hintOff',4900,clearGuidance);
}
function celebrate(where,big){
  if(mediaMotion.matches||!where.animate) return;
  const field=document.querySelector('.effects');
  const base=game.getBoundingClientRect(), r=where.getBoundingClientRect();
  const x=r.left+r.width/2-base.left,y=r.top+r.height/2-base.top;
  const colors=['#ffbb31','#ffa17a','#7ac583','#ffd657','#76c7b5'];
  const k=big?26:13;
  for(let i=0;i<k;i++){
    const piece=document.createElement('span'), type=i%4;
    const color=colors[i%colors.length];
    const a=Math.PI*2*i/k;
    const size=r.width*(type===0?.17:type===1?.107:.058);
    const dist=r.width*(big?1.14:0.78)*(1+Math.random()*.62);
    const dx=Math.cos(a)*dist,dy=Math.sin(a)*dist-r.height*.5;
    piece.className='particle';
    piece.style.cssText='--size:'+size+'px;left:'+(x-size/2)+'px;top:'+(y-size/2)+'px;color:'+color;
    if(type<2)piece.innerHTML=icon(type?'twinkle':'goldstar','',type?'0 0 32 32':'0 0 36 36');
    if(type===0)piece.style.fill='url(#gold)';
    if(type>=2){piece.style.background=color;piece.style.borderRadius=type===2?'50%':'22%'}
    field.append(piece);
    const anim=piece.animate([
      {transform:'scale(.35)',opacity:.9},
      {transform:'translate('+dx*.7+'px,'+dy*.81+'px) rotate(100deg) scale(1)',opacity:1,offset:.48},
      {transform:'translate('+dx+'px,'+(dy+r.height*.75)+'px) rotate(242deg) scale(.6)',opacity:0}
    ],{duration:690+Math.random()*460,delay:Math.random()*65,easing:'cubic-bezier(.23,.58,.46,1)',fill:'both'});
    anim.onfinish=()=>piece.remove();
  }
}
function complete(){
  changePhase('won');
  cancel('hintQueued');abortHold();
  speak('全部找到了！真棒！');
  soundFX.play('win');
  tiles.forEach((el,i)=>{
    cancel('miss'+i);el.classList.remove('shake');
    if(!(found&(1<<i))) later('sweep'+i,95+(i%level.cols+Math.floor(i/level.cols))*42,()=>{
      el.classList.add('open');labelTile(i,true);
    });
  });
  const newWin=!prefs.solved.includes(prefs.current);
  if(newWin) prefs.solved.push(prefs.current);
  persist();
  const clearedAll=newWin&&prefs.solved.length===LEVELS.length;
  later('advance',1600,()=>{
    if(prefs.current===LEVELS.length-1||clearedAll) showEnd();
    else begin(prefs.current+1);
  });
}
function tryLeaf(i){
  const tile=tiles[i],bit=1<<i;
  if(phase!=='play'||isPaused()||!tile||tile.classList.contains('open'))return;
  clearGuidance();cancel('hintQueued');tries++;
  tile.classList.add('open');
  soundFX.play('leaf');
  if(level.targetMask&bit){
    found|=bit;previousHint=-1;
    tile.classList.add('found');labelTile(i,true);
    progress(true);praise();
    const won=found===level.targetMask;
    celebrate(tile,won);
    if(won) complete();
    else{
      soundFX.play('find');
      speak('找到了！再找 '+(level.targetCount-popcount(found))+' 隻！',1600);
    }
  }else{
    seen|=bit;
    labelTile(i,true);
    restartAnimation(tile,'shake');
    soundFX.play('wood');
    const friend=ANIMALS[tile.dataset.animal];
    speak(friend?'是'+friend+'，再找找！':'再試另一片葉子！',1450);
    later('miss'+i,friend?1100:860,()=>{
      tile.classList.remove('open','shake');labelTile(i);
    });
  }
}
function refreshSound(){
  const name=prefs.muted?'開啟音效':'關閉音效';
  $('sound').title=name;
  $('sound').setAttribute('aria-label',name);
  $('sound').setAttribute('aria-pressed',String(!prefs.muted));
  $('sound').querySelector('use').setAttribute('href',prefs.muted?'#quiet':'#wave');
}
function chapterMenu(){
  const chapters=[
    [0,6,'暖身','找 1 隻'],[6,14,'觀察','找 2 隻'],
    [14,22,'辨認','找 2 隻，注意其他動物'],[22,30,'挑戰','找 3 隻，注意其他動物']
  ];
  $('chapterList').replaceChildren();
  $('saved').textContent=prefs.solved.length+' / 30';
  for(const [tier,[start,end,title,how]] of chapters.entries()){
    const row=document.createElement('section');
    row.className='chapter';
    row.innerHTML='<h3 class="chapterTitle">'+icon(Object.keys(ANIMALS)[tier])+title+'<small>・'+how+'</small></h3>';
    const list=document.createElement('div');list.className='levelList';
    for(let i=start;i<end;i++){
      const b=document.createElement('button'),done=prefs.solved.includes(i);
      b.type='button';b.className='levelChoice'+(done?' done':'');b.dataset.number=i;
      b.setAttribute('aria-label','第 '+(i+1)+' 關，'+ANIMALS[LEVELS[i].animal]+(done?'，已完成':''));
      if(i===prefs.current)b.setAttribute('aria-current','step');
      b.innerHTML=String(i+1)+(done?icon('goldstar','','0 0 36 36'):'');
      list.append(b);
    }
    row.append(list);$('chapterList').append(row);
  }
  freeze();book.showModal();
  book.querySelector('[aria-current]').focus({preventScroll:true});
  book.querySelector('[aria-current]').scrollIntoView({block:'nearest'});
}
function closeBook(){
  book.close();
  if(phase==='done') showEnd();
  else thaw();
}
function chooseLevel(i){
  book.close();
  begin(i);
}
function showEnd(){
  changePhase('done');freeze();
  const done=prefs.solved.length===LEVELS.length;
  $('finishTitle').textContent=done?'30 關全部完成！':'第 30 關完成了！';
  $('summary').textContent=done?'你找到了所有小鄰居！':'已完成 '+prefs.solved.length+' 關，還有 '+(30-prefs.solved.length)+' 關等你來玩！';
  $('again').textContent=done?'再玩一次':'繼續闖關';
  finish.showModal();
}
// Continuous press. Blur, a second context, cancellation or leaving the
// reset circle cancels the action without touching the board or saved stars.
let press=null;
function abortHold(){
  const old=press;
  press=null;
  if(old){
    cancelAnimationFrame(old.raf);clearTimeout(old.timeout);
    if(old.pointer!==null && $('reset').hasPointerCapture(old.pointer)) $('reset').releasePointerCapture(old.pointer);
  }
  $('hold').setAttribute('stroke-dashoffset','100');
  $('reset').classList.remove('busy');
}
function holdReset(pointer=null){
  if(press||phase==='won'||phase==='done'||isPaused())return;
  cancel('shortPress');
  $('startOver').classList.remove('prompt');
  $('reset').classList.add('busy');
  const data=press={start:performance.now(),pointer};
  if(pointer!==null) $('reset').setPointerCapture(pointer);
  function draw(){
    if(press!==data) return;
    const remaining=Math.max(0,1-(performance.now()-data.start)/800);
    $('hold').setAttribute('stroke-dashoffset',String(remaining*100));
    if(remaining>0) data.raf=requestAnimationFrame(draw);
  }
  draw();
  data.timeout=setTimeout(()=>{
    if(press!==data||isPaused())return;
    abortHold();soundFX.play('tap');begin(prefs.current);
  },800);
}
function stopPress(e){
  if(!press||press.pointer!==(e.pointerId??null))return;
  abortHold();
  restartAnimation($('startOver'),'prompt');
  later('shortPress',1000,()=>$('startOver').classList.remove('prompt'));
}
// Neighboring +14px touch margins can overlap on small screens. Pick the
// nearest center in that case, preserving the full outer hit area.
function hitTile(e){
  const b=e.target.closest('.tile');
  if(!b)return;
  if(!e.detail){tryLeaf(Number(b.dataset.cell));return}
  let nearest=-1,dist=Infinity;
  for(const [i,t] of tiles.entries()){
    const r=t.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    if(Math.abs(x)>r.width/2+14||Math.abs(y)>r.height/2+14) continue;
    const d=x*x+y*y;
    if(d<dist){nearest=i;dist=d}
  }
  if(nearest>=0)tryLeaf(nearest);
}
function navigate(e){
  const tile=e.target.closest('.tile');
  if(!tile)return;
  const i=Number(tile.dataset.cell),col=i%level.cols;
  let n=i;
  if(e.key==='ArrowRight'&&col<level.cols-1)n++;
  else if(e.key==='ArrowLeft'&&col>0)n--;
  else if(e.key==='ArrowDown')n+=level.cols;
  else if(e.key==='ArrowUp')n-=level.cols;
  else return;
  e.preventDefault();tiles[n]?.focus({preventScroll:true});
}
function bind(){
  for(const name of ['pointerdown','keydown']) document.addEventListener(name,soundFX.unlock,{capture:true});
  $('sound').addEventListener('click',()=>{soundFX.toggle();persist();refreshSound()});
  $('hint').addEventListener('click',hint);
  $('target').addEventListener('click',()=>peek());
  $('frog').addEventListener('click',()=>peek());
  $('choose').addEventListener('click',()=>{soundFX.play('tap');chapterMenu()});
  $('leaves').addEventListener('click',hitTile);
  $('leaves').addEventListener('keydown',navigate);
  book.querySelector('.close').addEventListener('click',closeBook);
  book.addEventListener('click',e=>{
    const btn=e.target.closest('.levelChoice');
    if(btn){soundFX.play('tap');chooseLevel(Number(btn.dataset.number))}
    else if(e.target===book)closeBook();
  });
  book.addEventListener('cancel',e=>{e.preventDefault();closeBook()});
  finish.addEventListener('cancel',e=>{e.preventDefault();finish.close();chapterMenu()});
  $('allLevels').addEventListener('click',()=>{finish.close();chapterMenu()});
  $('again').addEventListener('click',()=>{
    finish.close();
    const next=LEVELS.findIndex((l,i)=>!prefs.solved.includes(i));
    begin(next<0?0:next);
  });
  const reset=$('reset');
  reset.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;e.preventDefault();holdReset(e.pointerId)});
  reset.addEventListener('contextmenu',e=>e.preventDefault());
  reset.addEventListener('pointermove',e=>{
    if(!press||press.pointer!==e.pointerId)return;
    const r=reset.getBoundingClientRect();
    if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width/2+8)abortHold();
  });
  reset.addEventListener('pointerup',stopPress);
  for(const type of ['pointercancel','lostpointercapture']) reset.addEventListener(type,e=>{
    if(press&&press.pointer===e.pointerId)abortHold();
  });
  reset.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat) holdReset()}
  });
  reset.addEventListener('keyup',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();stopPress(e)}
  });
  reset.addEventListener('blur',abortHold);
  window.addEventListener('blur',abortHold);
  window.addEventListener('pagehide',freeze);
  window.addEventListener('pageshow',thaw);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze();else thaw()});
}
try {
  runSelfCheck();
  readPrefs();refreshSound();bind();begin(prefs.current);
  game.inert=false;
} catch(error) {
  $('diagnostic').textContent='遊戲啟動檢查未通過。'+error.message;
  $('diagnostic').hidden=false;
  throw error;
}
