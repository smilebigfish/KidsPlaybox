'use strict';
(()=>{
const $=id=>document.getElementById(id), svg=$('scene'), ns=svg.namespaceURI;
const set=(el,attrs)=>{for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);return el};
const move=(el,x,y,s=1)=>set(el,{transform:'translate('+x+' '+y+') scale('+s+')'});
const random=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const clamp=v=>Math.min(1,Math.max(0,v)), ease=v=>v*v*(3-2*v);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors={
 yellow:['黃色','#F6D365','#fff296','#cb802e','#a55b13'],
 pink:['粉紅色','#F0A1A8','#ffd8ce','#b65856','#af4755'],
 blue:['藍色','#8CC3E0','#ccedfa','#527a99','#34698c'],
 purple:['紫色','#C4A6DC','#ead9ff','#855c9f','#82569d']
};
const palette=Object.keys(colors);
const modes=[
 {name:'簡單',flowers:6,needs:[3],palette:3},
 {name:'普通',flowers:8,needs:[2,2],palette:3},
 {name:'困難',flowers:9,needs:[2,3],palette:4}
];
const states={READY:['GATHERING','NEXT_ROUND'],GATHERING:['READY','WIN','NEXT_ROUND'],WIN:['NEXT_ROUND'],NEXT_ROUND:['READY']};
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('bee-nectar');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=modes[mode].name;const label=$('diffLabel');if(label)label.textContent=name;const plaque=$('diffPlaque');if(plaque)plaque.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
let state='NEXT_ROUND',mode=readDiff(),garden=[],goals=[],jars=0,wrongAttempts=0,first=true;
let clock=0,winTime=0,last=0,flight=null,queue=[],fx=[],honey=0,fillFrom=0,fillTo=0,fillTime=0;
let W,H,narrow,base,home,jar,beePos,defaultMessage;
function transition(next){if(!states[state].includes(next))throw Error('Invalid transition '+state+' / '+next);state=next;svg.dataset.state=state}
function replay(el,cls){el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls)}
const defs=svg.querySelector('defs');
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const petal='M-6 5C-17-6-32-30-23-49Q-18-64-3-58Q0-56 4-59C20-65 30-48 25-31Q20-11 6 5Z';
const around=(shape,n=5)=>times(n,i=>'<g transform="rotate('+360*i/n+')">'+shape+'</g>');
function art(){
 const whole='M-17-47C-17-63 12-66 17-47Q20-41 19-28Q32-37 41-33C62-28 60-6 44 1Q39 5 32 7Q44 15 43 28C43 49 23 58 10 43L0 30L-11 43C-26 58-47 45-43 26Q-41 15-32 7Q-57 0-54-18C-51-36-35-39-19-28Q-20-41-17-47Z';
 defs.insertAdjacentHTML('beforeend',`
 <g id="stem">
 <path d="M0 150Q-12 105 0 74T0 22" fill="none" stroke="#607f41" stroke-width="13"/>
 <path d="M0 150Q-12 105 0 74T0 22" fill="none" stroke="#9db75d" stroke-width="6"/>
 <g stroke="#5d793d" stroke-width="3.1">
 <path d="M-4 124Q-57 122-62 73Q-18 70-4 124ZM-4 137Q52 130 56 82Q10 83-4 137Z" fill="url(#leaf)"/>
 <path d="M-4 123Q-31 94-48 85M-2 134Q23 109 42 95" fill="none" stroke-width="2.6"/>
 </g>
 <path d="M-54 81q5 19 17 25M47 89q-10 0-24 13" stroke="#d5df8e" fill="none" stroke-width="4"/>
 </g>
 <g id="outline">${around('<path d="'+petal+'" stroke="#fffaf0" stroke-width="17" fill="#fffaf0"/>')}</g>
 <g id="haloArt"><circle r="109" fill="url(#light)"/>${times(10,i=>'<path d="M0-78v-11" transform="rotate('+i*36+')" stroke="#fffdf0" stroke-width="4.5"/>')}</g>`);
 for(const [c,[name,mid,top,edge]] of Object.entries(colors)){
 defs.insertAdjacentHTML('beforeend',`
 <linearGradient id="paint${c}" x1="0" x2=".22" y1="0" y2="1"><stop stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${edge}"/></linearGradient>
 <g id="head${c}">
 ${around(`<path d="${petal}" stroke="${edge}" fill="url(#paint${c})" stroke-width="3"/>
 <path d="M-7-30L-3-11L6-30M-13-24L-7-11" stroke="${edge}" stroke-width="2.6" fill="none" opacity=".54"/>
 <path d="M-18-41q0-11 8-11" stroke="#fffdf2" opacity=".44" stroke-width="4.5" fill="none"/>`)}
 <circle r="17.5" stroke="#b87932" stroke-width="3" fill="url(#gold)"/>
 <path d="M-11-4Q-9-12-2-12" stroke="#fff1a2" stroke-width="3.5" class="ink"/>
 <g fill="#cc7426" opacity=".66"><circle cx="7" cy="7" r="1.9"/><circle cx="3" cy="11" r="1.4"/><circle cx="10" cy="2" r="1.4"/></g>
 </g>
 <g id="slot${c}"><path d="${whole}" fill="${mid}" fill-opacity=".16" stroke="${edge}" stroke-opacity=".72" stroke-width="4.8" stroke-dasharray="8 10"/><circle r="16" fill="none" stroke="${edge}" stroke-width="4" stroke-opacity=".58" stroke-dasharray="7 9"/></g>`);
 }
 $('chooser').insertAdjacentHTML('beforeend',`<g id="diffPlaque" transform="translate(119 0)" role="button" class="switch" aria-label="目前難度${modes[mode].name}，點一下選擇難度" tabindex="0">
 <g class="chip shade"><rect class="card" width="119" height="81" rx="40"/><rect class="seam" x="7" y="7" width="105" height="67" rx="34" style="stroke-dasharray:7 7;stroke-width:2.4"/></g>
 <text id="diffLabel" x="60" y="53">${modes[mode].name}</text><rect class="target" width="119" height="85" rx="36"/></g>`);
 $('bubbles').innerHTML=times(22,i=>`<g transform="translate(${Math.sin(i*19.4)*106} ${30+(i*41)%225}) scale(${.4+(i*13%7)/8})"><circle r="4" fill="#ffc44a" stroke="#df891e" stroke-width="1.6" opacity=".62"/><circle r="1.9" cx="-1" cy="-1" fill="#fff6ae"/></g>`);
}
function showMessage(s){
 const size=Math.min(35,(W-365)/s.length),width=Math.max(380,(size+1)*s.length+82);
 set($('pill'),{x:-width/2,width});set($('dashes'),{x:9-width/2,width:width-18});
 set($('prompt'),{'font-size':size,y:size*.35}).textContent=s;
}
function paintGoal(){
 const single=goals.length===1;
 $('goal').innerHTML=goals.map(({c,n,count},i)=>{
 const x=single?0:i?87:-87, sz=single?.59:.405, dist=single?90:60;
 return `<g transform="translate(${x} 0)">
 <text y="${single?73:76}" font-size="${single?38:29}" style="letter-spacing:0">${single?'採 ':''}${n} 朵<tspan style="fill:${colors[c][4]};stroke:${colors[c][4]}">${single?colors[c][0]:colors[c][0].replace("粉紅色","粉紅")}</tspan>花</text>
 ${times(n,j=>`<g transform="translate(${(j-(n-1)/2)*dist} 132) scale(${sz})"><g id="slot${i}_${j}"><use href="#${j<count?'head':'slot'}${c}"/></g></g>`)}</g>`
 }).join('')+(single?'':'<path d="M0 50v105" stroke="#d2ae7d" stroke-dasharray="4 7" stroke-width="2.8"/>');
}
function drawBackground(){
 const top=base-((mode||narrow)?228:152);
 $('terrain').innerHTML=`<path d="M-900 175Q-245 16 245 23T990 8Q1440-38 2400 139V1800H-900Z" fill="url(#grass)" stroke="#9fb16a" stroke-width="3"/>
 <use href="#grassEdge" transform="translate(69 25) rotate(-3) scale(.86)"/><use href="#grassEdge" transform="translate(558 19) scale(.68)"/><use href="#grassEdge" transform="translate(1025 6) scale(.74)"/><use href="#grassEdge" transform="translate(1544 12) scale(.86)"/>
 ${times(57,i=>`<use href="#tuft" transform="translate(${(i*257)%2170-270} ${50+(i*97)%301}) rotate(${i*5%29-14}) scale(${.38+(i*37%80)/100})" opacity=".51" style="${i%2?'color:white':''}"/>`)}
 ${times(90,i=>`<ellipse cx="${i*97%1861-130}" cy="${40+i*61%305}" rx="${i%3+2}" ry="${i%3+1}" fill="#ffffbc" opacity=".53"/>`)}
 ${[[33,116,.64],[53,125,.38],[188,188,.5],[325,134,.33],[1020,182,.58],[1043,195,.35],[1507,163,.56],[1536,171,.32],[1398,210,.47],[1182,210,.32],[774,126,.42],[909,206,.6]].map(([x,y,k])=>`<use href="#daisy" transform="translate(${x} ${y+(mode?54:0)}) rotate(${x%27}) scale(${k})"/>`).join('')}`;
 move($('terrain'),0,top);
 const y=home.y-(mode&&!narrow?32:0);
 set($('trail'),{d:narrow?`M-20 ${y+123}q126-153 168-84c29 48-54 44-18-8q40-53 ${home.x-230} -27`:
 `M142 ${y+79}C180 ${y+25} 251 ${y+8} 280 ${y+48}C323 ${y+109} 215 ${y+122} 253 ${y+49}S394 ${y-34} 484 ${y+8}S633 ${y+79} 697 ${y+33}S804 ${y-23} ${home.x-102} ${y-2}`});
}
function layout(){
 const ratio=innerWidth/innerHeight;
 narrow=ratio<1.08;W=narrow?940:1600;H=narrow?Math.max(1350,Math.min(1840,W/ratio)):Math.max(870,Math.min(1100,W/ratio));
 set(svg,{viewBox:'0 0 '+W+' '+H});
 base=H-108;
 const headY=narrow?39:Math.min(105,57+(H-900)*.24);
 move($('title'),narrow?42:59,headY,narrow?.91:1);
 move($('sign'),narrow?254:786,narrow?219:headY-4);
 move($('chooser'),narrow?533:1024,narrow?64:headY+29);
 move($('reset'),narrow?801:1480,narrow?263:headY+65,narrow?.92:1);
 move($('sound'),W-76,H-57);
 move($('message'),W/2,H-64);
 jar=narrow?{x:639,y:base-1024,k:1}:{x:1266,y:base-524,k:1};
 if(narrow){jar.k=Math.min(1.02,(base-916)/524);jar.y=base-435-524*jar.k}
 if(!narrow&&H<900){jar.k=1-(900-H)*.0018;jar.y=base-524*jar.k}
 if(!narrow&&H>940){jar.k=Math.min(1.14,1+(H-940)/1000);jar.y=base-524*jar.k}
 move($('jar'),jar.x,jar.y,jar.k);move($('stand'),jar.x,jar.y,jar.k);
 home=narrow?{x:jar.x-321*jar.k-26,y:jar.y+179*jar.k}:{x:jar.x-270*jar.k,y:jar.y+(mode?80:122)*jar.k};
 garden.forEach((f,i)=>{
 let x,y,k,wide;
 if(!mode&&!narrow){x=146+i*153;y=base-(i%2?176:233)+(i%3-1)*8;k=1.045;wide=72}
 else{
 const back=mode?4:3,front=garden.length-back,row=+(i>=back),n=row?front:back,col=i-(row?back:0);
 const area=narrow?864:966,span=area/Math.max(back,front);
 x=(narrow?470:521)+(col-(n-1)/2)*span+(front===back?(row?1:-1)*span*.16:0);
 y=base-(row?164:344)+Math.sin(i*5)*12;
 k=narrow?.96:1.015;wide=Math.min(span/2/k-5,96);
 }
 Object.assign(f,{x,y,k});move(f.el,x,y,k);
 set(f.el.querySelector('.target'),{x:-wide,y:-82,width:2*wide,height:(!mode&&!narrow||y>base-250)?232:164,rx:53});
 });
 drawBackground();showMessage($('prompt').textContent||defaultMessage);
 if(!flight)beePos={...home};
 else {flight.start={...home};flight.from={x:flight.f.x,y:flight.f.y-66}}
}
// Garden generation and interactions
function makeGarden(m,opening=false){
 const cfg=modes[m], choices=shuffle(palette.slice(0,cfg.palette));
 if(opening){choices.splice(choices.indexOf('yellow'),1);choices.unshift('yellow')}
 const goals=cfg.needs.map((n,i)=>({c:choices[i],n,count:0,marked:0}));
 const list=goals.flatMap(g=>Array(g.n).fill(g.c)),others=choices.slice(goals.length);
 while(list.length<cfg.flowers)list.push(others[list.length%others.length]);
 return {list:shuffle(list),goals};
}
function start(m=mode){
 if(state!=='NEXT_ROUND')transition('NEXT_ROUND');
 cancelReset();mode=m;wrongAttempts=0;queue=[];flight=null;fx=[];$('fx').replaceChildren();
 $('drop').setAttribute('opacity',0);$('sweep').setAttribute('opacity',0);$('track').setAttribute('d','');
 $('crown').classList.remove('show');
 $('beeArt').setAttribute('transform','');$('trail').setAttribute('opacity',1);
 honey=fillFrom=fillTo=0;paintHoney();
 const data=makeGarden(mode,first);goals=data.goals;first=false;
 defaultMessage=mode?'照著吊牌，採齊兩種顏色的花吧！':'點一點'+colors[goals[0].c][0]+'小花，裝滿蜂蜜罐吧！';
 paintDiff();
 paintGoal();
 $('garden').innerHTML=data.list.map((c,i)=>`
 <g class="flower" data-color="${c}" role="button" tabindex="0" aria-label="${colors[c][0]}花">
 <g class="plantArt"><ellipse cy="151" rx="50" ry="11" fill="#607933" opacity=".22"/>
 <g class="sway" style="animation-delay:-${(i*1.71)%4}s;animation-duration:${3.1+(i%4)*.45}s"><g class="fresh" style="animation-delay:${i*.026}s">
 <use href="#stem"/><g class="bob"><g class="shake"><g class="bloom">
 <use class="halo" href="#haloArt"/>
 <g transform="rotate(${(i*13+5)%29-14})">
 <use href="#outline" opacity=".19" transform="translate(0 5)" style="filter:brightness(.45)"/>
 <use href="#outline"/><use href="#head${c}"/>
 </g></g></g></g></g></g></g>
 <rect class="target"/></g>`).join('');
 garden=data.list.map((c,i)=>({c,i,el:$('garden').children[i],used:false}));
 layout();showMessage(defaultMessage);
 move($('bee'),home.x,home.y);transition('READY');
}
function tapFlower(f){
 if(f.used){burst(f.x,f.y-5,'butterfly',1);sound('flutter');return}
 const g=goals.find(g=>g.c===f.c&&g.marked<g.n);
 if(!g){
   wrongAttempts++;replay(f.el,'wrong');burst(f.x,f.y-4,'pollen',2);sound('knock');
   showMessage('哎呀，這是別的顏色喔，看看上面的提示牌吧！');
   if(wrongAttempts>=2&&!$('garden').querySelector('.hint')){
     const choice=garden.find(b=>!b.used&&goals.some(x=>x.c===b.c&&x.marked<x.n));
     if(choice)choice.el.classList.add('hint');
   }
   return;
 }
 wrongAttempts=0;garden.forEach(b=>b.el.classList.remove('hint'));
 f.used=true;g.marked++;f.el.classList.add('used');f.el.setAttribute('aria-label','已採過的'+colors[f.c][0]+'花');
 queue.push(f);
 showMessage('嗡嗡嗡～小蜜蜂來採花蜜囉！');
 if(!flight)takeoff();else sound('mark');
}
function takeoff(){
 if(state==='READY')transition('GATHERING');
 const f=queue.shift();
 flight={f,start:{...beePos},from:{x:f.x,y:f.y-65},time:clock,picked:false,duration:queue.length?760:1000};
 $('trail').setAttribute('opacity',.2);sound('fly',flight.duration/1000);
}
function deliver(){
 const f=flight.f,idx=goals.findIndex(g=>g.c===f.c),g=goals[idx];
 const slot=$('slot'+idx+'_'+g.count);g.count++;
 slot.innerHTML='<use href="#head'+f.c+'"/>';replay(slot,'pop');
 const count=goals.reduce((v,g)=>v+g.count,0),total=goals.reduce((v,g)=>v+g.n,0);
 fillFrom=honey;fillTo=count/total;fillTime=clock;sound('pour',count);
 burst(jar.x,jar.y+122*jar.k,'glow',8);replay($('plug'),'bump');
 flight=null;$('drop').setAttribute('opacity',0);$('track').setAttribute('d','');
 if(count===total){
   jars++;transition('WIN');winTime=clock;showMessage('哇！蜂蜜罐裝滿囉！');sound('win');
   if(jars%3===0){$('crown').classList.add('show');burst(jar.x,jar.y-36,'glow',14)}
   burst(0,0,'confetti',reduce?14:50);
 }else if(queue.length)takeoff();
 else{
   transition('READY');$('trail').setAttribute('opacity',1);
   if(!wrongAttempts)showMessage(total-count===1?'再採一朵，蜂蜜罐就滿囉！':'嗡嗡嗡～再採幾朵就滿囉！');
 }
}
function paintHoney(){
 const y=446-294*honey;
 set($('liquid'),{transform:'translate(0 '+y+')'});
 if(!honey)return;
 const a=reduce?0:Math.sin(clock*.004)*4.8;
 const bottom=450-y;
 const front='M-157 0C-99 '+(29+a)+' -64 '+(9-a)+' 0 19S96 '+(25+a)+' 157 0';
 set($('syrup'),{d:front+'L157 '+bottom+'H-157Z'});
 set($('surface'),{d:front+'C107 '+(-32-a)+' 63 '+(-10+a)+' 0 -17S-110 '+(-24-a)+' -157 0Z'});
}
function bezier(a,b,t,bend){
 const mx=(a.x+b.x)/2,my=Math.min(a.y,b.y)-bend,u=1-t;
 set($('track'),{d:'M'+a.x+' '+a.y+'Q'+mx+' '+my+' '+b.x+' '+b.y});
 return {x:u*u*a.x+2*t*u*mx+t*t*b.x,y:u*u*a.y+2*t*u*my+t*t*b.y};
}
function fly(){
 const t=clamp((clock-flight.time)/flight.duration),a=flight.start,b=flight.from,
 dest={x:jar.x-76*jar.k,y:jar.y+17*jar.k};
 let left=false,tilt=0;
 if(t<.42){
   let q=ease(t/.42);left=b.x<a.x;tilt=-12*Math.sin(q*Math.PI);
   beePos=bezier(a,b,q,Math.min(96,Math.abs(a.x-b.x)*.16+34));
 }else{
   if(!flight.picked){
     flight.picked=true;burst(b.x,b.y+66,'glow',11);sound('pick');
     $('drop').setAttribute('opacity',1);
   }
   if(t<.55){beePos={x:b.x,y:b.y+14*Math.sin((t-.42)/.13*Math.PI)};tilt=9}
   else{const q=ease((t-.55)/.45);beePos=bezier(b,dest,q,64);tilt=-8*Math.sin(q*Math.PI)}
 }
 set($('beeArt'),{transform:'scale('+(left?-1:1)+' 1) rotate('+tilt+')'});
 if(t>=1)deliver();
}
function tick(now){
 const step=Math.min(52,Math.max(0,now-(last||now)));clock+=step;last=now;
 if(holding)holdTick(now);
 if(flight)fly();
 else if(state==='WIN'){
   const p=(clock-winTime)/2600,a=p*2*Math.PI;
   if(p>=1){start()}
   else{
     const middle=jar.x-150*jar.k;
     beePos={x:middle+Math.sin(a*1.65)*108,y:jar.y+79-Math.sin(a*2+.84)*54+Math.sin(a)*34};
     $('beeArt').setAttribute('transform','rotate('+(14*Math.sin(3*a))+')');
     set($('sweep'),{opacity:p<.65?1:0,transform:'translate('+(-240+p*880)+' 0)'});
   }
 }else{
   const k=1-Math.exp(-step/150),s=reduce?0:1;
   beePos.x+=(home.x+6*s*Math.cos(clock*.002)-beePos.x)*k;
   beePos.y+=(home.y+9*s*Math.sin(clock*.003)-beePos.y)*k;
 }
 move($('bee'),beePos.x,beePos.y);
 if(honey!==fillTo){honey=fillFrom+(fillTo-fillFrom)*ease(clamp((clock-fillTime)/400))}
 if(honey>0)paintHoney();
 animateParticles();requestAnimationFrame(tick);
}
function burst(x,y,type,n){
 for(let i=0;i<n;i++){
   const el=document.createElementNS(ns,'g'),r=Math.random,angle=(i+r())*6.28/n,dist=46+r()*64;
   let dx=Math.sin(angle)*dist,dy=-36-r()*78,life=590+r()*320,s=.3+r()*.61,wait=0;
   if(type==='glow'){
     el.innerHTML=i%3?'<use href="#star" fill="#ffd34a" stroke="#fff7cd" stroke-width="1.6"/>':'<circle r="6" fill="#ffc444"/>';
   }else if(type==='pollen'){
     el.innerHTML='<circle r="10" fill="white" stroke="#e9d8b8" stroke-width="2"/>';dx=i?59:-56;dy=-85;life=590;s=.93;
   }else if(type==='butterfly'){
     el.innerHTML='<use href="#butterfly"/>';life=1280;dx=14;dy=-198;s=.85;
   }else{
     el.innerHTML='<path d="M0-16C25-15 16 15 0 19C-13 7-21-13 0-16" fill="'+colors[random(palette)][1]+'"/>';
     x=r()*W;y=-36;dy=H+100;dx=(r()-.5)*250;life=1530+r()*840;wait=r()*490;
   }
   move(el,x,y,0);$('fx').append(el);fx.push({el,x,y,dx,dy,type,life,s,born:clock+wait,angle});
 }
}
function animateParticles(){
 for(let i=fx.length-1;i>=0;i--){
   const {el,x,y,dx,dy,type,life,s,born,angle}=fx[i],p=(clock-born)/life;
   if(p<0)continue;
   if(p>=1){el.remove();fx.splice(i,1);continue}
   const petal=type==='confetti',flutter=type==='butterfly',q=petal||flutter?p:1-(1-p)**2;
   const xx=x+dx*q+(petal||flutter?27*Math.sin(12*p+angle):0),yy=y+dy*q;
   const k=s*Math.min(1,p*8,(1-p)*4),rot=petal?angle*65+p*430:18*Math.sin(9*p);
   el.setAttribute('transform','translate('+xx+' '+yy+') rotate('+rot+') scale('+(k*(flutter?.3+.7*Math.abs(Math.sin(29*p)):1))+' '+k+')');
 }
}
// Audio is created by a real gesture, and all sounds are synthesized locally.
let ctx=null,master=null,muted=false,audioError=false;
const AudioEngine=window.AudioContext||window.webkitAudioContext;
function unlock(){
 if(!AudioEngine)return;
 try{
   if(!ctx){ctx=new AudioEngine();master=ctx.createGain();master.gain.value=muted?0:.58;master.connect(ctx.destination)}
   if(ctx.state!=='running')ctx.resume().then(()=>{audioError=false},()=>{audioError=true});else audioError=false;
 }catch(e){audioError=true}
}
function tone(hz,len,gain,delay=0,end=hz,wave='sine',filter=0){
 if(!ctx||!master||muted||audioError)return;
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain();
 o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len*.8);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+Math.min(.015,len*.15));
 v.gain.exponentialRampToValueAtTime(.0001,t+len);
 if(filter){const f=ctx.createBiquadFilter();f.frequency.value=filter;o.connect(f);f.connect(v)}else o.connect(v);
 v.connect(master);o.start(t);o.stop(t+len+.02);
}
function bell(hz,d=0){tone(hz,.48,.185,d);tone(hz*2.01,.21,.049,d)}
function sound(type,n){
 switch(type){
 case 'knock':tone(320,.17,.17,0,166,'triangle');tone(492,.07,.065,0,265);break;
 case 'fly':tone(175,n*.6,.071,0,224,'triangle',585);tone(215,n*.53,.062,n*.54,164,'triangle',600);break;
 case 'mark':tone(470,.21,.12,0,615);break;
 case 'pick':bell(830);bell(1108,.085);break;
 case 'pour':tone(235+27*n,.23,.25,0,466+32*n);tone(371+n*35,.25,.19,.099,728+n*40);break;
 case 'win':[523.25,659.25,784,987.77,1046.5].forEach((hz,i)=>bell(hz,.24+i*.127));break;
 case 'cork':tone(270,.25,.25,0,780);break;
 case 'bee':tone(174,.48,.11,0,322,'triangle',680);bell(1047,.24);break;
 case 'flutter':tone(829,.24,.098,0,1580);tone(1026,.24,.085,.15,1690);break;
 case 'button':tone(440,.18,.15,0,659);break;
 }
}
// Hold to reset. A short tap always returns the ring to an empty circle.
const ring=$('ring'),circ=2*Math.PI*Number(ring.getAttribute('r'));
let holding=null;
set(ring,{'stroke-dasharray':circ+' '+circ,'stroke-dashoffset':circ});
function cancelReset(){holding=null;ring.setAttribute('stroke-dashoffset',circ)}
function holdTick(now){
 const progress=clamp((now-holding.time)/800);
 ring.setAttribute('stroke-dashoffset',circ*(1-progress));
 if(progress===1){start();sound('button')}
}
function activate(el,id){
 if(!el){if(state==='WIN')start();return}
 if(el.id==='reset'){
   if(holding)return;
   holding={time:performance.now(),id};
   if(typeof id==='number')try{el.setPointerCapture(id)}catch(e){}
   return;
 }
 if(el.id==='sound'){
   muted=!muted;el.setAttribute('aria-pressed',!muted);
   $('volume').setAttribute('d',muted?'M6-6L18 6M6 6L18-6':'M5-8q8 8 0 16M11-14q15 14 0 28');
   if(master)master.gain.setTargetAtTime(muted?0:.58,ctx.currentTime,.01);sound('button');return
 }
 if(el.matches('.switch')||el.id==='diffPlaque'){
   window.KPBDiffPicker?.open();return
 }
 if(state==='WIN'){start();return}
 if(el.matches('.flower'))tapFlower(garden[Array.from($('garden').children).indexOf(el)]);
 if(el.id==='bee'&&state==='READY'){replay($('wiggle'),'dance');sound('bee');burst(beePos.x,beePos.y,'glow',6)}
 if(el.id==='cork'){replay($('plug'),'bump');sound('cork');burst(jar.x,jar.y,'glow',10)}
}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 unlock();activate(e.target.closest('[role=button]'),e.pointerId);
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,e=>{
 if(holding&&holding.id===e.pointerId){if(event==='pointerup')holdTick(performance.now());cancelReset()}
});
document.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();unlock();activate(e.target.closest('[role=button]'),'key')}
});
document.addEventListener('keyup',e=>{if(holding&&holding.id==='key'&&['Enter',' '].includes(e.key))cancelReset()});
window.addEventListener('blur',cancelReset);
document.addEventListener('visibilitychange',()=>{cancelReset();last=0});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('resize',layout);
window.SELF_CHECK=()=>{
 const checks=[];
 function check(name,value,detail){checks.push({name,passed:!!value,detail:String(detail)})}
 const path=['NEXT_ROUND','READY','GATHERING','READY','GATHERING','WIN','NEXT_ROUND'];
 check('state_machine_valid',path.slice(1).every((s,i)=>states[path[i]].includes(s))&&svg.dataset.state===state&&states[state]&&!!flight===(state==='GATHERING')&&(state!=='WIN'||goals.every(g=>g.count===g.n)),state);
 const offset=Number(ring.getAttribute('stroke-dashoffset'));
 check('reset_ring_idle_blank',holding?offset>=0&&offset<=circ:Math.abs(offset-circ)<.1,'offset='+offset+' / '+circ);
 const available=(list,req)=>req.every(g=>list.filter(c=>c===g.c).length>=g.n);
 const actual=[...document.querySelectorAll('.flower')].map(e=>e.dataset.color);
 const valid=goals.every(g=>garden.filter(f=>f.c===g.c&&!f.used).length>=g.n-g.marked&&g.count<=g.marked&&g.marked<=g.n);
 check('enough_matching_flowers',valid&&actual.length===modes[mode].flowers&&available(actual,goals)&&modes.every((_,i)=>Array.from({length:30},()=>makeGarden(i)).every(d=>available(d.list,d.goals))),goals.map(g=>g.c+' '+actual.filter(c=>c===g.c).length+'/'+g.n).join(', '));
 const html=document.documentElement.outerHTML;
 check('zero_emoji_and_external_refs',!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(html)&&!document.querySelector('script[src],link[href],img[src],image[href],use:not([href^="#"])'),'內嵌圖形及音效');
 check('audio_unlock_ready',typeof unlock==='function'&&!!AudioEngine&&!audioError,ctx?ctx.state:'等待首次觸控');
 return {passed:checks.every(c=>c.passed),checks};
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);start(i);sound('button')}});
art();start();requestAnimationFrame(tick);
})();
