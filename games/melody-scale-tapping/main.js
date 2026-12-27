'use strict';
const COLORS=['#E74C3C','#F39C12','#F1C40F','#2ECC71','#3498DB','#4B56D2','#9B59B6'],FREQ=[261.63,293.66,329.63,349.23,392,440,493.88],SOL=['Do','Re','Mi','Fa','Sol','La','Si'];
const SONGS=[
 ['小星星','Twinkle Twinkle Little Star',[1,1,5,5,6,6,5,null,4,4,3,3,2,2,1,null,5,5,4,4,3,3,2,null,5,5,4,4,3,3,2,null,1,1,5,5,6,6,5,null,4,4,3,3,2,2,1,null]],
 ['兩隻老虎','Frère Jacques',[1,2,3,1,1,2,3,1,3,4,5,null,3,4,5,null,5,6,5,4,3,1,5,6,5,4,3,1,2,5,1,null,2,5,1,null]],
 ['瑪莉有隻小綿羊','Mary Had a Little Lamb',[3,2,1,2,3,3,3,null,2,2,2,null,3,5,5,null,3,2,1,2,3,3,3,3,2,2,3,2,1,null,null,null]],
 ['蜜蜂做工','Summ, summ, summ',[5,4,3,null,2,3,4,2,1,null,null,null,3,4,5,3,2,3,4,2,3,4,5,3,2,3,4,2,5,4,3,null,2,3,4,2,1,null,null,null]],
 ['倫敦鐵橋垮下來','London Bridge is Falling Down',[5,6,5,4,3,4,5,null,2,3,4,null,3,4,5,null,5,6,5,4,3,4,5,null,2,5,3,1]],
 ['划呀划小船','Row, Row, Row Your Boat',[1,1,1,2,3,null,null,null,3,2,3,4,5,null,null,null,5,5,5,3,3,3,2,2,5,4,3,2,1,null,null,null]],
 ['快樂頌','Ode to Joy',[3,3,4,5,5,4,3,2,1,1,2,3,3,2,2,null,3,3,4,5,5,4,3,2,1,1,2,3,2,1,1,null]],
 ['洋基歌','Yankee Doodle',[1,1,2,3,1,3,2,null,1,1,2,3,1,null,7,null,1,1,2,3,4,3,2,1,7,1,2,2,1,null,1,null]]
].map(([zh,en,notes])=>({zh,en,notes}));
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const P=(d,f='none',s='none',w=1.4,e='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+e+'/>';const E=(x,y,rx,ry,f,s='none',w=1.4,e='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+e+'/>';const C=(x,y,r,f,s='none',w=1.4,e='')=>E(x,y,r,r,f,s,w,e);const R=(x,y,w,h,rx,f,s='none',sw=1.4,e='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+e+'/>';const T=(x,y,t,size=20,fill='#654e35',weight=700,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';const G=id=>'url(#'+id+')';const U=(id,t='')=>'<use href="#'+id+'"'+(t?' transform="'+t+'"':'')+'/>';const grp=(x,y,c,sc=1,a=0,e='')=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+sc+')" '+e+'>'+c+'</g>';
function icon(i){
 const outline='#876345',ink='#513b33',cream='#fff5df',eye=(x,y)=>E(x,y,2.8,3.8,ink)+C(x-.75,y-1.2,1.05,'#fff'),blush=(x,y)=>E(x,y,3.6,1.8,'#ee9c92');
 if(i===0)return U('star');
 if(i===1)return C(-15,-14,8,'#e6a057',outline,1.6)+C(15,-14,8,'#e6a057',outline,1.6)+C(-15,-14,4.5,'#f7cab0')+C(15,-14,4.5,'#f7cab0')+P('M-22 1Q-22-19 0-19Q22-19 22 1Q23 17 0 19Q-23 17-22 1Z','#efb16b',outline,1.8)+P('M-9-16L-5-7L-12-11ZM0-19L3-8L-3-8ZM9-16L5-7L12-11ZM-22-3L-13 1L-21 4ZM22-3L13 1L21 4Z','#8d5839')+E(-8,2,5.3,7.5,cream)+E(8,2,5.3,7.5,cream)+E(0,11,13,8,cream)+eye(-8,1)+eye(8,1)+P('M-4 8Q0 6 4 8L0 12Z','#8b5044')+P('M0 12Q-3 16-7 13M0 12Q3 16 7 13','none',ink,1.4)+blush(-16,8)+blush(16,8);
 if(i===2)return E(-18,1,7,10,'#b49a80',outline,1.5)+E(18,1,7,10,'#b49a80',outline,1.5)+E(-18,2,3,6,'#e7c0a9')+E(18,2,3,6,'#e7c0a9')+P('M-17 11Q-25 6-20-1Q-25-10-15-14Q-15-23-5-20Q0-25 7-20Q17-22 19-13Q26-8 21 1Q26 10 15 14Q8 22 0 19Q-8 22-17 11Z','#fff9e8','#a78c73',1.6)+E(0,4,13,14,'#d6b596','#a18269',1.3)+P('M-12-5Q-14-13-7-11Q-4-17 2-12Q9-16 12-6Q7-1 2-5Q-3 1-8-5Z','#fff8e9','#ad947c',1.1)+eye(-5,4)+eye(5,4)+blush(-9,9)+blush(9,9)+P('M-2 10Q0 11 2 10M0 11V13M-3 14Q0 16 3 14','none',ink,1.25);
 if(i===3)return P('M-9-13Q-14-24-20-18M9-13Q14-24 20-18','none','#73523a',2.5)+C(-20,-18,3.1,'#aa7850')+C(20,-18,3.1,'#aa7850')+E(0,1,21,18,'#f6ce63','#987040',1.7)+P('M-19-6Q0-13 19-6L17-12Q0-22-17-12Z','#79513a')+P('M-15 13Q0 20 15 13','none','#c78d43',1.1)+E(-8,1,5,6,cream)+E(8,1,5,6,cream)+eye(-8,2)+eye(8,2)+blush(-15,8)+blush(15,8)+P('M-4 10Q0 15 4 10','none',ink,1.65);
 if(i===4)return P('M-22 15Q-12 10-2 15T22 15M-22 20Q-12 15-2 20T22 20','none','#86b8c8',2)+R(-22,6,44,5,1.5,'#b79977',outline,1.2)+R(-17,-15,12,23,2,'#ddc0a0',outline,1.2)+R(5,-15,12,23,2,'#ddc0a0',outline,1.2)+P('M-19-15L-11-24L-3-15ZM3-15L11-24L19-15Z','#c88572',outline,1.1)+R(-14,-10,6,9,2,'#9ab6bc')+R(8,-10,6,9,2,'#9ab6bc')+P('M-5-2Q0-9 5-2M-22-1L-17-7M17-7L22-1','none','#7b9cad',2.2);
 if(i===5)return P('M-23 7H22L15 18H-15Z','#b98752',outline,1.5)+P('M-21 9Q0 14 20 9','none','#f1c88e',2)+P('M0 7V-22','none',outline,2.1)+P('M2-20L19 1H2Z','#d9eced','#79a6ab',1.5)+P('M-2-17L-16 1H-2Z','#f9c1a4','#c5826f',1.4)+P('M-22 22Q-10 16 0 22T22 22','none','#77b4c8',2.5);
 if(i===6)return '<g color="#bf8c52">'+grp(-21,-18,U('note'),1.2)+grp(1,-15,U('note'),.87)+'</g>';
 return E(0,3,17,17,'#f3c6a3','#9b765b',1.35)+E(-17,3,4,6,'#f3c6a3','#9b765b')+E(17,3,4,6,'#f3c6a3','#9b765b')+P('M-18-5Q-19-20 0-22Q19-20 18-5Z','#7f9eb9','#536f8c',1.5)+P('M-21-6Q0-12 20-5L22 1Q0-2-21 0Z','#536f8c','#455e79',1.25)+P('M-5-15Q0-18 5-15L0-10Z','#eed69a')+eye(-6,5)+eye(6,5)+blush(-11,10)+blush(11,10)+P('M-4 11Q0 16 4 11','none',ink,1.5)
}
const state={song:0,mode:'follow',index:0,sound:true,playing:false,hit:0,wrong:false,win:false,history:[],preview:false};let beatTimer=null,fxTimer=null,audio=null,master=null,voices=[],gen=0;
const BEAT=.42;
function current(){return SONGS[state.song].notes}
function stop(){gen++;if(beatTimer)window.clearTimeout(beatTimer);beatTimer=null;state.playing=false;for(let v of voices){try{v.g.gain.cancelScheduledValues(audio.currentTime);v.g.gain.setTargetAtTime(.001,audio.currentTime,.015);v.o.stop(audio.currentTime+.06)}catch{}}voices=[]}
function unlock(){if(!state.sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!audio&&A){audio=new A;master=audio.createGain();master.gain.value=.6;const c=audio.createDynamicsCompressor?audio.createDynamicsCompressor():null;if(c){master.connect(c);c.connect(audio.destination)}else master.connect(audio.destination)}if(audio?.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function soundNote(n,sustain=0,delay=0){if(!state.sound||!audio||!FREQ[n-1])return;let now=audio.currentTime,t=now+delay;voices=voices.filter(v=>v.end>now);
 while(voices.length>24){let v=voices.shift();try{v.o.stop(now+.01)}catch{}}
 for(let [mult,type,amp] of [[1,'sine',.085],[3,'triangle',.017]])try{let o=audio.createOscillator(),g=audio.createGain(),d=.55+sustain*BEAT*.65;o.type=type;o.frequency.setValueAtTime(FREQ[n-1]*mult,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0002,t+d);o.connect(g).connect(master||audio.destination);o.start(t);o.stop(t+d+.03);voices.push({o,g,end:t+d+.03})}catch{}
}
function finish(){state.win=true;state.playing=false;[1,3,5,7].forEach((n,i)=>soundNote(n,0,i*.105));$('live').textContent='太棒了，整首曲子完成！';render()}
function hit(n,wrong=false){state.hit=n;state.wrong=wrong;if(fxTimer)window.clearTimeout(fxTimer);fxTimer=window.setTimeout(()=>{state.hit=0;state.wrong=false;render()},400)}
function strike(n){if(n<1||n>7||state.mode==='auto')return;unlock();soundNote(n);if(state.mode==='free'){state.history.push(n);state.history=state.history.slice(-16);hit(n);render();return}if(state.win){state.index=0;state.win=false}let a=current();if(a[state.index]===n){hit(n);state.index++;while(state.index<a.length&&a[state.index]===null)state.index++;if(state.index>=a.length){finish();return}}else hit(n,true);render()}
function autoStep(token){if(token!==gen||!state.playing)return;let a=current();if(state.index>=a.length){finish();return}let n=a[state.index];if(n){let j=state.index+1;while(j<a.length&&a[j]===null)j++;soundNote(n,j-state.index-1);hit(n)}render();beatTimer=window.setTimeout(()=>{state.index++;autoStep(token)},BEAT*1000)}
function autoToggle(){unlock();if(state.mode!=='auto'){stop();state.mode='auto';state.index=0;state.win=false}if(state.playing){stop();render();return}if(state.index>=current().length)state.index=0;state.win=false;state.playing=true;autoStep(++gen)}
function mode(m){if(m==='auto'){autoToggle();return}stop();state.mode=m;state.index=0;state.hit=0;state.win=false;render()}
function chooseSong(i){stop();state.song=i;state.index=0;state.hit=0;state.win=false;render();$('live').textContent=SONGS[i].zh}
function sound(){state.sound=!state.sound;if(state.sound)unlock();else{for(let v of voices)try{v.o.stop(audio.currentTime+.02)}catch{}voices=[]}render()}
function dot(note,x,y,r,highlight=false,done=false){if(note===null)return P('M'+(x-r*.55)+' '+y+'H'+(x+r*.55),'none','#8e8172',3.2);return (highlight?C(x,y,r+8,'#ffeab1','#e6b950',2,'class="target"'):'')+C(x,y,r,COLORS[note-1],'none',0,'opacity="'+(done?.63:1)+'"')+T(x,y+r*.36,note,r*1.12,note===3?'#4e4325':'#fff',850)}
function sheetRibbon(){let s=R(22,17,1236,144,20,'#fffdf5','#d4b68c',2);let notes=state.mode==='free'?(state.history.length?state.history:[1,2,3,4,5,6,7]):current(),index=state.mode==='free'?notes.length-1:Math.min(state.index,notes.length-1),base=state.mode==='free'?0:Math.floor(index/16)*16,shown=notes.slice(base,base+16),spacing=73.7,start=640-(shown.length-1)*spacing/2;
 for(let i=0;i<shown.length;i++){let x=start+i*spacing;s+=dot(shown[i],x,87,24,base+i===index&&!state.win,base+i<index&&state.mode!=='free');if(i%4===3&&i<shown.length-1)s+=P('M'+(x+spacing/2)+' 47V127','none','#dac8ab',1.3)}

 return s
}
function iconButton(x,y,w,h,a,label,art,on=false,opt={}){return '<g data-action="'+a+'" role="button" tabindex="0" aria-label="'+esc(label)+'"'+(opt.toggle?' aria-pressed="'+on+'"':'')+'>'+R(x,y+3,w,h,12,'#a5845a','none',0,'opacity=".2"')+R(x,y,w,h,12,opt.green?G('green'):on?G('on'):G('card'),opt.green?'#509663':on?'#cda75d':'#ccb392',on?2.5:1.5,'class="hit"')+art+'</g>'}
function barPos(i){return {x:87+i*110,y:224+i*16,w:92,h:457-i*32}}
function xylophone(){
 let s=R(20,177,860,606,24,'#f6e3bd','#c5a373',1.8);
 // Raised wood rails, sculpted side blocks and fine grain.
 s+=P('M55 235L850 350V383L55 268Z',G('woodSide'),'#a98255',2.1)+P('M55 631L850 541V575L55 665Z',G('woodSide'),'#a98255',2.1)+P('M60 245L845 360M60 640L845 551','none','#f9dca8',2)+P('M60 256L845 371M60 653L845 564','none','#b88f5c',1.1)
 s+=R(38,204,36,529,15,G('woodSide'),'#a98255',2.2)+R(838,260,30,416,14,G('woodSide'),'#a98255',2.2)+P('M48 221V716M847 271V659','none','#f9e0af',3);
 for(let i=0;i<7;i++){let n=i+1,{x,y,w,h}=barPos(i),needed=state.mode==='follow'&&!state.win&&current()[state.index]===n,hit=state.hit===n,ink=n===3?'#58472c':'#fff8e8';
 s+='<g data-key="'+n+'" role="button" tabindex="0" aria-label="'+n+' '+SOL[i]+'">'+(needed?R(x-6,y-6,w+12,h+12,16,'none','#f7cc5e',5,'class="target"'):'')+
 '<g '+(hit?'class="hitbar"':'')+'>'+R(x,y+7,w,h,14,'#98714f','none',0,'opacity=".35"')+R(x,y,w,h,14,G('key'+n),'#896b4f',1.8,'class="hit"')+R(x+5,y+5,w-10,h-10,11,'none','#fff7ea',1.45,'opacity=".5"')+P('M'+(x+12)+' '+(y+15)+'V'+(y+88),'none','#ffffff',2.7,'opacity=".45"');
 for(let yy of [y+27,y+h-31])s+=C(x+w/2,yy,10,G('brass'),'#9c764b',1.2)+C(x+w/2-2,yy-2,3.1,'#fff0b8');
 s+=T(x+w/2,y+h-79,n,48,ink,900)+T(x+w/2,y+h-51,SOL[i],21,ink,700)+'</g></g>'}
 if(state.hit){let {x,y,w,h}=barPos(state.hit-1),cx=x+w/2,cy=y+h*.43;let m=grp(0,0,R(-121,-7,128,14,7,G('woodSide'),'#886742',1.9)+R(-116,-4,93,4,2,'#f8dcaf')+R(-36,-9,32,18,5,'#c89562','#886742',1.6)+P('M-32-4H-13','none','#f8dcaf',2)+C(0,0,24,G('wood'),'#8d6943',2.2)+E(-6,-6,11,8,'#fff0ca','none',0,'opacity=".8"')+P('M-15 14Q0 22 14 13','none','#b48755',1.5),1,-45);s+=grp(cx,cy,'<g class="mallet">'+m+'</g>',1,0,'pointer-events="none"')+grp(cx+30,cy-18,'<g class="musicfloat" color="'+COLORS[state.hit-1]+'">'+U('note')+'</g>',.95,0,'pointer-events="none"')}
 if(state.win){for(let i=0;i<23;i++){let a=i*2.4;s+=C(440+Math.cos(a)*36,420+Math.sin(a)*33,4,COLORS[i%7],'none',0,'class="conf" style="--dx:'+Math.cos(a)*350+'px;--dy:'+Math.sin(a)*250+'px" pointer-events="none"')}}
 return s
}
function controls(){let s=R(894,177,368,606,22,'#faf5e4','#d3b895',1.8);let icons=[state.playing?'pause':'play','follow','note'],a=['auto','follow','free'],labels=['自動示範','跟著敲','自由敲擊'];for(let i=0;i<3;i++)s+=iconButton(905+i*116,188,108,65,'mode:'+a[i],labels[i],'<g color="#795a3d">'+U(icons[i],'translate('+(942+i*116)+' 206) scale(1.03)')+'</g>',state.mode===a[i],{toggle:true});
 for(let i=0;i<8;i++){let y=262+i*55;s+=iconButton(905,y,346,48,'song:'+i,SONGS[i].zh,grp(937,y+24,icon(i),.93)+T(970,y+31,SONGS[i].zh,19,'#6c5038',750,'start'),state.song===i,{toggle:true})}
 s+=iconButton(905,711,69,61,'sound','音效開關','<g color="#785838">'+U(state.sound?'sound':'mute','translate(925 727) scale(1.05)')+'</g>',state.sound,{toggle:true})+iconButton(982,711,69,61,'preview','A4 預覽','<g color="#785838">'+U('previewIcon','translate(1001 727) scale(1.05)')+'</g>')+iconButton(1059,711,192,61,'print','列印 A4','<g color="#fff">'+U('print','translate(1074 725) scale(1.15)')+'</g>'+T(1173,750,'A4',24,'#fff',800),false,{green:true});
 return s}
function screen(){let s=R(0,0,1280,800,0,'#fbefd7');for(let j=0;j<15;j++)s+=P('M0 '+(j*55)+'Q340 '+(j*55+8)+' 700 '+(j*55-4)+'T1280 '+(j*55),'none','#e3cda6',.8,'opacity=".5"');return s+sheetRibbon()+xylophone()+controls()}
function render(){$('game').innerHTML=screen()}
function worksheet(){let s=R(0,0,794,1123,0,'#fffdf8')+T(397,53,'【旋律小音階】A4 兒童圓點兒歌樂譜卡',28,'#4b3b2d',900)+T(397,83,'對照顏色與數字，跟著敲出美妙旋律！',18,'#6b563d',500)+R(31,108,732,101,13,'#fff7e5','#d5bc93',1.4)+T(397,133,'琴鍵顏色與數字',20,'#5e4935',800);
 for(let i=0;i<7;i++)s+=R(48+i*100,145,94,33,6,COLORS[i])+T(95+i*100,169,i+1,23,i===2?'#4e4325':'#fff',900)+T(95+i*100,195,['紅','橘','黃','綠','藍','靛','紫'][i],16,'#594834',600);
 let ids=[...new Set([state.song,0,1,2,3,4,5,6,7])].slice(0,3),y=224;
 for(let id of ids){let a=SONGS[id],rows=Math.ceil(a.notes.length/16),h=58+rows*50;s+=R(31,y,732,h,12,'#fff','#d5bd96',1.4)+grp(53,y+28,icon(id),.53)+T(77,y+34,a.zh+' ('+a.en+')',a.en.length>24?16:18,'#4e3d2c',800,'start');for(let i=0;i<a.notes.length;i++){let x=55+(i%16)*45.4,yy=y+67+Math.floor(i/16)*50;s+=dot(a.notes[i],x,yy,17);if(i%4===3&&i%16!==15&&i<a.notes.length-1)s+=P('M'+(x+22.7)+' '+(yy-20)+'V'+(yy+20),'none','#cdb89d',.9)}y+=h+12}
 s+=U('scissor','translate(32 951) scale(.92)')+T(63,970,'自製木琴貼條・剪下貼於玩具木琴',21,'#5e4935',800,'start')+R(31,986,732,99,12,'#fff','#9c9388',1.3,'stroke-dasharray="5 5"');
 for(let i=0;i<7;i++){let x=52+i*99;s+=R(x,994,85,83,8,COLORS[i])+T(x+42,1044,i+1,32,i===2?'#4e4325':'#fff',900)+T(x+42,1066,SOL[i],17,i===2?'#4e4325':'#fff',700)}
 return s}
function prepare(){$('sheet').innerHTML=worksheet()}function showPreview(){stop();prepare();state.preview=true;$('preview').classList.add('open');$('preview').setAttribute('aria-hidden','false');$('back').focus();render()}function hidePreview(){state.preview=false;$('preview').classList.remove('open');$('preview').setAttribute('aria-hidden','true')}function printSheet(){stop();prepare();window.print();render()}
function act(a){if(a.startsWith('song:'))chooseSong(+a.slice(5));else if(a.startsWith('mode:'))mode(a.slice(5));else if(a==='sound')sound();else if(a==='preview')showPreview();else if(a==='print')printSheet()}
$('game').addEventListener('pointerdown',e=>{let k=e.target.closest('[data-key]');if(k){e.preventDefault();strike(+k.getAttribute('data-key'))}});$('game').addEventListener('click',e=>{let a=e.target.closest('[data-action]');if(a)act(a.getAttribute('data-action'))});$('game').addEventListener('keydown',e=>{let k=e.target.closest('[data-key]'),a=e.target.closest('[data-action]');if((e.key==='Enter'||e.key===' ')&&k){e.preventDefault();strike(+k.getAttribute('data-key'))}else if((e.key==='Enter'||e.key===' ')&&a){e.preventDefault();act(a.getAttribute('data-action'))}else if(/^[1-7]$/.test(e.key)){e.preventDefault();strike(+e.key)}});
$('back').addEventListener('click',hidePreview);$('print-preview').addEventListener('click',printSheet);window.addEventListener('beforeprint',prepare);
window.verifyAllSongs=()=>{let f=SONGS.flatMap((s,i)=>s.notes.map((n,j)=>n!==null&&(!Number.isInteger(n)||n<1||n>7)?[i,j,n]:null).filter(Boolean));return{pass:SONGS.length===8&&!f.length,songs:SONGS.length,notes:SONGS.reduce((n,s)=>n+s.notes.length,0),failures:f}};
window.SELF_CHECK=()=>{let x=window.verifyAllSongs(),c=[{name:'8 complete songs',pass:x.pass,details:x},{name:'7 exact C-major frequencies',pass:FREQ.length===7&&FREQ.every((a,i)=>Math.abs(a-[261.63,293.66,329.63,349.23,392,440,493.88][i])<.01)},{name:'viewport',pass:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight}];return{pass:c.every(x=>x.pass),checks:c}};
window.__melodyQA={SONGS,FREQ,screen,worksheet,act,strike,snapshot:()=>JSON.parse(JSON.stringify(state))};
render();prepare();
