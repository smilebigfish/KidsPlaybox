"use strict";
const DIFFS={
 easy:{n:3,count:2,steps:[2,4],walls:[0,2],label:'簡單'},
 normal:{n:4,count:3,steps:[4,6],walls:[2,4],label:'普通'},
 hard:{n:5,count:3,steps:[6,9],walls:[3,6],label:'困難'}
};
const FALLBACK={
 easy:[3,[0,8],[6,2],[0,9]],
 normal:[4,[4,10,3],[11,12,15],[3,12]],
 hard:[5,[17,15,7],[0,9,24],[44,37,10,15]]
};
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function take(n,count){return shuffle([...Array(n*n).keys()]).slice(0,count)}
function randomWalls(n,count){
 let opts=[];
 for(let p=0;p<n*n;p++){if(p%n<n-1)opts.push(p<<1);if(p<n*(n-1))opts.push(p<<1|1)}
 return shuffle(opts).slice(0,count)
}
function makeLevel(diff){
 let spec=DIFFS[diff]||DIFFS.easy;
 for(let t=0;t<700;t++){
  let goals=take(spec.n,spec.count),start=take(spec.n,spec.count);
  if(start.filter((p,i)=>p!=goals[i]).length<2)continue;
  let walls=randomWalls(spec.n,spec.walls[0]+Math.random()*(spec.walls[1]-spec.walls[0]+1)|0);
  let raw=[spec.n,start,goals,walls],board=setup(raw),s=search(board,encode(start))[0];
  if(s>=spec.steps[0]&&s<=spec.steps[1])return raw
 }
 return FALLBACK[diff]||FALLBACK.easy
}
function validLevel(raw,diff){
 let spec=DIFFS[diff];
 if(!spec||!Array.isArray(raw)||raw[0]!=spec.n||!Array.isArray(raw[1])||!Array.isArray(raw[2])||!Array.isArray(raw[3]))return false;
 if(raw[1].length!=spec.count||raw[2].length!=spec.count)return false;
 if(raw[3].length<spec.walls[0]||raw[3].length>spec.walls[1])return false;
 try{
  let b=setup(raw),s=search(b,encode(raw[1]))[0];
  return s>=spec.steps[0]&&s<=spec.steps[1]
 }catch{return false}
}
function encode(a){return a[0]|a[1]<<5|a[2]<<10}
function setup([n,start,goals,walls]){
 let edges=Array.from({length:n*n},(_,p)=>[p%n<n-1?p+1:-1,p<n*(n-1)?p+n:-1,p%n?p-1:-1,p>=n?p-n:-1]);
 for(let w of walls){
  let p=w>>1,d=w&1;
  edges[edges[p][d]][d+2]=edges[p][d]=-1
 }
 return {n,start,goals,walls,edges,count:start.length,win:encode(goals)}
}
function slide(b,k,i,d){
 let p=k>>5*i&31,x=p,y;
 while((y=b.edges[x][d])>=0&&y!=(k&31)&&y!=(k>>5&31)&&(b.count==2||y!=k>>10))x=y;
 return k+((x-p)<<5*i)
}
function search(b,k){
 let q=[k],seen=new Uint8Array(32768),limit=1,depth=0;
 seen[k]=255;
 for(let j=0;j<q.length;j++){
  if(j===limit){limit=q.length;depth++}
  let u=q[j];
  if(u===b.win)return [depth,seen[u]-1];
  for(let m=0;m<b.count*4;m++){
   let v=slide(b,u,m>>2,m&3);
   if(!seen[v]){q.push(v);seen[v]=j?seen[u]:m+1}
  }
 }
 return [-1,-1]
}
function runSelfCheck(){
 let errors=[],solvable=0,steps=[],totalLevels=0;
 for(let diff of Object.keys(DIFFS)){
  let spec=DIFFS[diff];
  for(let id=0;id<8;id++){
   totalLevels++;
   try{
    let l=makeLevel(diff),b=setup(l),{n,start,goals,walls,edges,count}=b,k=encode(start),s=search(b,k)[0];
    steps.push(s);
    if(s>=2)solvable++;
    if(n!=spec.n||count!=spec.count||s<spec.steps[0]||s>spec.steps[1]||walls.length<spec.walls[0]||walls.length>spec.walls[1])throw 'level';
    if(goals.length!=count||[...start,...goals].some(p=>!edges[p])||[start,goals,walls].some(a=>a.length!=new Set(a).size)||start.filter((p,i)=>p!=goals[i]).length<2)throw 'position';
    for(let w of walls){
     let p=w>>1,d=w&1,y=p+(d?n:1);
     if((!d&&y%n==0)||edges[p][d]!=-1||edges[y][d+2]!=-1)throw 'wall'
    }
    edges.forEach((a,p)=>a.forEach((y,d)=>{if(y>=0&&edges[y][d^2]!=p)throw 'edge'}))
   }catch(e){errors.push([diff,id+1,String(e)])}
  }
 }
 console.info('[SELF_CHECK]',{totalLevels,solvable,errors});
 return {totalLevels,solvable,errors,steps}
}
window.__SELF_CHECK__=Object.assign(runSelfCheck,runSelfCheck());
const $=id=>document.getElementById(id),game=$('game'),put=(id,s)=>$(id).innerHTML=s,
white='fff',ink='643f35',sea='4f859b',cream='e6d4bc',pink='dd6874',blue='4a94bf',gold='ce8e33',
rain=['ff8a9a','ffb26f','ffdf70','83dbb5','7bcff1','bab1f1'],
tint=['FFA6B8','8FD8FF','FFD966'],outline=[pink,blue,gold],
loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
paint=c=>!c?'none':c[0]=='@'?'url(#'+c.slice(1)+')':'#'+c,
line=(c,w)=>c?' stroke="'+paint(c)+'" stroke-width="'+w+'"':'',
P=(d,c,s,w)=>'<path d="'+d+'" fill="'+paint(c)+'"'+line(s,w)+'/>',
E=(x,y,rx,c,ry=rx,s,w)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+paint(c)+'"'+line(s,w)+'/>',
R=(x,y,w,h,r,c,s,t)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+paint(c)+'"'+line(s,t)+'/>',
T=(x,y,s,size,c)=>'<text x="'+x+'" y="'+y+'" style="font-size:'+size+'px;'+(c?'color:#'+c+';fill:#'+c:'')+'">'+s+'</text>',
G=(a,b)=>'<g '+a+'>'+b+'</g>',C=(c,b)=>G('class="'+c+'"',b),
F=(x,y,s,b,r=0)=>G('transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"',b),
U=(id,x=0,y=0,s=1,r=0)=>F(x,y,s,'<use href="#'+id+'"/>',r),
shine=(x,y,s=1)=>U('spark',x,y,s),
btn=(a,body,label,attr='')=>G('data-a="'+a+'" role="button" tabindex="0" aria-label="'+label+'" '+attr,body),
hidden=(x,y,w,h)=>R(x,y,w,h,0,'fff0'),
grad=(id,...v)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+v.map((c,i)=>'<stop offset="'+i/(v.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>',
symbol=(id,b)=>G('id="'+id+'"',b),
eye=(x,y,r=3.4)=>E(x,y,r,ink,r*1.1)+E(x-r*.3,y-r*.4,r*.3,white)+E(x+r*.35,y+r*.35,r*.14,'ffdec3'),
smile=(x,y,w=4)=>P('M'+(x-w)+' '+y+'q'+w+' '+w+' '+w*2+' 0','',ink,1.6),
cheek=(x,y,c='ff9491')=>E(x,y,4.1,c,2.4),
glint=(x,y,r=-35)=>F(x,y,1,E(0,0,5.5,'ffffffa8',2.5)+E(-8,0,1.45,'fff9'),r);
const shapes=[
'M28 52C13 19 49 5 67 20Q81 32 72 52Q77 60 82 53C86 47 92 53 88 59Q83 67 73 63C76 67 87 65 84 76C83 80 79 79 77 75Q75 71 64 70Q73 77 67 83C62 87 59 74 55 73Q51 80 50 82Q44 89 41 82Q39 77 42 72Q34 80 29 78C23 76 32 70 35 67Q28 70 21 76C15 80 12 74 16 69Q20 64 27 63Q16 67 11 56C9 50 15 48 18 53Q23 61 28 52Z',
'M14 54C17 32 46 27 60 39C71 48 68 61 78 56Q73 48 77 41Q82 43 84 49Q91 45 95 47Q94 58 84 59C77 88 13 86 14 54ZM39 31Q34 22 28 23Q27 17 35 21Q38 23 39 31M42 29Q40 14 46 15Q51 17 46 21ZM45 31Q52 20 57 24Q60 29 53 28Z',
'M13 58Q8 56 20 54Q26 26 57 35Q70 9 83 22C96 33 84 47 74 47L70 53Q84 67 76 72L68 66Q60 87 53 79L54 67L37 68Q19 86 17 78Q17 72 25 64Z'
];
function animals(){
 const oct=P(shapes[0],'@oct',pink,1.45)+glint(37,24)+cheek(33,49,'ff7787')+cheek(67,49,'ff7787')+eye(39,44)+eye(61,44)+smile(50,49)+P('M27 63q4-1 7-5M35 67l5-5M42 72q3-3 3-7M55 73q-3-4-2-8M64 70q-4-2-5-7M73 63l-6-5','',pink,1.4)+E(18,59,1.3,'ffdaca')+E(22,60,1.1,'ffdaca')+E(66,80,1.4,'ffdaca');
 const whale=P(shapes[1],'@sea',blue,1.5)+P('M16 59Q31 65 42 60Q63 76 79 62C68 82 24 84 16 59','e8faff')+
 P('M22 63q5 9 13 11M30 64q4 10 13 12M38 64q5 9 14 12','','b6dae4',1)+P('M49 63Q52 74 65 75Q65 68 58 63','72bbeb',blue,1.4)+glint(29,41)+eye(21,54,2.35)+eye(43,54,2.85)+smile(32,58,6)+cheek(49,58)+E(57,44,2,'bce9ff')+E(62,48,1.4,'bce9ff');
 const turtle=P(shapes[2],'@sun',gold,1.45)+P('M17 57C22 26 50 24 66 37Q65 64 17 57','@shell',gold,1.4)+P('M20 47L32 48L40 39L36 33M40 39L51 40L57 33M51 40L56 50L50 56M56 50L63 52M32 48L34 57','',gold,1.35)+P('M13 56Q59 65 65 39Q70 69 21 62Q12 61 13 56','ffe59a',gold,1.4)+P('M54 66C62 43 81 59 57 79Q48 85 54 66','@sun',gold,1.35)+glint(33,39)+glint(70,26)+eye(73,33)+cheek(72,39,'ffb074')+P('M81 40q2 2 5-1','',ink,1.4)+E(60,67,1.8,'f5bd4e')+E(64,63,1.1,'f5bd4e');
 return [oct,whale,turtle].map((a,i)=>symbol('pet'+i,a)).join('')
}
const fur='905936',sand='ffe7bf',pelt='c98c60';
function otter(){
 let o=(d,c,s=fur,w=2.2)=>P(d,c,s,w),paw=E(0,0,10,'b77e58',15,fur,2)+E(0,2,5,'88553e',6)+loop(3,i=>E(i*5-5,i==1?-8:-6.5,1.8,'88553e',2.4));
 return symbol('otter',
 E(102,148,88,'68b9c862',10)+E(87,143,78,'b8ebec',10)+
 o('M116 122Q169 146 197 100C205 94 207 118 183 135Q156 154 114 144Z','b37753')+
 o('M87 82C114 91 117 52 130 65Q148 82 111 103Z',pelt)+F(125,67,.8,paw,26)+
 o('M44 78C26 131 97 153 143 144Q173 113 88 83Z','@fur')+
 P('M66 92C74 131 110 142 141 132Q143 104 96 91Z',sand)+F(145,111,1.1,paw,12)+F(114,130,1.12,paw,-18)+
 o('M47 99Q51 124 78 113C89 109 87 94 73 99Q65 102 59 99',pelt)+o('M77 99l-3 4M82 101l-3 4','',fur,1.4)+
 F(59,61,1,
 E(-40,-13,10,pelt,10,fur,2)+E(-40,-13,5,fur)+E(39,-13,10,pelt,10,fur,2)+E(39,-13,5,fur)+
 E(0,1,45,'@fur',40,fur,2.4)+P('M-42 8C-39-8-14 1 0 1C17 1 35-8 42 8C41 46-37 54-42 8',sand)+
 E(-30,10,8,'ffb198',4)+E(30,10,8,'ffb198',4)+eye(-18,-1,5.2)+eye(18,-1,5.2)+
 o('M-6 16Q1 35 7 16','ff8b8b',ink,1.7)+o('M-12 13q6 8 12-1q6 8 12 1M0 12V9','',ink,2.2)+E(0,6,8,ink,5.5)+E(-2,4,3,'fff9',1.3)+
 o('M-50 6l18 6M-51 15l17 1M-45 23l14-3M50 6l-18 6M51 15l-17 1M45 23l-14-3','',fur,1.35)+
 F(-9,-33,1,o('M-20 0Q-19-23 2-19Q18-17 20 0Z',white,sea)+o('M-24-8Q0-3 24-9L21 3Q0 11-21 3Z','edfaff',sea)+o('M-20-2Q0 2 20-3','','69b4d7',3)+E(0,0,3.5,'ffce5a',3.5,gold,1.2),-9),-15)+
 P('M12 121Q41 121 72 142T173 144M32 138q16 4 28 12M159 154l16-5','','ffffffd9',4))
}
const starPath='M-4-17Q0-26 4-17L9-8L19-6Q27-5 21 2L13 9L14 19Q15 26 8 22L0 17L-10 22Q-17 25-15 17L-14 8L-22 0Q-27-6-19-7L-9-9Z';
function assets(){

 return grad('sea','a2e4ff','69b5eb')+grad('oct','ffb9bf','ff8997')+grad('sun','ffef9f','ffd677')+grad('shell','ffe579','edab38')+grad('fur','efc18b','bf815b')+
 grad('aqua','99e5dc','5bc3c4')+grad('coral','ffb777','ff8266')+grad('ice','effbff','c7e7f4')+grad('cell','eaf7fc','dff2fa')+
 grad('pearl','c3e7f59c','e6fff19c','ffe7faa8')+grad('star','fff290','ffc134')+
 '<linearGradient id="stripe" x2="0" y2="1">'+loop(6,i=>loop(2,j=>'<stop offset="'+(i+j)/6+'" stop-color="#'+rain[i]+'"/>'))+'</linearGradient>'+
 symbol('spark',P('M0-11Q2-2 10 0Q2 2 0 11Q-2 2-10 0Q-2-2 0-11',white,'ffe5a2',1.3))+
 symbol('sb',P(starPath,'@star','eba840',2.8)+glint(-3,-9))+
 symbol('bubble',E(0,0,18,'@pearl',18,'c9e5ec',2)+P('M-12-3Q-10-10-4-11M9 10l2-2','',white,3.6)+E(5,13,1.8,white))+
 symbol('arch',loop(4,i=>P('M'+(i*5-23)+' 6a'+(23-i*5)+' '+(23-i*5)+' 0 0 1 '+(46-i*10)+' 0','',rain[[0,2,3,4][i]],5.3))+loop(2,i=>F(44*i-22,7,1,P('M-6 6C-14 6-13-5-7-4Q-1-15 5-5C14-6 13 6 7 6Z',white,'9bc7de',1.7))))+
 symbol('wall',R(-51,-6,102,13,5,'ab9dc6')+R(-51,-7,102,12.5,5,'@stripe','a08a9699',1.1)+R(-48,-6,96,3,1.5,'ffffff45')+R(-49,-4,2.8,7,1,'fff6'))+
 symbol('arrow',P('M-16-7H0V-16Q0-19 4-17L20-3Q23 0 20 3L4 17Q0 19 0 16V7H-16Q-20 7-20 3V-3Q-20-7-16-7Z',white,'aa7c5b',2))+
 otter()+animals()+
 loop(3,i=>{
 let a=tint[i],s=outline[i],path='M0-42'+loop(14,j=>{let rad=(j+.5)*Math.PI/7,pi=(j+1)*Math.PI/7;return 'Q'+Math.round(49*Math.sin(rad))+' '+Math.round(-49*Math.cos(rad))+' '+Math.round(42*Math.sin(pi))+' '+Math.round(-42*Math.cos(pi))})+'Z';
 let light=['ffebe5','e4f7ff','fff7cf'][i],dark=['ff8794','63bfea','ffc950'][i];
 return grad('c'+i,light,['ffbdc3','a1dfff','ffe596'][i])+grad('d'+i,a,dark)+
 symbol('cush'+i,F(50,51,.94,F(0,2,1,P(path,s+'99'))+P(path,'@d'+i,s+'ab',1.5)+
 E(0,0,34,'fff3',34,'fff9',2.6)+G('stroke-dasharray="2 4"',E(0,0,39,'',39,'fff9',1.3))+
 F(-31,-31,.62,P(shapes[i],s+'68','fffeed',3.6))+shine(-20,-19,.5)+shine(20,20,.55)))+
 symbol('tile'+i,R(6,9,88,86,15,s+'ae')+R(6,6,88,86,15,'@c'+i,s+'d9',1.7)+P('M10 26Q9 10 24 10H72','',white+'a',2.3)+E(50,82,27,s+'28',3.3)+U('pet'+i,i==1?-1.3:1,1,.98))
 })
}
$('defs').insertAdjacentHTML('beforeend',assets());
let W,H,B,unit,mobile,ratio,side,hit,pad=18;
function backdrop(){
 let water=loop(4,i=>{
 let offset=i*36;
 return F(0,H+offset,1,P('M0-210Q115-211 242-91T'+W*.46+'-2Q'+W*.83+' 15 '+(W-150)+'-67Q'+(W-75)+'-126 '+W+'-126V0H0Z',['e6f6fb','d1f1df','bce7ed','d6d4f0'][i]))
 });
 const bub=(x,y,size,time)=>F(x,y,size,G('class="buoy" style="animation-delay:-'+time+'s"',U('bubble'))),
 spr=(x,y,r,c)=>F(x,y,1,P('M0 0Q-2-8 1-17','',rain[c],7),r),
 fleck=(x,y,r,c)=>F(x,y,1,P('M0 0Q-19-29-5-28Q7-29 0 0',c),r);
 let l=(W-B)/2,z=l*.83,Y=(H-B)/2;
 return R(0,0,W,H,0,'@dot')+water+
 (mobile?bub(W*.17,Y-53,.72,1)+bub(W*.22,Y-83,.4,2)+bub(W*.79,H-Y+84,1.1,0):bub(z,Y+B*.26,.99,1)+bub(z+22,Y+B*.26-52,.43,0)+bub(W-z,Y+B*.68,1.11,2)+bub(W-z+32,Y+B*.68-45,.54,4))+
 bub(mobile?W*.69:W-78,H-110,.7,1)+bub(mobile?W-49:W-118,H-79,.35,3)+
 F(W-l-(mobile?50:3),Y+(mobile?-12:3),.92,spr(2,-20,17,3)+spr(22,-8,44,0)+spr(29,12,76,2))+
 F(mobile?32:side*43,H-223,side,fleck(0,0,-47,'94e0cb')+fleck(13,-14,-19,'bfb7f2'))+
 (mobile?'':E(W-l*.32,H*.52,5,'ffdf8e')+E(l*.4,H*.42,4.5,'ffd8a6'))+
 C('blink',shine(W-l*.58,H*.41,1.3)+shine(l*.54,H*.34,1.1)+shine(W-63,H-164,.8))+
 E(31,H-83,5,'fffa')+E(66,H-53,3,'fffd')
}
const pill=(w,h)=>R(0,0,w,h,h/2,'fffefa',cream,2.4),
stage=i=>'第 '+i+' 關',
circleBtn=(g,edge,body)=>C('shadow',E(0,0,43,white)+
 E(0,2,37,edge)+E(0,-1,36,g,36,edge,2)+P('M-26-12Q-22-23-11-26','',white+'6',4)+body);
function topUI(){
 let size=mobile?Math.min(1.25,(W-46)/560):side,x=mobile?W/2-275*size:(W-B)/2*.09,y=mobile?((H-B)/2-138*size)/2:Math.min(40,H*.052);
 let stageBtn=btn('levels',C('press',pill(137,46)+loop(4,i=>R(15+i%2*11,13+Math.floor(i/2)*11,8.5,8.5,2.5,'69b8b9'))+T(83,31,stage(level),21)),stage(level));
 put('head',F(x,y,size,C('shadow',pill(315,65)+U('arch',43,35,.96)+T(185,43,'彩虹滑梯接接樂',30)+F(1,80,1,stageBtn)+symbol('stars',''))));
 let ring=E(0,0,48,'',48,'eddfcb',6)+'<circle id="ring" transform="rotate(-90)" r="48" pathLength="100" stroke="#ffb543" stroke-width="7" stroke-dasharray="100" stroke-dashoffset="100" fill="none"/>';
 put('tools',F(mobile?W-x-56*size:W-x-55*size,y+49*size,size,
 F(-111,0,1,btn('hint',C('press',circleBtn('@aqua','59a8ae',T(0,17,'?',49,white)))+hidden(-49,-49,98,98),'?'))+
 btn('reset',ring+C('press',circleBtn('@coral','dc7656',T(0,7,'重置',22,white)))+T(0,76,'按住 0.8 秒',17,'896c59')+hidden(-51,-51,102,102),'重置，按住 0.8 秒')));
}
function lowerUI(){
 let size=mobile?Math.min(1.15,(W-48)/548,((H-B)/2-15)/293):side,
 x=mobile?W/2-274*size:(W-B)*.041,y=H-293*size;
 let bubble=P('M21 0H148Q170 0 170 22V62Q170 84 148 84H49Q43 98 19 102Q26 94 24 84Q0 84 0 62V22Q0 0 21 0Z','fffefa',cream,2.6)+T(85,35,'撥動動物滑到',21)+T(85,64,'同色軟墊！',21);
 let track=btn('levels',C('press',pill(249,37)+loop(10,i=>E(17+16*i,18.5,5,i<Math.min(10,level)?'68bfc3':'d9e3e6'))+T(202,26,stage(level),16)),stage(level));
 put('friend',F(x,y,size,C('shadow',F(135,0,1,G('aria-label="撥動動物滑到同色軟墊！"',bubble))+F(5,65,1,C('buoy',U('otter')))+F(0,227,1,track))+F(205,130,1,P('M0 0Q14-38 26-26Q35-16 0 0','9bdfe7')+P('M7 11Q23 1 28 10Q32 19 7 11','c3bbef'))));
 let undo=btn('undo',C('press',pill(148,53)+P('M27 22Q52 15 47 38M35 12L23 23L36 30','','59b3b4',5)+T(96,34,'退一步',21)), '退一步','id="undo"');
 let sound=btn('sound',C('press',E(0,0,26,white,26,cream,2.3)+P('M-15-6H-9L0-14V14L-9 6H-15Z','5bb4b6')+P(muted?'M6 8L15-8':'M6-6Q12 0 6 6M11-11Q21 0 11 11','','5bb4b6',3)),'音效','aria-pressed="'+!muted+'"');
 put('back',F(mobile?W-x-217*size:W-(W-B)*.25-107*size,mobile?H-74*size:H-114*size,size,C('shadow',undo+F(190,26,1,sound))))
}
function badges(){
 let stars=state==b.win?3:b.goals.filter((p,i)=>pos(i)==p).length;
 put('stars',loop(3,i=>F(178+49*i,101,.88,(stars>i?U('sb'):P(starPath,'fff2ca','e9cca3',2.6)))));
 $('undo').setAttribute('opacity',moves.length?1:.72);
}
function layout(){
 let {width:w,height:h}=game.getBoundingClientRect();if(!w||!h)return;ratio=w/h;mobile=ratio<1.23;
 W=mobile?Math.max(600,ratio*940):Math.max(1060,720*ratio);
 H=W/ratio;B=mobile?Math.min(W-44,H*.60):Math.min(580,W*.452,H*.82);
 side=Math.min(1.1,(W-B)/727,H/660);
 unit=(B-2*pad)/b.n;hit=46*W/w;
 game.setAttribute('viewBox','0 0 '+W+' '+H);
 $('board').setAttribute('transform','translate('+((W-B)/2)+' '+((H-B)/2)+')');
 put('decor',backdrop());topUI();lowerUI();draw();
 if(panel)overlay()
}
let b,state,level,finished=false,moves=[],selected=-1,hint=-1,timeout,hold=0,pointer,locked=false,panel='',audio,noise,save={},key='rainbow.sea.v1';
try{save=JSON.parse(KPBStorage('rainbow-slide-catch').get(key))||{}}catch{}
if(typeof save!='object'||Array.isArray(save))save={};
let muted=!!save.muted,record=()=>{try{KPBStorage('rainbow-slide-catch').set(key,JSON.stringify(save))}catch{}},
 done=i=>!!(save.cleared&&save.cleared[i]),pos=(i,k=state)=>k>>i*5&31,dx=[1,0,-1,0],dy=[0,1,0,-1],
 diff=['easy','normal','hard'].includes(save.diff)?save.diff:'easy';
if(!save.cleared||typeof save.cleared!='object')save.cleared={};
if(save.badges){for(let i=1;i<=30;i++)if(save.badges&1<<i-1)save.cleared[i]=1}
if(!save.boards||typeof save.boards!='object')save.boards={};
function boardOf(num){
 let slot=save.boards[num];
 if(!slot||!validLevel(slot.raw,slot.diff||diff))save.boards[num]={diff,raw:makeLevel(diff)};
 return save.boards[num].raw
}
function syncDiffs(){
 let bar=document.getElementById('diffs');
 if(bar)bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.diff===diff)))
}
function chooseDiff(next){
 if(!DIFFS[next]||next===diff)return;
 diff=save.diff=next;
 delete save.boards[level+1];
 record();syncDiffs();start(level+1)
}
let X=p=>pad+(p%b.n+.5)*unit,Y=p=>pad+((p/b.n|0)+.5)*unit,
 at=(p,s,body)=>F(X(p),Y(p),unit/100*s,body);
