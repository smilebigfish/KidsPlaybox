'use strict';
(()=>{
const modes=[
 {name:'簡單',cols:3,rows:3,stops:[3,3],min:2,intro:4000},
 {name:'普通',cols:4,rows:3,stops:[3,4],min:3,intro:3000},
 {name:'困難',cols:4,rows:4,stops:[3,3,3],min:4,intro:2500}
];
const indices=n=>Array.from({length:n},(_,i)=>i),bit=i=>1<<i,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const mod=(i,n)=>(i%n+n)%n;
const mask=a=>a.reduce((m,i)=>m|bit(i),0);
function count(m){let n=0;for(;m;m&=m-1)n++;return n}
function shuffle(a,rnd){
 for(let j=a.length-1;j>0;j--){const k=Math.floor(rnd()*(j+1));[a[k],a[j]]=[a[j],a[k]]}
 return a
}
for(const m of modes){
 m.cells=indices(m.rows*m.cols);m.all=mask(m.cells);
 m.positions=m.stops.reduce((a,n)=>a.flatMap(v=>indices(n).map(q=>[...v,q])),[[]]);
 m.layers=indices(m.stops.length)
}
function shift(m,holes,layer,by){
 let out=0;
 for(const i of m.cells){
  if(!(holes&bit(i)))continue;
  let col=i%m.cols,row=Math.floor(i/m.cols);
  if(layer===1)col=mod(col+by,m.cols);else row=mod(row+by,m.rows);
  out|=bit(row*m.cols+col)
 }
 return out
}
function visible(p,at,subset=7){
 let light=p.m.all;
 for(const i of p.m.layers)if(subset&bit(i))light&=p.masks[i][at[i]];
 return light
}
function verify(p){
 const {m,starMask,solPos,startPos}=p,full=mask(m.layers);
 if((starMask&~m.all)||count(starMask)<m.min||count(starMask)>m.min+1)return false;
 if(visible(p,solPos)!==starMask||visible(p,startPos)===starMask)return false;
 let solutions=0;
 for(const pos of m.positions){
  if(visible(p,pos)===starMask)solutions++;
  for(let sub=1;sub<full;sub++)if(visible(p,pos,sub)===starMask)return false
 }
 p.uniqueSolutionCount=solutions;
 return solutions===1
}
function candidate(k,rnd){
 const m=modes[k],T=m.min+Math.floor(2*rnd()),order=shuffle(m.cells.slice(),rnd),starMask=mask(order.slice(0,T));
 const solPos=m.stops.map(n=>Math.floor(rnd()*n));
 const sheets=m.layers.map(()=>starMask);
 // Each curtain has at least one cell blocked by that sheet alone.
 const other=order.slice(T),layers=shuffle(m.layers.slice(),rnd);
 for(let j=0;j<other.length;j++){
  const blocked=layers[j%layers.length];
  for(const i of layers)if(i!==blocked&&(j<layers.length||rnd()<(k===2?.78:.82)))sheets[i]|=bit(other[j])
 }
 const masks=m.layers.map(i=>indices(m.stops[i]).map(v=>shift(m,sheets[i],i,v-solPos[i])));
 const p={m,k,starMask,masks,solPos};
 const starts=m.positions.filter(pos=>{
  const diff=m.layers.filter(i=>pos[i]!==solPos[i]).length;
  const found=count(visible(p,pos)&starMask);
  return diff===(k===0?1:m.layers.length)&&found<T&&found>0
 });
 if(!starts.length)return null;
 p.startPos=starts[Math.floor(rnd()*starts.length)].slice();
 p.sig=[k,starMask,...masks.map(a=>a[0])].join('.');
 return verify(p)?p:null
}
const recent=[];
function generate(k,history=recent){
 let p;
 for(let i=0;i<200;i++){
  p=candidate(k,Math.random);
  if(p&&!history.includes(p.sig))break;
  p=null
 }
 if(!p){
  let x=1127+k;
  const fixed=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);
  for(let j=0;j<256;j++){
   p=candidate(k,fixed);
   if(p&&!history.includes(p.sig))break
  }
 }
 if(!p||history.includes(p.sig))throw Error('無法產生新題目');
 history.push(p.sig);if(history.length>20)history.shift();
 return p
}
function SELF_CHECK(){
 let failures=[],tested=0;
 for(let k=0;k<modes.length;k++){
  const history=[];
  for(let n=0;n<10;n++){
   tested++;
   try{
    const p=generate(k,history),m=p.m;
    if(!verify(p)||p.uniqueSolutionCount!==1||p.startPos.join()===p.solPos.join()||
     m.rows*m.cols>16||p.masks.some(a=>a.some(v=>v&~m.all)))failures.push([k,n])
   }catch(e){failures.push(e.message)}
  }
 }
 const circle=$('resetRing');
 if(!hold&&!arcFrame&&(!circle||+circle.getAttribute('stroke-dashoffset')!==ringSize||+circle.getAttribute('opacity')!==0))failures.push('重置環');
 return {ok:!failures.length,tested,failures}
}
const $=id=>document.getElementById(id),game=$('game'),now=()=>performance.now();
const cream="#fffbf1",ink="#1d2a49",edge="#dccbb5",wood="#977453",blue="#3B76B8",pale="#9acbd6";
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
const paper="#fbf7ef";
const fade=(s,a)=>g(s,'opacity="'+a+'"');
const mirror=s=>g(s,'transform="scale(-1 1)"');
const pair=s=>s+mirror(s);
const starShape='M-4 -16Q0 -24 4 -16L9 -8 18 -6Q24 -5 19 0L13 7 14 16Q15 22 9 19L0 14 -9 19Q-15 22 -14 16L-13 7 -19 0Q-24 -5 -18 -7L-9 -9Z';
const frame=(x,y,w,h,r,fill,c=edge,thick=3)=>rect(x,y,w,h,r,fill,stroke(c,thick));
const radial=(id,c,m,s=.44)=>'<radialGradient id="'+id+'"><stop stop-color="'+c+'"/><stop offset="'+s+'" stop-color="'+m+'" stop-opacity=".62"/><stop offset="1" stop-color="'+m+'" stop-opacity="0"/></radialGradient>';
const colors=['#3a86c8','#e05a5a','#4da87b'],dark=['#2a6ca8','#c44949','#388560'],soft=['#79b9ed','#ff9283','#8ed7a8'];
const ringSize=2*Math.PI*57;
const left=204,topY=217,w=888,h=524,right=left+w,bottom=topY+h;
const palette=grad('sky',['#1a2b4c','#243b67'])+grad('gold',['#ffec9d','#ffd166','#ffb644'])+
 grad('wool',['#fffdf6','#fff4df','#f8e6ca'])+grad('cream',['#fffdf5','#fcf4df'])+
 radial('halo','#ffde79','#f4a261',.38)+radial('silk','#ffefa9','#ffbf42')+
 '<pattern id="paper" patternUnits="userSpaceOnUse" width="50" height="50"><path d="M0 1H50M1 0V50" stroke="#f3ede2" stroke-width="1.4"/><circle cx="1" cy="1" r="2.7" fill="#e8e0d0"/></pattern>'+
 '<clipPath id="trim">'+rect(left,topY,w,h,21,'white')+'</clipPath>'+
 def('spark',path('M0 -13Q2 -2 11 0Q2 2 0 13Q-2 2 -11 0Q-2 -2 0 -13Z','#fff6c3'))+
 def('star',path(starShape,url('gold'),stroke('#eda84c',1.6)))+
 def('sun',circ(0,0,71,url('halo'),'opacity=".59"')+circ(0,0,51,url('silk'),'opacity=".57"')+
 use('star',0,0,1.52)+line('M-18 -8L-9 -10 -3 -21','#fff4b4',3.3));
function shadow(x,y,w,h,r,off=7){
 return rect(x-4,y+off+3,w+8,h+1,r+4,'#a07d51','opacity=".07"')+rect(x,y+off,w,h,r,'#ae8f69','opacity=".14"')
}
function header(){
 const sound=path('M-19 -7H-10L1 -18V18L-10 7H-19Z','#528f99',stroke('#528f99',3))+line(muted?'M10 -7 24 7M24 -7 10 7':'M9 -9Q18 0 9 9M16 -15Q30 0 16 15','#528f99',3.9);
 const mark=line('M-14 -12C-14 -33 24 -30 14 -10Q10 -5 4 0Q-1 3 -1 9',cream,9)+circ(-1,23,5,cream);
 function control(k,x,r,content,label,fill){
  return at(x,108,button(k,label,shadow(-r,-r,r*2,r*2,r,5)+cl('press',circ(0,0,r,fill,stroke('#fffdf6',6))+content)+
   (k==='reset'?'<circle id="resetRing" r="57" transform="rotate(-90)" opacity="0" fill="none" stroke="#f5ac3e" stroke-width="8" stroke-dasharray="'+ringSize+'" stroke-dashoffset="'+ringSize+'"/>':'')+
   hit(-r,-r,r*2,r*2,r+14,14)))
 }
 const tabs=at(589,103,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',
   rect(-76,-23,152,46,23,'#f9b94d',stroke('#fffdf6',3))+text(0,9,modes[mode].name,25,'#473220'))+
   hit(-76,-23,152,46,26,14)));
 return shadow(-66,49,964,106,53)+frame(-66,49,964,106,53,'#d7eee4','#fffdf5',6)+
 text(234,117,'小羊駝拉簾找星星',42,ink,'letter-spacing="1" stroke="#1d2a49" stroke-width=".9"')+tabs+
 control('audio',1227,35,sound,muted?'開啟音效':'關閉音效','#f0faf6')+
 control('hint',1338,48,mark,'提示','#6eb2b7')+
 control('reset',1482,64,circ(0,0,57,'none',stroke('#eee3d1',8))+text(0,1,'重置',32)+text(0,27,'按住 0.8 秒',16,'#615a50'),'按住 0.8 秒重置','#fffcf3')
}
function awards(){
 $('stars').innerHTML=seq(3,i=>at(768+39*i,103,won?cl('pop',use('star')):path(starShape,'#fff8e5',stroke('#c8ad82',2.8)),.81));
 $('next').innerHTML=won?at(1055,103,button('next','下一題',cl('pop',cl('press',shadow(-96,-37,192,74,37)+
 rect(-96,-37,192,74,37,'#ffd16a',stroke('#fff9e9',5))+text(-10,11,'下一題',32)+line('M54 -10 66 0 54 10',ink,5)))+hit(-96,-37,192,74,37,14))):''
}
function alpaca(){
 const outline='#d6ba99',toast='#f3dfbf',ear=path('M-55 -46C-94 -76 -84 -136 -68 -121Q-56 -108 -38 -65Z','#fff9e9',stroke(outline,3.5))+
 path('M-58 -58C-78 -70 -77 -103 -71 -108Q-58 -88 -49 -68Z','#f3bd9d');
 const body=path('M-62 129Q-92 161 -64 194Q-86 230 -48 254Q-74 302 -27 316Q26 361 104 337Q181 351 204 312L235 283V141Q208 119 186 140Q168 124 150 138Q126 119 107 139Q88 126 70 142L52 112Z',url('wool'),stroke(outline,3.6))+
  path('M-54 154Q-28 203 22 185Q3 210 -37 201Z','#e7cbab')+
  path('M83 240Q62 305 81 313Q119 320 129 282','#fcefd7',stroke(outline,3.2));
 const neck=path('M-76 36Q-90 58 -74 78Q-93 101 -78 117Q-92 147 -64 152Q-61 176 -36 170Q-5 198 15 172Q43 180 51 156Q81 158 79 132Q98 112 82 94Q94 72 75 52Z','#efd9bd',stroke(outline,3.4));
 const head=path('M-40 -72Q-28 -91 -9 -82Q2 -98 19 -79Q36 -86 47 -68Q66 -72 65 -51Q84 -48 79 -29Q93 -16 83 2Q97 18 81 32Q94 54 80 67Q90 84 70 94Q62 117 40 109Q17 133 -2 119Q-27 133 -44 111Q-64 117 -69 96Q-91 91 -80 67Q-98 49 -82 32Q-95 13 -84 -1Q-97 -16 -81 -29Q-86 -52 -65 -52Q-63 -73 -40 -72Z',url('wool'),stroke(outline,3.5));
 const face=oval(0,13,63,59,'#f5e5cb')+
 path('M-58 -28Q-44 -18 -32 -30Q-19 -18 -11 -26Q4 -8 20 -26Q29 -17 42 -30Q53 -20 59 -30V-40Q0 -79 -58 -40Z','#fffaef')+
 line('M-58 -29Q-44 -18 -32 -30Q-19 -18 -11 -26Q4 -8 20 -26Q29 -17 42 -30Q53 -20 59 -30',outline,3.2)+
 cl('blink',pair(oval(-39,3,9,10,ink)+circ(-41,0,2.9,'white')))+
 pair(oval(-46,22,10.5,5.8,'#f2b4a2','opacity=".82"'))+oval(0,31,26,27,'#fffdf6')+
 line('M-10 21L0 28 10 21M0 28V37M-16 37Q-9 48 0 37Q9 48 16 37',ink,4.5);
 const scarf=path('M18 138L62 184L80 171L67 143L96 155L103 128L60 114Z','#77b9b0',stroke('#609e96',3))+
  path('M-68 90Q3 124 71 89Q84 101 73 120Q-4 160 -69 121Q-80 101 -68 90Z','#8accc1',stroke('#609e96',3.4))+use('star',7,128,.79);
 return at(1383,571,def('pal',body+cl('bob',neck+scarf+cl('nod',cl('ear',ear)+mirror(ear)+head+face))))
}
function sleepy(){
 return def('cloud',path('M-26 16C-49 16 -46 -12 -27 -10C-27 -33 9 -35 14 -16Q33 -19 33 -4C47 -2 44 16 27 16Z','#c5c9ef',stroke('#a0a8d5',2.5))+
 pair(line('M-18 -1Q-13 5 -8 -1','#525c89',2.8)+oval(-22,6,4,2.3,'#ecacbd'))+oval(0,6,2.6,3,'#777ca8'))
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('alpaca-curtain-stars');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),puzzle,m,pos,shown,cw,ch,won=false,muted=false,stage='play',seen=0,exposed=0;
let press=null,hold=null,slide=null,spring=null,hintTimer=0,confetti=0,arcFrame=0;
const set=(id,a,v)=>$(id).setAttribute(a,String(v));
const X=i=>left+(i%m.cols+.5)*cw,Y=i=>topY+(Math.floor(i/m.cols)+.5)*ch;
const axis=i=>i===1,span=i=>axis(i)?cw:ch;
const axisX=i=>i===0?114:i===2?1179:0,axisY=816;
const coordinate=(i,v)=>axis(i)?left+w/2+(v-(m.stops[i]-1)/2)*cw:topY+h/2+(v-(m.stops[i]-1)/2)*ch;
const xy=(i,v)=>axis(i)?[coordinate(i,v),axisY]:[axisX(i),coordinate(i,v)];
const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function setup(){
 $('defs').innerHTML=palette+sleepy();
 $('back').innerHTML=rect(0,0,1600,900,0,paper)+rect(0,0,1600,900,0,url('paper'));
 $('guide').innerHTML=alpaca();
 const clouds=path('M0 140V46Q49 27 80 91Q129 68 150 140ZM888 138H676Q689 99 736 108Q761 61 803 82Q827 26 888 39ZM0 525V417Q66 383 124 450Q195 416 223 525ZM888 525V384Q822 371 778 432Q710 402 679 465H642Q627 470 616 490H888Z','#536787','opacity=".63"');
 const specks=seq(42,i=>circ(11+(i*287%866),11+(i*i*47%499),.92+(i%4)*.36,'#e6efff','opacity=".29"'));
 $('window').innerHTML=shadow(184,197,928,564,38,9)+frame(184,197,928,564,38,url('cream'),'#e1d3bc',4)+
  g(rect(left,topY,w,h,21,url('sky'))+at(left,topY,clouds+specks),'clip-path="url(#trim)"')
}
function roundPath(x,y,a,b,r){
 return 'M'+(x+r)+' '+y+'h'+(a-2*r)+'q'+r+' 0 '+r+' '+r+'v'+(b-2*r)+'q0 '+r+' '+(-r)+' '+r+'h'+(2*r-a)+'q'+(-r)+' 0 '+(-r)+' '+(-r)+'v'+(2*r-b)+'q0 '+(-r)+' '+r+' '+(-r)+'Z'
}
// Repeated perforated fabric lets a hole wrap around the frame as its handle glides.
function curtain(i){
 const wid=cw*[.804,.748,.692][i],hei=ch*[.774,.705,.636][i],r=Math.min(wid,hei)*.19;
 const a=axis(i),u=a?w:0,v=a?0:h;
 let holes='';
 for(let t=-1;t<=1;t++)for(const j of m.cells){
  if(puzzle.masks[i][0]&bit(j))holes+=roundPath(X(j)-wid/2+t*u,Y(j)-hei/2+t*v,wid,hei,r)
 }
 const panel='M'+(left-u)+' '+(topY-v)+'h'+(w+u*2)+'v'+(h+v*2)+'h-'+(w+u*2)+'Z';
 const shape=path(panel+holes,colors[i],'fill-rule="evenodd" opacity="'+(i===2?.60:.62)+'"')+
 path(holes,'none',stroke(soft[i],4.1)+' opacity=".82"');
 const home=coordinate(i,0),size=span(i)*((mode===2)?1.858:.898);
 const maskId='shape'+i;
 const clip='<clipPath id="'+maskId+'">'+path(panel+holes,'#fff','clip-rule="evenodd"')+'</clipPath>';
 const bar=a?rect(home-size/2,topY-18,size,h+36,12,colors[i],stroke(dark[i],3)):
  rect(left-18,home-size/2,w+36,size,12,colors[i],stroke(dark[i],3));
 const hem=a?rect(home-size/2+4,topY-14,size-8,h+28,8,'none',stroke(soft[i],4)):
  rect(left-14,home-size/2+4,w+28,size-8,8,'none',stroke(soft[i],4));
 const body=g(bar+hem,'clip-path="url(#'+maskId+')" opacity=".48"');
 const end=a?rect(home-size/2,topY-18,size,18,6,soft[i])+rect(home-size/2,bottom,size,18,6,colors[i]):
 rect(left-18,home-size/2,18,size,6,i===0?colors[i]:soft[i])+rect(right,home-size/2,18,size,6,i===2?colors[i]:soft[i]);
 $('bands').insertAdjacentHTML('beforeend',clip+def('band'+i,body+fade(end,.79)));
 return def('sheet'+i,shape)
}
function glass(){
 let bars='';
 for(let c=1;c<m.cols;c++)bars+=rect(left+c*cw-4,topY,8,h,0,'#fff8e8');
 for(let r=1;r<m.rows;r++)bars+=rect(left,topY+r*ch-4,w,8,0,'#fff8e8');
 $('glass').innerHTML=bars+frame(left,topY,w,h,21,'none','#fff9eb',4);
 $('bands').innerHTML='';
 $('fabric').innerHTML=m.layers.slice().reverse().map(curtain).join('')
}
function track(i){
 const n=m.stops[i],a=axis(i),[x,y]=xy(i,0),len=(n-1)*span(i);
 const bar=a?'M0 0H'+len:'M0 0V'+len;
 const rail=line(bar,'#fffcf5',11)+line(bar,'#657493',5)+
  seq(n,j=>at(a?j*span(i):0,a?0:j*span(i),circ(0,0,13,cream,stroke('#647493',4.4))+circ(0,0,4,colors[i])));
 const label=['藍色窗簾，上下移動','紅色窗簾，左右移動','綠色窗簾，上下移動'][i];
 const arm=a?frame(-13,-60,26,60,8,colors[i],dark[i],3):frame(i===0?0:-75,-13,i===0?75:73,26,8,colors[i],dark[i],3);
 const knob=arm+circ(0,5,39,'#392e24','opacity=".12"')+circ(0,0,39,dark[i],'class="grip"')+
 circ(0,-2,35,colors[i])+line('M-28 -10Q-18 -34 8 -29',soft[i],5)+circ(0,-1,9,'#fff8eb');
 return at(x,y,g(rail+rect(-43,-43,a?len+86:86,a?86:len+86,43,'#fff','opacity="0"'),'data-k="rail'+i+'"'))+
 def('handle'+i,g(knob+def('phase'+i,'')+hit(-40,-40,80,80,55,15),'role="slider" aria-label="'+label+'" aria-orientation="'+(a?'horizontal':'vertical')+'" aria-valuemin="1" aria-valuemax="'+n+'" tabindex="0" data-k="knob'+i+'" id="slider'+i+'"'))
}
function phase(i){
 if(!slide||slide.i!==i){$('phase'+i).innerHTML='';return}
 const t=shown[i],f=Math.abs(t-Math.round(t))*2;
 $('phase'+i).innerHTML=circ(0,0,48,'none',stroke('#ffbd51',5))+circ(0,0,56+f*6,'none',stroke('#ffca67',3)+' opacity="'+(.87-f*.52)+'"')
}
function moveArt(i){
 const t=shown[i],d=t*span(i),[x,y]=xy(i,t);
 set('sheet'+i,'transform','translate('+(axis(i)?d:0)+' '+(axis(i)?0:d)+')');
 set('band'+i,'transform','translate('+(axis(i)?d:0)+' '+(axis(i)?0:d)+')');
 set('handle'+i,'transform','translate('+x+' '+y+')');
 set('slider'+i,'aria-valuenow',Math.round(t)+1);
 phase(i)
}
function speech(){
 const all=seen===puzzle.starMask;
 const words=won?['太棒了！','星星全找到了！']:stage==='intro'||stage==='hint'?['記住星星的位置！']:
 all&&exposed!==seen?['星星都出來了！','再把小雲朵藏好。']:['長按拉把，','讓洞口對齊星星！'];
 const b='M-140 -72H140Q170 -72 170 -42V42Q170 72 140 72H-65L-61 106L-101 72H-140Q-170 72 -170 42V-42Q-170 -72 -140 -72Z';
 $('bubble').innerHTML=at(1406,332,at(0,5,path(b,'#9f8769','opacity=".13"'))+path(b,'#fffefc',stroke('#deceb9',3))+
 words.map((s,j)=>text(0,words.length===1?11:-12+j*51,s,Math.min(34,304/s.length))).join(''));
 $('live').textContent=words.join('')+' 已對齊 '+count(seen)+' / '+count(puzzle.starMask)
}
function status(){
 const t=count(puzzle.starMask),n=count(seen),s=t>4?27:32;
 $('status').innerHTML=at(1370,814,shadow(-184,-34,368,68,34)+frame(-184,-34,368,68,34,cream,'#dfcdb6',3)+
 text(-81,11,'已對齊 '+n+' / '+t,29)+seq(t,i=>at(92+(i-(t-1)/2)*s,0,i<n?use('star'):path(starShape,'#fff6df',stroke('#cfb283',2.5)),t>4?.56:.68)));
 speech()
}
function refresh(sound=false,force=false){
 // Only light a whole icon when it fits inside every moving opening.
 let v=m.all;
 for(const i of m.layers){
  const q=Math.round(shown[i]),gap=Math.abs(shown[i]-q);
  v&=gap<=[.193,.195,.137][i]?puzzle.masks[i][q]:0
 }
 const found=v&puzzle.starMask,change=found&~seen;
 if(!force&&v===exposed)return;
 seen=found;exposed=v;
 if(change&&sound&&stage==='play')ping(count(found));
 const preview=stage==='intro'||stage==='hint';
 const scale=m.rows===4?.87:1.08;
 $('light').innerHTML=m.cells.map(j=>{
  if(!(v&bit(j)))return '';
  if(found&bit(j))return at(X(j),Y(j),cl(change&bit(j)?'arrival':'lit',use('sun')+at(34,-28,cl('twinkle',use('spark',0,0,.63)))),scale);
  return preview?'':at(X(j),Y(j),use('cloud'),scale*.84)
 }).join('');
 $('peek').innerHTML=preview?m.cells.map(j=>{
  if(!(puzzle.starMask&bit(j)))return '';
  return at(X(j),Y(j),((found&bit(j))?'':use('sun'))+
   cl('pulse',circ(0,0,49,'none',stroke('#ffe990',3.6)+' stroke-dasharray="8 9"')),scale)
 }).join(''):'';
 set('bands','opacity',stage==='intro'?.16:1);
 set('fabric','opacity',stage==='intro'?.14:1);
 status()
}
function board(){
 cw=w/m.cols;ch=h/m.rows;
 glass();$('rails').innerHTML=m.layers.map(track).join('');
 m.layers.forEach(moveArt);awards();refresh(false,true)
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
function tick(i){
 const f=[500,612,746][i];
 note(f,0,.115,.22,f*.54);note(f*2.05,0,.068,.069,f*1.68)
}
function ping(n){
 const f=[0,783.99,880,987.76,1174.66,1318.51][n];
 note(f,.024,.49,.122);note(f*2,.024,.3,.04)
}
function harp(){
 [440,554,659,880,1108].forEach((f,i)=>note(f,.052*i,.52,.136))
}
function cheer(){
 chimes();$('pal').classList.add('jump');
 if(reduced())return;
 const particles=indices(42).map(j=>{
  const phi=Math.random()*6.283;
  return {x:648+Math.cos(phi)*Math.random()*215,y:448+Math.sin(phi)*Math.random()*205,vy:120+Math.random()*330,vx:Math.cos(phi)*290,
   a:Math.random()*100,lag:Math.random()*.32,
   art:j%4===0?use('star',0,0,.65):j%2?circ(0,0,21,url('silk'))+circ(0,0,4,'#ffffcd'):use('spark',0,0,.88)}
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
function finishReveal(){
 clearTimeout(hintTimer);
 if(stage==='play')return;
 stage='play';refresh(false,true)
}
function reveal(type){
 clearTimeout(hintTimer);stage=type;
 refresh(false,true);
 if(type==='hint')harp();
 hintTimer=setTimeout(finishReveal,type==='intro'?m.intro:1000)
}
function restart(newPuzzle){
 cancelAnimationFrame(confetti);clearTimeout(hintTimer);
 if(spring)cancelAnimationFrame(spring.frame);
 if(slide)cancelAnimationFrame(slide.frame);
 cancelAnimationFrame(arcFrame);if(hold)cancelAnimationFrame(hold.frame);
 press=hold=slide=spring=null;
 if(newPuzzle){puzzle=generate(mode);m=puzzle.m}
 $('pal').classList.remove('jump');$('celebrate').innerHTML='';
 pos=puzzle.startPos.slice();shown=pos.slice();won=false;seen=exposed=0;stage='intro';
 $('hud').innerHTML=header();board();reveal('intro')
}
function settle(){
 if(!spring)return;
 const {i,to}=spring;
 cancelAnimationFrame(spring.frame);spring=null;
 shown[i]=pos[i]=to;
 moveArt(i);refresh(true);
 if(visible(puzzle,pos)===puzzle.starMask){
  won=true;awards();status();cheer();
  if(game.classList.contains('keys'))focusOn('next')
 }
}
function snap(i,to){
 const from=shown[i],duration=reduced()?0:165;
 spring={i,to,from,start:now()};
 tick(i);
 function ease(){
  const t=(now()-spring.start)/(duration||1);
  if(t>=1||!duration||Math.abs(from-to)<.004){settle();return}
  const u=1-Math.pow(1-t,3)*Math.cos(4.15*t);
  shown[i]=clamp(from+(to-from)*u,0,m.stops[i]-1);
  moveArt(i);refresh(true);
  spring.frame=requestAnimationFrame(ease)
 }
 ease()
}
function glide(i,v){
 v=clamp(v,0,m.stops[i]-1);
 if(slide.tick!==Math.round(v)&&Math.abs(v-Math.round(v))<.13){
  slide.tick=Math.round(v);tick(i)
 }
 shown[i]=v;moveArt(i);refresh(true)
}
function animateGlide(){
 if(!slide||slide.drag)return;
 const {i,initial,start,dir}=slide,limit=m.stops[i]-1;
 const t=(now()-start)/550,n=Math.floor(t),fraction=(1-Math.cos((t-n)*Math.PI))*.5;
 const v=mod(initial+dir*(n+fraction),2*limit);
 glide(i,limit-Math.abs(limit-v));
 slide.frame=requestAnimationFrame(animateGlide)
}
function startSlide(i,rail,p){
 if(won)return;
 finishReveal();
 const t=axis(i)?p.x:p.y;
 slide={i,rail,down:t,initial:pos[i],tick:pos[i],dir:pos[i]===m.stops[i]-1?-1:1,
   start:now(),drag:rail,origin:pos[i],frame:0};
 if(rail)dragTo(p);else animateGlide()
}
function dragTo(p){
 const s=slide,i=s.i,t=axis(i)?p.x:p.y;
 if(!s.drag&&Math.abs(t-s.down)>9){
  cancelAnimationFrame(s.frame);s.drag=true;
  if(now()-s.start>215){s.origin=shown[i];s.down=t}
 }
 if(s.drag)glide(i,s.rail?(t-coordinate(i,0))/span(i):s.origin+(t-s.down)/span(i))
}
function release(cancel=false){
 if(!slide)return;
 const {i,initial,frame}=slide;
 cancelAnimationFrame(frame);slide=null;phase(i);
 if(cancel){
  shown[i]=initial;moveArt(i);refresh();return
 }
 snap(i,Math.round(shown[i]))
}
function resetProgress(progress){
 set('resetRing','stroke-dashoffset',ringSize*(1-progress));
 set('resetRing','opacity',progress>0?1:0)
}
function stopHold(quick=false){
 if(!hold)return;
 cancelAnimationFrame(hold.frame);const a=hold.value;hold=null;
 cancelAnimationFrame(arcFrame);
 if(quick||a<=0||reduced()){resetProgress(0);return}
 const start=now();
 function decay(){
  const t=clamp((now()-start)/120,0,1);
  resetProgress(a*(1-t)*(1-t));
  if(t<1)arcFrame=requestAnimationFrame(decay);else arcFrame=0
 }
 decay()
}
function completeReset(){
 stopHold(true);restart(false);note(520,0,.25,.19,360);note(680,.096,.21,.13)
}
function startHold(keyboard=false){
 cancelAnimationFrame(arcFrame);arcFrame=0;resetProgress(0);
 hold={start:now(),value:0,keyboard};
 function update(){
  if(!hold)return;
  hold.value=clamp((now()-hold.start)/800,0,1);
  if(hold.value===1){completeReset();return}
  resetProgress(hold.value);hold.frame=requestAnimationFrame(update)
 }
 update()
}
function releaseHold(){
 if(hold&&now()-hold.start>=800)completeReset();else stopHold()
}
function action(k){
 if(k==='hint'&&!won)reveal('hint');
 else if(k==='audio'){
  muted=!muted;if(volume)volume.gain.value=muted?0:.42;
  $('hud').innerHTML=header();note(653)
 }else if(k==='diffPlaque'||/^mode[0-2]$/.test(k)){
  window.KPBDiffPicker?.open()
 }else if(k==='next'&&won){restart(true);note(778)}
}
function point(e){
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(game.getScreenCTM().inverse())
}
const keyOf=e=>e.target?.closest?.('[data-k]')?.getAttribute('data-k');
const focusOn=k=>game.querySelector('[data-k="'+k+'"]')?.focus();
function cancelInput(){press=null;release(true);stopHold()}
function tooFar(p){return press.k==='reset'?Math.hypot(p.x-1482,p.y-108)>81:Math.hypot(p.x-press.x,p.y-press.y)>58}
game.addEventListener('pointerdown',e=>{
 game.classList.remove('keys');
 if(press||hold||slide||e.button!==0)return;
 const k=keyOf(e);if(!k)return;
 e.preventDefault();unlock();settle();
 const p=point(e);
 press={id:e.pointerId,k,x:p.x,y:p.y};
 try{game.setPointerCapture(e.pointerId)}catch{}
 if(k==='reset')startHold();
 else if(/^(rail|knob)/.test(k))startSlide(Number(k.slice(-1)),k.startsWith('rail'),p)
});
game.addEventListener('pointermove',e=>{
 if(!press||press.id!==e.pointerId)return;
 const p=point(e);
 if(slide)dragTo(p);
 else if(tooFar(p))cancelInput()
});
game.addEventListener('pointerup',e=>{
 if(!press||press.id!==e.pointerId)return;
 e.preventDefault();const p=point(e),k=press.k,ok=!tooFar(p);press=null;
 if(slide){dragTo(p);release();return}
 if(!ok){stopHold();return}
 if(k==='reset')releaseHold();else action(k)
});
for(const event of ['pointercancel','lostpointercapture'])game.addEventListener(event,e=>{if(press?.id===e.pointerId)cancelInput()});
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('click',e=>{
 if(e.detail===0&&!e.pointerType&&!hold&&!slide&&!press){unlock();settle();action(keyOf(e))}
});
window.addEventListener('blur',cancelInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()});
document.addEventListener('keydown',e=>{
 game.classList.add('keys');
 if(e.key==='Escape'){cancelInput();finishReveal();return}
 if(press||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=keyOf(e),accept=e.key==='Enter'||e.key===' ';
 if(hold||slide){if(accept)e.preventDefault();return}
 if(e.key==='?'||e.key==='/'){e.preventDefault();unlock();settle();action('hint');return}
 if(!k&&!won)return;
 if(!accept&&!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','End','Home'].includes(e.key))return;
 e.preventDefault();if(e.repeat)return;unlock();settle();
 if(k?.startsWith('knob')&&!won){
  const i=Number(k.slice(-1));finishReveal();
  if(accept){const [x,y]=xy(i,pos[i]);startSlide(i,false,{x,y});return}
  let v=pos[i]+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);
  if(e.key==='Home')v=0;if(e.key==='End')v=m.stops[i]-1;
  snap(i,clamp(v,0,m.stops[i]-1));return
 }
 if(!accept)return;
 if(k==='reset')startHold(true);
 else if(won&&(!k||k==='next'||k.startsWith('knob'))){action('next');focusOn('knob0')}
 else if(k){action(k);if(k!=='diffPlaque')focusOn(k)}
});
document.addEventListener('keyup',e=>{
 if(e.key!=='Enter'&&e.key!==' ')return;
 if(hold?.keyboard)releaseHold();else if(slide&&!press)release()
});
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);restart(true);window.KPBDiffPicker?.refresh();note(480+mode*60)}});
setup();restart(true);window.SELF_CHECK=SELF_CHECK;
console.log('SELF_CHECK',SELF_CHECK())
})();
