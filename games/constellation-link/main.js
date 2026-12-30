'use strict';
const $=id=>document.getElementById(id),play=$('play'),nodes=$('nodes'),preview=$('preview'),links=$('links'),win=$('win'),reset=$('reset'),hint=$('hint'),sound=$('sound');
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('constellation-link');
const param=[{pairs:3,flash:3000,gap:255},{pairs:4,flash:3500,gap:205},{pairs:5,flash:4000,gap:170}];
const colors=['#FFD966','#FFA6B8','#8CE8C5','#8FD8FF','#C6A8FF','#FFC09F'],ink=['#d79b36','#dc668d','#3dad83','#409acb','#9571d6','#df8057'],names=['黃色輪子','粉紅圓圈','綠色星光','藍色波浪','紫色菱形','橘色愛心'];
const icons=['<circle r="16"/><path d="M0-15V15M-15 0H15M-11-11L11 11M-11 11L11-11"/>','<circle cy="3" r="12"/>','<path fill="currentColor" stroke-width="2" d="M-5-15Q-4-5 5-4Q-4-2-5 7Q-7-3-15-4Q-6-5-5-15"/> <circle cx="11" cy="9" r="3" fill="currentColor"/><circle cx="12" cy="-9" r="2" fill="currentColor"/>','<path d="M-14 0Q-7-6 0 0T14 0M-13 10Q-6 4 0 10T13 10"/>','<path d="M0-16L12 0 0 16-12 0Z"/>','<path d="M0 13C-32-6-9-22 0-9C9-22 32-6 0 13Z"/>'];
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function mix(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function shape(n){
 let ring=seq(2*n,i=>{let a=i*Math.PI/n,d=i%2?[0,0,0,0,26,27,30][n]:n==4?56:53;return [Math.sin(a)*d,-Math.cos(a)*d]});
 let near=(i,j)=>ring[i].map((v,k)=>(v*.81+ring[(i+j+n*2)%(n*2)][k]*.19).toFixed(1)).join(' ');
 return 'M'+ring.map(([x,y],i)=>near(i,-1)+'Q'+Math.round(x)+' '+Math.round(y)+' '+near(i,1)).join('L')+'Z'
}
const shapes=[4,5,6,5,4,6].map(shape);
function jewel(t){
 let c=colors[t],i=ink[t],d=shapes[t];
 return `<g class="gem"><path d="${d}" fill="${c}" stroke="${i}" stroke-width="5" style="filter:drop-shadow(0 0 13px ${c}ab)"/><path d="${d}" stroke="${c}" fill="white" fill-opacity=".22" stroke-width="3"/><path d="${d}" transform="scale(.90)" fill="none" stroke="#fff" stroke-width="2.8" opacity=".45"/><g fill="none" stroke="${i}" color="${i}" stroke-width="${t?4.6:3.5}">${icons[t]}</g></g>`
}
function night(w,h){let dust=random(23),sx=Math.min(1,h/w*1160/720),sy=Math.min(1,w/h*720/1160);
$('dust').innerHTML=seq(58,()=>`<circle cx="${dust()*1160}" cy="${dust()*720}" r="${1.5+dust()*3}" fill="${dust()<.23?'#ffe29a':'#bccbe8'}" opacity="${.28+dust()*.39}"/>`).join('')+[[133,86,1],[930,78,1.26],[80,487,.86],[415,638,.75],[603,79,.43],[1086,256,.63],[391,408,.38]].map(([x,y,s],i)=>`<g transform="translate(${x} ${y}) scale(${s*sx} ${s*sy})" style="animation:twinkle ${1.45+i*.28}s ease-in-out infinite alternate"><circle r="39" fill="url(#shine)" opacity=".44"/><use href="#spark" fill="#ffea9c"/></g>`).join('');
for(let pt of $('dust').querySelectorAll('circle[cx]')){
 let x=pt.getAttribute('cx'),y=pt.getAttribute('cy');
 pt.setAttribute('transform',`translate(${x} ${y}) scale(${sx} ${sy}) translate(${-x} ${-y})`)
}
}
function scenery(w,h){
 night(w,h);
 let tall=h>w,unit=Math.min(w/1160,h/720);
 if(tall)unit=Math.min(w/870,h/1120);
 $('cars').innerHTML=[['car',.18,.445,140,80,1,[[180,15],[257,83]]],['truck',.603,.266,140,85,.99,[[128,4],[261,4],[128,105],[261,105]]],['train',.805,.781,165,84,1,[[18,110],[179,111],[276,13]]],['bus',.387,.157,140,75,.55],['race',.178,.842,160,65,.68],['pickup',.891,.514,140,72,.52]].map(([id,x,y,a,b,s,lights],j)=>{
 if(tall)[x,y]=[[.23,.31],[.70,.16],[.66,.8],[.24,.65],[.28,.9],[.76,.49]][j];
 return `<g transform="translate(${x*w} ${y*h}) scale(${unit*s}) rotate(${[0,0,0,-6,2,6][j]}) translate(${-a} ${-b})" stroke="${['#ffebac','#ffebac','#ffebac','#d1b8d9','#ccd5ef','#bccff1'][j]}" opacity="${lights?.84:.47}" style="filter:drop-shadow(0 0 5px #ffe5996e)"><use href="#${id}"/>${(lights||[]).map(([u,v])=>`<use href="#spark" transform="translate(${u} ${v}) scale(.54)" stroke="none" fill="#fff1bc"/>`).join('')}</g>`
 }).join('')
}
// Use a logical landscape coordinate system, rotating the layout on upright screens.
function metrics(width,height){
 let flip=width<height,w=Math.max(width,height),h=Math.min(width,height),scale=Math.min(w/1160,h/720),hit=44/scale;
 let W=w/scale,H=h/scale,px=Math.min(W*.21,Math.max(W*.10,hit)),py=Math.min(H*.23,Math.max(H*.145,hit));
 return {W,H,flip,scale,hit,px,py}
}
const intro=[[.242,.204],[.407,.42],[.253,.706],[.432,.62],[.488,.826],[.61,.561],[.858,.279],[.752,.467]];
function layout(mode,seed,m){
 let {W,H,px,py,hit}=m,r=random(seed),p=param[mode],n=p.pairs+(mode==2&&r()<.5?1:0);
 let kinds=seed?mix([0,1,2,3,4,5],r):[0,1,2,3],pts=[],dx=W-2*px,dy=H-2*py;
 let cols=n==3?3:4,rows=Math.ceil(2*n/cols),safe=Math.max(140,hit*2),best=0;
 if(!seed&&mode==1&&px<=W*.142&&py<=H*.174&&Math.min(Math.hypot(W*.106,H*.188),Math.hypot(W*.056,H*.206),Math.hypot(W*.025,H*.20))>=safe&&W/H<2.15)pts=intro.map(([x,y])=>({x:W*x,y:H*y}));
 if(!pts.length){
 for(let k=0;k<10;k++){
 let a=[],gap=Infinity;
 for(let i=0;i<2*n;i++){
 let q,score=0;
 for(let t=0;t<55;t++){
 let b={x:px+r()*dx,y:py+r()*dy},d=Math.min(...a.map(c=>dist(c,b)));
 if(d>score){q=b;score=d}if(d>=Math.max(p.gap,safe))break
 }
 a.push(q);gap=Math.min(gap,score)
 }
 if(gap>best){best=gap;pts=a}if(best>=safe)break
 }
 if(best<safe){
 let step=Math.min(dx/(cols-1),dy/(rows-1));
 for(let c=2;c<=6;c++){let b=Math.ceil(n*2/c),v=Math.min(dx/(c-1),dy/(b-1));if(v>step){step=v;cols=c;rows=b}}
 let j=Math.max(0,Math.min((step-safe)/2,17));
 pts=mix(seq(rows*cols,i=>({x:px+(i%cols)*dx/(cols-1),y:py+Math.floor(i/cols)*dy/(rows-1)})),r).slice(0,n*2);
 for(let v of pts){v.x=Math.min(W-px,Math.max(px,v.x+j*(r()*2-1)));v.y=Math.min(H-py,Math.max(py,v.y+j*(r()*2-1)))}
 }
 // Pick connections of comfortable length that do not obscure other stars.
 let cost=Infinity,order=pts;
 for(let a=0;a<80;a++){
 let q=mix(pts,r),sum=0;
 for(let i=0;i<q.length;i+=2){
 let u=q[i],v=q[i+1],l=dist(u,v),x=v.x-u.x,y=v.y-u.y;
 sum+=Math.abs(l-[310,380,485][mode]);
 for(let z of q){let t=((z.x-u.x)*x+(z.y-u.y)*y)/(l*l);if(t>0&&t<1&&Math.hypot(z.x-u.x-x*t,z.y-u.y-y*t)<78)sum+=1300}
 }
 if(sum<cost){cost=sum;order=q}
 }
 pts=order
 }
 return pts.map((q,i)=>({...q,t:kinds[i>>1],id:i}))
}
function validate(a,m){
 let {W,H,px,py}=m,edges=a.map(p=>a.filter(q=>q.id!==p.id&&p.t===q.t)),limit=2,solutions=0;
 function count(mask){
 if(solutions>=limit)return;
 let i=a.findIndex(p=>!(mask>>p.id&1));if(i<0){solutions++;return}
 for(let b of edges[i])if(!(mask>>b.id&1))count(mask|1<<i|1<<b.id)
 }
 count(0);
 if(solutions!==1)return 'matching';
 for(let u of a){
 if(u.x<px-.01||u.y<py-.01||u.x>W-px+.01||u.y>H-py+.01)return 'bounds';
 if(a.some(v=>u.id!==v.id&&dist(u,v)<87.99))return 'spacing'
 }
}
function runSelfCheck(){
 let errors=[],m=metrics(1160,720);
 for(let i=0;i<30;i++){
 let err=validate(layout(i%3,i==1?0:i+37,m),m);if(err)errors.push([i,err])
 }
 let result={totalLevels:30,uniqueValid:30-errors.length,errors};
 console.info('[SELF_CHECK]',result);return result
}
window.__SELF_CHECK__=runSelfCheck;
runSelfCheck();
let ac,master,enabled=true;
function unlock(){
 if(!enabled)return;
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination)}
 if(ac.state==='suspended')ac.resume()
 }catch{}
}
addEventListener('pointerdown',unlock,true);
addEventListener('keydown',unlock,true);
function notes(freq,delay=0){
 if(!enabled||!master)return;
 freq.forEach((f,j)=>{
 let t=ac.currentTime+delay+.121*j,boop=f===220;
 [1,2,4.01].forEach((h,i)=>{
 let osc=ac.createOscillator(),g=ac.createGain(),d=boop?.18:[.52,.24,.08][i];
 osc.frequency.setValueAtTime(f*h,t);
 if(boop)osc.frequency.exponentialRampToValueAtTime(180*h,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime([.115,.028,.012][i],t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+d+.02)
 })
 })
}
sound.onclick=()=>{
 enabled=!enabled;sound.setAttribute('aria-pressed',enabled);unlock();
 if(master)master.gain.value=enabled?1:0;
 if(enabled)notes([659,784])
};
let mode=(()=>{const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0})(),seed=0,stars=[],done=new Set(),selected=null,flashTimer,winTimer,hit,size,holdTimer,pointer;
function paintDiff(){const plaque=$('diffPlaque');plaque.textContent=DIFF_NAMES[mode];plaque.setAttribute('aria-label','目前難度'+DIFF_NAMES[mode]+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
const pairs=()=>stars.filter(p=>p.id%2===0),mate=p=>stars[p.id^1],el=p=>nodes.children[p.id];
function progress(){
 let total=stars.length/2;
 $('count').textContent=done.size+' / '+total;
 $('bar').innerHTML=seq(total,i=>`<svg viewBox="-26 -26 52 52" class="${i<done.size?'got':''}"><use href="#star"/></svg>`).join('')
}
function line(a,b,guide=false,animate=false){
 let c=colors[a.t],style=guide?'stroke-dasharray="12 15" opacity=".76"':animate?'pathLength="1" stroke-dasharray="1" style="animation:draw .36s ease-out both"':'';
 return `<g style="filter:drop-shadow(0 0 7px ${c}ac)"><path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${c}" stroke-width="${guide?5:8}" ${style}/></g>`
}
function stopFlash(){
 clearTimeout(flashTimer);preview.replaceChildren();
 for(let g of nodes.children)g.classList.remove('pulse')
}
function flash(list,ms){
 stopFlash();
 for(let p of list){el(p).classList.add('pulse');el(mate(p)).classList.add('pulse')}
 preview.innerHTML=`<g style="animation:fade ${ms}ms ease-out both">${list.map(p=>line(p,mate(p),true)).join('')}</g>`;
 flashTimer=setTimeout(stopFlash,ms)
}
function lock(p){
 let g=el(p);g.classList.remove('chosen','wobble');g.classList.add('locked');g.setAttribute('tabindex','-1');g.setAttribute('aria-disabled','true');g.setAttribute('aria-pressed','false')
}
function render(){
 let {width:w,height:h}=play.getBoundingClientRect();
 if(w<5||h<5)return;
 let m=metrics(w,h),{flip,W,H,scale}=m;
 stopFlash();$('fx').replaceChildren();
 play.setAttribute('viewBox','0 0 '+w/scale+' '+h/scale);
 scenery(w/scale,h/scale);
 let a=layout(mode,seed,m),err=validate(a,m);
 if(err){console.warn('[SELF_CHECK]',err);return}
 stars=a.map(q=>flip?{...q,x:q.y,y:q.x}:q);
 size=Math.max([1.16,1,.94][mode],Math.min(1.55,22/(scale*48)));
 hit=Math.max(m.hit,63*size);
 nodes.innerHTML=stars.map(p=>`<g class="node" tabindex="0" role="button" aria-label="${names[p.t]}星星" aria-pressed="false" data-kind="${p.t}" transform="translate(${p.x} ${p.y})"><g transform="scale(${size})"><circle class="circle" r="63" fill="#fff" fill-opacity=".17" stroke="#fff" stroke-width="4"/>${jewel(p.t)}</g><circle r="${hit}" fill="transparent" pointer-events="all"/></g>`).join('');
 links.replaceChildren();
 for(let p of pairs())if(done.has(p.t)){lock(p);lock(mate(p));links.insertAdjacentHTML('beforeend',line(p,mate(p)))}
 if(selected!=null){el(stars[selected]).classList.add('chosen');el(stars[selected]).setAttribute('aria-pressed','true')}
 progress()
}
function start(fresh=true){
 cancel();clearTimeout(winTimer);win.hidden=true;done.clear();selected=null;
 if(fresh)seed=1+Math.floor(Math.random()*4294967294);
 paintDiff();
 render();flash(pairs(),param[mode].flash)
}
function burst(p,n=12){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let fx=$('fx');
 for(let i=0;i<n;i++){
 let a=i*2*Math.PI/n,d=(68+Math.random()*68)*size,u=Math.cos(a)*d,v=Math.sin(a)*d;
 fx.insertAdjacentHTML('beforeend',`<use href="#${i%2?'spark':'star'}" fill="${[colors[p.t],'#fffce4','#ffdc65'][i%3]}" x="${p.x}" y="${p.y}" style="transform-origin:${p.x}px ${p.y}px"/>`);
 let s=fx.lastElementChild;
 s.animate([{transform:'scale(.15)'},{transform:`translate(${u*.75}px,${v*.75}px) rotate(60deg) scale(.44)`,offset:.5,opacity:1},{transform:`translate(${u}px,${v+38}px) rotate(110deg) scale(.1)`,opacity:0}],{duration:600+Math.random()*280,easing:'ease-out'}).onfinish=()=>s.remove()
 }
}
function jump(g,name){
 g.classList.remove(name);g.getBoundingClientRect();g.classList.add(name);
 g.addEventListener('animationend',()=>g.classList.remove(name),{once:true})
}
function choose(p){
 if(!p||done.has(p.t)||!win.hidden)return;
 stopFlash();let g=el(p);
 if(selected==null){
 selected=p.id;g.classList.remove('wobble');g.classList.add('chosen');g.setAttribute('aria-pressed','true');
 notes([[523,587,659,784,659,587][p.t]]);return
 }
 let a=stars[selected],first=el(a);selected=null;
 first.classList.remove('chosen');first.setAttribute('aria-pressed','false');
 if(a.id===p.id){notes([392]);return}
 if(a.t!==p.t){jump(first,'wobble');jump(g,'wobble');notes([220]);return}
 done.add(p.t);lock(a);lock(p);
 links.insertAdjacentHTML('beforeend',line(a,p,false,true));burst(a);burst(p);
 let f=[392,440,523,587,659,784][done.size-1];notes([f,f*1.5]);
 progress();jump($('owl'),'happy');
 if(done.size===stars.length/2){
 notes([523,659,784,1047],.38);
 winTimer=setTimeout(()=>{win.hidden=false;if(document.activeElement instanceof SVGElement)$('again').focus({preventScroll:true})},950)
 }
}
play.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 e.preventDefault();
 let pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(play.getScreenCTM().inverse());
 let p=stars.reduce((a,b)=>dist(pt,a)<dist(pt,b)?a:b);
 if(dist(pt,p)<=hit)choose(p)
});
nodes.onkeydown=e=>{
 if(e.repeat||!['Enter',' '].includes(e.key))return;
 e.preventDefault();choose(stars[[...nodes.children].indexOf(e.target)])
};
nodes.onclick=e=>{
 if(e.detail===0&&e.pointerType==="")choose(stars[[...nodes.children].indexOf(e.target.closest('.node'))])
};
hint.onclick=()=>{
 let list=pairs().filter(p=>!done.has(p.t));
 if(list.length){let p=selected==null?list[Math.floor(Math.random()*list.length)]:stars[selected];flash([p],1800);notes([659,784])}
};
$('diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);notes([523,659]);start()}});
$('again').onclick=()=>{notes([523,659]);start()};
function cancel(){
 clearTimeout(holdTimer);holdTimer=null;pointer=null;reset.classList.remove('holding')
}
function hold(id){
 if(holdTimer)return;
 pointer=id;reset.classList.add('holding');
 holdTimer=setTimeout(()=>{start(false);notes([659,523])},800)
}
reset.oncontextmenu=e=>e.preventDefault();
reset.onpointerdown=e=>{if(e.button===0&&e.isPrimary){e.preventDefault();reset.setPointerCapture(e.pointerId);hold(e.pointerId)}};
reset.onpointermove=e=>{
 if(pointer!==e.pointerId)return;
 let r=reset.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancel()
};
reset.onpointerup=reset.onpointercancel=reset.onlostpointercapture=e=>{if(pointer===e.pointerId)cancel()};
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)hold('key')}};
reset.onkeyup=reset.onblur=()=>{if(pointer==='key')cancel()};
addEventListener('blur',cancel);
document.addEventListener('visibilitychange',cancel);
start(false);
let last=play.getBoundingClientRect();
new ResizeObserver(()=>{
 let r=play.getBoundingClientRect();
 if(r.width===last.width&&r.height===last.height)return;
 last=r;let showing=preview.childElementCount;render();
 if(showing)flash(pairs().filter(p=>!done.has(p.t)),1800)
}).observe($('board'));
