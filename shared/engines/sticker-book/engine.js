/* KidsPlaybox 主題貼紙書共用引擎（所有 14 本貼紙書共用） */
const BASE=window.__KPB_SB_BASE||'';
const assetUrl=p=>/^(?:https?:|data:|\/)/.test(p)?p:BASE+p;
const DATA=window.STICKER_BOOK_DATA;
const allStickers=Object.freeze(DATA.stickers);
const pages=Object.freeze(Array.from({length:DATA.pageCount},(_,i)=>allStickers.filter(s=>s.page===i)));
const stickerMap=new Map(allStickers.map(s=>[s.id,s]));
function symbolDefs(){
 if(DATA.symbols)return DATA.symbols;
 return '<defs>'+allStickers.map(s=>`<symbol id="${s.id}-photo" viewBox="0 0 ${s.w} ${s.h}" overflow="visible"><image width="${s.w}" height="${s.h}" href="${assetUrl('assets/stickers/'+s.id+'.webp')}" preserveAspectRatio="none"/></symbol><symbol id="${s.id}-photo-ghost" viewBox="0 0 ${s.w} ${s.h}" overflow="visible"><image width="${s.w}" height="${s.h}" href="${assetUrl('assets/silhouettes/'+s.id+'.webp')}" preserveAspectRatio="none"/></symbol>`).join('')+'</defs>';
}
const BACKGROUNDS=DATA.backgrounds;function background(){return BACKGROUNDS.map((bg,i)=>`<image href="${assetUrl(bg)}" x="${i*2048}" y="0" width="2048" height="1152" preserveAspectRatio="none" pointer-events="none"/>`).join("")}
function sticker(id,w,h,kind="normal"){const key=id+(kind==="ghost"?"-photo-ghost":"-photo");return `<g class="sticker-geometry"><use href="#${key}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/></g>`}
const $=id=>document.getElementById(id),workspace=document.querySelector('.workspace'),scene=$('scene'),tray=$('stickers'),layer=$('drag-layer');
const NS='http://www.w3.org/2000/svg',KEY=DATA.storageKey,SNAP=136;
const STORE=window.KPBStorage(DATA.slug);
function load(){try{let d=JSON.parse(STORE.get('progress',KEY)||'null');return {page:Number.isInteger(d?.page)?Math.min(DATA.pageCount-1,Math.max(0,d.page)):0,placedIds:new Set((d?.placedIds||[]).filter(id=>stickerMap.has(id)))}}catch{return {page:0,placedIds:new Set()}}}
const state={...load(),mode:innerWidth<768?'phone':'tablet',transitioning:false};
function save(){STORE.set('progress',JSON.stringify({page:state.page,placedIds:[...state.placedIds]}))}
const span=()=>state.mode==='tablet'?2048:1024;
const viewPage=()=>state.mode==='tablet'?Math.floor(state.page/2)*2:state.page;
const cursor=()=>state.mode==='tablet'?Math.floor(state.page/2):state.page;
const pageTotal=()=>state.mode==='tablet'?DATA.spreadCount:DATA.pageCount;
function current(){return state.mode==='tablet'?[...pages[viewPage()],...pages[viewPage()+1]]:pages[state.page]}
const visible=id=>current().some(s=>s.id===id);
function updateView(){scene.setAttribute('viewBox',`${(viewPage()*1024).toFixed(2)} 0 ${span()} 1152`)}
$('art-library').innerHTML=symbolDefs();
function nameMarkup(s){return `<text class="object-label" data-name-id="${s.id}" x="${s.labelX}" y="${s.labelY}" font-family="StickerLabelTC, Noto Sans CJK TC, Noto Sans TC, PingFang TC, Microsoft JhengHei, sans-serif" font-size="${s.labelSize}" font-weight="700" text-anchor="middle" fill="#30271e" stroke="#fffaf0" stroke-width="5" stroke-linejoin="round" paint-order="stroke" pointer-events="none">${s.name}</text>`}
scene.innerHTML=background()+`<g id="placement-layer"></g><g id="name-layer" pointer-events="none">${allStickers.map(nameMarkup).join('')}</g><g id="sparkles" pointer-events="none"></g>`;
function placedMarkup(s){
 return `<g class="placed" data-id="${s.id}" transform="translate(${s.cx} ${s.cy})">${sticker(s.id,s.w,s.h)}</g>`;
}
function slotMarkup(s){
 return `<g class="slot" data-id="${s.id}" role="button" aria-label="${s.name}的灰色輪廓" tabindex="${visible(s.id)?0:-1}" transform="translate(${s.cx} ${s.cy})"><g class="slot-art">${sticker(s.id,s.w,s.h,'ghost')}</g></g>`;
}
function renderPlacements(){
 $('placement-layer').innerHTML=allStickers.map(s=>state.placedIds.has(s.id)?placedMarkup(s):slotMarkup(s)).join('');
}
function completionArt(){return `<div class="completion" aria-label="完成"><svg viewBox="0 0 100 82" aria-hidden="true"><path d="m50 4 11 23 27 4-19 18 4 26-23-12-23 12 4-26-19-18 27-4Z" fill="#edc36d" stroke="#b88e44" stroke-width="2.5" stroke-linejoin="round"/><path d="m37 41 9 10 17-21" fill="none" stroke="#fff3d0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`}
function thumb(s){return `<button class="tray-sticker" type="button" data-id="${s.id}" aria-label="${s.name}"><svg viewBox="${-s.w/2-9} ${-s.h/2-9} ${s.w+18} ${s.h+18}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${sticker(s.id,s.w,s.h)}</svg></button>`}
function updateControls(){
 $('prev').disabled=cursor()===0||state.transitioning;
 $('next').disabled=cursor()===pageTotal()-1||state.transitioning;
 $('reset').disabled=state.transitioning;
 $('page-indicator').innerHTML=Array.from({length:pageTotal()},(_,i)=>`<i class="${i===cursor()?'on':''}"></i>`).join('');
 $('page-indicator').setAttribute('aria-label',`第${cursor()+1}頁／共${pageTotal()}頁`);
 scene.querySelectorAll('.slot').forEach(el=>{const shown=visible(el.dataset.id)&&!state.transitioning;el.setAttribute('tabindex',shown?'0':'-1');el.setAttribute('aria-hidden',shown?'false':'true')});
}
function renderTray(){
 const now=current(),left=now.filter(s=>!state.placedIds.has(s.id));tray.style.gridTemplateColumns=`repeat(${Math.max(1,left.length)},minmax(0,1fr))`;
 tray.innerHTML=left.length?left.map(thumb).join(''):completionArt();
 $('progress').textContent=`${now.length-left.length} / ${now.length}`;
 $('status').textContent=`${state.mode==='phone'?DATA.statusPrefix+'第'+(state.page+1)+'頁':DATA.statusPrefix+'第'+(cursor()+1)+'跨頁'}，已放置${now.length-left.length}張貼紙，共${now.length}張。`;
 updateControls();
}
function highlight(id,on){scene.querySelector(`.slot[data-id="${id}"]`)?.classList.toggle('highlight',on)}
function sparkle(s){
 const group=$('sparkles');for(let i=0;i<8;i++){const a=i*Math.PI/4,dist=16+(i%3)*7,x=s.cx+Math.cos(a)*s.w*.32,y=s.cy+Math.sin(a)*s.h*.32,r=3.5+(i%3)*1.4;const p=document.createElementNS(NS,'path');p.setAttribute('d',`M${x} ${y-r}Q${x+1} ${y-1} ${x+r} ${y}Q${x+1} ${y+1} ${x} ${y+r}Q${x-1} ${y+1} ${x-r} ${y}Q${x-1} ${y-1} ${x} ${y-r}Z`);p.setAttribute('fill',i%2?'#fff2bc':'#edb454');p.setAttribute('stroke','#c5964b');p.setAttribute('stroke-width','.8');p.classList.add('sparkle');p.style.setProperty('--dx',Math.cos(a)*dist+'px');p.style.setProperty('--dy',Math.sin(a)*dist+'px');group.append(p);setTimeout(()=>p.remove(),700)}
}
function place(id){
 if(state.transitioning||!visible(id)||state.placedIds.has(id))return false;
 const s=stickerMap.get(id),target=scene.querySelector(`.slot[data-id="${id}"]`);if(!target)return false;
 state.placedIds.add(id);save();target.outerHTML=placedMarkup(s);
 scene.querySelector(`.placed[data-id="${id}"]`)?.classList.add('pop');sparkle(s);renderTray();
 if(current().every(x=>state.placedIds.has(x.id))){const page=state.page,mode=state.mode;setTimeout(()=>{if(page!==state.page||mode!==state.mode)return;current().forEach((x,i)=>{const el=scene.querySelector(`.placed[data-id="${x.id}"]`);if(el){el.classList.remove('pop');el.style.setProperty('--delay',`${i*30}ms`);el.classList.add('celebrate')}});sparkle({cx:viewPage()*1024+span()/2,cy:310,w:130,h:120})},450)}
 return true;
}
function toScene(x,y){const m=scene.getScreenCTM();if(!m)return{x:Infinity,y:Infinity};const p=scene.createSVGPoint();p.x=x;p.y=y;return p.matrixTransform(m.inverse())}
let drag=null,selected=null;
function clearSelected(){if(selected)highlight(selected,false);selected=null;tray.querySelectorAll('.selected').forEach(el=>el.classList.remove('selected'))}
function targetBox(s){
 const target=scene.querySelector(`.slot[data-id="${s.id}"] .sticker-geometry`);
 if(!target)return null;const r=target.getBoundingClientRect();
 if(!r.width||!r.height)return null;
 return {x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2};
}
const unit=x=>Math.max(0,Math.min(1,x));
function measureDrag(d){
 const r=d.visual.querySelector('.sticker-geometry').getBoundingClientRect(),box=targetBox(d.s);
 if(!box)return null;
 const actual=[r.left+d.ax*r.width,r.top+d.ay*r.height];
 const delta=[actual[0]-d.pointerX,actual[1]-d.pointerY,r.width-box.w,r.height-box.h];
 const stats={id:d.s.id,mode:state.mode,pointerType:d.pointerType,anchor:[d.ax,d.ay],pointer:[d.pointerX,d.pointerY],preview:[r.left,r.top,r.width,r.height],target:[box.x,box.y,box.w,box.h],near:d.close,delta,maxError:Math.max(...delta.map(Math.abs)),distanceToTarget:Math.hypot(r.left-box.x,r.top-box.y),captured:workspace.hasPointerCapture(d.pid),moves:d.moves};
 workspace.dataset.lastDragAlignment=JSON.stringify(stats);return stats;
}
function updateDrag(event){
 if(!drag||event.pointerId!==drag.pid)return;
 const d=drag,box=targetBox(d.s);if(!box){releaseDrag();return}
 d.pointerX=event.clientX;d.pointerY=event.clientY;d.w=box.w;d.h=box.h;d.moves++;
 // Preserve the exact normalized point actually grabbed on the tray artwork.
 // The pointer stays attached to that point throughout the free drag at target size.
 // No near-target magnet, interpolation, pointer offset, or position jump.
 const left=d.pointerX-d.ax*box.w,top=d.pointerY-d.ay*box.h;
 d.x=left+box.w/2;d.y=top+box.h/2;
 const pt=toScene(d.x,d.y);
 d.close=Math.hypot(pt.x-d.s.cx,pt.y-d.s.cy)<=SNAP;
 const root=layer.getBoundingClientRect(),v=d.visual;
 if(v.style.width!==box.w+'px')v.style.width=box.w+'px';
 if(v.style.height!==box.h+'px')v.style.height=box.h+'px';
 v.style.transform=`translate3d(${left-root.left}px,${top-root.top}px,0)`;
 v.dataset.near=d.close?'true':'false';v.dataset.snapped='false';
}
function releaseDrag(animate=false){
 if(!drag)return;const d=drag,{origin,visual,s,pid}=d;
 // Clear first: releasing capture may synchronously emit lostpointercapture.
 drag=null;highlight(s.id,false);origin.classList.remove('drag-origin');
 try{if(workspace.hasPointerCapture(pid))workspace.releasePointerCapture(pid)}catch{}
 if(animate&&origin.isConnected){origin.classList.remove('wrong');void origin.offsetWidth;origin.classList.add('wrong');const r=origin.getBoundingClientRect(),root=layer.getBoundingClientRect();visual.style.transition='transform .24s cubic-bezier(.2,.7,.2,1.1),width .24s,height .24s,opacity .24s';visual.style.width=r.width+'px';visual.style.height=r.height+'px';visual.style.transform=`translate3d(${r.x-root.left}px,${r.y-root.top}px,0)`;visual.style.opacity='0';setTimeout(()=>visual.remove(),250)}else visual.remove();
}
function cancelInteraction(){releaseDrag();clearSelected();layer.innerHTML=''}
tray.addEventListener('pointerdown',e=>{
 const origin=e.target.closest('.tray-sticker');if(!origin||drag||state.transitioning||e.button>0||!e.isPrimary)return;e.preventDefault();clearSelected();
 const s=stickerMap.get(origin.dataset.id);if(!s||state.placedIds.has(s.id)||!visible(s.id))return;
 const box=targetBox(s),thumb=origin.querySelector('.sticker-geometry')?.getBoundingClientRect();if(!box||!thumb||!thumb.width||!thumb.height)return;
 const ax=unit((e.clientX-thumb.left)/thumb.width),ay=unit((e.clientY-thumb.top)/thumb.height);
 const visual=document.createElement('div');visual.className='drag-visual';
 visual.style.width=box.w+'px';visual.style.height=box.h+'px';
 visual.innerHTML=`<svg viewBox="${-s.w/2} ${-s.h/2} ${s.w} ${s.h}" preserveAspectRatio="xMidYMid meet">${sticker(s.id,s.w,s.h)}</svg>`;
 layer.append(visual);origin.classList.add('drag-origin');
 drag={pid:e.pointerId,origin,visual,s,w:box.w,h:box.h,ax,ay,pointerType:e.pointerType,startX:e.clientX,startY:e.clientY,close:false,moves:0};
 workspace.dataset.lastDragAlignment='';
 // Capture on stable workspace, not the thumbnail that renderTray may replace.
 // Window-level listeners continue to follow the active pointer when crossing
 // the artwork, tray, controls, and other document regions.
 try{workspace.setPointerCapture(e.pointerId)}catch{}
 updateDrag(e);
});
window.addEventListener('pointermove',e=>{if(drag?.pid!==e.pointerId)return;if(drag.captureLost&&e.pointerType==='mouse'&&e.buttons===0){releaseDrag();return}if(e.cancelable)e.preventDefault();updateDrag(e)},{capture:true,passive:false});
window.addEventListener('pointerup',e=>{
 if(drag?.pid!==e.pointerId)return;if(e.cancelable)e.preventDefault();
 updateDrag(e);if(!drag)return;const {s,close,origin,startX,startY}=drag;
 const tap=Math.hypot(e.clientX-startX,e.clientY-startY)<7;measureDrag(drag);
 // Only release commits an exact placement; there is never a visual snap during movement.
 if(close&&!tap){releaseDrag();place(s.id)}else if(tap){releaseDrag();selected=s.id;origin.classList.add('selected');highlight(s.id,true)}else releaseDrag(true);
},{capture:true,passive:false});
window.addEventListener('pointercancel',e=>{if(drag?.pid===e.pointerId)releaseDrag()},{capture:true});
// Some webviews lose pointer capture while the pointer is still held.
 // Window-level listeners continue the same drag; only pointerup/cancel or blur ends it.
 workspace.addEventListener('lostpointercapture',e=>{if(drag?.pid===e.pointerId)drag.captureLost=true});
