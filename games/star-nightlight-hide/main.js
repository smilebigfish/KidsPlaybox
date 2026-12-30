'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],world=$('#world'),grid=$('#grid'),action=$('#action');
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const grad=(id,colors,rad=false,h=false)=>{let type=rad?'radialGradient':'linearGradient';return '<'+type+' id="'+id+'" '+(rad?'cy="45%" r="61%"':h?'':'x2="0" y2="1"')+'>'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</'+type+'>'};
const art=(body,v='0 0 100 100',cl='')=>`<svg aria-hidden="true" class="${cl}" viewBox="${v}">${body}</svg>`;
const use=(id,x=0,y=0,w=100,h=w)=>`<use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const dot=(x,y,r,col)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
const starPath='M44 10Q50 0 56 10L68 31L91 35Q102 37 94 46L77 64L80 88Q82 99 71 94L50 83L29 94Q18 99 20 88L23 64L6 46Q-2 37 9 35L32 31Z';
const star=(x,y,r,fill='#ffe49a',stroke='none',sw=0)=>`<path transform="translate(${x} ${y}) scale(${r/100}) translate(-50 -50)" fill="${fill}" d="${starPath}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const shine=(x,y,r,c='#fff0ab')=>`<path transform="translate(${x} ${y}) scale(${r/10})" d="M0 -13Q1 -2 10 0Q1 2 0 13Q-1 2 -10 0Q-1 -2 0 -13" fill="${c}"/>`;
$('#defs').innerHTML=grad('cream',['#fffef1','#ffedc7','#f4d6a3'])+grad('silk',['#ffefc9','#fff9dc','#f8d699'])+grad('coral',['#ffb790','#f4916a','#e87f61'])+grad('oak',['#eab14e','#f8d49f','#d29662','#bb794e'])+grad('gold',['#fff9cd','#ffe387','#f3a73e'])+grad('lit',['#fffef2','#fffbc3','#ffe890','#ffc962'],true)+grad('cloud',['#fff6db','#f9e1d6','#c4c1df'])+grad('cap',['#b2b7ec','#767bb5','#545a92'])+grad('house',['#394a70','#4b5e84','#536c91'])+grad('roof',['#8590af','#656d92','#51597f'])+grad('shade',['#fff1d5','#705477'])+grad('halo',['#fff7ba9c','#ffda8700'],true)+
`<g id="round"><circle cx="50" cy="51" r="47" fill="#c8915c" stroke="#89604a" stroke-width="3"/><circle cx="50" cy="48" r="46" fill="url(#cream)" stroke="#e2bd88" stroke-width="3"/><circle cx="50" cy="48" r="40" fill="none" stroke="#fff9e3" stroke-width="3"/></g>
<symbol id="buttonStar" viewBox="0 0 100 100">${star(50,50,94,'url(#gold)','#a36736',6)}${star(50,47,78,'none','#fff6b6',4)}<path d="M22 44L41 40L50 23" stroke="#fffceb" fill="none" stroke-width="6" stroke-linecap="round"/></symbol>
<symbol id="gem" viewBox="0 0 100 100">${star(50,50,94,'url(#cream)','#996840',8)}${star(50,50,73,'url(#gold)')}</symbol>`;
const timerIcons=[`<g stroke="#587140" stroke-width="5" fill="#91be62"><path d="M23 63Q11 84 24 84L36 72H48Q58 98 67 76L65 58"/><path d="M49 51Q66 57 69 37C71 12 105 23 95 43Q91 52 80 52Q78 74 48 71L9 68Q-1 63 9 57Z"/><path fill="#6ba053" d="M9 58C15 13 62 19 67 58Z"/><path fill="none" d="M24 58L31 42L46 42L54 58M39 41V28"/></g>${dot(85,35,4,'#49502c')}`,use('buttonStar'),`<path stroke="#895638" stroke-width="5" fill="#ffddb1" d="M26 65C10 49 19 38 33 50L37 54V17C37 6 50 6 50 17V41Q58 29 64 41Q75 34 78 46Q91 43 89 61Q87 89 65 92Q43 96 26 65Z"/>`];
all('#timeOptions button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',art(timerIcons[i])));
$('#progress').insertAdjacentHTML('beforeend',art(use('buttonStar')));
let H=900;
function sky(){
 let n=791,r=()=>((n=n*16807%2147483647)/2147483647);
 $('#sky').setAttribute('viewBox','0 0 1600 '+H);
 let bricks=seq(16,i=>{let x=i%2?1275+r()*15:254+r()*12;return `<rect x="${x}" y="${245+(H-325)*Math.floor(i/2)/8+r()*33}" width="${30+r()*35}" height="24" fill="${i%3?'#22345e':'#b6c5e3'}" opacity=".2" rx="7"/>`});
 let edge=`<g transform="translate(168 211) rotate(-37)" stroke-linejoin="round"><path fill="#233153" opacity=".47" d="M0 0H620V75H50Z"/><rect fill="#996e61" stroke="#503e50" stroke-width="5" y="4" width="560" height="47"/><rect y="22" width="560" height="15" fill="#d89d7a" opacity=".54"/>${seq(5,i=>`<rect x="${i*110}" y="-20" rx="12" width="122" height="43" fill="url(#roof)" stroke="#353e65" stroke-width="4"/><path d="M${i*110+10} -12h95" stroke="#abb0c7" stroke-width="5" opacity=".6" stroke-linecap="round"/>`)}</g>`;
 let cloud=`<g transform="translate(0 ${H})"><path d="M-10 10V-135C36 -164 81 -145 93 -114C142 -152 202 -136 215 -87C243 -103 277 -76 277 -43Q325 -52 342 10Z" fill="url(#cloud)" stroke="#ffedcf" stroke-width="5"/>${shine(55,-76,8,'#fffefa')}${star(244,-48,33,'#ffedb2','#d99a63',5)}${shine(216,-23,6,'#fffefa')}</g>`;
 $('#sky').innerHTML=seq(98,i=>{let x=r()*1600,y=r()*H;return `<g style="animation:twinkle ${2+r()*5}s -${r()*4}s infinite">${i%6?dot(x,y,1+r()*2,i%2?'#ffdf9e':'#d4dcff'):shine(x,y,5+7*r())}</g>`})+
 `<g style="filter:drop-shadow(0 0 14px #ffda76aa)">${star(108,355,49,'url(#gold)','#ebbc66',4)}${shine(184,300,10)}${shine(66,440,7)}${star(1482,483,38,'url(#gold)','#efb861',4)}${shine(1430,372,11)}${shine(1553,437,6)}
 <path d="M1507 263A42 42 0 1 0 1551 319A39 39 0 0 1 1507 263" fill="url(#cream)"/>${star(1541,278,20)}</g>
 <path d="M252 ${H} V190L529 -24H1071L1348 190V${H}Z" fill="url(#house)" stroke="#2a395e" stroke-width="6"/>
 <path d="M260 225V${H}M1340 225V${H}" stroke="#9daccc" opacity=".18" stroke-width="9"/>${bricks+edge}<g transform="translate(1600 0) scale(-1 1)">${edge}</g>
 <rect x="231" y="${H-60}" width="1138" height="89" rx="21" fill="#ac8b85" stroke="#6e5961" stroke-width="4"/>
 <rect x="236" y="${H-55}" width="1128" height="69" rx="19" fill="#b69b90" stroke="#dabc9e" stroke-width="7"/>
 ${cloud}<g transform="translate(1600 ${H*.18}) scale(-.91 .83)">${cloud}</g>`;
}
function resize(){
 const w=innerWidth,h=innerHeight,oldH=H;
 H=Math.round(Math.max(870,Math.min(1300,h*1600/w)));
 const scale=Math.min(w/1600,h/H);
 world.style.height=H+'px';world.style.transform='translate(-50%,-50%) scale('+scale+')';
 if(oldH!==H||!$('#sky').childElementCount)sky();
}
resize();addEventListener('resize',resize);
$('#defs').insertAdjacentHTML('beforeend',grad('feather',['#e3b37f','#b57b54','#946047'])+grad('belly',['#fff5d9','#f3d8ad']));
$('#owlpic').innerHTML=`
<ellipse cx="141" cy="348" rx="92" ry="12" fill="#90718c" opacity=".24"/>
<g stroke="#895535" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" id="bird">
<path fill="#f8ac47" d="M99 328Q86 348 103 345Q109 357 116 345Q128 350 127 331M164 331Q164 353 175 345Q182 357 190 345Q210 348 193 328"/>
<ellipse cx="144" cy="288" rx="69" ry="53" fill="url(#feather)"/>
<ellipse cx="155" cy="296" rx="50" ry="42" fill="url(#belly)" stroke="none"/>
<path fill="none" stroke="#d8ad7e" d="M127 289q5 10 11 0m11 0q6 10 12 0m11 0q6 10 11 0M139 307q6 10 11 0m11 0q5 10 11 0"/>
<path fill="url(#feather)" d="M101 257Q69 263 64 308Q62 319 78 311Q68 333 91 321Q127 306 113 271"/>
<path fill="none" stroke="#e8b57e" d="M79 293Q86 306 95 288"/>
<path fill="url(#feather)" d="M88 211L78 178Q90 192 111 190Q154 168 191 188Q208 183 214 168Q220 185 212 209C242 288 109 300 85 249Q76 229 88 211Z"/>
<path fill="url(#belly)" stroke="none" d="M153 211C114 162 70 236 117 259Q155 275 195 254C236 218 187 170 153 211"/>
<g fill="#f3a284" stroke="none" opacity=".65"><ellipse cx="118" cy="241" rx="11" ry="6"/><ellipse cx="195" cy="236" rx="11" ry="6"/></g>
<path d="M114 225q10 14 22 -1M173 222q10 12 20 -2" stroke-width="5" fill="none"/>
<path fill="#ffc25a" d="M146 235Q155 221 164 234L156 248Z"/>
<path d="M56 215Q55 129 131 130Q177 129 193 170L96 200Q84 182 56 215Z" fill="url(#cap)" stroke="#545078"/>
<path d="M92 191Q113 154 181 154Q196 154 197 173Q141 170 102 205Q94 206 92 191" fill="url(#cream)" stroke="#71627a"/>
<circle cx="55" cy="215" r="15" fill="url(#cream)" stroke="#75637a"/>
</g>${star(95,158,16)}${dot(118,145,3,'#fff9ec')}${shine(74,180,5)}${star(34,302,26,'#ffe8a2','#d99a63',6)}`;
const pets={
 cat:['小貓','#fff3d9','#efbc87','point'],bun:['小兔','#fff9ed','#efcfc1','long'],bear:['小熊','#e9ba86','#bf7e51','round'],dog:['小狗','#ffedc8','#e6ae72','flop'],mouse:['小老鼠','#d7cdd3','#b29ba3','big'],panda:['熊貓','#fffdf2','#dfd9d6','round'],fox:['狐狸','#ffbf77','#e57848','point'],pig:['小豬','#ffdad7','#ef989e','pig'],koala:['無尾熊','#cedce4','#899db6','big'],frog:['小青蛙','#cce98f','#80bf74','frog'],chick:['小雞','#fff29b','#ffbf4b','tuft'],penguin:['企鵝','#8493b4','#475475','none']};
