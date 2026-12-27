'use strict';
const $=id=>document.getElementById(id);
const EMO=['happy','angry','sad','surprised'],NAMES={happy:'開心',angry:'生氣',sad:'難過',surprised:'驚訝'},PARTS=['brow','eyes','mouth'],PART_NAMES={brow:'眉毛',eyes:'眼睛',mouth:'嘴巴'},BASES=['bear','cat','sun'],BASE_NAMES={bear:'小熊',cat:'小貓',sun:'太陽'};
const SCENARIOS=[
 ['ice','吃到冰淇淋','happy'],['gift','收到禮物','happy'],['hug','爸爸媽媽抱抱','happy'],['slide','玩溜滑梯','happy'],['cake','吃到草莓蛋糕','happy'],
 ['balloon','氣球破了','sad'],['dropice','冰淇淋掉了','sad'],['brokentoy','玩具壞掉了','sad'],['bird','小鳥飛走了','sad'],['fall','跌倒痛痛','sad'],
 ['blocks','積木倒了','angry'],['tug','玩具被搶走','angry'],['queue','排隊被插隊','angry'],['tv','不能看電視','angry'],
 ['thunder','天黑打雷','surprised'],['dino','看到大恐龍','surprised'],['ladybug','發現大瓢蟲','surprised'],['jack','彈跳盒打開了','surprised'],
 ['bubbles','吹出好多泡泡','happy'],['puzzle','拼圖完成了','happy'],['friends','和朋友玩球','happy'],
 ['lostbear','找不到小熊','sad'],['sandcastle','沙堡被沖走','sad'],['goodbye','跟朋友說再見','sad'],
 ['paper','畫紙被弄皺','angry'],['snackgone','點心被拿走','angry'],['paintspill','水彩被打翻','angry'],
 ['rainbow','突然出現彩虹','surprised'],['magicrabbit','帽子變出兔子','surprised'],['snow','突然下雪','surprised']
].map(([id,label,emotion])=>({id,label,emotion}));
const SCENARIO_MAP=Object.freeze(Object.fromEntries(SCENARIOS.map(s=>[s.id,Object.freeze(s)])));
const scenarioBy=id=>Object.hasOwn(SCENARIO_MAP,id)?SCENARIO_MAP[id]:undefined;
const PALETTES={happy:['#f5d59b','#d39b61','#ffe7ad'],angry:['#e8b0a7','#c8847e','#f2c9b9'],sad:['#b4d4e4','#82b0c8','#cee4ef'],surprised:['#b7dcd0','#85bbae','#d1ece0']};
let recent=[];try{const r=JSON.parse(KPBStorage('expression-theater').get('faceTheater.history.v1')||'[]');if(Array.isArray(r))recent=r.map(v=>typeof v==='string'?v:v?.id).filter((v,i,a)=>scenarioBy(v)&&a.indexOf(v)===i).slice(0,30)}catch(e){}
window.recentScenarios=recent;
let state={mode:'free',base:'bear',parts:{brow:'happy',eyes:'happy',mouth:'happy'},sound:true,deck:[],position:0,completed:0,scenario:null,phase:'ready',hint:false,taps:0,token:0,feedback:'',bounce:false,review:null};
let nextTimer=null,ctx=null,previewData=null;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function unlock(){if(!state.sound)return;try{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(A)ctx=new A()}if(ctx?.state==='suspended')ctx.resume().catch(()=>{})}catch(e){}}
function tone(f,g,t=.15,v=.055,delay=0,type='sine'){if(!state.sound||!ctx)return;try{let at=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(g,at+t);a.gain.setValueAtTime(.001,at);a.gain.exponentialRampToValueAtTime(v,at+.018);a.gain.exponentialRampToValueAtTime(.001,at+t);o.connect(a).connect(ctx.destination);o.start(at);o.stop(at+t+.02)}catch(e){}}
function sound(e){if(!state.sound)return;unlock();if(e==='happy'){tone(520,660,.12,.055);tone(660,780,.14,.04,.07)}else if(e==='angry'){tone(150,112,.18,.035,0,'triangle')}else if(e==='sad'){tone(400,285,.22,.045)}else if(e==='surprised'){tone(350,820,.12,.047);tone(820,760,.09,.025,.1)}else if(e==='win'){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.025,.23,.045,i*.11))}else tone(380,450,.1,.027)}
function announce(s){$('live').textContent=s}
function shownParts(){return state.review?preset(scenarioBy(state.review).emotion):state.parts}
function currentEmotion(){const parts=shownParts(),a=Object.values(parts);return a.find(e=>a.filter(x=>x===e).length>=2)||parts.eyes}
function uniform(){return PARTS.every(p=>state.parts[p]===state.parts.brow)}
function record(id){const at=recent.indexOf(id);if(at>=0)recent.splice(at,1);recent.unshift(id);recent.splice(30);try{KPBStorage('expression-theater').set('faceTheater.history.v1',JSON.stringify(recent))}catch(e){}}
function stopTimer(){state.token++;if(nextTimer!=null){clearTimeout(nextTimer);nextTimer=null}}
function newDeck(){let ids=shuffle(SCENARIOS.map(s=>s.id)),last=recent[0];if(ids[0]===last&&ids.length>1)[ids[0],ids[1]]=[ids[1],ids[0]];state.deck=ids;state.position=0}
function setScenario(){state.review=null;state.phase='ready';state.hint=false;state.taps=0;state.feedback='';state.scenario=scenarioBy(state.deck[state.position]);const e=state.scenario.emotion,others=EMO.filter(v=>v!==e);state.parts={brow:others[0],eyes:others[1],mouth:others[2]};state.bounce=false}
function setMode(mode){if(mode===state.mode){if(state.review)closeReview();return}stopTimer();state.review=null;state.mode=mode;state.phase='ready';state.hint=false;state.feedback='';state.bounce=false;if(mode==='challenge'){newDeck();setScenario();announce('情境挑戰：'+state.scenario.label)}else{state.scenario=null;announce('自由變臉，選擇不同表情')}sound('tap');render()}
function advance(){if(state.mode!=='challenge'||state.phase!=='won')return;nextTimer=null;if(state.position+1>=state.deck.length)newDeck();else state.position++;setScenario();announce('下一個情境：'+state.scenario.label);render()}
function choosePart(part,emo){if(state.review||!PARTS.includes(part)||!EMO.includes(emo)||state.phase!=='ready')return;state.parts[part]=emo;state.bounce=true;state.taps++;sound(emo);if(state.mode==='challenge'){const goal=state.scenario.emotion;if(PARTS.every(p=>state.parts[p]===goal)){state.phase='won';state.completed++;state.feedback='太棒了！'+NAMES[goal];record(state.scenario.id);sound('win');announce(state.feedback);const token=++state.token;nextTimer=setTimeout(()=>{if(token===state.token)advance()},1250)}else{state.feedback=state.taps>=3?'再試試其他表情吧！':'';announce(PART_NAMES[part]+'已改變')}}else announce(uniform()?NAMES[emo]+'的表情':PART_NAMES[part]+'已改變');render()}
function openReview(id){if(state.mode!=='challenge'||!recent.includes(id)||!scenarioBy(id))return;if(state.phase==='won'){stopTimer();advance()}state.review=id;state.bounce=true;const sc=scenarioBy(id);sound(sc.emotion);announce('回顧：'+sc.label+'，'+NAMES[sc.emotion]);render()}
function closeReview(){if(!state.review)return;state.review=null;state.bounce=false;sound('tap');announce('返回挑戰：'+state.scenario.label);render()}
function action(a){unlock();const [t,v,w]=a.split(':');if(t==='part')choosePart(v,w);else if(t==='preset'&&state.mode==='free'&&EMO.includes(v)){state.parts={brow:v,eyes:v,mouth:v};state.bounce=true;state.feedback='';sound(v);announce(NAMES[v]+'的表情');render()}else if(t==='base'&&BASES.includes(v)){state.base=v;state.bounce=true;sound('tap');render()}else if(t==='review')openReview(v);else if(t==='review-back')closeReview();else if(t==='mode')setMode(v);else if(t==='sound'){state.sound=!state.sound;if(state.sound)sound('tap');render()}else if(t==='hint'&&state.mode==='challenge'&&state.phase==='ready'&&!state.review){state.hint=!state.hint;state.bounce=false;sound('tap');render();announce(state.hint?'提示：'+NAMES[state.scenario.emotion]:'提示關閉')}else if(t==='preview')openPreview();else if(t==='print'){buildWorksheet();window.print()}}
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const T=(x,y,s,size=24,color='#75472f',weight=800,anchor='middle',more='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+anchor+'" '+more+'>'+escape(s)+'</text>';
const R=(x,y,w,h,fill,stroke='none',sw=0,r=12,cls='')=>{let alpha=1;if(/^#[0-9a-fA-F]{8}$/.test(fill)){alpha=parseInt(fill.slice(7),16)/255;fill=fill.slice(0,7)}return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" fill-opacity="'+alpha+'" stroke="'+stroke+'" stroke-width="'+sw+'" class="'+cls+'"/>'};
const U=(id,transform='',extra='')=>'<use href="#'+id+'" transform="'+transform+'" '+extra+'/>';
const icon=(name,x,y,size,color='#805236')=>'<svg x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="0 0 48 48" color="'+color+'" aria-hidden="true">'+U('ic-'+name)+'</svg>';
const scene=(id,x,y,size)=>'<svg x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="0 0 100 100" aria-hidden="true">'+U('scene-'+id)+'</svg>';
function face(x,y,size,base,parts,main=false,bounce=false){return '<svg x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="0 0 400 400" overflow="visible" aria-hidden="true"><g '+(bounce?'class="face-bounce"':'')+'>'+U('base-'+base)+'<g '+(main?'id="face-features"':'')+' clip-path="url(#face-clip)">'+PARTS.map(p=>'<g data-feature="'+p+'">'+U(p+'-'+parts[p])+'</g>').join('')+'</g></g></svg>'}
const preset=e=>({brow:e,eyes:e,mouth:e});
function fullButton(x,y,w,h,label,a,active=false,opts={}){const {fill=active?'#ffdfa1':'#fff5dd',stroke=active?'#d39b52':'#d7b387',iconName='',textColor='#794b30',size=24,disabled=false,aria=label}=opts;return '<g id="btn-'+a.replace(/:/g,'-')+'" role="button" tabindex="'+(disabled?-1:0)+'" aria-label="'+escape(aria)+'" aria-pressed="'+active+'" class="btn'+(disabled?' disabled':'')+'" data-action="'+a+'">'+R(x,y+4,w,h,'#9c633a28','none',0,15)+R(x,y,w,h,fill,stroke,2.6,15,'btn-bg')+(iconName?icon(iconName,x+13,y+(h-40)/2,40,textColor):'')+T(x+w/2+(iconName?16:0),y+h/2+8,label,size,textColor,900)+'</g>'}
function baseButton(b,x,y){let active=state.base===b;return '<g id="btn-base-'+b+'" role="button" tabindex="0" aria-label="換成'+BASE_NAMES[b]+'" aria-pressed="'+active+'" data-action="base:'+b+'" class="btn">'+R(x,y+3,122,61,'#a5703a33','none',0,13)+R(x,y,122,61,active?'#ffe3a6':'#fff7e9',active?'#c88e49':'#d9b88c',2.5,13,'btn-bg')+face(x+5,y+5,51,b,preset('happy'))+T(x+81,y+37,BASE_NAMES[b],20,'#754a31',850)+'</g>'}
function partTile(p,e,x,y){let selected=shownParts()[p]===e,indicated=!state.review&&state.hint&&state.scenario?.emotion===e&&state.phase==='ready';
 let art=U('thumb-'+p+'-'+e,'translate('+(x+5.5)+' '+(y+4)+')');
 return '<g id="btn-part-'+p+'-'+e+'" role="button" tabindex="'+(state.phase==='ready'&&!state.review?0:-1)+'" aria-label="'+PART_NAMES[p]+'：'+NAMES[e]+'" aria-pressed="'+selected+'" data-action="part:'+p+':'+e+'" class="btn'+(state.phase!=='ready'||state.review?' disabled':'')+'">'+R(x,y+4,91,88,'#b5804a25','none',0,14)+R(x,y,91,88,selected?'#fff9eb':'#fffdf6',selected?'#e5a749':indicated?'#80b58a':'#d8ba94',selected?4:indicated?4:2.6,14,'btn-bg')+(selected?R(x+4,y+4,83,80,'none','#f7d997',2,11):'')+art+(indicated&&!selected?'<circle cx="'+(x+79)+'" cy="'+(y+12)+'" r="5" fill="#80b58a" class="hint-pulse"/>':'')+'</g>'}
function curtains(colors){
let s='<rect width="1280" height="800" fill="#f8dfb5"/><rect x="0" y="112" width="1280" height="522" fill="'+colors[0]+'"/>';
for(let i=0;i<15;i++){let x=i*90;s+='<path d="M'+x+' 112Q'+(x+45)+' 265 '+x+' 594L'+(x+68)+' 602Q'+(x+36)+' 264 '+(x+68)+' 112Z" fill="'+colors[1]+'" opacity=".32"/>'}
s+='<path d="M0 590Q350 608 650 588T1280 590V642H0Z" fill="url(#floor)"/><path d="M0 609H1280M0 627H1280" stroke="#bd8451" stroke-width="2" opacity=".65"/>';
for(let i=0;i<9;i++)s+='<path d="M'+(i*160-100)+' 590L'+(i*180-140)+' 642" stroke="#b78152" opacity=".35" stroke-width="1.5"/>';
s+='<ellipse cx="365" cy="565" rx="224" ry="53" fill="url(#spot)"/><ellipse cx="365" cy="566" rx="151" ry="23" fill="#a87642" opacity=".18"/>';
// Side panels and folded top valance. Balanced reflection keeps all edges clean.
const side='<path d="M0 0H155Q131 102 107 206Q91 286 49 353Q93 430 99 573Q47 591 0 584Z" fill="url(#gold-curtain)" stroke="#c68b54" stroke-width="3"/><path d="M30 0Q43 174 17 335Q38 403 27 582M84 0Q102 189 49 353Q69 434 58 577M132 0Q132 178 67 343" fill="none" stroke="#e6b16d" stroke-width="16" stroke-linecap="round" opacity=".75"/><path d="M0 337Q25 354 58 341L66 359Q28 374 0 360Z" fill="#bc814e" stroke="#9f6c40" stroke-width="2"/>';
s+='<g>'+side+'</g><g transform="translate(1280 0) scale(-1 1)">'+side+'</g>';
s+='<path d="M0 0H1280V63Q1190 137 1085 92Q1010 139 915 78Q840 120 749 83Q650 126 551 78Q456 129 371 78Q266 139 196 94Q94 143 0 63Z" fill="url(#valance)" stroke="#bc8451" stroke-width="3"/><path d="M0 24Q94 118 196 74Q266 117 371 58Q456 109 551 58Q650 112 749 63Q840 100 915 58Q1010 119 1085 72Q1190 116 1280 25" stroke="#fce4aa" stroke-width="8" fill="none" opacity=".7"/>';
// Bunting at the upper wings, outside feature control area.
s+='<path d="M10 69Q105 109 237 39M1043 39Q1175 109 1270 69" stroke="#a5754b" stroke-width="2.8" fill="none"/>';
const flags=[['20,75 65,87 42,125','#e7a29b'],['76,88 121,86 101,129','#9accc9'],['135,80 180,62 176,111','#f2ce7e'],['185,59 225,42 222,86','#e6a19a']];
for(const [p,c] of flags)s+='<polygon points="'+p+'" fill="'+c+'" stroke="#ad8057" stroke-width="2"/>';
s+='<g transform="translate(1280 0) scale(-1 1)">'+flags.map(([p,c])=>'<polygon points="'+p+'" fill="'+c+'" stroke="#ad8057" stroke-width="2"/>').join('')+'</g>';
// Soft non-flashing theater lamps.
s+='<path d="M161 145L75 488L346 500L197 145Z" fill="#fff1b1" opacity=".19"/><path d="M558 145L363 500L671 480L593 145Z" fill="#fff1b1" opacity=".17"/><g transform="translate(174 139) rotate(20)"><path d="M-21-24H21L28 13H-28Z" fill="#b8a18c" stroke="#876d60" stroke-width="3"/><ellipse cy="13" rx="28" ry="9" fill="#ffefb4" stroke="#a07a56" stroke-width="3"/></g><g transform="translate(575 139) rotate(-19)"><path d="M-21-24H21L28 13H-28Z" fill="#b8a18c" stroke="#876d60" stroke-width="3"/><ellipse cy="13" rx="28" ry="9" fill="#ffefb4" stroke="#a07a56" stroke-width="3"/></g>';
return s;
}
function makeScreen(){
 const colors=PALETTES[currentEmotion()];let s=curtains(colors);
 s+='<path d="M331 0H949V53Q943 128 874 138H406Q337 128 331 53Z" fill="#c18d4c" opacity=".27" transform="translate(0 5)"/><path d="M331 0H949V51Q943 124 874 132H406Q337 124 331 51Z" fill="#fff7de" stroke="#efca85" stroke-width="6"/>'+T(640,61,'百變表情小劇場',48,'#90572f',950,'middle','stroke="#ffe2a7" stroke-width="1.6" paint-order="stroke"')+T(640,101,'自由變臉・情境挑戰・印出學習卡',22,'#986943',750);
 // Head is vector with wide safe margins. Layer labels and base choices are separate.
 s+='<g transform="translate(0 0)">'+face(state.base==='sun'?160:150,state.base==='sun'?185:175,state.base==='sun'?410:430,state.base,shownParts(),true,state.bounce)+'</g>';
 let caption=state.review?'回顧：'+NAMES[scenarioBy(state.review).emotion]+'的表情':state.phase==='won'?state.feedback:state.mode==='free'?(uniform()?NAMES[state.parts.brow]+'的表情':'創造自己的表情'):state.hint?'提示：'+NAMES[state.scenario.emotion]:'想想看，它的心情是？';
 s+=R(179,158,372,49,'#fff7df','#dbb885',2,24)+T(365,190,caption,24,'#855339',850);
 s+=baseButton('bear',168,573)+baseButton('cat',304,573)+baseButton('sun',440,573);
 const rows=[['brow',185],['eyes',315],['mouth',445]];
 for(const [p,y] of rows){s+=R(718,y+5,535,112,'#9a683634','none',0,24)+R(718,y,535,112,'url(#cream-card)','#fffdf1',4,24)+R(726,y+8,519,96,'none','#e9c68e',1.5,17)+T(775,y+64,PART_NAMES[p],29,'#75472f',900);for(let i=0;i<4;i++)s+=partTile(p,EMO[i],829+i*103,y+12)}
 let line=state.review?'看看這個情境會出現的表情':state.phase==='won'?'每一種心情都很重要！':state.mode==='free'?'選擇眉毛、眼睛、嘴巴來變臉':state.feedback||'選出三個符合心情的表情部位';
 s+=R(740,570,489,46,'#fff4d5','#dfbd87',1.5,23)+T(984.5,600,line,21,'#815337',750);
 // Four star sparkles are decorative and not buttons.
 for(const [x,y,z] of [[94,213,7],[627,241,9],[111,480,5],[626,485,6]])s+='<path d="M'+x+' '+(y-z)+'Q'+(x+1)+' '+(y-1)+' '+(x+z)+' '+y+'Q'+(x+1)+' '+(y+1)+' '+x+' '+(y+z)+'Q'+(x-1)+' '+(y+1)+' '+(x-z)+' '+y+'Q'+(x-1)+' '+(y-1)+' '+x+' '+(y-z)+'Z" fill="#fff6b9" opacity=".75"/>';
 // Bottom toolbar exactly one row; print preview and print sit side by side.
 s+='<rect x="0" y="638" width="1280" height="74" fill="#b88256"/><path d="M0 640H1280" stroke="#d9ad79" stroke-width="3"/>';
 s+=fullButton(17,642,108,64,'音效','sound',state.sound,{iconName:state.sound?'sound':'mute',size:20,aria:state.sound?'關閉音效':'開啟音效'});
 if(state.mode==='free'){
 s+=fullButton(140,642,245,64,'自由變臉','mode:free',true,{size:25});
 s+=fullButton(399,642,245,64,'情境挑戰','mode:challenge',false,{size:25});
 }else{
 s+=fullButton(140,642,166,64,'自由變臉','mode:free',false,{size:25});
 s+=fullButton(320,642,166,64,'情境挑戰','mode:challenge',true,{size:25});
 let progress='已完成 '+state.completed+' 個';
 s+=R(503,649,206,51,'#f1d4a7','#d6a474',2,12)+T(606,681,progress,24,'#795037',850);
 }
 s+=fullButton(746,642,210,64,'列印預覽','preview',false,{iconName:'eye',size:24});
 s+=fullButton(969,642,294,64,'列印 A4 學習卡','print',false,{iconName:'print',size:24,fill:'#79ab76',stroke:'#57865e',textColor:'#fffdf3'});
 // Context strip follows reference: a large scenario tile, plus recent items.
 s+='<rect x="0" y="712" width="1280" height="88" fill="#f7deb3"/>';
 if(state.mode==='challenge'){
   if(state.review){let sc=scenarioBy(state.review);s+=R(16,720,695,70,'#fff9e9','#dfbf8d',2,18)+scene(sc.id,28,724,64)+T(109,760,'回顧：'+sc.label,27,'#75472f',950,'start')+fullButton(533,728,163,53,'返回挑戰','review-back',true,{size:21});}
   else{s+=R(16,720,695,70,'#fff9e9','#dfbf8d',2,18)+scene(state.scenario.id,28,724,64)+T(109,760,'挑戰：'+state.scenario.label,28,'#75472f',950,'start')+fullButton(563,728,137,53,state.hint?'關提示':'提示','hint',state.hint,{iconName:'light',size:20,disabled:state.phase!=='ready'});}
   let ids=recent.slice(0,4);for(let i=0;i<4;i++){let x=731+i*133;if(i<ids.length){let id=ids[i],sc=scenarioBy(id),active=state.review===id;s+='<g id="btn-review-'+id+'" data-action="review:'+id+'" role="button" tabindex="0" aria-label="回顧：'+escape(sc.label)+'" aria-pressed="'+active+'" class="btn">'+R(x,719,122,73,active?'#ffe4ac':'#fff9ed',active?'#dca14d':'#d9b888',active?3:2,12,'btn-bg')+scene(id,x+40,722,42)+T(x+61,782,sc.label,15,'#805437',800)+'</g>'}else s+=R(x,719,122,73,'#fae8c6','#d7b98a',1.8,12)+'<rect x="'+(x+7)+'" y="726" width="108" height="58" rx="10" fill="none" stroke="#caa56e" stroke-width="1.6" stroke-dasharray="5 4"/>'}}
 else {s+=R(16,720,695,70,'#fff9e9','#dfbf8d',2,18)+T(40,751,'表情快捷切換',26,'#825237',900,'start')+T(40,779,'點選右邊的表情，也可以自己搭配眉毛、眼睛和嘴巴！',18,'#9a6c48',700,'start');for(let i=0;i<4;i++){let x=731+i*133,e=EMO[i],active=uniform()&&state.parts.brow===e;s+='<g id="btn-preset-'+e+'" data-action="preset:'+e+'" role="button" tabindex="0" aria-label="一鍵切換'+NAMES[e]+'表情" aria-pressed="'+active+'" class="btn">'+R(x,718,122,73,active?'#ffe4ac':'#fff9ed',active?'#dca14d':'#d9b888',active?3:2,12,'btn-bg')+face(x+31,716,60,'bear',preset(e))+T(x+61,782,NAMES[e],17,'#805437',850)+'</g>'}}
 if(!state.review&&state.phase==='won'){const colors2=['#f6c776','#e79b95','#a0c6dc','#97c698'];for(let i=0;i<32;i++){let x=365+Math.cos(i*2.399)*((i%8)*24+100),y=377+Math.sin(i*2.399)*((i%8)*20+90);s+='<g transform="translate('+x+' '+y+')" pointer-events="none"><rect x="-4" y="-6" width="8" height="12" rx="2" fill="'+colors2[i%4]+'" class="confetti" style="animation-delay:'+(i%5)*35+'ms"/></g>'}}
 return '<g clip-path="url(#stage-clip)">'+s+'</g>';
}
function render(){const focused=document.activeElement?.getAttribute?.('data-action');$('game').innerHTML=makeScreen();state.bounce=false;if(focused){const now=$('game').querySelector('[data-action="'+focused+'"]');if(now&&document.activeElement===document.body)now.focus({preventScroll:true})}}
const game=$('game');game.addEventListener('click',e=>{const b=e.target.closest?.('[data-action]');if(b&&!b.classList.contains('disabled'))action(b.dataset.action)});game.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const b=e.target.closest?.('[data-action]');if(b&&!b.classList.contains('disabled')){e.preventDefault();action(b.dataset.action)}}});
function pairs(){const list=[];for(const id of recent){const s=scenarioBy(id);if(s&&!list.some(x=>x.id===id))list.push(s);if(list.length===4)break}const pool=shuffle(SCENARIOS.filter(s=>!list.some(x=>x.id===s.id)));while(list.length<4){let i=pool.findIndex(s=>!list.some(x=>x.emotion===s.emotion));if(i<0)i=0;list.push(pool.splice(i,1)[0])}return list}
function printData(){const left=pairs();let right=shuffle(left.map(s=>s.emotion));if(right.every((e,i)=>e===left[i].emotion)&&new Set(right).size>1)right.push(right.shift());return {left,right}}
function makeWorksheet(data){
 let s='<rect width="794" height="1123" fill="#fff"/>'+T(397,57,'【百變表情小劇場】A4 剪貼與連連看學習單',26,'#392c23',900)+T(749,91,'姓名：________________　日期：________________',13,'#6b5445',600,'end');
 s+=R(38,123,718,557,'#ffffff','#e5bf79',2.8,17)+R(263,106,268,37,'#f7d79b','none',0,18)+T(397,132,'心情配對連連看',23,'#503725',900)+T(58,165,'看看左邊的情境，用蠟筆連到合適的心情。',16,'#69513d',600,'start');
 for(let i=0;i<4;i++){const sc=data.left[i],emo=data.right[i],y=183+i*121;s+=scene(sc.id,88,y+1,82)+T(129,y+105,sc.label,18,'#4f3828',800)+ '<circle cx="275" cy="'+(y+43)+'" r="7" fill="#a77b4f"/><circle cx="519" cy="'+(y+43)+'" r="7" fill="#a77b4f"/>'+face(613,y-5,91,'bear',preset(emo))+T(659,y+105,NAMES[emo],19,'#4f3828',800)}
 s+=R(38,710,718,365,'#fff','#e5bf79',2.8,17)+R(233,692,328,38,'#f7d79b','none',0,18)+T(397,718,'表情剪貼 DIY 小工坊',23,'#503725',900)+T(59,754,'請大人陪同，沿虛線剪下表情，貼在小熊臉上！',16,'#69513d',600,'start');
 s+='<path d="M397 772V1040" stroke="#c1ac91" stroke-width="2" stroke-dasharray="7 6"/>';
 // All cut-out parts are actual same-scale artwork as the blank face.
 const scale=.76,bx=51,by=744;const faceD='M38 115Q38 67 88 66Q122 66 137 94Q200 74 263 94Q278 66 312 66Q362 67 362 115Q362 146 335 165Q344 205 344 240Q340 305 300 326Q260 350 200 350Q140 350 100 326Q60 305 56 240Q56 205 65 165Q38 146 38 115Z';
 s+='<g transform="translate('+bx+' '+by+') scale('+scale+')">'+U('base-blank')+'<path d="'+faceD+'" fill="none" stroke="#9e9285" stroke-width="2.2" stroke-dasharray="6 5"/></g>'+T(203,1054,'底圖',18,'#4f3828',800);
 const cutStroke=' fill="none" stroke="#9e9285" stroke-width="1.9" stroke-dasharray="5 4"';
 // The pieces are intentionally separate, with white margin between the cut line and art.
 s+='<g transform="translate(420 779)"><g transform="translate(-30 -78) scale(.76)">'+U('brow-happy')+'<rect x="111" y="126" width="55" height="37" rx="16"'+cutStroke+'/><rect x="234" y="126" width="55" height="37" rx="16"'+cutStroke+'/></g>'+icon('scissors',5,-3,35,'#9b7a54')+'</g>';
 s+='<g transform="translate(420 861)"><g transform="translate(-30 -130) scale(.76)">'+U('eyes-surprised')+'<ellipse cx="139" cy="199" rx="29" ry="36"'+cutStroke+'/><ellipse cx="261" cy="199" rx="29" ry="36"'+cutStroke+'/></g></g>';
 s+='<g transform="translate(420 939)"><g transform="translate(12 -181) scale(.76)">'+U('mouth-happy')+'<rect x="149" y="248" width="102" height="65" rx="29"'+cutStroke+'/></g>'+icon('scissors',40,5,35,'#9b7a54')+'</g>'+T(577,1054,'剪下貼上',18,'#4f3828',800);
 return s;
}
function buildWorksheet(){previewData=printData();$('sheet').innerHTML=makeWorksheet(previewData);return previewData}
function openPreview(){buildWorksheet();$('preview').classList.add('open');$('preview').setAttribute('aria-hidden','false');$('back').focus()}
function closePreview(){$('preview').classList.remove('open');$('preview').setAttribute('aria-hidden','true');const b=game.querySelector('[data-action="preview"]');if(b)b.focus()}
$('back').addEventListener('click',closePreview);$('print-preview').addEventListener('click',()=>window.print());window.addEventListener('beforeprint',()=>{if(!$('preview').classList.contains('open'))buildWorksheet()});window.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('preview').classList.contains('open'))closePreview()});
window.SELF_CHECK=function(){
 const checks=[];const errors=[];const original={...state,parts:{...state.parts}};state.review=null;let total=0;
 // Measure actual visible feature groups at all 64 mixtures for each base, without changing history.
 for(const base of BASES)for(const b of EMO)for(const e of EMO)for(const m of EMO){state.base=base;state.parts={brow:b,eyes:e,mouth:m};game.innerHTML=makeScreen();total++;for(const p of PARTS){const g=game.querySelector('#face-features [data-feature="'+p+'"]');if(!g){errors.push('missing '+p);continue}const q=g.getBBox();if(q.width<=0||q.height<=0||q.x<110||q.y<120||q.x+q.width>290||q.y+q.height>310)errors.push(base+':'+p+':'+JSON.stringify(q))}}
 state=original;render();checks.push({name:'3 bases × 64 combinations inside face-clip',pass:errors.length===0,errors,combinations:total});
 const d=printData();checks.push({name:'30 unique scenarios and 4 unique worksheet items',pass:SCENARIOS.length===30&&Object.keys(SCENARIO_MAP).length===30&&new Set(SCENARIOS.map(s=>s.id)).size===30&&d.left.length===4&&new Set(d.left.map(s=>s.id)).size===4});
 checks.push({name:'viewport no overflow',pass:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight});
 return {pass:checks.every(c=>c.pass),checks}
};
window.__faceQA={snapshot:()=>({mode:state.mode,base:state.base,parts:{...state.parts},shownParts:{...shownParts()},review:state.review,sound:state.sound,scenario:state.scenario,position:state.position,completed:state.completed,phase:state.phase,hint:state.hint,recent:recent.slice(),audio:ctx?.state??null,deck:state.deck.slice()}),action,advance,makeScreen,makeWorksheet,printData,scenarios:SCENARIOS,scenarioMap:SCENARIO_MAP,buildWorksheet};
render();buildWorksheet();
