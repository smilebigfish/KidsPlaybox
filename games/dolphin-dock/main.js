'use strict';
(()=>{
const $=id=>document.getElementById(id),game=$('game'),clock=()=>performance.now();
const ink='#6b4c35',brown='#8b603e',cream='#fff9ed',sand='#f7e9ce',mint='#c5dca0',coral='#f4a287',gold='#fcd77f',navy='#426588';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),pick=a=>a[Math.floor(Math.random()*a.length)],cap=(n,l=0,h=1)=>Math.max(l,Math.min(h,n)),mod=(n,k)=>(n%k+k)%k;
const g=(c,a='')=>`<g ${a}>${c}</g>`,cl=(n,c)=>g(c,`class="${n}"`),def=(n,c)=>g(c,`id="${n}"`);
const tr=(x,y,k=1,r=0)=>`translate(${x} ${y}) rotate(${r}) scale(${k})`;
const at=(x,y,c,k=1,r=0)=>g(c,`transform="${tr(x,y,k,r)}"`),flip=c=>g(c,'transform="scale(-1 1)"');
const use=(id,x=0,y=0,k=1,r=0)=>`<use href="#${id}" xlink:href="#${id}" transform="${tr(x,y,k,r)}"/>`;
const draw=(c,w=2.6,col=ink)=>g(c,`stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`);
const p=(d,c='none',a='')=>`<path d="${d}" fill="${c}" ${a}/>`;
const l=(d,c=ink,w=2.6,a='')=>p(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
const ellipse=(x,y,rx,ry,c,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${a}/>`;
const dot=(x,y,r,c,a='')=>ellipse(x,y,r,r,c,a);
const rect=(x,y,w,h,r,c,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`;
const text=(x,y,s,z=26,c=ink,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="${c}" ${extra}>${s}</text>`;
const attr=(e,k,v)=>e.setAttribute(k,String(v)),move=(e,x,y,k=1,r=0)=>attr(e,'transform',tr(x,y,k,r));
const btn=(key,label,c,a='')=>g(c,`role="button" tabindex="0" aria-label="${label}" data-key="${key}" ${a}`);
const area=(x,y,w,h,r=18)=>rect(x,y,w,h,r,'white','fill-opacity="0"')+rect(x,y,w,h,r,'none','class="focus"');
const no='stroke="none"',fill=id=>'url(#'+id+')',hi=(d,w=3.2)=>l(d,'#fffef2',w,'opacity=".75"');
const angle=(dx,dy)=>Math.atan2(dy,dx)*180/Math.PI;
const grad=(key,colors,pair='x2="0" y2="1"')=>`<linearGradient id="${key}" ${pair}>${colors.map((s,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${s}"/>`).join('')}</linearGradient>`;
const starD='M-4 -17Q0 -25 4 -17L9 -9 18 -7Q24 -6 20 -1L13 6 15 16Q16 22 10 19L0 14 -10 19Q-16 22 -15 16L-13 6 -20 -1Q-24 -6 -18 -7L-9 -9Z';
const base=
grad('sea',['#91cedb','#b2e2e9','#c5e9ea','#8ec9d9'],'x1=".2" y1="0" x2=".84" y2="1"')+
grad('beach',['#fff2ce','#f9e2b6','#e5bd85'])+grad('lawn',['#e5e9a6','#c5dca0','#98c184'])+
grad('fur',['#d7ab82','#b3825c'])+grad('fin',['#acdcf2','#7fb4d8','#6c94c5'])+grad('seafoam',['#cfebf2','#f8fdf5'])+
grad('sun',['#fff8ac','#ffc856','#f1ad34'])+grad('silk',['#fffdf0','#ffeabf'])+grad('salmon',['#ffb694','#ed8666'])+
grad('wood',['#f3cc94','#d2a173'])+grad('leaf',['#bcd875','#68a65c'])+grad('button',['#fffef2','#ffeac0','#ffda91'])+
`<radialGradient id="glow"><stop stop-color="#fff7a7"/><stop offset=".48" stop-color="#ffe776" stop-opacity=".87"/><stop offset="1" stop-color="#ffdd6d" stop-opacity="0"/></radialGradient>
<radialGradient id="shallows"><stop stop-color="#ddf5d6" stop-opacity=".64"/><stop offset=".54" stop-color="#caf2db" stop-opacity=".54"/><stop offset="1" stop-color="#abeee6" stop-opacity="0"/></radialGradient>
<pattern id="texture" width="39" height="29" patternUnits="userSpaceOnUse"><circle cx="12" cy="5" r="1.6" fill="#fff" opacity=".08"/><path d="M2 17h14m7 8h7" stroke="#5097a9" stroke-opacity=".065" stroke-width="2" stroke-linecap="round"/></pattern>
<pattern id="woodgrain" width="117" height="42" patternUnits="userSpaceOnUse"><path d="M-5 5Q54 16 124 5M4 28Q46 22 83 29M41 16Q69 12 85 16Q60 19 41 16" stroke="#99613d" stroke-width="1.9" opacity=".18" stroke-linecap="round" fill="none"/></pattern>`+
def('star',draw(p(starD,fill('sun'))+hi('M-6 -7 -2 -15'),2.2,'#ae7137'))+
def('spark',draw(p('M0 -18Q1 -1 14 0Q1 1 0 18Q-1 1 -14 0Q-1 -1 0 -18Z','#fffce4'),1.65,'#e9aa43'))+
def('check',dot(0,0,19,'#67b993','stroke="#fffdf0" stroke-width="4"')+l('M-8 0 -2 7 10 -7','#fff',5))+
def('bubble',dot(0,0,12,'#d0f8ff','stroke="#f6fffc" stroke-width="2" fill-opacity=".4"')+hi('M-7 -3Q-6 -7 -2 -7',2.2))+
def('wave',l('M-38 1Q-28 4 -19 -3Q0 7 11 -3Q23 6 38 1','#f8fff9',3.1,'opacity=".76"'))+
def('fleur',seq(5,j=>at(0,0,ellipse(0,-4,3,5,cream,no),1,72*j))+dot(0,0,3.7,'#f3a348',no))+
def('starfish',ellipse(1,5,22,12,'#6d8283','opacity=".17"')+draw(p(starD,fill('salmon'))+p(starD,'#ffc39a','transform="scale(.56)" stroke="none"')+seq(5,j=>at(0,0,dot(0,-11,1.5,'#d9714e',no),1,j*72)),1.8,'#b56b48'))+
def('shell',draw(p('M-15 18Q-35 1 -24 -8Q-20 -20 -9 -17Q0 -26 8 -17Q21 -20 24 -6Q34 0 14 18Q0 25 -15 18Z','#ffd9bb')+l('M-9 18 -21 -6M-4 19 -9 -14M4 19 8 -14M10 17 22 -5','#d38f75',2.4)+hi('M-17 -9 -13 -12'),2.2,'#a86d52'));
const eye=(x,y,r)=>ellipse(x,y,r,r*1.3,'#483936',no)+dot(x+r*.27,y-r*.47,r*.34,'#fff',no);
const silhouette='M-63 10Q-41 12 -19 -11Q-21 -22 -31 -30Q-21 -40 1 -24C23 -43 61 -40 74 -12Q96 -14 91 -3Q86 9 58 15Q40 29 22 31Q18 45 -1 47L1 32Q-26 37 -61 21Q-79 32 -96 18Q-94 13 -84 13Q-77 8 -73 7Q-66 -2 -71 -18Q-58 -18 -55 10Z';
function dolphin(){
 return draw(p('M34 14Q30 42 44 34Q59 22 57 7Z','#749eca')+
 cl('tail',p('M-50 11Q-52 -10 -69 -18Q-74 -19 -71 -11Q-67 -2 -74 7Q-85 8 -90 15Q-97 16 -98 19Q-82 34 -61 21L-46 21',fill('fin')))+
 p('M-61 10Q-37 12 -19 -11Q-21 -22 -31 -30Q-21 -40 1 -24C23 -43 61 -40 74 -12Q96 -14 91 -3Q86 9 58 15Q40 29 22 31Q-24 40 -60 21',fill('fin'))+
 p('M-50 21Q-16 37 14 21Q36 8 58 3Q69 7 86 2Q74 12 56 14Q19 46 -50 21Z',fill('seafoam'),no)+
 l('M1 -24Q-6 -20 -10 -16','#446883',2.6)+
 p('M27 17Q17 45 -4 46Q-8 44 -2 37Q5 30 2 21',fill('fin'))+
 eye(48,-7,4.2)+ellipse(46,2,6.7,3.4,'#edb3ac','opacity=".79" '+no)+
 l('M58 0Q75 10 89 -1','#375874',2.1)+
 hi('M8 -22Q19 -29 35 -29',4.6)+hi('M42 -27 45 -26',3.5)+hi('M-66 -8 -64 -5',2.5),2.6,'#42627c')
}
function otter(){
 const hat=draw(p('M-52 -60Q-55 -112 -11 -113Q23 -120 35 -89Z','#fefcf1')+p('M-62 -75Q-22 -109 48 -90L42 -68Q-12 -83 -53 -52Z',cream)+l('M-55 -68Q-13 -100 43 -82','#679bcb',6),3.2,'#525367');
 const body=draw(p('M-64 129Q-62 25 0 21Q64 24 70 129Z',fill('fur'))+ellipse(0,105,40,47,'#eed3ac')+
 p('M-46 29Q0 48 52 24L56 48Q17 51 2 68Q-22 54 -53 50Z','#6195c5')+l('M-47 41Q-20 40 1 58Q30 39 51 38','#def1f6',3)+
 p('M1 57Q-24 64 -20 83L0 74 18 83Q23 70 1 57','#658db0')+dot(0,62,9,'#6ba5ce')+
 use('shell',2,96,1.57,4)+p('M-54 65Q-55 101 -14 103Q1 99 -11 86L-33 78M53 68Q61 102 32 110Q15 110 21 91L34 81',fill('fur'))+l('M-18 89 -14 93 M-27 91 -23 96M26 97 31 94','#845339',1.7),3.2);
 const head=draw(dot(-57,-40,16,'#ad7c55')+dot(57,-40,16,'#ad7c55')+dot(-57,-40,8,'#81563e',no)+dot(57,-40,8,'#81563e',no)+
 p('M-65 -10Q-68 -69 -3 -72Q62 -76 66 -10Q73 41 0 42Q-70 42 -65 -10Z',fill('fur'))+
 p('M-63 3Q-55 -15 -36 -5Q-23 0 -15 -6Q0 -18 18 -6Q25 -1 37 -5Q58 -17 64 4Q60 37 0 39Q-53 41 -63 3Z','#fff0d7',no)+
 cl('blink',eye(-29,-13,5.7)+eye(29,-13,5.7))+
 ellipse(-41,1,8,4,'#eda494',no)+ellipse(41,1,8,4,'#eda494',no)+
 p('M-14 10Q-1 35 14 10Z','#9a5342')+p('M-9 17Q1 10 9 17Q0 27 -9 17Z','#ef8a7d',no)+
 l('M-18 6Q-10 15 0 7V0M0 7Q10 15 18 6',ink,3)+ellipse(0,-2,10.7,7.7,'#513328')+ellipse(-3,-4,3.5,1.7,'#be8a66',no)+
 l('M-41 3Q-56 -4 -79 -3M-40 8Q-66 8 -78 19M41 3Q56 -4 79 -3M40 8Q66 8 78 19','#795038',1.9),3);
 return body+at(0,0,head+hat,1,-7)
}
const crab=draw(seq(2,j=>g(l('M22 -2 35 -13M20 6 35 2 45 11M19 12 33 13 42 24M15 18 27 23 31 30',brown,6)+l('M22 -2 35 -13M20 6 35 2 45 11M19 12 33 13 42 24M15 18 27 23 31 30','#ee9068',3)+p('M30 -9Q21 -20 30 -34L36 -23 42 -33Q53 -10 30 -9Z',fill('salmon'))+l('M10 -7 13 -18')+eye(13,-17,3.2),j?'transform="scale(-1 1)"':''))+
 ellipse(0,6,24,16,fill('salmon'))+l('M-6 5Q0 14 6 5',ink,2)+hi('M-16 1 -10 -3'),2.2,'#a3593d');
const turtle=draw(p('M-25 -4 -51 3 -26 11M-20 6Q-41 35 -21 26L2 9M-2 4Q-8 48 11 31L22 6M17 2Q38 34 38 8Z','#94c181')+p('M11 4Q21 -22 39 -19Q56 -18 55 -2Q53 11 32 6L23 14Z','#c0d88b')+p('M-38 1Q-32 -29 -3 -28Q22 -27 28 3Q6 23 -38 1Z','#80b16f')+l('M-36 -2Q-3 11 25 0M-16 3 -21 -11 -12 -23 3 -21 10 -9 5 4M-21 -11 -31 -12M10 -9 22 -13','#4e805b',2.9)+eye(42,-9,2.7)+l('M46 0Q51 2 54 -1','#68835a',1.8)+hi('M-23 -17 -20 -19',2.2),2.4,'#58734a');
const hand=draw(p('M21 42 -7 5Q-11 -4 -3 -8Q4 -12 11 -2L29 22Q31 11 42 15Q44 6 54 12Q63 4 70 14Q104 50 73 73Q58 86 36 73L3 60Q-9 55 -2 46Q2 40 21 45Z','#ffdbb9')+l('M29 22 34 29M42 15 48 23M54 12 59 19','#a76d4b',3),3.5,'#9a6245');
const palm=draw(p('M-13 3Q-9 -72 14 -104L22 -102Q-1 -24 5 4Z',fill('wood'))+l('M-7 -16 1 -14M-4 -34 6 -31M0 -49 10 -46M6 -67 14 -64M10 -81 18 -79','#916443',1.9)+
 seq(5,j=>at(19,-98,p('M0 2Q13 -31 53 -28L69 -22Q39 -25 27 -14L37 -14Q14 -7 0 2Z',fill('leaf'))+l('M4 -2Q20 -20 52 -24','#759353',1.6),[1,.91,.96,1.06,1][j],[24,67,114,-138,-84][j]))+
 dot(11,-94,8.1,'#b27746')+dot(23,-90,7.6,'#bf8754')+hi('M7 -97 10 -99',2.5),2.35,'#627542');
const bush=draw(p('M-32 2Q-39 -14 -22 -14Q-17 -30 -4 -22Q10 -40 17 -19Q32 -23 29 -10Q43 1 18 3Z','#8bb87b')+l('M-26 -9Q-23 -11 -20 -10M-5 -19Q2 -23 6 -24','#c7dd94',3),2,'#789558');
const flowerBush=bush+use('fleur',-8,-9,.77)+use('fleur',9,-14,.64);
const tower=draw(ellipse(0,-1,37,12,'#bcb9a4')+p('M-38 -11V0Q-2 15 38 0V-11Z','#d4cbb0')+ellipse(0,-11,38,9.8,'#b7b09a')+
 p('M-30 -13 -21 -99H21L30 -13Q-1 -4 -30 -13Z',fill('silk'))+
 p('M-24 -69Q-2 -64 24 -69L27 -42Q0 -35 -27 -42Z','#ee8865','stroke="none"')+
 p('M13 -96 20 -96 29 -14 11 -11Z','#ad6d45','opacity=".16" stroke="none"')+
 p('M4 -10V-26Q9 -39 17 -27V-11ZM6 -76V-84Q10 -92 13 -84V-77ZM9 -48V-56Q12 -61 15 -56V-49Z','#9d7853')+
 ellipse(0,-100,29,9,'#b55d41')+p('M-29 -110V-99Q0 -87 29 -99V-110Z','#ef9066')+ellipse(0,-110,29,8,'#f5b279')+
 rect(-18,-138,36,29,5,'#fff3cd')+l('M-17 -113V-136M17 -113V-136M-9 -113V-133M10 -113V-133','#9e8c72',1.55)+
 ellipse(0,-137,22,5,'#aa5035')+p('M-23 -138Q0 -171 23 -138Q0 -132 -23 -138Z',fill('salmon'))+l('M0 -154V-167')+dot(0,-156,4,'#dc7357')+
 l('M-29 -108V-119Q0 -109 29 -119V-108M-21 -116V-105M21 -116V-105','#855e47',1.8)+
 circleLight(0,-123,27),2.25,'#885b42');
function circleLight(x,y,r){return at(x,y,cl('pulse',dot(0,0,r,fill('glow'),no))+ellipse(0,0,r*.23,r*.29,'#fffeda','stroke="#cf9e43" stroke-width="1.35"'))}
const house=draw(p('M-60 -9V-75L-17 -118 23 -66V13Z','#fff0cb')+p('M23 13V-66L78 -79V-5Z','#f3d7a3')+
 p('M-60 -23 23 -2 78 -18V-4L23 14 -60 -9Z','#a4c0c3')+
 p('M-28 -1V-37Q-14 -57 -3 -34V6Z','#e9886a')+dot(-10,-17,2.5,'#ffeaa5')+
 p('M-38 4 -29 -1 0 6 -10 13Z','#e8bb89')+dot(-19,-75,11,'#9ed3de')+l('M-30 -75H-8M-19 -86V-64',brown,2)+
 p('M6 -39 18 -36V-17L6 -20Z M39 -46 66 -52V-29L39 -22Z','#a4dae1')+l('M39 -34 66 -40M52 -49V-25M6 -29 18 -26',brown,1.8)+
 p('M-22 -124 41 -139 90 -85 26 -66Z',fill('salmon'))+
 seq(3,i=>at(-5+i*13,-113+i*15,l('M0 0q7 8 14 -2q7 6 14 -3q7 7 14 -3q7 7 13 -4','#bf694a',2)))+
 p('M-69 -69 -24 -127 31 -67 22 -62 -23 -114 -64 -63Z','#e47856')+p('M26 -66 90 -85 89 -77 24 -59Z','#ad6046')+
 p('M39 -120V-148H55V-116Z','#e4c799')+rect(36,-156,22,9,2,'#dab692'),2.55,'#93603e');
const lamp=draw(rect(-7,-112,11,111,4,fill('wood'))+ellipse(0,0,14,6,'#c8a577')+l('M-3 -83 -24 -101M-41 -107 -2 -107',brown,6)+l('M-40 -104 -3 -104','#dbaa74',2)+l('M-34 -105V-86')+
 p('M-48 -80 -44 -52Q-34 -46 -24 -52L-19 -80Z','#ffef9d')+p('M-52 -80 -34 -94 -16 -80Z','#8b7961')+ellipse(-34,-51,11,4,'#a58257')+circleLight(-34,-68,47),2.55,'#91603c');
const gull=draw(l('M-10 -8 -12 8M7 -7 13 7',brown,5)+p('M-11 4 -25 9 -21 13 -12 11 -6 15 -7 6M12 5 3 12 11 12 15 15 20 7Z','#f3bd48')+
 p('M-25 -51Q-8 -76 19 -52L47 -44 27 -30Q16 -4 -13 -6Q-34 -11 -25 -51Z','#fffdf4')+
 p('M-23 -41C-26 -69 -48 -93 -19 -102Q15 -110 13 -70L-4 -48','#fffdf7')+eye(-18,-81,3.1)+p('M-26 -78Q-47 -77 -52 -66L-26 -68 -44 -59Q-27 -58 -19 -71Z','#ffc453')+
 p('M-22 -52Q-5 -65 13 -63L18 -56 -16 -44 -12 -30 -20 -34 -26 -26Z','#6298c6')+
 p('M6 -46Q20 -61 52 -43Q46 -29 27 -26Q13 -27 6 -46Z','#ccd1d3')+
 p('M31 -48 53 -44 40 -33 34 -35 31 -29 26 -34 22 -32Z','#768291',no)+
 p('M-31 -95Q-23 -102 7 -88L9 -97Q-25 -121 -35 -103Z','#528fbd')+
 p('M-32 -101C-57 -128 -4 -126 17 -100L7 -94Q-17 -108 -32 -101Z',cream)+l('M7 -94 22 -88M7 -94 18 -81','#4c7aa7',5.4),2.15,'#695549');
const wing=draw(p('M-19 -39Q-62 -40 -67 -78Q-69 -92 -57 -77L-48 -69Q-48 -82 -40 -69Q-37 -60 -23 -57Z','#fffcf1')+p('M-65 -83 -48 -67 -58 -69 -48 -57 -56 -59 -47 -49Q-65 -58 -65 -83Z','#8b949d',no),2.3,'#6e6562');
function flag(c){
 return draw(l('M0 -82V-1','#946542',6)+l('M-1 -78V-4','#e4bb85',2.2)+p('M1 -80Q15 -88 33 -76Q42 -70 58 -72Q39 -45 19 -50Q8 -54 1 -48Z',c)+use('star',22,-65,.43)+dot(0,-82,4,'#fed997'),2.1,brown)
}
function dockArt(){
 const legs=[[0,0],[66,34],[65,-35],[130,0]].map(([x,y])=>at(x,y,ellipse(0,34,18,6,'#def8f3','opacity=".76"')+draw(rect(-7,-15,14,52,5,fill('wood'))+ellipse(0,-15,7,4,'#f3ce98'),2.3,brown))).join('');
 return ellipse(71,28,71,24,'#428da2','opacity=".27"')+legs+
 draw(p('M-4 0 63 35 135 0V8L63 44 -4 9Z','#ad7750')+
 p('M-4 0 64 -35 135 0 63 35Z',fill('wood'))+
 seq(5,j=>l(`M${9+j*12} ${-6-j*6}l67 34`,'#a6774c',1.65))+
 seq(4,j=>l(`M${9+j*12} ${-10-j*6}l65 33`,'#f6d49c',1.5))+
 l('M35 10 46 14M51 -17 74 -7M84 -4 99 4M63 3 81 12','#b68456',1.7)+
 rect(56,17,16,54,4,fill('wood'))+ellipse(64,17,8,4,'#ffdda4')+l('M60 25V50','#f3c991',2.5)+ellipse(64,72,17,4,'#effff8',no+' opacity=".62"'),2.35,brown)
}
const islandBase=ellipse(0,39,225,103,fill('shallows'))+ellipse(7,35,166,72,'#358caa','opacity=".18"')+
 cl('tide',l('M-126 -28C-218 5 -158 54 -127 56M-103 66Q-7 105 93 78M132 57Q200 34 147 -15','#e6fcfa',5.5)+l('M-159 -17Q-193 1 -169 28M147 60Q188 40 177 18M54 91 86 87','#edfffa',3.2))+
 draw(p('M-150 -3Q-132 -49 -66 -54Q-9 -89 66 -58Q130 -60 153 -7Q184 40 122 50Q95 52 65 69Q24 92 -30 68Q-58 56 -115 53Q-181 41 -150 -3Z',fill('beach'),'stroke="#fff8e3" stroke-width="8"')+
 l('M-150 -3Q-132 -49 -66 -54Q-9 -89 66 -58Q130 -60 153 -7Q184 40 122 50Q95 52 65 69Q24 92 -30 68Q-58 56 -115 53Q-181 41 -150 -3Z','#c89c6d',2.3)+
 p('M-127 10Q-154 -27 -99 -48Q-77 -60 -56 -54Q-10 -90 26 -62Q94 -73 106 -45Q137 -41 134 -16Q165 7 116 21Q86 40 45 35Q29 53 -7 39Q-50 59 -65 30Q-118 39 -127 10Z',fill('lawn'))+
 p('M-128 9Q-115 30 -63 24Q-45 47 -11 33Q21 43 44 28Q109 26 125 10Q86 44 44 36Q20 54 -7 39Q-53 59 -65 30Q-120 38 -128 9Z','#87b180','opacity=".5" '+no)+
 l('M-121 21 -131 39M-110 32 -112 37M-84 35 -87 43M22 63 15 68M128 21 136 34M117 28 119 34','#ceaa7e',2.5),2.1,'#91ac65')+
 seq(14,i=>dot(-117+(i*79)%234,-20+(i*29)%48,1.6+i%3*.52,i%3===0?'#fff6ce':'#94b272','opacity=".62"'))+
 seq(5,j=>at([-101,-76,40,112,67][j],[7,23,23,4,-39][j],l('M-4 0 -8 -5M0 0V-9M4 0 8 -6','#86a461',2.5)));
const basics=base+def('dBody',dolphin())+def('otter',otter())+def('turtle',turtle)+def('crab',crab)+def('hand',hand)+def('islet',islandBase)+def('dock',dockArt())+def('palm',palm)+def('bush',bush)+def('flowers',flowerBush)+def('beacon',tower)+def('house',house)+def('lamp',lamp)+def('gull',gull)+def('wing',wing);
$('defs').innerHTML=basics;$('swimmer').innerHTML=dolphin();
/* The docks follow a closed chain of cubic curves. Samples are indexed by
   distance rather than time, keeping swim speed constant through bends. */
const levels=[
 {label:'簡單',isles:[0,2,4],amount:1,preview:2500,speed:128},
 {label:'普通',isles:[0,1,2,3,4],amount:2,preview:3500,speed:165},
 {label:'困難',isles:[0,1,2,3,4],amount:3,preview:3500,speed:192}
];
const names=['燈塔島','海鷗島','小屋島','貝殼島','椰子島'];
const layout=[
 [419,519,222,421,1.01],
 [750,625,934,524,.93],
 [1216,654,1413,564,.96],
 [1241,344,1438,249,.91],
 [811,355,632,259,.92]
];
const curves=[
 [447,618,612,633,750,625,1],
 [919,615,1120,710,1216,654,2],
 [1312,598,1051,450,1241,344,3],
 [1336,291,1165,155,1024,193,-1],
 [925,220,883,307,811,355,4],
 [697,431,376,367,419,519,0]
];
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('dolphin-dock');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:1}
let H=900,W=1600,x0=0,route,mode=readDiff();
const screenY=y=>y+(H-900)*cap((y-110)/620);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const VISUAL=65,TOL=99,RESET=800,C=2*Math.PI*59;
function buildRoute(){
 const start={x:layout[0][0],y:screenY(layout[0][1]),s:0},points=[start],ports=[start];
 let d='M'+start.x+' '+start.y,a=start,length=0;
 for(const [x1,y1,x2,y2,x3,y3,port] of curves){
  const b={x:x1,y:screenY(y1)},c={x:x2,y:screenY(y2)},end={x:x3,y:screenY(y3)};
  d+='C'+[b.x,b.y,c.x,c.y,end.x,end.y].join(' ');
  for(let i=1;i<=115;i++){
   const t=i/115,u=1-t;
   const x=u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*end.x;
   const y=u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*end.y;
   length+=dist(points[points.length-1],{x,y});points.push({x,y,s:length})
  }
  a=end;if(port>0)ports[port]={...end,s:length}
 }
 return {d,length,points,ports}
}
function position(t){
 const a=route.points,s=mod(t,1)*route.length;
 let lo=0,hi=a.length-1;
 while(hi-lo>1){const j=(lo+hi)>>1;if(a[j].s<=s)lo=j;else hi=j}
 const v=a[lo],w=a[hi],k=(s-v.s)/(w.s-v.s);
 return {x:v.x+(w.x-v.x)*k,y:v.y+(w.y-v.y)*k}
}
const portT=i=>route.ports[i].s/route.length;
function heading(t){
 const dt=5/route.length,a=position(t-dt),b=position(t+dt);
 return angle(b.x-a.x,b.y-a.y)
}
function nearest(t){
 const here=position(t);let index=-1,gap=Infinity;
 for(const i of levels[mode].isles){
  const d=dist(route.ports[i],here);if(d<gap){gap=d;index=i}
 }
 return {index,gap}
}
function islandPos(i){
 const [x,y,u,v,k]=layout[i];
 return {x:u,y:screenY(y)+(v-y),k}
}
function island(i){
 const {x,y,k}=islandPos(i),right=i===0||i===4;
 const art=[
  use('bush',-90,-33,1.22)+use('flowers',36,-44,1.35)+use('bush',-26,-48)+ellipse(-27,-21,73,15,'#73945c','opacity=".26"')+use('beacon',-32,-20,.99)+use('starfish',80,-9,.52,11)+use('fleur',-90,9,.86),
  use('bush',68,-18,1.15)+use('lamp',-42,-21,.95)+ellipse(27,4,55,10,'#799857','opacity=".28"')+at(30,-7,def('bird',def('wingMove',use('wing'))+use('gull')),.98)+use('starfish',-90,6,.6,8),
  use('flowers',-68,-30,1.16)+use('bush',92,-20)+use('house',0,-10,.92)+use('fleur',48,19,.93)+use('fleur',61,27,.68),
  use('bush',52,-32,1.1)+at(-37,-26,flag('#ee8d73'),.95,-7)+at(41,-18,flag('#7dc7d9'),.83,8)+ellipse(-28,15,43,10,'#8c8155','opacity=".24"')+at(-26,-4,ellipse(0,14,21,7,'#f19d82','stroke="#a86d52" stroke-width="2"')+dot(0,7,8,'#fffdf1','stroke="#d0aaa4" stroke-width="1.6"')+def('clam',use('shell')),1.72,10)+use('starfish',78,14,.73,-20),
  use('bush',-81,-24)+use('flowers',39,-33,1.1)+at(-42,-3,cl('palm',use('palm',0,0,.89,-21)))+at(26,-17,cl('palm',use('palm',0,0,1.04,3)))+use('fleur',-20,26)+use('fleur',-84,9,.76)
 ][i];
 const sandTrail=p('M-6 -17Q10 -3 50 0T101 39L81 56Q66 22 34 19T-6 -17Z','#f6e5b8','opacity=".91"');
 const body=use('islet')+(right?sandTrail:flip(sandTrail))+def('land'+i,art);
 const pier=at(right?79:-79,43,right?use('dock'):flip(use('dock')),.92,0);
 return at(x,y,btn('isle'+i,names[i],body+pier+area(-151,-93,302,156,70)),k)
}
function corners(){
 const north='M837 -30Q864 43 956 50Q1064 51 1070 92Q1078 144 1189 129Q1289 118 1323 140Q1388 170 1460 139Q1560 103 1634 172q90 55 180 3t480 7h2000V-40Z';
 const south='M1124 932Q1198 847 1333 842Q1418 835 1471 799Q1523 752 1630 770q105 9 178 23t450 -10h2000V940Z';
 function shore(d,delta){
  return p(d,'#ddf3df',`transform="translate(0 ${delta*2.25})" opacity=".4"`)+p(d,'#c5eee6',`transform="translate(0 ${delta*1.32})" opacity=".8"`)+p(d,'#fffefa',`transform="translate(0 ${delta*.72})" opacity=".73"`)+draw(p(d,'#fff0cf'),2,'#e7ce9e')+p(d,fill('texture'))
 }
 return shore(north,20)+at(0,H-900,shore(south,-22)+use('shell',1313,884,.65,-12)+use('starfish',1550,840,.8,18))+
 seq(9,j=>ellipse(908+j*17,22+j*4,2+j%3,1.7,'#d3ab79','opacity=".6"'))+use('shell',1087,69,.59,15)
}
function ocean(){
 const bottom=H-900;
 const waves=[[38,256,1],[400,277,1.2],[912,138,.94],[338,354,.71],[722,463,.8],[56,632,.89],[1112,310,.84],[1320,408,.69],[1364,747,.94],[937,675,.77],[562,525,.79],[331,855,.75],[1132,822,1.16],[660,169,.69]];
 const water=rect(-x0,-20,W,H+40,0,fill('sea'))+
 seq(19,j=>ellipse((j*643)%1700-50,screenY((j*269)%943),166+j%3*47,55+j%4*17,j%2?'#66bfd0':'#ecfff0',`opacity=".${j%2?'07':'12'}"`))+
 rect(-x0,0,W,H,0,fill('texture'))+
 seq(10,i=>at(181+i*144,screenY(196+(i*173)%541),use('bubble',0,0,.27)+use('bubble',8,-8,.17)))+
 waves.map(([x,y,k])=>at(x,screenY(y),cl('tide',use('wave',0,0,k)))).join('');
 const decor=(key,s,x,y,c,size=1,rot=0)=>at(x,y,btn(key,s,def('move'+key,c)+area(-44,-42,88,84,41)),size,rot);
 return water+corners()+decor('star0','海星',1139,83,use('starfish'),1.08,20)+decor('star1','海星',424,screenY(327),use('starfish'),1.14,-16)+
 decor('turtle0','小海龜',119,screenY(611),cl('bob',use('turtle')),.92,-13)+
 decor('turtle1','小海龜',1501,H-68,cl('bob',flip(use('turtle'))),.91,19)+
 decor('crab','小螃蟹',1403,H-34,use('crab'),.78)
}
/* Harbor controls */
let level=levels[mode],t=0,start=0,targets=[],docked=0,errors=0,aid=false,muted=false,finished=false;
let active=null,hold=null,holdRAF=0,resetAlarm=0,preview=null,snap=null,coast=null;
let speed=0,previous=0,raf=0,lastSwish=0,winTime=-1,previousMark='',previousMsg='',lastCaption='';
let msg=null,messageUntil=0,particles=[],wake=[],firstTrip=true,nearId=-1,lastWake=0;
const isMoving=()=>!!active;
const goal=()=>targets[docked];
function progress(){
 const count=targets.length,span=146+count*42;
 return at(247,182,rect(-span/2, -24,span,54,25,'#82684a','opacity=".2"')+
 draw(rect(-span/2,-26,span,49,23,fill('wood'))+rect(-span/2,-26,span,49,23,fill('woodgrain'),no)+hi('M'+(-span/2+18)+' -20h'+(span-36),2.6),2.6,'#997049')+
 text(-span/2+68,8,level.label+' '+docked+'/'+count,26)+
 seq(count,i=>at(-span/2+149+42*i,-2,i<docked?cl('pop earned',use('star',0,0,.78)):draw(p(starD,'#bb8b5f','transform="scale(.78)"'),2.3,'#875c3e'))))
}
function ribbon(){
 const tails='M65 45 3 71 29 100 14 147Q48 130 90 128L84 58M389 45 451 71 425 100 440 147Q406 130 364 128L370 58';
 const front='M45 38Q227 -15 409 38Q418 41 416 53L403 112Q401 123 392 120Q227 78 62 120Q51 124 50 112L38 52Q36 41 45 38Z';
 return at(21,18,draw(p(tails,'#dcb987','transform="translate(0 5)" opacity=".4"')+p(tails,fill('silk'))+p('M54 119 90 128 84 100M400 119 364 128 370 100','#ce9b6e')+p(front,fill('silk'))+
 l('M49 47Q227 -5 405 47M61 111Q227 68 393 111','#dcaf74',1.7,'stroke-dasharray="5 6"'),3,'#966a43')+
 '<path d="M46 97Q227 47 408 97" fill="none" id="titleArc"/><text font-weight="900" letter-spacing="3" font-size="49" fill="#674227" stroke="#674227" stroke-width="1"><textPath href="#titleArc" xlink:href="#titleArc" startOffset="50%" text-anchor="middle">小海豚停泊站</textPath></text>')
}
function smallButton(id,x,title,icon){
 const isReset=id==='reset',r=isReset?54:41,y=isReset?91:80;
 return at(x,y,btn(id,isReset?'按住零點八秒重置':title,cl('press',
 dot(0,6,r,'#ad805b','opacity=".24"')+draw(dot(0,0,r,isReset?fill('salmon'):fill('silk'))+hi(isReset?'M-41 -16Q-30 -45 4 -45':'M-31 -10Q-23 -32 4 -33',4.3),3,isReset?'#c16c52':'#b9916b')+
 icon)+(isReset?`<circle id="ring" r="59" cx="0" cy="0" transform="rotate(-90)" fill="none" stroke="#e06745" stroke-width="7.5" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>`:text(0,68,title,22))+
 area(-r-6,-r-5,2*r+12,isReset?121:120,r)))
}
function hud(){
 const toggles=at(791,72,rect(-90,-32,180,76,38,'#548895','opacity=".24"')+draw(rect(-90,-38,180,76,38,fill('silk')),3,'#be966f')+
 at(0,0,btn('diffPlaque','目前難度'+levels[mode].label+'，點一下選擇難度',cl('press',draw(rect(-70,-29,140,58,28,fill('sun')),2.4,'#d09b49')+text(0,10,levels[mode].label,28))+area(-78,-34,156,68,32))));
 const sound=p('M-21 -8H-12L0 -19V19L-12 8H-21Z','#9d6e42','stroke="#9d6e42" stroke-width="3" stroke-linejoin="round"')+l(muted?'M10 -7 22 7M22 -7 10 7':'M8 -10Q18 0 8 10M16 -16Q31 0 16 16','#9d6e42',4.3);
 const question=l('M-12 -12C-11 -30 25 -23 12 -6Q1 2 0 8','#9c6b42',6.8)+dot(0,19,4.2,'#9c6b42');
 return ribbon()+def('stars',progress())+toggles+smallButton('audio',1236,muted?'靜音':'音效',sound)+smallButton('hint',1350,'提示',question)+
 smallButton('reset',1496,'重置',text(0,-3,'重置',27,'#6f3a29')+text(0,23,'按住 0.8 秒',16.6,'#6f3a29'))
}
function guide(){
 const balloon=draw(p('M-83 -66H84Q124 -66 124 -24V22Q124 64 88 64H-59L-100 85 -91 62Q-119 54 -119 24V-24Q-119 -66 -83 -66Z',cream),3,'#b18b66');
 return at(117,H-92,btn('otter','水獺船長，重播提示',def('cheer',cl('breath',use('otter')))+area(-82,-118,163,205,53)),1.03)+
 at(316,H-185,balloon+def('words',''))
}
function restingWords(){
 if(finished)return ['全部停靠成功！','一起再玩一次吧！'];
 if(msg)return msg;
 if(preview)return [level.amount>1?'記住發光的順序，':'記住發光的島嶼，','按住前進，','放開停靠喔！'];
 if(aid)return ['跟著金色箭頭，','到'+names[goal()]+'停靠！'];
 if(isMoving()&&nearId>=0)return ['靠近碼頭了！','放開就能停靠。'];
 if(isMoving())return ['跟著虛線往前游，','到碼頭就放開！'];
 if(docked)return ['還有 '+(targets.length-docked)+' 站，','按住繼續前進！'];
 return ['按住前進，','到碼頭放開。','忘了就點提示喔！']
}
function words(){
 const a=restingWords(),s=a.join('');if(s===previousMsg)return;previousMsg=s;
 $('words').innerHTML=a.map((z,i)=>text(2,8+(i-(a.length-1)/2)*34,z,z.length>9?21:23.2)).join('');
 $('live').textContent=s+' 已停靠 '+docked+' 站。'
}
function say(a,ms=1650){msg=a;messageUntil=clock()+ms;words()}
function panel(){
 const h=H-86;
 const label=rect(-107,-115,214,56,26,'#fff8e3','fill-opacity=".96" stroke="#c6a477" stroke-width="2.6"')+text(0,-83,'已停靠 '+docked+'/'+targets.length+' 站',24,ink,'id="total"');
 const card=rect(-273,-67,546,155,70,'#66969f','opacity=".28"')+rect(-273,-75,546,154,70,'#fff9df','opacity=".86"');
 const core=draw(rect(-251,-55,502,121,60,'#c58a4e')+rect(-251,-62,502,120,60,fill('button'),'id="buttonFace"')+hi('M-231 -17Q-217 -51 -187 -51H184',5),3.7,'#b18050');
 const content=btn('go',finished?'再玩一次':'長按前進，放開停靠',cl('press',core+use('dBody',-178,-2,.377,-9)+def('caption',''))+area(-261,-69,522,141,67),'aria-pressed="false"');
 return at(800,h,card+label+content+def('pointer',at(211,15,cl('nudge',use('hand',0,0,.89)))))
}
function caption(){
 const reached=nearId>=0&&(aid||mode===0)&&nearId===goal();
 const s=finished?'再玩一次':snap?'正在停靠…':isMoving()?(reached?'現在放開！':'放開停靠'):'長按前進 / 放開停靠';
 if(s===lastCaption)return;
 lastCaption=s;$('caption').innerHTML=text(36,11,s,s.length>7?35:39);
 attr($('buttonFace'),'fill',reached?fill('sun'):isMoving()?'#ffe3a1':fill('button'));
 attr($('pointer'),'opacity',firstTrip&&!finished&&!isMoving()?1:0)
}
function markers(){
 const active=preview?targets[preview.step]:aid?goal():-1;
 const sig=[active,docked,nearId,preview?.step,finished].join('/');
 if(sig===previousMark)return;previousMark=sig;
 let a='',halo='';
 for(let i of level.isles){
  const q=route.ports[i],isLit=i===active,checked=targets.slice(0,docked).includes(i),near=nearId===i;
  const land=islandPos(i);
  const ring=ellipse(0,0,64,34,'#ecffff',`fill-opacity="${isLit?.48:.13}" stroke="${near?'#fffdf2':'#e3ffff'}" stroke-width="${near?5:2.8}" stroke-opacity=".92" stroke-dasharray="8 8"`);
  let c=ring;
  if(isLit){
   halo+=at(land.x,land.y-20,cl('pulse',ellipse(0,0,202,133,fill('glow'),'opacity=".61"')));
   const tilt=i===0||i===4?1:-1;
   c+=cl('pulse',ellipse(0,-3,114,82,fill('glow')))+g(p(silhouette,'#fffbdf','stroke="#fffdeb" stroke-width="10" opacity=".82"')+p(silhouette,'#fffbeb','fill-opacity=".84" stroke="#b48650" stroke-width="3.6" stroke-dasharray="7 6" stroke-linecap="round"'),`transform="translate(0 -8) scale(${tilt*.76} .76)"`)+
    at(64,-42,cl('spark',use('spark')))+at(-74,-31,cl('spark',use('spark',0,0,.8)))+
    at(-56,-62,cl('pop',draw(dot(0,0,22,fill('sun')),2.5,'#bb873f')+text(0,9,String(preview?preview.step+1:docked+1),26)))
  }
  if(checked)c+=at(0,-49,use('check',0,0,1.07));
  a+=at(q.x,q.y,c)
 }
 $('stations').innerHTML=halo+a;words();caption()
}
function routeArt(){
 const arrows=seq(10,j=>{
  const z=(j+.5)/10,near=nearest(z);
  if(near.gap<92)return '';
  const v=position(z);return at(v.x,v.y,l('M-14 -10 0 0 -14 10','#508ea8',5,'opacity=".84"'),1,heading(z))
 });
 return l(route.d,'#548da6',5.7,'stroke-dasharray="12 16" opacity=".88" id="route"')+arrows
}
function scenic(){
 const a=at(924,screenY(501),use('starfish',-64,12,.82,-30)+use('shell',5,-14,.95,14)+use('starfish',48,-25,.59));
 const b=at(1430,screenY(259),cl('bob',use('turtle',0,0,.97,-10)+use('turtle',-87,21,.64)));
 return a+b
}
function render(){
 $('ocean').innerHTML=ocean();
 $('islands').innerHTML=level.isles.map(island).join('')+(mode===0?scenic():'');
 $('course').innerHTML=routeArt();
 $('controls').innerHTML=hud();$('guide').innerHTML=guide();$('controlBar').innerHTML=panel();
 previousMsg=previousMark=lastCaption='';markers();words();caption()
}
/* Audio */
let ctx,bus,noise;
function unlock(){
 try{
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   ctx=new AC();bus=ctx.createGain();bus.gain.value=muted?0:.45;bus.connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch(e){ctx=null}
}
function tone(freq,delay=0,duration=.31,vol=.21,end=freq){
 if(!ctx||muted)return;
 const o=ctx.createOscillator(),v=ctx.createGain(),a=ctx.currentTime+delay;
 o.frequency.setValueAtTime(freq,a);o.frequency.exponentialRampToValueAtTime(end,a+duration);
 v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(vol,a+.017);
 v.gain.exponentialRampToValueAtTime(.0001,a+duration);
 o.connect(v);v.connect(bus);o.start(a);o.stop(a+duration+.015)
}
function swish(loud=false){
 if(!ctx||muted||!noise)return;
 const a=ctx.currentTime,n=ctx.createBufferSource(),v=ctx.createGain(),f=ctx.createBiquadFilter();
 n.buffer=noise;f.type='bandpass';f.frequency.setValueAtTime(loud?1640:690,a);f.frequency.exponentialRampToValueAtTime(390,a+.38);
 v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(loud?.2:.071,a+(loud?.024:.11));v.gain.exponentialRampToValueAtTime(.0001,a+.47);
 n.connect(f);f.connect(v);v.connect(bus);n.start(a)
}
function bell(i){
 const a=[523.25,659.25,784][i%3];tone(a,0,.56,.22);tone(a*2,.012,.36,.044)
}
function ding(){
 swish(true);[523.25,659.25,784].forEach((n,i)=>tone(n,i*.115,.46));
 tone(750,.49,.18,.112,1560);tone(1030,.66,.14,.089,1330)
}
function celebrate(){
 [784,988,1047,784,880,1047,1319,1175,1047].forEach((n,j)=>{
 const a=.93+[0,.2,.3,.6,.9,1.1,1.2,1.5,1.8][j];tone(n,a,j===8?.78:.39,.156);if(j%3===0||j===8)tone(n/2,a,.47,.11)
 })
}
function animate(id,key){
 const node=$(id);if(!node)return;
 node.classList.remove(key);node.getBoundingClientRect();node.classList.add(key)
}
function burst(q,n,type='bubble'){
 for(let i=0;i<n;i++)particles.push({birth:clock(),x:q.x,y:q.y,dx:(Math.random()-.5)*(type==='bubble'?129:244),dy:55+Math.random()*111,life:640+Math.random()*690,k:.28+Math.random()*.58,type});
 if(particles.length>84)particles.splice(0,particles.length-84)
}
function spray(now){
 const q=position(t);
 if(active&&now-lastWake>79){
  lastWake=now;
  const a=position(t-65/route.length);
  wake.push({x:a.x+Math.random()*19-9,y:a.y+Math.random()*22-5,birth:now,k:.26+Math.random()*.32})
 }
 if(wake.length||particles.length||$('trail').firstChild){
  wake=wake.filter(b=>now-b.birth<790);
  particles=particles.filter(b=>now-b.birth<b.life);
  const e=wake.map(b=>{
   const u=(now-b.birth)/790;
   return use('bubble',b.x,b.y-27*u,b.k*(1-u*u))
  }).join('');
  $('trail').innerHTML=e+particles.map(b=>{
   const u=cap((now-b.birth)/b.life),bubble=b.type==='bubble';
   return use(b.type,b.x+b.dx*u,b.y-b.dy*(bubble?u:3*u*(1-u)),b.k*(1-u**3),bubble?0:u*130)
  }).join('')
 }
 const elapsed=now-winTime;
 if(winTime>=0&&elapsed<2850){
  const u=cap(elapsed/1580),b=Math.sin(u*Math.PI);
  const palette=['#ff9677','#ffc261','#ffed84','#8ad5ab','#83c6ee','#bdacec'];
  const arc=seq(6,i=>l('M0 -24 Q'+(60+i*5)+' '+(-105-14*i)+' '+(150+9*i)+' 1',palette[5-i],8));
  $('effects').innerHTML=at(q.x,q.y,g(arc+use('spark',116,-80,.96)+use('spark',163,-45,.58),'transform="scale('+(q.x>1020?-1:1)+' 1)"'),b);
  $('shower').innerHTML=seq(54,i=>{
   const v=(elapsed-(i*129)%755)/(1450+(i*181)%624);if(v<=0||v>=1)return '';
   return at((i*673)%1600+42*Math.sin(v*8+i),v*(H+50)-25,i%6===0?use('star',0,0,.5):rect(-5,-9,10,18,4,palette[i%6]),Math.min(1,(1-v)*5),i*55+v*460)
  })
 }else if(winTime>=0){winTime=-1;$('effects').innerHTML=$('shower').innerHTML=''}
}
function helpRoute(now){
 if(!aid||finished){if($('assist').firstChild)$('assist').innerHTML='';return}
 const remaining=mod(portT(goal())-t,1)*route.length;
 let arr='';
 for(let d=60+(now*.078)%86;d<remaining-32;d+=86){
  const z=t+d/route.length,q=position(z);
  arr+=at(q.x,q.y,l('M-12 -10 0 0 -12 10','#fffcdd',13)+l('M-12 -10 0 0 -12 10','#efae36',7),1,heading(z))
 }
 $('assist').innerHTML=arr
}
function paint(now){
 const q=position(t),deg=heading(t),jump=winTime<0?0:Math.sin(Math.PI*cap((now-winTime)/910));
 const bob=3.5*Math.sin(now/(active?149:371));
 const side=Math.cos(deg*Math.PI/180);
 attr($('dolphin'),'transform','translate('+q.x+' '+(q.y+bob-jump*83)+') rotate('+(deg-jump*13)+') scale(.96 '+(side<0?-.96:.96)+')');
 if(!$('glimmer').firstChild)$('glimmer').innerHTML=ellipse(0,0,70,11,'#418ea0','opacity=".20"')+def('wakeLine',l('M-92 -3Q-59 12 -33 6T18 6T76 0M-53 19Q-34 23 -18 17','#f4ffff',3,'opacity=".77"'));
 move($('glimmer'),q.x,q.y+31);move($('wakeLine'),0,0,.91,deg);
 const m=nearest(t);nearId=m.gap<=TOL?m.index:-1;
 markers();caption();words();spray(now);helpRoute(now)
}
function hint(){
 if(finished)return;
 msg=null;preview={step:docked,from:docked,time:clock(),duration:level.preview};
 bell(docked);previousMark='';markers();animate('cheer','jump')
}
function showSequence(now){
 if(!preview)return;
 const step=preview.from+Math.floor(Math.max(0,now-preview.time)*(targets.length-preview.from)/preview.duration);
 if(step>=targets.length)preview=null;
 else if(step!==preview.step){preview.step=step;bell(step)}
}
function setGo(on){
 const b=game.querySelector('[data-key="go"]');attr(b,'aria-pressed',on);
 b.classList.toggle('down',on);$('swimmer').classList.toggle('fast',on);
 lastCaption='';caption()
}
function arrive(index){
 docked++;errors=0;aid=false;preview=null;msg=null;finished=docked===targets.length;
 ding();const q=position(t);burst(q,13);burst(q,9,'spark');
 animate('cheer','jump');animate('land'+index,'jump');
 if(finished){
  winTime=clock();celebrate();burst(q,17,'star');
  animate('movecrab','scuttle');animate('moveturtle1','paddle');animate('wingMove','flap');animate('bird','jump')
 }else say(['停對了，真棒！','繼續找下一站。'],1630);
 $('stars').innerHTML=progress();$('controlBar').innerHTML=panel();
 lastCaption=previousMark='';markers()
}
function startSwim(id){
 if(active||hold||snap)return;
 if(finished){newRound(mode);return}
 active={id};coast=null;msg=null;firstTrip=false;speed=0;previous=clock();lastSwish=-1000;
 setGo(true);words()
}
function release(){
 if(!active)return;
 const now=clock(),v=speed;active=null;speed=0;setGo(false);
 const z=mod(t+v*.105/route.length,1),here=nearest(t),later=nearest(z);
 const m=here.gap<=TOL?here:later;
 if(m.gap<=TOL&&m.index===goal()){
  snap={from:t,delta:mod(portT(m.index)-t+.5,1)-.5,time:now,index:m.index};
  caption();return
 }
 coast={from:t,delta:v*.105/route.length,time:now};
 if(m.gap<=TOL){
  errors++;if(errors>=2){aid=true;preview=null}
  tone(336,0,.28,.16,137);animate('wiggle','shake');burst(position(t),11);
  if(aid)say(['看金色箭頭，','去'+names[goal()]+'吧！'],1650);
  else say(['換個碼頭試試！','點提示再看一次。'])
 }else{tone(371,0,.18,.10,526);burst(position(t),4);say(['還沒到碼頭喔！','按住繼續游。'])}
}
function frame(now){
 const dt=cap((now-previous)/1000,0,.065);previous=now;
 if(msg&&now>=messageUntil)msg=null;showSequence(now);
 if(active){
  speed=Math.min(level.speed,speed+dt*level.speed*6);t=mod(t+dt*speed/route.length,1);
  if(now-lastSwish>568){swish();lastSwish=now}
 }else if(snap){
  const u=cap((now-snap.time)/365);
  t=mod(snap.from+snap.delta*(u*u*(3-2*u)),1);
  if(u>=1){const i=snap.index;snap=null;t=portT(i);arrive(i)}
 }else if(coast){
  const u=cap((now-coast.time)/210);
  t=mod(coast.from+coast.delta*(2*u-u*u),1);if(u>=1)coast=null
 }
 paint(now);raf=requestAnimationFrame(frame)
}
function clearReset(){
 if(resetAlarm)clearTimeout(resetAlarm);
 if(holdRAF)cancelAnimationFrame(holdRAF);
 hold=null;holdRAF=resetAlarm=0;
 if($('ring'))attr($('ring'),'stroke-dashoffset',C)
}
function beginReset(id){
 if(active||hold)return;
 hold={id,time:clock()};
 function run(){
  if(!hold)return;
  const elapsed=clock()-hold.time;
  if(elapsed>=RESET){newRound(mode);return}
  attr($('ring'),'stroke-dashoffset',C*(1-elapsed/RESET));
  holdRAF=requestAnimationFrame(run)
 }
 run();
 resetAlarm=setTimeout(()=>{if(hold&&clock()-hold.time>=RESET)newRound(mode)},RESET)
}
function newRound(i,welcome=false){
 clearReset();active=coast=snap=preview=msg=null;finished=aid=false;mode=i;level=levels[mode];
 errors=docked=speed=0;winTime=-1;particles=[];wake=[];nearId=-1;
 for(const k of ['shower','effects','trail','assist'])$(k).innerHTML='';
 $('swimmer').classList.remove('fast');

 if(welcome){start=.077;targets=[1,3]}
 else{
  let choices=level.isles.slice();
  const first=pick(choices.filter(n=>n!==targets[0]));
  choices.splice(choices.indexOf(first),1);
  targets=[first];
  while(targets.length<level.amount)targets.push(choices.splice(Math.floor(Math.random()*choices.length),1)[0]);
  targets.sort((a,b)=>mod(a-first,5)-mod(b-first,5));
  // Vary approach distance without beginning inside a berth.
  const back=mode===0?1:mode===1?pick([1,1,2]):pick([1,2,3]);
  const next=mod(first-back+1,5),prev=mod(next-1,5);
  const gap=mod(portT(next)-portT(prev),1);
  start=mod(portT(next)-gap*(.49+Math.random()*.07),1)
 }
 t=start;previous=clock();render();hint();paint(previous)
}
function size(){
 const w=game.clientWidth||1600,h=game.clientHeight||900;
 H=cap(Math.round(1600*h/w),900,1200);
 W=Math.max(1600,Math.round(w/h*H));x0=(W-1600)/2;
 attr(game,'viewBox',[-x0,0,W,H].join(' '));
 route=buildRoute()
}
function pauseInput(){
 if(active){active=null;speed=0;setGo(false)}
 clearReset()
}
function resize(){
 pauseInput();
 const prev=route.length;
 function remap(z){
  const d=mod(z,1)*prev;
  let n=0;while(n<4&&route.ports[n+1].s<d)n++;
  const a=route.ports[n].s,b=n===4?prev:route.ports[n+1].s;
  return [n,(d-a)/(b-a)]
 }
 const old=remap(t),init=remap(start);size();
 function restore([n,k]){const a=portT(n),b=n===4?1:portT(n+1);return mod(a+k*(b-a),1)}
 t=restore(old);start=restore(init);coast=null;
 if(snap){snap.from=t;snap.time=clock();snap.delta=mod(portT(snap.index)-t+.5,1)-.5}
 render();paint(clock())
}
let capturedId=null;
const keyFor=e=>e.target.closest?.('[data-key]')?.getAttribute('data-key');
function tap(key,e){
 if(hold)return;
 if(key==='audio'){
  muted=!muted;if(bus)bus.gain.setTargetAtTime(muted?0:.45,ctx.currentTime,.015);
  $('controls').innerHTML=hud();if(!muted)bell(0);return
 }
 if(key==='otter'||key==='hint'){if(finished)animate('cheer','jump');else hint();return}
 if(key==='diffPlaque'||key?.startsWith('mode')){
  window.KPBDiffPicker?.open();return
 }
 if(key==='go'||key==='reset')return;
 let q;
 if(key?.startsWith('isle')){
  const i=Number(key.slice(-1));q=islandPos(i);
  animate('land'+i,'jump');
  if(i===1)animate('wingMove','flap');
  if(i===3)animate('clam','openShell');
  burst(q,5,'spark')
 }else{
  if(key)animate('move'+key,key==='crab'?'scuttle':key.startsWith('turtle')?'paddle':'jump');
  const v=game.createSVGPoint(),m=game.getScreenCTM();if(!m)return;
  v.x=e.clientX;v.y=e.clientY;q=v.matrixTransform(m.inverse());burst(q,key?8:5)
 }
 tone(410,0,.17,.105,813);tone(540,.083,.21,.07,977)
}
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 capturedId=null;unlock();
 const key=keyFor(e);
 if(key!=='go'&&key!=='reset')return;
 e.preventDefault();if(active||hold)return;
 capturedId=e.pointerId;
 try{game.setPointerCapture(e.pointerId)}catch(_){}
 if(key==='go')startSwim(e.pointerId);else beginReset(e.pointerId)
});
game.addEventListener('click',e=>{
 if(e.button!==0||e.target===game&&capturedId!==null)return;
 tap(keyFor(e),e)
});
function endPointer(e){
 if(hold?.id===e.pointerId){
  if(e.type==='pointerup'&&clock()-hold.time>=RESET)newRound(mode);else clearReset()
 }
 if(active?.id===e.pointerId){
  if(e.type==='pointercancel')pauseInput();else release()
 }
}
game.addEventListener('pointermove',e=>{
 const key=active?.id===e.pointerId?'go':hold?.id===e.pointerId?'reset':null;
 if(!key)return;
 const box=game.querySelector('[data-key="'+key+'"]').getBoundingClientRect();
 if(e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom)endPointer(e)
});
for(const k of ['pointerup','pointercancel','pointerleave','lostpointercapture'])game.addEventListener(k,endPointer);
window.addEventListener('pointerup',endPointer);
window.addEventListener('pointercancel',endPointer);
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||!(e.code==='Space'||e.key===' '||e.key==='Enter'))return;
 e.preventDefault();if(e.repeat)return;unlock();
 const key=keyFor(e),id=e.key==='Enter'?'enter':'space';
 if(id==='space'||!key||key==='go'){startSwim(id);return}
 if(key==='reset')beginReset(id);
 else{const b=e.target.getBoundingClientRect();tap(key,{clientX:b.left+b.width/2,clientY:b.top+b.height/2})}
});
window.addEventListener('keyup',e=>{
 const id=e.key==='Enter'?'enter':e.code==='Space'||e.key===' '?'space':null;
 if(id&&active?.id===id){e.preventDefault();release()}
 if(id&&hold?.id===id)clearReset()
});
window.addEventListener('blur',pauseInput);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pauseInput();
 else{previous=clock();if(preview)hint()}
});
window.addEventListener('resize',resize);
window.SELF_CHECK=()=>({
 uniqueTargets:new Set(targets).size===targets.length&&targets.length===level.amount,
 startNotTarget:dist(position(start),route.ports[targets[0]])>TOL,
 dockTolerance:TOL>=VISUAL*1.2,
 resetRingIdle:!hold&&Number($('ring').getAttribute('stroke-dashoffset'))===C,
 starSync:$('stars').querySelectorAll('.earned').length===docked
});
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);newRound(i)}});
size();newRound(readDiff(),true);raf=requestAnimationFrame(frame);
})();
