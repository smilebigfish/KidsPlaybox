'use strict';
(()=>{
const $=id=>document.getElementById(id), scene=$('scene');
const put=(id,s)=>$(id).innerHTML=s;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(n,hi));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const edge='#F7EFE4',ink='#81502d',dark='#60391f', face='#5b311f';
const trans=(id,t)=>$(id).setAttribute('transform',t);

// Vector storybook supplies
const g=(t,s,attr='')=>`<g transform="${t}" ${attr}>${s}</g>`;
const at=(x,y,s,a=1,r=0,attr='')=>g(`translate(${x} ${y}) rotate(${r}) scale(${a})`,s,attr);
const use=(id,attr='')=>`<use href="#${id}" ${attr}/>`;
const ref=name=>`url(#${name})`;
const def=(id,s)=>`<g id="${id}">${s}</g>`;
const stroke=(c,w)=>c?` stroke="${c}" stroke-width="${w}"`:'';
const p=(d,c,s,w=1.8,attr='')=>`<path d="${d}" fill="${c}"${stroke(s,w)} ${attr}/>`;
const l=(d,c,w=1.8,a='')=>p(d,'none',c,w,a);
const e=(x,y,rx,ry,c,s,w=1.8,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${stroke(s,w)} ${a}/>`;
const c=(x,y,r,f,s,w,a)=>e(x,y,r,r,f,s,w,a);
const box=(x,y,w,h,r,f,s,t=1.8,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${stroke(s,t)} ${a}/>`;
const txt=(x,y,s,sz,id='',color=dark,sw=1,attrs='')=>`<text x="${x}" y="${y}" ${id?`id="${id}"`:''} style="font-size:${sz}px;fill:${color};stroke:${color};stroke-width:${/[\u4e00-\u9fa5]/.test(s)?0:sw}" ${attrs}>${s}</text>`;
const two=f=>f(1)+f(-1),mirror=s=>s+g("scale(-1 1)",s);
const shaded=s=>`<g filter="url(#shade)">${s}</g>`;
const raised=s=>`<g filter="url(#tiny)">${s}</g>`;
const opacity=a=>`opacity="${a}"`;
const op=(a,s)=>`<g opacity="${a}">${s}</g>`;
const grad=(name,cols,kind='v')=>{
 const radial=kind.startsWith('r'),tag=radial?'radialGradient':'linearGradient',
 dir=radial?(kind==='r'?'cx=".39" cy=".23" r=".84"':kind.slice(1)):{h:'',v:'x2="0" y2="1"',d:'x2=".6" y2="1"'}[kind];
 const a=cols.split(' ');
 return `<${tag} id="${name}" ${dir}>${a.map((h,i)=>{const [col,o=1]=h.split(':');return `<stop offset="${i/(a.length-1)}" stop-color="#${col}" stop-opacity="${o}"/>`}).join('')}</${tag}>`;
};
const palettes=[
 ['wallWash','fffdf6 fdf8eb f7efdc f6ead8','rcx=".5" cy=".43" r=".63"'],
 ['tableTop','daa16d f1c593 f8d7a5 efbf87 e4ad76'],
 ['ground','8f481c:.34 965421:.21 ad702a:0','rcx=".5" cy=".5" r=".5"'],
 ['maple','ffe1a1 eeb875 d99657 c38447'],
 ['wood','f9d29c edb879 e6ae6e d4995c'],
 ['pine','f9d397 e4ad6f d49a5c f4c785','h'],
 ['cocoa','a9683a 814422 9d6131'],
 ['carve','c38a4e f5cd91 fbe0ac'],
 ['cream','fff9ea ffeecf fce5bc'],
 ['sheet','fffdf4 fff7e4 f5e1bc','d'],
 ['pin','fff0b1 f5bc63 c07735 915025','r'],
 ['brass','fff5af ffc766 d78831','d'],
 ['starGold','fff4a0 ffd23a f59519'],
 ['shimmer','fffddf fff5a7 ffda47'],
 ['halo','fff49a:.9 ffd655:.5 f8a723:0','rcx=".5" cy=".5" r=".5"'],
 ['shaftWood','743d1e 96572e b8763e c68a52 b87943 884d28 683317','h'],
 ['room','ac6536 ffe2a8 ffeac0 f2bb6e'],
 ['lamp','fffce3:.94 fff5aa:.43 fffbd4:0','rcx=".5" cy=".05" r=".92"'],
 ['elevDoor','f8d492 f1b965 e6a154 c7803f'],
 ['elevTop','ffc674 d97839 ad4e24'],
 ['button','ffe7a4 f8c371 e49845 c26d32','r'],
 ['hand','ffedd1 ffd6b2 f4aa85','d'],
 ['paw','ffdf83 f8b541 e98c2f'],
 ['mane','e9953f c66827 95411b','r'],
 ['lionFur','ffe28a ffc65b e89430','r'],
 ['muzzle','fff5cd ffe09a'],
 ['iris','42201a 643018 9a5523'],
 ['leaf','b1cc75 91b860 58854e','d'],
 ['leafBlue','93c5a0 64a77e 428269','d'],
 ['pot','ffcc93 e9905f c46d43','d'],
 ['elephant','d3e4f4 98bddc 7795b8','r'],
 ['earPink','e7a194 ffc1b6 ffd3c1'],
 ['giraffe','ffe490 ffc550 f1a238','r'],
 ['penguin','6c91ac 385c7b 293e5c','r'],
 ['snow','fffefa fff3d8 e8d2b7','r'],
 ['monkey','db9151 bc6a36 8a4929','r'],
 ['apeFace','ffe3b4 ffc993 f2aa6b'],
 ['panda','536176 353b49 282a38','r'],
 ['hippo','ddcdef b7a1dd 8972b2','r'],
 ['hippoLip','efd3e3 dbaecf c591bf'],
 ['go','b3d877 88be58 5d9b49']
];
let seed=730;
function rand(){return (seed=seed*16807%2147483647)/2147483647}
function woodPattern(name,w,h,n,vertical=false){
 let lines='';
 for(let i=0;i<n;i++){
  const y=(i+.3)*h/n,off=rand()*4-2,b=rand()*5,r=rand()*w*.38;
  lines+=l(`M0 ${y} Q${w*.25} ${y+off*2} ${w*.5} ${y} T${w} ${y}`,i%3?'#8a4926':'#fff9d1',.4+rand()*1.7,opacity(.08+rand()*.10));
  if(i%3===0)lines+=l(`M${r} ${y-2} q${w*.22} ${b} ${w*.47} .2`,i%2?'#86411c':'#fff9d8',.8,opacity(.15));
 }
 lines+=op(.13,e(w*.65,h*.42,w*.106,h*.069,'none','#955524',1)+e(w*.65,h*.42,w*.057,h*.032,'#8b4c2d'));
 return `<pattern id="${name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="rotate(${vertical?90:0})">${lines}</pattern>`;
}
const starShape='M-3 -23 Q0 -29 3 -23 L9 -12 L22 -10 Q29 -9 24 -4 L15 5 L17 19 Q18 24 12 22 L0 16 L-12 22 Q-18 24 -17 19 L-15 5 L-24 -4 Q-29 -9 -22 -10 L-9 -12Z';
const starGem=p(starShape,ref('starGold'),'#a46322',2.2)+p('M0 -23 L0 0 L-9 -11Z M0 0 L22 -8 L13 4Z M0 0 L14 20 L0 14Z M0 0 L-14 20 L-12 4Z M0 0 L-22 -8 L-7 -9Z','#fff8ae',null,0,opacity(.72))+l('M-20 -7 L-8 -10 L-2 -20','#fffdd7',2.4);
const paw=p('M-15 6 Q-10 1 -6 -4 Q0 -10 6 -4 Q9 0 15 6 C21 15 14 19 7 17 Q0 15 -7 17 C-15 19 -21 15 -15 6Z','currentColor')+mirror(at(7,-13,e(0,0,5.5,7.4,'currentColor'),1,12)+at(19,-4,e(0,0,4.8,6.3,'currentColor'),1,26));
const sparkle=(x,y,k,col='#ffd66e',a='')=>at(x,y,use('glint',`color="${col}"`),k,0,a);
const addDefs=html=>$('defs').insertAdjacentHTML('beforeend',html);
const screw=(x,y,k=1)=>at(x,y,use('screw'),k);
addDefs(palettes.map(v=>grad(...v)).join('')+
 woodPattern('vein',136,39,12)+woodPattern('vertical',144,37,13,true)+woodPattern('deskGrain',392,66,22)+
 def('pawStamp',paw)+def('glint',p('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z','currentColor','currentColor',.7))+
 def('screw',c(0,1,5.8,'#fff1b5')+c(0,0,5.5,ref('pin'),ink,1.5)+l('M-2 2L2 -2','#9b632e',1.5))+
 def('gem',starGem)+def('star',p(starShape,edge,edge,14)+p(starShape,ref('wood'),ink,9)+p(starShape,ref('wood'),'#ebaf64',5)+g('scale(.87)',p(starShape,ref('carve'),ink,2)))+
 def('checkStar',p(starShape,edge,edge,9)+use('gem')+l('M-9 0L-3 7L10 -7','#895021',6.6)+l('M-9 -1L-3 5L10 -8','#fffef0',4))
);
function timber(x,y,w,h,r=4,vertical=false,f='wood',border=ink){
 return box(x,y+2,w,h,r,'#9a552b',border,2)+box(x,y,w,h,r,ref(f),border,2)+box(x+1,y+1,w-2,h-2,r-1,ref(vertical?'vertical':'vein'))+
  l(`M${x+3} ${y+h-4}V${y+r+1}Q${x+3} ${y+3} ${x+r+2} ${y+3}H${x+w-4}`,'#fff2bf',1.8,opacity(.62))+
  l(`M${x+4} ${y+h-2}H${x+w-r-1}Q${x+w-2} ${y+h-2} ${x+w-2} ${y+h-r-2}V${y+4}`,'#ad6738',1.7,opacity(.53));
}
function disk(r){
 return c(0,1,r+4.8,edge,'#dac2a1',1)+c(0,2,r,ref('cocoa'),ink,2)+c(0,-1,r,ref('wood'),ink,2)+
 c(0,-1,r-1,ref('vein'))+l(`M${-r+.7*10} -16 A${r-4} ${r-4} 0 0 1 ${r*.67} ${-r*.65}`,'#fff1c0',2,opacity(.77))+
 c(0,0,r-7,ref('cocoa'),'#b5783f',1.6)+c(0,1,r-9,ref('cream'),'#f9dfad',1.2)+c(0,1,r-10,ref('vein'),null,0,opacity(.4));
}
function stamp(x,y,scale,rot,col,alpha){return at(x,y,use('pawStamp',`color="${col}"`),scale,rot,opacity(alpha))}


// Each silhouette and its colour cutout share the same contours.
const eyes=(dx,y,s=1)=>mirror(at(dx,y,
 e(0,0,5.45,6.95,'#fffbf1')+e(-.25,-.7,4.55,5.8,ref('iris'),face,.88)+
 c(-1.7,-3.5,1.6,'white')+c(1.1,1.1,.82,'#ffd395')+l('M-4 -10Q-.8 -12.3 2.7 -10.2',face,1.3),s));
const rosy=(dx,y,w=6)=>mirror(e(dx,y,w,w*.52,'#f28a7c',null,0,opacity(.70)));
function smile(x,y,k=1){return at(x,y,p('M-7 0Q0 3 7 0 C5 11 -5 11 -7 0Z','#743327',face,1.65)+p('M-4 5Q0 2 4 5Q0 9 -4 5','#ff9890')+l('M-8 1L-7 -1M8 1L7 -1',face,1.1),k)}
function nose(x,y,k=1){return at(x,y,p('M-6 -2Q0 -4 6 -2C9 0 3 5 0 5S-9 0 -6 -2',ref('iris'),face,1.45)+l('M-3.8 -1.1L.5 -1.6','#ffe1ae',1.2),k)}
const toe=(x,y,k=1)=>at(x,y,l('M-3 0Q-4 -5 -1 -6M2 .3Q1 -4 4 -5','#83482c',1.15),k);
function animal(id,col,draw){
 let under='',main='',stamp='',marks='';
 function form(d,f,s=col,w=1.95){
  const path=(...args)=>typeof d==='string'?p(d,...args):e(...d,...args);
  main+=path(f,s,w);
  under+=path(edge,edge,9.2);
  stamp+=path('currentColor','currentColor',1.5);
 }
 const detail=s=>main+=s;
 const mark=s=>marks+=s;
 draw(form,detail,mark);
 addDefs(def(id,main)+def(id+'Paper',under)+def(id+'Print',stamp+op(.48,marks)));
}
function pet(id,x=0,y=0,k=1,print='',tilt=0){
 const art=print?use(id+'Print',`color="${print}"`):use(id+'Paper')+use(id);
 return at(x,y,art,k,tilt);
}
const spot=(x,y,rx,ry,angle,color)=>at(x,y,e(0,0,rx,ry,color),1,angle);
const ivory='#fff3ce';
animal('ele','#535468',(form,add,mark)=>{
 form('M26 17 Q42 33 50 18 L54 16 Q53 21 56 21 Q44 38 25 24Z','#a1b7ca');
 form('M-24 10Q-36 20 -26 46Q-27 51 -17 51Q-8 51 -11 43L14 43Q12 51 24 50Q34 50 32 43Q39 16 25 8Z',ref('elephant'));
 form('M-15 17L-13 47Q-12 53 -4 53Q5 53 4 48L4 37Q9 36 13 34L16 47Q20 53 28 50Q35 49 32 39L30 20Z',ref('elephant'));
 add(l('M-22 36L-21 44 M20 40L28 39','#697a91',1.5)+[-22,-6,23].map((a,i)=>at(a,i===1?50:47,mirror(e(2.6,0,2.1,2.3,'#e6e7ed')))).join(''));
 for(const side of [-1,1]){
   let d=side===1?'M15 -23C25 -54 56 -47 55 -18Q55 -5 45 4Q42 20 27 17Q18 15 15 -4Z':'M-12 -24C-27 -53 -55 -44 -54 -17Q-53 -4 -44 4Q-40 19 -26 15Q-16 14 -12 -3Z';
   form(d,ref('elephant'));
   add(g(`scale(${side} 1)`,p('M22 -22C32 -46 51 -39 50 -19Q49 -10 41 1Q37 12 26 10Z',ref('earPink'),'#aa7980',1.5)+l('M31 -31Q42 -39 46 -25','#ffe3d7',2)));
 }
 form('M-30 -7C-32 -24 -25 -37 -11 -39L-16 -45L-5 -43Q-10 -52 3 -44L9 -46L7 -41C25 -39 31 -27 32 -7C37 8 29 19 15 21Q-3 28 -20 16Q-31 11 -30 -7',ref('elephant'));
 add(rosy(24,5,5.2)+eyes(17,-4,.87)+smile(5,12,.78)+l('M-21 -29Q-17 -34 -12 -34','#ecf7ff',2.4));
 form('M5 7C7 27 -10 38 -31 29Q-42 25 -46 16Q-50 12 -45 9Q-40 6 -39 11C-29 23 -13 20 -10 6Q-10 1 -4 1Q2 0 5 7Z',ref('elephant'));
 add(l('M-8 8Q-3 5 1 8M-10 14Q-5 12 -1 15M-14 19Q-11 18 -7 22M-38 16Q-41 15 -43 17','#6b7d96',1.25)+l('M-33 22Q-25 26 -18 23','#deedfb',2.1));
 mark(mirror(c(17,-4,2.9,ivory))+l('M-25 -24Q-36 -42 -45 -25M24 -25Q37 -44 45 -22M-9 7C-15 22 -29 24 -39 15',ivory,2.6));
});
animal('gir','#965525',(form,add,mark)=>{
 const brown='#ac5c2a',gold=ref('giraffe');
 form('M24 25C36 34 42 28 43 23Q40 16 47 13L53 12Q49 16 48 23Q43 40 24 30Z',brown);
 form('M-9 8Q-11 22 -7 31L-10 47Q-11 53 -2 53Q4 53 3 47L7 35L19 36L20 49Q20 54 29 52Q34 51 32 46L33 30Q40 17 22 9Z',gold);
 form('M8 -29L15 -23L12 -17L17 -11L12 -6L17 -1L13 4L18 11L5 16Z',brown);
 form('M-20 -14L-18 12Q-25 27 -21 34L-22 49Q-22 54 -15 54Q-7 54 -8 48L-6 34Q-1 38 9 37L9 49Q9 54 16 54Q24 54 22 48L24 32Q28 18 15 12L8 8L6 -16Z',gold);
 add([-15,16,28].map(x=>e(x,49,6,3.8,'#99552f')).join('')+spot(14,21,6,7,22,brown)+spot(-4,14,5,4,-20,brown)+spot(-14,26,4.8,5.1,0,brown)+p('M-17 5Q-6 9 -8 2Q-8 -1 -18 -3Z',brown)+l('M-8 34Q-6 30 -6 28','#a26128',1.7));
 form('M-22 -32L-25 -46Q-31 -54 -25 -57Q-18 -60 -17 -50L-13 -35ZM2 -34L5 -49Q3 -57 11 -57Q18 -55 13 -47L8 -31Z',gold);
 add(c(-23,-52,5,brown)+c(10,-52,5,brown));
 form('M-22 -32Q-35 -48 -47 -40Q-44 -21 -26 -24ZM10 -31Q24 -49 37 -40Q34 -24 13 -24Z',gold);
 add(l('M-39 -37L-30 -31M29 -37L20 -31','#e68b68',4.4));
 form('M-31 -21Q-31 -35 -15 -37L-18 -41L-8 -39L-9 -44L0 -38C14 -36 20 -30 18 -13Q20 -2 9 2L-19 3Q-35 -3 -31 -21Z',gold);
 add(g('translate(-6 -18)',eyes(14,0,.85)+rosy(19,6,4.6))+p('M-9 -36Q-11 -29 -4 -29Q1 -30 0 -36',brown)+c(-25,-26,3,brown));
 form([-7,-5,23,12.8],ref('muzzle'));
 add(e(-17,-8,2.1,2.6,brown)+e(3,-8,2.1,2.6,brown)+smile(-7,-4,.69));
 mark(l('M-26 -7Q-7 -16 11 -7',ivory,2.5)+c(-19,-18,2.4,ivory)+c(7,-18,2.4,ivory)+c(-11,13,4,ivory)+c(13,21,5,ivory)+c(-4,28,3.5,ivory));
});
animal('pen','#364154',(form,add,mark)=>{
 form('M-18 -10Q-46 -1 -49 26Q-48 36 -40 29L-22 12ZM20 -6Q36 -3 42 -20Q52 -23 51 -12Q49 12 25 17Z',ref('penguin'));
 form('M-4 42Q-12 31 -30 43Q-42 54 -19 54Q-1 53 -4 42ZM4 42Q13 31 30 43Q42 54 19 54Q1 53 4 42Z',ref('paw'));
 form('M-35 -14Q-37 -42 -9 -47L-13 -53Q-6 -53 0 -48Q0 -55 11 -54L7 -47Q37 -45 35 -13C35 1 42 19 32 35C19 55 -19 55 -32 35Q-41 22 -35 -14Z',ref('penguin'));
 const bib='M0 -22C-13 -47 -37 -17 -25 1Q-36 32 -15 40Q0 47 15 40Q36 32 25 1C37 -17 13 -47 0 -22Z';
 add(p(bib,ref('snow'))+eyes(14,-8,.88)+rosy(21,.3,5)+p('M-8 -2Q0 -10 8 -2Q0 10 -8 -2Z',ref('paw'),'#a15920',1.65)+l('M-7 -2Q0 0 7 -2','#b6602f',1.2)+l('M-26 -29Q-21 -38 -11 -39','#a2bdd1',2.3)+l('M-25 48L-22 50M25 48L22 50','#be712d',1.25));
 mark(p(bib,ivory)+mirror(c(14,-8,3,'currentColor'))+p('M-7 -1L0 5L7 -1L0 -5Z','currentColor'));
});
animal('mon','#733c22',(form,add,mark)=>{
 const fur=ref('monkey'),peach=ref('apeFace');
 form('M14 31C59 68 65 5 46 10C36 12 38 26 45 23Q52 18 50 27Q48 40 24 26Z',fur);
 form('M-14 11Q-30 29 -41 12Q-40 7 -44 9Q-49 3 -53 8Q-58 10 -54 18Q-34 42 -15 29Z',fur);
 add(p('M-40 13Q-38 6 -44 9Q-50 2 -53 8Q-58 10 -54 18Q-51 21 -47 21Z',peach)+c(-48,14,3,'#e89870'));
 form('M13 13Q34 17 34 36Q33 44 25 37L15 28Z',fur);
 form('M-20 14Q-26 33 -18 39Q-21 48 -17 51L-10 50L-6 42L9 42L11 48L20 50Q22 42 19 38Q28 27 17 14Z',fur);
 add(e(0,30,13,12,peach));
 for(let a of [-1,1]){form([a*15,46,11,7.2],peach);add(toe(a*17,52,.78))}
 for(let a of [-1,1]){form([a*34,-13,15,16],fur);add(e(a*35,-12,9,10,peach,'#965032',1.3))}
 form('M-35 -9Q-37 -37 -10 -42L-15 -48Q-8 -50 -1 -45Q0 -51 11 -50L7 -44Q36 -41 35 -12C40 9 19 21 1 21C-20 21 -38 12 -35 -9Z',fur);
 const mask='M0 -23C-16 -40 -34 -20 -26 -5C-34 20 32 26 26 -5C35 -23 13 -38 0 -23Z';
 add(p(mask,peach,'#9e5933',1.5)+eyes(15,-10,.88)+rosy(21,-1,5.4)+nose(0,-3,.55)+smile(0,2,.93)+l('M-23 -30Q-15 -38 -8 -37','#f9be71',2));
 mark(p(mask,ivory)+mirror(c(15,-10,3,'currentColor'))+l('M-6 1Q0 8 6 1','currentColor',2.3)+mirror(c(39,-14,6,ivory)));
});
animal('pan','#373342',(form,add,mark)=>{
 const soft=ref('snow'), black=ref('panda');
 form([0,26,29,23],soft);
 form('M-13 13Q-22 39 -38 35Q-47 31 -34 15L-21 7ZM19 10Q33 14 37 -1Q46 -8 49 2Q51 26 24 27Z',black);
 add(spot(42,6,3.8,4.9,26,'#ffb1a5')+c(45,.2,1.4,'#ffbeb7')+c(41,-.4,1.4,'#ffbeb7')+e(0,21,21,6,black));
 for(let a of [-1,1]){
 form([a*20,40,14,13],black);
 add(e(a*20,42,6,5,'#d98e83')+e(a*24,36,2,2.3,'#fdbcae')+e(a*18,34,2,2.3,'#fdbcae'));
 form([a*30,-34,15,15],black);add(c(a*30,-34,8,'#6d6572'));
 }
 form('M-39 -13Q-39 -43 -1 -44Q37 -44 39 -13Q44 20 0 21Q-44 20 -39 -13Z',soft);
 add(mirror(spot(17,-8,10,13,-37,black))+eyes(16,-8,.79)+rosy(27,2,5.4)+nose(0,-2,.77)+smile(0,5,.7)+l('M-22 -34Q-15 -38 -4 -38','#fff',2.8));
 mark(e(0,-11,36,28,ivory)+mirror(spot(17,-9,9,12,-37,'currentColor'))+e(0,-2,5.3,3.2,'currentColor')+e(0,34,14,10,ivory));
});
animal('hip','#6a4772',(form,add,mark)=>{
 const plum=ref('hippo'),pink=ref('hippoLip');
 form([3,24,33,24],plum);
 form('M-24 24Q-36 26 -34 42Q-32 51 -14 48L-9 39L15 41L20 50Q39 53 37 43L32 28Z',plum);
 form('M-19 30L-21 46Q-20 54 -4 52Q1 51 -2 37ZM6 31L7 48Q9 54 25 52Q31 50 26 34Z',plum);
 add([-26,-12,17,30].map(x=>at(x,Math.abs(x)<20?49:46,mirror(e(2.8,0,2.2,2.4,'#eecedd')))).join(''));
 for(const a of [-1,1]){
 form([a*31,-34,10.5,12],plum);add(e(a*31,-34,5.7,7,'#f1999c'));
 }
 form('M-37 -8Q-39 -28 -27 -34C-26 -46 -12 -48 -8 -40Q0 -42 8 -40C14 -48 27 -45 28 -34Q39 -27 37 -5L30 15L-33 12Z',plum);
 add(eyes(18,-24,.84)+p('M-22 11Q0 39 22 11','#7c3e4a','#603448',2));
 form('M-41 -2C-40 -20 -19 -17 -7 -13Q0 -11 7 -13C28 -22 42 -13 42 3Q40 23 0 19Q-42 22 -41 -2Z',pink);
 add(mirror(spot(20,-4,3.9,5,-22,'#8d5279')+box(7,14,9,10,3,'#fff9e9','#745068',1.3))+rosy(32,4,5)+l('M-25 11Q0 19 25 11','#864a65',2)+l('M-34 -5Q-32 -10 -26 -10','#fff2ee',2.3));
 mark(e(0,1,37,16,ivory)+mirror(e(19,-4,4,5,'currentColor')+c(18,-24,2.6,ivory)+box(6,14,8,9,2,ivory)));
});


// Illustrated wall and tabletop
function sprig(x,y,k,r,blue=false){
 const tone=blue?'#39795c':'#547944';
 return at(x,y,p('M0 0C-26 -17 -18 -56 -4 -63C17 -64 24 -19 0 0Z',ref(blue?'leafBlue':'leaf'),tone,1.9)+l('M0 0Q-5 -26 -3 -45M-2 -17L7 -31M-3 -30L-11 -38',tone,1.6,opacity(.85))+l('M-12 -46Q-10 -54 -5 -57','#fff7b9',2.5,opacity(.6)),k,r);
}
const plant=shaded(
 p('M-31 27L-40 -23Q-47 -25 -46 -37Q-46 -44 -35 -44C-72 -54 -72 -92 -46 -80Q-47 -110 -32 -106Q-14 -102 -8 -80C8 -134 41 -125 34 -79Q64 -91 59 -68Q55 -52 33 -44Q48 -45 46 -28L35 -25L29 26Q28 33 0 34Q-30 34 -31 27Z',edge,edge,11)+
 sprig(-9,-41,.94,-54,true)+sprig(-3,-41,1.12,-24)+sprig(4,-42,1.28,21,true)+sprig(5,-42,.98,57)+sprig(1,-40,.73,-6)+
 p('M-38 -31L-30 24Q-29 32 0 32Q29 32 30 24L38 -31Z',ref('pot'),ink,2.3)+p('M-35 -10Q0 -3 35 -10L34 -4Q0 4 -34 -4Z','#ffe6b1')+
 p('M-43 -36Q-44 -44 -37 -44Q0 -40 37 -44Q45 -45 44 -33L43 -26Q41 -22 36 -22Q0 -17 -38 -22Q-44 -23 -43 -36Z',ref('maple'),ink,2.3)+l('M-35 -39Q0 -35 34 -39','#fff0c6',2.7)+stamp(0,12,.55,0,'#ffe5b0',1));
put('wall',box(-2500,-2000,6500,5000,0,'#f6ead8')+box(-130,-220,1540,1230,0,ref('wallWash'))+
 stamp(66,344,.82,-24,'#d6b27c',.22)+stamp(130,294,.64,19,'#d6b27c',.24)+stamp(1210,455,.61,20,'#d6b27c',.21)+
 [[324,300,.85],[299,318,.44],[957,191,.95],[1006,215,.39],[1192,226,.5],[226,471,.76],[196,491,.44],[64,225,.42],[940,475,.59]].map(([x,y,z])=>sparkle(x,y,z,'#ddae60',opacity(.48))).join('')+
 op(.5,c(276,379,3,'#e3bc77')+c(183,392,2.6,'#e3bc77')+c(962,416,3,'#e3bc77')+c(1172,204,3,'#e3bc77')));
put('table',box(-1800,606,5000,2100,0,'#e4ad76')+box(-1800,606,5000,202,0,ref('tableTop'))+box(-1800,605,5000,2600,0,ref('deskGrain'))+
 l('M-1550 606H3000','#bb7b45',2,opacity(.56))+l('M-1500 608H3000','#ffdfac',1.8,opacity(.72))+
 op(.42,l('M-1500 656H3000 M-1500 728H3000','#bb7746',1.8)+l('M-1500 658H3000 M-1500 730H3000','#ffe3b0',1.8)+l('M185 656L61 730M1013 607L1129 656 M566 656L557 730','#b67644',1.5)));
put('decor',e(118,646,100,14,ref('ground'))+at(111,615,plant,.91));
// Ribbon, play mode and three inset star sockets
const ribbon='M65 50Q204 17 351 50Q361 52 358 62L352 101Q351 110 341 107Q202 79 74 107Q64 110 62 101L55 62Q53 52 65 50Z';
const ribbonTail='M90 62L33 73Q24 75 30 83L48 100L40 124Q38 132 47 131L101 120Q109 118 106 110Z';
const revRibbon=s=>s+g('translate(414 0) scale(-1 1)',s);
const ribbonBase=p(ribbonTail,ref('wood'),ink,2.3)+p(ribbonTail,ref('vein'))+l('M88 67L35 78L54 98L45 125L99 115','#ffebc0',2.4)+p('M64 99L99 115L95 86Z','#95542a',ink,1.8);
put('heading',shaded(
 revRibbon(p(ribbonTail,edge,edge,12))+p(ribbon,edge,edge,15)+box(133,74,148,70,17,edge,edge,9)+
 timber(137,82,140,57,15)+box(144,85,126,47,11,ref('cream'),ink,1.4)+txt(207,125,'隨機模式',21.6,'',dark,0)+
 revRibbon(ribbonBase)+p(ribbon,ref('maple'),ink,2.4)+g('translate(10 3) scale(.95 .91)',p(ribbon,ref('sheet'),ink,1.6)+p(ribbon,ref('vein'),null,0,opacity(.57)))+
 l('M65 57Q204 26 351 57','#fff4cb',2,opacity(.68))+
 '<text style="font-size:27px;stroke-width:0" dy="2"><textPath href="#ribbonCurve" startOffset="50%">#32 動物電梯找朋友</textPath></text>')+
 seq(3,i=>at(139+i*68,186,shaded(use('star')+`<g class="starFill">${g('scale(.88)',use('gem'))}</g>`),1.02,0,`id="star${i}"`)));
function earn(i){
 const el=$('star'+i);
 if(!el.classList.contains('earned')){
  el.classList.add('earned');
  if(!reduce)el.animate([{opacity:.62},{opacity:1}],{duration:300});
 }
}
// Cherrywood buttons
put('tools',
 at(1081,81,shaded(disk(45)+
 `<g id="helpCap">${c(0,-1,34,ref('sheet'))+txt(0,18,'?',63,'',ink,3.6)}</g>`)+c(0,0,54,'transparent')+c(0,0,54,'none',null,0,'class="focus"'),1,0,'role="button" aria-label="提示" tabindex="0" id="help"')+
 at(1195,81,shaded(disk(49)+`<g id="resetCap">${c(0,0,37,ref('sheet'))+txt(0,8,'重置',23.7,'',dark,1.1)}</g>`+
 c(0,0,43.5,'none','#a86029',5,opacity(.64))+c(0,0,43.5,'none','#ffec77',5,'id="resetArc" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="rotate(-90)" filter="url(#glow)"'))+
 txt(0,79,'按住 0.8 秒',18,'',dark,.7)+c(0,0,55,'transparent')+c(0,0,57,'none',null,0,'class="focus"'),1,0,'role="button" aria-label="重置，按住 0.8 秒" tabindex="0" id="reset"'));
const bubble='M995 268H1181Q1209 268 1209 296V345Q1209 373 1181 373H1055Q1052 386 1061 398Q1064 404 1056 403Q1030 398 1017 373H995Q967 373 967 345V296Q967 268 995 268Z';
put('speech',shaded(p(bubble,edge,edge,14)+p(bubble,ref('wood'),ink,2.5)+p(bubble,ref('vein'))+
 p('M996 276H1180Q1201 276 1201 296V345Q1201 365 1180 365H1048Q1045 379 1051 393Q1031 385 1023 365H996Q975 365 975 345V296Q975 276 996 276Z',ref('sheet'),ink,1.9)+
 l('M983 280Q989 273 999 273H1177','#fff5cf',2,opacity(.86))+
 txt(1093,313,'按住讓電梯出發，',24,'',dark,1)+txt(1066.6,346,'放開停下來！',24,'',dark,1)));
// A waving lion on a slice of cedar
function makeLion(){
 const brown='#783918',fur=ref('lionFur');
 const mane='M-48 -26L-60 -29Q-51 -44 -35 -47L-43 -53Q-28 -57 -15 -55L-21 -64Q-6 -63 3 -55Q12 -64 28 -60L22 -55Q40 -56 53 -43L42 -42Q61 -33 63 -12L59 -14Q68 3 58 20L56 14Q54 35 37 42L39 34Q32 47 15 49L15 45L0 56L-14 46L-14 50Q-28 47 -35 37L-34 44Q-50 39 -55 20L-57 25Q-64 15 -60 0L-65 4Q-67 -15 -48 -26Z';
 const faceP='M-40 -6Q-40 -30 -23 -38Q-10 -41 0 -33Q16 -46 31 -31Q42 -22 41 -1Q47 24 20 31Q0 46 -20 32Q-46 28 -40 -6Z';
 const ear='M35 -24C33 -48 59 -46 61 -29Q61 -15 46 -15Z';
 const head=p(mane,edge,edge,14)+mirror(p(ear,edge,edge,13))+p(mane,ref('mane'),brown,2.15)+
 mirror(p(ear,fur,brown,1.9)+p('M41 -26C43 -39 56 -36 55 -27Q54 -20 45 -20Z','#d77443',brown,1.6))+
 p('M-52 -14Q-43 -37 -26 -35Q-31 -43 -40 -42Q-24 -50 -9 -41L-13 -51Q-3 -49 1 -43Q10 -51 23 -49L18 -43Q31 -46 42 -33L35 -33Q50 -30 52 -21L45 -23Q56 -8 53 12L49 8Q49 26 36 31L39 22Q31 38 15 40L18 33L0 47L-15 38L-15 41Q-42 32 -44 17L-47 22Q-55 11 -52 -6L-57 -3Z','#b45622')+
 l('M-51 -17Q-44 -27 -36 -28M-32 -48Q-19 -51 -10 -44M-11 -59L-1 -51M11 -54L18 -56M36 -40Q46 -39 51 -32M-56 3L-53 14M54 0L52 6','#f5aa54',1.9,opacity(.69))+
 p(faceP,fur,brown,2.1)+l('M-30 -23Q-26 -31 -19 -31M26 -26L30 -21','#ffeaa8',2.5)+
 p('M-28 12Q-31 -2 -12 -3Q-5 -4 0 -1Q13 -6 23 1Q35 13 20 25Q0 43 -20 25Q-27 19 -28 12',ref('muzzle'))+
 rosy(29,6,7)+`<g transform="translate(0 -7)"><g class="lionEyes">${eyes(19,0,1.37)}</g></g>`+
 p('M-11 14Q0 11 11 14Q9 26 0 26Q-7 26 -11 14Z','#71321f',face,1.6)+p('M-7 22 Q0 16 7 22Q1 28 -7 22Z','#ff9986')+
 mirror(p('M0 6Q3 13 15 11C14 17 4 19 0 13Z','#fff0bd')+l('M0 8Q1 17 10 15Q14 15 15 12',face,1.6)+
 l('M24 8Q32 5 41 6M24 11Q33 11 39 14M23 15L34 21','#8e532c',1.25)+c(14,6,.8,brown)+c(17,8,1,brown))+nose(0,4,1.37);
 const body='M-25 35Q-36 51 -30 81L-28 104Q-34 116 -20 116Q-9 117 -9 109L-6 92Q0 95 8 92L10 108Q11 117 20 116Q36 116 30 105L28 79Q33 51 23 38Z';
 const arm='M-22 44Q-37 52 -53 40Q-54 31 -60 33Q-65 25 -69 30Q-77 27 -75 35Q-80 39 -75 44Q-77 49 -69 52Q-47 70 -26 65Z';
 const tail='M24 78Q56 95 61 62Q51 54 68 46L72 40Q79 62 67 63Q61 103 26 86Z';
 const right='M21 39Q47 46 49 66Q48 77 41 74Q35 77 33 67L18 56';
 return p(tail,edge,edge,13)+p(tail,ref('maple'),brown,2)+p('M61 62Q51 54 68 46L72 40Q79 62 67 63L70 55Z',ref('mane'),brown,1.5)+
 p(body,edge,edge,15)+p(right,edge,edge,13)+
 `<g id="guideArm">${p(arm,edge,edge,13)+p(arm,fur,brown,2)+spot(-63,44,5,6,-30,'#d47a41')+l('M-71 35L-69 38M-66 32L-65 36M-73 42L-71 43','#ac5c29',1.4)}</g>`+
 p(right,fur,brown,2.1)+l('M40 69Q41 71 40 73M44 69V73',brown,1.3)+
 p(body,fur,brown,2)+e(0,64,20,25,ref('muzzle'))+mirror(p('M9 108Q20 100 30 107Q34 117 20 116Q11 116 9 108Z',ref('muzzle'),brown,1.7)+toe(24,115,1.13))+
 `<g id="guideHead">${head}</g>`;
}
put('lion',e(1114,674,125,21,ref('ground'))+shaded(
 p('M-63 0Q-67 -42 -63 -51Q-61 -72 0 -72Q64 -70 64 -51Q62 -17 75 -12Q86 -2 70 5Z',edge,edge,15,'transform="translate(1114 644)"')+
 at(1114,644,p('M-58 -51Q-58 -25 -70 -11Q-86 3 -61 3H68Q79 2 68 -12Q56 -20 59 -51Z',ref('cocoa'),ink,2.3)+
 seq(12,i=>l(`M${i*9-50} -48 q${i%2===0?-4:3} 10 ${i%3-1} 31`,i%2?'#774121':'#dc9558',2.7,opacity(.83)))+
 e(0,-52,60,15,ref('wood'),dark,2)+e(0,-52,51,11,'#f6d292',ink,1)+e(0,-52,37,8,'none','#ce9458',1.6))+
 at(1114,483,makeLion(),.94)));

const drawDice=at(-44,0,box(-12,-12,24,24,5,ref('maple'),ink,1.6)+
 c(0,0,1.8,dark)+two(a=>two(b=>c(a*6,b*6,1.8,dark))),1,-13);
put('reroll',shaded(box(-77,-32,154,64,15,edge,edge,8)+timber(-74,-30,148,60,15)+
 box(-67,-23,134,46,10,'#aa6732',ink,1.65)+
 `<g class="modeCap">${box(-67,-25,134,45,10,ref('cream'),ink,1.65)+box(-66,-24,132,43,10,ref('vein'),null,0,opacity(.49))+drawDice+txt(15,6,'換一題',24,'',dark,0)}</g>`)+
 box(-77,-36,154,72,18,'transparent')+box(-81,-37,162,74,19,'none',null,0,'class="focus"'));


// A wooden cabinet. The button extends to the left so the first floor stays visible.
const liftX=453, doorX=730, upper=199,lower=657, callX=335, callY=600;
const rim='M381 170H899Q908 170 908 180V195Q908 204 897 204V653Q915 653 915 670Q915 688 896 688H384Q364 688 364 671Q364 653 378 653V204Q368 204 368 195V182Q368 170 381 170Z';
put('frame',e(647,683,357,27,ref('ground'))+shaded(p(rim,edge,'#decaab',1.3))+
 box(389,188,496,477,4,ref('cream'),ink,3)+box(397,188,114,476,3,ref('shaftWood'),dark,3)+box(397,188,114,476,3,ref('vertical'))+
 timber(385,186,15,481,3,true,'pine')+timber(506,188,22,472,3,true,'pine')+timber(880,189,11,472,3,true,'pine')+
 l('M407 206V654M500 206V654','#683c25',3.1,opacity(.66))+l('M411 206V654M497 206V654','#efb26c',1.4,opacity(.57))+
 box(446,210,14,448,4,ref('pine'),'#663d23',2)+box(449,210,7,448,3,ref('vertical'))+
 box(529,192,349,16,1,'#955226',null,0,opacity(.23))+
 op(.46,seq(17,i=>{const yy=202+i*26.8;return box(531,yy,13+rand()*17,12,4,'#e3bb8c')+box(851+rand()*9,yy+12,18,12,4,'#e3bb8c')})));
put('roof',raised(timber(375,177,528,18,4)+screw(388,186,.85)+screw(890,186,.85))+
 timber(374,657,532,20,4,false,'maple')+screw(388,667,.85)+screw(892,667,.85));
function pulley(x,y,k,id){
 return at(x,y,c(0,0,22,edge,edge,4)+c(0,0,21,ref('maple'),ink,2.1)+`<g id="${id}">${c(0,0,16,ref('cocoa'),dark,1.7)+
 seq(6,i=>g(`rotate(${60*i})`,box(-2,-15,4,12,2,'#e4a258',ink,.9)))+c(0,0,8,ref('wood'),ink,1.3)}</g>`+screw(0,0,1.06),k);
}
put('shaft',at(liftX,0,mirror(box(17,211,5.5,429,2,'#e8c287',dark,1.7)+l('M19 213V638','#fff2c9',1.8,opacity(.85))+
 p('M17 213V637','none','#815436',3,'stroke-dasharray="1 6" opacity=".6" transform="translate(3 0)"')))+pulley(liftX,635,1,'spool')+
 pulley(liftX,210,1,'pulley')+at(liftX,0,p('M-8 187H8V209A8 8 0 1 1 -8 209Z',ref('wood'),ink,2)+screw(0,210,.82)));
// A paper finger is shown only while the first ride is being learned.
const handD='M46 151Q51 126 34 113L-5 78Q-17 65 -10 58Q-4 51 7 58L23 70L-6 13Q-15 -4 -5 -9Q5 -15 14 1L34 34Q39 24 51 32Q58 25 69 35Q80 29 89 42Q115 80 111 110L135 151Z';
trans('guidingHand',`translate(${callX+9} ${callY+4})`);
put('guidingHand',`<g id="finger">${shaded(p(handD,edge,edge,9)+p(handD,ref('hand'),'#98573b',2.2)+
 p('M3 12Q-2 13 -5 4Q-9 -4 -2 -5Q4 -7 8 3Q10 10 3 12Z','#ffe6d7','#d59677',1.15)+l('M34 34L43 48M51 32Q56 36 61 46M69 35L77 45M23 70L27 77M11 28L18 24M15 34L21 30','#c57458',1.7)+l('M90 49Q104 69 104 85M-6 62Q-2 58 5 64','#ffe8c9',3)+p('M39 136Q71 139 120 111Q166 146 202 260L70 294Z','#77acb6',edge,10)+p('M39 136Q71 139 120 111Q166 146 202 260L70 294Z','#77acb6','#72472b',2.3)+p('M39 128Q83 124 115 105Q128 102 129 123Q92 146 46 149Q33 146 39 128Z','#aed5d6','#72472b',2.2)+l('M46 132Q78 130 115 111','#e1f6ea',3))}</g>`);
trans('call',`translate(${callX} ${callY})`);
put('call',e(0,74,104,19,ref('ground'))+
 shaded(box(-72,-68,145,141,16,edge,edge,10)+timber(-71,-66,143,135,14,true,'pine')+
 two(a=>two(b=>screw(59*a,54*b+1,.83)))+
 c(0,2,54,ref('wood'),ink,2.5)+c(0,1,48,ref('cocoa'),dark,2)+c(0,0,44,ref('brass'),'#aa591e',2)+
 `<g id="callLight">${c(0,0,71,ref('halo'))+c(0,0,45,'none','#fff8aa',5.6,'filter="url(#glow)"')+
 seq(10,i=>g(`rotate(${i*36+5})`,l('M0 -53V-61','#fffbd1',3.2)))}</g>`+
 c(0,3,39,ref('cocoa'),ink,2)+
 `<g id="callDown">${c(0,-2,39,ref('button'),'#924f28',2.4)+c(0,-2,37.6,ref('vein'))+l('M-33 -11A35 35 0 0 1 20 -31','#ffedb5',2.6)+
 stamp(0,-.5,1.02,0,'#ffdf92',.95)+stamp(0,-3,1.02,0,'#a25625',.95)}</g>`)+box(-73,-73,146,147,16,'transparent')+box(-79,-76,158,156,21,'none',null,0,'class="focus"'));
function buildCab(h){
 const b=h/2,cap=b-7,inner=b-13;
 const back=box(-44,-b,88,h,5,ref('pine'),dark,2.4)+box(-37,-cap,74,2*cap,1,ref('room'),ink,1.6)+
 p(`M-37 ${-cap}L-27 ${-inner+2}V${inner-4}L-37 ${cap}M37 ${-cap}L27 ${-inner+2}V${inner-4}L37 ${cap}`,'#9a5637',ink,1.1,opacity(.42))+
 box(-28,-inner+2,56,inner*2-6,1,'none',ink,1.3)+l(`M0 ${-inner+2}V${inner-4}`,ink,1.2,opacity(.48))+
 p(`M-37 ${cap}L-28 ${inner-4}H28L37 ${cap}Z`,ref('wood'),ink,1.2)+box(-36,-cap,72,cap*2,0,ref('lamp'))+
 e(0,-cap+4,12,3,'#fffad4','#af7032',1.2)+box(30,-6,4,14,2,ref('brass'),ink,1.1);
 const door=box(0,-cap,37,cap*2,1,ref('elevDoor'),ink,1.7)+box(1,-cap+1,35,cap*2-2,0,ref('vertical'))+
 box(5,-cap+6,27,cap*2-12,3,'none','#8a4a28',1.3)+box(6,-cap+7,25,cap*2-14,2,'none','#fff0b7',1,opacity(.82))+
 box(4,-8,5,16,2,ref('brass'),ink,1.3);
 const rider=(s,id)=>`<g id="${id}">${g(`scale(${s} 1)`,door)}</g>`;
 put('cab',raised(box(-45,-b,90,h,5,edge,edge,8)+p(`M-34 ${-b}l4 -7 H30l4 7`,ref('wood'),edge,9)+p(`M-34 ${-b}l4 -7 H30l4 7`,ref('wood'),ink,1.9)+back+
 rider(1,'cabRt')+rider(-1,'cabLt')+
 two(a=>timber(-45,a*b-4,90,8,2,false,'wood')+screw(-40,a*b,.56)+screw(40,a*b,.56))+
 two(a=>box(a*39.5-2,-6,4,14,1,ref('brass'),ink,1.15)))+
 box(-54,-b-15,108,h+30,9,'transparent')+box(-54,-b-14,108,h+25,9,'none',null,0,'class="focus"'));
}
function cabDoors(amount){
 trans('cabRt',`translate(${34*amount} 0) scale(${1-.92*amount} 1)`);
 trans('cabLt',`translate(${-34*amount} 0) scale(${1-.92*amount} 1)`);
}
const doorColors=[
 ['ffb08b ed8064 cf6148','#98452f','#ffcf9b','#8a3826'],
 ['ffe198 f5bd57 df8f38','#a75a2b','#ffedb4','#894123'],
 ['b8def0 86bedc 669bbf','#3f657e','#d9f8ff','#315271'],
 ['c4de90 9fc76b 81ac59','#547434','#def0a7','#486628'],
 ['dbbdeb bc99de 9a78bc','#79578b','#f4ddff','#624079'],
 ['a3e5c9 72c9b2 48a892','#367c70','#c6ffe7','#2d6057']
];
addDefs(doorColors.map(([colors],i)=>grad('paint'+i,colors)).join(''));
const pitch=()=> (lower-upper)/level.floorCount;
const floorY=f=>lower-(f-.5)*pitch();
const roomH=()=>Math.round(pitch()-(level.floorCount<5?30:22));
const petSize=()=> (roomH()-5)/120;
function makeFloor(f){
 const y=floorY(f),h=roomH(),b=h/2,d=f-1,id=level.animals[d],clr=ref('paint'+d);
 const [,outline,lit,print]=doorColors[d];
 const sideW=60,half=76;
 const levelStripe=f===1?'':raised(timber(526,Math.round(pitch()/2)-6,368,10,2,false,'wood'));
 const slats=Math.max(3,Math.round((h-18)/10.5)), space=(h-18)/slats;
 const wings=mirror(box(half-1,-b+2,sideW,h,6,'#794d32',outline,1.7)+box(half-1,-b,sideW,h,6,clr,outline,2.1)+
 box(half+6,-b+7,sideW-14,h-14,3,outline,outline,1.7)+
 seq(slats,i=>box(half+8,-b+8+space*i,sideW-18,space,1.4,clr,outline,1.3)+l(`M${half+10} ${-b+10+i*space}h${sideW-22}`,lit,1,opacity(.73)))+
 box(half,-b+1,sideW-2,h-2,6,ref('vein'),null,0,opacity(.61))+l(`M${half+3} ${b-4}V${-b+5}Q${half+3} ${-b+3} ${half+7} ${-b+3}H${half+53}`,lit,1.5));
 const room=box(-half,-b,half*2,h,4,ref('room'),ink,2)+mirror(
 p(`M${half-1} ${-b+1}l-12 9V${b-12}l12 11Z`,ref('pine'),ink,1.2)+l(`M35 ${-b+8}V${b-10}`,ink,1.2,opacity(.3)))+
 box(-63,-b+9,126,h-20,2,'none',ink,1.2,opacity(.76))+p(`M-76 ${b}l13 -11H63l13 11Z`,ref('wood'),ink,1.3)+
 box(-73,-b+2,146,h-5,2,ref('lamp'))+e(0,b-7,h*.44,5,ref('ground'))+
 at(0,1,`<g id="buddy${f}">${raised(pet(id,0,0,petSize()))+g(`scale(${id==='mon'||id==='ele'?-1:1} 1)`,at(54,-7,l('M0 -13Q8 -12 9 -3M4 -20Q16 -17 17 -6','#ae5924',2.7),.91,0,'class="hello"'))}</g>`)+
 `<g id="peek${f}" opacity="0">${sparkle(-49,-b*.42,.74,'#fff6b7','class="spark"')+sparkle(56,8,.67,'#fff','class="spark"')}</g>`;
 function panel(s){
  const left=s===1,w=half;
  const panelMain=box(0,-b,w,h,6,clr,outline,2.1)+box(2,-b+2,w-4,h-4,5,ref('vertical'),null,0,opacity(.46))+
   l(`M3 ${b-5}V${-b+7}Q3 ${-b+3} 7 ${-b+3}H${w-6}`,lit,2,opacity(.87))+
   box(8,-b+8,w-16,h-16,3,'none',outline,1.85,opacity(.68))+box(10,-b+10,w-20,h-20,2,'none',lit,1.3,opacity(.76))+
   (!left&&level.intro?g(`translate(34 ${b-37}) scale(-1 1)`,op(.67,pet(id,0,0,.49,print))):'')+
   box(w-14,-9,7.5,19,3.5,ref('brass'),ink,1.7)+l(`M${w-11} -6V4`,'#fff3c6',1.4);
  const back=box(0,-b,w,h,5,clr,outline,2.3)+box(6,-b+5,w-12,h-10,3,ref('wood'),outline,1.6)+
   box(7,-b+6,w-14,h-12,3,ref('vertical'))+seq(4,i=>l(`M${14+i*13} ${-b+8}v${h-16}`,'#ab6333',1.1,opacity(.56)))+
   l(`M9 ${b-8}V${-b+9}H65`,'#ffedbd',1.7,opacity(.77))+box(56,-9,8,19,3,ref('brass'),ink,1.7);
  return g(`translate(${-s*half} 0) scale(${s} 1)`,
    `<g id="door${f}${s}"><g class="front">${panelMain}</g><g class="back" visibility="hidden">${back}</g></g>`+
    two(a=>at(0,a*h*.29,box(-3.4,-7,6.8,14,2.6,ref('brass'),ink,1.35)+l('M-3 0H3',ink,1))));
 }
 const numSize=level.floorCount<=4?48:36,baseline=numSize*.36-(level.challenge?6:0);
 return at(0,y,levelStripe+
  txt(563,baseline+1.9,f,numSize,'','#fff7df',3,'aria-hidden="true"')+txt(563,baseline,f,numSize,'','#794525',2.3)+
  at(doorX,0,`<g id="lit${f}" opacity="0">${box(-139,-b-4,278,h+8,10,'#fff8ac','#ffd33e',5,'filter="url(#glow)"')+box(-142,-b-6,284,h+12,12,'none','#fffbc4',3)}</g>`+
  box(-135,-b+2,272,h+3,8,'#875631',null,0,opacity(.32))+wings+room+panel(1)+panel(-1)+
  `<g id="picked${f}" visibility="hidden">${raised(at(0,0,use('checkStar'),.73))}</g>`+
  (level.challenge?dotClue(f,-167,21,.95,'#94592f'):'')),1,0,`id="floor${f}"`);
}
function dotClue(n,x,y,k,col){
 return at(x,y,seq(n,j=>c((j-(n-1)/2)*9,0,3.25,col)),k);
}
function shutters(f,amount){
 // The door pivots through 90 degrees, then its wood-lined reverse comes into view.
 const angle=amount*2.41,q=Math.cos(angle), skew=Math.sin(angle)*.078;
 for(const side of [1,-1]){
  const panel=$('door'+f+side), back=q<0;
  if(panel.dataset.back!==String(back)){
   panel.firstElementChild.setAttribute('visibility',back?'hidden':'visible');
   panel.lastElementChild.setAttribute('visibility',back?'visible':'hidden');
   panel.dataset.back=String(back);
  }
  panel.setAttribute('transform',`matrix(${q} ${skew} 0 ${1+.025*amount} 0 0)`);
 }
}


// 遊戲參數集中在這裡。floors 為可抽到的樓層數，memory 為開門毫秒數，secPerFloor 為移動一層的秒數。
const DIFFICULTIES = {
 easy:   {label:'簡易', floors:[3],   targetCount:1, memory:4000, secPerFloor:.85, silhouettes:true,  dots:false},
 normal: {label:'普通', floors:[4],   targetCount:2, memory:3500, secPerFloor:.80, silhouettes:false, dots:false},
 hard:   {label:'困難', floors:[5,6], targetCount:3, memory:3000, secPerFloor:.70, silhouettes:false, dots:true}
};
const modes=Object.keys(DIFFICULTIES);
const roster=['ele','gir','pen','mon','pan','hip'];
function shuffle(items,random){
 const a=[...items];
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function sameGoals(a,b){return a.length===b.length&&a.every(v=>b.includes(v))}
function makeRound(mode,previous=null,random=Math.random){
 const opts=DIFFICULTIES[mode],k=opts.targetCount;
 const n=opts.floors[Math.floor(random()*opts.floors.length)];
 const animals=shuffle(roster,random).slice(0,n);
 // Prevent back-to-back repeats even if the random source gives the same draw.
 if(previous&&animals.join()===previous.animals.join()){
  [animals[0],animals[1]]=[animals[1],animals[0]];
 }
 const picks=shuffle(animals,random);
 if(previous&&sameGoals(picks.slice(0,k),previous.targets)){
  const i=Math.floor(random()*k),j=k+Math.floor(random()*(n-k));
  [picks[i],picks[j]]=[picks[j],picks[i]];
 }
 const targets=picks.slice(0,k);
 const targetFloors=targets.map(a=>animals.indexOf(a)+1);
 const spec={mode,animals,targets,targetFloors,floorCount:n,startFloor:animals.indexOf(picks[k])+1,
  intro:opts.silhouettes,challenge:opts.dots,clues:opts.dots?[...targetFloors]:[],
  memory:opts.memory,secPerFloor:opts.secPerFloor};
 const err=validateRound(spec,previous);
 if(err)throw new Error(err);
 return spec;
}
function validateRound(s,previous){
 const {floorCount:n,targets:t,animals:a,startFloor:start,targetFloors:dest}=s,opts=DIFFICULTIES[s.mode];
 if(!opts||!opts.floors.includes(n)||n<3||n>6||n!==a.length||new Set(a).size!==n||!a.every(x=>roster.includes(x)))return 'Invalid floors';
 if(t.length!==opts.targetCount||t.length<1||t.length>3||new Set(t).size!==t.length||dest.length!==t.length||!t.every((x,i)=>a.includes(x)&&a[dest[i]-1]===x))return 'Invalid cards';
 if(!Number.isInteger(start)||start<1||start>n||dest.includes(start))return 'Invalid starting floor';
 if(!(s.secPerFloor>=.65&&s.secPerFloor<=.85&&s.memory>=3000&&s.memory<=4000))return 'Invalid timing';
 if(previous&&(a.join()===previous.animals.join()||sameGoals(t,previous.targets)))return 'Immediate repeat';
 if(s.challenge&&(s.clues.length!==dest.length||!s.clues.every((d,i)=>d===dest[i])||countSolutions(s,2)!==1))return 'Inconsistent clues';
 return '';
}

function countSolutions(spec,limit=2){
 // Non-target rooms were shown in the opening. Fill the remaining slots
 // by matching the pip constraints without consulting the target positions.
 const fixed=spec.animals.map(a=>spec.targets.includes(a)?null:a);
 let count=0;
 function place(i){
  if(count>=limit)return;
  if(i===spec.targets.length){if(fixed.every(Boolean))count++;return}
  for(let j=0;j<fixed.length&&count<limit;j++){
   if(fixed[j]||spec.startFloor===j+1||spec.clues[i]!==j+1)continue;
   fixed[j]=spec.targets[i];place(i+1);fixed[j]=null;
  }
 }
 place(0);return count;
}

function runSelfCheck(){
 // Exercise each generator without consuming the player's random sequence.
 const errors=[],sampleCount=128,byMode={};
 let value=9271,validRounds=0;
 const random=()=>((value=value*16807%2147483647)/2147483647);
 for(const mode of modes){
  let last=null;byMode[mode]=0;
  for(let i=0;i<sampleCount;i++){
   try{
    last=makeRound(mode,last,random);
    byMode[mode]++;validRounds++;
   }catch(err){errors.push({mode,reason:err.message});break}
  }
 }
 const result={totalRounds:sampleCount*modes.length,validRounds,byMode,errors};
 console.info('[SELF_CHECK]',result);return result;
}
window.runSelfCheck=runSelfCheck;
const report=runSelfCheck();
window.__SELF_CHECK__=Object.assign(runSelfCheck,report,{toJSON:()=>report});
function drawSelector(mode){
 const shell=box(-158,-40,316,80,19,edge,edge,9)+timber(-157,-39,314,76,19,false,'wood')+
  box(-149,-32,298,62,13,ref('cocoa'),'#90512b',2);
 put('selector',shaded(shell)+modes.map((name,i)=>{
  const active=mode===name,label=DIFFICULTIES[name].label;
  const fill=active?ref('go'):ref('sheet'),outline=active?'#456631':'#89572e';
  const lettering=active?'#fffef2':dark;
  const paws=seq(i+1,j=>stamp((j-i/2)*21,-15,.36,0,active?'#fff7cc':'#ad7139',1));
  const cap=box(-47,-26,94,55,11,active?'#486d31':'#ca8c4c',outline,1.6)+
    box(-47,-30,94,54,11,fill,outline,1.8)+
    box(-45,-29,90,52,10,ref('vein'),null,0,opacity(.39))+
    l('M-41 -18Q-41 -26 -33 -26H33Q39 -26 41 -20',active?'#d5ef98':'#fffefa',2)+paws+
    (active?txt(0,15.6,label,22,'','#477035',0,'aria-hidden="true"'):'')+
    txt(0,14,label,22,'',lettering,0)+
    (active?at(39,-25,use('checkStar'),.47,-8):'');
  return at((i-1)*98,0,`<g class="modeCap">${cap}</g>`+
   box(-49,-34,98,68,11,'transparent')+box(-49,-34,98,68,12,'none',null,0,'class="focus"'),
   1,0,`id="${name}" role="button" aria-label="${label}" aria-pressed="${active}" tabindex="0"`);
 }).join(''));
}

let level,found,phase='boot',floor=1,direction=1,glowing=0,travel,portrait=false;
const cardPos=i=>({x:640+(i-(level.targets.length-1)/2)*110,y:98});
function card(i){
 const done=found.has(level.targets[i]),a=level.targets[i];
 const stock='M-36 -49Q-44 -49 -44 -41V-6L-42 -3L-44 1V47Q-44 55 -36 55H37Q44 55 44 47V-40Q44 -49 36 -49Z';
 const dots=level.challenge?dotClue(level.clues[i],0,40,1,'#94592f'):'';
 return p(stock,edge,edge,5)+p(stock,ref(done?'cream':'sheet'),done?'#c77d22':'#ae8250',1.9)+
 l('M-39 39V-39Q-39 -44 -33 -44H34','#fffef6',1.8)+
 pet(a,0,level.challenge?0:6,level.challenge?.57:.623,done?'':'#a77c56')+dots+
 (done?raised(at(34,39,use('checkStar'),.77,12)):'');
}
function rack(){
 const n=level.targets.length,w=90+n*101;
 put('rack',shaded(box(640-w/2-4,31,w+8,40,9,edge,edge,4)+timber(640-w/2,34,w,32,8)+
 screw(653-w/2,50,1.1)+screw(627+w/2,50,1.1))+
 seq(n,i=>{
  const {x,y}=cardPos(i), tilt=n===1?-4:(i-(n-1)/2)*(n===2?5:3.4);
  return at(x,y,shaded(`<g id="card${i}">${card(i)}</g>`)+
    raised(c(0,-47,8.5,ref('pin'),ink,1.8)+l('M-5 -49Q-3 -53 1 -53','#ffedb5',1.5)),1,tilt);
 }));
}
function layout(){
 portrait=innerWidth/innerHeight<1.02;
 scene.setAttribute('viewBox',portrait?'0 0 764 1298':'0 0 1280 720');
 const layoutMap={wall:'translate(-245 0)',table:'translate(0 608)',heading:'translate(12 6)',decor:'translate(-12 661) scale(.89)',tools:'translate(-498 17)',rack:'translate(-258 322)',house:'translate(-210 323)',speech:'translate(-800 738) scale(1.08)',lion:'translate(-389 668) scale(.88)'};
 for(const [id,val] of Object.entries(layoutMap))trans(id,portrait?val:'');
 trans('selector',portrait?'translate(382 286) scale(1.25)':'translate(187 295)');
 trans('reroll',portrait?'translate(-389 668) scale(.88) translate(1114 657)':'translate(1114 657)');
 trans('guidingHand',`translate(${callX+9} ${callY+4}) scale(${portrait?.55:1})`);
 trans('dialog',portrait?'translate(382 644) scale(1.09)':'translate(640 360)');
}
layout();addEventListener('resize',layout);
function build(spec){
 level=spec;found=new Set();direction=level.startFloor===level.floorCount?-1:1;
 glowing=0;
 drawSelector(level.mode);
 for(let i=0;i<3;i++)$('star'+i).classList.remove('earned');
 rack();put('floors',seq(level.floorCount,i=>makeFloor(i+1)));
 buildCab(Math.min(108,roomH()+1));cabDoors(1);
 setPosition(level.startFloor,false);
}
function setPosition(v,light=true){
 floor=v;
 trans('cab',`translate(${liftX} ${floorY(v)})`);
 trans('pulley',`rotate(${v*pitch()/20*57.296})`);
 trans('spool',`rotate(${v*pitch()/20*57.296})`);
 setLight(light?Math.round(v):0);
}
function setLight(f){
 if(f===glowing)return;
 if(glowing)$('lit'+glowing).setAttribute('opacity','0');
 if(f)$('lit'+f).setAttribute('opacity','1');
 glowing=f;
}


// Web Audio, initialized by a real interaction; the game also works silently.
const audio=(()=>{
 let ctx,master,wind,motor=null;
 function unlock(){
  try{
   if(!ctx){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    ctx=new AC();
    master=ctx.createGain();master.gain.value=.47;master.connect(ctx.destination);
    wind=ctx.createBuffer(1,Math.round(ctx.sampleRate*.26),ctx.sampleRate);
    const a=wind.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   }
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  }catch(_){ctx=null}
 }
 function bell(hz,duration,vol,delay=0,type='sine',end=hz){
  if(!ctx)return;
  const at=ctx.currentTime+delay,osc=ctx.createOscillator(),amp=ctx.createGain();
  osc.type=type;osc.frequency.setValueAtTime(hz,at);
  if(hz!==end)osc.frequency.exponentialRampToValueAtTime(end,at+duration);
  amp.gain.setValueAtTime(.0001,at);amp.gain.linearRampToValueAtTime(vol,at+.008);
  amp.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(amp);amp.connect(master);osc.start(at);osc.stop(at+duration+.025);
 }
 function tune(notes,step=.117){
  notes.forEach((hz,i)=>{
   bell(hz,.75,.27,step*i);bell(hz*2.01,.34,.07,step*i);bell(hz*3.92,.091,.026,step*i);
  });
 }
 function whoosh(){
  if(!ctx)return;
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),amp=ctx.createGain(),t=ctx.currentTime;
  s.buffer=wind;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(540,t);
  f.frequency.linearRampToValueAtTime(1600,t+.16);amp.gain.setValueAtTime(0,t);
  amp.gain.linearRampToValueAtTime(.15,t+.06);amp.gain.linearRampToValueAtTime(0,t+.24);
  s.connect(f);f.connect(amp);amp.connect(master);s.start();
 }
 function hum(){
  if(!ctx||motor)return;
  const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime;
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.067,t+.15);
  osc.frequency.setValueAtTime(74,t);osc.frequency.linearRampToValueAtTime(111,t+.35);
  osc.connect(amp);amp.connect(master);osc.start(t);motor={amp,osc};
 }
 function stop(){
  if(!motor||!ctx)return;
  const t=ctx.currentTime;motor.amp.gain.cancelScheduledValues(t);
  motor.amp.gain.setTargetAtTime(.0001,t,.022);motor.osc.stop(t+.12);motor=null;
 }
 function wood(){bell(640,.114,.106,0,'sine',244);bell(1090,.07,.035)}
 return {unlock,whoosh,hum,stop,wood,peek:()=>tune([783.99,1046.5],.105),
         greet:()=>{bell(480,.16,.19,0,'sine',249);bell(596,.14,.17,.14,'sine',313)},
         found:()=>tune([523.25,659.26,783.99]),clear:()=>tune([523.25,659.26,783.99,1046.5],.145)};
})();

// A single animation queue owns the doors, hint, snapping and pickup effects.
// Rebuilding a level invalidates all of the previous callbacks together.
let queue=[],epoch=0,framePending=false,pausedAt=null,pausedTotal=0;
let rideKey=null,resetKey=null,resetAt=0,firstRide=true,previewHelp=false,keyboardUsed=false;
const clock=()=> (pausedAt??performance.now())-pausedTotal;
const smooth=u=>u*u*(3-2*u);
const easeOut=u=>1-(1-u)**3;
const refresh=()=>{if(!framePending&&pausedAt===null){framePending=true;requestAnimationFrame(frame)}};
function tween(duration,run,finish,delay=0){
 queue.push({epoch,start:clock()+delay,duration,run,finish});refresh();
}
const later=(ms,fn)=>tween(0,null,fn,ms);
function frame(){
 framePending=false;
 if(pausedAt!==null)return;
 const now=clock(),jobs=queue;queue=[];
 for(const q of jobs){
  if(q.epoch!==epoch)continue;
  if(now<q.start){queue.push(q);continue}
  const t=q.duration?clamp((now-q.start)/q.duration):1;
  if(q.run)q.run(t);
  if(q.epoch!==epoch)continue;
  if(t<1)queue.push(q);else if(q.finish)q.finish();
 }
 if(phase==='riding')move(now);
 if(resetKey!==null){
  const r=clamp((now-resetAt)/800);
  $('resetArc').setAttribute('stroke-dashoffset',1-r);
  if(r===1)doReset();
 }
 if(queue.length||phase==='riding'||resetKey!==null)refresh();
}
function change(s){
 phase=s;scene.dataset.phase=s;
 const ready=s==='ready',complete=s==='clear';
 $('call').classList.toggle('ready',ready);
 $('guidingHand').classList.toggle('show',ready&&firstRide);
 for(const id of [...modes,'reroll']){
  $(id).setAttribute('aria-disabled',complete);
  $(id).setAttribute('tabindex',complete?'-1':'0');
 }
 for(const id of ['call','cab','help','reset']){
  $(id).setAttribute('aria-disabled',id==='reset'?complete:!ready);
  $(id).setAttribute('tabindex',complete?'-1':'0');
 }
}
function allShutters(amount){
 for(let i=1;i<=level.floorCount;i++)shutters(i,amount);
}
const storeKey='lift-stop-32:difficulty';
function saved(){
 try{const mode=KPBStorage('animal-elevator').get(storeKey);if(modes.includes(mode))return mode}catch(_){}
 return 'easy';
}
function nextRound(mode=level.mode){
 start(makeRound(mode,level));
}
function start(spec){
 epoch++;queue=[];audio.stop();rideKey=resetKey=null;
 previewHelp=false;clearPress();
 $('modal').style.display='none';$('modal').setAttribute('aria-hidden','true');$('modal').removeAttribute('aria-label');put('dialog','');put('fx','');put('passenger','');put('confetti','');
 $('help').classList.remove('down');
 build(spec);
 try{KPBStorage('animal-elevator').set(storeKey,spec.mode)}catch(_){}
 change('memory');
 if(keyboardUsed)$('call').focus({preventScroll:true});
 audio.whoosh();
 tween(340,t=>allShutters(smooth(t)),()=>{
  earn(0);
  later(level.memory,()=>{
   change('folding');audio.whoosh();
   tween(330,t=>allShutters(1-smooth(t)),ready);
  });
 });
}
function ready(){
 setLight(0);change('ready');
 if(rideKey!==null){previewHelp=false;depart()}
 else if(previewHelp){previewHelp=false;hint()}
}
function depart(){
 if(phase!=='ready'||rideKey===null)return;
 firstRide=false;change('boarding');
 audio.wood();
 tween(150,t=>cabDoors(1-smooth(t)),()=>{
  cabDoors(0);
  if(rideKey===null){arrive();return}
  if(floor===1)direction=1;
  if(floor===level.floorCount)direction=-1;
  const span=level.floorCount-1;
  travel={start:clock(),pos:direction>0?floor-1:2*span-floor+1,prev:floor};
  change('riding');setLight(floor);audio.hum();earn(1);refresh();
 });
}
function move(now){
 // Reflect a constant-speed journey at the terminal floors. Taper the
 // last quarter of a floor for a zero-velocity turnaround at each end.
 const span=level.floorCount-1;
 const elapsed=Math.max(0,now-travel.start)/(level.secPerFloor*1000);
 const x=(travel.pos+elapsed)%(span*2);
 direction=x<span?1:-1;
 let v=direction===1?x:2*span-x;
 const curve=a=>a<.28?a*(a/.28)*(2-a/.28):a;
 v=v<span*.5?curve(v):span-curve(span-v);
 const nearest=Math.round(1+v);
 if(nearest!==travel.prev){audio.wood();travel.prev=nearest}
 setPosition(1+v);
}
function releaseRide(cancelled=false){
 if(rideKey===null)return;
 rideKey=null;$('call').classList.remove('down');
 if(phase!=='riding')return;
 move(clock());audio.stop();change('settling');
 const from=floor,to=clamp(Math.round(from),1,level.floorCount);
 tween(105+Math.abs(to-from)*190,u=>setPosition(from+(to-from)*easeOut(u)),()=>{
  setPosition(to);if(cancelled){
   tween(145,t=>cabDoors(smooth(t)),ready);
  }else arrive();
 });
}
function arrive(){
 const f=Math.round(floor);
 setLight(f);change('opening');audio.whoosh();
 tween(295,t=>{shutters(f,smooth(t));cabDoors(smooth(t))},()=>{
  const a=level.animals[f-1],idx=level.targets.indexOf(a);
  if(idx<0||found.has(a)){
   change('hello');audio.greet();
   $('buddy'+f).classList.add('greet');$('picked'+f).setAttribute('visibility','hidden');
   later(1100,()=>closeRoom(f));
  }else collect(f,a,idx);
 });
}
function closeRoom(f){
 change('closing');audio.whoosh();
 tween(300,t=>shutters(f,1-smooth(t)),()=>{
  $('buddy'+f).classList.remove('greet','hop');
  $('buddy'+f).setAttribute('opacity',1);
  if(found.has(level.animals[f-1]))$('picked'+f).setAttribute('visibility','visible');
  ready();
 });
}
function hint(){
 if(phase==='memory'||phase==='folding'){previewHelp=true;return}
 if(phase!=='ready'||rideKey!==null)return;
 const i=level.targets.findIndex(x=>!found.has(x));
 if(i<0)return;
 const f=level.targetFloors[i];
 change('hint');$('help').classList.add('down');
 setLight(f);audio.whoosh();audio.peek();
 $('card'+i).classList.add('nod');$('peek'+f).setAttribute('opacity','1');
 tween(250,t=>shutters(f,smooth(t)),()=>{
  later(1500,()=>{
   $('help').classList.remove('down');$('card'+i).classList.remove('nod');
   $('peek'+f).setAttribute('opacity','0');closeRoom(f);
  });
 });
}
function scenePoint(parent,x,y){
 // Convert the two local coordinates through their responsive layout groups.
 if(portrait){
  if(parent==='rack')return [x-258,y+322];
  if(parent==='house')return [x-210,y+323];
 }
 return [x,y];
}
function burst(parent,x,y,n,range,big=false){
 if(reduce)return;
 const colors=['#fa8d76','#78c296','#ffc534','#9bbced','#b499e2','#fff0a0'];
 const id='paper'+(++burst.serial);
 const bits=Array.from({length:n},(_,i)=>{
  const a=i*2.39996;return {vx:Math.cos(a)*range*(.44+rand()*.76),vy:(.34+rand()*.84)*range,
    rot:Math.sin(a)*390,delay:rand()*.18,c:colors[i%colors.length]};
 });
 $('confetti').insertAdjacentHTML('beforeend',def(id,bits.map((b,i)=>i%4?box(-4,-2,8,5,1,b.c):sparkle(0,0,.68,b.c)).join('')));
 const effect=$(id);
 tween(big?1530:1050,t=>{
  const [sx,sy]=scenePoint(parent,x,y);
  bits.forEach((b,i)=>{
   const u=clamp((t-b.delay)/(1-b.delay)),piece=effect.children[i];
   const X=sx+b.vx*(1-(1-u)**2),Y=sy-b.vy*2*u+(big?range*3.08:range*2.3)*u*u;
   piece.setAttribute('transform',`translate(${X} ${Y}) rotate(${b.rot*u}) scale(${(big?1.25:1)*(.3+.7*Math.abs(Math.cos(9*u)))} 1)`);
   piece.setAttribute('opacity',Math.min(1,13*u,4*(1-u)));
  });
 },()=>effect.remove());
}
burst.serial=0;
function collect(f,a,i){
 change('collect');earn(1);audio.found();
 $('buddy'+f).classList.add('hop');
 $('picked'+f).setAttribute('visibility','hidden');
 burst('house',doorX,floorY(f),25,111);
 const dest=cardPos(i);
 later(415,()=>{
  $('buddy'+f).setAttribute('opacity','0');put('passenger',raised(pet(a)));
  const place=t=>{
   const [x0,y0]=scenePoint('house',doorX,floorY(f));
   const [x1,y1]=scenePoint('rack',dest.x,dest.y+(level.challenge?0:6));
   const u=smooth(t),arc=Math.sin(Math.PI*u),k=petSize()*(1-u)+(level.challenge?.57:.623)*u+arc*.26;
   if(reduce){$('passenger').setAttribute('opacity',0);return}
   trans('passenger',`translate(${x0+(x1-x0)*u-65*arc} ${y0+(y1-y0)*u-53*arc}) rotate(${-11*arc}) scale(${k})`);
  };
  place(0);
  tween(reduce?80:615,place,()=>{
   put('passenger','');found.add(a);
   put('card'+i,`<g class="reveal">${card(i)}</g>`);burst('rack',dest.x,dest.y,18,88);
   if(found.size===level.targets.length){
    earn(2);change('won');later(590,complete);
   }else later(100,()=>closeRoom(f));
  });
 });
}


// Completion screen and input
function complete(){
 change('clear');audio.clear();cancelReset();rideKey=null;clearPress();
 const label='下一題',cast=level.targets,w=444,h=310,top=-h/2;
 const board=shaded(box(-w/2-3,top-1,w+6,h+6,32,edge,edge,12)+
  timber(-w/2,top,w,h,29)+box(-w/2+12,top+12,w-24,h-24,21,ref('sheet'),ink,2.1)+
  two(a=>two(b=>screw(a*(w/2-26),b*(h/2-26),.84)))+
  seq(3,i=>at((i-1)*82,top+(i===1?1:17),`<g class="reveal" style="animation-delay:${i*.1}s">${use('star')+g('scale(.96)',use('gem'))}</g>`,i===1?1.6:1.27,(i-1)*12))+
  seq(cast.length,i=>{
   const x=(i-(cast.length-1)/2)*119,y=-24;
   return at(x,y,`<g class="bob" style="animation-delay:${-.45*i}s">${raised(pet(cast[i],0,0,cast.length===1?1.2:.97))}</g>`);
  })+
  sparkle(-w/2+50,top+78,1.3,'#ffbb3b')+sparkle(w/2-50,top+86,.87,'#ffc651'))+
  at(0,h/2-70,
   shaded(box(-117,-35,234,74,30,edge,edge,6)+box(-114,-28,228,66,28,'#547c37','#38592f',2.3)+
   `<g id="nextCap">${box(-114,-35,228,66,26,ref('go'),'#395d30',2.2)+box(-112,-33,224,62,24,ref('vein'),null,0,opacity(.55))+
    l('M-106 -11Q-101 -29 -85 -29H82Q96 -29 103 -17','#d6ef98',2.6)+
    txt(0,10,label,31,'','#38562f',2,'aria-hidden="true"')+txt(0,8,label,31,'','#fffef2',1)}</g>`)+
   box(-122,-42,244,90,34,'none',null,0,'class="focus"'),1,0,`id="next" role="button" tabindex="0" aria-label="${label}"`);
 put('dialog',`<g class="reveal">${board}</g>`);
 $('modal').style.display='';$('modal').removeAttribute('aria-hidden');
 $('modal').setAttribute('aria-label','完成');
 if(keyboardUsed)$('next').focus({preventScroll:true});
 const midX=portrait?382:640,midY=portrait?603:307;
 burst('modal',midX-102,midY,42,207,true);burst('modal',midX+102,midY,42,207,true);
}
function clearPress(){
 if(modePress){$(modePress.id).classList.remove('down');modePress=null}
 $('resetArc').setAttribute('stroke-dashoffset','1');
 $('reset').classList.remove('down');$('call').classList.remove('down');
}
function doReset(){
 if(resetKey===null)return;
 resetKey=null;audio.wood();start(level);
}
function cancelReset(){
 resetKey=null;$('reset').classList.remove('down');$('resetArc').setAttribute('stroke-dashoffset','1');
}
function press(id,key){
 if(phase==='clear'){
  if(id==='next'&&nextKey===null){
   nextKey=key;$('next').classList.add('down');audio.wood();
  }
  return;
 }
 if(modePress)return;
 if(modes.includes(id)||id==='reroll'){
  if(rideKey!==null||resetKey!==null||phase==='won'||id===level.mode)return;
  modePress={id,key};$(id).classList.add('down');return;
 }
 if(id==='reset'){
  if(resetKey!==null||rideKey!==null||phase==='won')return;
  resetAt=clock();resetKey=key;
  $('reset').classList.add('down');refresh();return;
 }
 if(resetKey!==null||rideKey!==null)return;
 if(id==='help'){hint();return}
 if(id!=='call'&&id!=='cab'||phase==='won')return;
 rideKey=key;$('call').classList.add('down');$('guidingHand').classList.remove('show');
 if(phase==='ready')depart();
}
let nextKey=null,modePress=null;
function release(key,cancel=false){
 if(modePress&&key===modePress.key){
  const {id}=modePress;modePress=null;$(id).classList.remove('down');
  if(!cancel&&phase!=='clear'&&phase!=='won'){
   audio.wood();nextRound(id==='reroll'?level.mode:id);
  }
  return;
 }
 if(key===nextKey){
  nextKey=null;
  if(phase!=='clear')return;
  $('next').classList.remove('down');
  if(!cancel)nextRound();
 }else if(key===resetKey){
  if(!cancel&&clock()-resetAt>=800)doReset();else cancelReset();
 }else if(key===rideKey)releaseRide(cancel);
}
function cancelInputs(){
 for(const k of [modePress?.key??null,nextKey,resetKey,rideKey])if(k!==null)release(k,true);
}
scene.addEventListener('pointerdown',ev=>{
 if(ev.button!==0)return;
 audio.unlock();keyboardUsed=false;
 const node=ev.target.closest('[role=button]');
 if(!node)return;
 ev.preventDefault();
 try{scene.setPointerCapture(ev.pointerId)}catch(_){}
 press(node.id,ev.pointerId);
});
window.addEventListener('pointerup',e=>release(e.pointerId));
window.addEventListener('pointercancel',e=>release(e.pointerId,true));
scene.addEventListener('lostpointercapture',e=>release(e.pointerId,true));
scene.addEventListener('contextmenu',ev=>ev.preventDefault());
scene.addEventListener('dragstart',ev=>ev.preventDefault());
window.addEventListener('keydown',ev=>{
 if(ev.ctrlKey||ev.altKey||ev.metaKey)return;
 keyboardUsed=true;
 if(ev.code==='Tab'&&phase==='clear'){ev.preventDefault();$('next').focus();return}
 const active=document.activeElement?.id;
 let id;
 if(ev.code==='Space'||ev.code==='Enter'){
  id=phase==='clear'?'next':['help','reset','cab','call','reroll',...modes].includes(active)?active:'call';
 }else if(/^Digit[123]$/.test(ev.code))id=modes[Number(ev.code.slice(-1))-1];
 else if(ev.code==='KeyR')id='reset';
 else if(ev.code==='KeyH'||ev.key==='?')id='help';
 else return;
 ev.preventDefault();
 if(!ev.repeat){audio.unlock();press(id,ev.code)}
});
window.addEventListener('keyup',ev=>release(ev.code));
window.addEventListener('blur',cancelInputs);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  cancelInputs();
  if(pausedAt===null)pausedAt=performance.now();
 }else if(pausedAt!==null){
  pausedTotal+=performance.now()-pausedAt;pausedAt=null;refresh();
 }
});
nextRound(saved());

})();
