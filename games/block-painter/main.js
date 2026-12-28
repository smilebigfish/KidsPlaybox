'use strict';
// 1. CONFIG
const CONFIG = {
  bg:'#FFF9EE',sand:'#F4EDE0',mint:'#58B09C',amber:'#F4B942',red:'#E86A58',ink:'#2F3542',grey:'#9AA0A6',
  colors:['#E86A58','#4A8FE7','#F4B942','#58B09C','#9B89C9'],HIT_PAD:14,hold:800,
  tips:[['看旁邊的數字，','把方塊塗出圖案吧！'],['數字 3 就是要','連著塗滿三格喔！'],['不塗的地方可以','先打叉記起來！'],['兩個數字中間，','至少要空一格喔！'],['手指輕輕滑過，','一次塗好幾格！'],['想擦掉顏色嗎？','再點一次就好囉！']],
  sounds:{paint:['sine',[440,554],75,.15],erase:['sine',[360,260],70,.11],markX:['triangle',[320],55,.1],unmarkX:['triangle',[320],55,.1],mode:['triangle',[523],80,.12],line:['sine',[659,880],160,.14],hint:['sine',[587,784],180,.12],reset:['sine',[440,330,220],260,.14],fox:['triangle',[620,930],120,.12]}
};
// 2. PRESETS
const PRESETS = [
  {"id": 1, "size": 3, "name": "小花", "color": "#E86A58", "mask": 186},
  {"id": 2, "size": 3, "name": "小山", "color": "#58B09C", "mask": 464},
  {"id": 3, "size": 3, "name": "方塊", "color": "#4A8FE7", "mask": 511},
  {"id": 4, "size": 3, "name": "小旗子", "color": "#F4B942", "mask": 95},
  {"id": 5, "size": 3, "name": "小窗戶", "color": "#9B89C9", "mask": 495},
  {"id": 6, "size": 3, "name": "階梯", "color": "#4A8FE7", "mask": 496},
  {"id": 7, "size": 3, "name": "小樹", "color": "#58B09C", "mask": 506},
  {"id": 8, "size": 3, "name": "小沙發", "color": "#9B89C9", "mask": 509},
  {"id": 9, "size": 3, "name": "小錘子", "color": "#F4B942", "mask": 151},
  {"id": 10, "size": 3, "name": "小蝴蝶結", "color": "#E86A58", "mask": 381},
  {"id": 11, "size": 4, "name": "蘑菇", "color": "#E86A58", "mask": 26358},
  {"id": 12, "size": 4, "name": "小船", "color": "#4A8FE7", "mask": 28516},
  {"id": 13, "size": 4, "name": "小杯子", "color": "#F4B942", "mask": 64496},
  {"id": 14, "size": 4, "name": "小魚", "color": "#4A8FE7", "mask": 28662},
  {"id": 15, "size": 4, "name": "小兔子", "color": "#9B89C9", "mask": 65433},
  {"id": 16, "size": 4, "name": "小雨傘", "color": "#4A8FE7", "mask": 25846},
  {"id": 17, "size": 4, "name": "小蠟燭", "color": "#F4B942", "mask": 26114},
  {"id": 18, "size": 4, "name": "小房子", "color": "#E86A58", "mask": 40950},
  {"id": 19, "size": 4, "name": "小樹苗", "color": "#58B09C", "mask": 26361},
  {"id": 20, "size": 4, "name": "小郵筒", "color": "#E86A58", "mask": 63990},
  {"id": 21, "size": 4, "name": "小靴子", "color": "#4A8FE7", "mask": 65331},
  {"id": 22, "size": 4, "name": "小皇冠", "color": "#F4B942", "mask": 4089},
  {"id": 23, "size": 4, "name": "小音符", "color": "#9B89C9", "mask": 13230},
  {"id": 24, "size": 4, "name": "小烏龜", "color": "#58B09C", "mask": 40804},
  {"id": 25, "size": 4, "name": "小汽車", "color": "#4A8FE7", "mask": 40800},
  {"id": 26, "size": 4, "name": "小相機", "color": "#9B89C9", "mask": 63986},
  {"id": 27, "size": 5, "name": "愛心", "color": "#E86A58", "mask": 4685802},
  {"id": 28, "size": 5, "name": "小鴨", "color": "#F4B942", "mask": 13588710},
  {"id": 29, "size": 5, "name": "火箭", "color": "#E86A58", "mask": 23050692},
  {"id": 30, "size": 5, "name": "小屋", "color": "#E86A58", "mask": 29359556},
  {"id": 31, "size": 5, "name": "小貓", "color": "#F4B942", "mask": 15728497},
  {"id": 32, "size": 5, "name": "星星", "color": "#F4B942", "mask": 28785636},
  {"id": 33, "size": 5, "name": "皇冠", "color": "#F4B942", "mask": 15171573},
  {"id": 34, "size": 5, "name": "雨傘", "color": "#4A8FE7", "mask": 6454724},
  {"id": 35, "size": 5, "name": "蘋果", "color": "#E86A58", "mask": 11533772},
  {"id": 36, "size": 5, "name": "小松樹", "color": "#58B09C", "mask": 32969156},
  {"id": 37, "size": 5, "name": "蝴蝶", "color": "#9B89C9", "mask": 18743153},
  {"id": 38, "size": 5, "name": "鯨魚", "color": "#4A8FE7", "mask": 15719872},
  {"id": 39, "size": 5, "name": "太陽", "color": "#F4B942", "mask": 4685252},
  {"id": 40, "size": 5, "name": "青蛙", "color": "#58B09C", "mask": 18864106},
  {"id": 41, "size": 5, "name": "螃蟹", "color": "#E86A58", "mask": 18856817},
  {"id": 42, "size": 5, "name": "貓頭鷹", "color": "#9B89C9", "mask": 15718385},
  {"id": 43, "size": 5, "name": "帆船", "color": "#4A8FE7", "mask": 15726980},
  {"id": 44, "size": 5, "name": "小葉子", "color": "#58B09C", "mask": 1572828},
  {"id": 45, "size": 5, "name": "冰淇淋", "color": "#9B89C9", "mask": 4685806},
  {"id": 46, "size": 5, "name": "仙人掌", "color": "#58B09C", "mask": 4357796},
  {"id": 47, "size": 5, "name": "小象", "color": "#4A8FE7", "mask": 22740974},
  {"id": 48, "size": 5, "name": "小熊", "color": "#F4B942", "mask": 15711227},
  {"id": 49, "size": 5, "name": "小禮物", "color": "#E86A58", "mask": 33422794},
  {"id": 50, "size": 5, "name": "小狐狸", "color": "#E86A58", "mask": 4685681}
];
// 2b. GENERATOR — after the 50 drawn pictures, endless random pictures with exactly one solution.
const DIFFS={easy:{label:'簡單',size:3},normal:{label:'普通',size:4},hard:{label:'困難',size:5}};
function makePicture(diff){
 const size=DIFFS[diff].size,cells=size*size;
 for(let t=0;t<3000;t++){
  let mask=0;
  for(let i=0;i<cells;i++)if(Math.random()<.55)mask|=1<<i;
  const filled=ENGINE.popcount(mask);
  if(filled<cells*.3||filled>cells*.75)continue;
  if(ENGINE.solveCount(ENGINE.getAllClues(mask,size),size,2)===1)
   return {id:0,size,name:'神祕圖案',color:CONFIG.colors[Math.floor(Math.random()*CONFIG.colors.length)],mask};
 }
 return PRESETS[size===3?0:size===4?10:26]; // ponytail: fallback only if 3000 tries all fail
}
// 3. ENGINE
const ENGINE=(()=>{
  function getLineClues(bits,len){
    let clues=[],run=0;
    for(let i=0;i<len;i++){
      if(bits>>i&1)run++;
      else if(run){clues.push(run);run=0}
    }
    if(run)clues.push(run);
    return clues.length?clues:[0];
  }
  const seq=n=>Array.from({length:n},(_,i)=>i);
  function line(mask,n,i,vertical){
    if(!vertical)return mask>>i*n & (1<<n)-1;
    let bits=0;
    for(let j=0;j<n;j++)bits|=((mask>>(j*n+i))&1)<<j;
    return bits;
  }
  function getAllClues(mask,n){
    const read=v=>seq(n).map(i=>getLineClues(line(mask,n,i,v),n));
    return {rows:read(false),cols:read(true)};
  }
  const isLineSatisfied=(bits,target,n)=>getLineClues(bits,n).join()==target.join();
  const isBoardWon=(mask,preset)=>mask===preset.mask;
  function solveCount(clues,n,limit=2){
    const domain=seq(1<<n),choices=c=>domain.filter(b=>isLineSatisfied(b,c,n));
    const rows=clues.rows.map(choices),cols=clues.cols.map(choices);
    const prefixes=cols.map(set=>seq(n).map(d=>new Set(set.map(c=>c&((2<<d)-1)))));
    let count=0;
    function search(d,partial){
      if(d===n){count++;return}
      for(let row of rows[d]){
        const next=partial.map((b,i)=>b|((row>>i&1)<<d));
        if(next.every((b,i)=>prefixes[i][d].has(b)))search(d+1,next);
        if(count>=limit)return;
      }
    }
    search(0,seq(n).fill(0));return count;
  }
  function canonical(mask,n){
    let best=Infinity;
    for(let k=0;k<8;k++){
      let t=0;
      for(let r=0;r<n;r++)for(let c=0;c<n;c++){
        let x=k&1?r:c,y=k&1?c:r;
        if(k&2)x=n-1-x;if(k&4)y=n-1-y;
        if(mask>>(r*n+c)&1)t|=1<<(y*n+x);
      }
      best=Math.min(best,t);
    }
    return n+'-'+best;
  }
  function inspect(mask,p,clues=getAllClues(p.mask,p.size)){
    let done=0,auto=0,n=p.size;
    [clues.rows,clues.cols].forEach((arr,v)=>arr.forEach((c,i)=>{
      if(isLineSatisfied(line(mask,n,i,v),c,n)){
        done|=1<<(v*n+i);
        for(let j=0;j<n;j++)auto|=1<<(v?j*n+i:i*n+j);
      }
    }));
    return {done,auto:auto&~mask};
  }
  function popcount(m){let n=0;while(m){m&=m-1;n++}return n}
  return {getLineClues,getAllClues,isLineSatisfied,isBoardWon,solveCount,canonical,inspect,popcount,seq};
})();
// 4. AUDIO
const AUDIO=(()=>{
  let ctx,out,muted=false;
  function unlock(){
    try{
      if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.connect(ctx.destination);out.gain.value=muted?0:.74}
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function tone(type,notes,ms,amp,delay=0){
    if(!ctx||!out||muted)return;
    const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay,end=t+ms/1000;
    osc.type=type;osc.frequency.setValueAtTime(notes[0],t);
    notes.slice(1).forEach((f,i)=>osc.frequency.linearRampToValueAtTime(f,t+(end-t)*(i+1)/(notes.length-1)));
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.008);
    g.gain.exponentialRampToValueAtTime(.0001,end);
    osc.connect(g);g.connect(out);osc.start(t);osc.stop(end+.002);
  }
  function play(name){
    if(name==='win')[523.25,659.26,783.99,1046.5].forEach((f,i)=>tone('triangle',[f],i===3?220:155,.18,i*.11));
    else if(CONFIG.sounds[name])tone(...CONFIG.sounds[name],name==='line'?.055:0);
  }
  function mute(v){muted=v;if(out)out.gain.setTargetAtTime(v?0:.74,ctx.currentTime,.01)}
  return {unlock,play,mute,get muted(){return muted}};
})();
// 5. RENDERER
const RENDERER=(()=>{
 const $=id=>document.getElementById(id),svg=$('app'),{seq,popcount}=ENGINE;
 const honey='#f3b741',brown='#775947',rim='#dac7b4',milk='url(#cream)',ink=CONFIG.ink;
 const at=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')';
 const put=(id,html)=>$(id).innerHTML=html;
 const group=(x,y,html,s=1,extra='')=>`<g transform="${at(x,y,s)}" ${extra}>${html}</g>`;
 const rect=(x,y,w,h,r,f,stroke='none',sw=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
 const box=(x,y,w,h,r,f,stroke='none',sw=0,extra='')=>rect(x-w/2,y-h/2,w,h,r,f,stroke,sw,extra);
 const disk=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const path=(d,c,more='')=>`<path d="${d}" fill="${c}" ${more}/>`;
 const txt=(x,y,msg,sz=32,col=ink,extra='')=>`<text x="${x}" y="${y}" font-size="${sz}" style="color:${col}" ${extra}>${msg}</text>`;
 const use=(name,x=0,y=0,s=1,col=ink,f='none')=>`<use href="#${name}" transform="${at(x,y,s)}" style="color:${col}" fill="${f}"/>`;
 const hit=(w,h,p=CONFIG.HIT_PAD)=>box(0,0,w+p*2,h+p*2,Math.min(w,h)*.26,'transparent','none',0,'class="hit"');
 const btn=(cmd,label,x,y,w,h,html,p=CONFIG.HIT_PAD,more='')=>group(x,y,`<g class="face">${html}</g>`+hit(w,h,p),1,`data-act="${cmd}" role="button" tabindex="0" aria-label="${label}" ${more}`);
 const soft=html=>'<g class="soft">'+html+'</g>';
 const spark=(x,y,s,c=honey)=>group(x,y,'<g class="twinkle">'+use('spark',0,0,1,c)+'</g>',s);
 const star=(x,y,on,s=1)=>use('star',x,y,s,on?'#f3b63c':'#eabe69',on?'url(#gold)':'#fffcf6');
 const gridIcon=(x,y,c)=>group(x,y,seq(4).map(i=>box(i%2*18-9,(i>>1)*18-9,14,14,4,c)).join(''));
 let portrait=false,extra=0,scale=1,geo={},rootT='',modalT='';
 function layout(g){
   const ratio=svg.clientWidth/svg.clientHeight;
   portrait=ratio<1.13;
   const vw=Math.min(1600,900*ratio),vh=Math.min(900,1600/ratio);
   extra=portrait?Math.max(0,Math.min(285,800/ratio-1270)):0;
   const W=portrait?800:1600,H=portrait?1270+extra:900;
   scale=Math.min(vw/W,vh/H);
   rootT=at(800-scale*W/2,450-scale*H/2,scale);
   $('stage').setAttribute('transform',rootT);
   const set=(id,x,y,s=1)=>$(id).setAttribute('transform',at(x,y,s));
   if(portrait){
     set('header',0,26+extra*.08,.94);set('badge',400,208+extra*.2);set('utility',596,64+extra*.08,.85);
     set('field',400,616+extra*.35,1.035);set('modes',400,1008+extra*.51,1.05);
     set('pet',529-extra*.21,1059+extra*.60,.63+extra*.00065);set('speech',241,1141+extra*.70,1+extra*.00043);set('progress',g.hint>=0&&g.message?149:240,1238+extra*.88,.82);
   }else{
     set('header',0,43);set('badge',201,234);set('utility',1384,86);
     set('field',740,420);set('modes',740,810);
     set('pet',1210,489);set('speech',1338,394);set('progress',1364,822);
   }
   modalT=at(800,450,Math.min(vw/(portrait?816:1100),vh/(portrait?1040:829)));
   put('header',soft(rect(-120,0,525,102,52,'url(#red)')+rect(46,3,356,96,49,milk)+txt(224,69,'方塊小畫家',55,'#d85e4e','stroke="#d85e4e" stroke-width="1.2" letter-spacing="2"')));
   badge(g);speech(g);utility(g);progress(g);
   if(g.modal)modal(g);
 }
 function badge(g){
   const p=g.p,stars=seq(3).map(i=>star((i-1)*61,0,i<g.stars,1.02)).join('');
   const label=g.levelIndex<50?`第 ${p.id} 關 / 50`:`第 ${g.levelIndex+1} 關`,size=p.size+'×'+p.size+' 圖案';
   const select=btn('album','選關',portrait?265:0,portrait?0:137,165,66,soft(box(0,0,165,66,33,milk,rim,3))+gridIcon(-42,0,'#dc6952')+txt(22,11,'選關',29,brown),9);
   put('badge',portrait?
     soft(box(-90,0,495,79,36,milk,rim,3))+txt(-248,10,label,24)+txt(-106,10,size,23,brown)+group(58,0,stars,.84)+select:
     soft(box(0,0,316,134,31,milk,rim,3.5))+txt(-76,-16,label,24)+rect(6,-39,2.5,30,1,'#c9b6a3')+txt(81,-16,size,25)+group(0,27,stars)+select);
 }
 function utility(g){
   let html='';
   const round=soft(box(0,0,88,88,44,milk,rim,3.5));
   const sound=path('M-22-8H-13L1-20Q5-22 5-18V18Q5 22 1 20L-13 8H-22Z',brown)+(AUDIO.muted?use('x',18,0,.48,brown):path('M13-10Q23 0 13 10M21-18Q37 0 21 18','none','stroke="#775947" stroke-width="4.8" stroke-linecap="round"'));
   const icons=[sound,txt(0,20,'?',59,brown,'class="n"'),use('again',0,0,1.02,brown)];
   ['sound','hint','reset'].forEach((cmd,i)=>{
      const x=(i-1)*124,caption=[AUDIO.muted?'靜音':'音效','提示','重置'][i];
      html+=btn(cmd,i===2?'按住 0.8 秒重置':caption,x,0,90,90,round+icons[i]+(i===2?'<circle id="ring" r="44" stroke="#f5b638" stroke-width="9" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)"/>':''));
      html+=txt(x,82,caption,27,brown);
   });
   put('utility',html+txt(124,111,'按住 0.8 秒',20,'#856e5d'));
 }
 function progress(g){
   const msg='已塗 '+popcount(g.playerMask)+'/'+popcount(g.p.mask);
   put('progress',soft(box(0,0,220,66,34,milk,rim,3.5))+txt(0,11,msg,32,ink));
 }
 function speech(g){
   const lines=g.revealed?['完成啦！',g.levelIndex<50?'是「'+g.p.name+'」喔！':'新圖案完成！']:g.message||CONFIG.tips[g.tip];
   
   const b=portrait?'M-139 -63H140Q174 -63 174 -29V-10L210 9L174 17V29Q174 63 140 63H-140Q-174 63-174 29V-29Q-174-63-139-63':'M-143-67H143Q178-67 178-32V30Q178 64 143 64H-53V102L-95 64H-143Q-178 64-178 30V-32Q-178-67-143-67Z';
   put('speech',soft(path(b,'#fffefa','stroke="#dcc9b7" stroke-width="3.5" stroke-linejoin="round"'))+
    lines.map((l,i)=>txt(0,i?37:-8,l,Math.min(32,300/l.length),g.revealed?'#c75242':ink)).join(''));
   $('announcement').textContent=lines.join('');
 }
 function modes(g){
   if(g.revealed){
    put('modes',btn('replay','再畫一次',-145,0,210,76,soft(box(0,0,210,76,38,milk,rim,3))+use('again',-66,0,.73,brown)+txt(24,10,'再畫一次',28,brown),9)+
     btn('next','下一關',106,0,246,78,soft(box(0,0,246,78,39,'url(#red)'))+use('brush',-68,0,1,'white')+txt(26,12,'下一關',34,'white'),10));
    return;
   }
   let html=soft(box(0,0,436,86,45,milk,rim,3.3));
   ['paint','mark'].forEach((m,i)=>{
     const active=g.mode===m,fg=active?'white':'#776f66',label=i?'標記':'塗色';
     html+=btn(m,label,i?108:-108,0,202,64,box(0,0,202,64,33,active?(i?'#6b7887':'url(#red)'):'#ebe5d9')+use(i?'x':'brush',-48,0,.91,fg)+txt(24,12,label,34,fg),14,'aria-pressed="'+active+'"');
   });put('modes',html);
 }
 function fox(){
   put('pet',`<g role="button" aria-label="狐狸畫家，換一句提示" tabindex="0" data-act="fox">
    <ellipse cx="166" cy="307" rx="111" ry="11" fill="#bc8358" opacity=".14"/>
    <path d="M184 256C248 242 203 145 316 150C276 176 320 250 259 270Q224 283 184 256Z" fill="url(#fur)"/>
    <path d="M241 179Q265 143 316 150Q292 166 293 205L280 192L266 205L261 181Z" fill="url(#whiteFur)"/>
    <path d="M118 242L129 305H154L161 264H181L188 305H212L218 239" fill="#eb6a43"/>
    <path d="M126 284L157 288L154 310H112Q110 301 129 298ZM185 288L214 284L212 299Q229 300 228 310H188Z" fill="#734330"/>
    <path d="M148 176Q97 202 65 170L57 185Q95 228 129 208Z" fill="#ec6b42"/>
    <path d="M106 237Q108 181 149 149L192 148Q227 179 229 233Q230 271 167 272Q102 271 106 237Z" fill="url(#fur)"/>
    <path d="M141 170Q126 195 123 226C120 277 205 277 205 226Q205 193 187 165Z" fill="url(#whiteFur)"/>
    <path d="M139 180Q171 202 196 177L192 164L140 163Z" fill="#dab18a" opacity=".46"/>
    <path d="M203 174Q262 213 218 232L199 213Z" fill="#e86742"/>
    <g id="wand">
     <path d="M89 215L46 106" stroke="#b67a42" stroke-width="11" stroke-linecap="round"/>
     <path d="M49 116L42 97" stroke="#adb7bb" stroke-width="15"/>
     <path d="M43 102C20 104 33 79 21 63C51 70 62 99 43 102Z" fill="#714431"/>
     <path d="M21 63Q42 69 49 86Q42 82 40 86Q38 90 33 85L29 90Q29 76 21 63Z" fill="#e86a58"/>
    </g>
    <ellipse cx="64" cy="173" rx="11" ry="15" transform="rotate(-20 64 173)" fill="#75412d"/>
    <g class="bob">
     <g id="ear"><path d="M89 95Q65 58 86 7Q129 20 151 65Z" fill="url(#fur)"/>
     <path d="M77 43Q79 20 86 7Q110 15 124 30L105 43Z" fill="#754331"/>
     <path d="M95 75Q87 55 93 25Q114 38 126 62Z" fill="#ffe7c1"/></g>
     <use href="#ear" transform="translate(335 0) scale(-1 1)"/>
     <path d="M66 117C88 101 91 42 167 42C244 42 248 101 270 117L257 119L268 130Q168 206 68 130L79 120Z" fill="url(#fur)"/>
     <path d="M66 117C92 107 97 78 127 85Q149 89 167 131Q185 88 208 85C237 78 246 109 270 117L257 120L268 130Q168 208 68 130L79 120Z" fill="url(#whiteFur)"/>
     <ellipse cx="113" cy="132" rx="13" ry="8" fill="#f7a585"/><ellipse cx="222" cy="132" rx="13" ry="8" fill="#f7a585"/>
     <g id="eyes">
      <ellipse cx="131" cy="112" rx="8" ry="10.5" fill="#603626"/><ellipse cx="204" cy="112" rx="8" ry="10.5" fill="#603626"/>
      <circle cx="129" cy="108" r="2.2" fill="white"/><circle cx="202" cy="108" r="2.2" fill="white"/>
     </g>
     <path d="M156 128Q155 123 167 123Q181 123 179 128Q167 146 156 128Z" fill="#673828"/>
     <path d="M167 134V141M150 142Q158 152 167 141Q176 152 184 142" stroke="#673828" stroke-width="4" stroke-linecap="round" fill="none"/>
    </g>
    <rect class="hit" x="24" y="0" width="284" height="304" rx="66" fill="transparent"/>
    </g>
    <g transform="translate(207 228) rotate(-19)" data-act="palette" tabindex="0" role="button" aria-label="顏料盤">
     <path id="wood" d="M-46-10C-14-9-44-33-17-34C60-48 65 27 11 34C-52 44-73-5-46-10Z" fill="#bc7c40"/>
     <use href="#wood" transform="translate(0 -5)" fill="#f4c97d" style="fill:#f4c97d"/>
     <path d="M-46-15C-14-14-44-38-17-39C60-53 65 22 11 29C-52 39-73-10-46-15Z" fill="#f2cb86"/>
     ${[[-35,3], [31,-9],[13,-27],[-13,15],[16,12],[-8,-25]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="9.2" ry="7.9" fill="${CONFIG.colors[i%5]}"/>`).join('')}
     ${hit(106,67,4)}
    </g>`);
 }
 function matrix(g){
   const n=g.p.size,pitch=492/n,w=pitch-14;
   geo={n,pitch,w,x:-176+pitch/2,y:-172+pitch/2};
   put('prize','');$('field').style.pointerEvents='';
   put('squares',seq(n*n).map(i=>{
     const r=Math.floor(i/n),c=i%n;
     return group(geo.x+c*pitch,geo.y+r*pitch,`<g id="tile${i}"></g>`+hit(w,w),1,`class="tile" data-cell="${i}" role="button" tabindex="0" aria-label="第 ${r+1} 列第 ${c+1} 格"`);
   }).join(''));
   update(g,-1);
 }
 function center(i){return {x:geo.x+(i%geo.n)*geo.pitch,y:geo.y+Math.floor(i/geo.n)*geo.pitch}}
 function cellAt(pt,first=false){
   const {x,y,n,pitch,w}=geo;
   let c=Math.max(0,Math.min(n-1,Math.round((pt.x-x)/pitch))),r=Math.max(0,Math.min(n-1,Math.round((pt.y-y)/pitch)));
   const d=first?w/2+CONFIG.HIT_PAD:pitch/2;
   return Math.abs(pt.x-x-c*pitch)<=d&&Math.abs(pt.y-y-r*pitch)<=d?r*n+c:-1;
 }
 function update(g,changed){
   const {n,w}=geo,s=g.stats;
   let pills='';
   [g.clues.rows,g.clues.cols].forEach((arr,v)=>arr.forEach((cl,i)=>{
     let done=s.done>>(v*n+i)&1,zero=!cl[0],len=cl.length;
     let x=v?geo.x+i*geo.pitch:-261,y=v?-246:geo.y+i*geo.pitch;
     const l=zero?71:143,h=70;
     let html=box(0,0,v?h:l,v?l:h,36,zero?'#f2ede3':done?'url(#mint)':'url(#gold)',zero?'#d9cdbd':done?'#62b39f':'#e6aa37',3.6);
     if(done&&(zero||len<3))html+=use('check',v?0:zero?-18:len===2?-45:-38,v?(zero?-18:len===2?-45:-38):0,zero?.48:len===2?.8:.99);
     if(done&&len===3)html+=use('check',v?0:-54,v?-53:0,.56);
     cl.forEach((num,j)=>{
       let d=zero?(done?10:0):len===1?26:len===2?((done?-4:-26)+j*(done?45:52)):(done?-24:-42)+j*39;
       let sz=zero?29:len===3?31:40;
       html+=txt(v?0:d,(v?d:0)+sz*.35,num,sz,zero?'#847668':ink,'class="n"');
     });
     pills+=group(x,y,html);
   }));
   put('clues',pills);
   for(let i=0;i<n*n;i++){
     let bit=1<<i,on=g.playerMask&bit,marked=g.markMask&bit,auto=s.auto&bit;
     let html=box(0,0,w,w,14,on?g.p.color:CONFIG.sand,on?'#80503812':'#e8dbc75c',2,'class="square"');
     if(on)html+=box(0,0,w,w,14,'url(#gloss)');
     else if(marked||auto)html+=use('x',0,0,w/(marked?67:96),marked?CONFIG.grey:'#dcd4c7');
     const tile=$('tile'+i);
     if(tile.dataset.key!==html){
       tile.dataset.key=html;tile.innerHTML=html;tile.parentNode.setAttribute('aria-pressed',on||marked?'true':'false');
       tile.parentNode.setAttribute('aria-label',`第 ${1+Math.floor(i/n)} 列第 ${i%n+1} 格，${on?'已塗色':marked?'已標記':'空白'}`);
       if(i===changed)tile.animate?.([{transform:'scale(.87)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:180});
     }
   }

   badge(g);progress(g);prompt(g);
 }
 function prompt(g){
   if(g.hint<0||g.isWon){put('prompt','');return}
   const {x,y}=center(g.hint),w=geo.w-7;
   put('prompt',group(x,y,'<g class="pulse">'+box(0,0,w,w,14,'#ffdf573b','#fffbec',9)+box(0,0,w,w,14,'none','#F4B942',5,'stroke-dasharray="12 10" stroke-linecap="round"')+'</g><g class="guide">'+use('finger',0,0,Math.min(.97,w/96))+'</g>'));
 }
 function wave(g){
   const n=geo.n;
   for(let i=0;i<n*n;i++)if(g.playerMask>>i&1){
     let t=$('tile'+i);t.style.animationDelay=((i%n+Math.floor(i/n))*53)+'ms';t.classList.add('bounce');
   }
 }
 function reveal(g){
   const p=g.p;

   for(let id of ['clues','squares']){
    const el=$(id);el.style.pointerEvents='none';el.setAttribute('aria-hidden','true');
    el.querySelectorAll('[tabindex]').forEach(t=>t.setAttribute('tabindex','-1'));
    el.animate?.([{opacity:1},{opacity:0}],{duration:310,fill:'forwards'});
   }
   put('prize',group(0,-14,'<g class="bloom">'+soft(disk(0,0,258,'#fffdf7')+box(0,0,516,516,260,'none','#f9e2b6',5))+
    spark(-234,-146,1.55)+spark(218,-163,1.1,CONFIG.mint)+spark(256,111,1.3)+spark(-218,157,1,CONFIG.red)+
    group(0,-16,art(p),3.66)+seq(3).map(i=>star((i-1)*66,216-(i===1?0:16),true,1.12)).join('')+'</g>'));
   speech(g);modes(g);
 }
 function clearPrize(){
   for(let id of ['clues','squares']){
    let el=$(id);el.getAnimations?.().forEach(a=>a.cancel());el.removeAttribute('aria-hidden');el.style.pointerEvents='';
   }
 }

 // Each discovery uses the same small vector in the picture book.
 function art(p){
   const C=p.color,D='#623f35',W='#fffaea',[R,B,Y,G,L]=CONFIG.colors;
   const b=(x,y,w,h,r=5,c=C)=>box(x,y,w,h,r,c),o=(x,y,r,c=C)=>disk(x,y,r,c),a=(d,c=C)=>path(d,c);
   const line=(d,c=D,w=3)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
   const pair=(x,y,r,c=C)=>o(-x,y,r,c)+o(x,y,r,c);
   const smile=(x=0,y=0,s=1)=>group(x,y,pair(10,-1,2.6,D)+pair(15,4,2.7,'#ffad92')+line('M-4 3Q0 8 4 3',D,1.9),s);
   const grass=b(0,36,76,5,3,'#9dc990');
   const roof=a('M-42-4L-5-38Q0-42 5-38L42-4Q46 2 39 3H-39Q-46 2-42-4',R);
   const heart=a('M0 37C-12 27-54-2-35-25Q-18-44 0-24Q18-44 35-25C54-2 12 27 0 37');
   const leaf=a('M0-17Q0-39 27-36Q23-14 0-17',G);
   const rays=seq(8).map(i=>`<g transform="rotate(${i*45})">${b(0,-38,6,12,3,Y)}</g>`).join('');
   const sail=a('M-40 10H40L26 31H-27Z')+line('M0 10V-35',D,4)+a('M-5-34V4H-35Z',Y)+a('M5-24V4H31Z',R)+pair(15,20,3,W);
   const ears=a('M-36 2L-33-38L-5-17L5-17L33-38L36 2Z')+a('M-28-10V-27L-15-15M28-10V-27L15-15','#f8b399');
   const cap=a('M-42 0C-39-49 39-49 42 0Q32-7 21 2Q10-7 0 2Q-10-7-21 2Q-32-7-42 0Z');
   const crown=a('M-32 27L-40-20L-18-4L0-32L18-4L40-20L32 27Z')+b(0,26,67,8,4,'#ee9a37')+pair(39,-21,5)+o(0,-32,5)+smile(0,8);
   const eye=(x,y)=>o(x,y,13,W)+o(x,y,6,D)+o(x+2,y-2,2,'white');
   if(!p.id){ // generated picture: show its squares with a smile
    const n=p.size,u=84/n;let html='';
    for(let i=0;i<n*n;i++)if(p.mask>>i&1)html+=b((i%n-(n-1)/2)*u,(Math.floor(i/n)-(n-1)/2)*u,u-2,u-2,3);
    return html+smile(0,0,.9);
   }
   switch(p.id){
    case 1:return line('M0 0V39',G,6)+a('M0 35Q-24 39-27 19Q-4 18 0 35Q5 17 26 19Q21 39 0 35',G)+group(0,-10,pair(18,0,15)+o(0,-18,15)+o(0,18,15)+o(0,0,16,Y)+smile(0,0,.8));
    case 2:return a('M-46 31L-7-31Q0-42 7-31L46 31Z')+a('M-18-13L-7-31Q0-42 7-31L18-13L6-16L0-10L-6-16Z',W)+smile(0,10)+grass;
    case 3:return b(0,0,71,71,12)+b(0,0,55,55,7,'#8acafa')+smile()+spark(23,-24,.48,W);
    case 4:return b(-26,0,6,78,3,D)+o(-26,-38,5,R)+a('M-23-34L40-13L-23 8Z')+star(-5,-14,true,.44)+grass;
    case 5:return b(0,0,73,73,9)+b(0,0,59,59,3,'#c5e6ff')+o(14,-13,9,Y)+a('M-29 12Q-13-3 4 17Q17 1 29 6V29H-29Z',G)+b(0,0,5,66)+b(0,0,66,5)+b(0,35,83,7);
    case 6:return b(-26,24,27,20)+b(0,13,27,42)+b(26,2,27,64)+star(24,-38,true,.44);
    case 7:return grass+b(0,21,12,35,4,'#975334')+pair(16,-4,22)+o(0,-20,23)+smile(0,-6);
    case 8:return pair(25,30,6,D)+b(0,-6,66,52,13)+b(0,14,77,28,9,'#7967aa')+b(0,9,58,11,5,'#cdbde7')+pair(33,5,10)+smile(0,-11);
    case 9:return b(0,9,14,63,5,'#b47948')+b(0,-20,66,28,7)+b(-29,-20,9,33,3,'#e59032')+smile(4,-20,.85);
    case 10:return a('M0 0Q-47-57-42 0Q-45 54 0 10Q45 54 42 0Q47-57 0 0')+b(0,3,24,29,8,'#ffac88');
    case 11:return b(0,11,40,50,18,'#f2d3a3')+smile(0,18)+a('M-39-4C-39-48 39-48 39-4Q39 5 30 5H-30Q-39 5-39-4')+pair(22,-10,6,W)+o(0,-24,7,W);
    case 12:return a('M-41 3H42L27 31H-25Z')+b(0,-8,47,24,5,W)+b(-9,-25,13,17,3,R)+b(0,-17,55,6,3,Y)+pair(12,-6,5,B)+pair(12,16,5,W)+o(0,16,5,W)+o(-22,-35,5,'#bedced');
    case 43:return sail+line('M-40 36Q-30 42-20 36T0 36T20 36T40 36','#90cfee',4);
    case 13:return o(23,2,20)+o(23,2,12,W)+b(-7,5,54,54,13)+b(-7,-18,60,9,4,'#ee9f42')+smile(-7,5)+line('M-14-28Q-18-33-13-38M0-28Q-4-33 1-38','#ccb69d');
    case 14:return a('M14 0L44-24V24Z')+o(-6,0,29)+a('M-8-4Q20-10 7 15Z','#87c4f6')+o(-20,-4,4,D)+o(-40,-22,4,'#a3d5ff')+o(-30,-34,6,'#a3d5ff');
    case 15:return b(-15,-18,18,52,10)+b(15,-18,18,52,10)+b(-15,-21,8,33,5,'#fbc0bd')+b(15,-21,8,33,5,'#fbc0bd')+b(0,10,64,51,25)+smile(0,9,1.37);
    case 16:return line('M0-30V26Q-2 44-17 29',D,5)+cap+pair(21,-12,4,W)+o(0,-23,4,W);
    case 34:return line('M0-30V26Q-2 44-17 29',D,5)+cap+a('M-21 2Q-20-34 0-36Q20-34 21 2Q10-7 0 2Q-10-7-21 2','#86c8fc');
    case 17:return b(0,13,36,51,7)+a('M0-43Q22-15 0-15Q-21-15 0-43',R)+o(0,-23,6,Y)+smile(0,13)+b(0,37,54,6,3,L);
    case 18:return b(0,10,64,51,5,'#f7bc91')+roof+b(-11,20,17,30,7,'#a76446')+b(14,15,16,16,3,'#d5f5fa')+o(-6,20,2,Y)+grass;
    case 30:return b(0,10,64,51,5,'#ffda88')+b(20,-15,11,32,2,'#b96949')+roof+b(0,24,16,24,6,'#934f36')+pair(20,13,6,'#fff9e5')+grass;
    case 19:return line('M0 28V-10',G,5)+a('M0 0Q-37 4-38-33Q-1-31 0 0Q-1-30 39-37Q35-1 0 0')+a('M-23 8H23L17 37H-17Z','#f39868')+b(0,9,54,9,4,R)+smile(0,22,.8);
    case 20:return b(0,21,11,40,4,D)+b(0,-7,64,54,14)+b(0,-15,42,7,3,D)+b(0,3,24,15,1,W)+line('M-11-3L0 4L11-3',R,1.5);
    case 21:return b(-13,-1,36,69,9)+b(2,18,65,32,13)+b(2,32,69,7,4,Y)+b(-13,-33,44,11,5,Y)+smile(-13,-6,.84);
    case 22:return a('M-33 24L-41-18L-19 0L0-30L19 0L41-18L33 24Z')+b(0,24,68,9,4,'#df9338')+a('M0-9L9 4L0 16L-9 4Z',R)+pair(23,8,4,B);
    case 33:return crown;
    case 23:return line('M-20 20V-24L25-35V11',C,8)+o(-29,23,13)+o(16,14,13)+line('M-20-12L25-23',C,6)+spark(-38,-22,.48);
    case 24:return pair(19,23,9)+o(32,0,14)+o(35,-3,3,D)+o(-7,0,30,'#36836d')+o(-7,0,22,'#87cc85')+a('M-7-13L5-6V6L-7 13L-19 6V-6Z',G);
    case 25:return b(0,-5,56,44,17)+b(0,-7,43,24,9,'#ddf5ff')+b(0,-6,5,25)+b(0,10,84,27,9)+pair(24,24,11,D)+pair(24,24,5,W)+pair(34,7,4,Y);
    case 26:return b(-7,-25,33,16)+b(0,2,80,51,9)+b(0,3,80,28,1,'#8066a9')+o(0,3,20,W)+o(0,3,15,'#455c77')+o(5,-2,5,'#9bcfee')+o(28,-15,4,Y);
    case 27:return heart+smile(0,0,1.22)+line('M-29-15Q-26-24-18-23','#ffb7ac',4);
    case 28:return a('M-30 0Q0 9 38-9Q38 35 0 35Q-34 35-30 0')+o(-13,-12,22)+o(-20,-18,3,D)+a('M-32-14L-45-7L-32-4',R)+b(7,13,32,17,11,'#ffe197');
    case 29:return a('M0 45Q-20 20 0 12Q20 20 0 45',Y)+a('M-15 0Q-34 8-32 32L-12 20H12L32 32Q34 8 15 0')+a('M0-43Q27-23 16 23H-16Q-27-23 0-43','#f8d6b2')+a('M0-43Q11-34 15-22H-15Q-10-35 0-43')+o(0,-4,11,B)+o(-3,-7,4,W);
    case 31:return ears+b(0,5,73,58,28)+smile(0,4,1.38)+line('M-22 8L-42 5M-22 13L-41 17M22 8L42 5M22 13L41 17',D,2);
    case 32:return star(0,-4,true,1.72)+smile(0,0);
    case 35:return line('M0-10L-4-36',D,5)+leaf+pair(11,7,27)+smile(0,7,1.3)+line('M-29 0Q-28-9-20-10','#ffbaab',4);
    case 36:return b(0,25,12,29,3,D)+a('M0-43L26-9H16L34 9H23L42 28H-42L-23 9H-34L-16-9H-26Z')+smile(0,8)+star(0,-36,true,.43);
    case 37:return pair(22,-13,20)+pair(18,17,15)+pair(24,-14,10,'#d0c0ef')+pair(18,17,6,Y)+b(0,0,11,46,6,D)+line('M0-18L-8-33M0-18L8-33',D,2);
    case 38:return a('M-42 0Q-40-27-14-23Q10-22 23 7Q19-9 30-14Q42-14 44-23Q49 33-12 32Q-42 31-42 0')+o(-26,1,3,D)+line('M-12-28Q-12-42-25-38M-12-28Q-10-42 1-38','#8ac8fa',4);
    case 39:return rays+o(0,0,28)+smile(0,0,1.32);
    case 40:return pair(19,-15,16)+b(0,6,72,50,23)+eye(-18,-15)+eye(18,-15)+line('M-10 10Q0 22 10 10',D);
    case 41:return line('M-30 4L-40 26M-17 7L-25 32M30 4L40 26M17 7L25 32',C,5)+b(0,5,62,42,21)+pair(33,-15,12)+a('M-42-29L-32-16L-27-32M42-29L32-16L27-32','#fffcf3')+smile(0,4);
    case 42:return ears+b(0,4,68,72,31)+eye(-14,-7)+eye(14,-7)+a('M-6 5H6L0 13Z',Y)+pair(13,22,5,'#dacca9');
    case 44:return a('M-28 26Q-47-34 36-36Q40 39-28 26')+line('M-37 36L20-20M-9 9V-13M3-3H20','#d5f6b1',3);
    case 45:return a('M-23 0H23L0 44Z','#e9ae66')+o(0,-15,24)+b(0,0,59,16,8)+o(4,-37,7,R)+smile(0,-12);
    case 46:return line('M-30-8V6Q-30 14 0 14M30-19V-4Q30 4 0 4',C,15)+b(0,-3,25,69,13)+b(0,30,45,20,6,'#dc8557')+smile(0,-10,.68)+o(-4,-36,7,R);
    case 47:return pair(26,0,17)+pair(28,0,11,'#91cafa')+o(0,-3,29)+line('M0 9V26Q0 41 15 32',C,13)+pair(12,-2,3,D);
    case 48:return pair(24,-22,13)+pair(24,-22,7,'#d78b54')+b(0,3,70,62,28)+o(0,14,14,W)+pair(13,0,3,D)+o(0,11,5,D);
    case 49:return pair(12,-24,13,R)+pair(12,-24,6,W)+b(0,11,64,52,6,Y)+b(0,-10,74,14,4,R)+b(0,10,12,54,1,R);
    case 50:return ears+a('M-36 5Q0-56 36 5L42 10L0 38L-42 10')+a('M-42 10Q-18-4 0 22Q18-4 42 10L0 38Z',W)+pair(15,10,3,D)+o(0,24,5,D);
   }
 }

 function modal(g){
   const el=$('overlay'),active=!!g.modal;
   $('stage').toggleAttribute('inert',active);
   $('stage').setAttribute('aria-hidden',String(active));
   if(!active){el.innerHTML='';return}
   let html='',help=g.modal==='help',w=portrait?750:1010,h=help?672:portrait?960:736;
   const close=btn('close','關閉',w/2-63,-h/2+61,62,62,box(0,0,62,62,31,'#f1e7da')+use('x',0,0,.8,brown),5);
   html+=soft(box(0,0,w,h,52,milk,rim,4))+close;
   if(help){
     html+=txt(0,-245,'怎麼玩？',46,'#d65c49');
     const examples=[['3',[1,1,1],'連著塗三格'],['1   1',[1,0,1],'中間留一格'],['0',[0,0,0],'整排留空白']];
     examples.forEach(([num,arr,desc],i)=>{
       const y=-148+i*108;
       html+=box(-249,y,134,63,32,i===2?'#e8e2d8':'url(#gold)')+txt(-249,y+13,num,36,ink,'class="n" xml:space="preserve"');
       arr.forEach((on,j)=>{const x=-117+80*j;html+=box(x,y,66,66,11,on?CONFIG.red:'#eee4d5')+(on?'':use('x',x,y,.91,CONFIG.grey))});
       html+=txt(205,y+11,desc,31);
     });
     html+=txt(0,169,'上下、左右都要對。再點一下就能擦掉！',29,brown)+
       btn('close','繼續畫',0,247,268,80,box(0,0,268,80,40,'url(#red)')+use('brush',-71,0,1,'white')+txt(28,11,'繼續畫',34,'white'));
   }else{
     const y=-h/2;
     html+=txt(0,y+78,'我的畫冊',44,'#d65c49')+txt(0,y+126,'已完成 '+g.cleared.size+' / 50',26,brown);
     const step=portrait?134:175;
     seq(5).forEach(i=>{
       const selected=g.page===i,lab=(i*10+1)+'–'+(i*10+10);
       html+=btn('page'+i,'第 '+lab+' 關',(i-2)*step,y+191,step-14,60,box(0,0,step-14,60,30,selected?'url(#red)':'#f1e7d7')+txt(0,10,lab,28,selected?'white':brown,'class="n"'),4);
     });
     let cols=portrait?3:5,dx=portrait?214:179,dy=portrait?162:195;
     seq(10).forEach(j=>{
       let idx=g.page*10+j,p=PRESETS[idx],ok=g.cleared.has(idx),active=g.levelIndex===idx,x=portrait&&j===9?0:(j%cols-(cols-1)/2)*dx,y0=y+(portrait?319:343)+Math.floor(j/cols)*dy;
       let tile=box(0,0,dx-19,dy-18,24,active?'#fff1d4':'#fffefa',active?honey:'#e3d4c0',active?5:2.5);
       if(ok)tile+=group(0,-15,art(p),portrait?.96:1.15)+txt(0,dy/2-33,(idx+1)+' '+p.name,22,brown);
       else tile+=txt(0,4,p.id,48,active?'#cf5846':ink,'class="n"')+txt(0,45,p.size+'×'+p.size,23,brown);
       html+=btn('level'+idx,'第 '+p.id+' 關'+(ok?' '+p.name:''),x,y0,dx-19,dy-18,tile,6);
     });
   }
   el.innerHTML=rect(0,0,1600,900,0,'#49322266','none',0,'data-act="close"')+group(0,0,'<g role="dialog" aria-modal="true" aria-label="'+(help?'怎麼玩':'選關')+'">'+html+'</g>');
   el.lastElementChild.setAttribute('transform',modalT);
   if(svg.matches(':focus-within'))el.querySelector('[role=button]').focus({preventScroll:true});
 }
 function hintBook(g){
   if(portrait)$('progress').setAttribute('transform',at(g.hint>=0&&g.message?149:240,1238+extra*.88,.82));
   let node=$('more');
   if(node)node.remove();
   if(g.hint<0||g.isWon||!g.message)return;
   const x=portrait?339:1340,y=portrait?1238+extra*.88:241;
   $('stage').insertAdjacentHTML('beforeend',group(x,y,btn('help','怎麼玩',0,0,196,64,soft(box(0,0,196,64,32,milk,rim,3))+use('book',-57,0,.78,brown)+txt(24,10,'怎麼玩',27,brown)),portrait?.82:1,'id="more"'));
 }
 return {$,svg,layout,fox,matrix,modes,utility,update,prompt,speech,progress,modal,hintBook,cellAt,center,reveal,wave,clearPrize,get pitch(){return geo.pitch}};
})();
// 6. INPUT
const INPUT=(()=>{
 const {svg,$}=RENDERER;
 let drag=null,hold=null,pressed=null,keyHold=false;
 function getPoint(e){
   const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
   const world=p.matrixTransform(svg.getScreenCTM().inverse());
   return world.matrixTransform($('field').getCTM().inverse().multiply(svg.getCTM()));
 }
 function startReset(){
   const ring=$('ring'),start=performance.now();hold={start};
   function step(t){
     if(!hold||hold.start!==start)return;
     const ratio=Math.min(1,Math.max(0,(t-start)/CONFIG.hold));
     ring.setAttribute('stroke-dashoffset',100*(1-ratio));
     if(ratio<1)hold.frame=requestAnimationFrame(step);
     else{stopReset();GAME.reset()}
   }
   hold.frame=requestAnimationFrame(step);
 }
 function stopReset(){
   if(hold)cancelAnimationFrame(hold.frame);
   hold=null;keyHold=false;$('ring')?.setAttribute('stroke-dashoffset',100);
 }
 function stop(){drag=null;pressed=null;stopReset()}
 function down(e){
   if(!e.isPrimary||e.button!==0||drag||pressed||hold)return;
   AUDIO.unlock();e.preventDefault();
   const button=e.target.closest('[data-act]');
   if(button){
     const cmd=button.dataset.act;
     if(GAME.state.modal&&!$('overlay').contains(button))return;
     pressed={id:e.pointerId,cmd,button};
     if(cmd==='reset'&&!GAME.busy())startReset();
     svg.setPointerCapture(e.pointerId);return;
   }
   if(GAME.state.modal||GAME.state.isWon)return;
   const pt=getPoint(e),i=RENDERER.cellAt(pt,true);
   if(i<0)return;
   drag={id:e.pointerId,pt,action:GAME.action(i),seen:new Set([i])};
   svg.setPointerCapture(e.pointerId);GAME.apply(i,drag.action);
 }
 function move(e){
   if(pressed&&pressed.id===e.pointerId){
     if(!pressed.button.contains(document.elementFromPoint(e.clientX,e.clientY))){pressed=null;stopReset()}
     return;
   }
   if(!drag||e.pointerId!==drag.id||GAME.state.isWon)return;
   const pt=getPoint(e),a=drag.pt,dx=pt.x-a.x,dy=pt.y-a.y;
   const steps=Math.ceil(Math.hypot(dx,dy)/(RENDERER.pitch*.22));
   for(let j=1;j<=steps;j++){
     const idx=RENDERER.cellAt({x:a.x+dx*j/steps,y:a.y+dy*j/steps});
     if(idx>=0&&!drag.seen.has(idx)){
       drag.seen.add(idx);GAME.apply(idx,drag.action);if(GAME.state.isWon)break;
     }
   }
   drag.pt=pt;
 }
 function up(e){
   if(pressed&&e.pointerId===pressed.id){
     let {cmd,button}=pressed;pressed=null;
     const longEnough=hold&&performance.now()-hold.start>=CONFIG.hold;
     stopReset();
     if(button.contains(document.elementFromPoint(e.clientX,e.clientY))){
       if(cmd==='reset'){if(longEnough)GAME.reset()}
       else GAME.command(cmd);
     }
   }
   if(drag&&drag.id===e.pointerId){move(e);drag=null}
 }
 function keyboard(e){
   if(e.key==='Escape'&&GAME.state.modal){GAME.command('close');return}
   const el=e.target.closest?.('[data-act],[data-cell]');
   if(e.key==='Tab'&&GAME.state.modal){
     const nodes=Array.from($('overlay').querySelectorAll('[tabindex]'));
     let i=nodes.indexOf(document.activeElement);e.preventDefault();nodes[(i+nodes.length+(e.shiftKey?-1:1))%nodes.length].focus();return;
   }
   if(!el||e.repeat||drag||pressed||hold)return;
   if(el.dataset.cell!==undefined&&e.key.startsWith('Arrow')){
     const n=GAME.state.p.size,i=+el.dataset.cell;
     const d={ArrowLeft:i%n?-1:0,ArrowRight:i%n<n-1?1:0,ArrowUp:-n,ArrowDown:n}[e.key];
     $('tile'+(i+d))?.parentNode.focus();e.preventDefault();return;
   }
   if(e.key!=='Enter'&&e.key!==' ')return;
   AUDIO.unlock();e.preventDefault();
   const cmd=el.dataset.act;
   if(cmd==='reset'){if(!GAME.busy()){keyHold=true;startReset()}}
   else if(cmd)GAME.command(cmd);
   else GAME.apply(+el.dataset.cell,GAME.action(+el.dataset.cell));
 }
 function init(){
   svg.addEventListener('pointerdown',down);svg.addEventListener('pointermove',move);svg.addEventListener('pointerup',up);
   for(let type of ['lostpointercapture','pointercancel'])svg.addEventListener(type,e=>{if(drag?.id===e.pointerId||pressed?.id===e.pointerId)stop()});
   window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
   window.addEventListener('keydown',keyboard);
   window.addEventListener('keyup',e=>{if(keyHold&&[' ','Enter'].includes(e.key))stopReset()});
   window.addEventListener('resize',()=>{stop();RENDERER.layout(GAME.state);RENDERER.hintBook(GAME.state)});
   svg.addEventListener('contextmenu',e=>e.preventDefault());
   svg.addEventListener('click',e=>{if(e.detail===0&&e.target.closest('[data-act]'))GAME.command(e.target.closest('[data-act]').dataset.act)});
 }
 return {init};
})();
// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
 const {$}=RENDERER;
 function fx(id,cls){
   const el=$(id);el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls);
 }
 function burst(win=false){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const point=new DOMPoint(win?0:207,win?-5:228).matrixTransform($('stage').getCTM().inverse().multiply($(win?'field':'pet').getCTM()));
   const n=win?48:18;
   for(let i=0;i<n;i++){
     const a=2*Math.PI*(i+Math.random())/n,d=(win?253:42)+Math.random()*(win?180:94),x=Math.cos(a)*d,y=Math.sin(a)*d;
     const el=document.createElementNS($('app').namespaceURI,'rect');
     for(let [key,val] of Object.entries({x:point.x-6,y:point.y-6,width:12,height:win?20:12,rx:win?3:6,fill:CONFIG.colors[i%5]}))el.setAttribute(key,val);
     $('fx').append(el);el.style.transformBox='fill-box';el.style.transformOrigin='center';
     const motion=el.animate([{opacity:0,transform:'scale(.2)'},{offset:.18,opacity:1},{offset:.65,opacity:.97,transform:`translate(${x}px,${y-60}px) rotate(170deg)`},{opacity:0,transform:`translate(${1.13*x}px,${y+60}px) scale(.6) rotate(320deg)`}],{duration:win?1450:870,delay:Math.random()*190,easing:'ease-out',fill:'both'});
     motion.onfinish=()=>el.remove();
   }
 }
 function fox(){fx('eyes','blink');fx('wand','wiggle');AUDIO.play('fox')}
 function init(){setInterval(()=>{if(!document.hidden)fx('eyes','blink')},3850)}
 return {fox,burst,init};
})();
// 8. GAME
const GAME=(()=>{
 const R=RENDERER,E=ENGINE,key='littleFox.blockPainter.v1';
 let cache={},timer;
 const g={levelIndex:0,diff:'normal',playerMask:0,markMask:0,mode:'paint',isWon:false,revealed:false,cleared:new Set(),modal:'',page:0,tip:0,hint:-1};
 const busy=()=>g.isWon&&!g.revealed;
 function save(){
   cache.index=g.levelIndex;cache.muted=AUDIO.muted;cache.wins=Array.from(g.cleared);cache.diff=g.diff;
   if(g.levelIndex<50)cache.boards[g.levelIndex]=[g.playerMask,g.markMask];
   else cache.gen={index:g.levelIndex,p:g.p,board:[g.playerMask,g.markMask]};
   try{KPBStorage('block-painter').set(key,JSON.stringify(cache))}catch{}
 }
 function stats(){
   g.stats=E.inspect(g.playerMask,g.p,g.clues);
   g.stars=g.isWon?3:Math.min(2,Math.floor(3*E.popcount(g.playerMask&g.p.mask)/E.popcount(g.p.mask)));
 }
 function load(i,fresh=false){
   clearTimeout(timer);R.clearPrize();
   g.levelIndex=i;
   if(i>=50&&!(cache.gen&&cache.gen.index===i))cache.gen={index:i,p:makePicture(g.diff),board:[0,0]};
   g.p=i<50?PRESETS[i]:cache.gen.p;g.clues=E.getAllClues(g.p.mask,g.p.size);
   const saved=i<50?cache.boards[i]:cache.gen.board;
   const [on,marks]=!fresh&&Array.isArray(saved)?saved:[0,0],max=(1<<g.p.size**2)-1;
   if(i>=50)cache.gen.board=[on&max,marks&max&~on];
   g.playerMask=on&max;g.markMask=marks&max&~g.playerMask;
   g.isWon=g.revealed=E.isBoardWon(g.playerMask,g.p);g.mode='paint';g.tip=0;g.message=null;g.modal='';
   g.hint=i===0&&!g.playerMask&&!g.markMask?4:-1;
   stats();R.modal(g);R.layout(g);R.matrix(g);R.modes(g);R.hintBook(g);
   if(g.revealed)R.reveal(g);
   save();
 }
 function action(i){
   const bit=1<<i;
   return g.mode==='paint'?g.playerMask&bit?'erase':'paint':g.markMask&bit?'unmarkX':'markX';
 }
 function apply(i,op){
   if(g.isWon||g.modal||i<0||i>=g.p.size**2)return;
   const bit=1<<i,prev=g.stats.done,old=g.playerMask,marks=g.markMask;
   if(op==='paint'){g.playerMask|=bit;g.markMask&=~bit}
   if(op==='erase')g.playerMask&=~bit;
   if(op==='markX'&&!(g.playerMask&bit))g.markMask|=bit;
   if(op==='unmarkX')g.markMask&=~bit;
   if(old===g.playerMask&&marks===g.markMask)return;
   g.hint=-1;g.message=null;g.isWon=E.isBoardWon(g.playerMask,g.p);
   stats();R.update(g,i);R.hintBook(g);AUDIO.play(op);
   if(g.isWon){
     R.speech(g);g.cleared.add(g.levelIndex);
     R.wave(g);AUDIO.play('win');
     timer=setTimeout(()=>{g.revealed=true;R.reveal(g);EASTER_EGGS.fox();EASTER_EGGS.burst(true)},510+106*(g.p.size-1));
   }else{
     if(g.stats.done&~prev)AUDIO.play('line');
     if(E.popcount(g.playerMask)>=E.popcount(g.p.mask))g.message=['再看看數字，','點已塗的格子擦掉！'];
     R.speech(g);
   }
   save();
 }
 function reset(){
   if(busy()||g.modal)return;
   AUDIO.play('reset');load(g.levelIndex,true);
 }
 function hint(){
   if(g.isWon){command('help');return}
   const wrong=g.playerMask&~g.p.mask;
   let left=wrong||g.p.mask&~g.playerMask;
   g.hint=31-Math.clz32(left&-left);g.mode='paint';
   g.message=wrong?['點一下亮亮的格子，','擦掉這一格吧！']:['點一下亮亮的格子，','把它塗上顏色吧！'];
   R.prompt(g);R.speech(g);R.modes(g);R.hintBook(g);AUDIO.play('hint');
 }
 function album(){g.modal='album';g.page=Math.min(4,Math.floor(g.levelIndex/10));R.modal(g)}
 function paintDiffs(){document.querySelectorAll('#diffs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.diff===g.diff)))}
 function mountDiffs(){
   const bar=document.createElement('div');
   bar.id='diffs';bar.setAttribute('role','group');bar.setAttribute('aria-label','隨機出題難度');
   bar.innerHTML=Object.keys(DIFFS).map(k=>`<button type="button" data-diff="${k}">${DIFFS[k].label}</button>`).join('');
   bar.addEventListener('click',e=>{
     const d=e.target.dataset?.diff;if(!d||busy())return;
     g.diff=d;cache.gen=null;AUDIO.play('mode');load(Math.max(g.levelIndex+1,50),true);paintDiffs();
   });
   document.body.appendChild(bar);paintDiffs();
 }
 function command(cmd){
   if(busy())return;
   if(cmd==='sound'){AUDIO.mute(!AUDIO.muted);R.utility(g);save();AUDIO.play('mode');return}
   if(cmd==='fox'){
     EASTER_EGGS.fox();if(g.revealed){EASTER_EGGS.burst();return}
     g.tip=(g.tip+1)%CONFIG.tips.length;g.message=null;g.hint=-1;R.prompt(g);R.hintBook(g);R.speech(g);return;
   }
   if(cmd==='palette'){AUDIO.play('fox');EASTER_EGGS.burst();return}
   if(cmd==='hint'){hint();return}
   if(cmd==='replay'){reset();return}
   if(cmd==='reset')return;
   AUDIO.play('mode');
   if(cmd==='mark'||cmd==='paint'){
     if(g.isWon)return;
     g.mode=cmd;g.message=cmd==='mark'?CONFIG.tips[2]:null;
     g.hint=-1;
     R.prompt(g);R.hintBook(g);R.speech(g);R.modes(g);
   }else if(cmd==='album')album();
   else if(cmd==='next'){
     const next=g.levelIndex+1;load(next,next<50&&cache.boards[next]?.[0]===PRESETS[next].mask);
   }else if(cmd==='close'){g.modal='';R.modal(g)}
   else if(cmd==='help'){g.modal='help';R.modal(g)}
   else if(cmd.startsWith('page')){g.page=Number(cmd.slice(4));R.modal(g)}
   else if(cmd.startsWith('level')){
     const idx=Number(cmd.slice(5));load(idx,g.cleared.has(idx)&&cache.boards[idx]?.[0]===PRESETS[idx].mask);
   }
 }
 function init(){
   try{cache=JSON.parse(KPBStorage('block-painter').get(key))||{}}catch{}
   if(typeof cache!=='object'||Array.isArray(cache))cache={};
   if(!Array.isArray(cache.boards))cache.boards=[];
   if(Array.isArray(cache.wins))g.cleared=new Set(cache.wins.filter(v=>Number.isInteger(v)&&v>=0&&v<50));
   if(DIFFS[cache.diff])g.diff=cache.diff;
   AUDIO.mute(!!cache.muted);R.fox();load(Number.isInteger(cache.index)&&cache.index>=0&&(PRESETS[cache.index]||cache.gen?.index===cache.index)?cache.index:0);
   INPUT.init();EASTER_EGGS.init();mountDiffs();
 }
 return {state:g,init,apply,command,action,reset,busy};
})();
// 9. SELF_CHECK
const SELF_CHECK=(()=>{
 const seen=new Set();let ok=0;
 console.assert(PRESETS.length===50,'Level count');
 for(let [i,p] of PRESETS.entries()){
   const k=ENGINE.canonical(p.mask,p.size);
   const valid=p.id===i+1&&p.size===(i<10?3:i<26?4:5)&&Number.isInteger(p.mask)&&p.mask>0&&p.mask<(1<<p.size**2);
   const unique=!seen.has(k),single=ENGINE.solveCount(ENGINE.getAllClues(p.mask,p.size),p.size,2)===1;
   console.assert(valid,'Invalid level',p.id);
   console.assert(unique,'D4 duplicate',p.id);
   console.assert(single,'Expected unique solution',p.id);
   if(valid&&unique&&single)ok++;
   seen.add(k);
 }
 for(const d of Object.keys(DIFFS))for(let k=0;k<10;k++){
   const p=makePicture(d);
   console.assert(p.size===DIFFS[d].size&&ENGINE.solveCount(ENGINE.getAllClues(p.mask,p.size),p.size,2)===1,'Generated picture not unique',d);
 }
 return ok===50;
})();
GAME.init();
