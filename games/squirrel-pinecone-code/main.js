'use strict';
(()=>{
const names=['橡實','漿果','綠葉','松果','小花','栗子'];
const modes=[{name:'簡單',k:4,m:2},{name:'普通',k:5,m:3},{name:'困難',k:6,m:3}];
const indices=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[Math.floor(Math.random()*a.length)];
function permutations(k){
 const rows=[];
 for(let a=0;a<k;a++)for(let b=0;b<k;b++)for(let c=0;c<k;c++){
  if(a!==b&&b!==c&&a!==c)rows.push([a,b,c])
 }
 return rows
}
const pools=modes.map(m=>permutations(m.k)),recent=[];
const seed=[0,1,3],clueSeed=[[0,1,2],[3,4,1],[2,0,4]];
function score(guess,secret){
 let exact=0,misplaced=0;
 for(let i=0;i<3;i++){
  if(guess[i]===secret[i])exact++;
  else if(secret.includes(guess[i]))misplaced++
 }
 return {exact,misplaced}
}
function matches(row,code){
 const {exact,misplaced}=score(row.items,code);
 return row.exact===exact&&row.misplaced===misplaced
}
function checkRows(k,rows,secret){
 const pool=pools[k],answers=pool.filter(v=>rows.every(r=>matches(r,v)));
 if(answers.length!==1||answers[0].join()!==secret.join())return false;
 return rows.every((_,i)=>{
  let n=0;
  for(const a of pool)if(rows.every((r,j)=>i===j||matches(r,a))&&++n===2)return true;
  return false
 })
}
function generate(k,cache=recent,first=false){
 const {m}=modes[k],pool=pools[k];
 for(;;){
  const secret=first?seed.slice():pick(pool);
  let rows=[];
  if(first)rows=clueSeed.map(items=>({items,...score(items,secret)}));
  else{
   const seen=new Set();
   while(rows.length<m){
    const items=pick(pool);
    if(items===secret||seen.has(items))continue;
    const feedback=score(items,secret);
    if(feedback.exact+feedback.misplaced===0)continue;
    seen.add(items);rows.push({items,...feedback})
   }
  }
  const sig=secret.join('')+'|'+rows.map(r=>r.items.join('')).sort().join('.');
  if(cache.includes(sig)&&!first)continue;
  if(!checkRows(k,rows,secret)){
   if(first)throw Error('首題線索無法確定答案');
   continue
  }
  cache.push(sig);if(cache.length>20)cache.shift();
  return {secret,rows,sig}
 }
}
function verify(k,p){
 return p.rows.length===modes[k].m&&new Set(p.rows.map(r=>r.items.join())).size===p.rows.length&&
  p.rows.every(r=>r.exact+r.misplaced>0&&r.exact<3&&new Set(r.items).size===3)&&checkRows(k,p.rows,p.secret)
}
function SELF_CHECK(){
 const p=generate(1,[],true),report={tribute:verify(1,p)&&p.rows.map(r=>r.exact*10+r.misplaced).join()==='20,2,1'};
 modes.forEach((mode,k)=>{
  const cache=[];
  report[mode.name]=indices(15).every(()=>verify(k,generate(k,cache)))&&new Set(cache).size===15
 });
 return report
}
const $=id=>document.getElementById(id),game=$('game'),now=()=>performance.now();
const cream="#fffbf1",ink="#60402c",edge="#cfc1ab",wood="#977453",blue="#3B76B8",pale="#9acbd6";
const seq=(n,f)=>indices(n).map(f).join(''),url=id=>'url(#'+id+')';
const g=(s,a='')=>'<g '+a+'>'+s+'</g>',def=(id,s)=>g(s,'id="'+id+'"'),cl=(c,s)=>g(s,'class="'+c+'"');
const tr=(x,y,k=1,r=0)=>'translate('+x+' '+y+') rotate('+r+') scale('+k+')';
const at=(x,y,s,k=1,r=0)=>g(s,'transform="'+tr(x,y,k,r)+'"');
const use=(id,x=0,y=0,k=1,r=0)=>'<use href="#'+id+'" xlink:href="#'+id+'" transform="'+tr(x,y,k,r)+'"/>';
const stroke=(c,w)=>' stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"';
const draw=(s,c=edge,w=2.6)=>g(s,stroke(c,w));
const path=(d,f,a='')=>'<path d="'+d+'" fill="'+f+'" '+a+'/>';
const line=(d,c=ink,w=2.5,a='')=>path(d,'none',stroke(c,w)+' '+a);
const hi=(d,w=3)=>line(d,'#fff9df',w,'opacity=".65"');
const rect=(x,y,w,h,r,c,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+a+'/>';
const oval=(x,y,w,h,c,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" '+a+'/>';
const circ=(x,y,w,c,a='')=>oval(x,y,w,w,c,a);
const text=(x,y,s,size=26,c=ink,a='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+size+'" '+a+'>'+s+'</text>';
const hit=(x,y,w,h,r=18,pad=0)=>rect(x-pad,y-pad,w+2*pad,h+2*pad,r,'#fff','opacity="0"')+rect(x,y,w,h,r,'none','class="focus" pointer-events="none"');
const button=(k,label,s,a='')=>g(s,'role="button" tabindex="0" data-k="'+k+'" aria-label="'+label+'" '+a);
const grad=(id,colors,dir='x2="0" y2="1"')=>'<linearGradient id="'+id+'" '+dir+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const paper="#faf7f0";
const fade=(s,a)=>g(s,'opacity="'+a+'"');
const mirror=s=>g(s,'transform="scale(-1 1)"');
const pair=s=>s+mirror(s);
const starShape='M-4 -16Q0 -24 4 -16L9 -8 18 -6Q24 -5 19 0L13 7 14 16Q15 22 9 19L0 14 -9 19Q-15 22 -14 16L-13 7 -19 0Q-24 -5 -18 -7L-9 -9Z';
const green='#62b584',gold='#edb14c',gray='#dfd6c7',brown='#8f512d',navy='#345a84',white='#fffdf8';
const frame=(x,y,w,h,r,fill,c=edge,thick=3)=>rect(x,y,w,h,r,fill,stroke(c,thick));
function tile(x,y,w,h,r,fill,c=edge){
 return rect(x,y+10,w,h,r,'#9b8460','opacity=".075"')+rect(x,y+6,w,h,r,'#a28656','opacity=".09"')+frame(x,y,w,h,r,fill,c)
}
const palette=grad('honey',['#ffda89','#ffcd71'])+grad('active',['#539ad1','#3b76b8'])+
 grad('goldStar',['#ffec9e','#ffd060','#ffb744'])+
 grad('woodbox',['#ffedc6','#fbe8be','#fbe3b1'])+grad('berryRed',['#fc9791','#e56b6f','#ca4855'],'x2=".5" y2="1"')+
 grad('amberNut',['#f7c268','#e3a84b','#e89733'])+
 grad('cobalt',['#7db1e2','#4e7ab5','#3c689f'])+
 grad('vine',['#9cda90','#70b889','#5aab7b'],'x2=".44" y2="1"')+
 grad('lilac',['#d1b5eb','#b493db','#ae8cd6'])+
 grad('fur',['#ec9655','#dc793d','#bf5a2b'])+grad('husk',['#dc8950','#c36b42','#a84b2a'])+
 grad('creamFur',['#feebc5','#fad8a4'])+
 '<radialGradient id="halo"><stop stop-color="#fffac5"/><stop offset=".58" stop-color="#ffdc70" stop-opacity=".95"/><stop offset="1" stop-color="#ffca54" stop-opacity="0"/></radialGradient>'+
 '<pattern id="dots" patternUnits="userSpaceOnUse" width="25" height="25"><circle cx="12.5" cy="12.5" r="1.52" fill="#e8e0d0"/></pattern>'+
 def('star',path(starShape,url('goldStar'),stroke('#b87839',2.6)))+
 def('flash',path('M0 -17Q2 -2 14 0Q2 2 0 17Q-2 2 -14 0Q-2 -2 0 -17Z','#fffce1',stroke('#e6a334',1.7)))+
 def('finger',draw(path('M6 96Q-30 84 -39 67Q-41 57 -29 57L-7 64 -49 7C-56 -7 -41 -14 -33 -3L-9 25Q-6 12 7 20Q10 8 23 16Q30 6 40 17L56 36Q68 52 66 76L75 99Z','#ffdbb9')+line('M-9 25 -3 33M7 20 13 27M23 16 29 23','#ac785a',2.9)+hi('M-45 2Q-40 -3 -37 4',3),'#905c41',3.3));
function treasures(){
 const acorn=draw(path('M-39 -13Q-40 34 -13 45L-4 50Q0 60 5 50Q39 41 38 -13Z',url('amberNut'))+
 path('M-6 -34Q-6 -49 5 -56Q12 -57 12 -51Q3 -45 4 -32Z','#995b31')+
 path('M-42 -5Q-47 -36 -6 -39Q36 -42 42 -14Q45 -2 35 -5Q-2 -12 -33 -5Q-40 -3 -42 -5Z','#b87a4b')+
 path('M23 -30Q36 -26 36 -8L22 -10Z','#9f5e32','stroke="none"')+
 hi('M-27 2Q-28 18 -21 25',5)+hi('M-32 -21Q-22 -31 -9 -31',2.8),brown,3.1);
 const leaves=draw(path('M-2 0Q-40 1 -45 -30Q-15 -30 -2 0Z','#77b879')+
 path('M0 0Q-15 -33 2 -47Q22 -24 0 0Z','#8cc57a')+
 path('M3 0Q14 -34 46 -30Q42 1 3 0Z','#67b278'),'#428454',2.8);
 const fruit=draw(circ(0,0,28,url('berryRed'))+oval(-10,-10,7,6,'#ffbbaa','stroke="none"')+
  line('M7 20Q17 19 22 8','#c84453',2.8),'#ad3d48',3.1);
 const berries=at(0,-7,leaves,.93)+line('M-21 5Q-6 -3 0 -20Q6 -7 23 2','#46774d',4)+
 at(-21,14,fruit,.99,-15)+at(19,18,fruit,1.08,8);
 const leaf=draw(path('M-34 37C-56 -24 -13 -48 47 -47C47 4 35 50 -34 37Z',url('vine'))+
 line('M-47 50L30 -28M-20 23V-6M-1 4V-25M-18 21H12M-2 5H28','#387c52',4)+
 hi('M-30 0Q-25 -25 3 -33',3.3),'#418658',3.2);
 const b='#2e5986';
 const cone=path('M-34 19Q-39 -19 0 -52Q39 -24 35 19Q34 51 0 52Q-34 51 -34 19Z',url('cobalt'),stroke(b,3))+
  seq(4,j=>at(0,-30+20*j,
   path('M-33 -13Q-38 17 -2 26Q13 0 -33 -13Z',url('cobalt'),stroke(b,3.1))+
   path('M33 -13Q40 17 0 26Q-13 0 33 -13Z',url('cobalt'),stroke(b,3.1))+
   hi('M-27 -5L-17 -1',2.5),[.67,.94,1.12,1][j]))+
 path('M-21 39Q-6 26 1 27Q17 29 24 42Q2 61 -21 39Z','#578bc4',stroke(b,3));
 const flower=seq(5,i=>at(0,0,path('M-5 -4Q-33 -27 -12 -52Q-6 -55 0 -49Q8 -57 15 -50Q32 -27 6 -4Z',url('lilac'),stroke('#8062a4',3))+line('M0 -5V-24','#9a79bb',3),1,72*i))+
 circ(0,0,13,'#ffcd5c',stroke('#88629d',3.1))+circ(-4,-5,4.8,'#ffeaa9');
 const nut=draw(path('M-46 13C-45 -14 -16 -25 -4 -49Q0 -56 5 -48C20 -25 47 -9 47 13C48 42 22 49 0 49C-22 49 -49 41 -46 13Z',url('husk'))+
 path('M-44 28Q0 14 45 28Q40 50 0 50Q-36 50 -44 28Z','#f3c685')+
 seq(5,j=>line('M'+(j*13-27)+' 32l1 5','#c88b58',2.9))+
 hi('M-31 -1Q-24 -14 -15 -17',6)+hi('M-33 10V12',5),'#873e2a',3.1);
 return [acorn,berries,leaf,cone,flower,nut].map((s,i)=>def('item'+i,s)).join('')
}
function squirrel(){
 const c='#8d492b';
 const tail=cl('tail',path('M-5 -24C106 -31 5 -118 36 -192C64 -258 159 -225 142 -157C134 -126 93 -117 86 -147C79 -120 126 -67 95 -26Q64 11 -10 0Z',url('fur'),stroke(c,3.5))+
   path('M17 -11C105 -45 40 -112 65 -158C83 -196 137 -184 137 -152Q125 -121 90 -142Q79 -152 91 -164C68 -148 98 -106 102 -67Q107 -5 17 -11Z','#f7b56e')+
   line('M89 -132Q75 -165 102 -169M115 -129Q98 -126 89 -138',c,3.2)+hi('M48 -197Q65 -217 85 -217',3.7));
 const legs=path('M-47 -60Q-72 -28 -38 -12Q-73 -15 -72 3L-23 1L-8 -25Z','#cc7039',stroke(c,3.2));
 const body=path('M-36 -132Q-81 -107 -67 -72Q-59 -60 -53 -74Q-71 -28 -27 -9Q18 2 44 -23Q83 -66 7 -146Z',url('fur'),stroke(c,3.5))+
 path('M-38 -123Q-57 -109 -49 -72Q-66 -36 -33 -17Q-10 -8 13 -18Q-15 -40 -7 -92Z',url('creamFur'))+
 path('M40 -56Q20 -86 -2 -61Q-18 -39 6 -11Q-22 -9 -22 7Q4 11 36 0Q66 -18 55 -51',url('fur'),stroke(c,3.2))+
 hi('M0 -49Q2 -66 19 -64',2.9)+line('M-13 5Q-12 0 -7 -1M-4 5Q-3 0 1 -1M-64 0L-58 -7M-55 0L-49 -7M-53 -74L-58 -88M-61 -73L-65 -81',c,2.2);
 const arm=def('arm',path('M-11 -114Q-14 -98 -33 -92Q-50 -86 -45 -71Q-39 -65 -29 -74Q3 -79 8 -104',url('fur'),stroke(c,3.1))+line('M-38 -74L-36 -81M-31 -76L-29 -81',c,2));
 const scarf=draw(path('M7 -135Q39 -134 39 -154Q24 -161 10 -147Q33 -142 40 -126Q26 -122 7 -135Z','#4c91c5')+
  path('M-56 -140Q-60 -122 -40 -97Q3 -115 13 -143L5 -152Z',url('active'))+line('M-54 -130Q-8 -118 11 -147','#2f6297',4.4),navy,3);
 const head=draw(path('M-51 -211Q-56 -247 -35 -250Q-19 -232 -23 -201Z','#bd6035')+
 path('M12 -212Q-27 -241 -60 -208Q-70 -195 -77 -174L-83 -166Q-90 -145 -45 -135Q-5 -129 16 -151Q45 -183 12 -212Z',url('fur'))+
 path('M-7 -212Q4 -245 19 -247Q41 -223 19 -201',url('fur'))+
 path('M4 -215Q10 -239 19 -235Q31 -212 17 -208Z','#ffbc87','stroke="none"')+
 path('M-82 -162Q-59 -167 -50 -184C-33 -219 -8 -202 -20 -177Q16 -180 13 -154Q-3 -132 -46 -137Q-77 -140 -82 -162Z',url('creamFur'),'stroke="none"')+
 hi('M-63 -196Q-55 -209 -42 -212',3.1),c,3.2)+
 cl('blink',oval(-32,-182,10.8,11.8,'#5e301e')+circ(-35,-186,3.4,'#fff'))+
 path('M-86 -168Q-80 -172 -69 -166Q-67 -160 -76 -156Q-86 -159 -86 -168Z','#693621')+
 line('M-76 -158Q-65 -142 -55 -157','#75371f',3.1)+oval(-12,-164,9,5,'#efaa83');
 return at(1410,719,oval(5,4,107,15,'#e5d8c5')+def('animal',tail+legs+cl('breath',body+arm+scarf+head)),.94)
}
const ringSize=2*Math.PI*56;
function header(){
 const sound=path('M-19 -7H-10L1 -18V18L-10 7H-19Z',blue,stroke(blue,3))+line(muted?'M11 -7 23 7M23 -7 11 7':'M9 -9Q18 0 9 9M16 -15Q30 0 16 15',blue,3.9);
 function control(k,x,r,s,label){
  return at(x,124,button(k,label,cl('press',circ(0,6,r,'#e6dccc')+circ(0,0,r,cream,stroke(edge,3.6))+s)+
   (k==='reset'?'<circle id="resetRing" opacity="0" r="56" transform="rotate(-90)" fill="none" stroke="#e9a13d" stroke-width="8" stroke-dasharray="'+ringSize+'" stroke-dashoffset="'+ringSize+'"/>'+text(0,93,'按住 0.8 秒',22):'')+
   hit(-r,-r,r*2,r*2,r+14,14)))
 }
 const mark=line('M-14 -12C-14 -33 25 -30 14 -10Q10 -4 4 0Q-1 3 -1 9','#987653',9)+circ(-1,23,5,'#987653');
 return rect(79,71,439,91,22,url('honey'))+text(299,133,'小松鼠松果密碼盒',45,ink,'font-weight="900" stroke="#60402c" stroke-width="1" letter-spacing="1"')+
  at(227,212,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',rect(-76,-24,152,48,26,url('active'),stroke(blue,3))+
  text(0,9,modes[mode].name,25,'#fffefa'))+hit(-76,-24,152,48,34,14)))+
  control('audio',1215,36,sound,muted?'開啟音效':'關閉音效')+
  control('hint',1341,46,mark,'提示')+control('reset',1468,51,text(0,10,'重置',29),'按住 0.8 秒重置')
}
function award(count){
 $('starBar').innerHTML=seq(3,i=>at(406+i*39,212,i<count?cl('bounce earned',use('star')):path(starShape,'#fff8e8',stroke('#bb9767',2.9)),.79))
}
function advance(){
 return at(882,130,button('next','下一題',cl('bounce',cl('press',rect(-137,-38,274,94,47,'#dfb56e')+
 rect(-137,-45,274,94,47,url('honey'),stroke('#dc9d49',3))+text(-10,15,'下一題',38)+line('M76 -10 89 2 76 14',ink,6)))+hit(-137,-44,274,94,56,14)))
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('squirrel-pinecone-code');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),puzzle,slots,won=false,conflict=-1,help=false,muted=false,hold=null,press=null;
let journey=0,confetti=0,adviceTimer=0,msgTimer=0,marked=-1,source=-1;
const set=(i,a,v)=>$(i).setAttribute(a,String(v));
const trayX=i=>1012+(i-(modes[mode].k-1)/2)*(510/modes[mode].k);
const slotX=i=>1012+(i-1)*156;
const filled=()=>slots.filter(v=>v!==null).length;
const traySide=()=>Math.min(86,510/modes[mode].k-13);
const iconscale=()=>traySide()*.0075;
function dot(kind,x,y,r=11){
 return kind===1?circ(x,y,r,green):kind===2?circ(x,y,r-1,'none',stroke(gold,3.7)):circ(x,y,r,gray)
}
function makePanel(){
 const pill=frame(-116,-25,232,50,25,'#fffcf4','#d6cbb8',2.4)+
 dot(1,-90,0)+text(-63,8,'對',23)+dot(2,-21,0)+text(25,8,'換位',23)+
 circ(88,0,13,'#eadfca')+line('M88 -1V7',ink,3)+circ(88,-6,1.8,ink);
 return tile(80,284,624,532,26,'#fff9ec','#d5c8b6')+
  text(147,355,'線索',38)+at(557,338,button('legend','線索怎麼看？',cl('press',pill)+hit(-116,-25,232,49,29,14)))
}
function rowArt(){
 const easy=mode===0;
 return puzzle.rows.map(({items,exact,misplaced},i)=>{
  const h=easy?184:119,y=easy?486+206*i:453+137*i;
  const card=frame(112,-h/2,560,h,18,'#fffefb','#d9cdbd',2.9);
  const rim=conflict===i?cl('pulse',frame(111,-h/2-1,562,h+2,19,'#fff2ce','#ecae46',5)):'';
  return at(0,y,card+rim+
    items.map((ic,j)=>use('item'+ic,172+j*98,0,easy?.79:.677)).join('')+
    frame(508,-25,140,50,25,'#f5ecdc','#d8cbb8',2.5)+
    seq(3,j=>dot(j<exact?1:j<exact+misplaced?2:0,540+38*j,0,12)))
 }).join('')
}
function lockArt(){
 const d='M-25 5V-34C-25 -65 25 -65 25 -34V'+(won?-12:5);
 const handle=line(d,navy,16)+line(d,'#d4e5ee',9);
 const base=frame(-38,-10,76,58,9,url('active'),navy,3.8)+hi('M-30 -3H30',2)+
  (won?line('M-15 19 -4 29 17 8','#fcffe1',7):circ(0,12,8.4,'#264965')+path('M-4 16H4L6 33H-6Z','#264965'));
 return at(1012,368,def('padlock',cl(won?'open':'closed',handle)+base)+
 (won?at(50,-33,cl('spark',use('flash')))+at(-55,-6,cl('spark',use('flash',0,0,.74))):''))
}
function frameArt(){
 return text(799,348,'密碼盒',35)+tile(745,374,534,273,26,url('woodbox'),'#d8bd91')+
  tile(745,677,534,139,23,'#fff9ea','#d5c8b6')
}
function slotArt(){
 return slots.map((item,i)=>{
  const full=item!==null,next=slots.indexOf(null)===i;
  const x=slotX(i),label='第'+(i+1)+'格，'+(full?names[item]+'，點一下取回':'空位');
  const box=frame(-67,-67,134,134,18,'#fff9ed',won?'#89bea0':full?'#d5bda0':'#efdcbb',3);
  const outline=rect(-59,-59,118,118,13,'none',stroke(next?'#efb956':'#cdbc9f',3.4)+' stroke-dasharray="12 10"');
  const inner=full?def('big'+i,use('item'+item,0,0,.86)):next?cl('pulse',outline):outline;
  const back=next?cl('pulse',rect(-73,-73,146,146,24,'#ffde8a','opacity=".8"')):'';
  return at(x,521,button('slot'+i,label,back+box+inner+hit(-64,-67,128,134,20,14),'aria-disabled="'+(!full||won)+'"'))
 }).join('')
}
function trayArt(){
 return indices(modes[mode].k).map(ic=>{
  const s=traySide(),dim=slots.includes(ic);
  const tile=dim?rect(-s/2,-s/2,s,s,15,'#eee4d3'):'';
  const image=fade(use('item'+ic,0,0,iconscale()),dim?.39:1);
  const pad=(510/modes[mode].k-28)/2;
  return at(trayX(ic),746,button('item'+ic,names[ic]+(dim?'，已使用':''),tile+cl('press',image)+hit(-pad,-s/2,pad*2,s,17,14),'aria-disabled="'+(dim||won)+'"'))
 }).join('')
}
const baseText=()=>won?'密碼開鎖啦！':conflict>=0?'再對一下線索喔！':'排出正確密碼！';
function talk(s=baseText()){
 const outline='M-85 -38H85Q112 -38 112 -10V11Q112 38 85 38H10L-18 61V38H-85Q-112 38 -112 11V-10Q-112 -38 -85 -38Z';
 $('speech').innerHTML=at(1425,405,at(0,5,path(outline,'#b9a98c','opacity=".18"'))+path(outline,'#fffefb',stroke('#d4c6b3',3))+text(0,9,s,Math.min(28,204/s.length)));
 $('live').textContent=s+' 已填 '+filled()+' / 3'
}
function render(){
 const n=filled();
 conflict=n===3?puzzle.rows.findIndex(r=>!matches(r,slots)):-1;
 won=n===3&&conflict===-1;
 $('clues').innerHTML=rowArt();$('lock').innerHTML=lockArt();
 $('slots').innerHTML=slotArt();$('tray').innerHTML=trayArt();
 $('progress').innerHTML=at(1412,786,frame(-89,-29,178,58,29,cream,'#d1c1a9',3)+text(0,10,'已填 '+n+' / 3',29));
 talk();award(won?3:0);$('next').innerHTML=won?advance():''
}
function mount(){
 $('defs').innerHTML=palette+treasures();
 $('back').innerHTML=rect(0,0,1600,900,0,'#faf7f0')+rect(0,0,1600,900,0,url('dots'));
 $('cluePanel').innerHTML=makePanel();$('box').innerHTML=frameArt();
 $('guide').innerHTML=squirrel()
}
function openGuide(){
 help=true;
 const lineData=[['對','圖案和位置都對了。'],['換位','圖案對了，要換到別格。'],['沒有','密碼裡沒有這個圖案。']];
 const card=tile(0,0,764,582,40,'#fffaf0')+text(382,79,'線索怎麼看？',44)+
  lineData.map(([label,s],i)=>at(0,151+i*72,dot(i+1,84,0,16)+text(157,10,label,28)+text(447,10,s,29))).join('')+
  frame(50,340,664,117,21,'#eaf4fa','#c4dbe7',2)+text(382,386,'每列只要數點點，不用對齊圖案。',28)+
  text(382,428,'點下方圖案放入，點已填的格子取回。',26)+
  at(382,515,button('close','知道了',cl('press',rect(-125,-34,250,68,34,url('active'))+text(0,11,'知道了',30,'#fff'))+hit(-125,-34,250,68,34,14)));
 $('help').innerHTML=rect(0,0,1600,900,0,'#503c29','opacity=".35" data-k="shade"')+at(418,159,cl('bounce',card));
 game.querySelector?.('[data-k="close"]')?.focus()
}
function closeGuide(){
 help=false;$('help').innerHTML='';game.querySelector?.('[data-k="legend"]')?.focus()
}
function showAdvice(i){
 marked=i;const correct=puzzle.secret[i];
 source=slots[i]!==null?i:slots.indexOf(correct);
 const s=traySide(),x=trayX(correct);
 const highlighted=slotX(source>=0?source:i);
 const y=source>=0?521:746;
 const hx=source>=0?highlighted:x;
 $('indicator').innerHTML=at(x,746,cl('pulse',frame(-s/2-2,-s/2-2,s+4,s+4,16,'none','#ffbb49',5)+use('flash',-s/2,-s/2,.87)))+
  at(highlighted,521,cl('pulse',frame(-69,-69,138,138,21,'none','#f4b442',5)+use('flash',60,-59,.81)));
 $('advice').innerHTML=at(hx+45,y+35,cl('move',use('finger',0,0,.73)));
 if(source>=0)talk('先取回亮框圖案！');else talk('點亮亮的圖案！')
}
let context,volume;
function unlock(){
 try{
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   context=new Audio();volume=context.createGain();volume.gain.value=muted?0:.42;
   volume.connect(context.destination);
  }
  if(context.state!=='running')context.resume().catch(()=>{})
 }catch{context=null}
}
function note(f,delay=0,length=.31,power=.19,to=f){
 if(!context||muted)return;
 const begin=context.currentTime+delay,source=context.createOscillator(),amp=context.createGain();
 source.frequency.setValueAtTime(f,begin);source.frequency.exponentialRampToValueAtTime(to,begin+length);
 amp.gain.setValueAtTime(.0001,begin);amp.gain.exponentialRampToValueAtTime(power,begin+.009);amp.gain.exponentialRampToValueAtTime(.0001,begin+length);
 source.connect(amp);amp.connect(volume);source.start(begin);source.stop(begin+length+.01)
}
function chimes(){
 [523.25,659.25,784,1046.5].forEach((f,i)=>{
  const delay=.18+i*.136;
  note(f,delay,i===3?.83:.46,.21);note(f*3.97,delay,.11,.042);note(f*.5,delay,.48,.11)
 })
}
const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function clearMarks(){
 clearTimeout(adviceTimer);clearTimeout(msgTimer);marked=source=-1;
 $('indicator').innerHTML=$('advice').innerHTML=''
}
function message(s){
 clearMarks();talk(s);msgTimer=setTimeout(()=>talk(),2100)
}
function hint(){
 clearMarks();
 if(won){talk();return}
 const i=slots.findIndex((v,i)=>v!==puzzle.secret[i]);
 showAdvice(i);note(742,0,.26,.13);note(988,.11,.38,.11);
 adviceTimer=setTimeout(()=>{clearMarks();talk()},5800)
}
function stopTrip(){
 cancelAnimationFrame(journey);$('effects').innerHTML='';
 slots.forEach((v,i)=>{if(v!==null&&$('big'+i))set('big'+i,'opacity',1)})
}
function travel(ic,i,back=false){
 if(reduced())return;
 const start=now(),node=$('effects'),x=trayX(ic),dx=slotX(i)-x,s=iconscale();
 if(!back)set('big'+i,'opacity',0);
 node.innerHTML=use('item'+ic);
 function tick(){
  const t=Math.min((now()-start)/235,1),u=t*t*(3-2*t),p=back?1-u:u;
  node.setAttribute('transform',tr(x+p*dx,746-p*225-38*Math.sin(Math.PI*p),s+(.86-s)*p,Math.sin(p*Math.PI)*dx*.08));
  if(t<1)journey=requestAnimationFrame(tick);
  else stopTrip()
 }
 tick()
}
function cheer(){
 chimes();$('arm').classList.add('wave');$('animal').classList.add('jump');
 if(reduced())return;
 const pieces=indices(39).map(j=>{
  const a=Math.random()*2.9+.12,v=160+Math.random()*395;
  return {dx:Math.cos(a)*v,dy:-Math.sin(a)*(v+240),spin:Math.random()*650-325,lag:Math.random()*.16,
   art:j%3===0?use(j%2?'item0':'item2',0,0,.25):j%5===0?use('star',0,0,.61):
   rect(-4,-9,8,18,3,pick(['#edab4c','#79bf96','#e9746f','#78aadd','#be97db']))}
 });
 const start=now();
 function burst(){
  const t=(now()-start)/1000-.12;
  if(t>1.7){$('celebrate').innerHTML='';return}
  $('celebrate').innerHTML=pieces.map(p=>{
   const u=t-p.lag;
   if(u<0||u>=1.52)return '';
   return fade(at(1012+p.dx*u,372+p.dy*u+610*u*u,p.art,Math.min(1,u*10),u*p.spin),Math.min(1,(1.52-u)*2))
  }).join('');
  confetti=requestAnimationFrame(burst)
 }
 burst()
}
function restart(next){
 stopHold();press=null;clearMarks();if(help)closeGuide();
 if(puzzle)stopTrip();cancelAnimationFrame(confetti);$('celebrate').innerHTML='';
 $('arm').classList.remove('wave');$('animal').classList.remove('jump');
 if(next)puzzle=generate(mode,recent,mode===1&&!recent.length);
 slots=[null,null,null];$('hud').innerHTML=header();render()
}
function place(ic){
 if(won||ic<0||ic>=modes[mode].k)return;
 const i=slots.indexOf(null);
 if(i<0||slots.includes(ic)){message('點盒內圖案取回！');return}
 clearMarks();stopTrip();slots[i]=ic;
 render();travel(ic,i);
 note(590+i*68,0,.106,.33,274);note(1078,0,.054,.092,767);
 if(won)cheer();
 else if(conflict!==-1){
  $('padlock').classList.add('wiggle');
  note(249,.18,.32,.22,163)
 }
}
function take(i){
 if(won||i<0||i>2)return;
 const v=slots[i],follow=i===source;
 if(v===null){message('點下方的圖案！');return}
 clearMarks();stopTrip();slots[i]=null;render();travel(v,i,true);
 note(465,0,.16,.23,226);
 if(follow)hint()
}
function handle(k){
 if(!k||hold)return;
 if(help){if(k==='shade'||k==='close')closeGuide();return}
 if(k==='legend'){openGuide();return}
 if(k==='hint'){hint();return}
 if(k==='audio'){
  muted=!muted;if(volume)volume.gain.value=muted?0:.42;
  $('hud').innerHTML=header();note(640);return
 }
 if(k==='diffPlaque'||/^mode[0-2]$/.test(k)){
  window.KPBDiffPicker?.open();return
 }
 if(k==='next'&&won){restart(true);note(698);return}
 if(/^item[0-5]$/.test(k))place(Number(k.slice(-1)));
 if(/^slot[0-2]$/.test(k))take(Number(k.slice(-1)))
}
function stopHold(){
 if(!hold)return;
 cancelAnimationFrame(hold.frame);clearTimeout(hold.timer);hold=null;
 set('resetRing','opacity',0);set('resetRing','stroke-dashoffset',ringSize)
}
function finishHold(){
 if(!hold)return;
 if(now()-hold.start<800){hold.timer=setTimeout(finishHold,800-(now()-hold.start));return}
 restart(false);note(409,0,.21,.26,266);note(560,.1,.17,.19,438)
}
function startHold(keyboard=false){
 if(help||hold)return;
 hold={start:now(),keyboard};set('resetRing','opacity',1);
 function update(){
  if(!hold)return;
  const t=(now()-hold.start)/800;
  if(t>=1){finishHold();return}
  set('resetRing','stroke-dashoffset',ringSize*(1-t));
  hold.frame=requestAnimationFrame(update)
 }
 hold.timer=setTimeout(finishHold,800);update()
}
function point(e){
 const q=game.createSVGPoint();q.x=e.clientX;q.y=e.clientY;
 return q.matrixTransform(game.getScreenCTM().inverse())
}
function keyOf(e){return e.target?.closest?.('[data-k]')?.getAttribute('data-k')}
function cancelInput(){press=null;stopHold()}
function moved(p){
 return press.k==='reset'?Math.hypot(p.x-1468,p.y-124)>69:Math.hypot(p.x-press.x,p.y-press.y)>56
}
game.addEventListener('pointerdown',e=>{
 game.classList.remove('keys');
 if(press||hold||e.button!==0)return;
 const k=keyOf(e);if(!k)return;
 e.preventDefault();unlock();
 const p=point(e);press={k,id:e.pointerId,x:p.x,y:p.y};
 try{game.setPointerCapture(e.pointerId)}catch{}
 if(k==='reset')startHold()
});
game.addEventListener('pointermove',e=>{
 if(press?.id===e.pointerId&&moved(point(e)))cancelInput()
});
game.addEventListener('pointerup',e=>{
 if(press?.id!==e.pointerId)return;
 e.preventDefault();const k=press.k,ok=!moved(point(e));press=null;
 if(k==='reset'){
  if(ok&&hold&&now()-hold.start>=800)finishHold();
  else stopHold();
  return
 }
 if(ok)handle(k)
});
for(const event of ['lostpointercapture','pointercancel'])game.addEventListener(event,e=>{if(press?.id===e.pointerId)cancelInput()});
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('click',e=>{
 if(!e.pointerType&&e.detail===0&&!press){unlock();handle(keyOf(e))}
});
window.addEventListener('blur',cancelInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()});
document.addEventListener('keydown',e=>{
 game.classList.add('keys');
 if(e.altKey||e.metaKey||e.ctrlKey||press)return;
 if(help&&e.key==='Tab'){e.preventDefault();return}
 if(e.key==='Escape'){cancelInput();if(help)closeGuide();else{clearMarks();talk()}return}
 const focused=keyOf(e);
 let k=(e.key==='Enter'||e.key===' ')?focused:null;
 if(!k&&!help){
  if(/^[1-6]$/.test(e.key))k='item'+(Number(e.key)-1);
  else if(e.key==='Backspace')k='slot'+slots.reduce((r,v,i)=>v===null?r:i,-1);
  else if(e.key==='?'||e.key==='/')k='hint';
  else if(e.key==='Enter'&&won)k='next'
 }
 if(!k)return;
 e.preventDefault();if(e.repeat||hold)return;unlock();
 if(k==='reset')startHold(true);
 else{
  handle(k);
  if(!help&&k!=='close'&&k!=='diffPlaque'&&focused)game.querySelector?.('[data-k="'+(won?'next':focused)+'"]')?.focus()
 }
});
document.addEventListener('keyup',e=>{
 if(hold?.keyboard&&(e.key==='Enter'||e.key===' ')){
  if(now()-hold.start>=800)finishHold();else stopHold()
 }
});
window.SELF_CHECK=SELF_CHECK;
console.log('SELF_CHECK',SELF_CHECK());
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);restart(true);window.KPBDiffPicker?.refresh();note(470+mode*64)}});
mount();restart(true)
})();
