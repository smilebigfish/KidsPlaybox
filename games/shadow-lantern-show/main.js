'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('scene'),ns=stage.namespaceURI;
function set(el,attrs){for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el}
function add(parent,attrs={}){const el=set(document.createElementNS(ns,'g'),attrs);parent.append(el);return el}
function pos(el,x,y,k=1,a=0){el.setAttribute('transform',`translate(${x} ${y}) rotate(${a}) scale(${k})`)}
function use(id,x=0,y=0,k=1,c='inherit',a=0){return `<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${k})" fill="${c}"/>`}
function replay(el,name){el.classList.remove(name);void el.getBoundingClientRect();el.classList.add(name)}
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(x,y,t)=>x+(y-x)*t,mod=(v,n)=>(v%n+n)%n;
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a,random=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Each puppet uses the same outer paths for the printed paper, theatre shadow and lantern.
const ids=['rabbit','bear','elephant','frog','giraffe','lion','fox','cat','turtle','penguin'];
const names=['兔子','小熊','大象','青蛙','長頸鹿','獅子','狐狸','貓咪','烏龜','企鵝'];
const name=id=>names[ids.indexOf(id)];
const ink='#714730',white='#fff1d4',dark='#573120',pink='#f4a186';
function dot(x,y,r,c){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`}
function oval(x,y,rx,ry,c,a=0){return `<ellipse transform="translate(${x} ${y}) rotate(${a})" rx="${rx}" ry="${ry}" fill="${c}" stroke="none"/>`}
function line(d,c=ink,w=2){return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`}
function eyes(x,y,d,r=3.4){
 return [-1,1].map(i=>dot(x+i*d,y,r,dark)+dot(x+i*d+1,y-1,r*.27,'#fff9e3')+oval(x+i*(d+5),y+8,r*1.61,r,pink)).join('')
}
function nose(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})">${oval(0,0,4,2.8,dark)}${line('M0 1v4M-7 4q3 5 7 0q3 5 7 0',ink,1.8)}</g>`}
function animal(id,parts,detail,k=1){
 const layer=(color,w,edge)=>parts.map(([d,c])=>`<path d="${d}" fill="${color||c}" stroke="${edge}" stroke-width="${w}"/>`).join('');
 $('defs').insertAdjacentHTML('beforeend',`<g id="art-${id}" transform="scale(${k})">${layer('#fdf1d2',12,'#fff1d9')}${layer(null,2.6,ink)}${detail}</g>
 <g id="shadow-${id}" transform="scale(${k})">${layer('inherit',1.2,'currentColor')}</g>`)
}
function createCast(){
 const fur='#f5dfbc',tan='#bd8052',grey='#b8aba0',sage='#9ac562',rust='#e88b50',butter='#f8c966',slate='#566479';
 animal('rabbit',[
 ['M-24 40C-34 22-50 36-44 43Q-52 53-38 57Q-31 63-23 53Z','#fff2d9'],
 ['M-13-9C-58 22-33 64-10 59Q7 68 34 59Q38 53 21 49Q30 29 22 7Q38 34 39 16Q37 3 21-7Z',fur],
 ['M-28 33Q-22 15-5 28Q9 41-3 50Q22 52 14 61Q6 66-18 61Q-33 55-28 33Z',fur],
 ['M-14-29C-59-68-32-85-4-40C-14-98 20-96 13-34C47-35 55 1 26 8Q-11 19-21-8Q-25-22-14-29Z',fur]
 ],oval(-18,-49,5,19,'#ee9b8a',-37)+oval(5,-55,4,18,'#edb3a0',-8)+oval(6,26,12,15,'#fff3d7')+eyes(16,-13,13,3.1)+nose(20,-7,.8)+line('M-2 10Q6 29 16 23Q20 21 17 10'),.91);
 animal('bear',[
 ['M-25-7C-61 9-60 39-46 31Q-35 24-30 16L-30 36Q-40 63-28 65L-14 65Q-7 65-8 47H7Q5 65 16 65H29Q38 63 30 38Q39 29 32 5Q57-4 61-22C63-38 46-39 41-27Q34-17 21-15Z',tan],
 ['M-32-42C-54-56-32-82-17-64Q1-72 18-64C35-85 54-56 34-43C49-1 0 5-23-8Q-44-18-32-42Z',tan]
 ],dot(-29,-55,7,'#884c2f')+dot(30,-55,7,'#884c2f')+oval(0,-26,17,13,'#efc191')+oval(-1,24,19,23,'#e8bc88')+oval(52,-24,5,6,'#f3c596')+eyes(1,-37,15)+nose(1,-29,1.14),.96);
 animal('elephant',[
 ['M51-12Q72-13 74 15Q85 18 83 26Q71 25 70 16Q68-5 51-4Z','#ad9987'],
 ['M-12-26C18-50 67-33 65 9L62 45Q61 50 43 47L40 25H31L29 43Q23 50 10 44L7 28L-8 26L-13 48Q-22 53-31 45L-26 17L-26-12Z',grey],
 ['M-50-23Q-74-59-45-65Q-30-66-24-49L-12-47Q2-69 20-56Q42-37 17-13Q10-6 0-9Q-14 8-35 2Q-54 27-76 7Q-86-4-73-9Q-57 9-54-26Z',grey]
 ],oval(9,-35,13,20,'#edb5a5',18)+oval(-49,-43,7,14,'#ebb3a0',-16)+dot(-36,-26,3.8,dark)+dot(-35,-27,1.3,white)+oval(-27,-17,6,4,pink)+line('M-53-19l7 3M-56-12l6 3M-61-5l6 4M16 23Q25 26 31 19M43 39q6-9 9 0q6-8 8 3M-27 42q4-9 8 0','#8e7969',2.1),.91);
 animal('frog',[
 ['M-19 23Q-44-10-56 12Q-65 24-38 40L-54 43Q-66 52-47 52L-51 58Q-51 66-36 57Q-22 56-18 50ZM19 23Q44-10 56 12Q65 24 38 40L54 43Q66 52 47 52L51 58Q51 66 36 57Q22 56 18 50Z','#88ad58'],
 ['M-25-6Q-47 18-29 42Q-8 61 24 45Q50 24 24-8Z',sage],
 ['M-28-45C-9-68-1-44 10-47Q35-66 40-32C64 12-63 15-40-33Q-40-43-28-45Z',sage],
 ['M-24 13Q-29 27-21 44L-31 55Q-32 61-19 56Q-18 72-12 57Q1 66-6 53L-12 44L-15 20M24 13Q29 27 21 44L31 55Q32 61 19 56Q18 72 12 57Q5 66 6 53L12 44L15 20',sage]
 ],oval(0,25,12,18,'#f0e797')+[-24,24].map(x=>dot(x,-37,11.7,'#fff8ca')+dot(x,-37,7.3,dark)+dot(x+2,-40,2.6,white)+oval(x*1.33,-20,6,4,pink)).join('')+line('M-21-18Q0-5 21-18')+dot(-6,-24,1.6,ink)+dot(6,-24,1.6,ink),.88);
 animal('giraffe',[
 ['M39 12Q65 17 58 39Q54 50 49 39L53 33Q56 22 38 20Z',tan],
 ['M-38-47L-38 10Q-48 18-36 33L-40 63Q-32 70-24 65L-19 36L0 37L4 64Q8 72 17 65L19 36L31 32L37 64Q46 70 51 62L46 23Q38-2 7 2L-14 5L-19-46Z',butter],
 ['M-43-64Q-56-88-43-87Q-35-87-36-78L-33-68L-24-68L-22-78Q-27-92-16-90Q-5-89-13-78L-16-64Q3-75 1-62Q0-52-15-50Q-17-23-45-28Q-71-29-61-47L-53-52Q-58-66-43-64Z',butter]
 ],oval(-47,-39,16,9,'#f8d7a2')+dot(-50,-41,2.1,ink)+dot(-39,-55,3.5,dark)+oval(-30,-46,5,3,pink)+[[-31,-16,5],[-24,-3,4],[-25,13,8],[-9,22,5],[7,12,7],[18,23,5],[33,18,7]].map(([x,y,r])=>dot(x,y,r,'#b87337')).join('')+line('M-39 61h13M5 62h11M37 61h11','#905635',5),.85);
 animal('lion',[
 ['M17 47Q61 45 56 14C37-5 69-6 64 13Q65 55 20 56Z',butter],
 ['M-33-2Q-42 18-36 56Q-38 68-15 64L-9 41H9L13 63Q40 70 36 57L34 11L25-4Z',butter],
 ['M-46-21Q-61-40-42-47Q-43-67-24-64Q-13-80 0-69Q20-82 29-63Q48-65 45-47Q63-37 48-22Q61-4 40 3Q34 23 14 15Q0 29-14 15Q-31 24-40 4Q-60 1-46-21Z','#ce7640'],
 ['M-29-36Q-39-54-22-51L-13-46Q0-51 15-46Q32-59 32-40Q40-11 11-5Q-30 3-29-36Z',butter]
 ],oval(2,-20,16,10,'#ffedbd')+eyes(2,-30,13,3.2)+nose(2,-23)+oval(0,29,13,7,'#ffe3a5')+line('M-19 45v14M20 45v14'),.94);
 animal('fox',[
 ['M8 51Q22 18 36 12Q68-3 55-35Q91-16 74 24Q62 60 8 59Z',rust],
 ['M-35-7Q-63 32-40 58L-21 62L-17 31L-9 59Q3 69 17 60Q28 7 5-10Z',rust],
 ['M-49-36Q-56-80-45-70L-27-52Q-16-56-5-52L16-71Q26-76 22-36L29-20Q18-4-14 6Q-47-4-58-23Z',rust]
 ],'<path d="M-53-22Q-37-34-14-11Q0-34 24-22Q0-1-14 2Q-40-5-53-22M-46-60L-32-46L-44-42M16-60L15-42L4-47M59-29Q83-15 77 5L64-1L56 6Q66-13 59-29" fill="#fff1d8"/>'+oval(-16,20,13,12,white)+eyes(-15,-29,14,3.2)+nose(-15,-15,.94)+line('M-19 44L-25 54M8 47L3 57',ink,7),.9);
 animal('cat',[
 ['M16 43Q62 62 46 28C26-13 76-17 68-43Q87-21 61-9C35 8 88 40 55 55Q28 67 6 51Z','#c4824f'],
 ['M-33-11Q-50 28-43 55Q-34 65-19 59L-12 43L-3 59Q19 65 25 55Q27 13 4-14Z','#e7a067'],
 ['M-50-32L-48-67Q-46-73-41-69L-23-54H-5L13-69Q18-72 19-65L20-35C36 8-69 8-50-32Z','#efa967']
 ],'<path d="M-43-58L-32-49L-42-45M13-57L12-45L1-48" fill="#eb876f"/>'+oval(-14,21,16,19,white)+eyes(-15,-31,14)+nose(-15,-22)+line('M-42-21l-14-2M-40-15l-15 3M11-21l14-2M10-15l14 3M-23-51l3 8M-11-51l-1 8M-16 39v15M-30 42l-1 12M0 40l2 14'),.95);
 animal('turtle',[
 ['M-52 13Q-75 10-77 21L-56 30L-55 47H-37L-32 30L3 31L7 48H26L28 31Q41 36 51 21L59 9Q92 4 78-23Q60-47 40-21Q32-12 38 0L21 2Z','#abc465'],
 ['M-68 12Q-57-44-18-43Q27-46 39 12Q23 32-28 30Q-58 26-68 12Z','#80aa75'],
 ['M-66 6Q-7 19 34 5Q43 3 44 14Q14 38-58 23Q-73 20-66 6Z','#edc269']
 ],line('M-39-8L-27-31L-9-32L7-9L-1 10M-45 8L-39-8L-57-21M7-9L24-18M-27-31L-33-37M-8-32L3-38','#53764d',3.1)+dot(62,-14,4.3,ink)+dot(63,-16,1.4,white)+oval(54,-6,5,3,pink)+line('M68-6Q72-2 77-6'),.90);
 animal('penguin',[
 ['M-28 43Q-66 69-15 62L0 53L23 65Q64 66 29 43Z','#ffb449'],
 ['M-36-17Q-71 13-59 29Q-50 37-35 17C-45 69 46 69 39 16Q56 34 62 20Q65 12 39-20Q34-71-1-70Q-39-68-36-17Z',slate]
 ],'<path d="M0-36C-24-74-41-19-19-7C-56 52 57 76 22-7C38-36 17-59 0-36Z" fill="#fff6d9"/>'+eyes(0,-24,15,3.7)+'<path d="M-10-13Q0-24 10-13L0-6Z" fill="#f6ad3a" stroke="#ab6e3a" stroke-width="2"/>'+line('M-26 1Q1 10 26 1M11 5L18 24','#cd654e',8),.94)
}