function unlock(){
 if(muted)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   noise=audio.createBuffer(1,audio.sampleRate*.5,audio.sampleRate);
   let a=noise.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }
  if(audio.state!='running')audio.resume().catch(()=>{})
 }catch{}
}
function ping(f,wait=0,v=.095,len=.32,end=f){
 if(muted||!audio||!noise)return;
 let t=audio.currentTime+wait,g=audio.createGain(),o;
 if(f){
  o=audio.createOscillator();
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 }else{
  o=audio.createBufferSource();o.buffer=noise;
  let filter=audio.createBiquadFilter();filter.type='bandpass';
  filter.frequency.setValueAtTime(430,t);filter.frequency.exponentialRampToValueAtTime(1660,t+len);
  o.connect(filter);filter.connect(g)
 }
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+len*(f?.035:.4));
 g.gain.exponentialRampToValueAtTime(.0001,t+len);
 if(f)o.connect(g);
 g.connect(audio.destination);o.start(t);o.stop(t+len)
}
function tune(...notes){notes.forEach((f,i)=>{ping(f,i*.116,.104,.46);ping(f*2.01,i*.116,.033,.19)})}
function draw(){
 let cells=loop(b.n*b.n,p=>at(p,1,R(-48.7,-48.7,97.4,97.4,12,'@cell','ffffffa0',.8)));
 let goals=b.goals.map((p,i)=>at(p,1,C('depth',U('cush'+i,-50,-50)))).join('');
 put('grid',C('shadow',R(0,4,B,B,33,'98c4d9')+R(0,0,B,B,33,'@ice','a6cddd',3)+R(5,5,B-10,B-11,29,'','fffb',3)+R(pad-2,pad-2,B-2*pad+4,B-2*pad+4,unit*.145,'beddea'))+cells+goals);
 put('walls',C('depth',b.walls.map(w=>{let p=w>>1,h=w&1;return U('wall',X(p)+(h?0:unit/2),Y(p)+(h?unit/2:0),unit/100,h?0:90)}).join('')));
 render()
}
function render(land=-1){
 put('pieces',loop(b.count,i=>{
  let p=pos(i),ok=p===b.goals[i];
  let pet=C('depth',U('tile'+i,-50,-50));
  return at(p,1,btn('p'+i,(ok?E(0,0,46,'fff4',46,'ffffe4',2.5):'')+
  F(0,0,ok?.79:1,G('id="petMove'+i+'"'+(land==i?' style="animation:land .42s"':''),pet))+
  (ok?C('blink',shine(-33,-29,.95)+shine(32,32,.75)+shine(34,-34,.6)+shine(-29,35,.5)):'')+
  hidden(-46,-46,92,92),['章魚','鯨魚','海龜'][i],'id="piece'+i+'"'))
 }));
 badges();arrows()
}
function arrows(){
 let i=selected,p=pos(i);
 if(i<0||locked||panel)return put('guide','');
 let a=R(-46,-46,92,92,16,'',hint<0?'fffdf1':'ffcc52',2.8);
 if(hint>=0)a=C('blink',a+shine(38,-39));
 a=G('pointer-events="none"',a);
 put('guide',at(p,1,a+loop(4,d=>{
  let k=slide(b,state,i,d),light=d==hint;
  if(k==state)return '';
  let end=pos(i,k),len=100*(Math.abs(X(end)-X(p))+Math.abs(Y(end)-Y(p)))/unit,
   size=Math.max(60,100*hit/unit),mid=Math.min(98,Math.max(72,size/2+44)),r=mid*dx[d],s=mid*dy[d];
  let trail=light?G('pointer-events="none" stroke-dasharray="5 8"',F(0,0,1,P('M46 0H'+(len-37),'','fffe',4),d*90)):'';
  return trail+F(r,s,1,btn('d'+d,hidden(-size/2,-size/2,size,size)+C('depth',C(light?'pulse':'press',(light?E(0,0,25,'ffda79'): '')+U('arrow',0,0,light?1:.88,d*90))),['右','下','左','上'][d]))
 })))
}
function select(i=-1,d=-1){
 clearTimeout(timeout);selected=i;hint=d;arrows();
 if(d>=0)timeout=setTimeout(()=>{hint=-1;arrows()},1800)
}
function start(num,resume=false){
 level=num;save.level=level;finished=false;
 b=setup(boardOf(level));state=encode(b.start);moves=[];locked=false;panel='';select();put('dialog','');syncDiffs();
 if(resume&&Array.isArray(save.turns)){for(let m of save.turns){if(!Number.isInteger(m)||m<0||m>=b.count*4)break;let k=slide(b,state,m>>2,m&3);if(k==state||k==b.win)break;moves.push(state);state=k}}
 save.turns=resume&&Array.isArray(save.turns)?save.turns.slice(0,moves.length):[];record();
 layout();
 if(level==1&&!moves.length)select(0,1)
}
function move(i,d){
 if(i<0||locked||panel)return;
 let k=slide(b,state,i,d);
 if(k===state){
  ping(255,0,.088,.15,126);
  $('piece'+i).animate([{transform:'none'},{transform:'translate('+dx[d]*3+'px,'+dy[d]*3+'px)'},{transform:'none'}],176);
  return
 }
 moves.push(state);save.turns.push(i*4+d);travel(i,k)
}
function travel(i,k){
 locked=true;select();
 let a=pos(i),z=pos(i,k),el=$('piece'+i),x=X(z)-X(a),y=Y(z)-Y(a);
 let duration=matchMedia('(prefers-reduced-motion:reduce)').matches?50:170+Math.round(Math.hypot(x,y)/unit)*66;
 ping(0,0,.072,duration*.001);
 let anim=el.animate([{transform:'translate(0,0)'},{transform:'translate('+100*x/unit+'px,'+100*y/unit+'px)'}],{duration,easing:'cubic-bezier(.26,.12,.28,1)',fill:'forwards'});
 anim.onfinish=anim.oncancel=()=>{
  anim.onfinish=anim.oncancel=null;
  state=k;locked=false;
  let ok=b.goals[i]===z;
  if(ok)tune(523.25,784);else ping(300,0,.054,.13,160);
  render(ok?i:-1);
  if(state===b.win){
   locked=true;save.cleared[level]=1;finished=false;
   save.turns=[];save.level=nextLevel();record();
   setTimeout(()=>{locked=false;panel='clear';tune(523,659,784,1047);overlay()},440)
  }else record()
 }
}
function nextLevel(){return level+1}
function overlay(){
 let menu=panel=='levels',content;
 if(!panel)return put('dialog','');
 if(menu){
  let last=Math.max(level,...Object.keys(save.cleared).map(Number),1),from=Math.max(1,last-11),count=last-from+1;
  let cols=mobile?4:6,rows=Math.ceil(count/cols),w=cols*106,h=rows*74;
  let buttons=loop(count,i=>{
   let l=from+i,x=(i%cols)*106-w/2,y=(i/cols|0)*74-h/2;
   return F(x,y,1,btn('l'+l,C('press',R(4,6,98,62,19,l==level?'@aqua':done(l)?'fff1c6':'e3f3fc',l==level?'55acb3':done(l)?'ffd477':'c2dfed',2)+T(53,44,stage(l),16)+(done(l)?U('sb',90,12,.44):'')),stage(l)))
  });
  content=F(0,0,Math.min(1.2,(W-32)/(w+40),(H-52)/(h+40)),C('shadow',R(-w/2-16,-h/2-16,w+32,h+32,32,'fffefa',cream,3)+buttons))
 }else{
  let next='下一關';
  content=G('style="animation:rise .35s"',C('shadow',R(-176,-118,352,232,36,'fffdf7',cream,3)+
  loop(3,i=>U('sb',(i-1)*79,i==1?-105:-84,i==1?2.14:1.62,(i-1)*14))+
  T(0,-4,stage(level),35)+
  btn('next',C('press',R(-106,26,212,67,34,'50a1ab')+R(-106,21,212,65,34,'@aqua','55a6ab',2)+T(0,64,next,30,white)),next)))
 }
 let bits=menu?'':loop(70,i=>{
  let x=(Math.random()-.5)*W*1.1,y=H*(.36+Math.random()*.48);
  return F(W/2+(Math.random()-.5)*B,H*.12+Math.random()*H*.3,1,G('class="fall" style="--x:'+x+'px;--y:'+y+'px;animation-delay:-'+Math.random()*.4+'s"',R(0,0,9,18,3,rain[i%6])),0)
 });
 put('dialog',G(menu?'data-a="close"':'',R(0,0,W,H,0,'63564640'))+G('pointer-events="none"',bits)+F(W/2,H/2,1,content));
 $('dialog').querySelector('[role=button]').focus({preventScroll:true})
}
function act(a){
 if(!a||locked)return;
 if(panel){
  if(a=='close'&&panel=='levels'){panel='';overlay();arrows()}
  else if(a=='next')start(nextLevel());
  else if(a[0]=='l'&&a!='levels')start(+a.slice(1));
  return
 }
 if(a=='levels'){panel=a;select();overlay()}
 else if(a=='hint'){let m=search(b,state)[1];if(m>=0){select(m>>2,m&3);ping(659)}}
 else if(a=='undo'&&moves.length){
  save.turns.pop();let k=moves.pop(),i=b.start.findIndex((_,j)=>pos(j)!=pos(j,k));travel(i,k)
 }
 else if(a=='sound'){
  save.muted=muted=!muted;unlock();ping(587);record();lowerUI();badges()
 }
 else if(a[0]=='p'){let i=+a[1];select(i);ping(433,0,.035,.11,620)}
 else if(a[0]=='d')move(selected,+a[1]);
 else if(a!='reset')select()
}
function cancel(){
 if(hold){cancelAnimationFrame(hold);hold=0;$('ring').setAttribute('stroke-dashoffset',100)}
 pointer=null
}
let holdTime;
function resetDone(){cancel();start(level);tune(392,523)}
function resetPress(){
 holdTime=performance.now();
 function tick(now){
  let t=(now-holdTime)/800;
  if(t>=1)resetDone();
  else{$('ring').setAttribute('stroke-dashoffset',100*(1-t));hold=requestAnimationFrame(tick)}
 }
 hold=requestAnimationFrame(tick)
}
function track(e){
 let p=pointer;if(!p||e.pointerId!=p.id)return;
 let x=e.clientX-p.x,y=e.clientY-p.y;
 if(p.a=='reset'){
  let r=$('ring').getBoundingClientRect();
  if(e.clientX<r.left-6||e.clientX>r.right+6||e.clientY<r.top-6||e.clientY>r.bottom+6)cancel()
 }else if(Math.hypot(x,y)>=24){
  if(p.a[0]=='p')move(+p.a[1],Math.abs(x)>Math.abs(y)?x>0?0:2:y>0?1:3);
  cancel()
 }
}
game.onpointerdown=e=>{
 if(e.button||pointer||hold||locked)return;
 unlock();
 let a=e.target.closest('[data-a]')?.dataset.a||'empty';
 game.setPointerCapture(e.pointerId);
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a};
 if(a=='reset'&&!panel)resetPress()
};
game.onpointermove=track;
game.onpointerup=e=>{
 track(e);
 if(pointer&&pointer.id==e.pointerId){let a=pointer.a;if(hold&&performance.now()-holdTime>=800)resetDone();else{cancel();act(a)}}
};
game.onpointercancel=game.onlostpointercapture=e=>{if(pointer?.id==e.pointerId)cancel()};
game.oncontextmenu=e=>e.preventDefault();
window.onblur=cancel;
window.onkeydown=e=>{
 if(locked||pointer)return;
 let k=e.key,d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(k),a=e.target.closest('[data-a]')?.dataset.a;
 if(k=='Escape'){cancel();act(panel?'close':'empty');return}
 if(e.repeat||hold)return;
 if(d>=0&&!panel){e.preventDefault();unlock();move(selected<0?(a?.[0]=='p'?+a[1]:0):selected,d)}
 else if(k=='Enter'||k==' '){
  e.preventDefault();unlock();
  if(a=='reset'&&!panel)resetPress();else act(a)
 }
};
window.onkeyup=e=>{if(!pointer&&hold&&(e.key=='Enter'||e.key==' '))performance.now()-holdTime>=800?resetDone():cancel()};
window.onresize=()=>{cancel();layout()};
syncDiffs();
document.getElementById('diffs')?.addEventListener('click',e=>{let b=e.target.closest('[data-diff]');if(b)chooseDiff(b.dataset.diff)});
start(Number.isInteger(save.level)&&save.level>=1?save.level:1,true);
