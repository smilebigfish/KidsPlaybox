'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,MOD=8,rad=z=>MOD*z/2,distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const P=(d,f='none',s='none',w=1.4,e='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+e+'/>';const E=(x,y,rx,ry,f,s='none',w=1.4,e='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+e+'/>';const C=(x,y,r,f,s='none',w=1.4,e='')=>E(x,y,r,r,f,s,w,e);const R=(x,y,w,h,rx,f,s='none',sw=1.4,e='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+e+'/>';const T=(x,y,t,size=20,fill='#6e5137',weight=700,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';const U=(id,tr='')=>'<use href="#'+id+'"'+(tr?' transform="'+tr+'"':'')+'/>';const G=id=>'url(#'+id+')';const grp=(x,y,c,sc=1,a=0,e='')=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+sc+')" '+e+'>'+c+'</g>';
const BW=855,BH=640,OX=21,OY=105,TOOTH=[16,12,8],HUE={16:'#78abd0',12:'#8fbe8b',8:'#efba65'},OUT={16:'#426e91',12:'#567e59',8:'#a77c3f'};
function gearPath(z){
 // Same pitch module everywhere, rounded trapezoidal flanks and 2px root clearance.
 let Rr=rad(z)-6,Ra=rad(z)+3.6,step=TAU/z,pts=[],n=v=>v.toFixed(3),pt=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
 for(let i=0;i<z;i++){let a=i*step;for(let [rr,t] of [[Rr,-.5],[Rr,-.30],[rad(z),-.205],[Ra,-.145],[Ra,.145],[rad(z),.205],[Rr,.30],[Rr,.5]])pts.push(pt(rr,a+t*step))}
 let d='';for(let i=0;i<pts.length;i++){let prev=pts[(i-1+pts.length)%pts.length],b=pts[i],next=pts[(i+1)%pts.length],p1=b.map((v,j)=>v+(prev[j]-v)*.16),p2=b.map((v,j)=>v+(next[j]-v)*.16);d+=(i?'L':'M')+p1.map(n).join(' ')+'Q'+b.map(n).join(' ')+' '+p2.map(n).join(' ')}return d+'Z'
}
const PATHS=Object.fromEntries([8,12,16].map(z=>[z,gearPath(z)]));function pin(x,y,r=5){return C(x,y,r,'#faf5e0','#8e6e4b',1.1)+P('M'+(x-r-4)+' '+y+'H'+(x+r+4)+'M'+x+' '+(y-r-4)+'V'+(y+r+4),'none','#66523c',1.4)}
function gearArt(z,kind='normal',paper=false){let r=rad(z),fill=kind==='driver'?G('driveGear'):kind==='target'?G('woodRim'):G('gear'+z),o=kind==='driver'?'#98534d':kind==='target'?'#a17e56':OUT[z],s=P(PATHS[z],paper?(kind==='driver'?'#f3a093':HUE[z]):fill,o,1.45, paper?'stroke-dasharray="3 2"':'');
 if(!paper)s+=C(0,0,r-9,'none',o,1.1,'opacity=".50"')+C(0,0,r-10.5,'none','#fff9e9',2,'opacity=".65"')+C(0,0,r-14,'none',o,.95,'opacity=".55"')+P('M'+(-r*.62)+' '+(-r*.56)+'Q0 '+(-r*.91)+' '+(r*.57)+' '+(-r*.65),'none','#fff',1.6,'opacity=".45"')+P('M'+(-r*.64)+' '+(r*.53)+'Q0 '+(r*.88)+' '+(r*.61)+' '+(r*.54),'none',o,1.2,'opacity=".5"');
 // Recessed circular face, radiating round drilled decorative holes.
 s+=C(0,0,r*.44,paper?'#fff6e6':G('hubMetal'),o,1.5)+(!paper?C(0,0,r*.34,'none','#b99563',1.1,'opacity=".6"')+P('M'+(-r*.25)+' '+(-r*.23)+'Q0 '+(-r*.34)+' '+(r*.22)+' '+(-r*.25),'none','#fff5cf',1.65,'opacity=".75"'):'');let count=z===8?3:4;
 for(let i=0;i<count;i++){let angle=i*TAU/count,rr=r*.63,cx=Math.cos(angle)*rr,cy=Math.sin(angle)*rr;s+=C(cx,cy,z===8?3.8:5.6,paper?'#fff':G('recess'),o,1.1)+(!paper?C(cx,cy,z===8?1.7:2.25,G('hubMetal'),'#675e52',.6)+P('M'+(cx-1.5)+' '+(cy-.7)+'L'+(cx+1.4)+' '+(cy+.8),'none','#806344',.6):'')}
 s+=paper?pin(0,0):C(0,0,7,G('hubMetal'),'#876a49',1.15)+C(0,0,3.1,'#bc955d','#8c754e',.8)+C(-1.6,-1.8,2.1,'#fff0c7');
 return s}
function crankArt(paper=false){let outline='M0-9C-6-9-9-5-9 0C-9 5-6 9 0 9H30Q34 9 37 11C45 17 58 10 58 0C58-10 45-17 37-11Q34-9 30-9Z';return P(outline,paper?'#f2cb94':G('woodRim'),'#946c45',1.55,paper?'stroke-dasharray="3 2"':'')+(!paper?P('M-3-5H30Q35-5 39-9','none','#f9e6bf',2.1,'opacity=".7"')+C(0,0,6,G('brass'),'#8d6a48',1.3)+C(45,0,9,G('brass'),'#8d6a48',1.3)+C(42,-4,3.3,'#fff4cf'):pin(0,0,3)+pin(45,0,3))}
function bladeArt(paper=false){let s='';for(let i=0;i<4;i++){let c=['#e6a077','#e6ce85','#a8cba0','#83b5d0'][i];s+=grp(0,0,P('M5-5C20-18 30-27 45-28Q51-18 43-9L14 4Z',c,'#8e795c',1.4,paper?'stroke-dasharray="3 2"':'')+P('M12-4L43-20','none','#fff3df',1.25,'opacity=".55"'),1,i*90)}return s+C(0,0,10,G('brass'),'#8e795c',1.6)+(paper?pin(0,0,4):C(-2,-2,3,'#fff3ca'))}
const meshError=(a,b)=>Math.abs(distance(a,b)-rad(a.teeth)-rad(b.teeth));
const near=(a,b)=>meshError(a,b)<.5;
function bfs(gears,root='driver'){
 let m=new Map(gears.map(x=>[x.id,x])),rootG=m.get(root);if(!rootG)return{ratio:{},phase:{},conflict:[],driverConflict:false,powered:false};let ratio={},phase={},conflict=new Set(),edges=[],driverConflict=false,visited=new Set(),component={};
 for(let i=0;i<gears.length;i++)for(let j=i+1;j<gears.length;j++)if(near(gears[i],gears[j]))edges.push([gears[i].id,gears[j].id]);
 for(let head of [root,...gears.map(g=>g.id)]){if(visited.has(head))continue;let q=[head],vel={[head]:1};phase[head]=0;visited.add(head);component[head]=head;let bad=new Set();
 while(q.length){let id=q.shift(),a=m.get(id);for(let e of edges){let k=e[0]===id?e[1]:e[1]===id?e[0]:null;if(k===null)continue;let b=m.get(k),v=-vel[id]*a.teeth/b.teeth,phi=Math.atan2(b.y-a.y,b.x-a.x),p=phi+Math.PI-Math.PI/b.teeth+a.teeth*(phi-phase[id])/b.teeth;
 if(!visited.has(k)){vel[k]=v;phase[k]=p;visited.add(k);component[k]=head;q.push(k)}
 else if(Math.abs(vel[k]-v)>1e-7){bad.add(id);bad.add(k)}
 else {let diff=(p-phase[k])*b.teeth;if(Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))>.045){bad.add(id);bad.add(k)}}}}
 for(let x of bad)conflict.add(x);if(head===root){ratio=vel;driverConflict=bad.size>0}
 }
 return {ratio,phase,conflict:[...conflict],driverConflict,powered:ratio.target!==undefined&&!driverConflict,edges,component}
}
function bound(g){let r=rad(g.teeth)+7;return g.x>=r+5&&g.x<=BW-r-5&&g.y>=r+5&&g.y<=BH-r-5}
function obstacleClear(g,obs){return obs.every(o=>distance(g,o)>=rad(g.teeth)+o.r+8)}
function validBoard(arr,obs){
 for(let g of arr)if(!bound(g)||!obstacleClear(g,obs))return false;
 for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++)if(distance(arr[i],arr[j])<rad(arr[i].teeth)+rad(arr[j].teeth)-.45)return false;
 return true
}
function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
const DIFFS={easy:{i:0},normal:{i:10},hard:{i:27}};
function tierIndex(diff){return diff==='hard'?25+Math.floor(Math.random()*5):diff==='normal'?8+Math.floor(Math.random()*7):Math.floor(Math.random()*5)}
function generateLevel(i){
 let random=rng((Math.random()*0xffffffff)>>>0),n=i<5?1+(i%2):i<15?2+(i%2):i<25?3+(i%3):4+(i%2),solution,driver,target,obs=[];
 for(let attempt=0;attempt<200;attempt++){
  let z=[16,...Array.from({length:n},(_,j)=>i<5?[12,8,16][(i+j)%3]:[8,12,16][Math.floor(random()*3)]),i%3===0?12:8];
  let types=[[-.65,.65,0],[0,-.9,-.9,0,.9,.9],[0,0,.9,.9,0,-.9],[-.9,0,.9,0,-.9,0],[1.12,.3,-.6,-.6,.3,1.12],[0,1.1,1.1,0,-.85,-.85]],pattern=types[(i+attempt)%types.length],base=i<15?(i%4===0?Math.PI/3:i%4===1?-.45:0):(i%5===0?.55:i%5===1?-.55:0),angles=Array.from({length:n+1},(_,j)=>i<5?(i===3?Math.PI/2:0):base+pattern[j%pattern.length]+(random()-.5)*.08);

  if(i===3){driver={id:'driver',x:390,y:130,teeth:16}}else driver={id:'driver',x:90+Math.floor(random()*20),y:BH/2+(random()-.5)*90,teeth:16};
  let chain=[driver];for(let j=1;j<z.length;j++){let a=chain.at(-1),d=rad(a.teeth)+rad(z[j]),ang=angles[j-1];chain.push({id:j===z.length-1?'target':'g'+j,x:a.x+d*Math.cos(ang),y:a.y+d*Math.sin(ang),teeth:z[j]})}
  let xmin=Math.min(...chain.map(g=>g.x-rad(g.teeth))),xmax=Math.max(...chain.map(g=>g.x+rad(g.teeth))),ymin=Math.min(...chain.map(g=>g.y-rad(g.teeth))),ymax=Math.max(...chain.map(g=>g.y+rad(g.teeth)));let sx=BW/2-(xmin+xmax)/2,sy=BH/2-(ymin+ymax)/2;chain.forEach(g=>{g.x+=sx;g.y+=sy});if(!validBoard(chain,[]))continue;let check=bfs(chain);if(!check.powered||check.edges.length!==chain.length-1)continue;
  solution=chain.slice(1,-1);target=chain.at(-1);let count=i<5?0:i<15?1:i<25?2:3;
  for(let k=0;k<count;k++){
   let candidates=[];for(let j=0;j<260;j++){let t=.15+random()*.7,ax=driver.x+(target.x-driver.x)*t,ay=driver.y+(target.y-driver.y)*t,baseG=chain[Math.floor(random()*chain.length)],ob=j<70?{x:ax+(random()-.5)*40,y:ay+(random()-.5)*40,r:17+random()*7}:j<210?{x:baseG.x+(random()-.5)*250,y:baseG.y+(random()-.5)*230,r:17+random()*7}:{x:45+random()*(BW-90),y:55+random()*(BH-110),r:17+random()*7};
    if(ob.x-ob.r<12||ob.x+ob.r>BW-12||ob.y-ob.r<12||ob.y+ob.r>BH-12)continue;
    let gap=Math.min(...chain.map(g=>distance(g,ob)-rad(g.teeth)-ob.r));
    if(gap>15&&obs.every(o=>distance(o,ob)>o.r+ob.r+18)){let dd=Math.hypot(ob.x-ax,ob.y-ay);candidates.push({ob,score:gap+(j<70?-40:0)+dd*.15})}
   }candidates.sort((a,b)=>a.score-b.score);if(candidates.length)obs.push(candidates[0].ob)
  }

  if(obs.length===count)break;solution=null;obs=[];
 }
 if(!solution)throw Error('no solved level '+i);
 let all=[driver,...solution,target],b=bfs(all);return {driver,target,solution,obstacles:obs,direction:i>=7?Math.sign(b.ratio.target):0,inventory:TOOTH.map(z=>solution.filter(g=>g.teeth===z).length+(i<25?2:1))}
}
const store=typeof KPBStorage==='function'?KPBStorage('gear-linkage-machine'):null;let saved={};try{saved=JSON.parse(store&&store.get('gear.v1'))||{}}catch{}
let diff=['easy','normal','hard'].includes(saved.diff)?saved.diff:'easy';const boards=saved.boards&&typeof saved.boards==='object'?saved.boards:{};
function validLevel(l){if(!l||!l.driver||!l.target||!Array.isArray(l.solution)||!Array.isArray(l.obstacles))return false;let a=[l.driver,...l.solution,l.target],b=bfs(a);return validBoard(a,l.obstacles)&&b.powered&&b.conflict.length===0}
function puzzle(i){if(!validLevel(boards[i]))boards[i]=generateLevel(tierIndex(diff));return boards[i]}
function saveGame(){try{store&&store.set('gear.v1',JSON.stringify({level:state.level,diff,boards}))}catch{}}
function verifyAllLevels(){let errors=[],maxError=0,passed=0;for(let d of Object.keys(DIFFS))for(let k=0;k<8;k++){let l=generateLevel(tierIndex(d)),a=[l.driver,...l.solution,l.target],b=bfs(a),ok=validLevel(l)&&(!l.direction||Math.sign(b.ratio.target)===l.direction);for(let j=1;j<a.length;j++){let e=meshError(a[j-1],a[j]);maxError=Math.max(maxError,e);if(e>=.5)ok=false}if(ok)passed++;else errors.push(d+':'+(k+1))}
 return {passed,failed:errors.length,failedLevels:errors,maxMeshingError:maxError}}