const keys=Object.keys(pets);
$('#defs').insertAdjacentHTML('beforeend',keys.map(k=>grad(k+'F',[pets[k][1],pets[k][1],pets[k][2]],true)).join(''));
function animal(k,sil=false){
 const [name,a,b,ear]=pets[k],f='url(#'+k+'F)',line='#7d503e',ink='#513336',pink='#f5a8a1';
 const e=(x,y,rx,ry,c,st='none',t='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${st}" transform="${t}"/>`;
 const p=(d,c,st='none',sw=2.4)=>`<path d="${d}" fill="${c}" stroke="${st}" stroke-width="${sw}"/>`;
 const both=v=>v+'<g transform="translate(180 0) scale(-1 1)">'+v+'</g>';
 let ears='',detail='',snout='',face='',front='',eyes='',y=ear==='long'?13:0;
 if(ear==='point'){
  ears=p(k==='cat'?'M32 80Q24 23 37 28Q49 31 75 53Z':'M29 85Q16 21 25 22Q46 24 73 53Z',f,line)+p(k==='cat'?'M38 65L37 39Q50 44 60 57Z':'M34 66L30 34L58 54Z',pink);
  detail=k==='cat'?both(p('M66 51Q72 74 77 48Z','#edbd88'))+p('M84 48Q90 80 96 48Z','#edbd88')+both(p('M44 107L20 104M43 113L22 118','none','#96604e',2)):both(p('M32 92Q52 82 90 119V139Q39 139 32 92','#fff4d9'));
 }
 if(ear==='long')ears=e(63,40,16,38,f,line,'rotate(-13 63 40)')+e(63,42,8,29,pink,'none','rotate(-13 63 42)');
 if(ear==='big'||ear==='round'){
  let d=ear==='big',x=d?36:48,r=d?27:20;
  ears=e(x,57,r,r,k==='panda'?ink:f,line)+e(x,57,r-8,r-8,k==='koala'?'#fff7e6':k==='panda'?'#806563':k==='bear'?'#f8ce95':pink);
 }
 if(ear==='flop')front=e(35,79,17,36,'#bb774d',line,'rotate(18 35 79)');
 if(ear==='pig')front=p('M34 78Q12 46 25 36Q54 32 65 51Z',b,line)+p('M34 64L28 42L50 48Z',pink);
 if(k==='panda')ears=e(51,46,21,21,ink,line)+e(51,46,12,12,'#806563');
 if(k==='koala')ears=p('M59 63C56 40 38 31 24 42L14 39L15 49Q3 56 8 69L3 78L13 80Q18 97 41 94Z',f,line)+e(34,67,19,19,'#fff1e5');
 if(k==='mouse')ears=e(38,50,27,27,f,line)+e(38,50,20,20,pink);
 if(k==='penguin')ears=p('M91 56Q76 46 78 36Q84 42 90 42',f,line);
 if(ear==='tuft')ears=p('M92 56Q58 40 65 25Q75 17 92 44',f,line);
 if(ear==='frog')ears=e(58,60,24,23,f,line);
 let head='M32 97C32 65 56 46 90 46S148 65 148 97C148 128 121 139 90 139S32 128 32 97Z';
 if(k==='panda')detail=both(e(60,94,18,20,'#51444b','none','rotate(25 60 94)'));
 if(k==='penguin')detail=p('M90 85C53 42 18 125 66 133Q90 141 114 133C162 125 127 42 90 85','#fff9e7');
 if(k==='fox')front=p('M27 84L42 93L26 95L38 102L24 108L56 123L56 96Z','#fff4d9');
 if(k==='dog')detail=e(60,91,22,25,'#dc965b');
 let ey=k==='frog'?70:95,eyeColor=k==='panda'?'#ffedd4':ink;
 const eye=both(p('M52 '+(ey-2)+'q8 10 17 0','none',eyeColor,4));
 eyes='<g class="eyesSleep">'+eye+'</g><g class="eyesOpen">'+both(e(61,ey,6.5,8,ink,k==='panda'?'#c5a9a0':'none')+dot(63,ey-3,2.5,'#fff'))+'</g>';
 if(['bear','dog'].includes(k))snout=e(90,111,23,16,'#fff1cd');
 if(k==='pig')snout=e(90,110,18,13,'#f59596','#bf6867')+both(e(83,110,3,5,'#97504d'));
 else if(k==='chick'||k==='penguin')snout=p('M78 104Q90 93 102 104L90 114Z','#ffa23e','#b26539');
 else if(k==='frog')snout=p('M75 102Q90 117 105 102','none',ink,3.2);
 else snout+=p('M90 106V111Q82 120 77 112M90 111Q98 120 103 112','none',ink,2.7)+(k==='koala'?e(90,98,10,14,ink):p('M84 101Q90 98 96 101Q100 104 90 109Q80 104 84 101Z',['cat','bun','mouse'].includes(k)?'#dc807d':ink,ink,1.5));
 let paws=both(e(55,140,17,11,f,line)+p('M50 138v5M58 138v5','none','#bb816c',1.5));
 let body=e(90,149,49,33,f,line)+e(90,148,31,26,'#fff5df');
 const group=both(ears)+p(head,f,line)+detail+both(front);
 return `<g stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${sil?'':body}<g transform="translate(0 ${y})">${group}${sil?'':both(e(52,ey+14,10,5,k==='panda'?'#f09d91':'#f8a09a'))+eyes+snout}</g>${sil?'':paws}</g>`;
}
function lamp(k){
 return `<div class="lamp" role="img" aria-label="${pets[k][0]}夜燈">${art(`
 <ellipse cx="70" cy="144" rx="43" ry="7" fill="#9d674b" opacity=".46"/>
 <rect x="46" y="117" width="48" height="27" rx="9" fill="url(#oak)" stroke="#92613c" stroke-width="3"/>
 <ellipse cx="70" cy="130" rx="25" ry="6" fill="#ffd887" stroke="#ac743f" stroke-width="2"/>
 ${star(70,69,139,'url(#lit)','#c78741',2.8)}${star(70,69,131,'none','#fff4b1',2.5)}
 <g class="silhouette" transform="translate(26 ${k==='bun'?29:32}) scale(.49)">${animal(k,true)}</g>
 ${shine(25,61,4,'white')}${shine(108,51,3.3,'white')}
 <g class="check" style="filter:drop-shadow(0 0 7px #ffffbf)"><circle cx="115" cy="108" r="19" fill="#67b897" stroke="#fffada" stroke-width="4"/><path d="M106 107L113 114L125 101" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,'0 0 140 155')}</div>`;
}
const fabric=[['#495a91','#8295c9','#576ba4','#758ac0','#435688'],['#635e98','#a39ed3','#736da6','#9f98c9','#5e6094'],['#496598','#93acd3','#647eb2','#8ea2d2','#536394']];
$('#defs').insertAdjacentHTML('beforeend',fabric.map((c,i)=>grad('fabric'+i,c,false,true)).join('')+grad('fold',['#22294766','#20345b00','#fff7ee27','#30355733']));
function curtain(side,t){
 const left=side==='left';
 const pattern=left?
 '<path d="M40 13A17 17 0 1 0 56 36A16 16 0 0 1 40 13" fill="#ffebac"/>'+shine(88,25,5)+star(69,67,18)+star(28,105,24)+star(93,110,17)+dot(19,55,2.6,'#ffebbd')+dot(66,92,2.4,'#ffebbd')+dot(71,33,2,'#fff1c6'):
 star(35,28,21)+star(97,30,17)+star(72,67,25)+star(100,106,22)+shine(41,101,5)+dot(108,61,2.4,'#fff1c6')+dot(29,83,2,'#fff1c6')+dot(49,51,2,'#fff1c6');
 return `<svg class="cloth ${side}" viewBox="0 0 122 130" preserveAspectRatio="none"><g transform="${left?'':'translate(122 0) scale(-1 1)'}">
 <path d="M-1 -2H122V115Q122 135 96 129Q72 124 59 130Q42 125 25 129Q4 133 -1 126Z" stroke="#39456e" stroke-width="2" fill="url(#fabric${t})"/>
 <path d="M28 0L37 55L40 0M80 0L86 39L95 0M10 130L18 83L23 129M53 129L60 54L68 129M92 128L103 68L107 130" fill="#2f406b" opacity=".29"/>
 <path d="M4 0H19L29 104ZM44 0H65L49 95ZM98 0H116L109 88Z" fill="#eaedff" opacity=".12"/>
 <path d="M0 0H122V126H0Z" fill="url(#fold)"/></g><g opacity=".89">${pattern}</g></svg>`;
}
function tie(t,r){
 return `<svg class="tied ${r?'r':''}" viewBox="0 0 42 140" preserveAspectRatio="none"><g transform="${r?'translate(42 0) scale(-1 1)':''}">
 <path d="M-2 -2H40Q34 55 14 84Q24 111 23 140H-2Z" stroke="#433c62" stroke-width="2" fill="url(#fabric${t})"/>
 <path d="M3 0H13L6 68ZM23 0H32L11 70ZM9 87L16 140H9Z" fill="#eee8ff" opacity=".24"/>
 ${star(18,28,13)}${shine(9,54,4)}${star(10,114,9)}
 <path d="M-2 77Q6 81 15 77L17 86Q6 90 -2 86Z" fill="url(#gold)" stroke="#92634e" stroke-width="1.5"/></g></svg>`;
}
function tile(k,i){
 let t=[0,2,1,1,0,2,2,1,0,0,2,1][i];
 return `<button class="win" data-pet="${k}"><span class="room">
 ${art(shine(17,48,4)+shine(80,24,5)+shine(86,70,3)+dot(27,21,1.6,'#fffacb')+dot(74,49,1.4,'#fffacb'),'0 0 100 100','windowStars')}
 ${art(animal(k),'0 0 180 150','pet').replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}
 ${tie(t,false)+tie(t,true)+curtain('left',t)+curtain('right',t)+art(use('buttonStar'),'0 0 100 100','knob')}</span>
 ${['top','a','b'].map(s=>art(use('gem'),'0 0 100 100','jewel '+s)).join('')}</button>`;
}
// 以瀏覽器即時合成短音效
let ac,bus,noise,muted=false;
function unlock(){
 try{
 if(!ac){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 ac=new Audio();bus=ac.createGain();bus.gain.value=muted?0:.44;bus.connect(ac.destination);
 noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.42),ac.sampleRate);
 let ar=noise.getChannelData(0);for(let i=0;i<ar.length;i++)ar[i]=Math.random()*2-1;
 }
 if(ac.state!=='running')ac.resume().catch(()=>{});
 }catch{}
}
document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);
function note(hz,delay=0,d=.7,v=.2,bend=0){
 if(!ac||muted)return;
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
 o.frequency.value=hz;if(bend)o.frequency.exponentialRampToValueAtTime(bend,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.015);
}
function bells(arr,interval=.12,v=.18){
 arr.forEach((f,i)=>{note(f,i*interval,1.1,v);note(f*2.01,i*interval,.4,v*.19)});
}
function whoosh(){
 if(!ac||muted)return;
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
 s.buffer=noise;f.type='lowpass';f.frequency.value=1200;f.frequency.exponentialRampToValueAtTime(420,t+.4);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.15,t+.12);g.gain.linearRampToValueAtTime(0,t+.41);
 s.connect(f);f.connect(g);g.connect(bus);s.start();
}
function victory(){
 bells([659.25,880,783.99,587.33,698.46,659.25,523.25,783.99,1046.5],.245,.14);
 [[220,329.63],[174.61,261.63],[196,293.66],[261.63,329.63,392]].forEach((ch,i)=>ch.forEach(f=>note(f,i*.49,1.7,.086)));
}
$('#sound').onclick=()=>{muted=!muted;$('#sound').setAttribute('aria-pressed',muted);$('#sound').setAttribute('aria-label',muted?'開啟聲音':'靜音');if(bus)bus.gain.value=muted?0:.44;if(!muted)bells([523.25,783.99])};
const levels=[{n:6,m:2},{n:9,m:2},{n:12,m:3}],times=all('#timeOptions button'),ring=$('#ring'),reset=$('#reset'),hint=$('#hint');
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('star-nightlight-hide');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const plaque=$('#diffPlaque');plaque.textContent=DIFF_NAMES[size];plaque.setAttribute('aria-label','目前難度'+DIFF_NAMES[size]+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
let size=readDiff(),mode='5s',phase='init',targets=[],tiles=[],found=new Set(),errors=0,hold=null,timers=new Set(),first=true;
const circumference=2*Math.PI*55;
ring.style.strokeDasharray=ring.style.strokeDashoffset=String(circumference);
const emptyRing=ring.style.strokeDashoffset;
function later(fn,t){let id=setTimeout(()=>{timers.delete(id);fn()},t);timers.add(id)}
function clearTimers(){timers.forEach(clearTimeout);timers.clear()}
function shuffle(arr){
 const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
const say=msg=>$('#bubble').innerHTML=msg;
function progress(){
 const txt='找到 '+found.size+' / '+targets.length;
 $('#topText').textContent=txt;
 $('#progress span').textContent=txt+' 隻';
 $('#stars').innerHTML=seq(targets.length,i=>i<found.size?art(use('buttonStar'),'0 0 100 100','filled'):art(star(50,50,92,'#dac19a','#ae8b68',5)));
 all('.lamp').forEach((l,i)=>{let ok=found.has(targets[i]);l.classList.toggle('done',ok);l.setAttribute('aria-label',pets[targets[i]][0]+'夜燈'+(ok?'，已找到':''))});
}
function controls(){
 paintDiff();
 times.forEach(b=>b.setAttribute('aria-pressed',b.dataset.time===mode));
 hint.disabled=phase==='won'||phase==='peek';
 action.hidden=!(phase==='won'||(phase==='memory'&&mode==='free'));
 action.textContent=phase==='won'?'再玩一次':'蓋起來';
 tiles.forEach((b,i)=>{
 let k=b.dataset.pet,open=b.classList.contains('open');
 b.disabled=phase!=='search'||open;
 b.setAttribute('aria-label','第'+(i+1)+'扇窗'+(open?'，'+pets[k][0]:'')+(found.has(k)?'，已找到':''));
 });
}
function newRound(){
 clearTimers();cancelHold();$('#rain').replaceChildren();grid.classList.remove('celebrate');
 found.clear();errors=0;grid.dataset.size=size;
 const {n,m}=levels[size];
 // 避免同一組夜燈使用相似剪影
 const group={panda:'bear',koala:'mouse',fox:'cat',pig:'frog'};
 const form=k=>group[k]||k;
 targets=[];
 for(let k of (first?['cat','bun']:shuffle(keys))){
  if(!targets.some(t=>form(t)===form(k)))targets.push(k);
  if(targets.length===m)break;
 }
 first=false;
 let others=shuffle(keys.filter(k=>!targets.includes(k)));
 if(size!==2)others.sort((a,b)=>Number(targets.some(t=>form(a)===form(t)))-Number(targets.some(t=>form(b)===form(t))));
 let deck=shuffle([...targets,...others.slice(0,n-m)]);
 $('#lamps').classList.toggle('trio',m===3);$('#lamps').innerHTML=targets.map(lamp).join('');
 grid.innerHTML=deck.map(tile).join('');tiles=all('.win');
 tiles.forEach(b=>b.onclick=()=>choose(b));
 progress();grid.getBoundingClientRect();reveal(false);
}
function reveal(peek){
 clearTimers();phase=peek?'peek':'memory';errors=0;
 let moving=false;
 for(const b of tiles){
  b.classList.remove('guide','wrong');b.querySelector('.tip')?.remove();
  if(!b.classList.contains('open'))moving=true;
  b.classList.add('open');
 }
 if(moving)whoosh();
 if(peek)bells([783.99,1046.5,1318.51]);
 say(peek?'再看一眼，<br>記住牠在哪裡！':mode==='free'?'慢慢看，記好了<br>就按「蓋起來」！':'看看夜燈，<br>記住動物的位置！');
 controls();
 if(peek||mode!=='free')later(closeCurtains,(moving?440:0)+(peek?1500:mode==='5s'?5000:3000));
}
function closeCurtains(){
 clearTimers();phase='closing';whoosh();
 for(const b of tiles)if(!found.has(b.dataset.pet))b.classList.remove('open');
 controls();say('點開窗簾，找出<br>夜燈裡的動物吧！');
 later(()=>{phase='search';controls()},440);
}
function choose(b){
 if(phase!=='search'||b.disabled||b.classList.contains('open'))return;
 const k=b.dataset.pet;
 b.classList.add('open');whoosh();
 if(targets.includes(k)){
  found.add(k);errors=0;tiles.forEach(t=>t.classList.remove('guide'));b.classList.add('found');
  bells([523.25,659.25,783.99,1046.5],.105);
  b.insertAdjacentHTML('beforeend','<span class="tip">找到囉！</span>');later(()=>b.querySelector('.tip')?.remove(),1650);
  say('找到'+pets[k][0]+'囉！<br>再找找看！');progress();
  if(found.size===targets.length)win();
 }else{
  errors++;b.classList.add('wrong');note(375,.12,.28,.28,172);
  if(errors>=2){
   const correct=tiles.find(t=>targets.includes(t.dataset.pet)&&!found.has(t.dataset.pet));
   if(correct)correct.classList.add('guide');
   say('看一看，哪扇窗<br>在發光呢？');
  }else say(pets[k][0]+'睡著了，<br>再找找看！');
  later(()=>{if(phase==='search'){b.classList.remove('wrong','open');controls()}},1240);
 }
 controls();
}
function shower(){
 const rain=$('#rain');rain.setAttribute('viewBox','0 0 1600 '+H);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 rain.innerHTML=seq(52,i=>'<g>'+star(0,0,10+Math.random()*22,['#ffdf79','#fff3c5','#ffc797','#fff6ab'][i%4],'#ffdd91',2)+'</g>');
 [...rain.children].forEach((g,i)=>{
 let x=662+(i%targets.length-(targets.length-1)/2)*134,end=Math.random()*1650,y=99;
 g.style.opacity=0;
 g.animate([{transform:`translate(${x}px,${y}px)`,opacity:.96},{transform:`translate(${x+(end-x)*.38}px,${Math.random()*165-60}px) rotate(70deg)`,opacity:1,offset:.25},{transform:`translate(${end}px,${H+36}px) rotate(390deg)`,opacity:.1}],{duration:1800+Math.random()*2000,delay:Math.random()*930,easing:'ease-in'});
 });
 later(()=>rain.replaceChildren(),5000);
}
function win(){
 phase='won';say('全都找到囉！<br>晚安，小動物！');
 tiles.forEach(b=>b.classList.remove('wrong','guide'));controls();
 later(()=>{grid.classList.add('celebrate');tiles.forEach(b=>b.classList.add('open'));controls();shower();victory()},480);
}
action.onclick=()=>{if(phase==='won')newRound();else if(phase==='memory'&&mode==='free')closeCurtains()};
$('#diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[size],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===size)return;size=i;store.set('diff',key);newRound()}});
times.forEach(b=>b.onclick=()=>{mode=b.dataset.time;if(phase==='won')controls();else reveal(false)});
hint.onclick=()=>{if(phase==='won'||phase==='peek')return;if(phase==='memory'&&mode==='free'){bells([784,1046]);say('看好位置後，<br>按「蓋起來」吧！');return}reveal(true)};
function cancelHold(){
 if(hold){clearTimeout(hold.timeout);cancelAnimationFrame(hold.frame);hold=null}
 reset.classList.remove('holding');ring.style.strokeDashoffset=emptyRing;
}
function beginHold(id){
 if(hold)return;
 const start=performance.now();hold={id,start};reset.classList.add('holding');
 const frame=()=>{if(!hold)return;let f=(performance.now()-start)/800;
 ring.style.strokeDashoffset=String(circumference*Math.max(0,1-f));
 if(f>=1)finishHold();else hold.frame=requestAnimationFrame(frame)};
 hold.frame=requestAnimationFrame(frame);hold.timeout=setTimeout(finishHold,800);
}
function finishHold(){if(!hold)return;const t=performance.now()-hold.start;if(t<800){hold.timeout=setTimeout(finishHold,800-t);return}cancelHold();newRound()}
reset.onpointerdown=e=>{if(e.button!==0||hold)return;e.preventDefault();reset.setPointerCapture(e.pointerId);beginHold(e.pointerId)};
reset.onpointermove=e=>{if(hold?.id!==e.pointerId)return;const r=reset.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelHold()};
reset.onpointerup=e=>{if(hold?.id===e.pointerId){if(performance.now()-hold.start>=800)finishHold();else cancelHold()}};
reset.onpointercancel=reset.onlostpointercapture=e=>{if(hold?.id===e.pointerId)cancelHold()};
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)beginHold('key')}};
reset.onkeyup=reset.onblur=()=>{if(hold?.id==='key')cancelHold()};
addEventListener('blur',cancelHold);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());
window.SELF_CHECK=()=>({
 targetCount:targets.length,
 uniqueSilhouetteMatch:new Set(targets).size===targets.length&&targets.every(k=>tiles.filter(b=>b.dataset.pet===k).length===1)&&all('.lamp').length===targets.length,
 noDuplicateTargetIds:tiles.filter(b=>targets.includes(b.dataset.pet)).length===targets.length&&new Set(tiles.map(b=>b.dataset.pet)).size===tiles.length,
 memoryModeValid:['5s','3s','free'].includes(mode),
 resetRingIdle:!hold&&ring.style.strokeDashoffset===emptyRing&&Math.abs(parseFloat(emptyRing)-circumference)<.001,
 starSync:all('#stars .filled').length===found.size&&all('.lamp.done').length===found.size,
 foundCount:found.size,phase,memoryMode:mode,windowCount:tiles.length
});
newRound();