window.addEventListener('blur',()=>{if(drag)cancelInteraction()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&drag)cancelInteraction()});
tray.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){const b=e.target.closest('.tray-sticker');if(!b)return;e.preventDefault();clearSelected();selected=b.dataset.id;b.classList.add('selected');highlight(selected,true);scene.querySelector(`.slot[data-id="${selected}"]`)?.focus()}});
scene.addEventListener('click',e=>{if(!selected||state.transitioning)return;const slot=e.target.closest('.slot');if(slot){const id=selected;clearSelected();if(slot.dataset.id===id)place(id)}});
scene.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&selected){const slot=e.target.closest('.slot');if(slot?.dataset.id===selected){e.preventDefault();let id=selected;clearSelected();place(id)}}});
let panFrame=0,panEpoch=0,panTimer=0,panEnd=null;
function clearPanVisual(){
 scene.style.removeProperty('transition');scene.style.removeProperty('transform');scene.style.removeProperty('width');scene.style.removeProperty('will-change');scene.style.removeProperty('transform-origin');
}
function stopPan(){
 if(panFrame)cancelAnimationFrame(panFrame);panFrame=0;if(panTimer)clearTimeout(panTimer);panTimer=0;if(panEnd)scene.removeEventListener('transitionend',panEnd);panEnd=null;
 panEpoch++;state.transitioning=false;workspace.classList.remove('panning');clearPanVisual();
}
function gotoPage(direction){
 if(state.transitioning||![-1,1].includes(direction))return;
 const next=cursor()+direction;if(next<0||next>=pageTotal())return;
 const from=viewPage(),to=state.mode==='tablet'?next*2:next,page=to,width=span(),left=Math.min(from,to)*1024,forward=to>from;
 cancelInteraction();state.transitioning=true;workspace.classList.add('panning');updateControls();const epoch=++panEpoch;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?0:430;
 let start=0,n=0,finished=false;
 function finish(now){
  if(finished||epoch!==panEpoch)return;finished=true;
  if(panFrame)cancelAnimationFrame(panFrame);panFrame=0;if(panTimer)clearTimeout(panTimer);panTimer=0;if(panEnd)scene.removeEventListener('transitionend',panEnd);panEnd=null;
  // Exact crop is restored atomically after the compositor slide. The final picture has identical coordinates.
  state.page=page;state.transitioning=false;clearPanVisual();updateView();workspace.classList.remove('panning');
  scene.dataset.panFrames=String(n);scene.dataset.panDuration=String(Math.round(now-start));scene.dataset.panMethod='composited-translate';save();renderTray();
 }
 if(!duration){start=performance.now();n=1;finish(start);return}
 // Temporarily render the same single panorama at twice the phone viewport width.
 // Translating this already-painted SVG by half its own width moves precisely 1024 SVG units.
 // Only the compositor transform animates; the SVG vector geometry, artwork, and sticker positions are unchanged.
 scene.style.width='200%';scene.style.transformOrigin='left top';scene.style.willChange='transform';scene.style.transition='none';scene.style.transform=`translate3d(${forward?0:-50}%,0,0)`;scene.setAttribute('viewBox',`${left} 0 ${width*2} 1152`);
 void scene.getBoundingClientRect().width;
 panEnd=e=>{if(e.target===scene&&e.propertyName==='transform')finish(performance.now())};scene.addEventListener('transitionend',panEnd);
 function monitor(now){if(epoch!==panEpoch||finished)return;n++;panFrame=requestAnimationFrame(monitor)}
 panFrame=requestAnimationFrame(now=>{
  if(epoch!==panEpoch)return;start=now;n=1;
  scene.style.transition=`transform ${duration}ms cubic-bezier(.46,.03,.52,.98)`;scene.style.transform=`translate3d(${forward?-50:0}%,0,0)`;
  panFrame=requestAnimationFrame(monitor);panTimer=setTimeout(()=>finish(performance.now()),duration+110);
 });
}
$('prev').addEventListener('click',()=>gotoPage(-1));$('next').addEventListener('click',()=>gotoPage(1));
$('reset').addEventListener('click',()=>{if(state.transitioning)return;cancelInteraction();current().forEach(s=>state.placedIds.delete(s.id));save();renderPlacements();renderTray()});
function setMode(mode){
 if(mode===state.mode&&!state.transitioning){workspace.classList.toggle('phone-mode',mode==='phone');updateView();renderTray();return}
 stopPan();cancelInteraction();state.mode=mode;workspace.classList.toggle('phone-mode',mode==='phone');updateView();renderTray();
}
let resize;
addEventListener('resize',()=>{if(drag)cancelInteraction();clearTimeout(resize);resize=setTimeout(()=>setMode(innerWidth<768?'phone':'tablet'),65)});
let swipe=null;
scene.addEventListener('pointerdown',e=>{if(state.mode==='phone'&&!state.transitioning&&!drag&&!selected&&e.pointerType==='touch'&&!e.target.closest('.slot'))swipe={id:e.pointerId,x:e.clientX,y:e.clientY}});
scene.addEventListener('pointerup',e=>{if(swipe?.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.55)gotoPage(dx<0?1:-1)});
scene.addEventListener('pointercancel',()=>swipe=null);
workspace.classList.toggle('phone-mode',state.mode==='phone');updateView();renderPlacements();renderTray();
