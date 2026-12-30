'use strict';
(()=>{
const modes=[
 {name:'簡單',n:4,fleet:[2,1,1]},
 {name:'普通',n:5,fleet:[3,2,1,1]},
 {name:'困難',n:5,fleet:[3,2,2,1]}
];
const choose=a=>a[Math.floor(Math.random()*a.length)];
function shuffled(a){
 a=a.slice();
 for(let i=a.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}
 return a
}
const bit=i=>1<<i,indices=n=>Array.from({length:n},(_,i)=>i);
const mask=a=>a.reduce((m,i)=>m|bit(i),0);
const nearCache={};
function neighbors(n,i){
 const r=Math.floor(i/n),c=i%n;
 return indices(n*n).filter(j=>j!==i&&Math.max(Math.abs(r-Math.floor(j/n)),Math.abs(c-j%n))===1)
}
function options(n){
 if(nearCache[n])return nearCache[n];
 const near=indices(n*n).map(i=>mask(neighbors(n,i)));
 const sizes=[[],[],[],[]];
 for(let len=1;len<=3;len++)for(let i=0;i<n*n;i++)for(const step of len===1?[1]:[1,n]){
  if(step===1?i%n+len>n:Math.floor(i/n)+len>n)continue;
  const cells=indices(len).map(k=>i+k*step),bits=mask(cells);
  sizes[len].push({cells,bits,block:cells.reduce((m,j)=>m|near[j],bits)})
 }
 return nearCache[n]=sizes
}
function counts(n,bits){
 const rows=Array(n).fill(0),cols=Array(n).fill(0);
 for(let i=0;i<n*n;i++)if(bits&bit(i)){rows[Math.floor(i/n)]++;cols[i%n]++}
 return {rows,cols}
}
// Equal-sized rafts are interchangeable. Visit their placements in ascending order.
function search(mode,clues,limit=2){
 const {n,fleet}=modes[mode],all=options(n);
 const pool=clues?all:all.map(shuffled),hits=[],chosen=[];
 const rows=clues?.rows.slice(),cols=clues?.cols.slice();
 function visit(depth,used,blocked,prev){
  if(depth===fleet.length){
   if(!clues||(used&bit(clues.log))&&rows.every(v=>v===0)&&cols.every(v=>v===0))
    hits.push({bits:used,ships:chosen.slice()});
   return
  }
  const len=fleet[depth],list=pool[len];
  for(let k=depth&&fleet[depth-1]===len?prev+1:0;k<list.length;k++){
   const s=list[k];if(s.bits&blocked)continue;
   if(clues){
    if((s.block&bit(clues.log))&&!((s.bits|used)&bit(clues.log)))continue;
    if(s.cells.some(i=>!rows[Math.floor(i/n)]||!cols[i%n]))continue;
    const first=s.cells[0],last=s.cells[len-1];
    if(first%n===last%n?cols[first%n]<len:rows[Math.floor(first/n)]<len)continue;
    for(const i of s.cells){rows[Math.floor(i/n)]--;cols[i%n]--}
   }
   chosen.push(s);visit(depth+1,used|s.bits,blocked|s.block,k);chosen.pop();
   if(hits.length>=limit)return;
   if(clues)for(const i of s.cells){rows[Math.floor(i/n)]++;cols[i%n]++}
  }
 }
 visit(0,0,clues?bit(clues.water):0,-1);
 return hits
}
const tribute={rows:[1,1,2,0,3],cols:[1,1,2,2,1],log:2,water:4},original=mask([2,5,13,14,21,22,23]);
const historyByMode=modes.map(()=>[]);
function generate(mode,history=historyByMode[mode],seed=false){
 const {n}=modes[mode],all=indices(n*n);
 for(;;){
  const layout=seed?original:search(mode,null,1)[0].bits;
  if(!seed&&history.includes(layout))continue;
  const clues=seed?tribute:{...counts(n,layout),log:choose(all.filter(i=>layout&bit(i))),water:choose(all.filter(i=>!(layout&bit(i))))};
  const answers=search(mode,clues,2);
  if(answers.length!==1||answers[0].bits!==layout){
   if(seed)throw Error('開局驗證失敗');
   continue
  }
  history.push(layout);if(history.length>20)history.shift();
  return {...modes[mode],...clues,...answers[0],total:modes[mode].fleet.reduce((a,b)=>a+b)}
 }
}
function verify(puz,mode){
 const {n,bits,ships,log,water}=puz,m=counts(n,bits);
 let buffer=0,placed=0;
 if(!(bits&bit(log))||bits&bit(water)||puz.rows.join()!==m.rows.join()||puz.cols.join()!==m.cols.join())return false;
 if(ships.map(s=>s.cells.length).join()!==modes[mode].fleet.join())return false;
 for(const s of ships){
  if(s.bits&buffer)return false;
  placed|=s.bits;
  for(const i of s.cells)buffer|=bit(i)|mask(neighbors(n,i))
 }
 const solutions=search(mode,puz,2);
 return placed===bits&&solutions.length===1&&solutions[0].bits===bits
}
function SELF_CHECK(){
 const solved=search(1,tribute,2),result={tribute:solved.length===1&&solved[0].bits===original&&verify({...tribute,...solved[0],n:5},1)};
 modes.forEach((v,i)=>{
  const recent=[];
  result[v.name]=indices(5).every(()=>verify(generate(i,recent),i))&&new Set(recent).size===5
 });
 return result
}
const $=id=>document.getElementById(id),game=$('game'),now=()=>performance.now();
const cream='#fff7e5',ink='#6b442b',edge='#976743',wood='#c89f73',blue='#6e93ac',pale='#9acbd6';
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
const shadow=(x,y,w,h,r)=>rect(x,y+9,w,h,r,'#815032','opacity=".15"')+rect(x,y+5,w,h,r,'#885735','opacity=".14"');
const grain=(x,y,w,h,r)=>rect(x,y,w,h,r,url('woodLines'));
const star='M-4 -16Q0 -24 4 -16L9 -8 18 -6Q24 -5 19 0L13 7 14 16Q15 22 9 19L0 14 -9 19Q-15 22 -14 16L-13 7 -19 0Q-24 -5 -18 -6L-9 -8Z';
const waveShape='M-18 3Q-8 4 -1 -3Q8 3 18 3';
const defs=
 grad('maple',['#f6d8ac','#e9c28e','#dfb17b','#edc590'])+
 grad('rim',['#f7dfbc','#deb47f','#c89f73','#f2cf9f'])+
 grad('paperCard',['#fffaf0','#faeed4','#f4dfb9'])+
 grad('sea',['#89acbd','#779db2','#6e93ac'],'x1=".3" y1="0" x2=".84" y2="1"')+
 grad('water',['#c4e5df','#9acbd6','#82c2d0'],'x2=".65" y2="1"')+
 grad('log',['#f6ce93','#df9f5d','#b87543','#93512e'])+
 grad('bark',['#ca945b','#a56739','#ddad72','#b77a47','#915835'],'x2="1" y2=".1"')+
 grad('fur',['#c8b8a5','#e1d3be','#f4ecda','#fff6df'],'x1=".78" y1=".04" x2=".35" y2="1"')+
 grad('cloth',['#ffe59d','#ffcd58','#eca139'])+
 grad('selected',['#89bac4','#6497ad','#4c829c'])+
 grad('gold',['#fff9c4','#ffdb78','#f7b146'])+
 '<radialGradient id="paperLight"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#faf4e6"/></radialGradient>'+
 '<radialGradient id="halo"><stop stop-color="#fff7ab"/><stop offset=".7" stop-color="#ffd373" stop-opacity=".68"/><stop offset="1" stop-color="#ffd478" stop-opacity="0"/></radialGradient>'+
 '<pattern id="woodLines" width="157" height="47" patternUnits="userSpaceOnUse">'+line('M-4 8C61 11 76 -2 113 8Q130 13 162 8M-6 27Q14 21 56 26T163 27M36 38Q93 31 119 39T36 38M71 17Q112 8 124 17M6 43Q24 39 34 40','#9c603d',1.6,'opacity=".18"')+line('M-2 30Q33 24 56 30T162 30M29 12Q55 6 89 9','#fff5c5',1.6,'opacity=".37"')+'</pattern>'+
 '<filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter><pattern id="fibers" width="128" height="128" patternUnits="userSpaceOnUse"><rect width="128" height="128" filter="url(#noise)" opacity=".16"/></pattern>'+
 def('star',draw(path(star,url('gold'))+hi('M-4 -8 0 -16'), '#ac6c31',2.4))+
 def('twinkle',path('M0 -17Q2 -2 14 0Q1 3 0 17Q-1 2 -14 0Q-1 -2 0 -17Z','#fffbea',stroke('#efb349',1.5)))+
 def('pin',circ(0,2,7,'#875d40','opacity=".53"')+circ(0,0,6.5,url('rim'),stroke('#8d6243',1.8))+hi('M-3 -2Q-1 -5 2 -3',1.7))+
 def('waves',line(waveShape,'#fffdf5',3.5)+at(-24,-23,line(waveShape,'#f4fff9',3.8),.86)+at(-17,24,line(waveShape,'#f4fff9',3.5),.91)+at(25,-20,line(waveShape,'#f4fff9',3.5),.68))+
 def('foam',circ(0,0,10,'#e8fdff','fill-opacity=".55"'+stroke('#fff',2))+hi('M-6 -2Q-5 -6 -2 -6',2.5))+
 def('shell',draw(path('M-17 17Q-36 -4 -22 -10Q-17 -21 -9 -17Q1 -27 10 -17Q21 -20 24 -8Q34 0 16 17Q2 23 -17 17Z','#f4cda4')+line('M-10 16 -21 -8M-4 18 -10 -15M5 17 10 -16M12 14 23 -6','#c2835e',2.4),'#b37955',2.3))+
 def('finger',draw(path('M6 96Q-30 84 -39 67Q-41 57 -29 57L-7 64 -49 7C-56 -7 -41 -14 -33 -3L-9 25Q-6 12 7 20Q10 8 23 16Q30 6 40 17L56 36Q68 52 66 76L75 99','#ffdbb9')+line('M-9 25 -3 33M7 20 13 27M23 16 29 23','#ac785a',2.9)+hi('M-45 2Q-40 -3 -37 4',3),'#905c41',3.3));
function box(x,y,w,h,r=22){
 return shadow(x,y,w,h,r)+rect(x,y+5,w,h,r,'#b68254',stroke('#936040',2.6))+rect(x,y,w,h,r,url('rim'),stroke('#9a6a42',2.8))+grain(x,y,w,h,r)+rect(x+5,y+5,w-10,h-10,r-4,'none',stroke('#fff0c9',2)+' opacity=".6"')
}
function inset(x,y,w,h,r=17){
 return rect(x,y-3,w,h+4,r,'#b18155')+rect(x,y,w,h,r,url('paperCard'),stroke('#c89e6b',1.8))
}
function rope(x,y,len=30,scale=1){
 const d='M5 0Q-6 5 0 '+len;
 return at(x,y,seq(2,j=>at(j*5.5,0,line(d,'#79472b',7)+line(d,'#ecc28a',4.3)+line(d,'#b98454',2,'stroke-dasharray="2 4"'))),scale)
}
function timber(w){
 const a=-w/2,b=w/2-9;
 const d='M'+(a+10)+' -13 H'+b+'V13H'+(a+10)+'C'+(a-3)+' 13 '+(a-3)+' -13 '+(a+10)+' -13Z';
 const lineLen=w-36;
 return path(d,url('log'),stroke('#804927',2.3))+hi('M'+(a+10)+' -9h'+lineLen,2.1)+
  line('M'+(a+6)+' -3q'+(lineLen*.22)+' -5 '+lineLen+' 0M'+(a+19)+' 6q'+(lineLen*.3)+' -5 '+(lineLen-9)+' -1','#864725',1.5,'opacity=".56"')+
  oval(b,0,9,13,'#f7cf91',stroke('#7c492b',2.1))+oval(b+1,0,5,9,'#e2af69',stroke('#b88047',1.4))+oval(b+1,0,2,4,'#bd8147')+
  rope(a+23,-13,26,.97)+rope(b-27,-13,26,.97)
}
function stump(){
 const body='M-39 -8L-38 12C-38 44 39 44 39 12V-8Z';
 return path(body,url('bark'),stroke('#72462a',2.6))+seq(12,i=>line('M'+(-35+6.3*i)+' 3v'+(18+10*Math.sin(i/11*3.14)),'#844621',1.9,'opacity=".49"'))+
 line('M-39 4C-39 34 39 34 39 4','#784326',6)+line('M-39 4C-39 34 39 34 39 4','#edc087',3.4)+
 oval(0,-8,39,26,'#e7b675',stroke('#875531',2.6))+oval(0,-10,33,20,'#f7d29a',stroke('#b27642',1.7))+
 seq(3,i=>oval(1,-9,7+8*i,4+i*5,'none',stroke('#c49156',1.55)))+
 seq(2,i=>g(line('M20 -24Q22 -35 31 -28M17 7Q29 5 28 17V27','#824b2c',6.3)+line('M20 -24Q22 -35 31 -28M17 7Q29 5 28 17V27','#f3cc92',3.2),'transform="scale('+(i?1:-1)+' 1)"'))
}
function raft(len,sil=false){
 const w=[0,80,184,296][len],d=len===1?'M-39 -9C-39 -43 39 -43 39 -9V11C39 45 -39 45 -39 11Z':
 'M'+(-w/2+21)+' -35H'+(w/2-6)+'q16 2 10 23q-3 10 -11 11q2 16 -11 18q1 18 -12 18H'+(-w/2-4)+'q-13 -2 -7 -24q2 -6 10 -7q-3 -15 10 -20q0 -18 12 -19Z';
 if(sil)return at(0,-2,path(d,'#855d40',stroke('#875e40',5)))+at(0,2,path(d,'#a27e5c',stroke('#997153',4)))+path(d,url('woodLines'));
 return at(0,4,path(d,'#896444',stroke('#805537',18)))+
 path(d,cream,stroke('#a17550',18))+path(d,cream,stroke('#fff2d1',14))+
 (len===1?stump():seq(3,i=>at((1-i)*9,(i-1)*20,timber(w-19))))
}
function mascot(){
 const out='#765039';
 const pedestal=oval(0,60,155,31,'#9d643a','opacity=".14"')+path('M-132 -6V51C-130 102 132 102 132 51V-6Z',url('bark'),stroke(out,3))+
 seq(20,i=>line('M'+(-125+i*13)+' 4l'+(i%2?-2:2)+' '+(49+21*Math.sin(Math.PI*i/19)),i%2?'#9e623a':'#eebe83',2+i%3,'opacity=".64"'))+
 oval(0,-5,132,37,'#ddb079',stroke(out,3))+oval(0,-6,117,30,'#f1cf9a',stroke('#ad7445',2.5))+
 seq(4,i=>oval(2,-6,36+18*i,7+5*i,'none',stroke('#bf8851',1.6)))+oval(-12,-4,101,22,'#815439','opacity=".24"');
 const tail=at(63,-33,cl('wag',path('M-23 -25Q24 -6 31 -30Q27 -55 45 -66Q61 -70 53 -39Q96 -62 94 -43Q84 -11 29 -1L-24 18',url('fur'),stroke(out,3))+line('M40 -33Q39 -51 47 -56M53 -39L41 -25M57 -27Q69 -36 84 -43','#b59e87',2.2)));
 const body=draw(path('M-89 -37Q-102 -16 -122 -10Q-127 -3 -106 0Q-87 4 -63 -9L-52 -38Z',url('fur'))+
 path('M-76 -106Q-113 -30 -63 -3Q-10 31 56 -15Q77 -27 91 -33Q78 -44 67 -55Q29 -66 10 -94Q-31 -115 -76 -106Z',url('fur'))+
 path('M-86 -73Q-90 -19 -53 -4Q-25 8 9 1Q-26 -15 -23 -79Z','#fff7e8','stroke="none"')+
 path('M-29 -44Q-40 19 38 18Q53 13 29 -1Q10 -12 9 -38',url('fur'))+
 line('M15 6Q25 8 31 17M24 1Q37 7 39 15M-102 -9L-115 -6','#a99480',2),out,2.9)+
 [[22,-64,6],[39,-53,4],[53,-49,6],[66,-39,4],[26,-47,2.6],[41,-41,3.6],[12,-74,4]].map(([x,y,r])=>oval(x,y,r,r*.76,'#a59887','opacity=".68"')).join('');
 const tie=draw(path('M-6 -99Q33 -142 42 -129Q37 -108 18 -105Q34 -108 45 -100Q11 -83 -6 -99',url('cloth'))+path('M-92 -105Q-68 -76 8 -108Q-3 -79 -54 -49Q-83 -59 -92 -105Z',url('cloth'))+line('M-86 -90Q-68 -64 -6 -95M6 -102L30 -122M9 -101L32 -99','#c78739',2.1)+hi('M-77 -78Q-53 -64 -23 -88'),out,2.7);
 const eye=cl('blink',oval(0,0,8,10,'#4b3022')+circ(-2,-4,2.8,'#fff')+circ(3,3,1.3,'#f9dda1'));
 const head=at(-54,-129,
  path('M-59 4C-58 -32 -36 -54 0 -55C35 -56 59 -29 59 7C59 69 -62 70 -59 4Z',url('fur'),stroke(out,3.3))+
  path('M-56 13Q-43 19 -32 9Q0 -4 30 9Q44 14 56 10Q53 48 0 49Q-49 48 -56 13','#fff6e7')+
  oval(-39,15,10,6,'#f7ac94','opacity=".83"')+oval(38,15,10,6,'#f7ac94','opacity=".83"')+
  circ(-25,-31,3.8,'#ad9986')+circ(-15,-35,2.6,'#ad9986')+circ(21,-33,3.1,'#ad9986')+
  at(-26,-4,eye)+at(25,-4,eye)+
  draw(path('M-14 19Q0 50 14 19Z','#743b30')+path('M-8 27Q-2 21 8 27Q0 39 -8 27','#f39285','stroke="none"'),out,2.3)+
  seq(2,i=>g(oval(10,13,13,10,'#ecd9bd',stroke('#97735c',1.5))+line('M19 11Q49 5 69 13M21 15Q47 14 65 23M19 19Q42 21 54 34','#765c4a',1.4)+circ(10,12,1.3,out)+circ(16,15,1.3,out)+circ(10,18,1.3,out),'transform="scale('+(i?1:-1)+' 1)"'))+
  line('M-18 20Q-7 27 0 16Q6 27 18 20M0 16V9','#65432e',2.6)+
  path('M-9 6C-10 0 10 0 9 6Q0 18 -9 6','#543424')+hi('M-5 5L-1 4',2.1),1,8);
 return at(1314,745,pedestal+def('friend',tail+body+cl('breathe',tie+head)))
}
function ribbon(){
 const tails='M96 68Q57 73 6 94L31 121 19 161Q53 150 90 147L106 87M399 68Q439 73 489 94L464 121 476 161Q442 150 405 147L389 87';
 const d='M49 54Q249 -1 446 54Q460 58 457 71L443 134Q441 144 429 141Q247 102 66 141Q55 144 52 132L38 71Q35 58 49 54Z';
 return at(24,13,at(1,6,path(tails,'#a57245',stroke('#845332',3))+path(d,'#a57245',stroke('#845332',3)))+
 path(tails,url('rim'),stroke('#905c37',3))+path(tails,url('woodLines'))+
 path('M53 132L90 147 84 119M441 132L405 147 413 119','#ac7548',stroke('#875330',2.3))+
 path(d,url('maple'),stroke('#895934',3.2))+path(d,url('woodLines'))+hi('M47 65Q233 8 448 65',4)+
 '<path id="curve" fill="none" d="M37 115 Q248 66 458 115"/><text font-size="44" font-weight="900" letter-spacing="1.6" stroke="#fff2d0" stroke-linejoin="round" stroke-width="8" paint-order="stroke" fill="#633c24"><textPath href="#curve" xlink:href="#curve" startOffset="50%" text-anchor="middle">小海豹海灣找木筏</textPath></text>')
}
const ringC=2*Math.PI*53;
function disk(r,fill=url('paperCard')){
 return circ(0,7,r+1,'#7d4b2c','opacity=".2"')+circ(0,4,r,'#b58050',stroke('#91613d',2.6))+circ(0,0,r,url('rim'),stroke('#956744',2.5))+circ(0,0,r,url('woodLines'))+circ(0,-1,r-8,fill,stroke('#b78b60',2.2))+
 line('M'+(-r*.77)+' '+(-r*.22)+'Q'+(-r*.58)+' '+(-r*.78)+' 0 '+(-r*.8),'#fffdf6',2.5,'opacity=".83"')
}
function topArt(){
 const ask=line('M-15 -13C-14 -38 28 -28 14 -8Q11 -4 4 0Q-1 3 -1 10','#99643f',9)+circ(-1,25,5.3,'#99643f');
 const sound=path('M-15 -6H-7L3 -15V15L-7 6H-15Z','#98633c',stroke('#98633c',2.5))+line(mute?'M10 -6 21 6M21 -6 10 6':'M10 -7Q17 0 10 7M16 -12Q28 0 16 12','#98633c',3.5);
 return ribbon()+at(66,185,box(0,0,258,53,26)+inset(3,4,252,46,23)+at(129,27,button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',cl('press',rect(-70,-21,140,42,22,url('selected'),stroke('#527c91',1.8))+text(0,8,modes[mode].name,23,'#fffaea'))+hit(-70,-21,140,42,24,14))))+
 at(339,185,box(0,0,123,53,25)+def('stars',''))+
 at(1224,103,button('audio',mute?'開啟音效':'關閉音效',cl('press',disk(36)+sound)+hit(-36,-36,72,72,45,14)))+
 at(1352,101,button('hint','提示',cl('press',disk(53)+ask)+hit(-51,-51,102,102,65,14)))+
 at(1495,101,button('reset','按住 0.8 秒重置',cl('press',disk(59)+text(0,10,'重置',30))+
 '<circle id="resetRing" cx="0" cy="0" r="53" transform="rotate(-90)" fill="none" stroke="#e8932c" stroke-width="8" stroke-dasharray="'+ringC+'" stroke-dashoffset="'+ringC+'"/>'+text(0,94,'按住 0.8 秒',22)+hit(-58,-58,116,137,69,14)))
}
function stars(){
 const cnt=won?3:Math.floor(3*(found-1)/(puzzle.total-1));
 return seq(3,i=>at(25+i*36,26,i<cnt?cl('bounce earned',use('star',0,0,.76)):path(star,'#ad794a','transform="scale(.72)"'+stroke('#865933',2.4))))
}
function toolArt(){
 const intro=tool===2?'點格子放木筏':'點格子畫浪花';
 if(won)return at(229,504,cl('bounce',use('star',-67,-95,1.07,-14)+use('star',0,-111,1.55)+use('star',67,-95,1.07,14)+
 button('next','下一題',cl('press',box(-139,-48,278,97,45)+rect(-130,-40,260,80,40,url('gold'),stroke('#ac7537',2.2))+text(-14,13,'下一題',39)+line('M71 -12 84 0 71 12',ink,6))+hit(-136,-46,272,92,52,14))));
 return at(229,475,box(-159,-105,318,206,32)+inset(-146,-92,292,180,20)+
 seq(2,j=>{
  const select=tool===j+1,label=j?'木筏':'浪花';
  const face=rect(-62,-78,124,155,21,select?'#fff0b9':'#fff9eb',stroke(select?'#c58432':'#d5b689',select?4:2.3))+
  (j?use('raft2',0,-19,.52):rect(-40,-57,80,74,14,url('water'),stroke('#78b0bf',2))+use('waves',3,-18,.86))+
  text(0,56,label,29,select?'#724623':'#88664a')+(select?circ(46,-64,16,'#5e99a9',stroke('#fffaf0',3))+line('M39 -64 44 -59 54 -70','#fff',3.6):'');
  return at((j-.5)*140,-2,button('tool'+(j+1),label,cl('press',face)+hit(-56,-75,112,150,26,14),'aria-pressed="'+select+'"'))
 })+
 text(0,156,intro,29)+text(0,196,'再點一下就能清除',23,'#876341'))
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('seal-bay-rafts');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let puzzle,mode=readDiff(),tool=2,won=false,mute=false,found=1,marked=0,water=0,strokeState=null,hold=null;
let step=112,origin=581,flash=null,tipTimer=0,demoTimer=0,talkTimer=0,winTimer=0;
const xy=i=>[origin+i%puzzle.n*step,origin-280+Math.floor(i/puzzle.n)*step];
const center=(i,s,k=1,r=0)=>at(...xy(i),s,k,r);
const locked=i=>i===puzzle.log||i===puzzle.water;
const rowCells=(j,col)=>indices(puzzle.n).map(k=>col?k*puzzle.n+j:j*puzzle.n+k);
function stage(){
 const face=box(491,211,628,628,27)+rect(514,234,582,582,17,'#825738',stroke('#81522e',3))+rect(520,241,570,575,13,'#b48357')+rect(524,246,562,566,10,'#c99c6d')+grain(517,235,576,581,12)+
 line('M500 220 518 238M1110 220 1092 238M500 831 518 813M1110 831 1092 813','#aa764a',2.4)+hi('M518 815H1092',2.6);
 $('frame').innerHTML=face;
 $('grid').innerHTML=seq(puzzle.n**2,i=>center(i,button('tile'+i,'海格',def('cell'+i,'')+hit(-55,-55,110,110,12),'id="tile'+i+'"'),step/112));
 $('top').innerHTML=topArt();$('tools').innerHTML=toolArt();
 $('fleet').innerHTML=box(1154,220,259,282,23)+inset(1167,235,233,254,15)+def('slots','');
 $('seal').innerHTML=button('seal','小海豹提示',mascot()+hit(1200,569,230,201,93));
 $('number').innerHTML=at(1314,821,box(-108,-34,216,68,19)+inset(-101,-26,202,52,14)+def('progress',''));
}
function seaTile(state,pin){
 const c=state===1?'water':'sea';
 return (state===2?'':rect(-51,-47,102,102,14,'#8b5f40','opacity=".73"')+rect(-51,-50,102,102,13,'#d8bfa0',stroke('#a9805d',1.6))+
 rect(-50,-52,100,100,13,'#f9eed7',stroke('#d4bc9b',1.6))+
 rect(-44,-45,88,88,9,url(c),stroke(state===1?'#b1d1cc':'#85a0ad',1.2))+
 (state===1?cl('wave',use('waves',3,-2,1.02)):'') )+
 (pin&&state===1?use('pin',37,-38,.94):'')
}
const state=i=>marked&bit(i)?2:water&bit(i)?1:0;
function updateTile(i){
 const el=$('tile'+i),t=state(i);
 $('cell'+i).innerHTML=use('tileFace'+t)+(i===puzzle.water?use('pin',37,-38,.96):'');
 el.setAttribute('aria-label','第'+(1+Math.floor(i/puzzle.n))+'列第'+(1+i%puzzle.n)+'欄，'+['海面','浪花','木筏'][t]+(locked(i)?'，固定線索':''))
}
function badges(){
 const {n,rows,cols}=puzzle,cur=counts(n,marked);
 return seq(2,d=>seq(n,j=>{
  const goal=(d?cols:rows)[j],num=(d?cur.cols:cur.rows)[j];
  const over=num>goal,good=goal===num&&(goal>0||rowCells(j,d).every(i=>state(i)===1));
  const face=disk(37,over?'#ffc0a4':good?url('gold'):url('paperCard'))+
   text(0,goal?8:12,goal,37)+seq(goal,q=>circ((q-(goal-1)/2)*9,19,3.15,'#a56b39'));
  const t=origin+j*step;
  return at(d?t:477,d?201:t-280,(good?circ(0,0,51,url('halo')):'')+(over?cl('wiggle',face):face))
 }))
}
function shipsArt(changed){
 let used=0,html='';
 const {n}=puzzle;
 for(let i=0;i<n*n;i++){
  if(!(marked&bit(i))||used&bit(i))continue;
  const run=jump=>{
   const cells=[i];
   for(let j=i+jump;j<n*n&&cells.length<3&&((jump===1&&j%n!==0)||jump===n)&&marked&bit(j)&&!(used&bit(j));j+=jump)cells.push(j);
   return cells
  };
  const h=run(1),v=run(n),cells=h.length>=v.length?h:v;
  const [x,y]=xy(i),[a,b]=xy(cells[cells.length-1]);used|=mask(cells);
  const piece=use('raft'+cells.length);
  html+=at((x+a)/2,(y+b)/2,cells.includes(changed)?cl('bounce',piece):piece,step/112,cells===v?90:0)
 }
 return html+center(puzzle.log,use('pin',36,-36),step/112)
}
function complete(s){
 return (marked&s.bits)===s.bits&&!(marked&(s.block^s.bits))
}
function checklist(){
 const {ships}=puzzle;const n=ships.length;
 return ships.map((s,j)=>{
  const filled=complete(s),len=s.cells.length,y=241+(j+.5)*240/n;
  return at(1284,y,filled?cl('bounce',use('raft'+len)):use('slot'+len),n===4?.64:.74)
 }).join('')
}
function speak(lines){
 const shape='M-69 -55H61Q103 -55 103 -14V13Q103 52 63 52H-42Q-60 72 -82 71L-68 51Q-102 47 -102 11V-16Q-102 -55 -69 -55Z';
 $('talk').innerHTML=at(1450,572,path(shape,'#fffbf2',stroke('#a88663',2.8))+lines.map((s,j)=>text(0,8+(j-(lines.length-1)/2)*33,s,lines.length===1?32:s.length>7?21:26)).join(''));
 $('read').textContent=lines.join('')+' 已找 '+found+' / '+puzzle.total
}
function normalTalk(){
 speak(won?['太棒了！']:found===puzzle.total?['多放了木筏，','點提示找找看。']:['滑開空海水，','找出木筏！'])
}
function say(lines){
 clearTimeout(talkTimer);speak(lines);talkTimer=setTimeout(normalTalk,3400)
}
let oldStars='',oldSlots='',oldBadges='',oldShips=-1;
function refresh(changed=-1){
 if(changed<0){oldStars=oldSlots=oldBadges='';oldShips=-1}
 const {bits,total,n}=puzzle;
 found=indices(n*n).filter(i=>marked&bits&bit(i)).length;
 const finish=!won&&marked===bits&&puzzle.ships.every(complete);
 if(finish){won=true;water=((1<<(n*n))-1)^marked}
 if(finish||changed<0)indices(n*n).forEach(updateTile);else updateTile(changed);
 if(oldShips!==marked){
  oldShips=marked;$('logs').innerHTML=shipsArt(changed);
  const slots=checklist(),reward=stars();
  if(slots!==oldSlots)$('slots').innerHTML=oldSlots=slots;
  if(reward!==oldStars)$('stars').innerHTML=oldStars=reward;
  $('progress').innerHTML=text(0,10,'已找 '+found+' / '+total,31)
 }
 const boardCounts=badges();
 if(boardCounts!==oldBadges)$('counts').innerHTML=oldBadges=boardCounts;
 if(finish)victory()
}
function mount(){
 $('defs').innerHTML=defs+seq(3,k=>def('raft'+(k+1),raft(k+1))+def('slot'+(k+1),raft(k+1,true))+def('tileFace'+k,seaTile(k,false)));
 $('paper').innerHTML=rect(0,0,1600,900,0,url('paperLight'));
 $('grain').innerHTML=rect(0,0,1600,900,0,url('fibers'));
}
let audio,master,surf,lastSplash=-200;
function unlock(){
 try{
  if(!audio){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   audio=new Audio();master=audio.createGain();master.gain.value=mute?0:.42;master.connect(audio.destination);
   surf=audio.createBuffer(1,Math.floor(audio.sampleRate*.34),audio.sampleRate);
   const a=surf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{audio=null}
}
function note(f,d=0,len=.34,v=.18,to=f){
 if(!audio||mute)return;
 const t=audio.currentTime+d,o=audio.createOscillator(),gain=audio.createGain();
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(v,t+.011);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(gain);gain.connect(master);o.start(t);o.stop(t+len+.005)
}
function splash(){
 if(!audio||mute||now()-lastSplash<64)return;lastSplash=now();
 const t=audio.currentTime,b=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
 b.buffer=surf;f.type='bandpass';f.frequency.setValueAtTime(1360,t);f.frequency.exponentialRampToValueAtTime(495,t+.27);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.17,t+.045);v.gain.exponentialRampToValueAtTime(.0001,t+.32);
 b.connect(f);f.connect(v);v.connect(master);b.start(t);note(410+Math.random()*110,.012,.147,.085,859)
}
function knock(){note(377,0,.145,.33,220);note(695,0,.098,.13,360)}
function chime(){note(659,.05,.34,.16);note(988,.15,.47,.13)}
function effect(id,markup,ms){
 const node=document.createElementNS('http://www.w3.org/2000/svg','g');node.innerHTML=markup;
 $(id).appendChild(node);setTimeout(()=>node.remove(),ms)
}
function bubbles(i){
 effect('mist',center(i,cl('glint',use('foam',-32,-24,.69)+use('foam',23,-9,.42)+use('foam',31,-24,.95)+use('twinkle',13,-29,.68))),1260)
}
function ripple(i){
 effect('ripple',neighbors(puzzle.n,i).filter(j=>!(marked&bit(j))).map(j=>center(j,cl('splash',rect(-44,-44,88,88,13,'#bcebf4','fill-opacity=".36"'+stroke('#fffae0',4))+use('waves',0,0,.9)),step/112)).join(''),1000)
}
function showDemo(){
 if(won||strokeState||hold)return;
 const a=xy(15);
 $('handDemo').innerHTML=at(a[0],a[1],g(
  line('M-60 0Q-28 12 0 0','#fffbd5',21,'opacity=".72"')+use('twinkle',-29,-5,.8)+use('twinkle',-61,6,.5)+use('finger',46,2),
  'class="demo" style="--dx:'+(step*4)+'px"'));
 demoTimer=setTimeout(()=>$('handDemo').innerHTML='',2700)
}
function cancelTip(){
 clearTimeout(tipTimer);clearTimeout(demoTimer);$('handDemo').innerHTML=$('tip').innerHTML='';
 if(flash){flash=null;normalTalk()}
}
function hint(){
 if(won)return;
 cancelTip();clearTimeout(talkTimer);chime();
 const {n,bits,rows,cols}=puzzle;
 const all=indices(n*n),wrong=all.find(i=>marked&~bits&bit(i)||water&bits&bit(i));
 let cells=[],type=1,message;
 if(wrong!==undefined){
  cells=[wrong];type=bits&bit(wrong)?2:1;
  message=type===1?['這一格是海水，','改成浪花吧！']:['浪花下面，','藏著木筏喔！']
 }else{
  for(let d=0;d<2&&!cells.length;d++)for(let j=0;j<n;j++){
   if((d?cols:rows)[j]!==0)continue;
   cells=rowCells(j,d).filter(i=>!state(i));
   if(cells.length){message=['0 的那排','都是浪花喔！'];break}
  }
  if(!cells.length){
   const cur=counts(n,marked);
   for(let d=0;d<2&&!cells.length;d++)for(let j=0;j<n;j++){
    if((d?cur.cols:cur.rows)[j]!== (d?cols:rows)[j])continue;
    cells=rowCells(j,d).filter(i=>!state(i));
    if(cells.length){message=['木筏數量剛好，','其餘畫浪花！'];break}
   }
  }
  if(!cells.length){
   const available=all.filter(i=>bits&bit(i)&&!state(i));
   const close=available.find(i=>neighbors(n,i).some(j=>marked&bit(j)&&(i%n===j%n||Math.floor(i/n)===Math.floor(j/n))));
   cells=[close??available[0]];type=2;message=['亮亮的地方，','放一塊木筏！']
  }
 }
 flash={cells,type};tool=type;$('tools').innerHTML=toolArt();speak(message);
 $('tip').innerHTML=cells.map(i=>center(i,cl('pulse',rect(-51,-52,102,104,14,'#fff7bf','fill-opacity=".34"'+stroke('#ffd266',6))+
 (type===1?rect(-41,-41,82,82,9,pale)+use('waves'):use('raft1',0,0,.82))+cl('spark',use('twinkle',38,-36,.88))),step/112)).join('');
 tipTimer=setTimeout(cancelTip,5200)
}
let partyId=0;
function victory(){
 cancelTip();clearTimeout(talkTimer);normalTalk();$('tools').innerHTML=toolArt();
 $('friend').classList.add('tada');
 [523.25,659.25,784,1046.5,988,1318.5,1046.5].forEach((f,i)=>{const delay=[0,.12,.23,.45,.65,.76,.98][i];note(f,delay,i===6?.76:.46,.20);note(f*2,delay,.21,.04)});
 const colors=['#f79e79','#e8b855','#7dcbd3','#f5dc99','#a6cd96'];
 const begin=now();
 function fly(time){
  const elapsed=time-begin;let s='';
  for(let j=0;j<72;j++){
   const u=(elapsed-(j*93%510))/(1480+(j*79)%515);if(u<0||u>=1)continue;
   const x=800+((j*257)%1500-750)*u,y=615-(450+(j*71%495))*u*3.22+2110*u*u;
   const item=j%7===0?use('star',0,0,.54):j%5===0?use('foam',0,0,.89):rect(-5,-9,10,18,4,colors[j%5]);
   s+=at(x,y,item,Math.min(1,(1-u)*5),210*j+u*450)
  }
  $('party').innerHTML=s;
  if(elapsed<2600)partyId=requestAnimationFrame(fly)
 }
 partyId=requestAnimationFrame(fly)
}
function change(i,target){
 if(won||locked(i)||state(i)===target)return;
 const {n,rows,cols}=puzzle,r=Math.floor(i/n),c=i%n;
 const previous=counts(n,marked);clearTimeout(talkTimer);
 marked&=~bit(i);water&=~bit(i);
 if(target===2){marked|=bit(i);knock();ripple(i)}
 else if(target===1){water|=bit(i);bubbles(i);splash()}
 else note(375,0,.15,.149,220);
 refresh(i);if(won)return;normalTalk();
 const cur=counts(n,marked);
 if(target===2){
  if(cur.rows[r]>rows[r]||cur.cols[c]>cols[c])say(['這排多了一塊，','再數數看！']);
  else if(neighbors(n,i).some(j=>marked&bit(j)&&Math.abs(j-i)!==1&&Math.abs(j-i)!==n))say(['不同艘木筏，','斜角也要分開喔！']);
  else if(cur.rows[r]===rows[r]||cur.cols[c]===cols[c])chime()
 }else if(target===1){
  if(!rows[r]&&rowCells(r,false).every(j=>state(j)===1)||!cols[c]&&rowCells(c,true).every(j=>state(j)===1))chime()
 }else if(previous.rows[r]>rows[r]||previous.cols[c]>cols[c])normalTalk()
}
function tapTile(i){
 cancelTip();
 if(locked(i)){say(['有木釘的格子，','是固定線索喔！']);return}
 change(i,state(i)===tool?0:tool)
}
function restart(roll){
 cancelAnimationFrame(partyId);stopReset();cancelTip();clearTimeout(talkTimer);
 strokeState=null;won=false;found=1;tool=2;
 for(const id of ['ripple','mist','party'])$(id).innerHTML='';
 if(roll)puzzle=generate(mode,historyByMode[mode],mode===1&&!historyByMode[mode].length);
 step=560/puzzle.n;origin=805-step*(puzzle.n-1)/2;
 marked=bit(puzzle.log);water=bit(puzzle.water);
 stage();refresh();normalTalk()
}
const key=e=>e.target.closest?.('[data-k]')?.getAttribute('data-k');
function action(k){
 if(!k||hold||strokeState)return;
 if(k==='hint'||k==='seal'){hint();return}
 if(k==='audio'){
  mute=!mute;if(master)master.gain.setTargetAtTime(mute?0:.42,audio.currentTime,.01);
  $('top').innerHTML=topArt();$('stars').innerHTML=stars();note(784);return
 }
 if(k==='diffPlaque'||k.startsWith('mode')){
  window.KPBDiffPicker?.open();
  return
 }
 if(k==='next'&&won){restart(true);chime();return}
 if(k.startsWith('tool')&&!won){
  tool=Number(k.slice(-1));$('tools').innerHTML=toolArt();note(tool===1?594:415,0,.19,.11);
  if(flash&&flash.type!==tool)cancelTip()
 }
}
function stopReset(){
 if(!hold)return;
 clearTimeout(hold.timer);cancelAnimationFrame(hold.raf);hold=null;
 $('resetRing').setAttribute('stroke-dashoffset',ringC)
}
function beginReset(id){
 const start=now();hold={id,start};
 function update(){
  if(!hold)return;const elapsed=now()-start;
  if(elapsed>=800){restart(false);knock();return}
  $('resetRing').setAttribute('stroke-dashoffset',ringC*(1-elapsed/800));
  hold.raf=requestAnimationFrame(update)
 }
 hold.timer=setTimeout(()=>{if(hold&&now()-start>=800){restart(false);knock()}},800);
 update()
}
function point(e){
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(game.getScreenCTM().inverse())
}
function cell(p){
 const col=Math.floor((p.x-origin)/step+.5),row=Math.floor((p.y+280-origin)/step+.5),n=puzzle.n;
 return col>=0&&row>=0&&row<n&&col<n?row*n+col:-1
}
function paint(p){
 const s=strokeState;if(!s||won)return;
 if(!s.drag&&Math.hypot(p.x-s.start.x,p.y-s.start.y)<step*.16&&cell(p)===s.index)return;
 if(!s.drag){s.drag=true;cancelTip()}
 const {x,y}=s.last,dx=p.x-x,dy=p.y-y;
 const parts=Math.ceil(Math.hypot(dx,dy)/(step*.2))||1;
 for(let k=0;k<=parts;k++){
  const i=cell({x:x+dx*k/parts,y:y+dy*k/parts});
  if(i>=0&&!s.seen.has(i)){
   s.seen.add(i);
   if(!state(i))change(i,1)
  }
 }
 s.last=p
}
function down(e){
 if(e.button!==0||strokeState||hold)return;
 unlock();const k=key(e);if(!k)return;
 if(k==='reset'||k.startsWith('tile')){
  e.preventDefault();try{game.setPointerCapture(e.pointerId)}catch{}
  if(k==='reset'){beginReset(e.pointerId);return}
  if(won)return;
  const p=point(e);strokeState={id:e.pointerId,start:p,last:p,index:Number(k.slice(4)),drag:false,seen:new Set()};
  clearTimeout(demoTimer);$('handDemo').innerHTML=''
 }
}
function move(e){
 if(hold?.id===e.pointerId){
  const p=point(e);if(Math.hypot(p.x-1495,p.y-101)>79)stopReset()
 }
 if(strokeState?.id===e.pointerId){e.preventDefault();paint(point(e))}
}
function up(e){
 if(hold?.id===e.pointerId){
  if(e.type==='pointerup'&&now()-hold.start>=800){restart(false);knock()}else stopReset()
 }
 if(strokeState?.id===e.pointerId){
  if(e.type==='pointerup'){
   paint(point(e));if(!strokeState.drag)tapTile(strokeState.index)
  }
  strokeState=null
 }
}
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('pointerdown',down);game.addEventListener('pointermove',move);
for(const k of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(k,up);
game.addEventListener('click',e=>action(key(e)));
game.addEventListener('keydown',e=>{
 const k=key(e);if(!k||!['Enter',' '].includes(e.key))return;
 e.preventDefault();if(e.repeat||hold||strokeState)return;unlock();
 if(k==='reset')beginReset('key');
 else if(k.startsWith('tile')&&!won)tapTile(Number(k.slice(4)));
 else action(k)
});
window.addEventListener('keyup',e=>{if(hold?.id==='key'&&['Enter',' '].includes(e.key))stopReset()});
function cancel(){strokeState=null;stopReset()}
window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
window.SELF_CHECK=SELF_CHECK;
console.log('小海豹海灣找木筏',SELF_CHECK());
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);restart(true);note(570)}});
mount();restart(true);
demoTimer=setTimeout(showDemo,4200);
})();
