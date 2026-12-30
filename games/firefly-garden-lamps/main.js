'use strict';
(()=>{
const modes=[{name:'簡單',rows:4,cols:4,boxes:4},{name:'普通',rows:4,cols:5,boxes:5},{name:'困難',rows:5,cols:5,boxes:7}];
const indices=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[Math.floor(Math.random()*a.length)];
const bit=i=>1<<i,low=x=>31-Math.clz32(x&-x);
function count(x){let n=0;for(;x;x&=x-1)n++;return n}
function list(x){const a=[];for(;x;x&=x-1)a.push(low(x));return a}
const mask=ids=>ids.reduce((m,i)=>m|bit(i),0);
const directions=[[1,0],[0,1],[-1,0],[0,-1]];
function layout(mode,walls){
 const {cols,rows}=modes[mode],n=cols*rows,all=bit(n)-1,empty=all^walls;
 const rays=[],near=[],view=[];
 for(let i=0;i<n;i++){
  const x=i%cols,y=Math.floor(i/cols);
  near[i]=0;view[i]=walls&bit(i)?0:bit(i);
  rays[i]=directions.map(([dx,dy])=>{
   let ray=[],a=x+dx,b=y+dy;
   while(a>=0&&b>=0&&a<cols&&b<rows){
    const j=b*cols+a;if(walls&bit(j))break;
    if(!ray.length)near[i]|=bit(j);
    if(walls&bit(i))break;
    view[i]|=bit(j);ray.push(j);a+=dx;b+=dy
   }
   return ray
  })
 }
 return {mode,rows,cols,n,empty,walls,boxes:list(walls),cells:list(empty),rays,near,view,clue:{}}
}
function inspect(p,bulbs){
 let lit=0,conflicts=0,over=0,missing=0,pairs=[],counts={};
 for(const i of list(bulbs)){
  lit|=p.view[i];
  for(const ray of p.rays[i].slice(0,2)){
   const j=ray.find(j=>bulbs&bit(j));
   if(j!==undefined){pairs.push([i,j]);conflicts|=bit(i)|bit(j)}
  }
 }
 for(const i of p.boxes){
  const a=counts[i]=count(bulbs&p.near[i]);
  if(a>p.clue[i])over|=bit(i);
  if(a<p.clue[i])missing|=bit(i)
 }
 return {lit,pairs,conflicts,counts,over,missing,done:lit===p.empty&&!conflicts&&!over&&!missing}
}
// Choose the most constrained dark tile. Each branch rules out earlier alternatives.
function solve(p,limit=2){
 const result=[];
 function visit(chosen,lit,free){
  if(result.length>=limit)return;
  let need=0;
  for(const i of p.boxes){
   const n=p.clue[i]-count(chosen&p.near[i]),a=p.near[i]&free;
   if(n<0||count(a)<n)return;
   if(!n)free&=~a;else if(n===count(a))need|=a
  }
  if(need&~free)return;
  if(lit===p.empty){result.push(chosen);return}
  let options=need&-need;
  if(!options){
   let best=26;
   for(let m=p.empty&~lit;m;m&=m-1){
    const spots=p.view[low(m)]&free,n=count(spots);
    if(n===0)return;
    if(n<best){best=n;options=spots}
   }
  }
  while(options&&result.length<limit){
   const b=options&-options,v=p.view[low(b)];
   options^=b;free&=~b;
   visit(chosen|b,lit|v,free&~v)
  }
 }
 visit(0,0,p.empty);return result
}
const opening=mask([1,9,10]),answer=mask([1,9,10,12,18]),recent=[];
function generate(k,cache=recent,first=false){
 const {rows,cols,boxes}=modes[k];
 for(;;){
  let walls=first?mask([2,4,5,11,15]):0;
  while(count(walls)<boxes)walls|=bit(Math.floor(Math.random()*rows*cols));
  const p=layout(k,walls);
  if(first) p.clue={2:1,4:1,5:1,11:2,15:1};
  else{
   let dark=p.empty,b=0;
   while(dark){const i=pick(list(dark));b|=bit(i);dark&=~p.view[i]}
   for(const i of p.boxes)p.clue[i]=count(p.near[i]&b);
   if(p.boxes.some(i=>p.clue[i]>3))continue
  }
  p.sig=k+'|'+p.boxes.map(i=>i+'='+p.clue[i]).join(',');
  if(!first&&cache.includes(p.sig))continue;
  const solutions=solve(p,2);
  if(solutions.length!==1){
   if(first)throw Error('首題線索有誤');
   continue
  }
  p.solution=solutions[0];
  cache.push(p.sig);if(cache.length>20)cache.shift();
  return p
 }
}
function valid(p){
 const result=solve(p);
 return p.boxes.length===modes[p.mode].boxes&&result.length===1&&result[0]===p.solution&&
 p.boxes.every(i=>p.clue[i]>=0&&p.clue[i]<=3)&&inspect(p,p.solution).done
}
function SELF_CHECK(){
 const p=generate(1,[],true),out={首題:valid(p)&&p.solution===answer&&count(inspect(p,opening).lit)===9};
 modes.forEach(({name},k)=>{
  const cache=[];out[name]=indices(16).every(()=>valid(generate(k,cache)))&&new Set(cache).size===16
 });
 return out
}
const $=id=>document.getElementById(id),game=$('game'),now=()=>performance.now();
const cream="#fffbf1",ink="#342e2a",edge="#cfc1ab",wood="#977453",blue="#3B76B8",pale="#9acbd6";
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
const frame=(x,y,w,h,r,fill,c=edge,thick=3)=>rect(x,y,w,h,r,fill,stroke(c,thick));
const night='#263952',mint='#7ce8b5',honey='#ffcc67';
const radial=(id,c,m,s=.44)=>'<radialGradient id="'+id+'"><stop stop-color="'+c+'"/><stop offset="'+s+'" stop-color="'+m+'" stop-opacity=".73"/><stop offset="1" stop-color="'+m+'" stop-opacity="0"/></radialGradient>';
const palette=grad('honey',['#ffdc83','#ffcf70'])+grad('active',['#579bdc','#376db4'])+
 grad('goldStar',['#ffec9e','#ffd060','#ffb744'])+grad('slate',['#3e5068','#34495e'])+
 grad('sand',['#fff3bd','#ffefae'])+grad('clay',['#e6896b','#d9785f'])+grad('earth',['#cb7251','#bd6047'])+
 grad('bottle',['#fff1b45c','#ffdf7d72','#fff3a79e'])+grad('wing',['#81daca6e','#bef6eeb5'])+
 grad('body',['#566c86','#384760'])+grad('face',['#a2acba','#72869a'])+
 grad('ray',['#ffca58b0','#ffbe50a1','#ffbf5116'],'x2="1" y2="0"')+
 radial('halo','#fff9b4','#ffc962',.35)+radial('bulb','#ffffe4','#ffef95',.53)+radial('green','#d5ffc9','#86ecb2')+
 '<pattern id="graph" patternUnits="userSpaceOnUse" width="50" height="50"><path d="M0 .6H50 M.6 0V50" stroke="#ece5d8" stroke-width="1.3" stroke-dasharray="2.6 2.4"/></pattern>'+
 def('star',path(starShape,url('goldStar'),stroke('#b87839',2.6)))+
 def('twinkle',path('M0 -17Q2 -2 13 0Q2 2 0 17Q-2 2 -13 0Q-2 -2 0 -17Z','#fffbe1',stroke('#ffcf61',1.65)));
function fingerArt(){
 return def('finger',draw(path('M6 96Q-30 84 -39 67Q-41 57 -29 57L-7 64 -49 7C-56 -7 -41 -14 -33 -3L-9 25Q-6 12 7 20Q10 8 23 16Q30 6 40 17L56 36Q68 52 66 76L75 99Z','#ffdbb9')+line('M-9 25 -3 33M7 20 13 27M23 16 29 23','#ac785a',2.9)+hi('M-45 2Q-40 -3 -37 4',3),'#354158',4.6))
}
function jarArt(){
 const glass='M-21 -29Q-31 -21 -31 -10V33Q-29 46 0 46T31 33V-10Q31 -21 21 -29Z';
 const lid=path('M-25 -40H25V-30C24 -22 -24 -22 -25 -30Z','#ab7645',stroke('#80512e',2.8))+
 oval(0,-40,25,6.6,'#d8a465',stroke('#80512e',2.7))+hi('M-18 -41Q-10 -44 4 -43',1.9);
 const fly=line('M0 -26V-12','#835b33',2.5)+oval(0,-5,8.4,10,'#906938')+
 oval(0,13,9.5,12,'#fffbc9')+oval(0,7,8,9,'#f9bc4c')+
 pair(path('M-1 -3Q-17 -3 -20 14Q-21 26 -10 19Q-1 14 -1 -3Z','#ffefbb',stroke('#fff5ce',1.3)));
 return def('glass',path(glass,url('bottle'),stroke('#fff2ba',3.1))+
 oval(0,36,26,6.5,'#ffca5c','opacity=".56"')+circ(0,12,34,url('bulb'))+fly+
 line('M-17 -21Q-23 -17 -23 -6','#fff5c6',3.8)+circ(-23,1,1.6,'#fffae0')+lid)
}
function mascot(){
 const d='#27384f',a='#669f9f';
 const wings=draw(path('M-12 -6C-18 -79 22 -121 36 -88Q54 -48 3 -10Z',url('wing'))+
 path('M-10 0C17 -62 107 -111 95 -58Q84 -7 9 1Z',url('wing'))+
 path('M-9 2C29 -38 112 -19 72 5Q42 24 -9 2Z',url('wing')),a,3.4);
 const limbs=line('M-36 52Q-52 75 -33 88L-34 96M-6 60Q-10 81 5 90L4 99',d,8);
 const tail=circ(27,50,83,url('halo'))+path('M9 14C71 18 83 85 40 86Q7 88 -9 60Z','#ffce67',stroke('#e49943',3.6))+
 circ(33,54,35,url('bulb'))+hi('M43 36L49 42',4)+circ(52,48,2.3,'#fffde5');
 const body=path('M-73 -20Q-39 -54 -12 -24Q9 2 27 11Q28 43 -6 68C-46 81 -91 23 -73 -20Z',url('body'),stroke(d,3.6))+
 line('M-75 3Q-37 31 -11 -17M-65 31Q-26 55 7 1',d,3.5,'opacity=".73"')+
 path('M-8 -4Q11 3 25 13Q23 50 -7 64Q10 34 -8 -4Z','#ffe08b','opacity=".22"')+
 line('M-73 7Q-91 19 -91 39M-26 11Q-20 32 -34 42',d,8);
 const eyes=pair(oval(-21,2,6.7,8.7,'#1c2c40')+circ(-22.6,-.7,2.3,'#fcfaf2'));
 const face=oval(0,0,49,45,url('body'),stroke(d,3.8))+
 path('M-8 -19Q-24 -36 -40 -15C-57 10 -35 42 -5 42C31 43 46 11 32 -14Q18 -36 -8 -19',url('face'))+
 at(-7,1,cl('blink',eyes)+line('M-8 17Q0 24 8 17','#233045',3.6)+pair(oval(-31,13,6.6,3.2,'#f5b6a3','opacity=".74"')))+
 pair(line('M-15 -32Q-19 -52 -37 -65',d,4.3)+circ(-37,-65,6.3,d)+circ(-38,-66,2,'#516783'));
 return at(1413,541,oval(-13,132,69,10,'#ddd1ba','opacity=".57"')+
 def('buddy',cl('bob',cl('wing',wings)+limbs+cl('glow',tail)+body+at(-59,-41,face)+
 at(81,56,cl('spark',use('twinkle',0,0,.65)))+at(60,93,cl('spark',use('twinkle',0,0,.42))))))
}
const ringSize=2*Math.PI*56;
function header(){
 const sound=path('M-19 -7H-10L1 -18V18L-10 7H-19Z',blue,stroke(blue,3))+line(muted?'M11 -7 23 7M23 -7 11 7':'M9 -9Q18 0 9 9M16 -15Q30 0 16 15',blue,3.9);
 function control(k,x,r,s,label){
  return at(x,103,button(k,label,cl('press',circ(0,6,r,'#e6dccc')+circ(0,0,r,cream,stroke(edge,3.6))+s)+
   (k==='reset'?'<circle id="resetRing" opacity="0" r="56" transform="rotate(-90)" fill="none" stroke="#e9a13d" stroke-width="8" stroke-dasharray="'+ringSize+'" stroke-dashoffset="'+ringSize+'"/>'+text(0,84,'按住 0.8 秒',22):'')+
   hit(-r,-r,r*2,r*2,r+14,14)))
 }
 const mark=line('M-14 -12C-14 -33 25 -30 14 -10Q10 -4 4 0Q-1 3 -1 9','#987653',9)+circ(-1,23,5,'#987653');
 return rect(-40,50,514,78,21,url('honey'),stroke('#e4b560',3))+text(253,104,'小螢火蟲花園點燈',45,ink,'font-weight="900" stroke="#342e2a" stroke-width="1" letter-spacing="1"')+
  at(189,171,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',rect(-76,-22,152,44,26,url('active'),stroke(blue,3))+
  text(0,9,modes[mode].name,25,'#fffefa'))+hit(-76,-22,152,44,34,14)))+
  control('audio',1254,35,sound,muted?'開啟音效':'關閉音效')+
  control('hint',1367,47,mark,'提示')+control('reset',1494,51,text(0,10,'重置',29),'按住 0.8 秒重置')
}
function award(count){
 $('starBar').innerHTML=seq(3,i=>at(364+i*37,171,i<count?cl('bounce earned',use('star')):path(starShape,'#fff8e8',stroke('#bb9767',2.9)),.79))
}
function advance(){
 return at(800,105,button('next','下一題',cl('bounce',cl('press',rect(-137,-38,274,94,47,'#dfb56e')+
 rect(-137,-45,274,94,47,url('honey'),stroke('#dc9d49',3))+text(-10,15,'下一題',38)+line('M76 -10 89 2 76 14',ink,6)))+hit(-137,-44,274,94,56,14)))
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('firefly-garden-lamps');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),puzzle,step,S,bulbs=0,state,won=false,help=false,hold=null,press=null,muted=false;
let selected=-1,adviceTimer=0,confetti=0,marked=-1;
const set=(i,a,v)=>$(i).setAttribute(a,String(v));
const X=i=>800+(i%puzzle.cols-(puzzle.cols-1)*.5)*step;
const Y=i=>536+(Math.floor(i/puzzle.cols)-(puzzle.rows-1)*.5)*step;
const on=(i,s)=>at(X(i),Y(i),s,S);
function garden(){
 step=612/puzzle.rows;S=step/153;
 const w=puzzle.cols*step+34,h=puzzle.rows*step+34;
 $('wood').innerHTML=at(800,536,rect(-w/2,-h/2+5,w,h,28,'#d7cfc1','opacity=".38"')+
 frame(-w/2,-h/2,w,h,28,url('slate'),'#2e4058',3));
 const safe=rect(800-w/2+2,536-h/2+2,w-4,h-4,26,'white');
 $('cuts').innerHTML='<clipPath id="trim">'+safe+'</clipPath>';
}
function leafMarks(){
 const leaf=(x,y,c,s=1,r=0)=>at(x,y,path('M0 0Q-14 -1 -13 -15Q0 -13 0 0Z',c),s,r);
 return fade(leaf(-35,-29,'#2d455e')+leaf(-32,-32,'#7992ac',.97,79)+leaf(31,-29,'#2d455e',.9,86)+
 leaf(7,8,'#7992ac',.92)+leaf(-41,43,'#2d455e',.85,81)+leaf(36,46,'#2d455e',.98)+leaf(39,42,'#2d455e',.8,82),.58)
}
function patch(i){
 const lit=state.lit&bit(i),jar=bulbs&bit(i);
 const square=jar?'':frame(-67,-67,134,134,16,lit?url('sand'):'#486077','#304158',3)+(lit?'':use('marks'));
 const label='第'+(Math.floor(i/puzzle.cols)+1)+'排第'+(i%puzzle.cols+1)+'格，'+(jar?'有燈':lit?'已照亮':'未照亮');
 return on(i,button('cell'+i,label,square+hit(-69,-69,138,138,14,7.5),'aria-pressed="'+!!jar+'"'))
}
function dotRow(n,v){
 const excess=v>n;
 if(!n){
  const color=excess?'#ffda75':'#7e4437';
  return circ(0,0,18,'#a95840',stroke(color,3.5))+line('M-6 -6L6 6M6 -6L-6 6',color,3.8)
 }
 return seq(n,j=>{
  const x=(j-(n-1)*.5)*(n===3?36:46),r=n===3?13:16;
  return at(x,0,j<v?circ(0,0,r+12,url(excess?'halo':'green'))+
   circ(0,0,r+1,excess?'#ffcd61':'#acf5ca',stroke(excess?'#c57935':'#528e69',3.3))+
   circ(-3,-4,r*.49,excess?'#ffed9a':'#ccffe2','opacity=".52"'):
   circ(0,0,r,'#975942',stroke('#f9d9b9',3.6)))
 })
}
function planterArt(){
 const c='#9f4c36';
 return def('pot',frame(-67,-67,134,134,16,url('clay'),'#304158',3)+
 frame(-55,-55,110,110,10,url('earth'),'#ad543b',3.8)+
 line('M-33 -22V-30M-44 -21Q-33 -26 -22 -21',c,3.4)+
 at(-33,-31,pair(path('M0 0Q-12 1 -14 -14Q0 -12 0 0Z','#ebc884',stroke(c,2.5))))+
 fade(path('M32 -30Q32 -39 41 -39Q40 -31 32 -30M-43 39Q-42 31 -34 31Q-34 38 -43 39M26 42Q31 36 39 41Q34 46 26 42M38 33Q39 27 46 28Q44 34 38 33',c),.8))
}
function planter(i){
 const n=puzzle.clue[i],v=state.counts[i];
 const over=v>n;
 const face=use('pot')+(over?cl('pulse',frame(-62,-62,124,124,13,'#ffb83835','#ffca5f',6)):'')+
  dotRow(n,v);
 return on(i,button('box'+i,'花箱需要 '+n+' 盞燈，旁邊有 '+v+' 盞',cl(over?'wiggle':'still',face)+hit(-67,-67,134,134,16,9)))
}
// Rays stop at the flat edge of the next pot, or at the inside of the garden rim.
function rayArt(i){
 const beams=puzzle.rays[i].map((ray,k)=>{
  const [dx,dy]=directions[k],last=ray.length?ray[ray.length-1]:i;
  const border=(last%puzzle.cols+dx<0||last%puzzle.cols+dx>=puzzle.cols||
   Math.floor(last/puzzle.cols)+dy<0||Math.floor(last/puzzle.cols)+dy>=puzzle.rows);
  const end=ray.length*153+(border?76.5+15/S:84.5);
  let width=ray.length?48:30;
  const shape='M0 -14L'+end+' -'+width+'V'+width+'L0 14Z';
  return at(0,0,fade(path(shape,url('ray')),ray.length?.94:.32),1,k*90)
 }).join('');
 return on(i,beams+circ(0,2,83,url('halo'),'opacity=".77"'))
}
function lantern(i,added){
 const jar=cl('glow',circ(0,8,58,url('bulb')))+use('glass');
 return on(i,added?cl('light',jar):jar)
}
function warnings(){
 return state.pairs.map(([i,j])=>{
  const d='M'+X(i)+' '+Y(i)+'L'+X(j)+' '+Y(j);
  return line(d,'#f6872c',14*S,'opacity=".32"')+line(d,'#fff2cf',10*S)+
   line(d,'#ea8428',6*S,'class="dash" stroke-dasharray="12 11"')
 }).join('')+list(state.conflicts).map(i=>on(i,cl('pulse',frame(-59,-59,118,118,22,'none','#ffad51',5)))).join('')
}
function say(s){
 if(!s)s=won?'花園全部亮晶晶！':state.conflicts?'兩盞燈互相照到囉！':state.over?'花箱旁的燈太多囉！':
 state.missing&&state.lit===puzzle.empty?'花箱旁還需要燈！':'點燈照亮黑花園！';
 const d='M-117 -41H117Q141 -41 141 -16V16Q141 41 117 41H-63V64L-88 41H-117Q-141 41 -141 16V-16Q-141 -41 -117 -41Z';
 $('speech').innerHTML=at(1390,351,at(0,4,path(d,'#a99575','opacity=".14"'))+path(d,'#fffefb',stroke('#d4c9b5',3.4))+text(0,10,s,Math.min(31,255/s.length)));
 $('live').textContent=s+' 已亮 '+count(state.lit)+' / '+puzzle.cells.length
}
function render(added=-1){
 state=inspect(puzzle,bulbs);won=state.done;
 const lamps=list(bulbs);
 $('tiles').innerHTML=puzzle.cells.map(patch).join('');
 $('rays').innerHTML=g(lamps.map(rayArt).join(''),'clip-path="url(#trim)"');
 $('boxes').innerHTML=puzzle.boxes.map(planter).join('');
 $('jars').innerHTML=lamps.map(i=>lantern(i,i===added)).join('');
 $('warning').innerHTML=warnings();
 $('progress').innerHTML=at(1398,738,frame(-103,-32,206,64,33,'#fffbf0','#d1c6b7',3)+text(0,11,'已亮 '+count(state.lit)+' / '+puzzle.cells.length,30));
 say();award(won?3:0);$('next').innerHTML=won?advance():''
}
function mount(){
 $('defs').innerHTML=palette+jarArt()+fingerArt()+planterArt()+def('marks',leafMarks());
 $('back').innerHTML=rect(0,0,1600,900,0,paper)+rect(0,0,1600,900,0,url('graph'));
 $('guide').innerHTML=mascot();
 $('notes').innerHTML=notes()
}
function notes(){
 const l=use('glass',0,0,.58);
 const pot=at(0,0,use('pot')+dotRow(2,1),.49);
 const warning=line('M-22 1H22','#df8738',4,'stroke-dasharray="4 6"')+use('glass',-20,0,.31)+use('glass',20,0,.31);
 const row=(y,art,label,sub)=>at(0,y,frame(28,-33,66,66,11,night,'#435671',2)+at(61,0,art)+text(191,-5,label,24)+text(191,25,sub,21,'#806c57'));
 const card=rect(0,4,307,345,27,'#ae9b76','opacity=".13"')+frame(0,0,307,345,27,'#fffbf2','#dfd4c1',2.6)+
 rect(68,-25,171,52,26,'#ffdf96')+text(153,9,'點燈小祕訣',24)+
 row(79,l,'點一下放燈','再點一下收回')+
 row(176,pot,'一個點一盞燈','只算上下左右')+
 row(273,warning,'燈不能互照','花箱會擋光');
 return at(46,369,card)
}
function clearMarks(){
 clearTimeout(adviceTimer);marked=selected=-1;$('indicator').innerHTML=''
}
function clearSoon(ms){
 adviceTimer=setTimeout(()=>{clearMarks();say()},ms)
}
function highlight(i,color='#ffdb6f'){
 return on(i,cl('pulse',rect(-67,-67,134,134,16,'none',stroke(color,5.4)+' stroke-dasharray="10 10"')))
}
function showBox(i){
 if(won)return;
 const off=i===selected;clearMarks();say();if(off)return;
 selected=i;
 const n=puzzle.clue[i],v=state.counts[i],a=list(puzzle.near[i]);
 $('indicator').innerHTML=on(i,frame(-68,-68,136,136,16,'none','#ffe8a2',5))+a.map(j=>highlight(j,'#c1fcda')).join('');
 say(n?'旁邊有 '+v+' 盞，要 '+n+' 盞':'旁邊不能放燈喔！');
 note(519,0,.26,.15);clearSoon(4600)
}
function hint(quiet=false){
 clearMarks();say();if(won)return;
 const wrong=bulbs&~puzzle.solution,remove=!!wrong;
 let priority=state.conflicts;
 for(const i of list(state.over))priority|=puzzle.near[i];
 const i=marked=low((wrong&priority)||wrong||(puzzle.solution&~bulbs));
 const left=i%puzzle.cols===puzzle.cols-1;
 const hand=at(left?-39:39,7,cl('move',left?mirror(use('finger')):use('finger')),.86);
 $('indicator').innerHTML=highlight(i,remove?'#ffac72':'#ffda64')+
  on(i,(remove?'':cl('glow',circ(0,8,44,url('halo'))))+hand);
 if(!quiet){say(remove?'點一下收回這盞燈！':'在亮框裡放燈吧！');note(830,0,.25,.12);note(1108,.105,.35,.09)}
 clearSoon(quiet?11500:6500)
}
let context,volume,wind;
function unlock(){
 try{
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   context=new Audio();volume=context.createGain();volume.gain.value=muted?0:.42;
   volume.connect(context.destination);
   wind=context.createBuffer(1,Math.floor(context.sampleRate*.31),context.sampleRate);
   const data=wind.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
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
function hush(){
 if(!context||muted)return;
 const t=context.currentTime,s=context.createBufferSource(),f=context.createBiquadFilter(),v=context.createGain();
 s.buffer=wind;f.type='bandpass';f.frequency.setValueAtTime(1250,t);f.frequency.exponentialRampToValueAtTime(300,t+.29);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.22,t+.055);v.gain.exponentialRampToValueAtTime(.0001,t+.3);
 s.connect(f);f.connect(v);v.connect(volume);s.start(t)
}
function ping(i){
 const f=[695,815,925,1040,1210][i%5];
 note(f,0,.53,.18);note(f*2.71,0,.23,.036);note(f*.5,.015,.3,.12)
}
function buzz(){
 note(177,.05,.17,.24,129);note(191,.059,.22,.13,131);note(446,.048,.089,.091,196)
}
const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function cheer(){
 chimes();$('buddy').classList.add('jump');
 if(reduced())return;
 const particles=indices(42).map(j=>{
  const phi=Math.random()*6.283;
  return {x:800+Math.cos(phi)*Math.random()*215,y:526+Math.sin(phi)*Math.random()*205,vy:120+Math.random()*330,vx:Math.cos(phi)*290,
   a:Math.random()*100,lag:Math.random()*.32,
   art:j%4===0?use('star',0,0,.65):j%2?circ(0,0,21,url('bulb'))+circ(0,0,4,'#ffffcd'):use('twinkle',0,0,.88)}
 });
 const start=now();
 function burst(){
  const t=(now()-start)/1000;
  if(t>2.4){$('celebrate').innerHTML='';return}
  $('celebrate').innerHTML=particles.map(p=>{
   const u=t-p.lag;
   if(u<0||u>2)return '';
   return fade(at(p.x+p.vx*u,p.y-p.vy*u+117*u*u,p.art,Math.min(1,u*8),p.a*u),Math.min(1,(2-u)*1.5))
  }).join('');
  confetti=requestAnimationFrame(burst)
 }
 burst()
}
function restart(next){
 stopHold();press=null;clearMarks();cancelAnimationFrame(confetti);
 $('celebrate').innerHTML=$('sparks').innerHTML='';$('buddy').classList.remove('jump');
 const first=!puzzle&&mode===1;
 if(next){puzzle=generate(mode,recent,first);garden()}
 bulbs=first?opening:0;
 $('hud').innerHTML=header();render();
 if(first)hint(true)
}
function toggle(i){
 if(won||!(puzzle.empty&bit(i)))return;
 const prev=state;
 clearMarks();bulbs^=bit(i);const added=!!(bulbs&bit(i));
 render(added?i:-1);
 if(added)ping(i);else hush();
 const completed=puzzle.boxes.filter(j=>puzzle.clue[j]===state.counts[j]&&prev.counts[j]!==state.counts[j]);
 const bad=added&&((state.conflicts&bit(i))||list(state.over).some(j=>puzzle.near[j]&bit(i)));
 $('sparks').innerHTML=completed.map(j=>on(j,cl('flash',frame(-71,-71,142,142,22,'none',mint,6)+
  use('twinkle',48,-46,.82)+use('twinkle',-51,49,.7)))).join('')+
 (added?'':on(i,cl('flash',circ(0,0,46,'none',stroke('#e1f6ff',4)))));
 if(won){cheer();return}
 if(bad)buzz();
 else if(completed.length){note(1046,.13,.31,.1);note(1568,.218,.4,.09)}
}
function handle(k){
 if(!k||hold)return;
 if(k==='hint'){hint();return}
 if(k==='audio'){
  muted=!muted;if(volume)volume.gain.value=muted?0:.42;
  $('hud').innerHTML=header();note(640);return
 }
 if(k==='diffPlaque'||/^mode[0-2]$/.test(k)){
  window.KPBDiffPicker?.open();return
 }
 if(k==='next'&&won){restart(true);note(698);return}
 if(/^cell\d+$/.test(k))toggle(Number(k.slice(4)));
 if(/^box\d+$/.test(k))showBox(Number(k.slice(3)))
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
 if(hold)return;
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
 return press.k==='reset'?Math.hypot(p.x-1494,p.y-103)>69:Math.hypot(p.x-press.x,p.y-press.y)>56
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
function focusOn(k){game.querySelector?.('[data-k="'+k+'"]')?.focus()}
document.addEventListener('keydown',e=>{
 game.classList.add('keys');
 if(e.altKey||e.metaKey||e.ctrlKey||press)return;
 if(e.key==='Escape'){cancelInput();clearMarks();say();return}
 const focused=keyOf(e);
 if(e.key.startsWith('Arrow')&&!hold){
  e.preventDefault();
  let i=Number((focused||'').match(/^(?:cell|box)(\d+)$/)?.[1]);
  const c=puzzle.cols;
  if(!Number.isInteger(i))i=0;
  else if(e.key==='ArrowUp'&&i>=c)i-=c;
  else if(e.key==='ArrowDown'&&i<puzzle.n-c)i+=c;
  else if(e.key==='ArrowLeft'&&i%c>0)i--;
  else if(e.key==='ArrowRight'&&i%c<c-1)i++;
  focusOn((puzzle.walls&bit(i)?'box':'cell')+i);return
 }
 let k=(e.key==='Enter'||e.key===' ')?focused:null;
 if(e.key==='?'||e.key==='/')k='hint';
 if(!k&&e.key==='Enter'&&won)k='next';
 if(!k)return;
 e.preventDefault();if(e.repeat||hold)return;unlock();
 if(k==='reset')startHold(true);
 else{
  handle(k);
  if(won)focusOn('next');
  else if(k==='next')focusOn('cell'+puzzle.cells[0]);
  else if(focused&&k!=='diffPlaque')focusOn(focused)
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
