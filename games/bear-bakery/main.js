'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('stage');
const ink='#6b4c35',wood='#b78860',edge='#9c7052',cream='#fffdf7',pale='#fff2d2',butter='#ffce65';
const attr=(el,k,v)=>el.setAttribute(k,String(v)),clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
const g=(c,a='')=>`<g ${a}>${c}</g>`,cl=(n,c)=>g(c,`class="${n}"`),def=(id,c)=>g(c,`id="${id}"`);
const at=(x,y,c,k=1,rot=0)=>g(c,`transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"`);
const draw=(c,w=3,col=edge)=>g(c,`stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const p=(d,c='none',a='')=>`<path d="${d}" fill="${c}" ${a}/>`;
const l=(d,c=edge,w=3,a='')=>p(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${a}`);
const oval=(x,y,rx,ry,c,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${a}/>`;
const circle=(x,y,r,c,a='')=>oval(x,y,r,r,c,a);
const rect=(x,y,w,h,r,c,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`;
const text=(x,y,s,z=28,c=ink,a='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="${c}" ${a}>${s}</text>`;
const use=(id,x=0,y=0,k=1,deg=0)=>`<use href="#${id}" xlink:href="#${id}" transform="translate(${x} ${y}) rotate(${deg}) scale(${k})"/>`;
const fill=id=>'url(#'+id+')',no='stroke="none"';
const stops=cs=>cs.map((c,j)=>`<stop offset="${j/(cs.length-1)}" stop-color="${c}"/>`).join('');
const grad=(id,cs)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(cs)}</linearGradient>`;
const radial=(id,cs,a='')=>`<radialGradient id="${id}" ${a}>${stops(cs)}</radialGradient>`;
const hi=(d,w=4)=>l(d,'#fffdf1',w,'opacity=".66"');
const shade=(d,a=.2)=>p(d,'#a45d2e',`stroke="none" opacity="${a}"`);
const area=(x,y,w,h,r=18)=>rect(x,y,w,h,r,'white','fill-opacity="0"')+rect(x,y,w,h,r,'none','class="focus"');
const button=(id,label,c,props='')=>g(c,`role="button" tabindex="0" id="${id}" data-key="${id}" aria-label="${label}" ${props}`);
const starD='M-4 -20Q0 -28 4 -20L10 -9 21 -7Q29 -6 23 0L15 8 17 20Q18 27 11 23L0 17 -11 23Q-18 27 -17 20L-15 8 -23 0Q-29 -6 -21 -7L-10 -9Z';
const palette=
 grad('board',['#fff0cc','#f7d5a5','#e7b787'])+grad('timber',['#f8d9ad','#e4b589','#d7a075'])+
 grad('plaster',['#ffe8c6','#f8dbb3','#f1cda3'])+grad('brick',['#efc297','#da9c70'])+
 grad('wedge',['#f6c999','#df9f70'])+grad('cream',['#fffef8','#ffefcc'])+
 grad('toastFace',['#ffdf8e','#ffefb7','#ffdd92'])+grad('baked',['#d87b30','#f4ad49','#fac86b','#ffde96','#edac50'])+
 grad('raw',['#fff6e4','#f7eedb','#fff3dc','#ffeacd','#eecda7'])+
 grad('bakeButton',['#ffdf7f','#ffcb59','#f7b13c'])+grad('bearFur',['#ecb579','#cb8b57'])+grad('apron',['#ffdfba','#ffbd93'])+
 grad('slot',['#c38f65','#dca87f','#edc499'])+grad('inner',['#8b513e','#ae6c4b','#b8845f'])+
 grad('floor',['#e2a766','#cf9362','#b98968'])+grad('heat',['#ffce4f','#ffad32'])+
 radial('fireGlow',['#fff3bf','#ffe3a3','#f7b955','#d57b46','#9f583d'],'cx="50%" cy="80%" r="79%"')+
 radial('lamp',['#fffcdb','#ffdb71','#fcb55e'],'cx=".5" cy=".5" r=".59"')+
 `<radialGradient id="halo"><stop stop-color="#ffed91"/><stop offset=".58" stop-color="#ffdb66" stop-opacity=".8"/><stop offset="1" stop-color="#ffcc56" stop-opacity="0"/></radialGradient>
 <pattern id="grain" width="248" height="73" patternUnits="userSpaceOnUse"><path d="M-5 7Q48 5 89 13T190 9T255 7M10 51Q80 41 152 49T232 52M43 33Q76 26 122 33Q81 37 43 33" stroke="#ae6c3f" stroke-width="2.5" stroke-linecap="round" opacity=".14" fill="none"/></pattern>
 <pattern id="flourDot" width="18" height="17" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="1.4" fill="#fff8d1"/><circle cx="12" cy="12" r="1.1" fill="#be6429"/></pattern>
 <linearGradient id="doughTint" x1="0" x2="0" y2="1">${seq(5,i=>`<stop id="tint${i}" offset="${i/4}" stop-color="#fff3db"/>`)}</linearGradient>`+
 def('star',draw(p(starD,fill('bakeButton'))+hi('M-6 -6 -1 -16',3.3),2.9,'#cd8a38'))+
 def('hollow',draw(p(starD,'#fffaf0'),3.2,'#d6b695'))+
 def('shine',draw(p('M0 -16Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16Z','#fffbe0'),1.7,'#e9a440'))+
 def('cloud',draw(p('M-15 14Q-37 17 -35 -2Q-35 -16 -20 -15Q-12 -32 3 -24Q19 -30 23 -12Q41 -8 34 7Q30 19 14 15Q0 26 -15 14Z','#fffef9')+hi('M-26 -4Q-25 -10 -19 -8'),2.7,'#d9cbb4'));
// Each path is shared by the order silhouette, baking dough and finished loaf.
const breads={
 bun:{name:'圓餐包',base:62,d:'M-96 15C-96 -27 -52 -65 0 -65S96 -27 96 15Q96 62 0 62Q-96 62 -96 15Z',
 detail:()=>shade('M-94 23Q-61 60 16 49Q81 44 95 16Q92 62 0 62Q-83 63 -94 23Z',.11)+hi('M-60 -22Q-49 -35 -31 -40',7)+oval(-20,-43,5,3,'#fff1c1',no)+p('M-77 23Q-40 54 42 34Q76 25 84 12Q71 48 0 49Q-59 50 -77 23Z','#fff4ce','opacity=".24" '+no)},
 croissant:{name:'可頌',base:57,d:'M-97 41Q-96 21 -83 5Q-82 -17 -61 -29Q-54 -48 -32 -49Q-20 -65 0 -64Q20 -65 32 -49Q54 -48 61 -29Q82 -17 83 5Q96 21 97 41Q99 60 81 55L57 40Q45 41 32 28Q10 36 -1 29Q-12 36 -32 28Q-45 41 -57 40L-81 55Q-99 60 -97 41Z',
 detail:()=>seq(2,j=>g(
 p('M0 -63Q42 -68 32 28Q12 36 0 29','#f0a245','opacity=".46" '+no)+
 l('M32 -49Q52 -19 32 28M61 -29Q80 8 57 40M83 5Q92 20 75 50','#bc6c32',3.6)+l('M26 -48Q45 -14 27 24M56 -25Q71 7 53 36M79 5Q84 19 71 45','#ffe18e',4.6)+
 shade('M35 19Q66 3 60 -24Q70 -4 55 30L44 35 33 28Z',.14),j?'transform="scale(-1 1)"':''))+hi('M-18 -41Q-13 -49 -4 -48M5 -47 9 -44M-54 -21 -48 -26',5)},
 toast:{name:'吐司',base:72,d:'M-66 54V-9C-94 -22 -91 -57 -57 -68Q0 -85 57 -68C91 -57 94 -22 66 -9V54Q66 72 48 72H-48Q-66 72 -66 54Z',
 detail:()=>draw(p('M-54 48V-18C-81 -30 -70 -51 -48 -57Q0 -71 48 -57C70 -51 81 -30 54 -18V48Q54 60 44 60H-44Q-54 60 -54 48Z',fill('toastFace')),3,'#d58a3e')+hi('M-57 -39Q-48 -51 -20 -51',6)+seq(9,j=>circle([-30,-16,31,16,-42,37,-9,11,30][j],[-17,38,17,-2,19,35,14,-29,-38][j],2+j%3,'#dfa34f','opacity=".46" '+no))},
 bagel:{name:'貝果',base:65,d:'M-88 0A88 65 0 1 1 88 0A88 65 0 1 1 -88 0ZM-32 0A32 23 0 1 0 32 0A32 23 0 1 0 -32 0Z',
 detail:()=>l('M-32 -3C-32 -34 32 -34 32 -3','#ad622d',5)+l('M-76 16C-58 67 60 68 78 13','#ffe599',5)+seq(18,j=>{const t=.35*j;return at(Math.cos(t)*(54+(j%3)*6),Math.sin(t)*(39+(j%2)*5),oval(0,0,4.6,2.2,'#ffe7ac','stroke="#c4803b" stroke-width=".7"'),1,j*49)})},
 baguette:{name:'法棍',base:62,d:'M-97 45Q-100 16 -50 -17Q21 -63 74 -61Q106 -60 96 -32Q77 8 -16 46Q-91 77 -97 45Z',
 detail:()=>shade('M-93 50Q-9 46 93 -40Q80 9 -22 50Q-70 69 -93 50Z',.19)+seq(4,j=>at(-57+37*j,21-17*j,p('M-12 -15Q10 -8 12 19Q-4 15 -12 -15Z','#ffde8d','stroke="#cb7836" stroke-width="2"')+hi('M-8 -12 1 -4',3)))+hi('M-85 31 -76 22M70 -51 79 -51',4)},
 melonpan:{name:'菠蘿麵包',base:65,d:'M-88 24Q-98 3 -81 -14Q-80 -36 -56 -44Q-41 -64 -21 -61Q0 -72 21 -61Q43 -64 56 -44Q80 -36 81 -14Q98 3 88 24Q85 45 60 50Q42 67 18 62Q0 68 -18 62Q-42 67 -60 50Q-85 45 -88 24Z',
 detail:()=>p('M-91 22Q-12 55 95 13V-77H-95Z','#ffda72','opacity=".45" '+no)+seq(2,k=>seq(6,i=>l(`M${-195+43*i} -72q${k?50:82} 65 144 144`,'#b96d2f',4.8,`opacity=".72" transform="scale(${k?-1:1} 1)"`)+l(`M${-190+43*i} -72q${k?50:82} 65 144 144`,'#ffeab4',3,`transform="scale(${k?-1:1} 1)"`)))}
};
const ids=Object.keys(breads);
function breadAssets(id){
 const {d,detail}=breads[id],shape=(color,w,stroke)=>p(d,color,`fill-rule="evenodd" stroke-linejoin="round" stroke-width="${w}" stroke="${stroke}"`);
 const deco=def('details-'+id,g(p(d,fill('flourDot'),'opacity=".145" fill-rule="evenodd"')+detail(),`clip-path="url(#cut-${id})"`));
 return `<clipPath id="cut-${id}">${p(d,'white','clip-rule="evenodd"')}</clipPath>`+deco+
 def('gold-'+id,shape(fill('baked'),4.4,'#ae662e')+use('details-'+id))+
 def('shape-'+id,shape('#b88860',5,'#fff3b8'))+
 def('baking-'+id,shape(fill('doughTint'),3.55,'#b77b47'));
}
const rawColors=['#f7eedb','#fff6e5','#ffefd3','#ffebc1','#eac593'];
const hotColors=['#cd6c2a','#e0983a','#f4b656','#f4c462','#db9039'];
function blend(a,b,k){
 const c=[1,3,5].map(j=>Math.round(parseInt(a.slice(j,j+2),16)*(1-k)+parseInt(b.slice(j,j+2),16)*k));
 return 'rgb('+c.join(',')+')'
}
function plank(x,y,w,h,r,tone='board',depth=9){
 return rect(x,y+depth+4,w,h,r,'#a67851','opacity=".15"')+rect(x,y+depth,w,h,r,'#c0885d')+
 draw(rect(x,y,w,h,r,fill(tone)),3.5,wood)+rect(x+3,y+3,w-6,h-6,r-3,fill('grain'))+hi(`M${x+10} ${y+r} Q${x+10} ${y+8} ${x+r+4} ${y+8}H${x+w-r-4}`,4)
}
const arcPoint=(a,r)=>[r*Math.cos(a),r*Math.sin(a)];
function arch(){
 const n=11;
 return seq(n,j=>{
  const mid=j===5,t=-Math.PI+j*Math.PI/n+.016,u=t+Math.PI/n-.032,r=mid?235:227;
  const A=arcPoint(t,r),B=arcPoint(u,r),C=arcPoint(u,175),D=arcPoint(t,175);
  const shape=`M${A}A${r} ${r} 0 0 1 ${B}L${C}A175 175 0 0 0 ${D}Z`;
  return at(0,695,p(shape,'#af7249','transform="translate(0 5)"')+draw(p(shape,mid?'#edb481':fill('wedge')),3.25,'#aa6c47')+l(`M${arcPoint(t+.023,r-7)}A${r-7} ${r-7} 0 0 1 ${arcPoint(u-.022,r-7)}`,'#ffdcaf',4,'opacity=".66"')+l(`M${arcPoint(t+.025,182)}A182 182 0 0 1 ${arcPoint(u-.025,182)}`,'#d68c5d',7,'opacity=".53"'))
 })
}
const flame=p('M0 0Q-32 -8 -17 -45Q-8 -30 -8 -45Q-9 -61 6 -82Q4 -59 18 -43Q34 -15 0 0Z','#ffaf49')+p('M0 -2Q-18 -11 -6 -37L0 -30 8 -50Q19 -16 0 -2Z','#fff198');
function ovenArt(){
 const bricks=[[-283,450,75],[-199,450,71],[-104,450,54],[116,450,80],[207,450,76],[-288,499,50],[-229,499,69],[165,499,68],[244,499,44],[-286,550,80],[199,550,86],[-285,605,55],[237,612,51],[-286,663,47],[241,663,46],[-284,715,55],[241,715,44]];
 const wall=draw(rect(-291,412,582,342,9,fill('plaster')),4,edge)+rect(-287,419,574,41,5,'#bf8156','opacity=".25"')+rect(-287,437,11,304,4,'#fff4d7','opacity=".55"')+rect(273,437,14,307,5,'#c18052','opacity=".2"')+
 bricks.map(([x,y,w],j)=>rect(x,y,w,39,8,fill('brick'),`stroke="#c38257" stroke-width="2.75" opacity="${[.41,.69,.53][j%3]}"`)+l(`M${x+8} ${y+7}h${w-16}`,'#ffdfab',3.4,'opacity=".44"')).join('');
 const ledge=draw(p('M-314 400Q-314 389 -302 377L-270 342Q-265 334 -244 334H244Q265 334 270 342L302 377Q314 389 314 400Z',fill('board'))+p('M-306 388H306Q315 388 315 398V426Q315 438 300 438H-300Q-315 438 -315 426V398Q-315 388 -306 388Z',fill('timber')),3.7,'#ad7551')+rect(-310,390,620,43,6,fill('grain'))+hi('M-301 392H300',5)+l('M-300 430H300','#c6895e',5,'opacity=".64"')+oval(0,363,259,14,'#9c5c38','opacity=".19"');
 const foot=draw(p('M-311 762L-287 733H287L311 762Z','#ffdbab'),3.5,wood)+plank(-314,760,628,37,11,'timber',5);
 const mouth=draw(p('M-184 747V690A184 184 0 0 1 184 690V747Z',fill('inner')),5,'#905436')+
 p('M-134 672V649Q-127 511 0 505Q127 511 134 649V672Z',fill('fireGlow'))+
 p('M-176 747 -133 672H133L176 747Z',fill('floor'),'stroke="#966044" stroke-width="3.4"')+
 def('light',oval(0,625,178,129,fill('halo'),'opacity=".45"'))+
 g(oval(0,701,128,41,fill('lamp')),'opacity=".42"')+
 def('fire',seq(7,j=>at((j-3)*35,674,g(flame,`class="flame" style="animation-delay:-${.65*j}s;animation-duration:${.83+.12*(j%4)}s"`),[.86,.66,.88,1.05,.7,.8,.94][j],[-8,7,-9,2,7,-4,6][j])))+
 seq(9,j=>at(-120+(j*97)%245,639-((j*37)%58),g(circle(0,0,2+j%3,'#fff6ba'),`class="rise" style="animation-delay:-${.54*j}s"`)))+
 arch()+seq(2,j=>at(j?201:-201,721,draw(rect(-26,-19,52,50,6,fill('brick'))+hi('M-18 -12H19',3.3),3.4,'#ae6f4a')));
 return oval(0,799,350,32,'#d9bb8f','opacity=".33"')+foot+wall+mouth+ledge
}
function bearArt(){
 const ears=seq(2,j=>at(j?63:-63,-54,draw(circle(0,0,28,'#c78b5a')+circle(0,0,15,'#fbd196',no),3.1,'#875334')));
 const head=draw(p('M-82 -16Q-81 -90 0 -87Q80 -90 83 -16C96 69 -87 70 -82 -16Z',fill('bearFur'))+
 shade('M-81 -25C-83 53 67 51 83 -18Q92 48 0 49Q-88 48 -81 -25Z',.115)+
 oval(0,2,31,25,'#ffe0ae',no)+
 cl('blink',seq(2,i=>at(i?34:-34,-14,oval(0,0,7,8.4,'#5e3928',no)+circle(2,-3,2.1,'#fff6de',no))))+
 seq(2,i=>oval(i?50:-50,3,12.5,7.9,'#f3a08b',no))+
 p('M-13 7Q0 35 13 7Z','#a4513f','stroke-width="2"')+
 p('M-8 13Q0 7 8 13Q0 25 -8 13Z','#fc9789',no)+
 l('M-16 3Q-12 11 0 5V-1M0 5Q11 11 16 3','#79442c',3.1)+oval(0,-4,9.4,5.9,'#633c29',no)+oval(-3,-6,3,1.3,'#b57a56',no),3.5,'#875334');
 const hat=draw(p('M-36 -82 -40 -112Q-65 -112 -60 -134Q-59 -150 -36 -151Q-18 -181 9 -160Q43 -172 49 -146Q68 -124 38 -112L34 -83Q0 -74 -36 -82Z',fill('cream'))+p('M-38 -108Q-26 -110 -20 -117Q2 -105 36 -117L34 -86Q4 -79 -33 -85Z','#fffdf8',no)+shade('M-58 -132Q-53 -113 -27 -119Q1 -108 42 -122L37 -110Q3 -96 -39 -104Q-57 -111 -58 -132Z',.09)+l('M-26 -123Q-7 -106 17 -121M-43 -117Q-35 -114 -30 -118','#d5bda6',2.9)+hi('M-28 -148Q-19 -158 -5 -156',5),3.25,'#aa8669');
 const body=draw(p('M-53 45Q-79 48 -94 99L-61 122 -47 105 -50 156H57L49 49Q28 25 0 33Z','#fff9ea')+p('M-89 99Q-108 125 -84 134Q-67 138 -59 117Z',fill('bearFur'))+p('M-94 98Q-68 101 -58 122L-53 114Q-64 91 -90 88Z',cream)+p('M-41 38 -49 93 -62 148H62L54 88 40 36 27 41 32 71H-29L-27 39Z',fill('apron'))+p('M-28 97H30Q33 133 1 133Q-28 133 -28 97Z','#f5a58d','stroke="#cc8068" stroke-width="2.7"')+hi('M-21 102H22',3.3),3.25,'#946143');
 const spoon=draw(p('M37 49Q57 52 86 28L104 56Q86 79 49 83Z','#fff8ea')+p('M72 36Q70 57 88 68L99 59Q81 45 86 28Z','#fffaf0')+p('M89 33Q95 9 112 27Q123 48 101 59Q89 58 89 33Z','#dba06b')+
 at(101,27,p('M-6 40V-34Q-30 -54 -18 -77Q0 -98 18 -77Q30 -54 6 -34V40Q0 50 -6 40Z',fill('timber'))+oval(0,-62,12.6,17,'#b97e4b',no)+hi('M-1 -27V30',2.4)+l('M-9 -63Q-7 -72 -2 -73','#99623c',2),1,18)+oval(104,34,12,14,fill('bearFur')),3.35,'#875334');
 return at(0,0,body+def('spoon',spoon)+at(0,0,ears+head+hat,1,-7))
}
const hand=draw(p('M22 43 -4 7Q-10 -5 0 -9Q7 -11 13 -2L34 26Q32 15 46 18Q48 7 60 14Q67 6 75 16Q102 44 88 64Q80 78 62 83Q50 88 34 77Q24 70 6 65Q-8 62 -2 51Q2 44 22 51Z','#ffdab8')+l('M34 26 40 33M46 18 51 25M60 14 65 20','#905d42',3.3)+shade('M0 58Q31 65 44 74Q78 84 92 48Q90 72 66 82Q47 90 34 77L6 65Z',.12),3.65,'#8c5637');
$('resources').innerHTML=palette+ids.map(breadAssets).join('')+def('hand',hand);
/* Difficulty settings and recipes */
const difficulties=[
 {name:'簡單',targetStart:1200,targetEnd:1650,preview:0,zone:[.43,.81]},
 {name:'普通',targetStart:1300,targetEnd:1620,preview:3000,zone:[.49,.78]},
 {name:'困難',targetStart:1380,targetEnd:1600,preview:3500,zone:[.54,.75]}
];
const recipes=[
 ['0','1','2','3','4','5','01','32','45','25'],
 ['102','43','152','05','234','14','350','42','501','320'],
 ['241','0351','3420','150','5042','413','2051','5342','0143','4251']
];
const book=recipes.map((arr,tier)=>arr.map(code=>({...difficulties[tier],tier,order:[...code].map(n=>ids[+n])})));
const allRecipes=book.flat();
const SAVE='bears_oven_bake_save_v1',RESET_MS=800,C=2*Math.PI*56;
let stats={totalStars:0,trays:0,muted:false};
try{
 const data=JSON.parse(KPBStorage('bear-bakery').get(SAVE)||'{}');
 for(const key of ['totalStars','trays'])if(Number.isSafeInteger(data[key])&&data[key]>=0)stats[key]=data[key];
 stats.muted=!!data.muted
}catch{}
function save(){try{KPBStorage('bear-bakery').set(SAVE,JSON.stringify({...stats,highestUnlockedLevel:30,endless:true}))}catch{}}
function shuffled(arr){
 const a=arr.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a
}
const DIFFS=['easy','normal','hard'],diffStore=window.KPBStorage('bear-bakery');
function readDiff(){const i=DIFFS.indexOf(diffStore.get('diff'));return i>=0?i:1}
let tier=readDiff(),recipe=book[tier][0],done=0,phase='idle',stateStart=0,press=null,resetHold=null;
let previewUntil=0,hintUntil=0,coachUntil=0,coachStart=0,steamStart=0;
let idleHand=true,lastMessage='',lastZone='',showingUpcoming=true;
let frameId=0,resetFrame=0,resetAlarm=0,particles=[],startSize=0,steamSent=false;
let H=900,scale=1,dy=0,leftY=0,rightY=0,deck=[[],[],[]];
const now=()=>performance.now();
const current=()=>recipe.order[done];
function nextRecipe(t){
 if(!deck[t].length)deck[t]=shuffled(book[t]);
 let r=deck[t].pop();
 if(r===recipe&&deck[t].length){const next=deck[t].pop();deck[t].unshift(r);r=next}
 const order=shuffled(r.order);
 if(order.length>1&&order[0]===recipe.order.at(-1))order.reverse();
 return {...r,order}
}
const slotSpec=(r=recipe)=>{
 const count=r.order.length,pitch=count===4?143:161;
 return r.order.map((id,i)=>({id,x:(i-(count-1)/2)*pitch,y:264,size:count===4?124:138}))
};
function slotArt(r,index,show,flash=false){
 const slots=slotSpec(r),w=Math.max(258,(slots.at(-1).x*2)+slots[0].size+58);
 return plank(-w/2,165,w,189,31,'board',8)+
 slots.map((slot,i)=>{
  const {x,y,id,size:s}=slot,off=-s/2,k=s/218,active=i===index,finished=i<index;
  const base=rect(off,off,s,s,19,fill('slot'),'stroke="#d7a475" stroke-width="2"')+
   rect(off+2,off+6,s-4,s-8,16,'#f4cc99','opacity=".29"');
  let content='';
  if(finished)content=use('gold-'+id,0,6,k,0);
  else if(active){
   content=cl('pulse',circle(0,0,s*.77,fill('halo')))+
    rect(off,off,s,s,19,'#e3b287','stroke="#fff9ca" stroke-width="5"')+
    rect(off+6,off+6,s-12,s-12,14,'none','stroke="#ffdc8a" stroke-width="2.5"')+
    cl(flash?'tip':'activeShape',use('shape-'+id,0,1,k))+
    at(-s*.43,-s*.37,cl('twinkle',use('shine',0,0,1)))+
    at(s*.4,s*.41,cl('twinkle',use('shine',0,0,.76)));
   if(flash)content+=at(s*.42,-s*.38,cl('grow',use('star',0,0,.68)))
  }else if(show)content=g(use('shape-'+id,0,1,k),'opacity=".71"');
  else content=cl('fadeIn',rect(off+9,off+5,s-18,s-9,15,fill('cream'),'stroke="#bb8c64" stroke-width="3.4"')+text(0,24,'?',72,'#bc8e67'));
  return at(x,y,g(base+content,`data-slot="${i}" data-kind="${finished?'gold':active?'active':show?'preview':'hidden'}"`))
 }).join('')
}
function tray(){ $('tray').innerHTML=slotArt(recipe,done,showingUpcoming,now()<hintUntil) }
function starRow(){
 const count=recipe.order.length;
 return seq(count,j=>at(252+j*49,198,cl(j<done?'earned':'waiting',use(j<done?'star':'hollow',0,0,.81))))
}
function utility(id,x,label,icon){
 const reset=id==='reset';
 return at(x,103,button(id,reset?'按住零點八秒重置':label,
 cl('tap',circle(0,7,51,'#b78352','opacity=".18"')+draw(circle(0,0,51,fill('cream'))+hi('M-38 -11Q-30 -38 -9 -40',5),3.4,'#cfab85')+icon)+
 (reset?`<circle id="ring" r="56" fill="none" stroke="#e78a51" stroke-width="7" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90)"/>`:'')+
 text(0,90,reset?'按住 0.8 秒':label,reset?21:24,reset?'#896545':ink)+area(-60,-60,120,159,53)))
}
function header(){
 const title=plank(45,44,414,98,25)+seq(4,i=>circle(66+i%2*372,64+Math.floor(i/2)*59,5,'#bc885b'))+text(252,110,'小熊木窯烤麵包',46,'#674229','letter-spacing="1" stroke="#674229" stroke-width=".8"');
 const badge=rect(77,172,136,53,26,fill('cream'),'stroke="#d9b990" stroke-width="3"')+text(145,208,'無限模式',26);
 const controls=at(800,89,rect(-90,-39,180,84,42,'#ddc4a7','opacity=".42"')+rect(-90,-44,180,84,42,'#fffaf0','stroke="#ceb08d" stroke-width="3.4"')+
 at(0,-2,button('diffPlaque','目前難度'+difficulties[tier].name+'，點一下選擇難度',cl('tap',rect(-78,-32,156,64,32,fill('bakeButton'))+hi('M-43 -26H43',2.8)+text(0,11,difficulties[tier].name,31))+area(-80,-35,160,70,33))));
 const speaker=p('M-22 -9H-12L0 -20V20L-12 9H-22Z','#a5744d','stroke="#a5744d" stroke-width="3" stroke-linejoin="round"')+
 l(stats.muted?'M10 -7 23 7M23 -7 10 7':'M10 -10Q20 0 10 10M18 -18Q35 0 18 18','#a5744d',5);
 return title+badge+def('stars',starRow())+controls+
 utility('audio',1190,stats.muted?'靜音':'音效',speaker)+
 utility('hint',1337,'提示',l('M-14 -14C-13 -35 27 -28 14 -6C8 1 0 0 0 10','#ad784d',8)+circle(0,24,4.8,'#ad784d'))+
 utility('reset',1484,'重置',text(0,11,'重置',30))
}
/* Meter and controls */
const BX=1301,BY=682,R=185;
const arc=(t,r=R)=>[BX+Math.cos(t*Math.PI/2)*r,BY-Math.sin(t*Math.PI/2)*r];
const part=(a,b,r=R)=>`M${arc(a,r)}A${r} ${r} 0 0 0 ${arc(b,r)}`;
function meterArt(){
 const [lo,hi]=recipe.zone,mid=(lo+hi)/2,v=arc(mid,213);
 return l(part(0,1),'#d4b48f',53)+l(part(0,1),'#fffdf6',47)+l(part(0,1),'#f2e2cb',34)+
 l(part(.03,lo-.032),'#fae6b5',34)+l(part(hi+.032,1),'#e3e7e3',34)+
 l(part(lo,hi),'#f9bd38',34,'style="stroke-linecap:butt"')+
 l(part(lo+.009,hi-.009),'#ffda61',23,'style="stroke-linecap:butt"')+
 l(part(lo,hi),'#fff1af',6,'opacity=".68"')+
 def('meterGlow',l(part(lo,hi),'#ffdc47',54,'opacity=".39" style="stroke-linecap:butt"'))+
 l(part(0,1),'#f2973e',14,'id="heatFill" opacity="0"')+
 [lo,hi].map(t=>l('M'+arc(t,R-16)+'L'+arc(t,R+16),'#fffdf2',4)).join('')+
 at(v[0]+8,v[1]-7,cl('twinkle',use('shine',0,0,1.03)))+
 at(BX-16,BY-R-33,use('cloud',0,0,.81,-12)+circle(21,24,5.6,'#fffcf6','stroke="#d7c5ad" stroke-width="2"'))+
 def('needle',p('M142 0 161 -10Q166 -12 167 -6V6Q166 12 161 10Z','#e78930','stroke="#b16a29" stroke-width="2.8"')+circle(185,0,11.5,'#fffcdf','stroke="#ca7b29" stroke-width="4"'))
}
function control(){
 return at(BX,BY,button('bake','按住烤麵包，放開出爐',
 def('hotHalo',cl('pulse',circle(0,0,168,fill('halo'))))+
 circle(0,6,132,'#b38250','opacity=".17"')+
 circle(0,0,130,fill('cream'),'stroke="#cea779" stroke-width="4"')+
 circle(0,4,112,'#d79547','stroke="#b96c2f" stroke-width="4"')+
 def('bakeCore',circle(0,-6,110,fill('bakeButton'),'stroke="#d59442" stroke-width="3.5"')+
 hi('M-76 -67Q-62 -87 -33 -95',9)+circle(-84,-51,4.2,'#fff0b1')+
 l('M-36 87Q19 108 64 68','#ffe29b',4.7,'opacity=".65"')+def('buttonLabel',''))+
 area(-131,-131,262,262,131),'aria-disabled="false" aria-pressed="false"'))+
 def('bakerHand',at(BX+63,BY+60,cl('nudge',use('hand',0,0,1.04))))
}
function label(a,b=''){
 const h= a+'|'+b;if(h===lastMessage)return;lastMessage=h;
 $('buttonLabel').innerHTML=b?text(0,-13,a,32,'#72411e')+text(0,28,b,32,'#72411e'):text(0,6,a,37,'#73411d');
 $('bake').setAttribute('aria-label',b?a+'，'+b:a)
}
function speech(a,b){
 const body=draw(p('M-98 -57H98Q124 -57 124 -30V26Q124 54 97 54H-49L-80 82 -73 54H-99Q-124 54 -124 29V-31Q-124 -57 -98 -57Z','#fffefd'),3.3,'#d4b496');
 $('speech').innerHTML=at(332,554,body+text(0,-13,a,26)+text(0,25,b,26));
 $('live').textContent=a+b
}
function basePrompt(){
 if(phase==='complete'){speech('整盤都烤好了！','再烤一盤吧！');return}
 if(done===0)speech('按住圓鈕，','烤出金黃麵包吧！');
 else speech('這次烤'+breads[current()].name+'，','金黃色時放開！')
}
function refreshUI(){
 $('hud').innerHTML=header();$('oven').innerHTML=ovenArt();
 $('bear').innerHTML=at(157,778,button('mascot','小熊烘焙師，提示烘烤時機',def('bearPose',cl('breathing',bearArt()))+area(-110,-172,248,301,60)),1.14);
 $('meter').innerHTML=meterArt();$('button').innerHTML=control();lastMessage='';label('按住烤麵包','放開出爐');
 attr($('bakerHand'),'opacity',idleHand?1:0);tray();basePrompt();meter(0,false)
}
function resize(){
 const box=stage.getBoundingClientRect();
 H=clamp(Math.round(1600*box.height/Math.max(box.width,1)),900,1220);
 const delta=H-900;scale=1+delta*.00043;
 dy=delta*.5-478*(scale-1);
 leftY=delta;rightY=delta*.82;
 attr(stage,'viewBox','0 0 1600 '+H);
 attr($('bakery'),'transform',`translate(800 ${dy}) scale(${scale})`);
 attr($('right'),'transform','translate(0 '+rightY+')');
 attr($('left'),'transform','translate(0 '+leftY+')');
 for(const k of ['flight','effects','sparkles'])attr($(k),'transform',`translate(800 ${dy}) scale(${scale})`)
}
function meter(v,hot){
 v=clamp(v);
 const rad=R*Math.PI/2;
 attr($('heatFill'),'stroke-dasharray',rad);
 attr($('heatFill'),'stroke-dashoffset',rad*(1-v));
 attr($('heatFill'),'opacity',v===0?0:.87);
 attr($('heatFill'),'stroke',v>recipe.zone[1]?'#fff8ea':hot?'#ff9322':'#f6a254');
 attr($('needle'),'transform',`translate(${BX} ${BY}) rotate(${-90*v})`);
 attr($('meterGlow'),'opacity',hot?1:.08);
 attr($('hotHalo'),'opacity',hot?1:.34)
}
function withClass(el,name){
 el.classList.remove(name);el.getBoundingClientRect();el.classList.add(name)
}
function timeZone(ms,r=recipe){return ms<r.targetStart?'pale':ms<=r.targetEnd?'gold':'steam'}
function heat(ms,r=recipe){
 const [a,b]=r.zone;
 if(ms<r.targetStart)return a*ms/r.targetStart;
 if(ms<=r.targetEnd)return a+(b-a)*(ms-r.targetStart)/(r.targetEnd-r.targetStart);
 return Math.min(1,b+(1-b)*(ms-r.targetEnd)/550)
}
const bakeTint=k=>rawColors.forEach((c,i)=>attr($('tint'+i),'stop-color',blend(c,hotColors[i],k)));
function loadDough(){
 const id=current();if(!id)return;
 $('dough').innerHTML=use('baking-'+id)+def('crust',use('details-'+id));
 $('breadShadow').innerHTML=oval(0,0,91,17,'#864826','opacity=".32"');
 setDough(0);attr($('dough'),'opacity',1);attr($('breadShadow'),'opacity',1);
 attr($('bake'),'aria-disabled','false')
}
function loafScale(t){return .85+.41*t}
function loafY(id,k){return 725-breads[id].base*k}
function setDough(t,squish=0,wobble=0){
 const id=current();if(!id)return;
 const k=loafScale(t),sy=k*(1+squish);
 const y=loafY(id,sy);
 attr($('dough'),'transform',`translate(0 ${y}) rotate(${wobble}) scale(${k*(1-squish*.68)} ${sy})`);
 attr($('breadShadow'),'transform',`translate(0 720) scale(${k} ${.7+k*.2})`);
 attr($('crust'),'opacity',.15+t*.85);bakeTint(Math.pow(t,1.52));
 attr($('fire'),'opacity',.45+t*.54);attr($('light'),'opacity',.27+t*.56)
}
/* Web Audio effects */
let audio=null,master=null,swell=null;
function unlock(){
 try{
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   audio=new AC();master=audio.createGain();master.gain.value=stats.muted?0:.42;master.connect(audio.destination)
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{}
}
function note(f,dur=.3,vol=.16,delay=0,end=f,form='sine',low=0){
 if(!master||stats.muted)return;
 const start=audio.currentTime+delay,o=audio.createOscillator(),v=audio.createGain();
 o.type=form;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(end,start+dur);
 v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(vol,start+.009);v.gain.exponentialRampToValueAtTime(.0001,start+dur);
 if(low){const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=low;o.connect(filter);filter.connect(v)}else o.connect(v);
 v.connect(master);o.start(start);o.stop(start+dur+.02)
}
function rise(){
 stopRise();if(!master||stats.muted)return;
 const start=audio.currentTime,v=audio.createGain(),o=audio.createOscillator();
 o.type='sine';o.frequency.value=220;
 v.gain.setValueAtTime(0,start);v.gain.linearRampToValueAtTime(.095,start+.12);
 v.gain.setValueAtTime(.095,start+recipe.targetEnd/1000);
 v.gain.linearRampToValueAtTime(0,start+recipe.targetEnd/1000+.59);
 o.connect(v);v.connect(master);o.start(start);o.stop(start+4);swell={o,v}
}
function stopRise(){
 if(!swell)return;
 const {o,v}=swell;swell=null;
 const t=audio.currentTime;v.gain.cancelScheduledValues(t);v.gain.setTargetAtTime(0,t,.022);
 try{o.stop(t+.09)}catch{}
}
function tap(){note(520,.06,.26,0,410,'triangle',1250)}
function ding(){note(880,.55,.24);note(1760,.55,.09)}
function boop(){note(260,.26,.22,0,238,'triangle',750);note(200,.34,.23,.12,190,'triangle',680)}
function puff(){
 note(380,.35,.24,0,240);
 if(!master||stats.muted)return;
 const t=audio.currentTime,b=audio.createBuffer(1,Math.round(audio.sampleRate*.22),audio.sampleRate),a=b.getChannelData(0);
 for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*Math.sin(Math.PI*j/a.length);
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),v=audio.createGain();src.buffer=b;filter.type='lowpass';filter.frequency.value=1600;v.gain.value=.16;
 src.connect(filter);filter.connect(v);v.connect(master);src.start(t)
}
function cheer(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>note(f,.54,.22,i*.128))}
/* A single animation loop coordinates the oven, tray and particles. */
let lastProgress=0,settleFrom=0;
const request=()=>{if(!frameId)frameId=requestAnimationFrame(frame)};
function glitter(x,y,count,large=false){
 const atTime=now();
 for(let j=0;j<count;j++){
  const angle=(Math.PI*2*j)/count,d=65+Math.random()*98;
  particles.push({x:large?Math.random()*684-342:x,y:large?760+Math.random()*120:y,
   vx:large?(Math.random()-.5)*232:Math.cos(angle)*d,vy:large?-440-315*Math.random():Math.sin(angle)*d-74,
   delay:atTime+Math.random()*(large?380:110),time:large?1460+Math.random()*800:570+310*Math.random(),
   scale:large ? .36+Math.random()*.65:.42+Math.random()*.45,type:large&&j%2===0?'star':'shine',large})
 }
 request()
}
function mist(){
 steamStart=now();
 for(let j=0;j<6;j++)particles.push({type:'cloud',x:(j%3-1)*55,y:615+(j%2)*34,vx:(j-2.5)*22,vy:-120-Math.random()*102,scale:.56+Math.random()*.62,delay:steamStart+42*j,time:710+Math.random()*250});
 request()
}
function particlesAt(t){
 let clouds='',lights='';
 particles=particles.filter(a=>t<a.delay+a.time);
 for(const a of particles){
  const u=(t-a.delay)/a.time;if(u<0)continue;
  const cloud=a.type==='cloud',alpha=clamp(Math.min(u*7,(1-u)*2.8));
  const x=a.x+a.vx*u,y=a.y+a.vy*u+(cloud||a.large?0:85*u*u);
  const art=g(use(a.type,x,y,a.scale*(cloud ? .43+u:1-u*.18),cloud?11*Math.sin(4*u):u*(a.large?122:62)),`opacity="${alpha*(cloud ? .95:1)}"`);
  if(cloud)clouds+=art;else lights+=art
 }
 $('steam').innerHTML=clouds;$('sparkles').innerHTML=lights
}
function previewStart(){
 const t=now();
 showingUpcoming=true;previewUntil=recipe.preview>0?t+recipe.preview:0;
 if(tier===2)recipe.order.forEach((id,j)=>note(600+80*j,.22,.084,j*.115));
}
function startTray(newOrder=false){
 cancelReset();stopRise();press=null;phase='idle';done=0;hintUntil=0;coachUntil=0;particles=[];steamSent=false;
 if(newOrder)recipe=nextRecipe(tier);
 for(const id of ['flight','steam','effects','sparkles'])$(id).innerHTML='';
 previewStart();refreshUI();loadDough();request()
}
function hint(){
 if(phase==='complete'){withClass($('buttonLabel'),'grow');speech('按下「下一盤」，','繼續烤麵包吧！');tap();return}
 if(phase!=='idle'&&phase!=='settle')return;
 phase='idle';setDough(0);
 idleHand=false;attr($('bakerHand'),'opacity',0);
 tap();withClass($('spoon'),'wave');withClass($('bearPose'),'rock');
 hintUntil=now()+2200;coachStart=now();coachUntil=coachStart+2490;
 showingUpcoming=true;if(recipe.preview)previewUntil=Math.max(hintUntil,previewUntil);
 tray();speech('看指針走到黃色，','就可以放開囉！');
 request()
}
function stopCoach(){
 coachUntil=0;hintUntil=0;
 if(recipe.preview&&now()>=previewUntil)showingUpcoming=false;
 tray()
}
function startBake(id,t=now()){
 if(press||resetHold||phase==='serve'||phase==='complete')return;
 if(coachUntil||hintUntil)stopCoach();
 press={id,t};phase='baking';lastProgress=0;lastZone='';steamSent=false;idleHand=false;
 attr($('bakerHand'),'opacity',0);attr($('bake'),'aria-pressed','true');
 $('bake').classList.add('holding');
 particles=particles.filter(a=>a.type!=='cloud');$('steam').innerHTML='';
 rise();bakeAt(0);request()
}
function bakeAt(ms){
 const zone=timeZone(ms),v=heat(ms);
 lastProgress=clamp(ms/(recipe.targetStart+38));
 setDough(lastProgress,Math.sin(ms*.012)*.016*lastProgress);
 meter(v,zone==='gold');
 if(swell&&ms<recipe.targetEnd+600)swell.o.frequency.setTargetAtTime(220+300*v,audio.currentTime,.019);
 if(zone!==lastZone){
  lastZone=zone;
  if(zone==='pale'){label('繼續按住','等到金黃色');speech('麵包慢慢膨起來，','再等一下喔！')}
  if(zone==='gold'){
   label('現在放開！');speech('金黃色了！','現在放開！');withClass($('buttonLabel'),'grow');
   $('effects').innerHTML=use('shine',-136,618,1.2)+use('shine',136,583,1.34)+use('shine',-98,557,.77)
  }
  if(zone==='steam'){
   label('放開再試');speech('噗！冒蒸氣了，','放開再烤一次。');
   $('effects').innerHTML='';if(!steamSent){mist();steamSent=true}
  }
 }
}
function clearPress(){
 press=null;stopRise();$('bake').classList.remove('holding');attr($('bake'),'aria-pressed','false');$('effects').innerHTML=''
}
function releaseBake(t=now()){
 if(!press||phase!=='baking')return;
 const elapsed=Math.max(0,t-press.t),result=timeZone(elapsed);
 bakeAt(elapsed);clearPress();stateStart=now();settleFrom=heat(elapsed);
 if(result==='gold'){
  phase='serve';startSize=loafScale(lastProgress);ding();label('出爐囉！');speech('好香的'+breads[current()].name+'！','放到盤子裡吧！');
  attr($('bake'),'aria-disabled','true');attr($('dough'),'opacity',0);attr($('breadShadow'),'opacity',0);
  glitter(0,641,15);flightAt(0);withClass($('spoon'),'wave')
 }else{
  phase='settle';label('按住烤麵包','放開出爐');
  if(result==='pale'){boop();speech('再按久一點，','麵包會更香喔！')}
  else{puff();if(now()-steamStart>390)mist();speech('下次早點放開，','再試一次吧！')}
 }
 request()
}
function flightAt(u){
 const slot=slotSpec()[done],k=1-Math.pow(1-u,2),arc=Math.sin(Math.PI*u);
 const start=loafY(current(),startSize),x=slot.x*k+(slot.x<=0?-1:1)*56*arc;
 const y=start+(slot.y+6-start)*u-107*arc;
 const z=startSize+(slot.size/218-startSize)*u+.14*arc;
 $('flight').innerHTML=at(x,y,circle(0,0,125,fill('halo'),'opacity=".53"')+use('gold-'+current()),z,(slot.x<=0?-1:1)*11*arc);
 meter(settleFrom*(1-k),false)
}
function land(){
 const slot=slotSpec()[done];done++;stats.totalStars++;
 $('flight').innerHTML='';hintUntil=0;
 tray();$('stars').innerHTML=starRow();glitter(slot.x,slot.y,8);meter(0,false);
 withClass($('bearPose'),'rock');
 if(done===recipe.order.length){
  phase='complete';stats.trays++;cheer();glitter(0,0,35,true);withClass($('spoon'),'wave');
  label('下一盤');attr($('bake'),'aria-disabled','false');attr($('hotHalo'),'opacity',1);
  speech('整盤都烤好了！','累積 '+stats.totalStars+' 顆星！');
  withClass($('buttonLabel'),'grow');attr($('meter'),'opacity',.34);previewUntil=0
 }else{
  phase='idle';label('按住烤麵包','放開出爐');loadDough();basePrompt();
  withClass($('crust'),'fadeIn')
 }
 save()
}
function frame(t){
 frameId=0;
 if(previewUntil&&t>=previewUntil){previewUntil=0;showingUpcoming=false;tray()}
 if(hintUntil&&t>=hintUntil){hintUntil=0;tray()}
 if(phase==='baking')bakeAt(Math.max(0,t-press.t));
 else if(phase==='serve'){
  const u=clamp((t-stateStart)/785);if(u>=1)land();else flightAt(u)
 }else if(phase==='settle'){
  const u=clamp((t-stateStart)/545),d=1-u;
  setDough(lastProgress*d*d,-.085*d*Math.sin(u*13),Math.sin(u*18)*d*6.7);
  meter(settleFrom*d*d,false);
  if(u>=1){phase='idle';setDough(0)}
 }else if(coachUntil){
  const f=clamp((t-coachStart)/1450),a=(recipe.zone[0]+recipe.zone[1])/2;
  meter(f*a,f>.91);
  if(f===1&&lastMessage!=='放開出爐|'){label('放開出爐');speech('指針到黃色囉！','這時候放開。')}
  if(t>=coachUntil){coachUntil=0;meter(0,false);basePrompt();label('按住烤麵包','放開出爐')}
 }
 if(particles.length||$('steam').firstChild||$('sparkles').firstChild)particlesAt(t);
 if(phase==='baking'||phase==='serve'||phase==='settle'||previewUntil||hintUntil||coachUntil||particles.length)request()
}
/* Pointer capture keeps the bake alive if a small hand drifts off the button. */
function cancelReset(){
 clearTimeout(resetAlarm);cancelAnimationFrame(resetFrame);resetHold=null;
 if($('ring'))attr($('ring'),'stroke-dashoffset',C)
}
function startReset(id,el){
 if(press||resetHold)return;
 resetHold={id,el,t:now()};
 const step=()=>{
  if(!resetHold)return;
  const v=(now()-resetHold.t)/RESET_MS;
  if(v>=1){tap();idleHand=true;startTray(false);return}
  attr($('ring'),'stroke-dashoffset',C*(1-v));resetFrame=requestAnimationFrame(step)
 };
 resetFrame=requestAnimationFrame(step);
 resetAlarm=setTimeout(()=>{if(resetHold&&now()-resetHold.t>=RESET_MS){cancelAnimationFrame(resetFrame);step()}},RESET_MS)
}
function command(id){
 if(press||resetHold)return;
 if(id==='audio'){
  stats.muted=!stats.muted;if(master)master.gain.value=stats.muted?0:.42;save();$('hud').innerHTML=header();tap();return
 }
 if(id==='mascot'||id==='hint'){hint();return}
 if(id==='diffPlaque'||/^level[012]$/.test(id)){
  window.KPBDiffPicker?.open()
 }
}
const btnFrom=ev=>(ev.target.correspondingUseElement||ev.target).closest('[data-key]');
function eventTime(ev){
 const t=now();return ev.timeStamp>0&&Math.abs(t-ev.timeStamp)<1500?ev.timeStamp:t
}
function activate(id,pointerId,b,t){
 if(id==='reset')startReset(pointerId,b);
 if(id==='bake'){
  if(phase==='complete'){tap();startTray(true)}
  else startBake(pointerId,t)
 }
}
window.addEventListener('pointerdown',unlock,{capture:true,passive:true});
stage.addEventListener('pointerdown',ev=>{
 const b=btnFrom(ev),id=b?.dataset.key;
 if(ev.button!==0||press||resetHold||!['bake','reset'].includes(id))return;
 ev.preventDefault();
 try{stage.setPointerCapture(ev.pointerId)}catch{}
 activate(id,ev.pointerId,b,eventTime(ev))
});
stage.addEventListener('pointermove',ev=>{
 if(!resetHold||ev.pointerId!==resetHold.id)return;
 const box=resetHold.el.getBoundingClientRect();
 if(ev.clientX<box.left-6||ev.clientY<box.top-6||ev.clientX>box.right+6||ev.clientY>box.bottom+6)cancelReset()
});
for(const event of ['pointerup','pointercancel','lostpointercapture']){
 window.addEventListener(event,ev=>{
  if(press?.id===ev.pointerId)releaseBake(eventTime(ev));
  if(resetHold?.id===ev.pointerId)cancelReset()
 },true)
}
stage.addEventListener('click',ev=>{
 const id=btnFrom(ev)?.dataset.key;
 if(id&&id!=='bake'&&id!=='reset')command(id)
});
window.addEventListener('keydown',ev=>{
 if(![' ','Enter'].includes(ev.key))return;
 const b=btnFrom(ev),id=b?.dataset.key||(ev.key===' '?'bake':'');
 if(!id)return;ev.preventDefault();if(ev.repeat||press||resetHold)return;unlock();
 if(id==='bake'||id==='reset')activate(id,'keyboard',b,eventTime(ev));else command(id)
});
window.addEventListener('keyup',ev=>{
 if(![' ','Enter'].includes(ev.key))return;
 if(press?.id==='keyboard')releaseBake(eventTime(ev));
 if(resetHold?.id==='keyboard')cancelReset()
});
function interrupt(){
 cancelReset();
 if(press){clearPress();phase='idle';setDough(0);meter(0,false);label('按住烤麵包','放開出爐');basePrompt()}
}
window.addEventListener('blur',interrupt);
document.addEventListener('visibilitychange',interrupt);
document.addEventListener('contextmenu',ev=>ev.preventDefault());
document.addEventListener('gesturestart',ev=>ev.preventDefault(),{passive:false});
window.addEventListener('resize',resize);
window.SELF_CHECK=()=>{
 const checks=[],check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail});
 const expected=['bun','croissant','toast','bagel','baguette','melonpan'];
 check('麵包圖案',expected.every(id=>$('gold-'+id)&&$('shape-'+id)&&$('baking-'+id)),ids.length+' 款成品、剪影與生麵團');
 check('訂單有效',book.length===3&&book.every(a=>a.length===10)&&allRecipes.length===30&&allRecipes.every(r=>r.order.length>0&&r.order.length<=4&&r.order.every(id=>ids.includes(id))),allRecipes.length+' 組訂單，三種難度直接開放');
 const min=Math.min(...allRecipes.map(r=>r.targetEnd-r.targetStart));
 check('出爐時機',min>=200,'最短金黃區間為 '+min+' 毫秒');
 check('托盤格數',allRecipes.every(r=>(slotArt(r,0,true).match(/data-slot=/g)||[]).length===r.order.length)&&$('tray').querySelectorAll('[data-slot]').length===recipe.order.length,'本盤共 '+recipe.order.length+' 格');
 check('無外部依賴',!document.querySelector('script[src],link[href],img[src],image,iframe,video,audio'),'圖案及音效全部內建');
 const offset=Number($('ring').getAttribute('stroke-dashoffset'));
 check('重置進度環',RESET_MS===800&&(resetHold?offset>=0&&offset<=C:offset===C),resetHold?'按住中':'未按住時為空白，長按 800 毫秒重置');
 check('星星同步',$('stars').querySelectorAll('.earned').length===done&&$('tray').querySelectorAll('[data-kind="gold"]').length===done,'完成 '+done+' 個');
 return {passed:checks.every(c=>c.passed),checks}
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[tier],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===tier)return;tier=i;diffStore.set('diff',key);tap();startTray(true)}});
resize();startTray(false);
})();
