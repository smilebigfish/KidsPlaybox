'use strict';
(()=>{
const modes=[
 {name:'簡單',n:4,min:1,max:3,preview:4000,valid:14},
 {name:'普通',n:5,min:2,max:5,preview:3500,valid:66},
 {name:'困難',n:6,min:4,max:8,preview:3000,valid:412}
];
const labels=['貝殼','海星','泳圈','海灘傘','帆船','小水桶','草帽','海灘拖鞋','螃蟹','鯨魚','椰子','冰棒','沙堡','墨鏡','小魚','沙灘球'];
const indices=n=>Array.from({length:n},(_,i)=>i);
const seed=[1,0,3,4,2],recent=[];
function inversions(p){
 let total=0;
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])total++;
 return total
}
function mixed(n){
 const v=indices(n);
 for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}
 return v
}
function deal(mode,cache=recent,first=false){
 const {n,min,max}=modes[mode];
 let icons,start,optimal,sig;
 do{
  icons=first?indices(n):mixed(labels.length).slice(0,n);
  do{
   start=first?seed.slice():mixed(n);optimal=inversions(start)
  }while(optimal<min||optimal>max);
  sig=icons.join('.')+'/'+start.join('.')
 }while(!first&&cache.includes(sig));
 cache.push(sig);if(cache.length>20)cache.shift();
 return {icons,start,optimal,n}
}
function descent(order){return order.findIndex((v,i)=>v>order[i+1])}
function exchange(arr,i,j){[arr[i],arr[j]]=[arr[j],arr[i]]}
function SELF_CHECK(){
 const report={tribute:inversions(seed)===3};
 modes.forEach((m,k)=>{
  let count=0;
  function perm(a,rest){
   if(!rest.length){
    const n=inversions(a);if(n>=m.min&&n<=m.max)count++;return
   }
   for(const v of rest)perm([...a,v],rest.filter(s=>s!==v))
  }
  perm([],indices(m.n));
  const cache=[];
  report[m.name]=count===m.valid&&indices(50).every(()=>{
   const {icons,start,optimal}=deal(k,cache);
   if(new Set(icons).size!==m.n||optimal<m.min||optimal>m.max||descent(start)<0)return false;
   for(let i=optimal;i>0;i--){
    const j=descent(start);if(j<0)return false;
    exchange(start,j,j+1);if(inversions(start)!==i-1)return false
   }
   return new Set(cache).size===cache.length&&cache.length<=20
  })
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
const D=(d,c)=>path(d,c),id=(key,s)=>def(key,s),paper='#faf7f0',amber='#f8b856',mint='#82d1b8',lav='#ae8cd6',pink='#f29a86',navy='#395976';
const fade=(s,a)=>g(s,'opacity="'+a+'"');
const mirror=s=>g(s,'transform="scale(-1 1)"');
const pair=s=>s+mirror(s);
const star='M-4 -16Q0 -24 4 -16L9 -8 18 -6Q24 -5 19 0L13 7 14 16Q15 22 9 19L0 14 -9 19Q-15 22 -14 16L-13 7 -19 0Q-24 -5 -18 -6L-9 -8Z';
const peach='#fcad78',teal='#3bb0b1',white='#fffdf1';
function iconArt(){
 const shell='M-36 33L-57 14Q-66 3 -55 -8Q-57 -27 -41 -32Q-36 -48 -18 -46Q0 -64 18 -46Q37 -48 41 -32Q59 -27 55 -8Q66 3 57 14L36 33 36 45Q35 52 20 50L8 49Q0 56 -8 49L-27 50Q-38 50 -36 33Z';
 const starfish='M-8 -52Q0 -68 8 -52L18 -24Q20 -18 28 -18H55Q69 -16 60 -5L34 15Q30 18 33 27L42 53Q43 68 30 61L5 43Q0 39 -5 43L-30 61Q-44 68 -42 53L-33 27Q-31 18 -34 15L-60 -5Q-69 -17 -55 -18H-28Q-20 -18 -18 -24Z';
 const boat='M-56 31H-4V-53Q-1 -61 3 -53V-46Q43 -19 48 19Q25 16 3 24V31L56 28Q45 57 27 57H-33Q-48 56 -56 31ZM-48 22L-9 -38V22Z M3 -39Q16 -8 3 23Z';
 const foot=D('M-5 49Q-18 48 -17 25L-23 -16Q-26 -45 -4 -48Q23 -50 21 -17L12 30Q11 48 -5 49Z',teal)+line('M-17 -3Q-15 -13 -1 -26Q13 -17 17 -4','#c7f5e4',7)+circ(-1,-24,5,'#ffbc61');
 const coconut=D('M-41 -28Q-20 -47 21 -35Q62 -29 53 14C37 76 -61 70 -53 5Z','#8ec568')+oval(1,-25,40,16,'#f8f3ce')+oval(0,-27,29,10,'#bc854b')+line('M6 -26 21 -57H42','#5c9e84',8)+D('M-41 -32Q-70 -67 -19 -52L-5 -26Z','#4da885');
 const eye=circ(0,0,4,'#34516a');
 const crabHand=D('M-26 11Q-53 5 -49 -12Q-69 -21 -58 -43L-47 -29 -36 -44Q-25 -18 -40 -13Q-39 -2 -22 1Z','#ed7760')+
 line('M-18 25Q-45 14 -49 33M-14 35Q-34 30 -37 48M-13 -8V-19','#e57158',7)+circ(-13,-19,7,'#d96354')+use('eye',-13,-19,.83);
 const lens=D('M4 -9Q17 -24 56 -17Q67 -7 53 19Q21 50 8 13Z','#547899')+line('M17 -6 28 -9','#bfdbe0',6);
 const castleTower=D('M-17 -21V-44H-8V-35H7V-44H17V-21L13 -17 18 30H-17L-13 -17Z','#e3a756')+rect(-4,-12,9,18,4,'#bb783f');
 return def('eye',eye)+[
 D(shell,pink)+pair(line('M-18 -42 -7 22M-40 -29 -12 25M-53 -5 -21 24','#df7566',4.5)),
 at(0,-3,D(starfish,amber)+seq(5,i=>at(0,0,circ(0,-38,3,'#dc9136')+circ(0,-26,4,'#dc9136')+circ(0,-13,4.5,'#e49b3c'),1,72*i)),.96),
 circ(0,0,45,'none',stroke(mint,30))+seq(4,i=>at(0,0,D('M-9 -29L-18 -57Q0 -63 18 -57L9 -29Q0 -32 -9 -29Z','#b5edda'),1,90*i)),
 at(0,0,line('M0 -60V57',lav,7)+D('M-62 -4C-55 -80 55 -80 62 -4Q46 -14 31 -4Q16 -14 0 -4Q-15 -14 -31 -4Q-47 -14 -62 -4Z',lav)+D('M-31 -4Q-30 -40 0 -54Q-4 -28 0 -4Q-15 -14 -31 -4ZM31 -4Q30 -40 0 -54Q37 -49 61 -4Q44 -14 31 -4Z','#c7a8e4'),1,16),
 path(boat,blue,'fill-rule="evenodd"')+D('M-46 45H46L40 51H-41Z','#79a8d8'),
 line('M-40 -16C-45 -67 45 -67 40 -16','#d9865c',8)+D('M-46 -14H46L35 44Q34 51 27 51H-28Q-37 51 -37 42Z',peach)+rect(-52,-25,104,16,7,'#ee885b')+rect(-36,9,72,12,3,'#ffcf9b'),
 oval(0,21,64,25,'#efb953')+D('M-42 15C-38 -69 38 -65 42 15Q0 43 -42 15Z','#fad476')+D('M-41 0Q0 16 41 0L42 16Q0 31 -42 16Z','#ed916d'),
 at(-22,-3,foot,.97,-13)+at(23,4,mirror(foot),.97,16),
 pair(crabHand)+oval(0,14,36,26,'#eb7561')+line('M-7 16Q0 24 7 16','#954536',3.6),
 D('M-58 10Q-55 -37 -16 -28Q10 -25 18 5Q26 15 36 0Q22 -9 26 -31Q44 -30 48 -15Q54 -29 66 -28Q69 -7 50 1Q43 48 -13 48Q-58 48 -58 10Z','#5aaad7')+
 D('M-56 23Q-22 27 8 13Q-6 42 -33 42Q-47 38 -56 23Z','#aeddeb')+use('eye',-36,7)+line('M-23 -40Q-28 -53 -40 -49M-16 -41Q-12 -57 0 -53','#6cc5e4',7),
 coconut,
 at(0,0,rect(-9,5,18,56,7,'#d4a373')+path('M-32 -27C-31 -66 32 -67 32 -27V21Q32 29 22 29H-22Q-32 29 -32 21Z','#f79046')+rect(-16,-33,8,43,4,'#ffbc6b')+rect(7,-33,8,43,4,'#ffbc6b'),1,13),
 at(-37,15,castleTower,.93)+at(36,15,castleTower,.93)+line('M0 -17V-58','#9e7752',4)+D('M1 -58 29 -47 1 -39Z','#ef8776')+D('M-28 -16V-28H-18V-20H-6V-28H7V-20H17V-28H28V-16L23 -11 29 45H-28L-23 -11Z','#f4be65')+D('M-11 45V25C-11 8 11 8 11 25V45Z','#b37a42'),
 at(0,-2,pair(lens)+line('M-59 -16Q-30 -23 0 -12Q30 -23 59 -16','#385774',9),1,-8),
 D('M-62 0Q-21 -65 34 -9L60 -35V35L34 10Q-20 61 -62 0Z','#ef926f')+use('eye',-37,-5)+D('M-16 -8Q0 -15 13 3Q1 11 -16 -8Z','#ffc777')+line('M-15 -36 3 -43 8 -31','#ef926f',7),
 circ(0,0,56,'#ffc463')+seq(3,i=>at(0,0,D('M0 0Q-15 -23 0 -56Q28 -55 48 -28Q20 -20 0 0Z',[blue,pink,mint][i]),1,i*120))+circ(0,0,9,white)
 ].map((s,i)=>def('pic'+i,s)).join('')
}
const palette=grad('sky',['#c7e7f5','#e5f4f6'])+grad('honey',['#ffda8d','#ffcc70'])+grad('parcel',['#fff1d7','#f6deb8'])+grad('lid',['#fffae9','#f7e6c4'])+grad('active',['#4c97cf','#3b76b8'])+grad('starGold',['#ffeb9e','#ffc34e'])+
 '<radialGradient id="radiance"><stop stop-color="#fffde9"/><stop offset=".63" stop-color="#ffe47e" stop-opacity=".87"/><stop offset="1" stop-color="#ffc847" stop-opacity="0"/></radialGradient>'+
 '<pattern id="graph" width="50" height="50" patternUnits="userSpaceOnUse">'+line('M0 50V0H50','#e8dfce',2.4,'stroke-dasharray="1.9 3.9"')+'</pattern>'+
 '<clipPath id="shore"><rect x="60" y="282" width="1156" height="564" rx="28"/></clipPath>'+
 def('gleam',path('M0 -16Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16Z','#fffee3',stroke('#f4c15f',1.5)))+
 def('star',path(star,url('starGold'),stroke('#956237',2.7)))+
 def('foam',circ(0,0,10,'#e4fdff','fill-opacity=".5"'+stroke('#fff',1.8))+hi('M-6 -2Q-5 -6 -2 -6',2.2))+
 def('finger',draw(path('M6 96Q-30 84 -39 67Q-41 57 -29 57L-7 64 -49 7C-56 -7 -41 -14 -33 -3L-9 25Q-6 12 7 20Q10 8 23 16Q30 6 40 17L56 36Q68 52 66 76L75 99Z','#ffdbb9')+line('M-9 25 -3 33M7 20 13 27M23 16 29 23','#ac785a',2.9)+hi('M-45 2Q-40 -3 -37 4',3),'#905c41',3.3));
function pelican(){
 const legs=pair(at(-17,0,path('M0 -63L9 -63V-17L-12 -3L-26 -5L-34 -4Q-33 -9 -40 -11L0 -25Z','#f3b456',stroke('#8a5c37',3))));
 const body=path('M-35 -266C-20 -300 48 -285 33 -232C26 -204 -5 -171 7 -159Q83 -155 126 -52L87 -61Q65 -41 25 -45Q10 -30 1 -46C-30 -43 -72 -66 -58 -123C-48 -161 -3 -209 -16 -222Z','#fffcf0',stroke(navy,3.3))+
 D('M-28 -211L-13 -220C1 -197 -48 -150 -48 -113Q-51 -72 -2 -56Q-37 -62 -49 -79Q-74 -122 -28 -176Z','#f2e7cf')+
 D('M-14 -219C2 -202 -28 -178 -37 -150Q-36 -176 -25 -195Z','#ecdbb9')+
 D('M68 -85Q99 -83 119 -56L63 -63Z','#718ea4');
 const wing=path('M-9 -134C15 -173 102 -107 116 -68Q59 -57 13 -91Q-16 -112 -9 -134Z','#adc6d4',stroke(navy,3.4))+
 D('M-8 -122Q3 -91 43 -83Q55 -83 39 -99Q60 -83 72 -86Q78 -89 64 -104Q91 -82 96 -86L86 -100Q104 -85 113 -70C65 -59 7 -84 -8 -122Z','#5c7e99')+hi('M3 -139Q26 -149 52 -125',3.1);
 const face=circ(-12,-255,13,'#ffe1a0')+cl('wink',oval(-12,-254,7,8.9,navy)+circ(-14,-257,2.5,'#fffcf1'))+oval(6,-239,9,4.8,'#f4b7a1')+
 path('M-17 -239Q-29 -168 -80 -157Q-115 -151 -137 -195Q-143 -204 -147 -203Q-149 -217 -129 -224L-45 -256Q-39 -245 -17 -239Z','#f9b851',stroke('#93603a',3.3))+
 D('M-136 -197Q-103 -148 -62 -177Q-38 -193 -22 -231C-33 -177 -92 -114 -136 -197Z','#e89949')+
 path('M-147 -204Q-141 -216 -117 -225L-45 -256Q-35 -243 -18 -241C-45 -226 -114 -222 -147 -204Z','#ffd47c',stroke('#93603a',2.8))+
 hi('M-132 -216L-54 -246',2.6);
 const cap=at(0,-278,draw(path('M-29 -13Q-44 -23 -34 -34Q-23 -45 -1 -37L31 -28Q48 -22 31 -10L26 -5Z','#fffdf2')+
 path('M-29 -13Q-7 -16 28 -6L27 3Q-7 -3 -29 -4Z','#5c81a0')+
 path('M-26 -5L-45 0Q-35 7 -14 5L27 3Q16 -3 -26 -5Z','#496f8c'),navy,3),1,11);
 return at(1405,747,oval(11,-3,102,18,'#dfc292','opacity=".64"')+def('bird',legs+cl('breathe',body+def('fin',wing)+face+cap)))
}
function beach(){
 const swell='M22 625C207 595 353 679 561 636S873 675 1049 629Q1190 602 1252 639V862H22Z';
 const rip='M-54 0Q-29 -8 0 -3Q17 -1 54 -3Q32 5 8 4Q-31 -1 -54 0Z';
 return g(rect(60,282,1156,564,28,url('sky'))+
  rect(40,558,1199,285,0,'#8ecfe0')+
  cl('sea',fade(seq(6,i=>at(105+i*218,584+(i%3)*11,D(rip,'#e7ffff'),.86+i%2*.44)),.62))+
  cl('shimmer',D(swell,'#bfe6ee'))+at(0,20,D(swell,'#f1fbfa'))+at(0,35,D(swell,'#f0dab3'))+
  at(0,47,D(swell,'#faedcf'))+
  seq(39,i=>oval(75+(i*137)%1135,709+(i*151)%131,2+i%3,1.6,'#dbb887','opacity=".45"'))+
  cl('puff',fade(line('M886 315Q895 303 913 309Q932 286 951 310Q975 301 988 315Z','#fffef5',4),.5))+
  line('M1073 322Q1082 311 1091 325Q1104 313 1113 320M1121 307Q1130 299 1137 308Q1148 300 1155 308','#fffdf6',3.7,'opacity=".92"'),'clip-path="url(#shore)"')+
  rect(61,256,160,59,16,cream,stroke(edge,3))+text(141,295,'目標位置',28)
}
const ringSize=2*Math.PI*56;
function header(){
 const sound=path('M-19 -7H-10L1 -18V18L-10 7H-19Z',blue,stroke(blue,3))+line(muted?'M11 -7 23 7M23 -7 11 7':'M9 -9Q18 0 9 9M16 -15Q30 0 16 15',blue,3.9);
 function control(k,x,r,s,label){
  return at(x,107,button(k,label,cl('press',circ(0,6,r,'#e6dccc')+circ(0,0,r,cream,stroke(edge,3.6))+s)+
   (k==='reset'?'<circle id="resetRing" r="56" transform="rotate(-90)" fill="none" stroke="#e9a13d" stroke-width="8" stroke-dasharray="'+ringSize+'" stroke-dashoffset="'+ringSize+'"/>'+text(0,100,'按住 0.8 秒',22):'')+
   hit(-r,-r,r*2,r*2,r+14,14)))
 }
 const mark=line('M-14 -12C-14 -33 25 -30 14 -10Q10 -4 4 0Q-1 3 -1 9','#987653',9)+circ(-1,23,5,'#987653');
 return rect(-52,47,601,100,25,url('honey'))+text(281,116,'小鵜鶘沙灘送包裹',53,ink,'font-weight="900" stroke="#60402c" stroke-width="1" letter-spacing="1"')+
  at(224,193,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',rect(-70,-26,140,52,26,url('active'),stroke(blue,3))+
  text(0,9,modes[mode].name,27,'#fffefa'))+hit(-70,-26,140,52,34,14)))+
  control('audio',1211,40,sound,muted?'開啟音效':'關閉音效')+
  control('hint',1337,50,mark,'提示，重看包裹')+control('reset',1483,62,text(0,11,'重置',34),'按住 0.8 秒重置')
}
function award(count){
 $('awards').innerHTML=seq(3,i=>at(431+i*44,192,i<count?cl('pop earned',use('star')):path(star,'#fff8e8',stroke('#bb9767',2.9)),.86))
}
function advance(){
 return at(882,130,button('next','下一題',cl('pop',cl('press',rect(-137,-38,274,94,47,'#dfb56e')+
 rect(-137,-45,274,94,47,url('honey'),stroke('#dc9d49',3))+text(-10,15,'下一題',38)+line('M76 -10 89 2 76 14',ink,6)))+hit(-137,-44,274,94,56,14)))
}
function speech(msg){
 const d='M-110 -46H110Q145 -46 145 -12V12Q145 46 110 46H-64L-64 73 -93 46H-110Q-145 46 -145 12V-12Q-145 -46 -110 -46Z';
 $('talk').innerHTML=at(1402,357,path(d,'#fffdf7',stroke(edge,3.4))+text(0,10,msg,msg.length>=9?26:msg.length>=8?29:32));
 $('live').textContent=msg+' 步數 '+used+' / '+puzzle.optimal
}
function progress(){
 $('steps').innerHTML=at(1412,814,rect(-121,-32,242,65,33,cream,stroke(edge,3.3))+text(0,11,'步數 '+used+' / '+puzzle.optimal,used>999?26:31))
}
function targetRow(done=false){
 return puzzle.icons.map((ic,i)=>at(pos(i),431,
 rect(-87,-83,174,174,21,'#8fb9bc','opacity=".26"')+
 rect(-87,-87,174,174,21,cream,stroke(done?'#63bc9e':'#d1c5b2',3.6))+
 use('pic'+ic,0,0,.99)+(done?at(71,-71,cl('pop',circ(0,0,21,'#63bca0',stroke(cream,4))+line('M-9 0 -3 7 11 -8','#fff',5))):''),scale)).join('')
}
function cartonArt(){
 const brown='#967657',light='#cdae84',aqua='#8dceba';
 const box=rect(-82,-122,164,122,14,url('parcel'),stroke(brown,3.4))+
  pair(line('M-64 -118V-6',light,3)+hi('M-60 -113V-13',2.6))+hi('M-78 -19V-88',3);
 const corner=c=>pair(path('M-82 -26Q-58 -25 -57 0H-69Q-82 0 -82 -14Z',c,stroke(brown,2.8))+
  hi('M-76 -20Q-64 -16 -64 -6',2.1));
 const envelope=rect(-27,-73,54,36,6,'none',stroke(light,3.5))+line('M-25 -69 -3 -51Q0 -49 3 -51L25 -69M-24 -40 -8 -56M24 -40 8 -56',light,3);
 const lid=path('M-87 -124V-137L-68 -165Q-64 -170 -58 -170H58Q64 -170 68 -165L87 -137V-124Q87 -116 79 -116H-79Q-87 -116 -87 -124Z',url('lid'),stroke(brown,3.3))+
  path('M-86 -138H86V-122Q86 -116 79 -116H-79Q-86 -116 -86 -122Z','#f7e1bd',stroke(brown,2.6))+
  pair(line('M-48 -167 -65 -138V-118',light,2.8)+hi('M-45 -167 -61 -139',2.1))+
  hi('M-76 -141H77',2.7)+rect(-16,-125,32,21,5,'#e3c59c',stroke('#a98a67',3))+hi('M-11 -121H11',2.6);
 const ajar=path('M-63 -142L-86 -181Q-90 -208 -73 -208H73Q90 -208 86 -181L63 -142Z',url('lid'),stroke(brown,3))+
  path('M-87 -182H87L63 -142H-63Z','#dec098',stroke(brown,2.8))+
  pair(line('M-72 -181 -58 -156V-143',brown,2.7)+path('M-87 -184Q-65 -184 -63 -208H-73Q-87 -208 -87 -184Z',aqua,stroke(brown,2.5)))+
  line('M-58 -156H58',brown,2.6)+rect(-16,-192,32,19,5,aqua,stroke(brown,2.7));
 const rim=path('M-82 -120L-63 -145H63L82 -120Q82 -113 77 -113H-77Q-82 -113 -82 -120Z',aqua,stroke(brown,3))+
  path('M-71 -120L-58 -138H58L71 -120Z','#caa576',stroke(brown,2.5))+line('M-58 -138V-122M58 -138V-122',brown,2.3);
 const q=line('M-16 -66C-14 -89 26 -84 13 -62Q10 -57 4 -53Q0 -50 0 -44','#c2a27a',9.6)+circ(0,-27,6.4,'#c2a27a');
 return def('base',box+corner('#e5cda8'))+def('shut',lid+q)+def('lift',ajar)+def('opening',rim+corner(aqua)+fade(envelope,.84))
}
function delivery(index){
 const ic=puzzle.icons[order[index]];
 return circ(0,0,86,url('radiance'))+circ(0,0,54,'#fffbed',stroke('#fff6d7',4))+use('pic'+ic,0,0,.72)+
 at(53,-33,cl('blink',use('gleam',0,0,.76)))+at(-55,15,cl('blink',use('gleam',0,0,.63)))
}
function crate(i){
 const s=def('jiggle'+i,use('base')+def('back'+i,use('lift'))+def('lip'+i,use('opening'))+def('shut'+i,use('shut'))+def('gift'+i,''));
 return at(pos(i),789,button('box'+i,'第'+(i+1)+'個木箱',def('slider'+i,s)+hit(-87,-174,174,175,16,14),'id="box'+i+'"'),scale)
}
function selectGlow(i){
 return at(pos(i),789,cl('pulse',rect(-96,-181,192,192,24,'#ffe584','opacity=".53"'+stroke('#ffe685',8))+
 rect(-92,-178,184,185,20,'none',stroke('#fff7be',6)))+at(-83,-164,cl('blink',use('gleam')))+at(85,-10,cl('blink',use('gleam',0,0,.8))),scale)
}
function doubleArrow(i){
 const x=(pos(i)+pos(i+1))/2,curve='M-73 7Q0 -36 73 7M-73 7 -65 -11M-73 7 -51 10M73 7 65 -11M73 7 51 10';
 return at(x,583,line(curve,cream,13)+line(curve,ink,5.7)+at(29,6,cl('demofinger',use('finger',0,0,.60))),scale)
}
let openness=0;
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('pelican-parcels');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:1}
let mode=readDiff(),puzzle,order,scale=1,spacing=218,used=0,muted=false,selected=-1;
let phase='loading',press=null,reset=null,tip=-1,queuedHint=false;
let sequence=0,after=0,moveRAF=0,partyRAF=0,assistTimer=0,speakTimer=0;
const pos=i=>638+(i-(puzzle.n-1)/2)*spacing;
const set=(id,k,v)=>$(id).setAttribute(k,''+v);
const change=(id,v)=>set(id,'transform',v);
const activeWords='交換相鄰木箱！',peekWords='記住包裹位置喔！',winWords='太棒了！';
function mount(){
 $('defs').innerHTML=palette+iconArt()+cartonArt();
 $('paper').innerHTML=rect(0,0,1600,900,0,paper)+rect(0,0,1600,900,0,url('graph'));
 $('beach').innerHTML=beach();$('mascot').innerHTML=pelican()
}
function layout(){
 spacing=1090/puzzle.n;scale=Math.min(1.075,spacing/218);
 $('hud').innerHTML=header();
 $('docks').innerHTML=targetRow();$('deck').innerHTML=seq(puzzle.n,i=>oval(pos(i),790,99*scale,15,'#dbb681','opacity=".52"'));
 $('crates').innerHTML=seq(puzzle.n,crate);progress();award(0)
}
function loadGifts(){
 for(let i=0;i<puzzle.n;i++){
  $('gift'+i).innerHTML=cl('float',delivery(i));
  set('box'+i,'aria-label','第'+(i+1)+'個木箱，'+labels[puzzle.icons[order[i]]])
 }
}
function lid(amount){
 openness=amount;
 const a=amount,t=Math.min(1,a*1.9),rise=Math.max(.01,(a-.12)/.88);
 for(let i=0;i<puzzle.n;i++){
  set('back'+i,'opacity',t);set('lip'+i,'opacity',t);
  change('back'+i,'translate(0 '+(-143*(1-t))+') scale(1 '+t+')');
  set('shut'+i,'opacity',1-t);change('shut'+i,'translate(0 '+(-33*t)+')');
  set('gift'+i,'opacity',a===0?0:rise);
  change('gift'+i,tr(0,-129-(85/scale-10)*rise,rise*(scale>1?.94:1)));
 }
}
let context,volume,sand;
function unlock(){
 try{
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   context=new Audio();volume=context.createGain();volume.gain.value=muted?0:.42;
   volume.connect(context.destination);
   sand=context.createBuffer(1,Math.floor(context.sampleRate*.52),context.sampleRate);
   const data=sand.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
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
function woodClack(){
 note(337,0,.11,.28,176);note(567,.009,.092,.13,390);note(287,.064,.14,.23,166)
}
function slide(){
 if(!context||muted)return;
 const t=context.currentTime,s=context.createBufferSource(),f=context.createBiquadFilter(),v=context.createGain();
 s.buffer=sand;f.type='bandpass';f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(1420,t+.2);f.frequency.exponentialRampToValueAtTime(557,t+.49);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.21,t+.21);v.gain.exponentialRampToValueAtTime(.0001,t+.51);
 s.connect(f);f.connect(v);v.connect(volume);s.start(t)
}
function chimes(){
 [659.25,784,987.77,1174.66,1046.5,1318.51].forEach((f,i)=>{
  const delay=[0,.126,.256,.53,.66,.82][i];
  note(f,delay,i===5?.76:.49,.18);note(f*2,delay,.29,.04);if(i===0||i>=3)note(f*.5,delay,.43,.13)
 })
}
const lowMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
function animate(ms,draw,finish){
 const token=sequence,start=now();
 const run=t=>{
  if(token!==sequence)return;
  const ratio=Math.max(0,Math.min(1,(t-start)/ms));
  draw(ratio*ratio*(3-2*ratio));
  if(ratio>=1)finish();else moveRAF=requestAnimationFrame(run)
 };
 run(start)
}
function bounce(key,cls){
 const node=$(key);node.classList.remove(cls);node.getBoundingClientRect();node.classList.add(cls)
}
function clearChoice(){
 clearTimeout(assistTimer);clearTimeout(speakTimer);selected=tip=-1;
 $('glows').innerHTML=$('guide').innerHTML='';
 for(let i=0;i<puzzle.n;i++)set('box'+i,'aria-pressed',false)
}
function helpPair(){
 if(phase!=='active'||press||selected!==-1)return;
 tip=descent(order);if(tip<0)return;
 $('glows').innerHTML=selectGlow(tip)+selectGlow(tip+1);
 $('guide').innerHTML=doubleArrow(tip);assistTimer=setTimeout(clearChoice,4400)
}
function closeAll(hinted){
 phase='closing';
 animate(lowMotion?40:320,t=>lid(1-t),()=>{
  for(let i=0;i<puzzle.n;i++){
   $('gift'+i).innerHTML='';
   set('box'+i,'aria-label','第'+(i+1)+'個木箱')
  }
  woodClack();phase='active';$('crates').classList.add('ready');speech(activeWords);
  if(hinted)helpPair()
 })
}
function preview(hinted=false){
 if(phase==='won')return;
 if(phase==='swapping'){queuedHint=true;return}
 clearTimeout(after);cancelAnimationFrame(moveRAF);sequence++;
 press=null;clearChoice();
 $('crates').classList.remove('ready');
 phase=hinted?'peek':'preview';
 speech(peekWords);loadGifts();
 if(hinted){note(660,0,.34,.16);note(880,.1,.46,.14)}
 const time=hinted?2500:modes[mode].preview;
 const schedule=()=>{after=setTimeout(()=>closeAll(hinted),time)};
 if(openness>.99){lid(1);schedule();return}
 const from=openness;
 animate(lowMotion?32:296,t=>lid(from+(1-from)*t),schedule)
}
function begin(next){
 stopReset();clearTimeout(after);clearTimeout(assistTimer);clearTimeout(speakTimer);
 cancelAnimationFrame(moveRAF);cancelAnimationFrame(partyRAF);sequence++;
 press=null;selected=tip=-1;used=0;phase='loading';queuedHint=false;openness=0;
 if(next)puzzle=deal(mode,recent,mode===1&&recent.length===0);
 order=puzzle.start.slice();
 for(const id of ['guide','glows','fx','flurry','advance'])$(id).innerHTML='';
 $('bird').classList.remove('cheer');$('fin').classList.remove('wing');
 layout();preview()
}
function celebrate(){
 phase='won';queuedHint=false;clearChoice();$('crates').classList.remove('ready');
 const count=used===puzzle.optimal?3:2;award(count);
 $('docks').innerHTML=targetRow(true);speech(winWords);
 $('advance').innerHTML=advance();loadGifts();animate(lowMotion?32:385,lid,()=>{});
 bounce('fin','wing');bounce('bird','cheer');chimes();
 const colors=['#72caad','#f4b75c','#ef937b','#72add6','#b392dd'];
 const start=now();
 const party=time=>{
  const elapsed=time-start;
  $('flurry').innerHTML=seq(lowMotion?12:76,j=>{
   const t=(elapsed-(j*147%451))/(1470+(j*41%415));
   if(t<0||t>=1)return '';
   const item=j%7===0?use('star',0,0,.43):j%6===0?use('foam',0,0,.88):rect(-5,-8,10,16,4,colors[j%colors.length]);
   const x=638+(j*499%1613-806)*t,y=622-(1900+(j*167%620))*t+1910*t*t;
   return at(x,y,item,Math.min(1,(1-t)*6),j*76+t*365)
  });
  if(elapsed<2450)partyRAF=requestAnimationFrame(party);else $('flurry').innerHTML=''
 };
 partyRAF=requestAnimationFrame(party)
}
function choose(i){
 if(phase!=='active'||i<0||i>=order.length)return;
 const a=selected;clearChoice();speech(activeWords);
 if(a===i){note(420,0,.2,.13);return}
 if(a>=0&&Math.abs(a-i)===1){swap(a,i);return}
 selected=i;set('box'+i,'aria-pressed',true);
 $('glows').innerHTML=selectGlow(i);
 if(a<0){note(587,0,.24,.14,659);return}
 bounce('jiggle'+i,'shake');speech('只能換旁邊那箱喔！');
 note(392,0,.33,.18,277);note(784,0,.2,.043);
 speakTimer=setTimeout(()=>speech(activeWords),1800)
}
function swap(a,b){
 if(phase!=='active'||Math.abs(a-b)!==1||Math.min(a,b)<0||Math.max(a,b)>=order.length)return;
 clearChoice();phase='swapping';speech(activeWords);
 $('crates').classList.remove('ready');
 const dx=(pos(b)-pos(a))/scale;
 slide();
 animate(lowMotion?105:535,u=>{
  const s=lowMotion?0:Math.sin(Math.PI*u);
  change('slider'+a,tr(u*dx,-91*s,1-.07*s,-7*s*Math.sign(dx)));
  change('slider'+b,tr(-u*dx,34*s,1-.04*s,5*s*Math.sign(dx)))
 },()=>{
  exchange(order,a,b);used++;progress();
  change('slider'+a,tr(0,0));change('slider'+b,tr(0,0));
  $('live').textContent='已交換第 '+(a+1)+' 箱和第 '+(b+1)+' 箱，步數 '+used+' / '+puzzle.optimal;
  note(332,0,.12,.17,224);
  if(inversions(order)===0){celebrate();return}
  phase='active';$('crates').classList.add('ready');
  if(queuedHint){queuedHint=false;preview(true)}
 })
}
function action(k){
 if(reset||press||!k)return;
 if(k==='next'&&phase==='won'){note(659);begin(true)}
 else if(k==='hint'){if(phase==='won'){bounce('bird','cheer');return}preview(true)}
 else if(k==='audio'){
  muted=!muted;
  if(volume)volume.gain.setTargetAtTime(muted?0:.42,context.currentTime,.012);
  $('hud').innerHTML=header();note(740)
 }else if(k==='diffPlaque'||k.startsWith('mode')){
  window.KPBDiffPicker?.open()
 }
}
function stopReset(){
 if(!reset)return;
 clearTimeout(reset.timer);cancelAnimationFrame(reset.raf);reset=null;
 set('resetRing','stroke-dashoffset',ringSize)
}
function startReset(id){
 const start=now();reset={id,start};
 function check(){
  if(reset&&now()-start>=800){woodClack();begin(false);return true}
  return false
 }
 function drawRing(){
  if(!reset||check())return;
  set('resetRing','stroke-dashoffset',ringSize*(1-(now()-start)/800));
  reset.raf=requestAnimationFrame(drawRing)
 }
 reset.timer=setTimeout(check,800);drawRing()
}
const key=e=>e.target.closest?.('[data-k]')?.getAttribute('data-k');
function point(e){
 const v=game.createSVGPoint();v.x=e.clientX;v.y=e.clientY;
 return v.matrixTransform(game.getScreenCTM().inverse())
}
function down(e){
 if(e.button!==0||reset||press)return;
 unlock();const k=key(e);
 if(!k)return;
 if(k==='reset'||k.startsWith('box')){
  if(k!=='reset'&&phase!=='active')return;
  e.preventDefault();
  try{game.setPointerCapture(e.pointerId)}catch{}
  if(k==='reset'){startReset(e.pointerId);return}
  const i=Number(k.slice(3)),v=point(e);
  press={id:e.pointerId,i,x:v.x,y:v.y};
 }
}
function drag(e){
 if(reset?.id===e.pointerId){
  const p=point(e);if(Math.hypot(p.x-1483,p.y-107)>79)stopReset()
 }
 if(press?.id!==e.pointerId)return;
 e.preventDefault();
 const {x,y,i}=press,p=point(e),dx=p.x-x;
 if(Math.abs(dx)>=spacing*.46&&Math.abs(p.y-y)<120&&Math.abs(p.x-pos(i))>=spacing*.49){
  const j=i+Math.sign(dx);press=null;if(j>=0&&j<order.length)swap(i,j)
 }
}
function up(e){
 if(reset?.id===e.pointerId){
  if(e.type==='pointerup'&&now()-reset.start>=800){woodClack();begin(false)}else stopReset()
 }
 if(press?.id!==e.pointerId)return;
 if(e.type==='pointerup')drag(e);if(!press)return;
 const {x,y,i}=press;press=null;
 if(e.type==='pointerup'){
  const p=point(e);if(Math.hypot(p.x-x,p.y-y)<spacing*.42)choose(i)
 }
}
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('pointerdown',down);game.addEventListener('pointermove',drag);
for(const k of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(k,up);
game.addEventListener('click',e=>action(key(e)));
window.addEventListener('keydown',e=>{
 if(reset||press||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=key(e);
 if(e.key==='?'&&!e.repeat){unlock();action('hint');return}
 if(/^[1-6]$/.test(e.key)&&!e.repeat){unlock();choose(+e.key-1);return}
 if(!k||!['Enter',' '].includes(e.key))return;
 e.preventDefault();if(e.repeat)return;unlock();
 if(k==='reset')startReset('key');else if(k.startsWith('box'))choose(Number(k.slice(3)));else action(k)
});
window.addEventListener('keyup',e=>{
 if(reset?.id==='key'&&['Enter',' '].includes(e.key)){
  if(now()-reset.start>=800)begin(false);else stopReset()
 }
});
const cancelPress=()=>{press=null;stopReset()};
window.addEventListener('blur',cancelPress);
document.addEventListener('visibilitychange',()=>{
 cancelPress();
 if(document.hidden){
  if(['preview','closing','peek'].includes(phase)){clearTimeout(after);cancelAnimationFrame(moveRAF)}
 }else if(['preview','closing','peek'].includes(phase))preview(phase==='peek')
});
window.SELF_CHECK=SELF_CHECK;
console.log('小鵜鶘沙灘送包裹',SELF_CHECK());
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);note(550);begin(true)}});
mount();begin(true);
})();
