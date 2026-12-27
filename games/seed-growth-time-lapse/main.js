'use strict';
const PLANTS=[
 {zh:'向日葵',en:'Sunflower',seed:'oval',color:'#d6a146',height:123},
 {zh:'鬱金香',en:'Tulip',seed:'bulb',color:'#da7480',height:137},
 {zh:'牽牛花',en:'Morning Glory',seed:'triangle',color:'#a88ec7',height:132},
 {zh:'蒲公英',en:'Dandelion',seed:'slender',color:'#e2b852',height:149},
 {zh:'玫瑰',en:'Rose',seed:'oval',color:'#d56f88',height:128},
 {zh:'繡球花',en:'Hydrangea',seed:'tiny',color:'#9eabdc',height:130}
];
const STAGES=['種子','萌芽','幼苗','花苞','綻放'],STAGE_EN=['Seed','Sprout','Leaf','Bud','Bloom'],LAB=['播種發芽','幼苗抽高','孕育花苞','繁花綻放'];
const TOOLS=[['water','iconWater','澆水'],['sun','iconSun','陽光'],['fertilize','iconTrowel','施肥'],['lens','iconLens','放大鏡']];
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const U=(id,transform='')=>'<use href="#'+id+'"'+(transform?' transform="'+transform+'"':'')+'/>';
const P=(d,f='none',s='none',w=1.4,extra='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const E=(cx,cy,rx,ry,f,s='none',w=1.4,extra='')=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+extra+'/>';
const C=(cx,cy,r,f,s='none',w=1.4,extra='')=>E(cx,cy,r,r,f,s,w,extra);
const R=(x,y,w,h,rx,f,s='none',sw=1.3,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+extra+'/>';
const T=(x,y,t,size=20,fill='#695138',weight=700,anchor='middle',extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'" '+extra+'>'+esc(t)+'</text>';
const G=(id)=>'url(#'+id+')';
const col=(mono,color)=>mono?'#fff':color;
const ink=(mono,color='#57804b')=>mono?'#30332f':color;
function rng(i){let x=Math.sin(i*127.1+52.7)*43758.5453;return x-Math.floor(x)}
function grp(x,y,content,scale=1,rot=0,extra=''){return '<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+scale+')" '+extra+'>'+content+'</g>'}
function leaf(mono,kind='heart',angle=0,scale=1){
 const d=kind==='long'?'M0 0Q-13-31 2-83Q27-38 0 0Z':kind==='serrated'?'M0 0L-13-12-11-21-23-28-18-35-28-43-18-48-19-57-9-59 0-76 9-59 20-57 17-48 28-43 19-35 24-28 12-21 13-12Z':kind==='lobe'?'M0 0Q-8-11-22-18L-11-28-27-38-8-45-19-55-5-59 0-77 7-60 19-54 9-46 27-37 12-28 21-18Q7-9 0 0Z':'M0 0Q-14-12-24-25Q-45-46-27-58Q-13-67 0-50Q13-67 27-58Q45-46 24-25Q14-12 0 0Z';
 let s=P(d,col(mono,G(kind==='serrated'?'darkLeaf':'leaf')),ink(mono),1.5);
 if(kind==='long'){s+=P('M0-3Q8-36 2-78M1-17Q-2-38 1-57','none',ink(mono,'#709a58'),1.1);if(!mono)s+=P('M-5-14Q-8-40 0-65','none','#d9e7a8',2)}
 else {s+=P(kind==='heart'?'M0-3V-47M0-18Q-7-26-16-32M0-28Q13-35 21-43M0-39Q-10-48-21-50':'M0-3V-64M0-18Q-7-26-16-32M0-28Q13-35 21-43M0-39Q-10-48-21-50M0-49Q9-52 15-57','none',ink(mono,'#678b50'),1.1);if(!mono)s+=P('M-7-31Q-12-44-18-48','none','#c9d793',1.4)}
 return '<g transform="rotate('+angle+') scale('+scale+')">'+s+'</g>'
}
function seed(id,mono=false){
 let c=col(mono,'#c39a68'),s=ink(mono,'#684a32');let out='';
 if(id===1)out=P('M0 17Q-22 8-18-11Q-12-25 0-24Q12-25 18-11Q22 8 0 17Z',col(mono,'#ddb68d'),s,1.7)+P('M-2-21Q-9-1 0 16M6-20Q15-1 5 13','none',s,1.2);
 else if(id===2)out=P('M-15 12Q-23-6-4-20Q11-16 18 9Q5 19-15 12Z',col(mono,'#ac855c'),s,1.6)+P('M-7-15Q3-5 8 10','none',s,1.2);
 else if(id===3)out=E(0,0,5,15,c,s,1.2)+P('M0-13V-32M0-29L-13-41M0-29L-7-43M0-29L0-44M0-29L7-43M0-29L13-41','none',ink(mono,'#e9e4c9'),1.2);
 else if(id===5)out=E(0,0,6.5,9,c,s,1.2)+E(-10,8,3.5,5,c,s,1)+E(11,7,3,4,c,s,1);
 else out='<g transform="rotate(-40)">'+E(0,0,11,19,c,s,1.5)+P('M0-15Q3-4 0 15','none',ink(mono,'#dec094'),1.6)+'</g>';
 return out
}
function rootArt(id,stage,mono){
 if(stage===0)return P('M200 378Q201 385 197 391','none',ink(mono,'#e2c3a0'),2.3)+grp(200,370,seed(id,mono),id===1?1.04:id===5?1.6:id===3?1.15:1.12);
 let depth=[0,42,75,104,126][stage];let s=P('M200 332Q194 '+(342+depth*.22)+' 204 '+(336+depth*.59)+'T195 '+(330+depth),'none',ink(mono,'#dbbd8d'),stage===4?3.3:2.8);
 if(stage===1)s+=grp(194,351,seed(id,mono),.64,-12);
 for(let i=0;i<stage*3;i++){
  const side=i%2?1:-1,t=(i+1)/(stage*3+1),y=333+depth*t*.83,x=200+Math.sin(i*2)*3,dx=side*(18+stage*8+18*rng(i+id*9))*(1-t*.5),dy=14+18*rng(i+17);
  const ey=Math.min(463,y+dy),ex=x+dx;
  s+=P('M'+x+' '+y+'Q'+(x+dx*.6)+' '+(y+dy*.22)+' '+ex+' '+ey,'none',ink(mono,'#d5ae7c'),Math.max(.9,2.1-t));
  if(stage>=3){for(let j=0;j<2;j++){let xx=x+dx*(.45+j*.23),yy=y+(ey-y)*(.45+j*.25);s+=P('M'+xx+' '+yy+'Q'+(xx+side*8)+' '+(yy-2)+' '+(xx+side*(12+j*4))+' '+(Math.min(464,yy+11+j*4)),'none',ink(mono,'#cda477'),.85)}}
 }
 return s
}
function sunflower(mono){
 let s='';for(let ring=0;ring<2;ring++){let n=ring?19:16,sc=ring?.8:1;for(let i=0;i<n;i++){let a=i*360/n+(ring?9:0);s+=grp(0,0,P('M-12-15Q-19-49 0-75Q18-49 12-15Q0-4-12-15Z',col(mono,G('petalGold')),ink(mono,'#b37e35'),1.25)+P('M0-25Q0-51 0-68','none',ink(mono,'#dfac48'),.85),sc,a)}}
 s+=C(0,0,35,col(mono,G('disk')),ink(mono,'#95612d'),1.8)+C(0,0,27,col(mono,'#80532e'),ink(mono,'#a8753b'),1.1);
 for(let i=0;i<92;i++){let a=i*2.3999632,r=Math.sqrt(i/92)*30;s+=C(Math.cos(a)*r,Math.sin(a)*r,mono?.85:1.4,mono?'#555':i%4===0?'#d9a751':'#b7803b','none')}
 return s
}
function tulip(mono){
 return P('M-39 9Q-69-21-41-66Q-19-52 0-24Q16-54 42-67Q65-20 41 9Q0 47-39 9Z',col(mono,G('petalPink')),ink(mono,'#a95169'),1.5)+P('M-18 20Q-42-15-17-74Q-1-60 0-20Q9-56 27-72Q49-19 21 18Q0 34-18 20Z',col(mono,G('petalPink')),ink(mono,'#a95169'),1.6)+P('M-39-5Q-38-44-56-48Q-61-1-34 19Q-11 40 0 28Q-28-8-39-5Z',col(mono,G('petalPink')),ink(mono,'#b05b71'),1.3)+P('M39-5Q38-44 56-48Q61-1 34 19Q11 40 0 28Q28-8 39-5Z',col(mono,G('petalPink')),ink(mono,'#b05b71'),1.3)+P('M0 29Q-11 17-17-4Q-20-29-5-58Q18-18 19 0Q15 21 0 29Z',col(mono,G('petalPink')),ink(mono,'#b05b71'),1.3)+P('M-3 18Q-10-8-6-37M21 9Q35-12 42-37M-22 14Q-39-4-42-31','none',ink(mono,'#f3a3ac'),1.05)
}
function glory(mono){
 let s=P('M0 4Q-8 33-7 40Q0 45 8 40L13 4Z',col(mono,'#bdadd8'),ink(mono,'#8973ae'),1.3);
 s+=P('M0-54Q23-67 41-50Q70-43 68-15Q81 13 53 31Q47 56 17 51Q0 70-22 50Q-50 56-59 29Q-84 9-65-17Q-70-45-41-51Q-22-67 0-54Z',col(mono,G('glory')),ink(mono,'#7b65a8'),1.6);
 for(let i=0;i<5;i++){let a=i*72;s+=grp(0,0,P('M0 0Q-8-25-5-49Q0-22 7-7Z',mono?'#fff':'#efe1ef',ink(mono,'#c1a9db'),.9),1,a)}
 s+=P('M0-13L8-3L21 3L8 8L0 20L-8 8L-21 3L-8-3Z',col(mono,'#fff8e7'),ink(mono,'#e0c4e9'),1)+C(0,3,4,col(mono,'#f3d7a4'),ink(mono,'#d3ac7f'),.8);
 for(let i=0;i<5;i++)s+=grp(0,0,P('M0-25Q-9-37-8-47','none',ink(mono,'#967dbb'),.8),1,i*72+25)
 return s
}
function dandelion(mono,puff=false){
 let s='';
 if(puff){s+=C(0,0,15,col(mono,'#b28f59'),ink(mono,'#927348'),1);for(let i=0;i<38;i++){if(puff>1&&rng(i+100)<(puff-1)*.30)continue;let a=i*360/38,r=50+8*rng(i);s+=grp(0,0,P('M0-7V-'+r+'M0-'+r+'L-5-'+(r+4)+'M0-'+r+'L5-'+(r+4),'none',ink(mono,'#f8f3da'),mono?.85:1.4)+C(0,-r,mono?.9:1.4,col(mono,'#fefbf1'),ink(mono,'#d4c8a2'),.4),1,a)}return s}
 for(let ring=0;ring<3;ring++){let n=ring===0?28:ring===1?24:20;for(let i=0;i<n;i++){let sc=1-ring*.2,a=i*360/n+ring*7;s+=grp(0,0,P('M-3-8Q-8-33-3-51L-6-57-1-55 0-60 3-55 6-57 4-49Q8-30 3-8Z',col(mono,G('petalGold')),ink(mono,'#c69136'),.75),sc,a)}}
 s+=C(0,0,10,col(mono,'#e6ae3c'),ink(mono,'#bf8c38'),1);
 return s
}
function rose(mono){
 let s=P('M0-59Q29-69 42-44Q67-35 62-11Q75 14 51 29Q50 55 21 54Q0 72-23 53Q-49 57-55 30Q-77 13-62-12Q-69-40-43-45Q-28-69 0-59Z',col(mono,G('petalRoseDark')),ink(mono,'#994661'),1.8);
 for(let i=0;i<6;i++){let a=i*60+12;s+=grp(0,0,P('M-25 23Q-62 3-47-31Q-32-52-3-41Q16-47 32-22Q26-1 4 8Q-9 29-25 23Z',col(mono,i%2?G('petalRoseDark'):G('petalRose')),ink(mono,'#a4516c'),1.3)+P('M-39-22Q-24-36-5-32','none',ink(mono,'#efa4b1'),.8),.93,a)}
 for(let i=0;i<4;i++){let a=i*90-8;s+=grp(0,0,P('M-9 16Q-39 2-27-22Q-16-35 3-26Q30-24 27-7Q15 12-9 16Z',col(mono,G('petalRose')),ink(mono,'#a4516c'),1.2),.83,a)}
 s+=P('M-15 3Q-28-13-10-20Q12-24 20-8Q28 10 6 20Q-14 17-15 3Z',col(mono,G('petalRoseDark')),ink(mono,'#963b55'),1.3)+P('M-7 7Q-14-4-5-10Q4-15 12-7Q15 2 8 7Q-1 10-3 3','none',ink(mono,'#efacb8'),1.8);
 return s
}
function hydrangea(mono){
 let s=P('M-58 8Q-70-18-40-42Q-12-65 14-53Q49-64 67-30Q82-3 52 26Q20 46-20 35Q-53 36-58 8Z',col(mono,'#a3b2d7'),ink(mono,'#8495c3'),1.4);
 const pts=[[-39,-19],[-12,-39],[19,-38],[45,-20],[-50,4],[-26,-2],[2,-15],[28,-5],[56,4],[-37,23],[-9,18],[20,15],[44,25],[-17,-21],[8,-43],[1,36],[25,34],[-4,1],[15,0]];
 for(let i=0;i<pts.length;i++){let [x,y]=pts[i],q=.75+.22*rng(i+7);let f='';for(let j=0;j<4;j++)f+=grp(0,0,P('M0 2Q-15-4-13-15Q-7-25 0-19Q10-24 14-15Q15-3 0 2Z',col(mono,G(i%3?'hydra':'hydraPink')),ink(mono,'#858ec0'),1.1)+P('M0 0L0-13','none',ink(mono,'#a5a7d3'),.7),.65,j*90+15);f+=C(0,0,2.8,col(mono,'#f1dea6'),ink(mono,'#b8a47b'),.65);s+=grp(x,y,f,q,17*rng(i))}
 return s
}
const BLOOMS=[sunflower,tulip,glory,dandelion,rose,hydrangea];
function bud(id,mono){
 let s=P('M-25 11Q-37-14-22-44Q-6-64 0-65Q17-59 26-43Q39-14 24 12Q0 32-25 11Z',col(mono,id===0?G('petalGold'):id===1?G('petalPink'):id===2?G('glory'):id===3?'#efca70':id===4?G('petalRose'):G('hydra')),ink(mono,'#8c815a'),1.5);
 if(id===5){for(let i=0;i<9;i++){let a=i*2.4,r=14*Math.sqrt(i/8);s+=C(Math.cos(a)*r,Math.sin(a)*r-23,6,col(mono,'#c6c4e6'),ink(mono,'#8e9dc9'),1)}}else s+=P('M0 19Q-13-7-4-43M17 12Q23-17 10-46M-15 12Q-26-14-14-43','none',ink(mono,'#b18e75'),1.05);
 for(let i=0;i<3;i++)s+=grp(0,15,P('M0 8Q-15-12-13-37Q-2-25 9-1Z',col(mono,G('leaf')),ink(mono,'#608753'),1.2),1,-38+i*38);
 return s
}
function above(id,stage,mono,puff=false){
 if(!stage)return '';
 let top=stage===1?287:stage===2?(id===3?300:id===1?255:215):stage===3?164:PLANTS[id].height;
 let s='',stemColor=ink(mono,'#527b4a'),main=mono?'#fff':G('stem');
 if(id===2&&stage>=2){s+=P('M200 330Q166 303 197 273Q227 245 201 220Q168 190 199 '+top,'none',stemColor,7)+P('M200 330Q166 303 197 273Q227 245 201 220Q168 190 199 '+top,'none',mono?'#fff':'#a0bd72',3.1);if(stage>1)s+=P('M202 247Q240 235 235 215Q232 207 226 213Q222 219 229 220','none',stemColor,1.9)}
 else if(id===3){s+=P('M196 330Q190 '+((330+top)/2)+' 196 '+top+'L204 '+top+'Q200 '+((330+top)/2)+' 204 330Z',main,stemColor,1.5)}
 else s+=P('M195 330Q190 '+((330+top)/2)+' 198 '+top+'L205 '+top+'Q200 '+((330+top)/2)+' 205 330Z',main,stemColor,1.4);
 if(stage===1){
  s+=grp(200,299,leaf(mono,'long',-58,.45))+grp(199,291,leaf(mono,'long',65,.42));return s
 }
 const k=stage===2?.75:1;
 if(id===0){s+=grp(200,313,leaf(mono,'heart',-70,k*1.05))+grp(202,294,leaf(mono,'heart',65,k*.94))+grp(200,264,leaf(mono,'heart',-58,k*.9))+grp(201,244,leaf(mono,'heart',54,k*.8));if(stage>2)s+=grp(201,204,leaf(mono,'heart',-55,k*.65))}
 if(id===1){s+=grp(200,330,leaf(mono,'long',-31,k*1.6))+grp(199,330,leaf(mono,'long',30,k*1.7))+grp(201,313,leaf(mono,'long',43,k*1.22))+grp(200,284,leaf(mono,'long',-38,k*.95))}
 if(id===2){s+=grp(188,298,leaf(mono,'heart',-95,k*.85))+grp(210,274,leaf(mono,'heart',71,k*.8))+grp(203,225,leaf(mono,'heart',-70,k*.76));if(stage>2)s+=grp(189,186,leaf(mono,'heart',64,.64))}
 if(id===3){for(let i=0;i<6;i++)s+=grp(200,329,leaf(mono,'lobe',-80+i*31,k*(i%2?1.01:1.16)))}
 if(id===4){for(let i=0;i<4;i++){let side=i%2?1:-1,y=309-i*32; s+=P('M201 '+y+'Q'+(200+side*20)+' '+(y-8)+' '+(200+side*33)+' '+(y-18),'none',stemColor,2.7)+grp(200+side*29,y-16,leaf(mono,'serrated',side*48,k*.61))+grp(200+side*16,y-9,leaf(mono,'serrated',side*88,k*.45));if(stage>2)s+=P('M'+(200+side*4)+' '+(y+9)+'L'+(200+side*12)+' '+(y+2)+'L'+(200+side*4)+' '+(y-2)+'Z',main,stemColor,1)}}
 if(id===5){s+=grp(199,330,leaf(mono,'serrated',-67,k*1.17))+grp(201,315,leaf(mono,'serrated',67,k*1.15))+grp(199,273,leaf(mono,'serrated',-56,k*.88))+grp(201,255,leaf(mono,'serrated',58,k*.85))}
 if(stage===3)s+=grp(200,top,bud(id,mono),id===3?.73:.9);
 if(stage===4){
  if(id!==3||!puff)s+=grp(200,top+16,leaf(mono,'long',-59,.45))+grp(200,top+16,leaf(mono,'long',58,.45));
  s+=grp(200,top,BLOOMS[id](mono,puff),id===5?1.02:1);
 }
 return s
}
function soil(id,stage,mono=false,pot=true){
 const so=col(mono,G('soil')),line=ink(mono,'#795538');
 let s=E(200,461,123,18,mono?'#fff':'#89643b','none',0,'opacity="'+(mono?'0':'.17')+'"')+
 P('M69 330Q200 302 331 330L308 461Q200 489 92 461Z',so,line,1.8);
 s+='<g clip-path="url(#pot-soil-clip)">'+P('M67 376Q114 365 173 381Q226 393 332 374V414Q276 422 212 409Q132 392 73 419Z',col(mono,'#9b6e45'),mono?'#777':'#6b4b34',mono?1.15:.8)+P('M70 430Q139 414 198 433Q261 449 331 429V481H70Z',col(mono,'#6c4c36'),mono?'#777':'#684530',1);
 for(let i=0;i<39;i++){let x=83+rng(i+20)*235,y=337+rng(i+83)*127,rx=1.4+rng(i+8)*3.4,ry=1+rng(i+11)*1.6;s+=E(x,y,rx,ry,col(mono,i%4?'#b28a5e':'#d4ac76'),ink(mono,'#6c4b34'),.6)}
 s+=rootArt(id,stage,mono)+'</g>';
 s+=E(200,330,131,19,col(mono,G('soilTop')),line,1.6);
 for(let i=0;i<19;i++){let a=i*2.4,r=Math.sqrt(i/19)*117;s+=E(200+Math.cos(a)*r,330+Math.sin(a)*r*.12,2+rng(i+5)*3,1.2+rng(i+8)*1.3,col(mono,'#ba956d'),ink(mono,'#946d4b'),.7)}
 // In top layer, show the stem joining the soil; true plant remains above y330.
 if(stage>0)s+=P('M196 328L196 335Q200 337 204 334V328',col(mono,G('stem')),ink(mono,'#527b4a'),1.3);
 if(pot){s+=P('M61 315Q200 285 339 315L318 464Q200 496 82 464Z',mono?'none':G('glass'),ink(mono,'#78a6aa'),2.4)+E(200,315,139,22,'none',ink(mono,'#6d9da4'),2.7)+E(200,318,128,17,'none',ink(mono,'#c5e4e4'),1.3)+P('M77 344L94 453Q200 480 306 453','none',ink(mono,'#d8edef'),3)+P('M325 336L307 452','none',ink(mono,'#e6f9f5'),3.7);if(!mono)s+=P('M81 340L95 416L102 421L90 343Z','#fcffff','none',0,'opacity=".52"')}
 return s
}
function plantArt(id,stage,mono=false,opt={}){
 let plants=above(id,stage,mono,opt.puff||false),ground=soil(id,stage,mono,opt.pot!==false);
 if(opt.motion&&stage===4)plants='<g class="sway">'+plants+'</g>';
 if(opt.grow&&stage>0)plants='<g class="new-growth">'+plants+'</g>';
 return ground+plants
}
function blossomIcon(id,x,y,sz,mono=false){const content='<g transform="translate(200 326)">'+leaf(mono,'long',-50,.8)+leaf(mono,'long',49,.8)+'</g>'+P('M200 330L200 183','none',ink(mono,'#729459'),5)+grp(200,130,BLOOMS[id](mono,false),id===5?1.05:1);return '<svg x="'+x+'" y="'+y+'" width="'+sz+'" height="'+sz+'" viewBox="110 42 180 306" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+content+'</svg>'}
// State is intentionally small and reversible. Observe permits free scrubbing; challenge asks for one care tool at a time.
const state={id:0,stage:0,mode:'observe',sound:true,lens:false,lensFocus:'flower',effect:'',puff:false,blown:0,grow:false,visited:[0],progress:Array.from({length:6},()=>({observe:0,challenge:0}))};
const ROUTINE=['water','sun','fertilize','water'];
let fxTimer=null,growTimer=null,audio=null,drag=null,previewOpen=false;
const timer=window.setTimeout.bind(window),untimer=window.clearTimeout.bind(window);
function announce(t){const el=$('live');if(el)el.textContent=t}
function setStage(v,fromTool=false){
 v=clamp(Math.round(v),0,4);if(v===state.stage)return false;
 state.stage=v;state.progress[state.id][state.mode]=v;state.puff=false;state.blown=0;state.grow=true;state.lensFocus=v<2?'root':'flower';
 if(growTimer)untimer(growTimer);growTimer=timer(()=>{state.grow=false;render()},540);
 announce(PLANTS[state.id].zh+'，'+STAGES[v]);if(fromTool)chime(v===4);render();return true
}
function choosePlant(id){if(id<0||id>=PLANTS.length)return;clearEffect();state.id=id;state.stage=state.progress[id][state.mode];state.puff=false;state.blown=0;state.grow=false;state.lensFocus=state.stage<2?'root':'flower';state.visited=[id,...state.visited.filter(x=>x!==id)].slice(0,6);announce(PLANTS[id].zh+'，'+STAGES[state.stage]);render()}
function mode(value){if(value===state.mode)return;clearEffect();state.mode=value;state.stage=state.progress[state.id][value];state.puff=false;state.blown=0;state.lensFocus=state.stage<2?'root':'flower';state.grow=false;announce(value==='observe'?'觀察模式':'照護挑戰');render()}
function clearEffect(){if(fxTimer)untimer(fxTimer);fxTimer=null;state.effect=''}
function effect(name){clearEffect();state.effect=name;fxTimer=timer(()=>{state.effect='';render()},name==='seeds'?3150:ms(name));}
function ms(n){return n==='sun'?1400:1100}
function useTool(name){unlock();if(name==='lens'){state.lens=!state.lens;state.lensFocus=state.stage<2?'root':'flower';render();return}
 if(state.stage===4){effect(name);toolSound(name);render();return}
 effect(name);toolSound(name);
 if(state.mode==='challenge'&&name!==ROUTINE[state.stage]){announce('試試發亮的工具');render();return}
 setStage(state.stage+1,true);
}
function bloomTap(){if(state.id!==3||state.stage!==4)return;unlock();if(!state.puff){state.puff=true;chime(false);announce('蒲公英結出種子');render();return}
 state.blown++;effect('seeds');tone(680,760,.18,.015);if(state.blown>3)state.blown=1;render()
}
function reset(){clearEffect();setStage(0);state.puff=false;state.blown=0;state.lensFocus='root';render()}
function unlock(){if(!state.sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A();if(audio?.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(f,end,dur=.14,vol=.03,delay=0,type='sine'){
 if(!state.sound||!audio)return;try{const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+dur);g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(vol,at+.025);g.gain.exponentialRampToValueAtTime(.001,at+dur);o.connect(g).connect(audio.destination);o.start(at);o.stop(at+dur+.03)}catch{}
}
function noise(dur,frequency,vol,delay=0){if(!state.sound||!audio)return;try{let l=Math.ceil(audio.sampleRate*dur),buf=audio.createBuffer(1,l,audio.sampleRate),a=buf.getChannelData(0);for(let i=0;i<l;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/l);let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),at=audio.currentTime+delay;src.buffer=buf;f.type='lowpass';f.frequency.value=frequency;g.gain.value=vol;src.connect(f).connect(g).connect(audio.destination);src.start(at);src.stop(at+dur)}catch{}}
function toolSound(n){if(n==='water'){noise(.42,1600,.024);for(let i=0;i<4;i++)tone(320+i*60,260+i*50,.08,.012,i*.1)}else if(n==='sun'){tone(523,540,.23,.018,0);tone(659,675,.25,.016,.1);tone(784,800,.27,.014,.2)}else if(n==='fertilize'){noise(.3,660,.026);noise(.22,880,.016,.16)}}
function chime(full){[523.25,659.25,783.99,1046.50].slice(0,full?4:3).forEach((x,i)=>tone(x,x*1.002,.28,.027,i*.115,'sine'))}
function switchSound(){state.sound=!state.sound;if(state.sound)unlock();render();announce(state.sound?'音效開啟':'音效關閉')}
function bg(){
 let s=R(0,0,1280,800,0,'#f7f1e2')+R(0,0,1280,176,0,'#f7f0de')+
 R(0,176,1280,477,0,'#d5c9ab')+R(171,176,1109,453,0,G('woodVert'),'#a88458',2);
 // Wooden window frame and landscape in the glass.
 s+=R(200,177,1041,430,5,'#b88b5f','#a47b52',2)+R(210,177,1018,429,7,G('sky'),'#b18a57',1.5);
 s+='<g clip-path="url(#windowClip)">'+E(436,225,370,260,G('sunlight'))+P('M208 519Q371 425 550 490Q725 418 886 485Q1068 418 1229 481V610H208Z','#d0deb3','none')+P('M208 560Q379 503 557 551Q756 490 912 534Q1081 480 1229 537V610H208Z','#bad1a0','none');
 for(let i=0;i<37;i++){let side=i<18?0:1,xx=side?1060+rng(i+46)*170:215+rng(i+46)*146,yy=605-rng(i+17)*153,ang=(rng(i+85)-.5)*125,scale=.65+rng(i+1)*.65;s+=P('M'+xx+' 608Q'+(xx+15)+' '+(yy+36)+' '+xx+' '+yy,'none','#9ab782',1.6,'opacity=".62"')+grp(xx,yy,P('M0 0Q-18-17-5-42Q22-37 0 0Z','#a9c68a','none'),scale,ang,'opacity=".72"')}
 for(let i=0;i<9;i++){const x=1125+rng(i+29)*90,y=553+rng(i+44)*50;s+=grp(x,y,[0,72,144,216,288].map(a=>grp(0,0,E(0,-4,3.5,5.8,'#fff1c3'),1,a)).join('')+C(0,0,2.5,'#d5a55d'),1)}
 s+=P('M235 178L313 178L551 606H439Z','#fff9df','none',0,'opacity=".18"')+P('M305 178L342 178L508 489L465 489Z','#fffdf3','none',0,'opacity=".27"')+'</g>';
 s+=R(1235,177,45,441,0,G('woodVert'),'#a68157',1.5)+R(175,177,33,437,0,G('woodVert'),'#a68157',1.5);
 s+=P('M205 590H1239L1271 615V633H172V614Z',G('wood'),'#b18758',2)+P('M179 616H1268V631H179Z','#bb8d60','#a98159',1.3);
 for(let i=0;i<12;i++){let y=593+i*3;s+=P('M'+(190+rng(i)*58)+' '+y+'Q'+(700+rng(i+4)*50)+' '+(y-6)+' 1250 '+y,'none','#b68d62',.75,'opacity=".48"')}
 s+=R(0,628,1280,105,0,G('woodDesk'))+R(0,733,1280,67,0,'#fbf5e6','#dac7a1',1.4);
 for(let i=0;i<10;i++){let y=631+i*11;s+=P('M0 '+y+'Q'+(380+rng(i+5)*80)+' '+(y+6)+' 794 '+(y-2)+'T1280 '+y,'none','#c69e6c',.9,'opacity=".38"')}
 return s
}
function button(x,y,w,h,a,label,content,active=false,options={}){
 let color=options.green?G('greenButton'):active?G('activeCard'):G('card'),border=options.green?'#4b9061':active?'#ceaa5b':'#d2be99';let s='<g class="btn" data-action="'+a+'" role="button" tabindex="0" aria-label="'+esc(label)+'"'+(options.toggle?' aria-pressed="'+active+'"':'')+'>';
 s+=R(x,y+3,w,h,options.r||12,'#94754e','none',1,'opacity=".19"')+R(x,y,w,h,options.r||12,color,border,active?2.7:1.6,'class="hit"')+content+'</g>';return s
}
function flowerRibbon(){
 let s=R(0,0,1280,176,0,'#f9f3e5','#e0cbaa',1.2);
 for(let i=0;i<6;i++){let x=14+i*210;let art='<svg x="'+(x+24)+'" y="15" width="151" height="138" viewBox="95 42 210 295" aria-hidden="true">'+above(i,4,false)+'</svg>';let selected=state.id===i;
 s+=button(x,8,199,151,'plant:'+i,PLANTS[i].zh,art+(selected?C(x+99.5,150,3.5,'#c39b48'):''),selected,{toggle:true,r:18})}
 return s
}
function toolDock(){
 let s=R(13,182,145,438,18,'#e5d4b4','#b59671',1.2);
 for(let i=0;i<TOOLS.length;i++){let [name,icon,label]=TOOLS[i],y=193+i*104,w=126,x=23,need=state.mode==='challenge'&&state.stage<4&&ROUTINE[state.stage]===name,active=(name==='lens'&&state.lens)||state.effect===name||need;
 s+=button(x,y,w,94,'tool:'+name,label,U(icon,'translate('+(x+19)+' '+(y+4)+') scale(.96)'),active,{toggle:name==='lens',r:13});
 if(need)s+=R(x-2,y-2,w+4,98,14,'none','#76a35e',4,'class="carepulse" pointer-events="none"')
 }
 return s
}
function particles(){
 let e=state.effect,s='';
 if(e==='water'){s+=U('iconWater','translate(382 331) rotate(-19 44 44) scale(.88)');for(let i=0;i<10;i++){let x=442+rng(i+35)*115,y=410+rng(i+20)*35;s+=P('M'+x+' '+(y-9)+'Q'+(x-7)+' '+(y+4)+' '+x+' '+(y+5)+'Q'+(x+7)+' '+(y+4)+' '+x+' '+(y-9)+'Z',G('water'),'#68aec5',1.1,'class="drop" style="animation-delay:'+i*.065+'s"')}}
 if(e==='sun'){s+=E(430,200,360,400,G('sunlight'),'none',0,'class="ray"');for(let i=0;i<5;i++)s+=P('M'+(258+i*23)+' 177L'+(273+i*23)+' 177L'+(695+i*15)+' 525L'+(655+i*15)+' 525Z','#fff4b2','none',0,'class="ray" opacity=".52"')}
 if(e==='fertilize'){s+=U('iconTrowel','translate(437 368) rotate(20 44 44) scale(.7)');for(let i=0;i<15;i++){let x=464+rng(i+32)*90,y=430+rng(i+2)*36;s+=C(x,y,2.5+rng(i+2)*1.7,i%3?'#c89b62':'#a7734a','#a27b51',.7,'class="nutrient" style="animation-delay:'+i*.03+'s"')}}
 if(e==='seeds'){for(let i=0;i<18;i++){let x=650+Math.sin(i*3)*35,y=337+Math.cos(i*4)*30;let f=P('M0 5V-7M0-7L-6-13M0-7L0-15M0-7L6-13','none','#fff8df',1.6)+E(0,6,1.4,3,'#b18d58');s+=grp(x,y,'<g class="float-seed" style="--dx:'+(120+rng(i)*210)+'px;--dy:'+(-50-rng(i+16)*175)+'px;animation-delay:'+i*.042+'s">'+f+'</g>',.72)}}
 return '<g pointer-events="none">'+s+'</g>'
}
function bloomSparkles(){
 if(state.stage!==4)return '';let s='';for(let i=0;i<7;i++){let x=508+rng(i+5)*300,y=246+rng(i+30)*208;s+=grp(x,y,P('M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9Z','#fffdf0','#edd595',.55),.6+rng(i)*.5,0,'class="spark" style="animation-delay:'+i*.21+'s"')}return '<g pointer-events="none">'+s+'</g>'
}
function growthStage(){
 // Actual nested plant scene has the exact 400 x 500 common viewBox.
 let s=E(655,633,165,13,'#8a6442','none',0,'opacity=".20"')+E(655,633,134,10,'#936c47','none',0,'opacity=".11"');
 s+='<svg x="449" y="177" width="412" height="486" viewBox="0 0 400 500" aria-label="'+esc(PLANTS[state.id].zh+' '+STAGES[state.stage])+'">'+plantArt(state.id,state.stage,false,{puff:state.puff?(1+state.blown):false,motion:true,grow:state.grow})+'</svg>';
 if(state.id===3&&state.stage===4){s+= '<g data-action="bloom" role="button" tabindex="0" aria-label="'+(state.puff?'吹散蒲公英種子':'觀察蒲公英種子')+'">'+R(567,235,175,162,30,'#fff','none',0,'class="hit" fill-opacity="0"')+'</g>';s+=button(792,221,85,66,'bloom',state.puff?'吹種子':'看種子',U('iconPuff','translate(803 237) scale(1.1)')+(state.puff?U('iconWind','translate(843 240) scale(.76)'):'<g color="#6a925e">'+U('iconObserve','translate(842 239) scale(.8)')+'</g>'),false,{r:12})}
 s+=bloomSparkles()+particles();
 if(state.lens)s+=lensView();
 return s
}
function lensView(){
 let root=state.lensFocus==='root',cx=1032,cy=383;let s=E(cx,cy+5,119,119,'#5a4b39','none',0,'opacity=".2"')+C(cx,cy,117,'#f9f1dc','#8ca7aa',4)+C(cx,cy,109,'#f4f5dd','#61888e',1.4);
 // Same plant art, clipped to magnified circular window (no duplicated IDs).
 let y=root?390:state.stage===1?295:state.stage===2?247:state.stage===3?144:PLANTS[state.id].height;
 let scale=root?2:2.25;
 s+='<g clip-path="url(#lensClip)" pointer-events="none"><g transform="translate('+cx+' '+cy+') scale('+scale+') translate(-200 '+(-y)+')">'+plantArt(state.id,state.stage,false,{puff:state.puff?(1+state.blown):false})+'</g></g>'+C(cx,cy,109,'none','#688d93',1.8)+P('M1111 460L1159 505Q1166 512 1158 523Q1151 530 1143 523L1095 475Z','#be936a','#94734e',2.4);
 s+=button(945,512,82,58,'lens:flower','觀察葉與花',U('iconPetal','translate(968 522) scale(1.16)'),!root,{toggle:true,r:11})+button(1037,512,82,58,'lens:root','觀察根系',U('iconRoot','translate(1060 522) scale(1.16)'),root,{toggle:true,r:11});
 return s
}
function stageGlyph(i,x,y){
 let a='';
 if(i===0)a=seed(state.id,false);
 if(i===1)a=P('M0 15V-4','none','#628d58',3.3)+P('M0 0Q-21-2-20-17Q-6-19 0 0Q5-20 20-17Q21-2 0 0Z',G('leaf'),'#628d58',1.5)+P('M-15 14H15','none','#bc9d72',2);
 if(i===2)a=P('M0 19V-16','none','#628d58',3)+grp(0,15,leaf(false,'heart',-68,.35))+grp(0,6,leaf(false,'heart',67,.34))+grp(0,-5,leaf(false,'heart',-36,.32));
 if(i===3)a=P('M0 21V-1','none','#628d58',3)+grp(0,-2,bud(state.id,false),.36)+grp(0,16,leaf(false,'long',-55,.23))+grp(0,13,leaf(false,'long',52,.23));
 if(i===4)a=grp(0,-3,BLOOMS[state.id](false,false),.31)+P('M0 18V5','none','#628d58',2.3);
 return grp(x,y,a,i===0?.82:1)
}
function timeline(){
 let s=R(185,653,1082,77,15,'#fff9e8','#d3b990',1.2);
 const start=312,end=1101,step=(end-start)/4;
 s+=P('M'+start+' 690H'+end,'none','#b19775',7);
 if(state.stage>0)s+=P('M'+start+' 690H'+(start+step*state.stage),'none','#87b16e',7);
 for(let i=0;i<5;i++){let x=start+i*step,active=i===state.stage,done=i<state.stage;
  s+=C(x,690,active?32:28,active?'#fff1bd':done?'#e3efd5':'#fbf4e3',active?'#b98c45':done?'#6d9c62':'#c6b597',active?3.2:1.7);
  s+=stageGlyph(i,x,690);if(done)s+=C(x+21,710,8,'#7ca96e','#628d58',1.1)+P('M'+(x+17)+' 710L'+(x+20)+' 713L'+(x+25)+' 707','none','#fffaf0',1.8);
  if(i<4){let a=x+step*.5;s+=P('M'+(a-6)+' 685L'+a+' 690L'+(a-6)+' 695','none',done?'#669556':'#b59e7b',2.2)}
 }
 s+='<rect x="270" y="649" width="876" height="80" rx="12" fill="#ffffff" fill-opacity="0" data-timeline="1" tabindex="0" role="slider" aria-label="植物生長階段" aria-valuemin="0" aria-valuemax="4" aria-valuenow="'+state.stage+'" aria-valuetext="'+STAGES[state.stage]+'" '+(state.mode==='challenge'?'aria-disabled="true"':'')+'/>';
 if(state.mode==='challenge')s+=P('M1170 681L1187 681L1187 697H1170Z','#b5cd9c','#6f9c61',1.2)+P('M1174 681V677Q1174 669 1179 669Q1184 669 1184 677V681','none','#6f9c61',1.7);
 s+=button(193,660,64,61,'reset','重新種植','<g color="#775c3e">'+U('iconReplay','translate(208 673) scale(1.05)')+'</g>',false,{r:11});
 return s
}
function footer(){
 let s=button(17,739,88,55,'mode:observe','觀察模式',U('iconEyeMode','translate(43 750) scale(1.12)'),state.mode==='observe',{toggle:true,r:11})+
 button(116,739,88,55,'mode:challenge','照護挑戰',U('iconCareMode','translate(142 750) scale(1.12)'),state.mode==='challenge',{toggle:true,r:11})+
 button(215,739,72,55,'sound',state.sound?'關閉音效':'開啟音效','<g color="#795d3c">'+U(state.sound?'iconSound':'iconMute','translate(234 750) scale(1.05)')+'</g>',state.sound,{toggle:true,r:11});
 s+=button(1064,739,82,55,'preview','A4 預覽','<g color="#795d3c">'+U('iconPreview','translate(1089 750) scale(1.05)')+'</g>',false,{r:11})+
 button(1157,739,105,55,'print','列印 A4 學習卡','<g color="#fff">'+U('iconPrint','translate(1168 750) scale(1.02)')+'</g>'+T(1230,774,'A4',21,'#fff',800),false,{green:true,r:11});
 return s
}
function screen(){return bg()+flowerRibbon()+toolDock()+growthStage()+timeline()+footer()}
function render(){const a=$('game');a.innerHTML=screen()}
function sheetPlants(){let out=[state.id,...state.visited.filter(i=>i!==state.id),0,1,2,4,3,5];return [...new Set(out)].slice(0,4)}
function leafLine(id,x,y,w,h){
 // Coloring only: mature stems/flowers, no soil and no color-dependent detail.
 return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="100 43 200 294" preserveAspectRatio="xMidYMid meet">'+above(id,4,true)+'</svg>'
}
function worksheet(){
 let s=R(0,0,794,1123,0,'#fff')+T(397,57,'【小種子長大了】A4 植物生長觀察與排序卡',28,'#222',900)+T(397,92,'家長引導：陪伴孩子觀察生命成長，認識根、莖、葉、花與自然照護！',17,'#333',500);
 s+=T(35,137,'生長順序 4 格剪貼排序卡',24,'#222',800,'start')+T(755,137,PLANTS[state.id].zh,19,'#333',700,'end');
 for(let i=0;i<4;i++){let x=34+i*183;s+=R(x,158,177,325,10,'#fff','#979797',1.5,'stroke-dasharray="6 5"')+U('iconScissors','translate('+(x+7)+' 147) scale(.84)')+'<svg x="'+(x+6)+'" y="184" width="165" height="256" viewBox="55 42 290 447" preserveAspectRatio="xMidYMid meet">'+plantArt(state.id,i+1,false,{pot:false})+'</svg>'+T(x+89,463,(i+1)+'  '+LAB[i],16,'#333',800)}
 s+=T(35,533,'認識不同植物・細緻線稿著色區',24,'#222',800,'start');
 let ids=sheetPlants();for(let i=0;i<4;i++){let id=ids[i],x=34+i*183;s+=R(x,551,177,326,9,'#fff','#a5a5a5',1.4)+leafLine(id,x+9,568,159,228)+P('M'+(x+13)+' 805H'+(x+164),'none','#b5b5b5',1,'stroke-dasharray="3 4"')+T(x+88,833,PLANTS[id].zh,22,'#222',800)+T(x+88,857,PLANTS[id].en,15,'#444',500)}
 s+=T(35,926,'我的植物生長小觀察',23,'#222',800,'start')+T(36,960,'植物成長需要什麼？',18,'#333',600,'start');
 ['陽光','水分','土壤','愛心'].forEach((v,i)=>{let x=268+i*113;s+=R(x,944,17,17,2,'#fff','#555',1.2)+T(x+23,960,v,18,'#333',500,'start')});
 s+=T(36,1004,'1. 剪下上方 4 格卡片，依植物成長順序排列。',18,'#333',500,'start')+T(36,1037,'2. 幫花朵和葉子塗色，觀察它們有哪些不同。',18,'#333',500,'start')+T(757,1088,'姓名：________________    日期：________________',15,'#555',500,'end');return s
}
function prepareSheet(){ $('sheet').innerHTML=worksheet() }
function showPreview(){prepareSheet();previewOpen=true;$('preview').classList.add('open');$('preview').setAttribute('aria-hidden','false');$('back').focus()}
function hidePreview(){previewOpen=false;$('preview').classList.remove('open');$('preview').setAttribute('aria-hidden','true')}
function printSheet(){prepareSheet();window.print()}
function action(a){
 if(a.startsWith('plant:'))choosePlant(Number(a.slice(6)));
 else if(a.startsWith('tool:'))useTool(a.slice(5));
 else if(a.startsWith('mode:'))mode(a.slice(5));
 else if(a.startsWith('lens:')){state.lensFocus=a.endsWith('root')?'root':'flower';render()}
 else if(a==='bloom')bloomTap();else if(a==='sound')switchSound();else if(a==='reset')reset();else if(a==='preview')showPreview();else if(a==='print')printSheet();
}
function point(evt){const mat=$('game').getScreenCTM();if(!mat)return {x:0,y:0};const p=$('game').createSVGPoint();p.x=evt.clientX;p.y=evt.clientY;return p.matrixTransform(mat.inverse())}
function scrub(x){if(state.mode!=='observe')return false;return setStage(Math.round((x-312)/(1101-312)*4),false)}
const game=$('game');
game.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;if(!e.target.closest('[data-timeline]'))return;if(state.mode!=='observe')return;e.preventDefault();if(drag!==null)return;drag=e.pointerId;try{game.setPointerCapture(drag)}catch{}scrub(point(e).x)});
game.addEventListener('pointermove',e=>{if(e.pointerId===drag){e.preventDefault();scrub(point(e).x)}});
function release(e){if(e.pointerId!==drag)return;try{game.releasePointerCapture(drag)}catch{}drag=null}
game.addEventListener('pointerup',release);game.addEventListener('pointercancel',release);game.addEventListener('lostpointercapture',release);
game.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el){e.preventDefault();action(el.getAttribute('data-action'))}});
game.addEventListener('keydown',e=>{let a=e.target.closest('[data-action]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();action(a.getAttribute('data-action'));return}if(e.target.closest('[data-timeline]')&&state.mode==='observe'){let key=e.key,v=state.stage;if(key==='ArrowLeft'||key==='ArrowDown')v--;else if(key==='ArrowRight'||key==='ArrowUp')v++;else if(key==='Home')v=0;else if(key==='End')v=4;else return;e.preventDefault();setStage(v);game.querySelector('[data-timeline]')?.focus()}});
$('back').addEventListener('click',hidePreview);$('print-preview').addEventListener('click',printSheet);
window.addEventListener('beforeprint',prepareSheet);
window.verifyAllPlants=function(){
 let failures=[],count=0,nativeBounds=0;
 for(let i=0;i<PLANTS.length;i++)for(let j=0;j<5;j++){let art=plantArt(i,j,false);count++;if(!art.includes('<path')||art.includes('NaN')||art.includes('undefined')||art.includes('Infinity'))failures.push(i+':'+j);try{const m=$('measure');m.innerHTML=art;const box=m.getBBox();if(box.width>0&&box.height>0){nativeBounds++;if(box.x<0||box.y<0||box.x+box.width>400.1||box.y+box.height>500.1)failures.push('bounds '+i+':'+j)}}catch{}}
 $('measure').innerHTML='';return {pass:!failures.length&&PLANTS.length===6&&count===30,plants:PLANTS.length,stages:count,nativeBounds,failures}
};
window.SELF_CHECK=function(){let plants=window.verifyAllPlants(),checks=[{name:'6 plants × 5 stages',pass:plants.pass,details:plants},{name:'4 distinct coloring cards',pass:new Set(sheetPlants()).size===4},{name:'no invalid SVG data',pass:!screen().includes('NaN')&&!worksheet().includes('undefined')},{name:'viewport',pass:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight}];return {pass:checks.every(x=>x.pass),checks}};
window.__seedQA={plants:PLANTS,plantArt,above,worksheet,screen,action,scrub,setStage,snapshot:()=>JSON.parse(JSON.stringify(state)),sheetPlants,previewOpen:()=>previewOpen};
render();prepareSheet();
