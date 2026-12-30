'use strict';
const $=id=>document.getElementById(id),svg=$('game'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)];
const el=(name,attrs={})=>{const g=document.createElementNS(svg.namespaceURI,name);for(const k in attrs)g.setAttribute(k,attrs[k]);return g};
const place=(g,x,y,s=1)=>g.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
function mix(a){for(let k=a.length-1;k>0;k--){let j=rand(k+1);[a[k],a[j]]=[a[j],a[k]]}return a}
const paint=[['#94CBB0','#ef765d','紅'],['#F3DE8A','#79bddf','藍'],['#F2B89B','#f2b33b','黃'],['#C7B6E2','#ac8ed3','紫']];
function box(p,i,j){
 const c=p.c,x=Math.min(i%c,j%c),y=Math.floor(Math.min(i,j)/c);
 const w=Math.abs(i%c-j%c)+1,h=Math.abs(Math.floor(i/c)-Math.floor(j/c))+1;
 let mask=0;const cells=[];
 for(let r=y;r<y+h;r++)for(let k=x;k<x+w;k++){const u=r*c+k;mask|=1<<u;cells.push(u)}
 return {x,y,w,h,mask,cells};
}
const modes=[[3,4,3],[4,4,4],[4,6,6]].map(([r,c,a])=>{
 const n=r*c,p={r,c,a,n,full:(1<<n)-1,byCell:Array.from({length:n},()=>[])};
 for(let i=0;i<n;i++)for(let w=1;w<=c;w++){
  const h=a/w;
  if(!Number.isInteger(h)||i%c+w>c||Math.floor(i/c)+h>r)continue;
  const b=box(p,i,i+(h-1)*c+w-1);for(const j of b.cells)p.byCell[j].push(b);
 }
 return p;
});
function partition(p,sheep=null,limit=2,shuffle=false){
 const found=[],path=[];
 function walk(mask){
  if(mask===p.full){found.push(path.slice());return}
  const available=p.full^mask,first=31-Math.clz32(available&-available);
  const options=p.byCell[first];
  for(const b of shuffle?mix(options.slice()):options){
   if(mask&b.mask)continue;
   if(sheep&&sheep.filter(i=>b.mask&(1<<i)).length!==1)continue;
   path.push(b);walk(mask|b.mask);path.pop();
   if(found.length>=limit)return;
  }
 }
 walk(0);return found;
}
const recent=[];
const signature=(p,s)=>p.a+'|'+s.join(',');
function generate(p,history=recent){
 for(;;){
  const pieces=partition(p,null,1,true)[0],sheep=pieces.map(b=>pick(b.cells)).sort((a,b)=>a-b);
  if(history.includes(signature(p,sheep)))continue;
  const answers=partition(p,sheep);if(answers.length===1)return {p,sheep,solution:answers[0]};
 }
}
function tribute(){
 const p=modes[1],sheep=[0,3,10,15],answers=partition(p,sheep);
 if(answers.length!==1||answers[0].map(b=>b.mask).join()!=[51,204,3840,61440].join())throw Error('參考題驗證失敗');
 return {p,sheep,solution:answers[0]};
}
function verify(t){
 const {p,sheep,solution}=t;
 return p.n===p.a*4&&solution.length===4&&solution.reduce((m,b)=>m|b.mask,0)===p.full&&solution.every(b=>b.cells.length===p.a&&sheep.filter(i=>b.cells.includes(i)).length===1)&&partition(p,sheep).length===1;
}
function SELF_CHECK(){
 if(!verify(tribute()))throw Error('牧場檢查失敗');
 for(const p of modes)for(let n=0;n<10;n++)if(!verify(generate(p,[])))throw Error('牧場題目驗證失敗');
 console.info('SELF_CHECK PASS · 參考題及三種難度各 10 題，皆為唯一解');
}
const C=150;
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('sheep-fair-pasture');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=DIFF_NAMES[mode];$('diffLabel').textContent=name;$('diffPlaque').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
let game,mode=readDiff(),won=false,placed=[],anchor=-1,ghost=null,tip=null,view,hold=null,pointer=null,ctx,muted=false,messageTimer;
function woodFrame(w,h){
 const layer=(pad,fill,stroke='none',sw=0,y=0)=>`<rect x="${-pad}" y="${-pad+y}" width="${w+pad*2}" height="${h+pad*2}" rx="${Math.max(12,pad*.84)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 $('frame').innerHTML=`<g filter="url(#drop)">
 ${layer(36,'#a3784c','#77482a',3,7)}${layer(36,'url(#wood)','#8b5d38',2.6)}
 ${layer(32,'url(#grain)','#f1d1a1',2.3)}
 <path d="M-26-27L-5-5M${w+27}-27L${w+5}-5M-26 ${h+27}L-4 ${h+4}M${w+27} ${h+27}L${w+4} ${h+4}" fill="none" stroke="#a37449" stroke-width="2.6"/>
 ${layer(9,'#7e5835','#986742',3)}${layer(2,'#8baa64','#6d804b',2)}
 </g>`;
}
function drawRule(){
 const a=game.p.a,width=211+a*23;
 const nx=a===4?2:3,ny=a===3?1:2,d=ny===1?59:52,sw=d*nx,sh=d*ny;
 let demo=`<rect x="${-sw/2-9}" y="${-sh/2-9}" width="${sw+18}" height="${sh+18}" rx="16" fill="#f4e7c7" stroke="#e2c9a7" stroke-width="2"/>`;
 for(let i=0;i<a;i++)demo+=`<rect x="${(i%nx-nx/2)*d+2}" y="${(Math.floor(i/nx)-ny/2)*d+2}" width="${d-4}" height="${d-4}" rx="7" fill="#c3d98f"/>`;
 demo+=`<rect x="${-sw/2}" y="${-sh/2}" width="${sw}" height="${sh}" rx="9" fill="none" stroke="#bc833e" stroke-width="3.8" stroke-dasharray="8 8"/>`;
 demo+=`<use href="#lamb" color="#ef765d" transform="translate(${(d-sw)/2} ${(d-sh)/2}) scale(-.31 .31)"/>`;
 $('sample').innerHTML=demo;
 const st=$('fing').style;
 st.setProperty('--sx',(d-sw)/2+'px');st.setProperty('--sy',(d-sh)/2+'px');
 st.setProperty('--ex',(sw-d)/2+'px');st.setProperty('--ey',(sh-d)/2+'px');
 let s=`<g filter="url(#cut)"><rect x="${-width/2}" y="-38" width="${width}" height="76" rx="19" stroke="#94633d" stroke-width="2.6" fill="url(#wood)"/>
 <rect x="${-width/2+9}" y="-29" width="${width-18}" height="58" rx="14" fill="url(#tag)" stroke="#b58353" stroke-width="2.2"/>
 <text x="${a*11.5+7}" y="11" style="font-size:32px">每隻 ${a} 格</text>`;
 for(let i=0;i<a;i++)s+=`<rect x="${-width/2+24+i*23}" y="-9" width="18" height="18" rx="4" stroke="#729149" stroke-width="2.2" fill="url(#lawn)"/>`;
 $('rule').innerHTML=s+'</g>';
}
function draw(){
 const {p,sheep}=game;
 woodFrame(p.c*C,p.r*C);drawRule();
 let ground='',animals='',cells='';
 for(let i=0;i<p.n;i++){
  const x=i%p.c*C,y=Math.floor(i/p.c)*C,k=sheep.indexOf(i);
  ground+=`<g transform="translate(${x} ${y})">
  <rect x="2" y="3" width="146" height="145" rx="12" fill="url(#lawn)"/>
  <rect x="2" y="3" width="146" height="145" rx="12" fill="${i%3===0?'#ffef8d':'#a6c987'}" opacity="${.08+rand(18)*.01}"/>
  <path d="M5 36V15Q5 6 16 6H131Q141 6 143 11" stroke="#e0eeaf" stroke-width="4" opacity=".53" fill="none"/>
  <use href="#sprig" color="#8eac55" opacity=".68" transform="translate(${27+rand(25)} ${28+rand(86)}) rotate(${rand(31)-15}) scale(.85)"/>
  <use href="#sprig" color="#fbf2b2" opacity=".68" transform="translate(${93+rand(33)} ${32+rand(76)}) scale(.61)"/>`;
  if(k<0&&i%3!==0)ground+=`<use href="#${i%2?'clover':'flower'}" transform="translate(${65+rand(47)} ${25+rand(88)}) rotate(${rand(32)-16}) scale(${.82+rand(30)/100})"/>`;
  ground+='</g>';
  if(k>=0){
   const dir=i%p.c<p.c/2?-1:1;
   animals+=`<g transform="translate(${x+75} ${y+74}) scale(${dir*.74} .74)" color="${paint[k][1]}"><ellipse cy="58" rx="57" ry="8" opacity=".2" fill="#614425"/><g id="sheep${k}" filter="url(#cut)"><g filter="url(#sticker)"><use href="#lamb"/></g></g></g>`;
  }
  cells+=`<rect class="cell" role="button" tabindex="0" data-i="${i}" aria-label="第 ${Math.floor(i/p.c)+1} 排第 ${i%p.c+1} 格${k<0?'草地':paint[k][2]+'色蝴蝶結小羊'}" x="${x}" y="${y}" width="150" height="150" rx="6"/>`;
 }
 $('ground').innerHTML=ground;$('animals').innerHTML=animals;$('cells').innerHTML=cells;
}
function fence(b,k){
 const group=el('g',{'data-yard':b.mask}),w=b.w*C-31,h=b.h*C-31;
 const boards=[],posts=[];
 const line=(x,y,X,Y)=>{
  const d=`M${x} ${y}L${X} ${Y}`;
  boards.push(`<path d="${d}" stroke="#825331" stroke-width="8"/><path d="${d}" stroke="#e0ac77" stroke-width="4.7"/>`);
 };
 for(const y of [0,h]){
  line(0,y-5,w,y-5);line(0,y+6,w,y+6);
  for(let j=0;j<=b.w*3;j++)posts.push(`<use href="#picket" x="${j*w/(b.w*3)}" y="${y}"/>`);
 }
 for(const x of [0,w]){
  line(x,0,x,h);
  const n=Math.round(h/46);
  for(let j=1;j<n;j++)posts.push(`<use href="#picket" x="${x}" y="${j*h/n}"/>`);
 }
 let tiles='';
 for(let r=0;r<b.h;r++)for(let c=0;c<b.w;c++)tiles+=`<rect x="${c*C+2}" y="${r*C+2}" width="146" height="146" rx="12" fill="${paint[k][0]}" opacity=".61"/>`;
 group.innerHTML=`<g transform="translate(${b.x*C} ${b.y*C})">
 <rect x="3" y="3" width="${w+25}" height="${h+25}" rx="15" fill="${paint[k][0]}" opacity=".31"/>
 ${tiles}<rect x="5" y="5" width="${w+21}" height="${h+21}" rx="12" stroke="#fffde7" stroke-width="5.5" fill="none" opacity=".8"/>
 <g transform="translate(15.5 15.5)" filter="url(#cut)">${boards.join('')}${posts.join('')}</g></g>`;
 $('yards').appendChild(group);animate(group,[{transform:'translateY(-13px)',opacity:.1},{transform:'translateY(3px)',opacity:1},{transform:'translateY(0px)'}],260);
 return group;
}
function resize(){
 const width=svg.clientWidth,height=svg.clientHeight,s=Math.min(width/1600,height/900),W=width/s,H=height/s;
 const top=450-H/2,{r,c}=game.p,bw=c*C,bh=r*C,hard=c===6,portrait=width/height<1.16;
 $('phoneGuide').setAttribute('visibility','hidden');
 let bs,cy;
 if(!portrait){
  const extra=Math.min(165,(H-900)/2),side=Math.min(W/2,986),left=800-side+(hard?189:233),right=800+side-(hard?194:218);
  const hs=hard?.77:.93;
  place($('header'),left,92-extra*.75,hs);
  place($('controls'),right,105-extra*.75);
  place($('guide'),left,454,hard?.91:1);
  place($('extras'),left,763+extra*.5,1.1);
  place($('helper'),right,345+extra*.1,hard?.96:1.03);
  place($('speechBox'),0,0);place($('mascot'),0,247);place($('progress'),0,457);
  place($('next'),left,483,1.15);
  bs=Math.min((hard?798:c===4&&r===3?655:615)/bw+(side-800)*1.05/bw,(619+extra*1.44)/bh);
  cy=hard||r===3?488:511;
  place($('rule'),800,cy-bh*bs/2-40,1.05);
  $('guide').style.visibility='visible';
 }else{
  const high=H>2290,compact=H<1880,hs=high?2:compact?1.32:1.71,cs=high?2.13:compact?1.40:1.76;
  place($('header'),high?485:451,top+69*hs,hs);
  place($('controls'),high?1250:1206,top+87*cs,cs);
  place($('extras'),high?1250:1206,top+249*cs,cs*1.06);
  $('guide').style.visibility='hidden';
  const head=high?782:compact?495:605,remain=H-head,foot=Math.min(761,remain*.30);
  bs=Math.min(1460/(bw+72),(remain-foot-32)/(bh+82));
  cy=top+head+(remain-foot)/2;
  place($('rule'),800,cy-bh*bs/2-35*bs,Math.min(2.36,Math.max(1.24,bs*.98)));
  const gap=cy-(bh/2+35)*bs-40*Math.min(2.36,Math.max(1.24,bs*.98))-(top+295*cs);
  if(gap>=159){
   $('phoneGuide').setAttribute('visibility','visible');place($('phoneGuide'),800,top+295*cs+gap*.47+18,Math.min(gap/159,1.22));
  }
  const k=Math.min(1.94,foot/410),y=cy+(bh/2+36)*bs+foot/2+Math.max(0,remain-foot-(bh+72)*bs)*.19;
  place($('helper'),800,y,k);
  place($('mascot'),-183,-28,.86);place($('speechBox'),161,-94,1.08);
  place($('progress'),161,won?24:67,1.1);
  place($('next'),800+161*k,y+131*k,k*1.09);
 }
 const x=800-bw*bs/2,y=cy-bh*bs/2;
 place($('tray'),x,y,bs);view={x,y,bs,bw,bh,portrait};
}
function animate(node,frames,duration=300,delay=0){
 if(!node?.animate||calm)return null;
 return node.animate(frames,{duration,delay,easing:'ease-out'});
}
function bob(node){animate(node,[{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],360)}
function say(text='每人分一樣大！',duration=0){
 clearTimeout(messageTimer);$('speech').style.fontSize=(text.length>9?'24px':text.length===9?'27px':'30px');$('speech').textContent=text;
 if(duration){$('live').textContent=text;messageTimer=setTimeout(()=>say(),duration)}
}
function vanish(node){
 if(!node)return;
 const a=animate(node,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-13px)'}],200);
 if(a)a.onfinish=()=>node.remove();else node.remove();
}
function outline(b,conflict=false){
 const w=C*b.w-18,h=C*b.h-18,clr=conflict?'#c97645':'#cd8521';
 const d=`x="${b.x*C+9}" y="${b.y*C+9}" width="${w}" height="${h}" rx="14" fill="none"`;
 return `<rect ${d} stroke-width="10" stroke="#fff6be" opacity=".83"/><rect ${d} class="dash" stroke="${clr}" stroke-width="5.2" stroke-dasharray="11 9"/>`;
}
function preview(b){
 if(ghost===b.mask)return;
 ghost=b.mask;
 const n=b.cells.length,x=b.x*C,y=b.y*C,w=b.w*C,h=b.h*C;
 const conflict=placed.some(t=>t.b.mask&b.mask);
 const cx=Math.max(45,Math.min(view.bw-45,x+w-37)),cy=y+12;
 $('selection').innerHTML=`<g><rect x="${x+7}" y="${y+7}" width="${w-14}" height="${h-14}" rx="16" fill="#ffeda0" opacity=".21"/>${outline(b,conflict)}
 <g transform="translate(${cx} ${cy})" filter="url(#cut)"><rect x="-42" y="-21" width="84" height="42" rx="21" fill="url(#honey)" stroke="#be782e" stroke-width="3"/><text y="9" style="font-size:25px">${n} 格</text></g></g>`;
}
function clearSelection(){
 ghost=null;anchor=-1;$('selection').replaceChildren();
}
function clearTip(){tip=null;$('tips').replaceChildren()}
function hint(){
 if(won){bob($('next').querySelector('.tap'));return}
 clearSelection();
 const wrong=placed.find(t=>!game.solution.some(b=>b.mask===t.b.mask));
 tip=wrong?wrong.b:game.solution.find(b=>!placed.some(t=>t.b.mask===b.mask));
 if(!tip)return;
 $('tips').innerHTML=`<g id="hintBox">${outline(tip,!!wrong)}</g>`;
 if(wrong){bob(wrong.node);say('點這個圍欄重分喔！',3600)}else say('試著圈這一塊！',2900);
 tone(720,.22,.065);
}
function check(){
 $('count').textContent='已分 '+placed.length+' / 4';$('live').textContent=$('count').textContent;
 const mask=placed.reduce((m,t)=>m|t.b.mask,0);
 Array.from($('cells').children).forEach((cell,i)=>{const taken=!!(mask&(1<<i));cell.classList.toggle('taken',taken);cell.setAttribute('aria-pressed',String(taken))});
 if(placed.length===4&&mask===game.p.full){
  won=true;svg.classList.add('won');clearTip();say('分好啦，好公平！');$('live').textContent=$('speech').textContent;
  document.querySelectorAll('.star').forEach((s,i)=>animate(s,[{transform:'scale(.72)'},{transform:'scale(1.24)'},{transform:'scale(1)'}],470,i*105));
  bob($('hop'));resize();fanfare();celebrate();
 }
}
function accept(b){
 clearTip();anchor=-1;ghost=null;
 const contains=game.sheep.filter(i=>b.mask&(1<<i)),overlap=placed.some(t=>b.mask&t.b.mask);
 if(overlap||b.cells.length!==game.p.a||contains.length!==1){
  say(overlap?'這裡已經分好囉！':!contains.length?'要圈進一隻羊喔！':`要剛好 ${game.p.a} 格喔！`,2100);
  boop();vanish($('selection').firstElementChild);return;
 }
 clearSelection();say();
 const k=game.sheep.indexOf(contains[0]);
 placed.push({b,k,node:fence(b,k)});bob($('sheep'+k));snap();check();
}
function lift(t){
 if(!t)return;
 clearTip();clearSelection();say();
 placed.splice(placed.indexOf(t),1);vanish(t.node);
 tone(370,.21,.09,0,'sine',770);bob($('sheep'+t.k));check();
}
function tap(i){
 if(won)return;
 const t=placed.find(t=>t.b.mask&(1<<i));
 if(t){lift(t);return}
 if(i===anchor){clearSelection();return}
 if(anchor<0){anchor=i;preview(box(game.p,i,i));rustle();return}
 const b=box(game.p,anchor,i);preview(b);accept(b);
}
function reset(){
 cancelHold();placed=[];won=false;svg.classList.remove('won');
 clearTip();clearSelection();say();$('yards').replaceChildren();$('party').replaceChildren();
 document.querySelectorAll('.star').forEach(s=>s.getAnimations?.().forEach(a=>a.cancel()));
 resize();check();
}
function fresh(k){
 mode=k;game=(!recent.length&&k===1)?tribute():generate(modes[k]);
 recent.push(signature(game.p,game.sheep));if(recent.length>20)recent.shift();
 paintDiff();
 draw();reset();
}
function celebrate(){
 if(calm)return;
 for(let i=0;i<48;i++){
  const node=el('g'),x=800+(Math.random()-.5)*view.bw*view.bs,y=view.y+view.bh*view.bs*.66;
  const rise=(280+rand(350))*view.bs,side=(Math.random()-.5)*460*view.bs,sz=(.45+Math.random()*.62)*view.bs;
  node.innerHTML=pick(['<use href="#clover"/>','<use href="#daisy"/>',`<rect x="-6" y="-9" width="12" height="18" rx="3" fill="${pick(paint)[1]}"/>`]);
  $('party').appendChild(node);
  const start=performance.now()+rand(250);
  function step(now){
   if(!node.isConnected)return;
   const t=Math.max(0,(now-start)/1650);
   if(t>=1){node.remove();return}
   node.setAttribute('transform',`translate(${x+side*t} ${y-rise*(3.6*t-4.1*t*t)}) rotate(${i*31+t*384}) scale(${sz})`);
   node.setAttribute('opacity',Math.min(t*15,1,4-t*4));requestAnimationFrame(step);
  }
  step(start);
 }
}
function unlock(){
 if(muted)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!ctx)ctx=new Audio();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
}
function tone(freq,duration,vol,delay=0,type='sine',end=freq){
 if(!ctx||muted)return;
 const now=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(end,now+duration);
 gain.gain.setValueAtTime(.00001,now);gain.gain.exponentialRampToValueAtTime(vol,now+.006);
 gain.gain.exponentialRampToValueAtTime(.00001,now+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+duration+.01);
 osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
function clickSound(){tone(590,.072,.115,0,'triangle',170);tone(1030,.046,.072,.032,'sine',550)}
function boop(){tone(300,.23,.115,0,'sine',155)}
function chime(){tone(990,.5,.074,.045);tone(1485,.43,.041,.093)}
function fanfare(){[660,880,1100,1320].forEach((f,i)=>{tone(f,.62,.085,.19+i*.115);tone(2.01*f,.3,.02,.19+i*.115)})}
function toggleAudio(){
 muted=!muted;$('audio').setAttribute('aria-pressed',String(!muted));
 $('waves').style.display=muted?'none':'';$('mute').setAttribute('display',muted?'inline':'none');
 if(!muted){unlock();chime()}
}
function cancelHold(){
 if(hold){cancelAnimationFrame(hold.raf);clearTimeout(hold.timer)}
 hold=null;$('ring').setAttribute('visibility','hidden');
}
function resetNow(){
 if(!hold)return;
 reset();tone(420,.18,.09,0,'sine',740);
}
function beginHold(){
 if(hold)return;
 const then=performance.now(),ring=$('ring'),length=Math.PI*108;
 hold={then,timer:setTimeout(resetNow,800)};
 const frame=()=>{
  if(!hold)return;
  const t=Math.min(1,(performance.now()-then)/800);
  ring.setAttribute('stroke-dasharray',(t*length)+' '+length);
  ring.setAttribute('visibility',t>0?'visible':'hidden');
  hold.raf=requestAnimationFrame(frame);
 };
 frame();
}
function snap(){
 tone(510,.12,.13,0,'triangle',290);tone(750,.15,.12,.065,'triangle',410);
 tone(880,.32,.068,.12);tone(1320,.28,.14,.139);
}
let lastNoise=-1;
function rustle(){
 if(!ctx||muted||ctx.currentTime-lastNoise<.065)return;
 lastNoise=ctx.currentTime;
 const n=Math.ceil(ctx.sampleRate*.14),a=ctx.createBuffer(1,n,ctx.sampleRate),v=a.getChannelData(0);
 for(let i=0;i<n;i++)v[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n)*.046;
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
 source.buffer=a;filter.type='bandpass';filter.frequency.value=1400+rand(400);source.connect(filter);filter.connect(ctx.destination);
 source.onended=()=>{source.disconnect();filter.disconnect()};source.start();
}
function dispatch(target){
 if(target.id==='diffPlaque'){window.KPBDiffPicker?.open()}else if(target.id==='hint')hint();
 else if(target.id==='audio')toggleAudio();
 else if(target.id==='fresh'||(won&&target.id==='next')){clickSound();fresh(mode)}
 else if(target.hasAttribute('data-i'))tap(+target.dataset.i);
}
function point(e){
 const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 return pt.matrixTransform(svg.getScreenCTM().inverse());
}
function cellAt(pt,grace=0){
 const x=(pt.x-view.x)/view.bs,y=(pt.y-view.y)/view.bs;
 if(x< -grace||x>=view.bw+grace||y< -grace||y>=view.bh+grace)return -1;
 return Math.max(0,Math.min(game.p.c-1,Math.floor(x/C)))+game.p.c*Math.max(0,Math.min(game.p.r-1,Math.floor(y/C)));
}
function release(){
 if(pointer){
  pointer.target?.classList.remove('pressed');
  if(svg.hasPointerCapture(pointer.id))svg.releasePointerCapture(pointer.id);
 }
 pointer=null;cancelHold();
}
function abort(){
 if(pointer?.cell>=0){
  if(anchor>=0)preview(box(game.p,anchor,anchor));else clearSelection();
 }
 release();
}
svg.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||pointer||hold)return;
 const pt=point(e),cell=cellAt(pt),target=e.target.closest('[role=button]');
 if((cell<0&&!target)||(cell>=0&&won))return;
 e.preventDefault();unlock();document.activeElement?.blur?.();
 pointer={id:e.pointerId,pt,cell,target,last:cell,moved:false};
 svg.setPointerCapture(e.pointerId);
 if(cell<0){
  target.classList.add('pressed');
  if(target.id==='reset')beginHold();
 }else{
  pointer.fenced=placed.find(t=>t.b.mask&(1<<cell));
  if(!pointer.fenced)preview(box(game.p,anchor>=0?anchor:cell,cell));
 }
});
function drag(e){
 const p=pointer,pt=point(e);
 if(p.cell<0){
  const local=pt.matrixTransform(p.target.getCTM().inverse().multiply(svg.getCTM()));
  if(p.target.id==='reset'?Math.hypot(local.x,local.y)>76:Math.hypot(local.x,local.y)>100)abort();
  return;
 }
 const j=cellAt(pt,32);
 if(j<0||j===p.last)return;
 p.moved=true;p.last=j;
 if(!p.fenced){preview(box(game.p,p.cell,j));rustle()}
}
svg.addEventListener('pointermove',e=>{if(e.pointerId===pointer?.id)drag(e)});
svg.addEventListener('pointerup',e=>{
 if(e.pointerId!==pointer?.id)return;
 drag(e);if(!pointer)return;
 const {cell,target,moved,fenced}=pointer;
 const j=cellAt(point(e),32);
 if(cell>=0&&j<0){abort();return}
 if(hold&&performance.now()-hold.then>=800)resetNow();
 release();
 if(cell<0){if(target.id!=='reset')dispatch(target);return}
 if(fenced){if(!moved)lift(fenced);return}
 if(moved&&cell!==j){accept(box(game.p,cell,j));return}
 if(moved){clearSelection();return}
 tap(cell);
});
for(const type of ['lostpointercapture','pointercancel'])svg.addEventListener(type,e=>{if(e.pointerId===pointer?.id)abort()});
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('keydown',e=>{
 const b=e.target.closest('[role=button]');if(!b||pointer)return;
 if(e.key==='Escape'){clearSelection();clearTip();cancelHold();return}
 const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
 if(d!==-1&&b.hasAttribute('data-i')){
  e.preventDefault();const i=+b.dataset.i,c=game.p.c;
  if((d===3&&i%c===0)||(d===1&&i%c===c-1))return;
  $('cells').children[i+[-c,1,c,-1][d]]?.focus();return;
 }
 if(e.key!=='Enter'&&e.key!==' ')return;
 e.preventDefault();if(e.repeat)return;
 unlock();if(b.id==='reset')beginHold();else dispatch(b);
});
svg.addEventListener('keyup',e=>{if(!pointer&&(e.key===' '||e.key==='Enter'))cancelHold()});
svg.addEventListener('focusout',()=>{if(!pointer)cancelHold()});
svg.addEventListener('click',e=>{
 const b=e.target.closest('[role=button]');
 if(e.detail===0&&b){unlock();dispatch(b)}
});
window.addEventListener('resize',()=>{abort();resize()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)abort()});
window.addEventListener('blur',abort);
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);clickSound();fresh(i)}});
SELF_CHECK();fresh(readDiff());