window.verifyAllLevels=verifyAllLevels;window.__LEVEL_CHECK_REPORT__=verifyAllLevels();
const state={mode:'challenge',level:0,auto:false,sound:true,selected:12,gears:[],angle:0,drag:null,win:false,powerTime:0,highlight:false};let audio=null,lastTick=0,id=0,previewOpen=false,raf=0,frameTime=0,drag=null,winTimer=0;
const lev=()=>puzzle(state.level),fixed=()=>state.mode==='challenge'?[lev().driver,lev().target]:[{id:'driver',x:154,y:BH/2,teeth:16}],obstacles=()=>state.mode==='challenge'?lev().obstacles:[],all=()=>[...fixed(),...state.gears];
function syncDiffs(){window.KPBDiffPicker?.refresh()}
function chooseDiff(next){if(!DIFFS[next]||next===diff)return;diff=next;delete boards[state.level+1];syncDiffs();reset(state.level+1)}
function reset(i=state.level){window.clearTimeout(winTimer);state.level=Math.max(0,i|0);state.auto=false;state.gears=[];state.angle=0;state.win=false;state.powerTime=0;state.highlight=false;state.drag=null;drag=null;if(state.mode==='challenge')puzzle(state.level);syncDiffs();saveGame();render()}
function unlock(){if(!state.sound)return;try{let A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A;if(audio?.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tick(f=400,delay=0,vol=.025,dur=.08){if(!state.sound||!audio)return;try{let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.72,t+dur);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur+.01)}catch{}}
function allowed(z){return state.mode==='free'||state.gears.filter(g=>g.teeth===z).length<lev().inventory[TOOTH.indexOf(z)]}
function snapPlacement(x,y,z,exclude=null){
 let g={id:exclude||'preview',x,y,teeth:z},other=all().filter(a=>a.id!==exclude),candidates=[];
 let valid=v=>bound(v)&&obstacleClear(v,obstacles())&&other.every(a=>distance(a,v)>=rad(a.teeth)+rad(z)-.4);
 // On guided levels, children may tap near the exact matching peg; snap to it
 // before individual gear contacts to prevent false rejection in a two-contact gap.
 if(state.mode==='challenge'){for(let h of lev().solution)if(h.teeth===z&&distance(g,h)<=16&&valid(h))candidates.push({...g,x:h.x,y:h.y,error:distance(g,h)-20})}
 for(let a of other){let d=distance(a,g),want=rad(a.teeth)+rad(z);if(d>0&&Math.abs(d-want)<=12)candidates.push({...g,x:a.x+(x-a.x)*want/d,y:a.y+(y-a.y)*want/d,error:Math.abs(d-want)})}
 for(let i=0;i<other.length;i++)for(let j=i+1;j<other.length;j++){let a=other[i],b=other[j],d=distance(a,b),ra=rad(a.teeth)+rad(z),rb=rad(b.teeth)+rad(z);if(d===0||d>ra+rb||d<Math.abs(ra-rb)||Math.abs(distance(a,g)-ra)>12||Math.abs(distance(b,g)-rb)>12)continue;let t=(ra*ra-rb*rb+d*d)/(2*d),h=Math.sqrt(Math.max(0,ra*ra-t*t)),ux=(b.x-a.x)/d,uy=(b.y-a.y)/d;for(let sign of [-1,1]){let v={...g,x:a.x+t*ux-sign*h*uy,y:a.y+t*uy+sign*h*ux};if(distance(v,g)<=18)candidates.push({...v,error:distance(v,g)-1})}}
 candidates.sort((a,b)=>a.error-b.error);
 for(let c of candidates)if(valid(c))return c;if(valid(g))return g;return null
}
function place(x,y,z=state.selected,existing=null){if(state.win||(!existing&&!allowed(z)))return false;let v=snapPlacement(x,y,z,existing);if(!v)return false;unlock();if(existing){let a=state.gears.find(a=>a.id===existing);if(!a)return false;Object.assign(a,{x:v.x,y:v.y})}else state.gears.push({id:'p'+(++id),x:v.x,y:v.y,teeth:z});state.powerTime=0;tick(480);render();return true}
function remove(k){state.gears=state.gears.filter(a=>a.id!==k);state.powerTime=0;render()}
function clear(){reset()}
function next(){if(state.mode==='challenge')reset(state.level+1)}
function mode(m){if(m!==state.mode){state.mode=m;reset()}}
function finish(){state.win=true;state.powerTime=1.5;[523,659,784,1047].forEach((f,i)=>tick(f,i*.095,.04,.22));$('live').textContent='連動成功';render()}
function step(dt,manual=null){
 let g=all(),b=bfs(g),delta=manual!==null?manual:(state.auto?dt*.85:0);
 if(b.driverConflict){state.powerTime=0;state.highlight=true;return b}
 state.highlight=false;
 if(delta){state.angle+=delta;let tooth=Math.floor(Math.abs(state.angle)*16/TAU);if(tooth!==lastTick){lastTick=tooth;tick(260+tooth%3*35,.0,.014,.055)}}
 if(state.mode==='challenge'&&!state.win&&b.powered&&delta&&(!lev().direction||Math.sign(b.ratio.target*delta)===lev().direction)){state.powerTime+=dt;if(state.powerTime>=1.5)finish()}else if(!state.win)state.powerTime=0;
 return b
}
function board(){let s=R(OX,OY,BW,BH,20,G('boardWood'),'#ac8459',3)+R(OX+12,OY+12,BW-24,BH-24,13,'url(#pegPattern)','#f4ddba',1.8);
 for(let i=0;i<9;i++)s+=P('M'+(OX+17)+' '+(OY+36+i*64)+'Q'+(OX+300)+' '+(OY+30+i*64)+' '+(OX+BW-17)+' '+(OY+36+i*64),'none','#b3936e',.8,'opacity=".22"');
 let b=bfs(all()),g=all();s+='<g transform="translate('+OX+' '+OY+')" data-board="1">'+R(0,0,BW,BH,20,'#fff','none',0,'fill-opacity="0" class="board-hit"');
 for(let o of obstacles())s+=E(o.x,o.y+4,o.r+3,o.r+1,'#a1815c','none',0,'opacity=".28"')+C(o.x,o.y,o.r,G('woodRim'),'#9f7850',1.7)+C(o.x-1,o.y-2,o.r*.45,G('brass'),'#a88657',1.1);
 if(state.mode==='challenge'&&!state.win){for(let hint of lev().solution){if(!state.gears.some(p=>distance(p,hint)<12))s+=C(hint.x,hint.y,rad(hint.teeth),'none',OUT[hint.teeth],1.5,'stroke-dasharray="6 6" opacity="'+(diff==='easy'?.55:diff==='normal'?.3:.17)+'"')}}
 for(let a of g){let type=a.id==='driver'?'driver':a.id==='target'?'target':'normal',ang=(b.phase[a.id]||0)+(b.ratio[a.id]||0)*state.angle,rotation=ang*180/Math.PI,art=gearArt(a.teeth,type);
 if(type==='driver')art+=crankArt();if(type==='target')art+=grp(0,0,bladeArt(),rad(a.teeth)/47);
 let bad=b.conflict.includes(a.id),e=a.id==='driver'?'data-crank="1"':a.id==='target'?'':'data-gear="'+a.id+'"';s+=grp(a.x,a.y,E(1,4,rad(a.teeth)+5,rad(a.teeth)+5,'#8e6c49','none',0,'opacity=".13"')+grp(0,0,art,1,rotation, 'data-rot="'+a.id+'"')+(bad?C(0,0,rad(a.teeth)+11,'none','#d38a80',3,'class="locked"'):''),1,0,e);
 if(a.id!=='driver'&&b.ratio[a.id]!==undefined&&!bad&&state.mode==='challenge'&&diff==='hard')s+=grp(a.x-17,Math.min(BH-11,a.y+rad(a.teeth)+15),'<g transform="scale('+(b.ratio[a.id]<0?-1:1)+' 1)">'+P('M-5 3A7 7 0 1 1 5 3M5 3L1 4M5 3L4-1','none','#907152',1.5)+'</g>')+T(a.x+10,Math.min(BH-5,a.y+rad(a.teeth)+20),Math.abs(b.ratio[a.id]).toFixed(1).replace('.0','')+'x',13,'#795e46',750)
 }
 if(state.drag){let a=state.drag,snap=snapPlacement(a.x,a.y,a.teeth,a.existing);if(snap)s+=grp(snap.x,snap.y,gearArt(a.teeth),1,0,'opacity=".5" class="dragGhost"');else s+=grp(a.x,a.y,gearArt(a.teeth),1,0,'opacity=".35" class="dragGhost"')}
 if(state.win){for(let i=0;i<20;i++){let a=i*2.4;s+=C(lev().target.x+Math.cos(a)*45,lev().target.y+Math.sin(a)*45,4,['#eaa28e','#8abacb','#f5d57b','#9dc991'][i%4],'none',0,'class="confetti" style="--dx:'+Math.cos(a)*100+'px;--dy:'+Math.sin(a)*100+'px"')}}
 return s+'</g>'
}
function button(x,y,w,h,a,label,art,on=false,green=false){return '<g data-action="'+a+'" role="button" tabindex="0" aria-label="'+esc(label)+'" aria-pressed="'+on+'">'+R(x,y+4,w,h,13,'#a58760','none',0,'opacity=".17"')+R(x,y,w,h,13,green?G('green'):on?G('on'):G('card'),green?'#569567':on?'#c8a05f':'#cbae88',on?2.3:1.6,'class="hit"')+art+'</g>'}
function screen(){let s=R(0,0,1280,800,0,'#f5e7cb')+R(20,15,855,78,18,'#fff7e3','#d5b58e',2);
 if(state.mode==='challenge'){s+='<g data-action="diff" role="button" tabindex="0" aria-label="目前難度'+({easy:'簡單',normal:'普通',hard:'困難'}[diff])+'，點一下選擇難度">'+R(148,18,180,70,14,'transparent','none',0,'class="hit"')+T(238,47,{easy:'簡單',normal:'普通',hard:'困難'}[diff],28,'#76543a',850)+R(156,62,165,13,6,'#ead8b5')+R(156,62,state.win?165:40,13,6,'#e8bc69')+'</g>';let x=450;s+=grp(x-40,55,gearArt(16,'driver'),.31)+P('M'+(x-10)+' 55H'+(x+23),'none','#9e7b53',2.6)+grp(x+45,55,bladeArt(),.49);if(lev().direction)s+=grp(x+111,55,'<g transform="scale('+(lev().direction<0?-1:1)+' 1)">'+P('M-10 6A13 13 0 1 1 10 6M10 6L4 8M10 6L9-1','none','#97764e',2.5)+'</g>')}
 else s+=grp(85,54,gearArt(12),.58)+grp(139,54,gearArt(8),.55);
 s+=button(693,26,164,54,'auto','自動轉動',state.auto?P('M768 40V64M782 40V64','none','#856542',6):P('M756 38L781 53L756 68Z','#98744d'),state.auto);
 s+=board()+R(893,16,370,728,21,'#fff6e1','#d6b28b',2);
 for(let i=0;i<3;i++){let z=TOOTH[i],y=34+i*165,n=state.mode==='challenge'?lev().inventory[i]-state.gears.filter(g=>g.teeth===z).length:null;
 s+='<g data-palette="'+z+'" role="button" tabindex="0" aria-label="'+z+' 齒齒輪">'+R(909,y+3,338,148,18,'#ae9574','none',0,'opacity=".13"')+R(909,y,338,148,18,state.selected===z?G('on'):G('card'),state.selected===z?'#c89d64':'#cdb798',1.8,'class="hit"')+grp(1016,y+74,gearArt(z),z===16?.86:1)+T(1171,y+67,z+'T',31,'#795a3e',850)+(n!==null?T(1171,y+101,'× '+n,22,n?'#a18362':'#bd7369',700):'')+'</g>'
 }
 s+=P('M915 535H1241','none','#dec69e',1.6)+button(909,549,160,68,'mode:free','自由組裝',grp(983,584,gearArt(8),.56)+grp(1014,584,gearArt(12),.44),state.mode==='free')+button(1080,549,167,68,'mode:challenge','挑戰模式',grp(1164,582,bladeArt(),.66),state.mode==='challenge');
 let trash=P('M-10-14H10L8 17H-8ZM-15-14H15M-5-19H5M-3-8V12M3-8V12','none','#8b6a4d',2.5);
 s+=button(909,631,100,93,'sound','音效','<g color="#836447">'+U(state.sound?'sound':'mute','translate(940 660) scale(1.22)')+'</g>',state.sound)+button(1020,631,100,93,'clear','清空',grp(1070,676,trash))+button(1131,631,116,93,'preview','列印預覽','<g color="#836447">'+U('previewIcon','translate(1170 660) scale(1.22)')+'</g>');
 s+=button(893,752,370,43,'print','A4 列印','<g color="#fff">'+U('print','translate(1028 759)')+'</g>'+T(1130,781,'A4',23,'#fff',850),false,true);
 if(state.win)s+=button(587,26,94,54,'next','下一題','<g color="#fff">'+U('nextIcon','translate(617 37)')+'</g>',false,true);
 return s}
function render(){$('game').innerHTML=screen()}
function worksheet(){let s=R(0,0,794,1123,0,'#fffef9')+T(397,53,'【齒輪轉轉連動機】A4 紙板 DIY 剪貼版型',27,'#624b34',900)+R(27,88,740,603,16,'#fff','#cbb28e',1.55,'stroke-dasharray="7 5"')+T(397,124,'齒輪 DIY 剪貼配件',25,'#725435',800)+T(397,154,'請大人沿虛線剪下齒輪，再用兩腳釘固定中心孔。',17,'#756049',600)+grp(52,173,C(-5,-8,5,'none','#987957',1.8)+C(-5,6,5,'none','#987957',1.8)+P('M-1-5L20 12M-1 3L20-10','none','#987957',2),'1',-20);
 let sc=1.72;for(let [z,x,y] of [[16,180,314],[12,470,292],[8,648,492]]){s+=grp(x,y,gearArt(z,'normal',true),sc)+T(x,y+rad(z)*sc+28,z+'T',21,'#765a3c',800)}
 s+=grp(120,541,crankArt(true),sc)+T(158,605,'轉動把手',18,'#765a3c',700)+grp(368,542,bladeArt(true),sc)+T(368,646,'風車葉片',18,'#765a3c',700)+T(397,673,'＋　中心孔（兩腳釘）',19,'#745b43',700);
 s+=R(27,716,740,378,16,'#fff','#cbb28e',1.55,'stroke-dasharray="7 5"')+T(397,754,'厚紙板組裝定位底圖',25,'#725435',800)+T(397,784,'沿中心十字定位，讓齒輪相互咬合。',17,'#756049',600);
 let x=259,y=948,x2=x+(rad(16)+rad(12))*sc,x3=x2+(rad(12)+rad(8))*sc;
 for(let [z,xx] of [[16,x],[12,x2],[8,x3]])s+=C(xx,y,rad(z)*sc,'none','#989089',1.5,'stroke-dasharray="6 4"')+pin(xx,y,5)+T(xx,y+rad(z)*sc+25,z+'T',19,'#68523b',800);
 s+=P('M'+x+' '+y+'H'+x3,'none','#c7b89f',1,'stroke-dasharray="5 5"');
 return s}
function prepare(){$('sheet').innerHTML=worksheet()}function showPreview(){prepare();previewOpen=true;$('preview').classList.add('open');$('preview').setAttribute('aria-hidden','false');$('back').focus()}function hidePreview(){previewOpen=false;$('preview').classList.remove('open');$('preview').setAttribute('aria-hidden','true')}function printSheet(){prepare();window.print()}
function action(a){if(a==='diff')KPBDiffPicker.open();else if(a==='auto'){unlock();state.auto=!state.auto;render()}else if(a.startsWith('mode:'))mode(a.slice(5));else if(a==='clear')clear();else if(a==='next')next();else if(a==='sound'){state.sound=!state.sound;if(state.sound)unlock();render()}else if(a==='preview')showPreview();else if(a==='print')printSheet()}
function coordinates(e){let g=$('game'),p=g.createSVGPoint();p.x=e.clientX;p.y=e.clientY;let a=p.matrixTransform(g.getScreenCTM().inverse());return [a.x-OX,a.y-OY]}
$('game').addEventListener('pointerdown',e=>{let z=e.target.closest('[data-palette]'),gear=e.target.closest('[data-gear]'),crank=e.target.closest('[data-crank]');let [x,y]=coordinates(e);
 if(z){let n=+z.getAttribute('data-palette');state.selected=n;render();if(!allowed(n))return;drag={type:'gear',teeth:n,fromPalette:true,x,y,startX:x,startY:y};}
 else if(crank){let d=fixed()[0];drag={type:'crank',angle:Math.atan2(y-d.y,x-d.x),at:e.timeStamp};unlock()}
 else if(gear){let a=state.gears.find(g=>g.id===gear.getAttribute('data-gear'));if(a)drag={type:'gear',teeth:a.teeth,existing:a.id,x:a.x,y:a.y,startX:x,startY:y}}
 else if(e.target.closest('[data-board]')){place(x,y);return}
 if(drag){e.preventDefault();try{$('game').setPointerCapture(e.pointerId)}catch{}}});
$('game').addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();let [x,y]=coordinates(e);if(drag.type==='crank'){let d=fixed()[0],a=Math.atan2(y-d.y,x-d.x),dif=Math.atan2(Math.sin(a-drag.angle),Math.cos(a-drag.angle));let dt=Math.max(0,(e.timeStamp-drag.at)/1000);if(dt>.20&&!state.auto&&!state.win)state.powerTime=0;drag.at=e.timeStamp;drag.angle=a;step(Math.min(.1,dt),dif);render()}else{drag.x=x;drag.y=y;state.drag=drag;render()}});
function release(e,cancel=false){if(!drag)return;let d=drag;drag=null;state.drag=null;if(d.type==='crank'&&!state.auto&&!state.win)state.powerTime=0;if(d.type==='gear'&&!cancel){let [x,y]=coordinates(e);if(x>=0&&x<=BW&&y>=0&&y<=BH)place(x,y,d.teeth,d.existing);else if(d.existing)remove(d.existing)}render()}
$('game').addEventListener('pointerup',e=>release(e));$('game').addEventListener('pointercancel',e=>release(e,true));$('game').addEventListener('lostpointercapture',()=>{drag=null;state.drag=null;render()});
$('game').addEventListener('click',e=>{let a=e.target.closest('[data-action]');if(a)action(a.getAttribute('data-action'))});$('game').addEventListener('keydown',e=>{let a=e.target.closest('[data-action]'),p=e.target.closest('[data-palette]');if(e.key==='Enter'||e.key===' '){if(a){e.preventDefault();action(a.getAttribute('data-action'))}else if(p){e.preventDefault();state.selected=+p.getAttribute('data-palette');render()}}});
$('back').addEventListener('click',hidePreview);$('print-preview').addEventListener('click',printSheet);window.addEventListener('beforeprint',prepare);
function animation(t){let dt=frameTime?Math.min(.05,(t-frameTime)/1000):0;frameTime=t;if(state.auto&&!previewOpen&&drag?.type!=='crank'){let b=step(dt);for(let a of all()){let node=$('game').querySelector('[data-rot="'+a.id+'"]');if(node&&!b.driverConflict)node.setAttribute('transform','rotate('+(((b.phase[a.id]||0)+(b.ratio[a.id]||0)*state.angle)*180/Math.PI)+')')}if(b.driverConflict&& !state.highlight)render()}raf=window.requestAnimationFrame(animation)}
window.SELF_CHECK=()=>{let v=verifyAllLevels(),a={id:'driver',x:0,y:0,teeth:8},b={id:'b',x:64,y:0,teeth:8},c={id:'c',x:32,y:Math.sqrt(64*64-32*32),teeth:8},odd=bfs([a,b,c]);return {pass:v.passed===24&&v.failed===0&&odd.conflict.length>0,checks:[v,{name:'odd cycle detection',pass:odd.conflict.length>0}]}};
window.__gearQA={MOD,rad,gearPath,gearArt,bladeArt,crankArt,bfs,near,meshError,verifyAllLevels,screen,worksheet,action,place,remove,reset,step,snapPlacement,previewOpen:()=>previewOpen,snapshot:()=>JSON.parse(JSON.stringify(state))};KPBDiffPicker.mount({getDiff:()=>diff,setDiff:chooseDiff});reset(Number.isInteger(saved.level)&&saved.level>=0?saved.level:0);prepare();if(window.requestAnimationFrame)raf=window.requestAnimationFrame(animation)
