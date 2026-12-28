'use strict';
// 1. CONFIG
const CONFIG={
  HIT_PAD:14,hold:800,
  palette:{paper:'#FAF5EA',ink:'#4A3525',wood:'#D6B892',edge:'#B99165',ivory:'#FFFDF8',light:'#CBE4EE',deep:'#9EC9DC',amber:'#E8B84B',sage:'#7E9F72',zero:'#E8EEF0'},
  sounds:{pick:['triangle',70,.13,480],place:['sine',120,.18,260,520],rotate:['triangle',85,.12,420,560],bump:['triangle',140,.14,200,150],duck:['sine',130,.12,880,1175,988],match:['sine',150,.13,659,880],reset:['sine',260,.14,440,330,220],otter:['triangle',120,.12,600,900]}
};
// 2. PRESETS — difficulty parameters, no progression gates
const PRESETS=[
 {name:'簡單',size:4,fleet:[2,1,1],pins:3,water:1},
 {name:'普通',size:5,fleet:[3,2,1,1],pins:0,water:0},
 {name:'困難',size:5,fleet:[3,2,2,1],pins:0,water:0}
];
// 3. ENGINE
const ENGINE=(()=>{
 const cache={},bit=(r,c,n)=>1<<(r*n+c),inside=(r,c,n)=>r>=0&&r<n&&c>=0&&c<n;
 function getShipMask(r,c,len,dir,n){
   let m=0;
   for(let i=0;i<len;i++){
     let a=r+(dir==='V'?i:0),b=c+(dir==='H'?i:0);
     if(!inside(a,b,n))return 0;
     m|=bit(a,b,n);
   }return m;
 }
 function cells(m,n){let out=[];for(let i=0;i<n*n;i++)if(m&(1<<i))out.push([Math.floor(i/n),i%n]);return out}
 function getHaloMask(m,n){
   let h=0;for(const [r,c] of cells(m,n))
   for(let a=r-1;a<=r+1;a++)for(let b=c-1;b<=c+1;b++)if(inside(a,b,n))h|=bit(a,b,n);
   return h&~m;
 }
 function isPlacementLegal(m,o,n){return !!m&&!(m&(o|getHaloMask(o,n)))}
 function piece(r,c,len,dir,n){let mask=getShipMask(r,c,len,dir,n);return {r,c,len,dir,mask,halo:getHaloMask(mask,n),xy:cells(mask,n)}}
 function union(ships){return ships.reduce((a,s)=>a|(s?.mask||0),0)}
 function computeQuotas(ships,n){
   let rowClues=Array(n).fill(0),colClues=rowClues.slice();
   for(let s of ships)if(s)for(let [r,c] of (s.xy||cells(getShipMask(s.r,s.c,s.len,s.dir,n),n))){rowClues[r]++;colClues[c]++}
   return {rowClues,colClues};
 }
 function candidates(n,len){
   const k=n*10+len;if(cache[k])return cache[k];
   const list=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(let d of len===1?['H']:['H','V']){
     let s=piece(r,c,len,d,n);if(s.mask)list.push(s);
   }return cache[k]=list;
 }
 function maskOf(points,n){return (points||[]).reduce((m,[r,c])=>m|bit(r,c,n),0)}
 function search(p,limit=2){
   const {size:n,fleet}=p,rows=p.rowClues.slice(),cols=p.colClues.slice(),must=maskOf(p.shipHints,n),water=maskOf(p.waterHints,n),results=[],path=[];
   function visit(i,occupied,blocked,prev){
     if(i===fleet.length){
       if((occupied&must)===must&&rows.every(x=>x===0)&&cols.every(x=>x===0))results.push(path.slice());return;
     }
     const list=candidates(n,fleet[i]);
     for(let j=i>0&&fleet[i]===fleet[i-1]?prev+1:0;j<list.length;j++){
       let s=list[j];if(s.mask&blocked||s.halo&must)continue;
       if(rows[s.r]<(s.dir==='H'?s.len:1)||cols[s.c]<(s.dir==='V'?s.len:1)||s.xy.some(([r,c])=>!rows[r]||!cols[c]))continue;
       for(const [r,c] of s.xy){rows[r]--;cols[c]--}
       path[i]=s;visit(i+1,occupied|s.mask,blocked|s.mask|s.halo,j);
       for(const [r,c] of s.xy){rows[r]++;cols[c]++}
       if(results.length>=limit)return;
     }
   }
   visit(0,0,water,-1);return results;
 }
 const solveCount=(p,limit=2)=>search(p,limit).length;
 function canonical(m,n){
   let variants=Array(8).fill(0);
   for(let [r,c] of cells(m,n))for(let j=0;j<4;j++){
     variants[j]|=bit(r,c,n);variants[j+4]|=bit(r,n-1-c,n);[r,c]=[c,n-1-r];
   }return n+':'+Math.min(...variants);
 }
 function shuffle(a,rng){a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function generate(params,recent=[],rng=Math.random){
   const {size:n,fleet,pins,water}=params;
   for(let attempt=0;attempt<1500;attempt++){
     let ships=[],blocked=0;
     for(const len of fleet){
       let options=candidates(n,len).filter(s=>!(s.mask&blocked));if(!options.length)break;
       let s=options[Math.floor(rng()*options.length)];ships.push(s);blocked|=s.mask|s.halo;
     }
     if(ships.length!==fleet.length)continue;
     let m=union(ships),key=canonical(m,n);if(recent.includes(key))continue;
     let q=computeQuotas(ships,n);
     if(params===PRESETS[2]&&attempt<150&&[...q.rowClues,...q.colClues].includes(0))continue;
     let p={...params,...q,key,solution:ships,shipHints:shuffle(cells(m,n),rng).slice(0,pins),waterHints:shuffle(cells(~m,n),rng).slice(0,water)};
     if(solveCount(p)===1)return p;
   }return generate(params,recent.slice(-1),Math.random);
 }
 function first(){
   let p={...PRESETS[1],rowClues:[2,2,1,1,1],colClues:[3,1,0,2,1],shipHints:[],waterHints:[]};
   let a=search(p);if(a.length!==1)return generate(PRESETS[1]);
   p.solution=a[0];p.key=canonical(union(p.solution),5);return p;
 }
 return {piece,union,bit,cells,inside,maskOf,getShipMask,getHaloMask,computeQuotas,isPlacementLegal,solveCount,generate,first,canonical,search};
})();
// 4. AUDIO
const AUDIO=(()=>{
 let ctx,muted=false;
 function unlock(){try{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}}
 function tone([type,ms,v,...notes],delay=0){
   if(!ctx||muted)return;
   const t=ctx.currentTime+delay,d=ms/1000,o=ctx.createOscillator(),g=ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(notes[0],t);
   notes.slice(1).forEach((f,i)=>o.frequency.exponentialRampToValueAtTime(f,t+d*(i+1)/(notes.length-1)));
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.01);
 }
 function play(k){if(k==='win')[523.25,659.25,784,1046.5].forEach((f,i)=>tone(['triangle',220,.18,f],.11*i));else tone(CONFIG.sounds[k])}
 return {unlock,play,toggle(){muted=!muted;play('place')},get muted(){return muted}};
})();
// 5. RENDERER
const RENDERER=(()=>{
 const el=id=>document.getElementById(id),svg=el('scene'),put=(id,markup)=>el(id).innerHTML=markup;
 const X=545,Y=183,W=510,CX=X+W/2,CY=Y+W/2;
 let portrait=false;
 const use=(id,x=0,y=0,s=1,a=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
 const txt=(x,y,size,value,attr='')=>`<text x="${x}" y="${y}" font-size="${size}" ${attr}>${value}</text>`;
 const rect=(x,y,w,h,r,fill,attr='stroke="none"')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attr}/>`;
 const group=(x,y,inner,attr='')=>`<g transform="translate(${x} ${y})" ${attr}>${inner}</g>`;
 const button=(name,x,y,w,h,label,inside,attr='')=>group(x,y,rect(-w/2-14,-h/2-14,w+28,h+28,12,'transparent')+`<g class="lift">${inside}</g>`,`data-action="${name}" aria-label="${label}" tabindex="0" role="button" ${attr}`);
 function plank(w,h,r=20,fill='url(#wood)',decor=true){
   const box=(inset,dy,color,attr)=>rect(-w/2+inset,-h/2+inset+dy,w-2*inset,h-2*inset,r-inset,color,attr);
   return `<g class="shadow">${box(0,5,'#b97944','stroke-width="3.5"')}${box(0,0,fill,'stroke-width="3.5"')}${decor?box(2,0,'url(#grainWood)','opacity=".52" stroke="none"'):''}${box(5,0,'none','stroke="#fff4cc" stroke-width="3" opacity=".65"')}</g>`;
 }
 function banner(s){
   const p=s.puzzle;
   const ribbon='M-164 -46Q0 -74 164 -46Q177 -45 176 -32L167 41Q2 18 -167 41L-176 -32Q-177 -45 -164 -46Z';
   let tails=[1,-1].map(k=>`<g transform="scale(${k} 1)"><path d="M147 -22L205 -14Q214 -12 208 -3L184 26L199 59Q202 68 192 66L119 54L121 18Z" fill="url(#wood)"/><path d="M179 -7L199 -6L174 25L188 55L139 48" fill="none" stroke="#a26637" stroke-width="3"/><path d="M167 41L120 54L123 28Z" fill="#9c582e"/></g>`).join('');
   put('banner',group(231,106,`<g class="cut" stroke-width="4.3">${tails}
   ${rect(-118,10,236,86,23,'url(#tan)','stroke-width="4"')}${rect(-111,20,222,69,17,'none','stroke="#cd944e" stroke-width="2"')}
   <path d="${ribbon}" fill="url(#wood)"/><path d="${ribbon}" stroke="none" fill="url(#grainWood)" opacity=".78"/>
   <path d="M-164 25L-170 -30Q-170 -39 -158 -40Q0 -65 157 -40Q170 -39 169 -30L163 25" fill="none" stroke="#fff1be" stroke-width="4" opacity=".85"/>
   ${[-1,1].map(k=>use('nail',k*156,-25,.84)+use('nail',k*151,24,.84)).join('')}
   </g>${[...'澡盆小船隊'].map((t,i)=>txt(56*(i-2),12+2*(i-2)**2,54,t,`style="fill:#fff8df;stroke:#65391c;stroke-width:9;paint-order:stroke;filter:drop-shadow(0 3px 0 #9e5a2c)" transform="rotate(${(i-2)*3} ${56*(i-2)} 0)"`)).join('')}
   ${txt(0,75,28,p.size+' × '+p.size+' 澡盆')}`));
 }
 function modes(s){
   const p=PRESETS[s.mode],w=portrait?280:262,h=portrait?73:80;
   let stars=Array.from({length:s.mode+1},(_,j)=>use('star',(portrait?-70:-54)+(j-s.mode/2)*(portrait?27:35),-1,portrait?.60:.79)).join('');
   let out=button('diff',portrait?118:222,portrait?240:342,w,h,'目前難度'+p.name+'，點一下選擇難度',plank(w,h,32,'url(#teal)',false)+stars+txt(portrait?70:55,11,portrait?29:32,p.name,'fill="#fffdf0" style="filter:drop-shadow(0 2px 0 #337669)"'));
   const shuffle=`<g transform="translate(-65 0)" fill="none" stroke-width="5" stroke="currentColor"><path d="M-21 -12Q-10 -12 0 0T21 12M-21 12Q-13 12 -8 7M8 -7Q14 -13 21 -12M13 -20L22 -12L13 -4M13 4L22 12L13 20"/></g>`;
   out+=button('new',portrait?763:222,portrait?240:713,portrait?193:233,74,'換一題',plank(portrait?193:233,74,30,s.won?'url(#teal)':'url(#wood)')+`<g color="${s.won?'#fff':'#59361f'}">${shuffle}${txt(24,10,29,'換一題','fill="currentColor"')}</g>`);
   put('modes',out);
 }
 function tools(){
   const icons=[
   txt(0,21,65,'?','class="n" color="#59351f"'),
   '<path d="M-19 3A22 22 0 1 0 -2 -22H-13M-4 -32L-16 -22L-4 -12" stroke-width="8" fill="none"/>',
   '<path d="M-28 -10H-16L0 -23V23L-16 10H-28Z" fill="#613b24" stroke-width="4"/><path d="'+(AUDIO.muted?'M10 -11L30 11M30 -11L10 11':'M11 -11Q22 0 11 11M21 -20Q41 0 21 20')+'" fill="none" stroke-width="6"/>'];
   put('tools',icons.map((icon,i)=>{
     let label=['提示','重置',AUDIO.muted?'靜音':'音效'][i];
     return button(['hint','reset','sound'][i],1213+135*i,88,102,108,label+(i===1?'，按住零點八秒':''),`<g class="cut">
     <circle r="51" fill="url(#wood)" stroke-width="3.7"/><circle r="46" fill="none" stroke="#ffe8ab" stroke-width="3"/><circle r="40" fill="url(#tan)" stroke-width="2.8"/>
     ${use('nail',-24,-24,.54)}${use('nail',24,24,.54)}${icon}</g>
     ${i===1?'<circle id="holdRing" r="53" stroke="#ffa620" stroke-width="8" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)"/>':''}
     ${txt(0,97,27,label)}${i===1?txt(0,122,18,'按住 0.8 秒','fill="#886044"'):''}${rect(-48,48,96,72,0,'transparent')}`)
   }).join(''));
 }
 function decor(){
   let out='';
   for(const [x,y,r] of [[54,253,1.35],[87,224,.48],[377,646,1.26],[402,610,.56],[69,815,.65],[98,833,1.49],[343,807,.57],[366,835,.97],[1516,387,1.62],[1551,342,.6],[1175,454,.8],[1192,421,.35],[1516,781,1.62],[1549,727,.7],[1203,832,.68],[1449,853,.62],[1142,66,.52],[387,281,.66],[41,585,.48]]){
   out+=group(x,y,`<circle r="${20*r+1}" fill="#d8f5f2" stroke="#a3cad4" stroke-width="2.6"/>${use('bubble',0,0,r)}`,'opacity=".67"');
   }
   for(const [x,y,z] of [[335,242,.8],[55,777,.7],[370,389,.53],[1522,523,.9],[1166,664,.61],[1435,757,.57],[314,856,.55],[79,641,.54],[1174,796,.84]])out+=group(x,y,`<g class="shine">${use('spark',0,0,z)}</g>`);
   put('decor',portrait?'':out);
 }
 function tub(s){
   const n=s.puzzle.size,d=W/n;
   let out=group(CX,CY,plank(594,594,62)+rect(-282,-282,564,564,51,'none','stroke="#9e602f" opacity=".54" stroke-width="2"')+rect(-272,-272,544,544,42,'#a86d42','stroke-width="3"')+rect(-271,-266,542,539,41,'#e7f5ed','stroke-width="2.4"')+rect(-264,-261,528,527,38,'#cbe4ee','stroke="white" stroke-width="3"')+[-1,1].map(k=>[-1,1].map(j=>use('nail',k*270,j*270,1.07)).join('')).join(''));
   out+=`<clipPath id="pool"><rect x="${X}" y="${Y}" width="510" height="510" rx="31"/></clipPath><g clip-path="url(#pool)">${rect(X,Y,W,W,31,'url(#water)')}
   <path d="M530 286Q635 159 805 252T1100 201V326Q959 416 816 354T528 382ZM510 622Q591 491 786 556T1111 481V612Q976 699 779 628T510 702Z" fill="#efffff" opacity=".15" stroke="none"/>`;
   for(let i=0;i<n;i++){
     if(!s.puzzle.rowClues[i])out+=rect(X,Y+i*d,W,d,0,'url(#zero)');
     if(!s.puzzle.colClues[i])out+=rect(X+i*d,Y,d,W,0,'url(#zero)');
     if(i)out+=`<path d="M${X+i*d} ${Y}v510M${X} ${Y+i*d}h510" stroke="#5594ab" stroke-width="3" opacity=".61"/>`;
   }
   for(let i=0;i<n*n;i++){
     let r=Math.floor(i/n),c=i%n,k=(i*31+r*13+9)%17;
     let x=X+d*(c+.5)+(k-8)*2,y=Y+d*(r+.5)+(k%6-2)*9;
     if(k%3===0)out+=group(x,y,use('wavelet',0,0,.7+k/42),'opacity=".47"');
     else if(k%3===1)out+=group(x,y,use('bubble',-15,9,.22)+use('bubble',-3,-2,.44)+use('bubble',11,-13,.15),'opacity=".62"');
   }
   out+=`<path d="M561 332V233Q561 199 589 199H640M1040 572V643Q1040 679 1004 679H966" stroke="#ecffff" opacity=".28" stroke-width="8" fill="none"/>${use('bubble',578,659,.65)}${use('bubble',602,669,.28)}${use('bubble',1024,215,.71)}${use('bubble',1001,203,.35)}</g>${rect(X,Y,W,W,31,'none','stroke="#54879c" stroke-width="4"')}`;
   put('tub',out+rect(X-14,Y-14,W+28,W+28,35,'transparent','data-action="grid" aria-label="澡盆"'));
 }

 function drop(x,y,q,a,side){
   const zero=q===0,done=q===a&&!zero,over=a>q;
   let color=over?'url(#red)':zero?'#e8eff1':done?'url(#blue)':'url(#gold)';
   const arrow=side?'M20 -8H52V-20L76 0L52 20V8H20Z':'M-8 20V54H-20L0 78L20 54H8V20Z';
   const shape='M-6 -43Q0 -49 6 -43C19 -31 37 -9 37 8A37 36 0 1 1 -37 8Q-37 -9 -6 -43Z';
   return group(x,y,`<g class="shadow" stroke="${zero?'#9e886f':'#86552c'}" stroke-width="2.8"><path d="${arrow}" fill="${zero?'#f6eee0':'#f9deb0'}"/>
    <path d="${shape}" fill="#ffedc8"/><path d="${shape}" transform="scale(.837)" fill="${color}" stroke="${zero?'#98b1b9':done?'#51859a':'#a96522'}" stroke-width="3.5"/>
    <path d="M-21 1Q-20 -8 -8 -20" fill="none" stroke="#fff" opacity=".7" stroke-width="5"/>
    <path d="M8 29Q21 25 23 14" fill="none" stroke="#fff4c9" opacity=".61" stroke-width="3"/>
    ${txt(0,22,39,q,'class="n" color="#5b381d"')}${done?use('check',25,-24,.98):''}</g>`);
 }
 function clues(s){
   const p=s.puzzle,d=W/p.size,q=ENGINE.computeQuotas(s.placed,p.size);
   put('clues',p.rowClues.map((v,i)=>drop(X-103,Y+d*(i+.5),v,q.rowClues[i],true)+drop(X+d*(i+.5),Y-109,p.colClues[i],q.colClues[i],false)).join(''));
 }
 const shipName=['','小鴨','帆船','小渡輪'];
 function model(len,dir,d,small=false){
   const name=['','duck','sail','ferry'][len];
   let w=small?[0,98,146,184][len]:d*len-12,h=small?[0,98,86,83][len]:d-13;
   return `<g transform="rotate(${dir==='V'?(small?-90:-90):0}) scale(${w/[1,100,164,210][len]} ${h/[1,100,90,92][len]})"><use href="#${name}"/></g>`;
 }
 const box=(s,t)=>{
   const d=W/s.puzzle.size,w=d*(t.dir==='H'?t.len:1),h=d*(t.dir==='V'?t.len:1);
   return {x:X+t.c*d,y:Y+t.r*d,w,h,d};
 };
 function ring(x,y,d){
   let out='';for(let i=0;i<16;i++){
     let a=i*Math.PI/8,bx=x+Math.cos(a)*d*.355,by=y+Math.sin(a)*d*.355,scale=[.29,.14,.21,.14][i%4]*d/92;
     out+='<circle fill="#fff" opacity=".31" stroke="none" cx="'+bx+'" cy="'+by+'" r="'+(scale*20)+'"/>'+use('bubble',bx,by,scale);
   }return out;
 }
 function marks(s){
   let n=s.puzzle.size,d=W/n,m=ENGINE.union(s.placed),halo=ENGINE.getHaloMask(m,n),out='';
   for(let [r,c] of ENGINE.cells(halo,n))out+=ring(X+d*(c+.5),Y+d*(r+.5),d);
   for(let [r,c] of s.puzzle.shipHints)if(!(m&ENGINE.bit(r,c,n)))out+=group(X+d*(c+.5),Y+d*(r+.5),use('star',0,0,.88),'class="pulse"');
   for(let [r,c] of s.puzzle.waterHints)out+=group(X+d*(c+.5),Y+d*(r+.5),use('bubble',0,0,1.42)+use('wavelet',0,4,.55)+use('bubble',23,-18,.5));
   put('marks',out);el('marks').style.pointerEvents='none';
 }
 function ships(s){
   put('ships',s.placed.map((t,i)=>{
     if(!t)return '';let {x,y,w,h,d}=box(s,t);
     return group(x+w/2,y+h/2,rect(-w/2-12,-h/2-12,w+24,h+24,14,'transparent')+`<g class="${s.won?'bob':''}"><g class="cut">${model(t.len,t.dir,d)}</g></g>`,`id="ship${i}" data-action="ship${i}" role="button" tabindex="0" aria-label="${shipName[t.len]}，${t.len} 格"`);
   }).join(''));
 }
 function tray(s){
   let four=s.puzzle.fleet.length===4;
   let out=`<g class="shadow" stroke-width="4"><path d="M-389 19L-359 -37Q-356 -44 -347 -44H347Q356 -44 359 -37L389 19V50Q389 64 376 64H-376Q-389 64 -389 50Z" fill="url(#wood)"/>
   <path d="M-370 28L-341 -28H341L370 28Z" fill="#b17543"/>
   <path d="M-370 28L-335 -8H335L370 28Z" fill="url(#tan)" stroke="#9a6438"/>
   <path d="M-388 30H388V51Q388 64 375 64H-375Q-388 64 -388 51Z" fill="url(#wood)"/>
   ${rect(-385,34,770,28,6,'url(#grainWood)')}<path d="M-379 35H379" stroke="#ffdfa6" stroke-width="4"/>${use('nail',-370,47,.95)}${use('nail',370,47,.95)}</g>`;
   const slots=four?[-246,-42,139,285]:[-224,0,224];
   s.puzzle.fleet.forEach((len,i)=>{
     let x=slots[i],w=four?[211,184,153,123][i]:190,sel=s.selected===i,used=s.placed[i],vert=s.dirs[i]==='V';
     let art=model(len,'H',90,true);
     if(vert&&!used)art=`<g transform="scale(${len===3?.57:.69}) rotate(-90)">${art}</g>`;
     if(sel)out+=rect(x-w/2,-65,w,104,26,'#ffef9a','stroke="#f4ad31" stroke-width="4" opacity=".88"');
     out+=button('slot'+i,x,-14,w-28,87,shipName[len]+'，'+len+' 格'+(used?'，已放置':''),`<g opacity="${used?.67:1}" class="cut">${art}</g>${used?use('check',w*.32,36,1.05):''}`,`id="slot${i}" aria-pressed="${sel}"`);
     for(let a=0;a<len;a++)out+=`<circle cx="${x+16*(a-(len-1)/2)}" cy="47" r="5" fill="${used?'#6fa963':'#fff1cd'}" stroke="#88532e" stroke-width="2" pointer-events="none"/>`;
     if(len>1&&!used)out+=button('turn'+i,x+w/2-18,-50,34,34,'旋轉'+shipName[len],`<g class="shadow"><circle r="21" fill="${sel?'#ffdb77':'#fff2ca'}" stroke-width="2.7"/><g color="#774326">${use('turn',0,0,.65)}</g></g>`);
   });
   put('dock',group(800,820,out));
 }
 function talk(s){
   let lines=s.message;
   if(!lines)lines=s.won?['太棒了！小船都到齊了！','一起再玩一題吧！']:s.mode===0?['把船放在星星上，','大泡泡要留給水喔！']:['看水滴裡的數字，','船和船不能碰在一起喔！'];
   let art=`<g class="shadow"><path d="M-141 -57H141Q176 -57 176 -19V22Q176 57 141 57${portrait?"H-141Q-176 57 -176 23Q-200 27 -218 39Q-211 15 -176 -7V-23":"H-87Q-96 78 -117 85Q-110 68 -115 57H-141Q-176 57 -176 23V-23"}Q-176 -57 -141 -57Z" fill="#fffaf0" stroke="#a57446" stroke-width="3.6"/>
   ${lines.map((l,i)=>txt(0,-9+39*i,Math.min(27,321/l.length),l)).join('')}</g>`;
   put('talk',button('help',1339,298,351,106,'玩法說明',art));
   let count=s.placed.filter(Boolean).length;
   put('status',group(1339,771,plank(221,62,18,s.won?'url(#teal)':'url(#tan)')+txt(0,10,28,'已放 '+count+' / '+s.puzzle.fleet.length+' 艘',s.won?'fill="white"':'')));
 }
 function highlight(s,t,style){
   let {x,y,w,h}=box(s,t);
   let [fill,line]=style==='hint'?['#fff8a2','#e49318']:style==='ok'?['#cbffbb','#3c985a']:['#ffab93','#d15e44'];
   return rect(x+5,y+5,w-10,h-10,16,fill,`fill-opacity=".45" stroke="${line}" stroke-width="5" stroke-dasharray="12 9"`);
 }
 function hint(s,t){
   put('guidance',t?`<g class="pulse">${highlight(s,t,'hint')}</g>`:'');
 }
 function preview(s,t,ok){put('preview',t?highlight(s,t,ok?'ok':'no'):'')}
 function ghost(s,id,x,y){
   let l=s.puzzle.fleet[id];
   put('ghost',group(x,y,model(l,s.dirs[id],W/s.puzzle.size),'opacity=".84" class="shadow"'));
 }
 function help(){
   let content=plank(726,610,39,'#fff8e6',false)+txt(0,-234,39,'怎麼玩？');
   content+=button('close',301,-246,61,61,'關閉說明','<circle r="30" fill="url(#wood)"/><path d="M-10 -10L10 10M10 -10L-10 10" stroke-width="6"/>');
   for(let i=0;i<3;i++){
     let row=rect(-101,-52,202,104,18,'#b2e1ea','stroke="#6b9fb5"');
     if(i===0)row+='<path d="M-34 -52V52M34 -52V52" stroke="#6b9fb5"/>'+use('sail',-33,0,.7)+use('check',76,29,1.2)+txt(66,4,39,'2');
     if(i===1)row+=use('duck',-41,-4,.85)+ring(36,0,72);
     if(i===2)row+=use('ferry',-30,0,.57)+group(63,0,use('turn',0,0,1.18),'color="#59432e"');
     const lines=[['水滴數字是這一排','或這一直行要放的格數。'],['船和船要隔一格，','連斜角也不能碰喔！'],['點長船就能轉向，','拖回木盤就能收起來。']][i];
     content+=group(-206,-143+i*140,row)+group(109,-143+i*140,txt(0,-6,26,lines[0])+txt(0,30,26,lines[1]));
   }
   content+=use('star',-272,245,.72)+txt(13,254,23,'星星格要放船，大泡泡和斜紋格要空著。');
   put('modal',rect(-1600,-1600,5000,5000,0,'#442817','opacity=".4" stroke="none" data-action="close"')+group(portrait?450:800,portrait?735:450,content));
 }
 function draw(s,all=false){
   if(all){decor();banner(s);tub(s);tools()}
   modes(s);marks(s);clues(s);ships(s);tray(s);talk(s);hint(s,s.hint);
 }
 function layout(s){
   portrait=innerWidth/innerHeight<1.06;
   const w=portrait?900:1600,h=portrait?1490:900,k=Math.min(innerWidth/w,innerHeight/h);
   svg.style.width=w*k+'px';svg.style.height=h*k+'px';
   svg.setAttribute('viewBox','0 0 '+w+' '+h);
   for(let [id,t] of Object.entries({banner:'translate(7 -10) scale(.91)',tools:'translate(-716 -15) scale(.995)',playfield:'translate(-352 267) scale(1.10)',dock:'translate(-414 284) scale(1.08)',captain:'translate(180 1366) scale(.63)',talk:'translate(-940 990) scale(1.15)',status:'translate(-850 597) scale(1.09)'})){
     if(portrait)el(id).setAttribute('transform',t);
     else if(id==='captain')el(id).setAttribute('transform','translate(1338 549) scale(1.04)');
     else el(id).removeAttribute('transform');
   }
   draw(s,true);if(s.help)help();
 }
 function point(e,id){
   const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
   let v=pt.matrixTransform(svg.getScreenCTM().inverse());
   return id?v.matrixTransform(el(id).getCTM().inverse().multiply(svg.getCTM())):v;
 }
 return {X,Y,W,el,svg,put,use,group,model,draw,talk,tools,tray,hint,ghost,preview,layout,point,help,shipName,get portrait(){return portrait}};
})();

// 6. INPUT
const INPUT=(()=>{
 const R=RENDERER;let act=null;
 const state=()=>GAME.state;
 function clear(){
   if(act){clearTimeout(act.timer);cancelAnimationFrame(act.frame)}
   const ring=R.el('holdRing');if(ring)ring.setAttribute('stroke-dashoffset',100);
   if(act?.drag){R.put('ghost','');R.preview(state(),null);R.el('ship'+act.id)?.removeAttribute('opacity');R.el('slot'+act.id)?.removeAttribute('opacity')}
   act=null;
 }
 function hold(a){
   const start=performance.now(),ring=R.el('holdRing');
   function tick(){
     if(act!==a||a.fired)return;
     ring.setAttribute('stroke-dashoffset',100*Math.max(0,1-(performance.now()-start)/CONFIG.hold));a.frame=requestAnimationFrame(tick);
   }
   tick();a.timer=setTimeout(()=>{if(act===a){a.fired=true;GAME.reset()}},CONFIG.hold);
 }
 function press(e){
   if(act||e.button!==0||!e.isPrimary)return;
   let key=e.target.closest('[data-action]')?.dataset.action;
   if(!key||(state().help&&key!=='close'))return;
   e.preventDefault();AUDIO.unlock();
   const v=R.point(e,'playfield'),a=act={key,pid:e.pointerId,x:v.x,y:v.y,start:performance.now(),target:e.target.closest('[data-action]')};
   R.svg.setPointerCapture(e.pointerId);
   if(key==='reset')return hold(a);
   if(/^(ship|slot)/.test(key)&&!state().won){
     const i=+key.slice(4),s=state(),t=s.placed[i],d=R.W/s.puzzle.size,len=s.puzzle.fleet[i];
     a.id=i;a.from=key.startsWith('ship');a.dx=a.dy=0;
     if(a.from){
       a.dx=v.x-(R.X+(t.c+(t.dir==='H'?len:1)/2)*d);
       a.dy=v.y-(R.Y+(t.r+(t.dir==='V'?len:1)/2)*d);
     }
     if(len===1)EASTER_EGGS.duck(R.point(e));else AUDIO.play('pick');
   }
 }
 function target(a,v){
   let s=state(),n=s.puzzle.size,d=R.W/n,len=s.puzzle.fleet[a.id],dir=s.dirs[a.id];
   let x=(v.x-a.dx-R.X)/d,y=(v.y-a.dy-R.Y)/d;
   let c=Math.round(x-(dir==='H'?len:1)/2),r=Math.round(y-(dir==='V'?len:1)/2);
   return ENGINE.piece(r,c,len,dir,n);
 }
 function move(e){
   let a=act;if(!a||a.pid!==e.pointerId)return;
   let v=R.point(e,'playfield'),dist=Math.hypot(a.x-v.x,a.y-v.y);
   if(a.key==='reset'&&dist>73)return clear();
   if(a.id===undefined||(!a.drag&&dist<8))return;
   if(!a.drag){a.drag=true;GAME.forgetHint();if(a.from)state().dirs[a.id]=state().placed[a.id].dir;R.el((a.from?'ship':'slot')+a.id)?.setAttribute('opacity',.32)}
   let t=target(a,v),s=state(),over=v.y>R.Y-24&&v.y<R.Y+R.W+24&&v.x>R.X-24&&v.x<R.X+R.W+24;
   R.preview(s,over?t:null,GAME.legal(a.id,t));
   let raw=R.point(e);
   if(R.portrait){raw.x-=a.dx*1.10;raw.y-=a.dy*1.10}else{raw.x-=a.dx;raw.y-=a.dy}
   R.ghost(s,a.id,raw.x,raw.y);
 }
 function click(key){
   if(state().help&&key!=='close')return;
   if(key==='close'){state().help=false;R.put('modal','');return}
   if(key==='help'){state().help=true;R.help();return}
   if(key==='otter')return EASTER_EGGS.otter();
   if(key==='sound'){AUDIO.toggle();R.tools();return}
   if(key==='diff'){if(window.KPBDiffPicker)KPBDiffPicker.open();return}
   if(key==='new'){GAME.newPuzzle(state().mode);return}
   if(key==='hint')return GAME.hint();
   if(state().won)return;
   if(key.startsWith('turn'))return GAME.rotate(+key.slice(4));
   if(key.startsWith('slot'))return GAME.select(+key.slice(4));
   if(key.startsWith('ship'))return GAME.rotate(+key.slice(4));
 }
 function release(e){
   const a=act;if(!a||a.pid!==e.pointerId)return;
   const s=state(),v=R.point(e,'playfield'),dist=Math.hypot(a.x-v.x,a.y-v.y);
   clear();
   if(a.drag){
     let dock=R.point(e,'dock');
     if(a.from&&dock.y>=740&&Math.abs(dock.x-800)<420)return GAME.remove(a.id);
     if(v.y<R.Y-28||v.y>R.Y+R.W+28||v.x<R.X-28||v.x>R.X+R.W+28)return;
     return GAME.place(a.id,target(a,v));
   }
   if(dist>36||a.fired)return;
   if(a.key==='reset'){if(performance.now()-a.start>=CONFIG.hold)GAME.reset();else GAME.say(['想重新擺放嗎？','按住重置 0.8 秒喔！']);return}
   if(s.hint&&s.selected!=null&&!s.won&&(a.key==='grid'||a.key==='ship'+s.selected)&&s.hint.mask!==s.placed[s.selected]?.mask){
     const n=s.puzzle.size,d=R.W/n,r=Math.floor((v.y-R.Y)/d),c=Math.floor((v.x-R.X)/d);
     if(ENGINE.inside(r,c,n)&&(s.hint.mask&ENGINE.bit(r,c,n)))return GAME.place(s.selected,s.hint);
   }
   if(a.key==='grid'&&!s.won){
     let n=s.puzzle.size,d=R.W/n,i=s.selected;
     if(i==null)return GAME.say(['先點木盤上的船，','再點水面放下它吧！']);
     let bound=x=>Math.min(n-1,Math.max(0,Math.floor(x/d)));
     let len=s.puzzle.fleet[i],dir=s.dirs[i],r=bound(v.y-R.Y),c=bound(v.x-R.X);
     if(dir==='H')c=Math.min(c,n-len);else r=Math.min(r,n-len);
     return GAME.place(i,ENGINE.piece(r,c,len,dir,n));
   }
   click(a.key);
 }
 function bind(){
   R.svg.addEventListener('pointerdown',press);R.svg.addEventListener('pointermove',move);
   R.svg.addEventListener('pointerup',release);R.svg.addEventListener('pointercancel',clear);
   R.svg.addEventListener('lostpointercapture',e=>{if(act?.pid===e.pointerId)clear()});
   window.addEventListener('blur',clear);
   window.addEventListener('resize',()=>{clear();R.layout(state())});
   window.addEventListener('contextmenu',e=>e.preventDefault());
   window.addEventListener('keydown',e=>{
     if(e.key==='Escape'){if(state().help)click('close');else GAME.select(null);return}
     if(e.repeat||act||!['Enter',' '].includes(e.key))return;
     const key=e.target.closest('[data-action]')?.dataset.action;
     if(!key)return;e.preventDefault();AUDIO.unlock();
     if(key==='reset'){if(!state().help)hold(act={key,pid:-1})}else click(key);
   });
   window.addEventListener('keyup',()=>{if(act?.pid===-1)clear()});
 }
 return {bind};
})();
// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
 const R=RENDERER;
 let tip=0,winTimer;
 const tips=[['斜角也不能碰喔！','泡泡圈要留空。'],['點一下長船，','就能讓它轉彎囉！'],['水滴裡的數字，','代表這一排要占幾格。'],['想把船收起來嗎？','把它拖回木盤吧！'],['點一下對話框，','就能看玩法圖解！']];
 function bounce(id,cls){let o=R.el(id);if(!o)return;o.classList.remove(cls);void o.getBoundingClientRect();o.classList.add(cls)}
 function otter(){bounce('otter','hop');AUDIO.play('otter');GAME.say(tips[tip++%tips.length])}
 function duck(pt){
   AUDIO.play('duck');
   R.put('effects',R.group(pt.x,pt.y,'<g style="animation:splash .58s both" fill="none" stroke="#fff" stroke-width="3"><ellipse rx="54" ry="38"/><ellipse rx="65" ry="48"/></g>'));
   setTimeout(()=>R.put('effects',''),600);
 }
 function win(){
   AUDIO.play('win');bounce('otter','hop');
   let b='';for(let i=0;i<50;i++)b+=R.group(Math.random()*(R.portrait?900:1600),Math.random()*430+(R.portrait?910:520),`<g style="animation:rise ${2.4+Math.random()*2}s ${Math.random()*1.4}s both">${R.use('bubble',0,0,.43+Math.random()*1.49)}</g>`);
   R.put('float',b);clearTimeout(winTimer);winTimer=setTimeout(()=>R.put('float',''),6200);
 }
 return {otter,duck,win,bounce};
})();
// 8. GAME
const GAME=(()=>{
 const R=RENDERER,s={},recent=[[],[],[]];let tipTimer,hintTimer;
 function say(message,time=3700){
   clearTimeout(tipTimer);s.message=message;R.talk(s);
   if(message&&time)tipTimer=setTimeout(()=>say(null),time);
 }
 function forgetHint(){clearTimeout(hintTimer);s.hint=null;R.hint(s,null)}
 function reset(silent=false){
   clearTimeout(tipTimer);forgetHint();
   Object.assign(s,{placed:s.puzzle.fleet.map(()=>null),dirs:s.puzzle.fleet.map(()=>'H'),selected:null,won:false,help:false,message:null});
   R.put('modal','');R.put('float','');R.draw(s,true);if(!silent)AUDIO.play('reset');
 }
 function newPuzzle(mode,first=false){
   let p=first?ENGINE.first():ENGINE.generate(PRESETS[mode],recent[mode]);
   recent[mode].push(p.key);if(recent[mode].length>16)recent[mode].shift();
   Object.assign(s,{mode,puzzle:p});reset(true);if(!first)AUDIO.play('place');
 }
 function invalid(id,t){
   let p=s.puzzle,n=p.size,m=ENGINE.union(s.placed.map((a,i)=>i===id?null:a));
   if(!t.mask)return ['小船超出澡盆了，','往裡面移一點吧！'];
   if(!ENGINE.isPlacementLegal(t.mask,m,n))return ['泡泡圈要留空，','斜角也不能碰喔！'];
   if(t.mask&ENGINE.maskOf(p.waterHints,n))return ['大泡泡是水，','這格要留空喔！'];
   if(t.xy.some(([r,c])=>!p.rowClues[r]||!p.colClues[c]))return ['水滴數字是 0，','斜紋的地方要留空喔！'];
   return null;
 }
 const legal=(i,t)=>!invalid(i,t);
 function wrong(id,why){
   AUDIO.play('bump');say(why);
   const node=R.el((s.placed[id]?'ship':'slot')+id)?.querySelector('g');
   if(node){node.classList.remove('wiggle');void node.getBoundingClientRect();node.classList.add('wiggle')}
 }
 function counts(){
   let p=s.puzzle,q=ENGINE.computeQuotas(s.placed,p.size);
   let diffs=q.rowClues.concat(q.colClues).map((v,i)=>v-p.rowClues.concat(p.colClues)[i]);
   return {matches:diffs.filter(v=>v===0).length,over:diffs.some(v=>v>0)};
 }
 function place(id,t,rotating=false){
   let why=invalid(id,t);if(why)return wrong(id,why);
   let prev=counts();forgetHint();s.placed[id]=t;s.dirs[id]=t.dir;s.selected=null;
   clearTimeout(tipTimer);s.message=null;
   let now=counts(),p=s.puzzle,full=s.placed.every(Boolean),pins=ENGINE.maskOf(p.shipHints,p.size);
   s.won=full&&now.matches===p.size*2&&(ENGINE.union(s.placed)&pins)===pins;
   R.draw(s);
   if(s.won)return EASTER_EGGS.win();
   AUDIO.play(rotating?'rotate':'place');
   if(now.matches>prev.matches)setTimeout(()=>AUDIO.play('match'),100);
   if(now.over)say(['橘紅色水滴那一排，','船占的格子太多了！']);
   else if(full)say(['還有星星沒被蓋住，','移動小船試試看！']);
 }
 function remove(id){
   s.placed[id]=null;s.selected=null;forgetHint();say(null);R.draw(s);AUDIO.play('place');
 }
 function select(id){
   forgetHint();s.selected=s.selected===id?null:id;R.tray(s);
   if(s.selected==null)say(null);
   else if(s.placed[id])say(['點水面就可以移船，','也可以拖回木盤。']);
   else if(s.puzzle.fleet[id]===1)say(['選好小鴨了，','點一格水面放下牠！']);
   else say(['這艘船要占 '+s.puzzle.fleet[id]+' 格，','點轉向圖示可以轉彎。']);
 }
 function rotate(id){
   const t=s.placed[id],len=s.puzzle.fleet[id];
   if(len===1){if(t)select(id);return}
   let dir=s.dirs[id]==='H'?'V':'H';
   if(t)return place(id,ENGINE.piece(t.r,t.c,len,t.dir==='H'?'V':'H',s.puzzle.size),true);
   forgetHint();s.dirs[id]=dir;s.selected=id;R.tray(s);AUDIO.play('rotate');
   say([dir==='H'?'橫著放，占 '+len+' 格。':'直著放，占 '+len+' 格。',dir==='H'?'點最左邊那一格。':'點最上面那一格。']);
 }
 function hint(){
   if(s.won){s.help=true;R.help();return}
   forgetHint();
   const remaining=s.puzzle.solution.filter(t=>!s.placed.some(v=>v?.mask===t.mask));
   const wrongIds=s.placed.map((t,i)=>t&&!s.puzzle.solution.some(v=>v.mask===t.mask)?i:-1).filter(i=>i>=0);
   let choice;
   for(let t of remaining){
     let i=wrongIds.find(i=>s.puzzle.fleet[i]===t.len)??s.placed.findIndex((v,j)=>!v&&s.puzzle.fleet[j]===t.len);
     if(i>=0&&legal(i,t)){choice={i,t};break}
   }
   if(!choice){
     let i=wrongIds[0];s.selected=i;R.tray(s);s.hint=s.placed[i];R.hint(s,s.hint);
     say(['先把框裡的'+R.shipName[s.hint.len]+'，','拖回木盤再試試！'],5400);
   }else{
     const {i,t}=choice;s.selected=i;s.dirs[i]=t.dir;s.hint=t;R.hint(s,t);R.tray(s);
     say(['把'+R.shipName[t.len]+'放進黃框，','點黃框就可以囉！'],5400);
   }
   AUDIO.play('otter');hintTimer=setTimeout(forgetHint,5500);
 }
 const KEYS=['easy','normal','hard'],store=window.KPBStorage?.('bathtub-fleet');
 function setDiff(key){
   const i=KEYS.indexOf(key);if(i<0||i===s.mode)return;
   store?.set('diff',key);newPuzzle(i);if(window.KPBDiffPicker)KPBDiffPicker.refresh()
 }
 function boot(){
   const saved=KEYS.indexOf(store?.get('diff'));
   newPuzzle(saved>=0?saved:1,saved<0||saved===1);R.layout(s);INPUT.bind();
   if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[s.mode],setDiff})
 }
 return {state:s,boot,newPuzzle,reset,place,legal,select,rotate,hint,forgetHint,say,remove,setDiff};
})();
// 9. SELF_CHECK — independent sample boards, never used as a level list
const SELF_CHECK=(()=>{
 let seed=24683;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let keys=[],pass=0;
 for(let params of PRESETS)for(let i=0;i<10;i++){
   let p=ENGINE.generate(params,keys,rng),q=ENGINE.computeQuotas(p.solution,p.size);
   let ok=!keys.includes(p.key)&&ENGINE.solveCount(p)===1&&String(q.rowClues)===String(p.rowClues)&&String(q.colClues)===String(p.colClues);
   console.assert(ok,'Puzzle check failed',p);if(ok)pass++;keys.push(p.key);
 }
 console.log('SELF_CHECK: '+pass+'/30 OK');return pass;
})();
GAME.boot();
