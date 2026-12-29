'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('stage'),ns=stage.namespaceURI;
function set(el,attrs){for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el}
function pos(el,x,y,k=1,a=0){el.setAttribute('transform',`translate(${x} ${y}) rotate(${a}) scale(${k})`)}
function add(parent,attrs={}){const g=set(document.createElementNS(ns,'g'),attrs);parent.appendChild(g);return g}
function times(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('')}
const stamp=(shape,x=0,y=0,k=1,fill='inherit',a=0)=>`<use href="#${shape}" fill="${fill}" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const clamp=x=>Math.min(1,Math.max(0,x)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t;
const themes=['floral','forest','rainbow'],names=['經典花漾','森林動物','彩虹點點'];
const modes=[{name:'簡單',ratios:[1,.72,.50]},{name:'普通',ratios:[1,.79,.60,.43]},{name:'困難',ratios:[1,.84,.70,.57,.45]}];
const colors=[
 ['#f29c7e','#b96548','#ffc3a3','#ffdfaa'],
 ['#f6d377','#c69038','#ffe49b','#84bca7'],
 ['#f2a8b8','#c2697d','#ffcad2','#ed8598'],
 ['#a8d5ba','#63936f','#c9e8c0','#f7f3bf'],
 ['#a7d7f5','#648bb3','#c4e6fb','#759fcf'],
 ['#c8b5e2','#926eaa','#dfcef0','#a68ac6']
];
const rainbow=['#fa9e94','#ffbe73','#ffe18b','#a0d4ad','#8fc8ec','#c9b3e5'];
const woodland=[3,2,0,3,1];
function shade(t,r){return colors[t===1?woodland[r]:r]}
function print(t,r){
 const [main,edge,pale,accent]=shade(t,r);
 if(t===1)return times(7,i=>stamp('littleTree',i*49-147,92-Math.abs(i-3)*5,.94,i%2?'#649469':'#7fad71'))+
 '<path d="M-160 100Q-92 85 0 106T155 100V184H-160Z" fill="#f9e4a6"/>'+
 times(5,i=>stamp('littleTree',i*67-134,128-Math.abs(i-2)*5,1.43,i%2?'#c78959':'#447962'))+
 times(5,i=>circle(i*56-112,42-(i%2)*8,6.5,'#fff9cf'));
 if(t===2)return times(6,i=>`<path d="M-186 192Q-10 ${-135+i*58} 190 184" fill="none" stroke="${rainbow[(i+r)%6]}" stroke-width="35"/>`)+times(6,i=>circle(i*52-130,72+Math.sin(i*3)*19,10,'#fff7d6'))+times(5,i=>circle(i*54-108,138-(i%2)*18,8,'#fffaf0'));
 if(r===0)return stamp('bloom',0,94,1.03,accent)+stamp('bloom',-113,70,.83,accent)+stamp('bloom',113,70,.83,accent)+times(6,i=>circle(i<3?-61:61,52+i%3*34,6.2,accent));
 if(r===1)return times(18,i=>circle(i%6*54-135+Math.floor(i/6)%2*24,37+Math.floor(i/6)*47+10*Math.cos((i%6-2)*.68),10,accent));
 if(r===2)return times(14,i=>stamp('heart',i%5*64-128+Math.floor(i/5)%2*33,40+Math.floor(i/5)*52+9*Math.cos((i%5-2)*.65),.84,accent));
 if(r===3)return times(4,i=>`<path d="M-170 ${38+i*32} ${'q17-15 34 0t34 0 '.repeat(5)}" fill="none" stroke="#e9f2c8" stroke-width="10"/>`);
 return times(7,i=>stamp('flower',i%4*75-112+(i>=4?38:0),61+(i>=4?65:0),.94,accent,12));
}
function ears(r,main,edge){
 let part=[
 `<circle cx="83" cy="-244" r="39" fill="${main}"/><circle cx="83" cy="-244" r="22" fill="#fac0a1" stroke="none"/>`,
 `<path d="M29-239C33-357 105-365 80-217Z" fill="${main}"/><path d="M46-244Q64-339 66-230" fill="none" stroke="#fff0df" stroke-width="16"/>`,
 `<path d="M41-245Q108-303 110-285L103-191Z" fill="${main}"/><path d="M72-246L96-268L93-234Z" fill="#fff0d4" stroke="none"/>`,
 `<circle cx="66" cy="-248" r="35" fill="${main}"/><circle cx="66" cy="-248" r="23" fill="#fff5de" stroke="none"/><circle cx="65" cy="-248" r="11" fill="#6d4c36" stroke="none"/>`,
 `<path d="M-8-257Q-2-325 14-276Q63-301 17-254Z" fill="#ffd379"/>`
 ][r];
 return `<g stroke="${edge}" stroke-width="5">${part}${r===4?'':'<g transform="scale(-1 1)">'+part+'</g>'}</g>`
}
function dollSVG(t,r){
 const key=themes[t]+r,[main,edge,pale,accent]=shade(t,r);
 const hair=['#9f6647','#945c3f','#db9364','#955e3f','#e9b564'][r];
 const scarf=t===2?times(8,i=>circle(-89+i*25,-222+Math.abs(i-3.5)*29,8.7,'#fff7e4')):
 t===0?(r===1?times(9,i=>circle(-117+i%5*57+Math.floor(i/5)*32,-38+Math.floor(i/5)*32+9*Math.sin(i%5*.81),10,accent)):r===3?'<path d="M-158-23 q18-16 36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0" stroke="#edf0c7" stroke-width="10" fill="none"/>':times(5,i=>stamp(r===2?'heart':r===0?'bloom':'flower',i*56-112,-26+12*Math.sin(i*.8),r===2?.73:.49,accent))):
 times(5,i=>stamp('flower',i*56-112,-25+12*Math.sin(i*.8),.56,'#fff1c4'));
 const face=`<circle cy="-155" r="78" fill="#ffead2" stroke="${edge}" stroke-width="5"/>
 <g clip-path="url(#faceClip)">
 <path d="M-92-172Q-25-174 ${r%2?0:11}-221Q27-180 89-173V-261H-100Z" fill="${hair}" stroke="#955f43" stroke-width="4"/>
 </g>
 <path d="M-46-151q11-18 23 0M23-151q11-18 23 0" fill="none" stroke="#75452f" stroke-width="5.5"/>
 ${r===2?'<path d="M-43-155l-6-6M43-155l6-6" stroke="#75452f" stroke-width="4"/>':''}
 <use href="#smile"/>`;
 const shadow='<path d="M64-270C122-170 68-146 102-56Q151 54 91 107Q12 183-152 91V221H202V-270" fill="#94542e" opacity=".10"/>';
 const rim=`<use href="#bottom" fill="${t===0&&(r===1||r===3||!r)?main:pale}" stroke="${edge}" stroke-width="5"/>
 <g clip-path="url(#skirtClip)">${print(t,r)}${shadow}
 <path d="M-137 21Q-133 68-112 102" fill="none" stroke="#fff6dc" stroke-width="11" opacity=".36"/></g>
 <use href="#bottom" fill="none" stroke="${edge}" stroke-width="4.5"/>`;
 const cap=`${t===1?ears(r,main,edge):''}
 <use href="#top" fill="${main}" stroke="${edge}" stroke-width="5"/>
 <g clip-path="url(#topClip)">
 <path d="M-148-56Q-54-30 0-73Q50-30 148-56L166 35H-166Z" fill="${t===1?pale:r===0?main:pale}" stroke="${edge}" stroke-width="4.5"/>
 ${scarf}${shadow}
 <path d="M-79-213Q-63-238-42-242" fill="none" stroke="#fff9ea" opacity=".56" stroke-width="12"/>
 <path d="M-86-198l-2 4" stroke="#fff9ea" opacity=".56" stroke-width="9"/>
 </g>
 ${face}
 ${r%2===1?`<path d="M0-72Q-30-67-29-42Q-7-45 0-59Q7-45 29-42Q29-67 0-72Z" fill="${main}" stroke="${edge}" stroke-width="3.7"/>`:''}`;
 const rest=`<use href="#top" fill="${main}" stroke="${edge}" stroke-width="6"/>
 <g clip-path="url(#topClip)">
 ${t===2?print(t,r).replaceAll('192Q','109Q').replaceAll(' 184"',' 75"'):''}
 ${t===1?times(5,i=>stamp('littleTree',i*69-138,-38,1.65,i%2?'#648476':'#fff3c0')):''}
 ${stamp('bloom',0,-261,1.2,'#ffe9b7')}${stamp(t===1?'flower':'bloom',0,-108,1.14,'#ffe9b7')}
 ${times(8,i=>circle(i<4?-78:78,-182+i%4*42,7,'#ffeac1'))}
 ${times(7,i=>`<path d="M${-158+i*46}-5q17-25 34 0Z" fill="#ffedc7"/>`)}
 ${shadow}<path d="M-90-179q5-27 22-39" stroke="#fff6dd" stroke-width="14" fill="none" opacity=".59"/>
 </g>`;
 return `<g id="foot${key}">${rim}</g><g id="cap${key}">${cap}</g>
 <g id="full${key}"><use href="#foot${key}"/><use href="#cap${key}"/></g>
 <g id="rest${key}">${rest}</g>
 <g id="inside${key}">
 <ellipse cy="182" rx="146" ry="32" fill="#995632" opacity=".16"/>
 <path d="M-93 141Q-149 177-87 196Q0 216 87 196Q149 177 93 141Z" fill="${main}" stroke="${edge}" stroke-width="4.5"/>
 <path d="M-81 179Q-68 185-49 186" fill="none" stroke="#fff1dc" opacity=".38" stroke-width="8"/>
 <ellipse rx="151" ry="43" fill="${pale}" stroke="${edge}" stroke-width="4"/>
 <path d="M-139 0V-20H139V0" fill="#f4cea6" stroke="${edge}" stroke-width="4"/>
 <ellipse cy="-17" rx="139" ry="38" fill="#ffdfb6" stroke="${edge}" stroke-width="4"/>
 <ellipse cy="-17" rx="126" ry="30" fill="url(#hollow)" stroke="#bd815e" stroke-width="3.3"/>
 </g>
 <g id="open${key}">
 <use href="#foot${key}"/>
 <path d="M-151 0C-146 57 146 57 151 0L139-6L139-17C134 31-134 31-139-17V-6Z" fill="#f5c99f" stroke="${edge}" stroke-width="3.6"/>
 <path d="M-139-3C-135 43 135 43 139-3" stroke="${edge}" stroke-width="3.5" fill="none"/>
 <path d="M-139-17C-124 24 124 24 139-17C135 33-135 33-139-17Z" stroke="${edge}" stroke-width="2.2" fill="#ffe5c2"/>
 </g>`
}
function drawUI(){
 $('library').insertAdjacentHTML('beforeend',times(3,t=>times(5,r=>dollSVG(t,r))));
 $('modes').insertAdjacentHTML('beforeend',`<g class="tab" id="diffPlaque" role="button" tabindex="0" aria-label="目前難度${modes[mode].name}，點一下選擇難度" transform="translate(140 0)">
 <rect class="pill shadow" x="3" y="7" width="132" height="72" rx="36" fill="#fff6e5"/>
 <text id="diffLabel" x="69" y="55">${modes[mode].name}</text><rect class="hit" width="138" height="86" rx="36"/></g>`);
 $('themes').insertAdjacentHTML('beforeend',themes.map((t,i)=>`<g class="theme" data-theme="${t}" role="button" tabindex="0" aria-label="${names[i]}" transform="translate(${117*i} 0)">
 <rect class="tile shadow" width="105" height="104" rx="16"/>
 ${stamp('full'+t+0,52.5,45,.131)}
 <text x="52.5" y="93">${names[i]}</text>
 <rect class="hit" width="105" height="104" rx="16"/></g>`).join(''));
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('nesting-doll-home');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=modes[mode].name;const label=$('diffLabel');if(label)label.textContent=name;const plaque=$('diffPlaque');if(plaque){plaque.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');plaque.setAttribute('aria-pressed','true')}window.KPBDiffPicker?.refresh()}
let theme=0,mode=readDiff(),ratios=[],order=[],expected=1,dolls=[],phase='READY',drag=null,anim=null,wrong=0,clock=0,prev=0,winStart=0,bursts=[];
let width,height,portrait,home,lidSpot,k,savedText='';
const graph={READY:['DRAGGING','READY'],DRAGGING:['READY','NESTED_STEP'],NESTED_STEP:['READY','WIN'],WIN:['READY']};
function change(next){
 if(!graph[phase].includes(next))throw Error('transition '+phase+' → '+next);
 phase=next;stage.dataset.state=next;stage.dataset.expected=expected
}
function model(type,r){return `<use data-model="${type}" data-r="${r}" href="#${type+themes[theme]+r}"/>`}
function selectTheme(t){
 theme=t;stage.dataset.style=themes[t];
 document.querySelectorAll('.theme').forEach((el,i)=>el.setAttribute('aria-pressed',i===t));
 document.querySelectorAll('[data-model]').forEach(el=>el.setAttribute('href','#'+el.dataset.model+themes[t]+el.dataset.r))
}
function prompt(text){
 savedText=text;
 const font=Math.min(35,(portrait?width-160:775)/(text.length+1)),w=(font+1)*text.length+78;
 set($('bubble'),{x:-w/2,width:w});
 set($('message'),{'font-size':font,y:font*.35}).textContent=text
}
function makeOrder(n){
 let a=Array.from({length:n-1},(_,i)=>i+1);
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 if(a.every((v,i)=>v===i+1))a.push(a.shift());
 return a
}
function makeDoll(r){
 const el=add($('waiting'),{class:'doll'+(r===ratios.length-1?' tiny':''),'data-rank':r,'aria-label':'第'+['一','二','三','四','五'][r]+'大的套娃',role:'button',tabindex:0});
 el.innerHTML=`<g class="sign"><ellipse cy="-36" rx="224" ry="310" fill="url(#shine)"/><use href="#star" x="-144" y="-190" fill="#f8bd38"/><use href="#star" x="143" y="-125" fill="#f8bd38"/></g>
 <ellipse class="floor" rx="148" ry="33" cy="168" fill="#b16b43" opacity=".22"/>
 <g class="art">${model('full',r)}<use class="wink" href="#wink"/></g>
 <rect class="hit" x="-159" y="-291" width="318" height="488" rx="108"/>`;
 dolls[r]={el,r,x:0,y:0,k:0};
}
function renderHome(){
 const rank=expected-1;
 $('back').innerHTML=model('inside',rank);
 $('bowl').innerHTML=model('open',rank);
 $('lid').innerHTML=`<ellipse class="floor" cx="0" cy="6" rx="150" ry="34" fill="#a36741" opacity=".18"/>${model('rest',rank)}`;
 $('closed').replaceChildren();
 for(const id of ['back','bowl','lid','dropZone'])set($(id),{opacity:1});
 positionHome();
}
function positionHome(){
 for(const id of ['back','bowl','dropZone'])pos($(id),home.x,home.y,k);
 pos($('ghost'),0,-10,Math.max(.48,ratios[expected]*.99));
 pos($('lid'),lidSpot.x,lidSpot.y,lidSpot.k,7)
}

function wood(){
 const y=portrait?home.y+53:height-355;
 const w=width;
 const line=i=>i%2?-4:5;
 $('wood').innerHTML=`<g stroke="#c99b74" stroke-width="3.2">
 <path d="M40 258H${w-40}V1220H40Z" fill="#e4b98e"/>
 <path d="M66 270V1200M${w-66} 270V1200" stroke="#cda077"/>
 <rect x="-1750" y="214" width="5400" height="78" rx="8" fill="#ecc69e"/>
 <path d="M-1800 233H-91L76 13Q84 0 103 0H${w-103}Q${w-84} 0 ${w-76} 13L${w+91} 233H3400V236H-1800Z" fill="url(#desk)"/>
 <path d="M-1512 229H2712" stroke="#fff1d9" stroke-width="7"/>
 <path d="M-1522 235H2812" stroke="#ca9d77"/>
 </g>
 <g opacity=".35" fill="none" stroke="#d5a880" stroke-width="3">
 ${times(24,i=>{
 const x=(i*297)%(w-346)+43,Y=19+(i*107)%355,l=89+i*67%174;
 return `<path d="M${x} ${Y}q${l*.5} ${line(i)*3} ${l} ${line(i)}"/>`
 })}
 <path d="M17 136C302 121 358 172 38 169M${w+44} 193c-336 1-260-51 0-33M429 390q249-31 365-6"/>
 </g>`;
 pos($('wood'),0,y);
 if(portrait){
 $('wood').innerHTML+=`<rect y="216" x="-250" width="1600" height="580" fill="url(#desk)"/>
 ${times(13,i=>`<path d="M${i*337%1100-76} ${236+i*37}q126 -18 244 -2" fill="none" stroke="#deb38d" stroke-width="3" opacity=".35"/>`)}
 <path d="M-20 703H980V820H-20" fill="#edc69d" stroke="#c79a74" stroke-width="4"/>`;
 }
}
function layout(){
 const ratio=innerWidth/innerHeight;portrait=ratio<1.12;
 width=portrait?960:1600;height=portrait?Math.min(1720,Math.max(1380,width/ratio)):Math.max(875,Math.min(1140,width/ratio));
 stage.setAttribute('viewBox',`0 0 ${width} ${height}`);
 const extra=height-900;
 k=portrait?1.05:1.055+extra*.00043;
 home={x:portrait?445:456,y:portrait?478+(height-1380)*.34:height-414-extra*.115};
 lidSpot={x:home.x+222*Math.min(k,1.075),y:home.y+154*k,k:Math.min(k,1.075)*.635};
 let head=portrait?37:47+extra*.17;
 pos($('title'),portrait?28:48,head,portrait?.77:1);
 pos($('modes'),portrait?338:950,head+(portrait?15:27),portrait?.96:1);
 pos($('reset'),width-(portrait?107:111),head+(portrait?54:68),portrait?.85:1);
 pos($('sound'),width-90,height-82);
 pos($('prompt'),portrait?480:860,height-(portrait?209:62));
 pos($('themes'),portrait?239:62,height-(portrait?140:147),portrait?1.15:1);
 pos($('shelf'),0,home.y-42,portrait?.9:1);
 pos($('owl'),portrait?132:162,home.y-(portrait?103:116),portrait?.83:.95);
 pos($('arrows'),portrait?792:838,home.y-(portrait?196:139),portrait?.82:.90);
 wood();
 const unit=portrait?.98:Math.min(k,1.07), left=portrait?29:826,right=width-(portrait?29:49);
 const widths=order.map(r=>ratios[r]*unit*301),gap=(right-left-widths.reduce((a,b)=>a+b,0))/(order.length-1);
 let start=left;
 order.forEach((r,i)=>{
   const d=dolls[r],s=ratios[r]*unit;
   const stagger=portrait?43:mode===2?82:mode===1?48:29;
   const foot=height-(portrait?311:mode===2?181:206)-(i%2?0:stagger);
   d.k=s;d.x=start+widths[i]/2+(mode===0?(i===0?1:-1)*(portrait?104:68):0);d.y=foot-177*s;
   start+=widths[i]+gap;
   if(!d.used&&(!drag||d!==drag.d)&&(!anim||anim.d!==d))pos(d.el,d.x,d.y,s);
 });
 positionHome();
 if(phase==='WIN')showFamily();
 prompt(savedText);
}
function initialize(m=mode){
 cancelHold();stage.classList.remove('near');drag=null;anim=null;wrong=0;
 mode=m;ratios=modes[m].ratios;order=makeOrder(ratios.length);expected=1;dolls=[];bursts=[];
 for(let id of ['waiting','inserting','moving','fx','family','closed'])$(id).replaceChildren();
 paintDiff();
 order.forEach(makeDoll);savedText='把娃娃由大到小裝進去吧！';
 change('READY');layout();renderHome();selectTheme(theme)
}
function replay(el,cls){el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls)}
function owl(yes=true){
 $('owlBody').classList.remove('look','hoot');replay($('owlBody'),yes?'hoot':'look');
}
function point(e){
 const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(stage.getScreenCTM().inverse())
}
function begin(e,d){
 if(phase!=='READY'||!d||d.used)return;
 const p=point(e);
 drag={id:e.pointerId,d,p,x:d.x,y:d.y,tilt:0,moved:false};
 change('DRAGGING');
 try{stage.setPointerCapture(e.pointerId)}catch{}
 d.el.classList.remove('happy');d.el.querySelector('.floor').style.visibility='hidden';
 $('moving').append(d.el);
 pos(d.el,d.x,d.y,d.k*1.04);
 play('pick')
}
function closeTo(x,y){return ((x-home.x)/(218*k))**2+((y-home.y+42*k)/(236*k))**2<=1}
function motion(e){
 if(!drag||drag.id!==e.pointerId)return;
 const p=point(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y;
 if(Math.hypot(dx,dy)>12)drag.moved=true;
 drag.tilt=Math.min(9,Math.max(-9,drag.tilt*.66+(drag.d.x+dx-drag.x)*.17));
 drag.x=drag.d.x+dx;drag.y=drag.d.y+dy;
 drag.near=closeTo(drag.x,drag.y)||closeTo(p.x,p.y);
 stage.classList.toggle('near',drag.near&&drag.moved);
 pos(drag.d.el,drag.x,drag.y,drag.d.k*1.04,drag.tilt)
}
function putBack(d){
 const index=order.indexOf(d.r),next=order.slice(index+1).find(r=>dolls[r].el.parentNode===$('waiting'));
 $('waiting').insertBefore(d.el,next?dolls[next].el:null);
 d.el.querySelector('.floor').style.visibility='';pos(d.el,d.x,d.y,d.k);
}
function finishDrag(e,cancel=false){
 if(!drag||drag.id!==e.pointerId)return;
 if(!cancel)motion(e);
 const {d,x,y,tilt,near,moved}=drag;drag=null;stage.classList.remove('near');
 if(!moved||cancel){
  putBack(d);change('READY');
  if(!cancel){replay(d.el,'happy');if(d.r===ratios.length-1)play('squeak');else play('hello')}
  return;
 }
 drop(d,x,y,tilt,near)
}
function drop(d,x,y,tilt,near){
 anim={d,x,y,tilt,near,start:clock,match:d.r===expected,small:d.r>expected,hit:false,cap:false,swap:false};
 change('NESTED_STEP');
 if(!near)return;
 d.el.classList.remove('help');
 if(anim.match){
  wrong=0;prompt('剛剛好！再找下一隻囉！')
 }else{
  wrong++;owl(false);
  prompt(anim.small?'裡面還有空間，先找大一點的喔！':'先找小一點的娃娃喔！');
 }
}
function returnDone(d){
 set($('dropZone'),{opacity:1});
 putBack(d);anim=null;change('READY');
 if(wrong>=2)dolls[expected].el.classList.add('help')
}
function setLid(x,y,s,a){pos($('lid'),x,y,s,a)}
function animateStep(){
 const b=anim,d=b.d,t=clock-b.start,el=d.el;
 if(!b.near){
  const p=ease(t/315);
  pos(el,mix(b.x,d.x,p),mix(b.y,d.y,p)-36*Math.sin(p*Math.PI),d.k*(1.04-.04*p),b.tilt*(1-p));
  if(p>=1)returnDone(d);
  return;
 }
 const targetY=home.y-159*d.k;
 if(t<210){
  set($('dropZone'),{opacity:1-ease(t/210)});
  const p=ease(t/210);
  pos(el,mix(b.x,home.x,p),mix(b.y,targetY,p)-Math.sin(Math.PI*p)*48,d.k*(1.04-.04*p),b.tilt*(1-p));return
 }
 if(el.parentNode===$('moving'))$('inserting').append(el);
 const deep=b.match?home.y+24*k:b.small?home.y+11*k:targetY;
 if(t<436){
  const p=ease((t-210)/226);
  pos(el,home.x,mix(targetY,deep,p),d.k*(1-(b.match?.18:.03)*p));return
 }
 if(!b.hit){
  b.hit=true;play(b.match?'clack':'wobble');
  if(b.match){owl();spark(home.x,home.y-34,10)}
 }
 if(!b.match){
  const p=clamp((t-436)/363);
  if(p<1){pos(el,home.x+Math.sin(p*4*Math.PI)*16,deep,d.k*.97,Math.sin(p*4*Math.PI)*11);return}
  const q=ease((t-799)/481);
  if(q>.18&&el.parentNode!==$('moving'))$('moving').append(el);
  pos(el,mix(home.x,d.x,q),mix(deep,d.y,q)-Math.sin(q*Math.PI)*200,d.k*(.97+.03*q),9*Math.sin(q*6.283));
  if(q===1)returnDone(d);return
 }
 if(!b.cap){
  b.cap=true;$('lid').innerHTML=model('cap',expected-1);
 }
 const p=ease((t-436)/425);
 setLid(mix(lidSpot.x,home.x,p),mix(lidSpot.y,home.y,p)-Math.sin(Math.PI*p)*175,mix(lidSpot.k,k,p),7*(1-p)-10*Math.sin(p*Math.PI));
 set(el,{opacity:1-clamp(p*1.35)});set($('dropZone'),{opacity:0});
 if(p<1)return;
 const last=d.r===ratios.length-1;
 if(!b.swap){
  b.swap=true;d.used=true;el.remove();
  for(const id of ['back','bowl','lid','dropZone'])set($(id),{opacity:0});
  $('closed').innerHTML=model('full',expected-1);play('close');spark(home.x,home.y-105,9)
 }
 const q=clamp((t-861)/320);
 pos($('closed'),home.x,home.y+9*Math.sin(2*Math.PI*q),k*(1+.048*Math.sin(Math.PI*2*q)));
 if(q<.5)return;
 if(last){
  $('closed').innerHTML=model('full',0);win();return
 }
 const s=ease((t-1021)/339);
 if(!b.open){
   b.open=true;expected++;stage.dataset.expected=expected;
   renderHome();$('lid').innerHTML=model('cap',expected-1)
 }
 const z=k*(.84+.16*s);
 for(const id of ['back','bowl'])pos($(id),home.x,home.y,z);
 set($('dropZone'),{opacity:s});
 setLid(mix(home.x,lidSpot.x,s),mix(home.y,lidSpot.y,s)-Math.sin(Math.PI*s)*147,mix(z,lidSpot.k,s),s*7);
 if(s===1){anim=null;renderHome();change('READY')}
}
function showFamily(){
 $('family').innerHTML=times(ratios.length-1,i=>`<g>${model('full',i+1)}</g>`)
}
function win(){
 anim=null;change('WIN');winStart=clock;
 prompt('哇！全部住回家了！');owl();play('win');showFamily();
 spark(home.x,home.y-60,21);spark(0,0,60,true)
}
function dance(){
 const elapsed=clock-winStart,p=elapsed/2800;
 if(p>=1){initialize();return}
 const wave=Math.sin(p*8*Math.PI);
 pos($('closed'),home.x,home.y-26*Math.abs(wave),k*(1+.028*wave),wave*8);
 const a=[...$('family').children],factor=ease(elapsed/380);
 a.forEach((el,i)=>{
  const f=Math.sin(p*8*Math.PI+i*1.05),unit=ratios[i+1]*k;
  const x=portrait?width*(i+1)/(a.length+1):850+(i+.5)*675/a.length;
  pos(el,x,height-(portrait?350:240)-100*unit-Math.abs(f)*35,unit*.68*factor,f*10)
 })
}
function spark(x,y,n,rain=false){
 for(let i=0;i<n;i++){
  const u=Math.random(),a=i*Math.PI*2/n,el=add($('fx'));
  el.innerHTML=rain?`<rect x="-8" y="-11" width="16" height="22" rx="5" fill="${rainbow[i%6]}"/>`:stamp('star',0,0,.4+u*.64,i%2?'#ffcc57':'#ffed92');
  const item={el,x:rain?Math.random()*width:x,y:rain?-25:y,dx:rain?150-u*300:Math.cos(a)*(100+u*106),dy:rain?height+91:Math.sin(a)*(88+u*118)-68,born:clock+(rain?Math.random()*560:0),life:rain?1550+Math.random()*900:590+u*240,rain};
  bursts.push(item);pos(el,x,y,0)
 }
}
function effects(){
 for(let i=bursts.length-1;i>=0;i--){
  const b=bursts[i],p=(clock-b.born)/b.life;
  if(p<0)continue;
  if(p>=1){b.el.remove();bursts.splice(i,1);continue}
  const q=b.rain?p:1-(1-p)**3;
  pos(b.el,b.x+q*b.dx+(b.rain?Math.sin(12*p)*33:0),b.y+q*b.dy,Math.min(1,p*7,(1-p)*4),b.rain?p*560:90*p)
 }
}

// All audio is synthesized after the first gesture.
const AudioEngine=window.AudioContext||window.webkitAudioContext;
let audio=null,out=null,muted=false,audioError=false;
function unlock(){
 if(!AudioEngine)return;
 try{
  if(!audio){audio=new AudioEngine();out=audio.createGain();out.gain.value=muted?0:.58;out.connect(audio.destination)}
  if(audio.state!=='running')audio.resume().then(()=>audioError=false,()=>audioError=true);
  else audioError=false
 }catch{audioError=true}
}
function tone(f,dur,level,delay=0,to=f,type='sine'){
 if(!audio||!out||muted||audioError)return;
 const s=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay;
 s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+dur*.78);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(level,t+Math.min(.018,dur*.09));v.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(v);v.connect(out);s.start(t);s.stop(t+dur+.025)
}
function bell(f,d){tone(f,.46,.18,d);tone(f*2.01,.24,.045,d)}
function play(kind){
 switch(kind){
  case 'pick':tone(495,.12,.105,0,328,'triangle');break;
  case 'hello':tone(520,.2,.16,0,790);break;
  case 'clack':tone(280,.24,.25,0,165,'triangle');tone(633,.12,.11,.02,392);break;
  case 'close':tone(410,.16,.22,0,215,'triangle');bell(655,.09);bell(783,.21);break;
  case 'wobble':tone(265,.26,.21,0,174);tone(197,.28,.18,.17,253);break;
  case 'hoot':tone(425,.38,.2,0,347);tone(410,.42,.2,.22,288);break;
  case 'squeak':tone(670,.13,.11,0,1020);tone(1230,.19,.13,.095,590);break;
  case 'win':[523.25,587.33,659.25,784,880,1046.5].forEach((f,i)=>bell(f,i*.13+.1));break
 }
}
const ring=$('ring'),length=2*Math.PI*Number(ring.getAttribute('r'));
let holding=null;
set(ring,{'stroke-dasharray':length+' '+length,'stroke-dashoffset':length});
function cancelHold(){holding=null;ring.setAttribute('stroke-dashoffset',length)}
function tickHold(now){
 const q=clamp((now-holding.start)/800);ring.setAttribute('stroke-dashoffset',length*(1-q));
 if(q>=1){initialize();play('close')}
}
function action(el,id){
 if(el?.id==='reset'){
  if(holding||drag)return;
  holding={id,start:performance.now()};
  if(id!=='key')try{el.setPointerCapture(id)}catch{}
 }else if(el?.id==='sound'){
  muted=!muted;el.setAttribute('aria-pressed',!muted);
  $('speaker').setAttribute('d',muted?'M6-7L19 7M6 7L19-7':'M6-8q7 8 0 16M12-14q14 14 0 28');
  if(out)out.gain.setTargetAtTime(muted?0:.58,audio.currentTime,.01);
  if(!muted)play('hello')
 }else if(el?.matches('.theme')){
  selectTheme(themes.indexOf(el.dataset.theme));play('hello')
 }else if(el?.matches('.tab')){
  window.KPBDiffPicker?.open()
 }else if(phase==='WIN'){initialize()}
 else if(el?.id==='owl'){owl();play('hoot')}
}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;unlock();
 const el=e.target.closest('[role=button]');
 if(el?.matches('.doll')&&!holding){begin(e,dolls[+el.dataset.rank]);return}
 action(el,e.pointerId)
});
document.addEventListener('pointermove',motion);
for(let evt of ['pointerup','pointercancel','lostpointercapture']){
 document.addEventListener(evt,e=>{
  if(holding?.id===e.pointerId){if(evt==='pointerup')tickHold(performance.now());cancelHold()}
  if(drag?.id===e.pointerId)finishDrag(e,evt!=='pointerup')
 })
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){abort();return}
 if(!['Enter',' '].includes(e.key)||e.repeat)return;
 e.preventDefault();unlock();
 const el=e.target.closest('[role=button]');
 if(el?.matches('.doll')&&phase==='READY'){
  const d=dolls[+el.dataset.rank];change('DRAGGING');d.el.querySelector('.floor').style.visibility='hidden';
  $('moving').append(el);drop(d,d.x,d.y,0,true)
 }else action(el,'key')
});
document.addEventListener('keyup',e=>{if(holding?.id==='key'&&[' ','Enter'].includes(e.key))cancelHold()});
function abort(){if(drag)finishDrag({pointerId:drag.id},true);cancelHold()}
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',abort);
window.addEventListener('resize',()=>{abort();layout();if(phase==='WIN')for(const id of ['lid','bowl','back','dropZone'])set($(id),{opacity:0})});
document.addEventListener('visibilitychange',()=>{abort();prev=0});
function tick(now){
 clock+=Math.max(0,Math.min(48,now-(prev||now)));prev=now;
 if(holding)tickHold(now);
 if(phase==='NESTED_STEP')animateStep();
 else if(phase==='WIN')dance();
 effects();requestAnimationFrame(tick)
}
window.SELF_CHECK=()=>{
 const checks=[],check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 const route=['READY','DRAGGING','NESTED_STEP','READY','DRAGGING','NESTED_STEP','WIN','READY'];
 check('state_machine_valid',stage.dataset.state===phase&&route.slice(1).every((s,i)=>graph[route[i]].includes(s))&&(phase==='DRAGGING')===!!drag&&(phase==='NESTED_STEP')===!!anim,phase);
 const offset=+ring.getAttribute('stroke-dashoffset');
 check('reset_ring_idle_blank',holding?offset<=length&&offset>=0:Math.abs(offset-length)<.1,offset+' / '+length);
 const descending=a=>a.every((s,i)=>!i||a[i-1]>s);
 check('strict_decreasing_sizes',modes.every(m=>descending(m.ratios))&&descending(ratios)&&expected>=1&&expected<ratios.length&&order.some((r,i)=>r!==i+1),ratios.join(' > '));
 const present=themes.every(t=>modes[2].ratios.every((_,r)=>['full','open','cap','rest','inside'].every(prefix=>$(prefix+t+r))));
 const visible=[...document.querySelectorAll('[data-model]')];
 check('themes_available',present&&visible.length&&visible.every(e=>e.getAttribute('href')==='#'+e.dataset.model+themes[theme]+e.dataset.r)&&document.querySelector('.theme[aria-pressed="true"]').dataset.theme===themes[theme],themes[theme]);
 const html=document.documentElement.outerHTML;
 check('zero_emoji_and_external_refs',!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(html)&&!document.querySelector('script[src],img[src],link[href],image[href],use:not([href^="#"])'),'全內嵌');
 check('audio_unlock_ready',!!AudioEngine&&!audioError&&typeof unlock==='function',audio?audio.state:'等待首次操作');
 return {passed:checks.every(c=>c.passed),checks}
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);initialize(i);play('pick')}});
drawUI();initialize();requestAnimationFrame(tick)
})();