// Balanced sets of ordered pairs and triples. No two entries repeat in a full rotation.
const modes=[
 {label:'簡單',length:1,preview:0,track:[5],speed:.84},
 {label:'普通',length:2,preview:3000,track:[5,6],speed:1.02},
 {label:'困難',length:3,preview:3500,track:[6,7],speed:1.23}
];
const offsets=[ [[]],Array.from({length:9},(_,i)=>[i+1]),[] ];
for(let a=1;a<10;a++)for(let b=1;b<10;b++)if(a!==b)offsets[2].push([a,b]);
function recipe(m,d,i,salt){
 const targets=[i,...d.map(v=>mod(i+v,10))].map(i=>ids[i]);
 const len=modes[m].track[salt%modes[m].track.length];
 const rest=ids.filter(id=>!targets.includes(id));
 let seed=541+salt*1103+d.reduce((n,a)=>n*13+a,0);
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const track=shuffle([...targets,...shuffle(rest,random).slice(0,len-targets.length)],random);
 if(track[0]===targets[0])track.push(track.shift());
 return {m,targets,track}
}
const levels=[];
for(const m of [0,1,2]){
 const groups=m===0?[[]]:m===1?[[1],[4]]:[[1,3],[3,7],[6,4]];
 for(const d of groups)for(let i=0;i<10;i++)levels.push(recipe(m,d,i,levels.length+1))
}
levels[0].track=['bear','elephant','frog','fox','rabbit'];
const pools=[[],[],[]],previous=['','',''];
function refill(m){
 const chunks=Array.from({length:m+1},(_,i)=>levels.filter(l=>l.m===m).slice(i*10,i*10+10));
 const reserved=new Set(chunks.map(g=>g[0].targets.slice(1).map(id=>ids.indexOf(id)).join(',')));
 for(const d of shuffle(offsets[m].filter(d=>!reserved.has(d.join(','))))){
   chunks.push(Array.from({length:10},(_,i)=>recipe(m,d,i,Math.floor(Math.random()*100000))))
 }
 const bag=pools[m];let before=previous[m];
 for(const chunk of chunks){
  const part=shuffle(chunk);
  if(part[0].targets.join('|')===before)part.push(part.shift());
  before=part[part.length-1].targets.join('|');bag.push(...part)
 }
}
function fresh(m){
 if(!pools[m].length)refill(m);
 const l=pools[m].shift();previous[m]=l.targets.join('|');return l
}
function valid(l){return l.targets.length===l.m+1&&l.targets.every(id=>l.track.includes(id))&&new Set(l.targets).size===l.targets.length&&new Set(l.track).size===l.track.length&&modes[l.m].track.includes(l.track.length)}
let total=0;
const saveKey='shadow_puppet_lantern_save_v1';
try{const data=JSON.parse(KPBStorage('shadow-lantern-show').get(saveKey)||'{}');if(Number.isSafeInteger(data.totalStars)&&data.totalStars>=0)total=data.totalStars}catch{}
function award(){
 total++;try{KPBStorage('shadow-lantern-show').set(saveKey,JSON.stringify({totalStars:total,highestUnlockedLevel:60}))}catch{}
 setCount();replay($('score'),'gain')
}
function setCount(){set($('count'),{'font-size':total>999?16:total>99?20:24}).textContent=total>99999?'99999+':total}
const widthSlot=163;
let width=1600,height=900,portrait=false,baseX=800,baseY=0,scale=1;
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('shadow-lantern-show');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const plaque=document.querySelector('#difficulty .tab');if(!plaque)return;const name=modes[mode].label;plaque.querySelector('text').textContent=name;plaque.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');plaque.setAttribute('aria-pressed','true');window.KPBDiffPicker?.refresh()}
let mode=readDiff(),current,step=0,phase='ready',shift=0,holdId=null,heldAt=0,resetHold=null;
let time=0,last=0,since=0,flashUntil=0,previewEnds=0,shown=0,anim=null,fx=[],groups=[],lanternX=[];
const itemAt=(i)=>current.track[mod(i,current.track.length)];
const goal=()=>current.targets[step];
function say(a,b){
 const update=(id,s)=>{const size=Math.min(26.5,235/(s.length||1)-1);set($(id),{'font-size':size}).textContent=s};
 update('line1',a);update('line2',b)
}
function directions(){
 if(step>0)say('換下一隻，','照著順序來喔！');
 else say('按住燈籠鈕，','送小動物上台吧！')
}
function change(s){phase=s;since=time;stage.dataset.state=phase;stage.dataset.picked=step}
function layout(){
 const ratio=innerWidth/innerHeight;portrait=ratio<1.13;width=portrait?1060:1600;
 height=portrait?Math.max(1400,Math.min(1930,width/ratio)):Math.max(884,Math.min(1145,width/ratio));
 stage.setAttribute('viewBox',`0 0 ${width} ${height}`);
 const extra=height-(portrait?1400:900);
 scale=portrait?1.145:1; baseX=width/2;baseY=portrait?132+extra*.44:extra*.46;
 pos($('theatre'),baseX,baseY,scale);
 set($('frame'),{x:25,y:25,width:width-50,height:height-50});
 pos($('title'),portrait?272:306,portrait?77:79+extra*.17,portrait?.93:1);
 pos($('difficulty'),portrait?112:59,portrait?188:183+extra*.17,portrait?1.07:1);
 pos($('hint'),portrait?720:1307,portrait?106:132+extra*.17,portrait?1.07:1);
 pos($('reset'),portrait?912:1464,portrait?106:132+extra*.17,portrait?1.04:1);
 pos($('score'),portrait?734:1340,portrait?221:264+extra*.18);
 pos($('sound'),portrait?911:1494,portrait?221:264+extra*.18);
 pos($('master'),portrait?168:180,portrait?height-162:height-210,.99);
 pos($('owl'),0,0,portrait?.85:.974);
 pos($('stump'),0,portrait?116:132,portrait?.9:1);
 pos($('prompt'),portrait?302:28,portrait?-19:-252-extra*.24,portrait?1:1.02);
 pos($('hold'),portrait?816:1330,portrait?height-167:baseY+719,portrait?1.3:1.05);
 $('baseShape').setAttribute('d',portrait?flatBase:longBase);
 $('baseStitch').setAttribute('d',portrait?flatSeam:longSeam);
 $('beltClip').firstElementChild.setAttribute('height',portrait?225:780);
 $('arrow').style.display=portrait?'none':'';
 $('hand').style.display=portrait?'none':'';
 $('rail').querySelector('.edgeLight').setAttribute('d',portrait?'M-388 624H388':'M-388 624H456');
}
const longBase=$('baseShape').getAttribute('d'),longSeam=$('baseStitch').getAttribute('d');
const flatBase='M-400 618Q-429 618-429 648V795Q-429 823-398 823H398Q429 823 429 795V648Q429 618 400 618Z';
const flatSeam='M-395 631Q-416 631-416 652V792Q-416 810-395 810H395Q416 810 416 792V652Q416 631 395 631Z';
function setupBelt(){
 for(const layer of ['shadows','puppets'])$(layer).replaceChildren();
 groups=Array.from({length:7},()=>({art:add($('puppets')),shadow:add($('shadows')),id:null}));
 renderBelt()
}
function drawPair(g,id){
 g.id=id;
 g.art.innerHTML=`<g>
 <path d="M3 38V530" stroke="#4a2812" stroke-width="13" opacity=".2"/>
 <path d="M0 38V530" stroke="#704323" stroke-width="12"/><path d="M0 38V530" stroke="#dfaf78" stroke-width="7.5"/>
 <path d="M-1 38V530" stroke="#ffe3ad" stroke-width="2.3"/><g opacity=".32" color="#563019">${use('shadow-'+id,1,6,1.07,'#563019')}</g>${use('art-'+id)}</g>`;
 g.shadow.innerHTML=`<path d="M0 33V241" stroke="#734c32" stroke-width="9.5"/>
 <g color="#6b442b">${use('shadow-'+id,0,0,1.11,'#6b442b')}</g>`;
 g.art.setAttribute('data-animal',id);
 g.shadow.setAttribute('data-animal',id)
}
function renderBelt(){
 const mid=-Math.round(shift),moving=phase==='moving'||phase==='snap';
 const center=itemAt(mid);stage.dataset.center=center;
 for(let j=0;j<groups.length;j++){
  const index=mid+j-3,u=index+shift,g=groups[mod(index,groups.length)];
  if(Math.abs(u)>3.04){g.art.style.display=g.shadow.style.display='none';continue}
  g.art.style.display=g.shadow.style.display='';
  const id=itemAt(index);if(g.id!==id)drawPair(g,id);
  const angle=moving?Math.sin(u*3.15)*4.6:0;
  const y=moving?-Math.abs(Math.sin(shift*2*Math.PI)) *5:0;
  const wob=phase==='wrong'&&j===3?Math.sin((time-since)/47)*12*(1-clamp((time-since)/571)):0;
  const k=1-.087*Math.min(1,Math.abs(u));
  pos(g.art,u*widthSlot+wob,721+y,k,angle-u*1.7+wob*.55);
  pos(g.shadow,u*138+wob,468+y*1.65,.908,angle+u*1.8+wob*.55);
  const alpha=clamp((2.86-Math.abs(u))*2.2);
  const lift=(phase==='jump'&&j===3)?.30:1;
  set(g.art,{opacity:alpha*lift});set(g.shadow,{opacity:alpha*lift})
 }
}
function drawLamps(){
 const n=current.targets.length;
 lanternX=current.targets.map((_,i)=>(i-(n-1)*.5)*164);
 const lamps=$('lanterns');
 current.targets.forEach((id,i)=>{
  const done=i<step,active=i===step;
  const visible=done||!mode||(time<previewEnds&&i<shown)||(active&&time<flashUntil);
  const old=lamps.children[i],key=[id,visible,active,done].join('/');
  if(old?.dataset.key===key)return;
  const glyph=visible?`<g class="reveal" color="#754326">${use('shadow-'+id,0,1,.525,'#754326')}</g>`:'<text y="20" font-size="59" style="fill:#b7772a;stroke-width:1;stroke:#b7772a">?</text>';
  const markup=`<g data-key="${key}" class="lamp ${active?'active':''} ${done?'complete':''}" data-visible="${visible}" transform="translate(${lanternX[i]} 239)">
   <path d="M0-86V-57" stroke="#775230" stroke-width="4.8"/><path d="M0-85V-63" stroke="#e1b37d" stroke-width="2.3"/>
   <g class="globe">
    ${active||done?'<circle r="102" class="shine" fill="url(#shine)"/>':''}
    <g class="card">
     <rect x="-25" y="-60" width="50" height="120" rx="9" fill="#fff1d4" stroke="#fff1d4" stroke-width="5"/>
     <ellipse rx="59" ry="51" fill="#fff1d4" stroke="#fff1d4" stroke-width="3"/>
     <use href="#lampArt"/>
    </g>
    ${done?'<ellipse rx="51" ry="44" fill="#ffdc60" opacity=".47"/>':''}
    <g opacity="${active||done||mode?1:.71}">${glyph}</g>
    <use href="#fringe"/>
    ${done?use('smiley',42,32,.87):''}
    ${active?'<path d="M-9-76H9L0-64Z" fill="#ffe06e" stroke="#8c521c" stroke-width="2.5"/>':''}
   </g>
  </g>`
  if(old)old.outerHTML=markup;else lamps.insertAdjacentHTML('beforeend',markup)
 })
}
function start(l){
 release();cancelReset();current=l;mode=l.m;step=0;shift=0;flashUntil=0;shown=1;
 previewEnds=time+modes[mode].preview;anim=null;fx=[];$('fx').replaceChildren();
 $('owl').classList.remove('cheer','hoot');
 $('button1').textContent='長按前進';$('button2').textContent='放開停下';
 paintDiff();
 $('lanterns').replaceChildren();change('ready');setupBelt();drawLamps();
 if(mode){say('記住燈籠裡的','出場順序喔！');play('preview',0)}else directions()
}
function showHint(){
 if(phase==='won'||phase==='jump')return;
 flashUntil=time+2800;replay($('owl'),'hoot');drawLamps();play('gong');
 say('下一隻是',name(goal())+'喔！')
}
function down(id){
 if(phase==='won'){start(fresh(mode));return}
 if(holdId!==null||resetHold||!['ready','wrong'].includes(phase))return;
 if(mode&&time<previewEnds&&shown<current.targets.length){shown=current.targets.length;drawLamps()}
 holdId=id;heldAt=time;change('moving');$('hold').setAttribute('aria-pressed','true');
 say('對準中間的光，','放開就停囉！');play('tick')
}
function release(){holdId=null;$('hold').setAttribute('aria-pressed','false')}
function stop(){
 if(phase!=='moving')return;
 release();
 const speed=modes[mode].speed,near=Math.round(shift),grace=.5+.16*speed;
 let dest=near;
 // Snap to the target for an extra 160 ms around the usual half-slot boundary.
 for(const p of [near-1,near+1])if(Math.abs(shift-p)<=grace&&itemAt(-p)===goal())dest=p;
 if(time-heldAt<145&&itemAt(-dest)!==goal()&&Math.abs(dest-shift)<.22)dest=near+1;
 anim={from:shift,to:dest};change('snap')
}
function snapped(){
 shift=mod(anim.to,current.track.length);anim=null;renderBelt();
 if(itemAt(-shift)!==goal()){
  change('wrong');play('boop');flashUntil=time+2550;replay($('owl'),'hoot');
  say('再看一下，','找找'+name(goal())+'吧！');drawLamps();return
 }
 change('jump');play('match');renderBelt();
 const el=add($('fx'),{class:'light'});el.innerHTML=use('art-'+goal());
 anim={el,x:lanternX[step]};
 pos(el,baseX,baseY+721*scale,scale)
}
function jump(){
 const t=clamp((time-since)/725),q=ease(t);
 const x=baseX+(anim.x*q+Math.sin(Math.PI*q)*34)*scale;
 const y=baseY+(mix(721,239,q)-93*Math.sin(Math.PI*q))*scale;
 pos(anim.el,x,y,scale*mix(1.06,.51,q),Math.sin(q*6.283)*8);
 if(t<1)return;
 anim.el.remove();anim=null;burst(x,y,13);award();step++;
 if(step===current.targets.length){
  change('won');say('好精彩！','演出成功！');play('win');replay($('owl'),'cheer');
  $('button1').textContent='再玩一次';$('button2').textContent='點一下';
  burst(baseX,baseY+414*scale,45,true)
 }else{
  change('ready');flashUntil=previewEnds=0;replay($('owl'),'hoot');directions()
 }
 drawLamps();renderBelt()
}
function burst(x,y,n,big=false){
 for(let i=0;i<n;i++){
 const el=add($('fx')),a=i*Math.PI*2/n,dist=(big?244:66)*(Math.random()+.63)*scale;
 el.innerHTML=use(i%3?'star':'spark',0,0,.36+Math.random()*.47,pick(['#ffbd43','#ffdf72','#fff5b7','#ee9f46']));
 pos(el,x,y,0);
 fx.push({el,x,y,dx:Math.cos(a)*dist,dy:Math.sin(a)*dist*.82-78*scale,start:time,life:big?1615:750});
 }
}
function animate(raw){
 const dt=Math.max(0,Math.min(84,raw-(last||raw)));last=raw;time+=dt;
 if(resetHold)resetTick(raw);
 if(previewEnds>0&&mode){
  if(time>=previewEnds){previewEnds=0;drawLamps();if(phase==='ready')directions()}
  else if(shown<current.targets.length&&time>=previewEnds-modes[mode].preview+shown*450){play('preview',shown);shown++;drawLamps()}
 }
 if(flashUntil&&time>=flashUntil){flashUntil=0;drawLamps();if(phase==='ready')directions()}
 switch(phase){
  case 'moving':{
   const before=Math.floor(shift);shift+=modes[mode].speed*dt/1000;
   if(Math.floor(shift)!==before)play('tick');
   if(shift>=current.track.length)shift-=current.track.length;
   renderBelt();break
  }
  case 'snap':{
   const t=clamp((time-since)/206);shift=mix(anim.from,anim.to,ease(t));renderBelt();
   if(t===1)snapped();break
  }
  case 'jump':jump();break;
  case 'wrong':renderBelt();if(time-since>571)change('ready');break;
  case 'won':if(!resetHold&&time-since>=2500)start(fresh(mode));break;
 }
 for(let i=fx.length-1;i>=0;i--){
  const b=fx[i],p=clamp((time-b.start)/b.life),q=1-(1-p)**3;
  if(p>=1){b.el.remove();fx.splice(i,1);continue}
  pos(b.el,b.x+b.dx*q,b.y+b.dy*q+p*p*122,scale*Math.min(1,7*p,4*(1-p)),p*166)
 }
 requestAnimationFrame(animate)
}
// Locally synthesized wooden percussion and gong.
const AudioEngine=window.AudioContext||window.webkitAudioContext;
let ctx,out,muted=false;
function unlock(){
 if(!AudioEngine)return;
 try{
  if(!ctx){ctx=new AudioEngine();out=ctx.createGain();out.gain.value=muted?0:.55;out.connect(ctx.destination)}
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{}
}
function tone(hz,duration,volume,delay=0,end=hz,wave='sine',cutoff=0){
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain();
 o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration*.72);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+Math.min(.033,duration*.12));v.gain.exponentialRampToValueAtTime(.0001,t+duration);
 if(cutoff){const f=ctx.createBiquadFilter();f.frequency.value=cutoff;o.connect(f);f.connect(v)}else o.connect(v);
 v.connect(out);o.start(t);o.stop(t+duration+.015)
}
function chime(f,d){tone(f,.53,.16,d);tone(f*2,.21,.047,d,f*2,'triangle')}
function play(kind,n=0){
 if(!out||muted)return;
 if(kind==='gong'){tone(180,.63,.27,0,175);tone(360,.60,.14,0,356,'triangle');tone(517,.31,.035)}
 if(kind==='tick'){tone(420,.035,.12,0,391,'triangle');tone(660,.048,.06)}
 if(kind==='boop'){tone(260,.22,.19,0,226,'triangle',700);tone(210,.23,.17,.132,186,'triangle',640)}
 if(kind==='match')[523.25,659.25,784].forEach((f,i)=>chime(f,i*.11));
 if(kind==='win')[523.25,659.25,784,1046.5].forEach((f,i)=>chime(f,.06+i*.136));
 if(kind==='preview')chime([523.25,659.25,784][n],0)
}
function toggleMute(){
 muted=!muted;$('sound').setAttribute('aria-pressed',!muted);
 $('volume').setAttribute('d',muted?'M6-7L19 7M6 7L19-7':'M6-8q7 8 0 16M12-14q14 14 0 28');
 if(out)out.gain.setTargetAtTime(muted?0:.55,ctx.currentTime,.008);if(!muted)play('tick')
}
const resetMillis=800,ring=$('ring'),circ=+ring.getAttribute('r')*2*Math.PI;
set(ring,{'stroke-dasharray':circ+' '+circ,'stroke-dashoffset':circ});
function cancelReset(){resetHold=null;ring.setAttribute('stroke-dashoffset',circ)}
function resetTick(raw){
 const q=clamp((raw-resetHold.time)/resetMillis);ring.setAttribute('stroke-dashoffset',circ*(1-q));
 if(q>=1){start(current);play('gong')}
}
function input(el,id){
 if(el?.id==='reset'){
  if(holdId===null&&!resetHold)resetHold={id,time:performance.now()}
 }else if(el?.matches('.tab')){
  window.KPBDiffPicker?.open()
 }else if(el?.id==='hint'||el?.id==='owl')showHint();
 else if(el?.id==='sound')toggleMute();
 else if(el?.id==='hold')down(id);
 else if(phase==='won')start(fresh(mode))
}
function up(id,cancel=false){
 if(resetHold?.id===id){if(!cancel)resetTick(performance.now());cancelReset()}
 if(holdId===id)stop()
}
function cancelInputs(){cancelReset();if(holdId!==null)stop()}
function controls(){
 $('difficulty').insertAdjacentHTML('beforeend',`<g class="tab" id="diffPlaque" tabindex="0" role="button" aria-label="目前難度${modes[mode].label}，點一下選擇難度" transform="translate(106 0)">
 <rect x="3" y="4" width="100" height="53" rx="25" class="selected light" fill="url(#wood)" stroke="#885434" stroke-width="2.4"/>
 <text x="53" y="40">${modes[mode].label}</text><rect x="0" y="-3" width="106" height="67" rx="23" class="hit"/></g>`);
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  unlock();const el=e.target.closest('[role=button]');
  if(el){e.preventDefault();try{stage.setPointerCapture(e.pointerId)}catch{}}
  input(el,e.pointerId)
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,e=>up(e.pointerId,event!=='pointerup'));
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){cancelInputs();return}
  if(![' ','Enter','ArrowRight'].includes(e.key)||e.repeat)return;
  e.preventDefault();unlock();input(e.key==='ArrowRight'?$('hold'):e.target.closest('[role=button]')||$('hold'),'key')
 });
 document.addEventListener('keyup',e=>{if([' ','Enter','ArrowRight'].includes(e.key))up('key')});
 window.addEventListener('blur',cancelInputs);
 window.addEventListener('resize',layout);
 document.addEventListener('visibilitychange',()=>{cancelInputs();last=0})
}
window.SELF_CHECK=()=>{
 const checks=[],check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 const assets=ids.filter(id=>$('art-'+id)&&$('shadow-'+id)&&$('shadow-'+id).querySelector('path'));
 check('asset_integrity',assets.length===10&&new Set(assets).size===10,assets.length+' / 10');
 const sets=modes.map((_,m)=>levels.filter(l=>l.m===m));
 check('level_count_uniqueness',levels.length===60&&sets.every((a,i)=>a.length===10*(i+1)&&new Set(a.map(l=>l.targets.join('|'))).size===a.length),sets.map(a=>a.length).join(' / '));
 check('solvability',levels.every(valid)&&valid(current),'60 + 目前題目');
 check('tier_rules',sets.every((a,i)=>a.every(l=>l.targets.length===i+1)&&ids.every(id=>a.filter(l=>l.targets.includes(id)).length===(i+1)**2)),modes.map(m=>m.length).join(' / '));
 check('offline_assets',!document.querySelector('script[src],link[href],img[src],image[href],use:not([href^="#"])')&&!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(document.documentElement.outerHTML),'全內嵌');
 const offset=Number(ring.getAttribute('stroke-dashoffset'));
 check('reset_ring_idle_blank',resetMillis===800&&(resetHold?offset>=0&&offset<=circ:Math.abs(offset-circ)<.1),offset+' / '+circ);
 return {passed:checks.every(c=>c.passed),checks}
};
createCast();controls();layout();setCount();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);start(fresh(i));play('tick')}});
refill(mode);const opening=levels.find(l=>l.m===mode);pools[mode]=pools[mode].filter(l=>l!==opening);previous[mode]='rabbit';start(opening);
requestAnimationFrame(animate)
})();
