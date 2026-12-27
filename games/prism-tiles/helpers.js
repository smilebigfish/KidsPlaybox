'use strict';
const $=s=>document.getElementById(s),parts=$('parts'),dock=$('dock'),edit=$('edit'),view=$('view'),cube=$('cube'),world=$('world'),fx=$('fx');
const gems=['#15acf5','#ff9234','#ffda39','#2ae291','#bc7cf5','#ff5146'],gemNames=['藍','橙','黃','綠','紫','紅'];
const solid=d=>'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="'+d+'"/>',stroke=(d,w=2.5)=>'<path d="'+d+'" stroke-width="'+w+'"/>';
const iconShapes={
 blank:stroke('M3 25l17-9 19 9-18 9ZM3 25v5l18 9 18-9v-5M21 34v5',2.25)+stroke('M21 2v12M15 8h12',3.5),
 suv:solid('M2 26V15l3-6h21l7 8 7 1 2 3v9h-3a6 6 0 0 0-12 0H16a6 6 0 0 0-12 0H1v-4ZM8 11l-2 6h10v-6Zm11 0v6h11l-5-6Z')+'<circle cx="10" cy="30" r="3.6" stroke-width="3.1"/><circle cx="33" cy="30" r="3.6" stroke-width="3.1"/>',
 castle:solid('M0 17 6 5l5 12Zm1 1h10v21H1Zm4 3v5h2v-5Zm7 1h19v17h-5v-5a4.5 4.5 0 0 0-9 0v5h-5ZM14 13 21 1l8 12ZM15 14h13v7H15Zm5 1v4h3v-4Zm12 2 5-12 6 12Zm0 1h10v21H32Zm4 3v5h2v-5Z'),
 tower:solid('m14 9 7-6 8 6Zm2 1h11v8H16Zm2 1v6h2v-6Zm5 0v6h2v-6ZM13 19h17v3H13Zm3 4h11l1 6H15Zm-1 8h13l2 7H13Zm4 3v4h5v-4ZM10 39h23v2H10Z')+stroke('M21 2v2M14 15h15'),
 rocket:solid('M15 10q1-5 6-9 5 4 6 9Zm0 1h12q4 10-2 22h-8q-6-12-2-22Zm2 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0Zm-5 4 3 10-8 5q-1-10 5-15Zm18 0q6 5 5 15l-8-5ZM18 35h6l-3 6Z'),
 tunnel:stroke('M3 23 26 9l14 7v14L17 42 3 36Zm0 0 14 6 23-13M17 29v13M7 34v-7l6 3v7ZM10 19l14 6v13m-6-24 14 7v13',1.65)+'<path fill="currentColor" opacity=".63" d="m5 23 21-13 12 6-21 12Z"/>',
 undo:stroke('M9 15a15 15 0 1 1-1.1 12M8 7v9h9',3.4),
 play:'<path stroke-width="3.5" fill="currentColor" d="M10 6.5 35 21 10 35.5Z"/>',
 pause:stroke('M14 9v24m14-24v24',7),
 shake:stroke('M11 20h21M13 20v11m17-11v11M4 11l-2 5 3 5-3 5 2 5m34-20 2 5-3 5 3 5-2 5')+'<path fill="currentColor" d="m10 19 3-6h16l3 6Z"/>',
 light:solid('m2 11 9-9 7 5L7 18Zm5 11L22 7q6 1 12 7L14 34q-6-6-7-12ZM18 32l14-14a10 10 0 0 1-14 14Z')+stroke('m33 33 5 5m-13-2 1 5m10-16 5 1'),
 sun:'<circle cx="21" cy="21" r="8.3" fill="currentColor"/>'+stroke('M21 2v5m0 28v5M2 21h5m28 0h5M8 8l3 3m20 20 3 3M8 34l3-3m20-20 3-3',2.8),
 moon:solid('M35 28A16 16 0 0 1 14 6a16.4 16.4 0 1 0 21 22Z')+stroke('M29 5v10m-5-5h10m2 6v5m-2.5-2.5h5'),
 speaker:'<path fill="currentColor" d="M4 16h6l9-8v26l-9-8H4Z"/>'+stroke('M25 15q5 6 0 12m5-16q8 10 0 20m4-24q11 14 0 28'),
 mute:'<path fill="currentColor" d="M4 16h6l9-8v26l-9-8H4Z"/>'+stroke('M26 15l11 12m0-12L26 27',3),
 spin:stroke('M14 10a14 14 0 1 1-6 12m-3 5 3-7 7 4M17 9l5 1-1 5')+'<rect x="15" y="16" width="12" height="12" rx="2" transform="rotate(20 21 22)"/>',
 flip:stroke('M4 32h34M7 29V8h15m7 0q9 5 8 14m-6-4 6 5 4-7M7 29l17-17 9 9-8 8Z'),
 copy:'<rect x="5" y="5" width="22" height="22" rx="3"/><rect x="15" y="15" width="22" height="22" rx="3" fill="#85766a"/>'+stroke('M26 20v12m-6-6h12'),
 trash:stroke('M6 11h30M16 10V6h10v4M9 12l2 23h20l2-23m-15 6v11m6-11v11'),
 ok:stroke('m6 22 10 10L36 10',4)
};
iconShapes.redo='<g transform="translate(42,0) scale(-1 1)">'+iconShapes.undo+'</g>';
function icon(name){return '<svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">'+iconShapes[name]+'</svg>'}
function btn(id,label,ic,cls=''){let b=document.createElement('button');b.id=id;b.className=cls;b.setAttribute('aria-label',label);if(ic)b.innerHTML=icon(ic);return b}
function palette(parent,cb){gems.forEach((c,k)=>{let b=btn(parent.id+'-gem'+k,gemNames[k]+'色',null,'gem');b.style.setProperty('--c',c);b.dataset.color=k;parent.append(b);b.onclick=e=>{e.stopPropagation();cb(k)}})}
function miniature(i){
 const wheel='<g stroke-width="1.25" stroke="#635c52" fill="url(#porcelain)"><path d="m3 39 43-20 21 7-45 23Z"/><path d="m3 39 19 10 45-23v5L22 55 3 44Z"/><path d="m6 38 18 7 38-18-17-5Z" fill="#d6d3cd"/><g transform="rotate(20 39 40)"><ellipse cx="33" cy="53" rx="5" ry="8"/><ellipse cx="55" cy="29" rx="5" ry="8"/><ellipse fill="#aaa39d" cx="33" cy="53" rx="2" ry="4"/><ellipse fill="#aaa39d" cx="55" cy="29" rx="2" ry="4"/></g></g>';
 let k=i===4, rect=i===5, w=i===3?64:rect?64:58,h=rect?36:w,l=36-w/2,t=36-h/2;
 let corners=i===7?Array.from({length:6},(_,n)=>[36+32*Math.cos(n*Math.PI/3),36+32*Math.sin(n*Math.PI/3)]):k?[[36,9],[68,64],[4,64]]:[[l,t],[72-l,t],[72-l,72-t],[l,72-t]];
 let poly='M'+corners.map(p=>p.join(' ')).join('L')+'Z',holes='';
 if(i===7)holes='M'+corners.map(([x,y])=>[36+(x-36)*.76,36+(y-36)*.76].join(' ')).join('L')+'Z';else if(k)holes='M36 23 56 57H16Z';
 else if(i===1)for(let a of [14,39])for(let b of [14,39])holes+='M'+a+' '+b+'h19v19H'+a+'Z';
 else if(i===2)holes='M18 59V34a18 18 0 0 1 36 0v25Z';
 else holes='M'+(l+6)+' '+(t+6)+'h'+(w-12)+'v'+(h-12)+'h-'+(w-12)+'Z';
 let p='<path fill="'+([1,2].includes(i)?'none':'#ffffff64')+'" d="'+poly+'"/><path d="'+poly+holes+'" stroke="#5a524aa8" stroke-width="1.45" stroke-linejoin="round" fill-rule="evenodd" fill="url(#porcelain)"/>';
 corners.forEach(([x,y],j)=>{let [xx,yy]=corners[(j+1)%corners.length];let dx=xx-x,dy=yy-y,d=Math.hypot(dx,dy);p+='<g transform="translate('+x+' '+y+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')"><rect x="'+(.12*d)+'" y="2" width="'+d*.28+'" height="2.8" rx="1" fill="url(#seam)"/><rect x="'+(.6*d)+'" y="2" width="'+d*.28+'" height="2.8" rx="1" fill="url(#seam)"/><circle r="1.5" cx="'+(k?6:3.4)+'" cy="3.65" fill="#b0a99d" stroke="#fff"/></g>'});
 return '<svg viewBox="0 0 72 72">'+(i===6?wheel:p)+'</svg>'
}
const types=['square','window','door','large','triangle','rect','wheels','hex'];
const labels=['方片','四格窗','拱門','大方片','三角片','長方片','輪組','六角片'];
types.forEach((type,i)=>{let row=document.createElement('div');row.className='slot';row.id='slot'+i;let b=btn(type,labels[i],null,'piece');b.innerHTML=miniature(i);let d=document.createElement('div');d.className='dots';d.id='dots'+i;palette(d,k=>uiColor(i,k));row.append(b,d);parts.append(row)});
function sep(){let e=document.createElement('div');e.className='sep';dock.append(e)}
const presets=['suv','castle','tower','rocket','tunnel'];
dock.append(btn('blank','空白桌面／從頭搭建','blank','preset'));
presets.forEach((n,i)=>dock.append(btn(n,['越野車','雙塔城堡','六角燈塔','火箭','稜鏡長廊'][i],n,'preset')));
sep();dock.append(btn('undo','復原','undo'),btn('redo','重做','redo'));let row=document.createElement('div');row.className='row';dock.append(row);
dock.append(btn('play','播放模型動畫','play'),btn('shake','震動桌面','shake'));sep();
dock.append(btn('light','聚光燈','light'),btn('sun','切換白天或暗房','sun'));
for(let a of [['beam','光束角度',65],['warm','光色',62]]){let b=document.createElement('input');b.type='range';b.id=a[0];b.setAttribute('aria-label',a[1]);b.value=a[2];dock.append(b)}
sep();dock.append(btn('speaker','音效','speaker'));
palette(edit,c=>recolor(c));
for(let [n,l] of [['spin','轉向'],['flip','翻轉立起'],['copy','複製'],['trash','回收'],['ok','放置']])edit.append(btn(n,l,n));
function updateCube(a,e){
 let c=Math.cos(a),s=Math.sin(a),u=Math.sin(e),v=Math.cos(e);
 let proj=([x,y,z])=>[(x*c-z*s)*27,((x*s+z*c)*u-y*v)*27];
 let f=[];
 for(let ax of [0,1,2])for(let sign of [-1,1]){
 let depth=sign*[s*v,u,c*v][ax];if(depth<=.001)continue;
 function face(x,y){return proj([[sign,y,x],[x,sign,y],[x,y,sign]][ax]).join(',')}
 function box(k){return [[-k,-k],[k,-k],[k,k],[-k,k]].map(p=>face(...p)).join(' ')}
 f.push('<g data-wall="'+(ax*2+(sign>0?1:0))+'"><polygon fill="rgba(255,249,233,'+[.33,.48,.22][ax]+')" stroke="#fff6dc99" stroke-width="1.1" stroke-linejoin="round" points="'+box(.99)+'"/><polygon fill="'+(ax===0?'#fff8e98a':'none')+'" points="'+box(.29)+'" stroke="#fffaf0ed" stroke-width="2.2" pointer-events="none"/></g>')
 }
 cube.innerHTML=f.join('')
}
updateCube(.87,.345);
