'use strict';
// 1. CONFIG
const CONFIG = {
  bg:'#FFF9EE',sand:'#F4EDE0',mint:'#58B09C',amber:'#F4B942',red:'#E86A58',ink:'#2F3542',grey:'#9AA0A6',
  colors:['#E86A58','#4A8FE7','#F4B942','#58B09C','#9B89C9'],HIT_PAD:14,hold:800,
  tips:[['看旁邊的數字，','把方塊塗出圖案吧！'],['數字 3 就是要','連著塗滿三格喔！'],['不塗的地方可以','先打叉記起來！'],['兩個數字中間，','至少要空一格喔！'],['手指輕輕滑過，','一次塗好幾格！'],['想擦掉顏色嗎？','再點一次就好囉！']],
  sounds:{paint:['sine',[440,554],75,.15],erase:['sine',[360,260],70,.11],markX:['triangle',[320],55,.1],unmarkX:['triangle',[320],55,.1],mode:['triangle',[523],80,.12],line:['sine',[659,880],160,.14],hint:['sine',[587,784],180,.12],reset:['sine',[440,330,220],260,.14],fox:['triangle',[620,930],120,.12]}
};
// 2. GENERATOR — endless random pictures with exactly one solution.
const DIFFS={easy:{label:'簡單',size:3},normal:{label:'普通',size:4},hard:{label:'困難',size:5}};
const FALLBACK={3:{size:3,mask:186,color:'#E86A58'},4:{size:4,mask:26358,color:'#E86A58'},5:{size:5,mask:4685802,color:'#E86A58'}};
function makePicture(diff){
 const size=DIFFS[diff].size,cells=size*size;
 for(let t=0;t<3000;t++){
  let mask=0;
  for(let i=0;i<cells;i++)if(Math.random()<.55)mask|=1<<i;
  const filled=ENGINE.popcount(mask);
  if(filled<cells*.3||filled>cells*.75)continue;
  if(ENGINE.solveCount(ENGINE.getAllClues(mask,size),size,2)===1)
   return {size,color:CONFIG.colors[Math.floor(Math.random()*CONFIG.colors.length)],mask};
 }
 return {...FALLBACK[size]}; // shortcut: 3000 tries never failed in testing; fallback only avoids a blank board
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
   const label=`第 ${g.levelIndex+1} 關`,size=p.size+'×'+p.size+' 圖案';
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
   const lines=g.revealed?['完成啦！','新圖案完成！']:g.message||CONFIG.tips[g.tip];
   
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
   const C=p.color,D='#623f35';
   const b=(x,y,w,h,r=5,c=C)=>box(x,y,w,h,r,c),o=(x,y,r,c=C)=>disk(x,y,r,c);
   const line=(d,c=D,w=3)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
   const pair=(x,y,r,c=C)=>o(-x,y,r,c)+o(x,y,r,c);
   const smile=(x=0,y=0,sc=1)=>group(x,y,pair(10,-1,2.6,D)+pair(15,4,2.7,'#ffad92')+line('M-4 3Q0 8 4 3',D,1.9),sc);
   const n=p.size,u=84/n;let html='';
   for(let i=0;i<n*n;i++)if(p.mask>>i&1)html+=b((i%n-(n-1)/2)*u,(Math.floor(i/n)-(n-1)/2)*u,u-2,u-2,3);
   return html+smile(0,0,.9);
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
     html+=txt(0,y+78,'我的畫冊',44,'#d65c49')+txt(0,y+126,'已完成 '+g.cleared.size,26,brown);
     const step=portrait?134:175,start=Math.max(0,g.page-2);
     seq(5).forEach(i=>{
       const pg=start+i,selected=g.page===pg,lab=(pg*10+1)+'–'+(pg*10+10);
       html+=btn('page'+pg,'第 '+lab+' 關',(i-2)*step,y+191,step-14,60,box(0,0,step-14,60,30,selected?'url(#red)':'#f1e7d7')+txt(0,10,lab,28,selected?'white':brown,'class="n"'),4);
     });
     let cols=portrait?3:5,dx=portrait?214:179,dy=portrait?162:195;
     seq(10).forEach(j=>{
       let idx=g.page*10+j,pic=g.pics?.[idx],ok=g.cleared.has(idx),active=g.levelIndex===idx,x=portrait&&j===9?0:(j%cols-(cols-1)/2)*dx,y0=y+(portrait?319:343)+Math.floor(j/cols)*dy;
       let tile=box(0,0,dx-19,dy-18,24,active?'#fff1d4':'#fffefa',active?honey:'#e3d4c0',active?5:2.5);
       if(ok&&pic)tile+=group(0,-15,art(pic),portrait?.96:1.15)+txt(0,dy/2-33,String(idx+1),22,brown);
       else tile+=txt(0,4,idx+1,48,active?'#cf5846':ink,'class="n"')+txt(0,45,(pic?.size||DIFFS[g.diff].size)+'×'+(pic?.size||DIFFS[g.diff].size),23,brown);
       html+=btn('level'+idx,'第 '+(idx+1)+' 關'+(ok?'，已完成':''),x,y0,dx-19,dy-18,tile,6);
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
   cache.pics=cache.pics||{};
   cache.pics[g.levelIndex]={...g.p,board:[g.playerMask,g.markMask]};
   try{KPBStorage('block-painter').set(key,JSON.stringify(cache))}catch{}
 }
 function stats(){
   g.stats=E.inspect(g.playerMask,g.p,g.clues);
   g.stars=g.isWon?3:Math.min(2,Math.floor(3*E.popcount(g.playerMask&g.p.mask)/E.popcount(g.p.mask)));
 }
 function load(i,fresh=false){
   clearTimeout(timer);R.clearPrize();
   g.levelIndex=i;
   cache.pics=cache.pics||{};
   if(!cache.pics[i])cache.pics[i]={...makePicture(g.diff),board:[0,0]};
   g.p=cache.pics[i];g.clues=E.getAllClues(g.p.mask,g.p.size);
   const saved=cache.pics[i].board;
   const [on,marks]=!fresh&&Array.isArray(saved)?saved:[0,0],max=(1<<g.p.size**2)-1;
   cache.pics[i].board=[on&max,marks&max&~on];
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
 function album(){g.modal='album';g.page=Math.floor(g.levelIndex/10);g.pics=cache.pics;R.modal(g)}
 function paintDiffs(){document.querySelectorAll('#diffs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.diff===g.diff)))}
 function mountDiffs(){
   const bar=document.createElement('div');
   bar.id='diffs';bar.setAttribute('role','group');bar.setAttribute('aria-label','隨機出題難度');
   bar.innerHTML=Object.keys(DIFFS).map(k=>`<button type="button" data-diff="${k}">${DIFFS[k].label}</button>`).join('');
   bar.addEventListener('click',e=>{
     const d=e.target.dataset?.diff;if(!d||busy())return;
     g.diff=d;cache.pics=cache.pics||{};delete cache.pics[g.levelIndex+1];AUDIO.play('mode');load(g.levelIndex+1,true);paintDiffs();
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
     const next=g.levelIndex+1;load(next,g.cleared.has(next));
   }else if(cmd==='close'){g.modal='';R.modal(g)}
   else if(cmd==='help'){g.modal='help';R.modal(g)}
   else if(cmd.startsWith('page')){g.page=Number(cmd.slice(4));R.modal(g)}
   else if(cmd.startsWith('level')){
     const idx=Number(cmd.slice(5));load(idx,g.cleared.has(idx));
   }
 }
 function init(){
   try{cache=JSON.parse(KPBStorage('block-painter').get(key))||{}}catch{}
   if(typeof cache!=='object'||Array.isArray(cache))cache={};
   if(!cache.pics||typeof cache.pics!=='object')cache.pics={};
   if(Array.isArray(cache.wins))g.cleared=new Set(cache.wins.filter(v=>Number.isInteger(v)&&v>=0));
   if(DIFFS[cache.diff])g.diff=cache.diff;
   AUDIO.mute(!!cache.muted);R.fox();load(Number.isInteger(cache.index)&&cache.index>=0?cache.index:0);
   INPUT.init();EASTER_EGGS.init();mountDiffs();
 }
 return {state:g,init,apply,command,action,reset,busy};
})();
// 9. SELF_CHECK
const SELF_CHECK=(()=>{
 let ok=0;
 for(const d of Object.keys(DIFFS))for(let k=0;k<10;k++){
   const p=makePicture(d);
   const single=p.size===DIFFS[d].size&&ENGINE.solveCount(ENGINE.getAllClues(p.mask,p.size),p.size,2)===1;
   console.assert(single,'Generated picture not unique',d);
   if(single)ok++;
 }
 for(const p of Object.values(FALLBACK))
   console.assert(ENGINE.solveCount(ENGINE.getAllClues(p.mask,p.size),p.size,2)===1,'Fallback picture not unique',p.size);
 return ok===30;
})();
GAME.init();
