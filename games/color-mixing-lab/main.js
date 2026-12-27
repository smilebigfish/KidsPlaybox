'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),rnd=i=>{let x=Math.sin(i*127.1+52.7)*43758.5453;return x-Math.floor(x)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const P=(d,f='none',s='none',w=1.4,e='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+e+'/>';const E=(x,y,rx,ry,f,s='none',w=1.4,e='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+e+'/>';const C=(x,y,r,f,s='none',w=1.4,e='')=>E(x,y,r,r,f,s,w,e);const R=(x,y,w,h,rx,f,s='none',sw=1.4,e='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+e+'/>';const T=(x,y,t,size=20,fill='#416879',weight=700,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';const U=(id,tr='')=>'<use href="#'+id+'"'+(tr?' transform="'+tr+'"':'')+'/>';const G=id=>'url(#'+id+')';const grp=(x,y,c,sc=1,a=0,e='')=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+sc+')" '+e+'>'+c+'</g>';
const INPUT=['#e54640','#f6cf45','#388ac5','#fffdf4'],INPUT_ZH=['紅','黃','藍','白'];
// RYB cube anchors (subtractive pigment approximation). Normalize primary counts by max;
// trilinearly interpolate the eight pigment anchors, then tint toward white.
const ANCHORS={'000':[255,253,242],'100':[229,70,64],'010':[246,207,69],'001':[56,138,197],'110':[237,135,49],'011':[75,165,93],'101':[135,84,167],'111':[148,97,58]};
function mix(c){let [r,y,b,w]=c,n=r+y+b;if(!n)return w?[255,253,244]:[238,247,249];let m=Math.max(r,y,b),v=[r/m,y/m,b/m],rgb=[0,0,0];for(let i=0;i<8;i++){let k=i.toString(2).padStart(3,'0'),a=ANCHORS[k],p=[0,1,2].reduce((z,j)=>z*(k[j]==='1'?v[j]:1-v[j]),1);a.forEach((v,j)=>rgb[j]+=p*v)}const tones={'0,1,3':[54,112,83],'1,1,2':[99,76,133],'3,0,1':[160,55,103],'1,0,3':[54,75,144],'1,2,1':[147,149,63],'1,2,0':[241,158,64]};let key=[r,y,b].join(',');if(tones[key])rgb=tones[key];let tint=w/(w+n);return rgb.map(a=>Math.round(a+(255-a)*tint*.93))}
function hex(c){return '#'+c.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')}
function lab(rgb){let q=rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),[r,g,b]=q;let xyz=[(r*.4124564+g*.3575761+b*.1804375)/.95047,(r*.2126729+g*.7151522+b*.072175),(r*.0193339+g*.119192+b*.9503041)/1.08883].map(t=>t>.008856?t**(1/3):7.787*t+16/116);return [116*xyz[1]-16,500*(xyz[0]-xyz[1]),200*(xyz[1]-xyz[2])]}
function distance(a,b){let p=lab(a),q=lab(b);return Math.hypot(...p.map((x,i)=>x-q[i]))}
const COLOR_CHALLENGES=[
 ['紅色','Red','apple',[1,0,0,0]],['黃色','Yellow','banana',[0,1,0,0]],['藍色','Blue','whale',[0,0,1,0]],['橘色','Orange','carrot',[1,1,0,0]],['綠色','Green','frog',[0,1,1,0]],['紫色','Purple','grape',[1,0,1,0]],['粉紅','Pink','flower',[1,0,0,1]],['淡藍','Light Blue','whale',[0,0,1,1]],['天空藍','Sky Blue','cloud',[0,0,1,2]],['鵝黃','Pastel Yellow','flower',[0,1,0,1]],['薄荷綠','Mint Green','frog',[0,1,1,1]],['薰衣草紫','Lavender','flower',[1,0,1,1]],['珊瑚橘','Coral','flower',[2,1,0,1]],['奶油白','Cream','sun',[0,1,0,3]],['淺紫','Lilac','flower',[1,0,1,2]],['湖水綠','Aqua','whale',[0,1,2,1]],['紅橘','Red-Orange','apple',[2,1,0,0]],['黃綠','Yellow-Green','leaf',[0,2,1,0]],['青綠','Teal','frog',[0,1,2,0]],['藍紫','Blue-Purple','grape',[1,0,2,0]],['洋紅','Magenta','berry',[2,0,1,0]],['咖啡棕','Brown','tea',[1,1,1,0]],['奶茶色','Milk Tea','tea',[1,1,1,1]],['磚紅','Brick Red','apple',[2,1,1,0]],['橄欖綠','Olive Green','leaf',[1,2,1,0]],['焦糖橘','Caramel','tea',[1,2,0,1]],['莓果紫','Berry','berry',[3,0,1,0]],['森林綠','Forest Green','leaf',[0,1,3,0]],['檸檬黃','Lemon','banana',[0,3,0,1]],['桃粉','Peach','peach',[1,1,0,2]],['深藍','Deep Blue','whale',[1,0,3,0]],['葡萄紫','Grape','grape',[1,1,2,0]],['白色','White','cloud',[0,0,0,1]],['淡粉','Soft Pink','flower',[1,0,0,3]],['杏橘','Apricot','peach',[1,2,0,0]],['淺青綠','Pale Green','leaf',[0,1,1,2]]
].map(([zh,en,object,recipe])=>({zh,en,object,recipe,rgb:mix(recipe)}));
const same=(a,b)=>a.every((v,i)=>v===b[i]);function lookup(c){let direct=COLOR_CHALLENGES.find(x=>same(c,x.recipe));if(direct)return direct;let rgb=mix(c),list=COLOR_CHALLENGES.map(v=>({v,d:distance(v.rgb,rgb)})).sort((a,b)=>a.d-b.d);return list[0].v}
function droplet(x,y,r,color,mono=false){return grp(x,y,P('M0-25C-4-13-20 0-20 12C-20 24-11 30 0 30C11 30 20 24 20 12C20 0 4-13 0-25Z',mono?'#fff':color,mono?'#444':'#79909a',1.7)+(!mono?P('M-10 5Q-15 13-7 21','none','#fff',3):''),r/25)}
function obj(type,c,mono=false){
 // Each illustration is constructed at a common 100-unit scale. A continuous
 // silhouette, weight-matched outlines and true, clipped interior reflections.
 const rgb=c.slice(1).match(/../g).map(v=>parseInt(v,16)),blend=(v,k)=>'#'+rgb.map((u)=>Math.round(u+(v-u)*k).toString(16).padStart(2,'0')).join(''),
 f=mono?'#fff':c,o=mono?'#373431':blend(50,.48),shade=mono?'#fff':blend(25,.17),lite=mono?'#fff':blend(255,.36),leaf=mono?'#fff':'#92b77c',leafInk=mono?'#373431':'#68855b',dark=mono?'#373431':'#665346',
 eye=(x,y,r=3.2)=>C(x,y,r,dark)+C(x-r*.27,y-r*.3,r*.33,'#fff'),h=(d,w=2.2)=>mono?'':P(d,'none','#fff',w,'opacity=".62"'),
 detail=(d,st=o,w=1.25)=>P(d,'none',st,w),line=(d,fill=f,w=1.65,stroke=o)=>P(d,fill,stroke,w);
 if(type==='apple'){
 let body='M50 28C37 24 27 15 17 27C0 42 6 67 20 83C29 94 41 96 50 89C59 96 72 94 81 83C95 67 100 40 82 27C72 15 62 24 50 28Z';
 return detail('M50 29Q48 16 58 8',dark,3)+line('M53 20C57 8 73 6 85 12C77 22 65 27 53 20Z',leaf,1.4,leafInk)+detail('M57 19Q70 14 80 13',leafInk,1)+line(body)+(!mono?P('M15 57C20 78 35 90 50 86C66 90 84 73 89 55C93 76 70 99 50 89C32 100 10 79 15 57Z',shade):'')+h('M25 29C16 35 14 45 17 52',3.2)+h('M23 57L24 60',2.6)}
 if(type==='peach'){
 let body='M50 27C32 12 12 22 8 45C2 70 24 88 50 96C76 88 98 70 92 45C88 22 68 12 50 27Z';
 return line('M50 27C44 12 63 5 78 12C76 25 64 29 50 27Z',leaf,1.4,leafInk)+detail('M50 27Q62 17 74 14',leafInk,1)+line(body)+(!mono?P('M10 53Q20 82 50 92Q80 82 90 52C88 73 75 87 50 96C25 87 12 73 10 53Z',shade):'')+detail('M50 30C38 48 44 73 50 88',o,1.35)+h('M22 33Q13 43 16 55',3)}
 if(type==='banana'){
 let body='M14 42C30 54 50 50 65 32C71 24 73 15 74 10L86 7C92 34 77 68 51 84C37 92 19 95 10 81C3 70 5 53 14 42Z';
 return line('M14 42L7 36L3 42L10 50Z',mono?'#fff':'#9c805e',1.3,dark)+line('M73 12L72 5L85 2L88 8Z',leaf,1.3,leafInk)+line(body)+(!mono?P('M8 63C17 83 35 83 53 72C70 61 82 40 86 20C86 47 72 72 51 84C25 101 6 88 8 63Z',shade):'')+detail('M13 51C32 65 57 55 72 32',o,1.5)+h('M18 48C32 55 46 52 55 47',2.6)}
 if(type==='frog'){
 let body='M21 36C10 18 20 8 33 10C44 11 49 18 50 21C51 18 56 11 67 10C80 8 90 18 79 36C92 43 98 57 91 72C83 92 17 92 9 72C2 57 8 43 21 36Z';
 return line(body)+(!mono?P('M11 61C19 82 39 85 50 85C61 85 81 82 89 61Q96 88 50 91Q4 88 11 61Z',shade):'')+E(31,27,11,13,'#fffef5',o,1.25)+E(69,27,11,13,'#fffef5',o,1.25)+eye(32,29,5)+eye(68,29,5)+(!mono?E(23,61,8,4.5,'#f2b1a3')+E(77,61,8,4.5,'#f2b1a3'):'')+C(45,47,1.2,o)+C(55,47,1.2,o)+detail('M31 61C41 75 59 75 69 61',o,1.9)+h('M17 46Q21 40 26 39',2.25)}
 if(type==='whale'){
 let body='M7 61C7 36 30 24 52 34C66 40 71 53 77 54C83 55 87 50 91 42Q97 39 96 48C95 55 91 61 86 64Q97 70 96 76Q94 80 88 78L77 72C65 87 43 90 26 85C14 81 7 74 7 61Z';
 return line(body)+line('M8 65C25 78 55 80 77 72C65 87 43 90 26 85C15 82 9 76 8 65Z',mono?'#fff':lite,1.15)+line('M45 60C49 68 58 76 64 69L62 58Z',shade,1.25)+eye(25,54,3.8)+detail('M13 63Q19 68 25 64',o,1.4)+detail('M43 30Q36 17 28 22M46 29Q47 11 54 14M49 30Q59 17 66 23',mono?o:'#78aebd',2)+h('M16 45Q23 36 35 36',2.5)}
 if(type==='carrot'){
 let body='M34 29C42 24 55 24 64 29C74 37 60 59 24 91Q17 97 19 85C24 53 26 38 34 29Z';
 return line('M42 30C27 25 18 12 28 8C38 6 47 21 48 26C44 15 44 4 52 4C62 5 59 18 54 29C67 13 78 12 81 19C82 26 65 30 57 34Z',leaf,1.5,leafInk)+detail('M48 28Q43 17 32 12M53 28Q55 15 54 9',leafInk,1)+line(body)+(!mono?P('M20 87Q48 57 63 32Q71 47 24 91Q18 97 20 87Z',shade):'')+detail('M36 40L48 44M31 54L42 58M27 69L36 72',o,1.45)+h('M33 37Q28 49 27 56',2.1)}
 if(type==='leaf'){
 let body='M22 76C7 58 12 34 35 20C51 10 70 13 88 9C88 37 78 64 57 77C45 84 31 85 22 76Z';
 return line(body)+(!mono?P('M22 76C42 64 70 31 88 9C88 37 78 64 57 77C45 84 31 85 22 76Z',shade):'')+detail('M13 90Q39 68 77 24',o,2)+detail('M34 69Q29 54 27 45M46 57Q59 58 70 50M56 46Q50 32 48 28M65 37Q74 36 79 32',o,1.3)+h('M26 33Q38 20 50 21',2.1)}
 if(type==='grape'){
 let a=detail('M50 22Q49 11 43 5',dark,2.8)+line('M49 19C58 7 72 7 83 15C72 25 61 28 49 19Z',leaf,1.4,leafInk)+detail('M51 19Q64 14 78 15',leafInk,1);
 for(let [x,y,r] of [[34,30,14],[58,30,14],[75,44,12],[23,48,12],[45,49,15],[63,57,13],[32,66,13],[52,72,13],[44,85,10]])a+=C(x,y,r,f,o,1.25)+(!mono?E(x-r*.25,y-r*.29,r*.32,r*.18,lite,'none'):'' );
 return a}
 if(type==='berry'){
 let body='M49 28C30 17 14 30 19 51C23 72 40 90 50 95C60 90 77 72 81 51C86 29 69 17 49 28Z',s=line(body)+line('M49 31L38 19L22 19Q34 9 48 19L54 8Q57 16 56 22Q72 10 80 20L62 25L56 34Z',leaf,1.4,leafInk);
 for(let [x,y] of [[33,42],[50,41],[67,43],[40,54],[60,56],[31,62],[49,68],[65,68],[50,82]])s+=E(x,y,1.55,2.55,mono?o:lite,o,.5);
 return s+h('M25 38Q21 47 24 54',2.1)}
 if(type==='tea'){
 let s=E(46,86,39,8,mono?'#fff':lite,o,1.2)+line('M75 34C99 25 101 58 81 64L72 65L72 54L81 55C90 51 90 40 82 42L74 45Z',mono?'#fff':lite,1.4)+line('M11 24H80L73 75Q71 84 46 85Q21 84 19 75Z')+E(45.5,24,34.5,11,mono?'#fff':lite,o,1.5)+E(45.5,25,28,6,mono?'#fff':shade,o,.9)+h('M23 36L27 64',2.6)+detail('M36 12Q30 8 37 3M51 12Q45 8 52 3',mono?o:'#c5bbb0',1.65);
 return s}
 if(type==='cloud'){
 let body='M21 70C8 70 3 60 8 49C11 43 17 40 25 41C22 27 32 15 46 15C57 15 66 22 70 32C83 25 95 36 94 50C105 63 91 74 79 74H27Q23 74 21 70Z';
 return line(body)+(!mono?P('M9 59Q29 68 43 62Q65 73 95 59Q94 74 79 74H27Q9 74 9 59Z',shade):'')+h('M28 38Q30 23 42 22',2.7)}
 if(type==='sun'){let s='';for(let i=0;i<12;i++)s+=grp(50,50,P('M0-32L0-43','none',o,3,mono?'':'opacity=".75"'),1,i*30);return s+C(50,50,26,f,o,1.65)+(!mono?C(50,50,20,lite,'none',0,'opacity=".38"'):'')+h('M35 38Q40 29 49 29',2.5)}
 // Continuous petal silhouette, hand-drawn lobes rather than intersecting ellipses.
 let stem=line('M50 47C49 62 49 77 50 94L54 94C53 78 54 62 54 47Z',leaf,1.2,leafInk)+line('M51 78Q24 81 20 61Q44 59 51 78ZM54 73Q67 53 81 61Q78 78 54 78Z',leaf,1.2,leafInk)+detail('M25 65Q39 69 49 77M57 74Q70 66 76 64',leafInk,1);
 let petals='M50 16C38 0 22 9 25 26C7 20 0 38 14 48C2 62 17 75 31 66C33 84 52 84 56 68C70 80 86 69 79 54C97 52 99 34 83 27C85 9 66 5 58 19Q54 16 50 16Z';
 return stem+line(petals)+C(50,43,13,mono?'#fff':'#efd484',mono?o:'#aa9057',1.8)+(!mono?E(46,39,5,3,'#fff1b8'):'')+h('M31 18Q29 24 33 29',2)
}
function iconObj(type,c,x,y,w,h,mono=false){return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 100 100" aria-hidden="true">'+obj(type,c,mono)+'</svg>'}
function bag(){let a=COLOR_CHALLENGES.map((_,i)=>i);for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let queue=bag(),last=-1;function drawTarget(){if(!queue.length){queue=bag();if(queue[0]===last)[queue[0],queue[1]]=[queue[1],queue[0]]}last=queue.shift();return last}
let recent=[];try{let r=JSON.parse(KPBStorage('color-mixing-lab').get('colorLab.recent.v1')||'[]');recent=Array.isArray(r)?r.filter(c=>Array.isArray(c)&&c.length===4&&c.every(n=>Number.isInteger(n)&&n>=0)&&c.reduce((a,b)=>a+b,0)<=4&&c.reduce((a,b)=>a+b,0)>0).slice(0,16):[]}catch{}
const state={mode:'challenge',counts:[0,0,0,0],target:drawTarget(),sound:true,solved:false,effect:null,old:[238,247,249],winCount:0,recentRecipes:recent};let timer=null,nextTimer=null,audio=null,previewOpen=false;
const total=()=>state.counts.reduce((a,b)=>a+b,0);function announce(t){$('live').textContent=t}
function clearTimers(){if(timer)window.clearTimeout(timer);if(nextTimer)window.clearTimeout(nextTimer);timer=nextTimer=null}
function rinse(renderNow=true){clearTimers();state.counts=[0,0,0,0];state.solved=false;state.effect=null;state.old=[238,247,249];if(renderNow){unlock();noise(.23,700,.026);render()}}
function record(c){state.recentRecipes=[c.slice(),...state.recentRecipes.filter(x=>!same(x,c))].slice(0,16);try{KPBStorage('color-mixing-lab').set('colorLab.recent.v1',JSON.stringify(state.recentRecipes))}catch{}}
function next(){state.target=drawTarget();rinse(false);announce('新的顏色挑戰');render()}
function mode(v){if(v===state.mode)return;state.mode=v;rinse(false);if(v==='challenge')state.target=drawTarget();render()}
function drop(i){if(i<0||i>3||state.solved||total()>=4)return;unlock();if(timer)window.clearTimeout(timer);state.old=mix(state.counts);state.counts[i]++;state.effect=i;record(state.counts);tone(350+i*65,220+i*48,.15,.025);tone(420,570,.11,.012,.10);let t=COLOR_CHALLENGES[state.target];if(state.mode==='challenge'&&(same(t.recipe,state.counts)||distance(t.rgb,mix(state.counts))<=6)){state.solved=true;state.winCount++;[523,659,784].forEach((v,i)=>tone(v,v*1.01,.25,.025,.16+i*.11));announce(t.zh+'，調色成功！');nextTimer=window.setTimeout(next,2200)}else announce(lookup(state.counts).zh);timer=window.setTimeout(()=>{state.effect=null;render()},520);render()}
function unlock(){if(!state.sound)return;try{let A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A;if(audio?.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(f,e,d=.16,v=.025,delay=0){if(!state.sound||!audio)return;try{let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(e,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.022);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d+.02)}catch{}}
function noise(d,f,v){if(!state.sound||!audio)return;try{let n=Math.ceil(audio.sampleRate*d),b=audio.createBuffer(1,n,audio.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);let s=audio.createBufferSource(),g=audio.createGain(),l=audio.createBiquadFilter();s.buffer=b;l.type='lowpass';l.frequency.value=f;g.gain.value=v;s.connect(l).connect(g).connect(audio.destination);s.start()}catch{}}
function button(x,y,w,h,a,label,art,on=false,opt={}){return '<g data-action="'+a+'" role="button" tabindex="0" aria-label="'+esc(label)+'"'+(opt.toggle?' aria-pressed="'+on+'"':'')+'>'+R(x,y+4,w,h,12,'#8b9c9c','none',0,'opacity=".17"')+R(x,y,w,h,12,opt.green?G('green'):on?G('on'):G('card'),opt.green?'#4b9262':on?'#d0ad65':'#9fb9c1',on?2.5:1.6,'class="hit"')+art+'</g>'}
function background(){let s=R(0,0,1280,800,0,G('sky'))+R(0,630,1280,100,0,G('wood'))+P('M0 630H1280','none','#c4a477',1.6)+P('M0 633H1280','none','#fff1ce',2)+R(0,731,1280,69,0,'#e3edf0','#b1c9cd',1.5);
 for(let j=0;j<8;j++)s+=P('M0 '+(637+j*12)+'Q430 '+(642+j*12)+' 800 '+(636+j*12)+'T1280 '+(637+j*12),'none','#c8a67d',.9,'opacity=".48"');return s}
function banner(){let c=state.mode==='challenge'?COLOR_CHALLENGES[state.target]:total()?lookup(state.counts):null,s=R(252,18,776,132,21,'#fffdf5','#a1bfc8',2);
 if(!c)return s+grp(640,83,'<g color="#779bab">'+U('flaskIcon','translate(-16 -16) scale(1.7)')+'</g>');
 let color=state.mode==='challenge'?hex(c.rgb):hex(mix(state.counts));
 s+=iconObj(c.object,color,279,28,115,110)+C(482,84,42,color,'#899b9e',2.3)+T(650,75,c.zh,35,'#3d5e70',800)+T(650,108,c.en,22,'#688596',650);
 if(state.mode==='challenge'&&!state.solved){let drops=c.recipe.flatMap((n,j)=>Array(n).fill(j));drops.forEach((j,i)=>{s+=droplet(923+(i-(drops.length-1)/2)*39,82,16,INPUT[j])})}
 if(state.solved)s+=C(936,83,30,'#81b779','#5b9963',2)+P('M921 82L933 94L951 72','none','#fff',5);
 return s}
const X=[139,322,958,1141];
function dropper(i){let x=X[i],col=INPUT[i],outline=['#a84c48','#b48d36','#447fa5','#9baeb2'][i],s='<g data-action="drop:'+i+'" role="button" tabindex="0" aria-label="'+INPUT_ZH[i]+'色滴管">'+R(x-75,180,150,433,25,'#fff','none',0,'fill-opacity="0" class="hit"');
 let art=E(0,349,55,22,G('softShadow'))+
 // Rubber bulb silhouette is a single seamless cubic curve, narrowing into the collar.
 P('M-25 135C-27 117-48 100-49 68C-50 31-30 5 0 5C30 5 50 31 49 68C48 100 27 117 25 135Z',G('bulb'+i),outline,1.8)+
 P('M-31 53C-30 32-17 21-2 19','none','#fff',5,'opacity=".68"')+P('M-24 118C-14 124 14 124 24 118','none',outline,1.3,'opacity=".55"')+
 // Collar overlaps the glass mouth; subtle banding gives a tactile edge.
 R(-37,130,74,18,8,G('bulb'+i),outline,1.6)+R(-35,132,70,4,2,'#fff','none',0,'opacity=".28"')+R(-32,147,64,10,4,G('glassLip'),'#7d9ca5',1.2)+
 P('M-23 156H23V259C23 276 13 283 9 291C7 297 6 308 6 320C6 325 3 330 0 330C-3 330-6 325-6 320C-6 308-7 297-9 291C-13 283-23 276-23 259Z',G('glass'),'#79a5b6',1.9)+
 P('M-16 215C-5 211 5 211 16 215V259C16 271 7 279 4 290L3 319Q0 325-3 319L-4 290C-7 279-16 271-16 259Z',col,'none',0)+
 E(0,215,16,4,col,'none',0)+E(0,213,14,2.5,'#fff','none',0,'opacity=".35"')+
 P('M-23 156H23V259C23 276 13 283 9 291C7 297 6 308 6 320C6 325 3 330 0 330C-3 330-6 325-6 320C-6 308-7 297-9 291C-13 283-23 276-23 259Z',G('glassShade'),'none',0)+
 P('M-16 166V202M-12 225V255Q-12 265-7 272','none','#fff',3.2,'opacity=".7"')+P('M17 164V256','none','#77adbf',1.4,'opacity=".43"');
 s+=grp(x,207,art)+droplet(x,576,19,col);
 return s+'</g>'}
function flask(){let col=hex(mix(state.counts)),old=hex(state.old),n=total(),y=642-(n?100+(n-1)*45:0);
 let silhouette='M586 246H694V314C694 339 709 357 735 377C781 411 812 457 812 515C812 602 742 652 640 656C538 652 468 602 468 515C468 457 499 411 545 377C571 357 586 339 586 314Z';
 let s=E(640,687,230,27,G('softShadow'))+
 // Solid wooden cradle below the rounded flask, support blocks behind glass.
 P('M482 594C478 584 464 583 458 595L443 643V674Q443 680 450 680H467Q474 680 474 673V648L494 607Z',G('woodSide'),'#ac865b',1.7)+
 P('M798 594C802 584 816 583 822 595L837 643V674Q837 680 830 680H813Q806 680 806 673V648L786 607Z',G('woodSide'),'#ac865b',1.7)+
 P(silhouette,G('glass'),'#83a9b5',2.25);
 if(n){let ac=state.effect!==null?'class="liquid" style="--rise:'+(n===1?80:45)+'px;--old:'+old+';--new:'+col+'"':'';
 let body='M440 '+y+'C520 '+(y-17)+' 583 '+(y-17)+' 640 '+(y-3)+'C697 '+(y+11)+' 760 '+(y+11)+' 840 '+y+'V680H440Z';
 s+='<g clip-path="url(#beaker-clip)"><g '+ac+'>'+P(body,col,'none',0,state.effect!==null?'class="liquidColor"':'')+P(body,G('liquidShade'))+P('M462 '+y+'C532 '+(y-19)+' 592 '+(y-18)+' 640 '+(y-3)+'C688 '+(y+12)+' 748 '+(y+10)+' 818 '+y+'C765 '+(y+26)+' 707 '+(y+27)+' 640 '+(y+14)+'C572 '+(y+1)+' 512 '+(y+2)+' 462 '+y+'Z','#fff','none',0,'opacity=".17"')+
 P('M478 '+(y+2)+'C532 '+(y-11)+' 590 '+(y-12)+' 640 '+(y-1)+'C690 '+(y+10)+' 748 '+(y+11)+' 802 '+(y+1),'none','#fff',2,'opacity=".65"');
 for(let i=0;i<12;i++){let xx=492+rnd(i+13)*296,yy=y+30+rnd(i+45)*Math.max(8,631-y-30),r=3+rnd(i)*5;s+=C(xx,yy,r,'#fff','#f4ffff',.85,'class="bubble" opacity=".33" style="animation-delay:'+(-rnd(i)*2.8)+'s"')+C(xx-r*.27,yy-r*.28,r*.22,'#fff','none',0,'opacity=".62"')}s+='</g></g>'}
 s+=P(silhouette,G('glassShade'),'#83a9b5',1.3)+
 P('M597 261V314C597 345 575 365 561 377','none','#fff',5,'opacity=".76"')+P('M526 407C498 436 486 473 486 508','none','#fff',6,'opacity=".67"')+P('M491 542C501 584 533 609 566 623','none','#fff',3.6,'opacity=".45"')+
 P('M784 483C798 537 780 577 755 598','none','#d3f2f9',4,'opacity=".62"')+
 // Lip is a real elliptical ring; neck side lines deliberately end beneath it.
 E(640,247,64,19,G('glassLip'),'#7ca3b1',1.7)+E(640,245,53,10,'#e5f3f3','#8cbdca',1.45)+P('M582 245C589 234 607 231 628 230','none','#fff',3,'opacity=".8"')+
 // Front rail with bevel and capped joints.
 R(441,640,398,25,7,G('wood'),'#a98258',1.7)+P('M451 645H826','none','#fff1cf',2.8,'opacity=".65"')+P('M452 659H826','none','#b88b5d',1.3,'opacity=".65"')+C(461,652,5,'#ac8052','#8b6847',1.2)+P('M459 651L463 653','none','#ebd3a9',1.2)+C(819,652,5,'#ac8052','#8b6847',1.2)+P('M817 651L821 653','none','#ebd3a9',1.2);
 if(state.effect!==null){let x=X[state.effect],i=state.effect;s+=grp(640,237,'<g class="dropflow" style="--dx:'+(x-640)+'px;--dy:296px">'+droplet(0,0,13,INPUT[i])+'</g>')}
 if(state.solved){for(let i=0;i<16;i++){let x=640+Math.cos(i*2.4)*120,y=420+Math.sin(i*2.4)*140;s+=grp(x,y,P('M0-8Q1-1 8 0Q1 1 0 8Q-1 1-8 0Q-1-1 0-8Z','#fff5bf','#edce80',.7),1.2,0,'class="spark"')}}
 if(n&&state.mode==='challenge'&&!state.solved){let c=lookup(state.counts);s+=C(541,678,9,col,'#77949b',1.1)+T(650,684,c.zh+' '+c.en,18,'#42616d',750)}
 for(let i=0;i<4;i++)s+=C(586+i*36,706,9,i<n?'#83ad80':'#f5f0dc',i<n?'#69976a':'#b2bbaa',1.4);
 return s
}
function footer(){let s=button(17,739,92,55,'mode:free','自由實驗','<g color="#577f91">'+U('flaskIcon','translate(47 750) scale(1.1)')+'</g>',state.mode==='free',{toggle:true})+button(120,739,92,55,'mode:challenge','隨機挑戰','<g color="#577f91">'+U('shuffleIcon','translate(149 750) scale(1.1)')+'</g>',state.mode==='challenge',{toggle:true})+button(223,739,74,55,'sound','音效開關','<g color="#577f91">'+U(state.sound?'sound':'mute','translate(244 750) scale(1.05)')+'</g>',state.sound,{toggle:true})+
 button(1063,739,83,55,'preview','預覽 A4','<g color="#577f91">'+U('previewIcon','translate(1087 750) scale(1.05)')+'</g>')+button(1157,739,105,55,'print','列印 A4','<g color="#fff">'+U('print','translate(1169 750) scale(1.05)')+'</g>'+T(1230,774,'A4',22,'#fff',800),false,{green:true});return s}
function screen(){let s=background()+banner()+[0,1,2,3].map(dropper).join('')+flask()+button(1080,639,116,62,'rinse','清水沖洗',U('faucet','translate(1118 652) scale(1.1)'),total()===4&&!state.solved);if(total()===4&&!state.solved)s+=R(1077,636,122,68,14,'none','#cfad55',3.5,'class="ring" pointer-events="none"');
 if(state.solved)s+=button(827,637,122,66,'next','下一題','<g color="#fff">'+U('nextIcon','translate(866 654) scale(1.4)')+'</g>',false,{green:true});return s+footer()}
function render(){$('game').innerHTML=screen()}
function sheetRecipes(){let a=[...state.recentRecipes,[1,1,0,0],[0,1,1,0],[1,0,1,0],[1,0,0,1]];let out=[];for(let r of a){if(r.reduce((a,b)=>a+b,0)>1&&!out.some(x=>same(r,x)||lookup(x).zh===lookup(r).zh))out.push(r);if(out.length===4)break}return out}
function worksheet(){let s=R(0,0,794,1123,0,'#fffef9')+T(397,55,'【三色混色實驗室】A4 混色配方與連連看學習單',25,'#385b6b',900)+R(30,85,734,500,18,'#fffdf5','#b0c2c4',1.6)+T(397,121,'混色配方著色樂',25,'#385b6b',800);
 let rr=sheetRecipes();for(let i=0;i<4;i++){let y=180+i*97,r=rr[i],a=r.flatMap((n,j)=>Array(n).fill(j)),c=lookup(r);for(let j=0;j<a.length;j++){let x=84+j*91;s+=droplet(x,y,20,INPUT[a[j]]);if(j<a.length-1)s+=T(x+45,y+14,'+',27,'#4b5556',700)}s+=T(455,y+13,'=',30,'#4b5556',800)+C(515,y,25,'#fff','#7b8585',1.7,'stroke-dasharray="5 5"')+T(557,y-2,c.zh,20,'#49646b',800,'start')+T(557,y+23,c.en,16,'#63767a',600,'start');if(i<3)s+=P('M48 '+(y+46)+'H746','none','#c5d1cc',1,'stroke-dasharray="5 5"')}
 s+=T(397,565,'拿出蠟筆，在圈圈裡塗上調配出來的顏色吧！',17,'#526d72',500)+R(30,606,734,489,18,'#fffdf5','#b0c2c4',1.6)+T(397,646,'顏色物品連連看',25,'#385b6b',800)+T(397,678,'幫插圖著色，再用線連一連對應的顏色！',17,'#526d72',500);
 let pairs=[['紅色',INPUT[0],'apple','蘋果'],['黃色',INPUT[1],'banana','香蕉'],['藍色',INPUT[2],'whale','鯨魚'],['綠色','#4ba55d','frog','青蛙']],perm=[2,0,3,1];
 for(let i=0;i<4;i++){let y=725+i*91,o=pairs[i],right=pairs[perm[i]];s+=R(64,y-22,172,47,22,o[1],'#8d9a95',1.3)+T(150,y+9,o[0],23,i===1?'#584b2d':'#fff',800)+C(253,y,4.8,'#56686a')+C(518,y,4.8,'#56686a')+iconObj(right[2],right[1],541,y-37,74,74,true)+T(627,y+7,right[3],20,'#49646b',700,'start')}
 return s
}
function prepare(){$('sheet').innerHTML=worksheet()}function showPreview(){prepare();previewOpen=true;$('preview').classList.add('open');$('preview').setAttribute('aria-hidden','false');$('back').focus()}function hidePreview(){previewOpen=false;$('preview').classList.remove('open');$('preview').setAttribute('aria-hidden','true')}function printSheet(){prepare();window.print()}
function action(a){if(a.startsWith('drop:'))drop(+a.slice(5));else if(a==='rinse')rinse();else if(a==='next')next();else if(a.startsWith('mode:'))mode(a.slice(5));else if(a==='sound'){state.sound=!state.sound;if(state.sound)unlock();render()}else if(a==='preview')showPreview();else if(a==='print')printSheet()}
$('game').addEventListener('click',e=>{let a=e.target.closest('[data-action]');if(a)action(a.getAttribute('data-action'))});$('game').addEventListener('keydown',e=>{let a=e.target.closest('[data-action]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();action(a.getAttribute('data-action'))}});$('back').addEventListener('click',hidePreview);$('print-preview').addEventListener('click',printSheet);window.addEventListener('beforeprint',prepare);
window.verifyColorLab=()=>{let n=COLOR_CHALLENGES.length,keys=new Set(COLOR_CHALLENGES.map(c=>c.recipe.join(','))),colors=new Set(COLOR_CHALLENGES.map(c=>hex(c.rgb))),g=mix([0,1,1,0]),o=mix([1,1,0,0]),p=mix([1,0,1,0]),pink=mix([1,0,0,1]),ok=g[1]>g[0]+50&&g[1]>g[2]+50&&o[0]>o[1]&&o[1]>o[2]&&p[2]>p[1]+30&&pink[0]>pink[1];return{pass:n>=32&&keys.size===n&&colors.size===n&&ok,recipes:n,uniqueColors:colors.size,orange:hex(o),green:hex(g),purple:hex(p),pink:hex(pink)}};
window.SELF_CHECK=()=>{let v=window.verifyColorLab(),c=[{name:'32+ RYB recipes and four critical mixes',pass:v.pass,details:v},{name:'viewport',pass:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight}];return {pass:c.every(x=>x.pass),checks:c}};
window.__colorQA={obj,iconObj,mix,distance,recipes:COLOR_CHALLENGES,screen,worksheet,action,drawTarget,lookup,sheetRecipes,previewOpen:()=>previewOpen,snapshot:()=>JSON.parse(JSON.stringify(state))};render();prepare();
