'use strict';
const $=s=>document.querySelector(s), game=$('#game'), tray=$('#tray'), crates=$('#crates');
let scale;
function fit(){scale=Math.min($('#viewport').clientWidth/1600,$('#viewport').clientHeight/900);game.style.transform='translate(-50%,-50%) scale('+scale+')';game.style.visibility='visible'}
window.addEventListener('resize',fit);
window.addEventListener('contextmenu',e=>e.preventDefault());
const ink='#684129',cream='#fff1d0',white='#fffaf0',red='#ed7359',blue='#7abed8',gold='#ffcf58',green='#8bc680',brown='#b97a42',pink='#f59993',deep='#514639';
const svg=(content,view='0 0 120 120',cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="${view}" fill="none" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;
const p=(d,f='none',s,w)=>`<path d="${d}" fill="${f}"${s?' stroke="'+s+'"':''}${w?' stroke-width="'+w+'"':''}/>`;
const e=(x,y,rx,ry,f,s,w)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${s?' stroke="'+s+'"':''}${w?' stroke-width="'+w+'"':''}/>`;
const c=(x,y,r,f,s,w)=>e(x,y,r,r,f,s,w);
const r=(x,y,a,b,t,f,s,w)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${t}" fill="${f}"${s?' stroke="'+s+'"':''}${w?' stroke-width="'+w+'"':''}/>`;
const g=(d,transform='',s=ink,w=2.6)=>`<g transform="${transform}" stroke="${s}" stroke-width="${w}">${d}</g>`;
const line=(d,s=ink,w=2.5)=>p(d,'none',s,w), light=(d,w=3.8)=>line(d,'#ffffffac',w), dot=(x,y,t=2.7,f=ink)=>c(x,y,t,f,'none');
const eye=(x,y,z=4)=>dot(x,y,z,deep)+dot(x-1,y-1,z*.32,white);
const face=(x,y,dx=13)=>eye(x-dx,y)+eye(x+dx,y)+line(`M${x-4} ${y+4}q4 6 8 0`,ink,2)+[-1,1].map(i=>e(x+i*(dx+4),y+6,4,2.5,'#fa9881','none')).join('');
const starPath=(x,y,a,b=a*.54)=>Array.from({length:10},(_,i)=>{let t=Math.PI*i/5,u=i%2?b:a;return(i?'L':'M')+(x+Math.sin(t)*u)+' '+(y-Math.cos(t)*u)}).join('')+'Z';
const sparkle=(x,y,z)=>g(p('M0 -12Q1 -2 10 0Q1 1 0 12Q-1 2 -10 0Q-1 -1 0 -12','#fff4a7','#e8ab36',1.2),`translate(${x} ${y}) scale(${z})`);
const grad=(name,a,b,rot=false)=>`<linearGradient id="${name}" x2="${rot?1:0}" y2="${rot?0:1}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const fill=id=>'url(#'+id+')';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
// A die-cut outline on the shared illustrations, with a warm wooden edge.
game.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute"><defs>
${grad('maple','#f9d69c','#e6ae72')+grad('tabletop','#fbe7bd','#f3cf96')+grad('shelf','#e9bb81','#f8d5a2')+grad('boxInside','#b87e4e','#deab74')+grad('fur','#c39b73','#9e7656')+grad('denim','#70acc4','#487e9c')+grad('carmine','#ff9480','#e65944')+grad('sky','#bce9ef','#6db6d7')+grad('honey','#ffe289','#f4ac37')}
<filter id="die" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
<feMorphology in="SourceAlpha" operator="dilate" radius="4.8" result="wide"/><feGaussianBlur in="wide" stdDeviation="1.4" result="blur"/>
<feComponentTransfer in="blur" result="edge"><feFuncA type="linear" slope="5" intercept="-0.65"/></feComponentTransfer>
<feFlood flood-color="#986038"/><feComposite in2="edge" operator="in" result="wood"/>
<feComponentTransfer in="blur" result="paper"><feFuncA type="linear" slope="5" intercept="-3"/></feComponentTransfer>
<feFlood flood-color="#fff1d4"/><feComposite in2="paper" operator="in" result="cut"/>
<feMerge><feMergeNode in="wood"/><feMergeNode in="cut"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs></svg>`);
const wheel=(x,y,a=12)=>c(x,y,a,'#594d45')+c(x,y,a*.52,'#d3cac0',ink,1.8)+dot(x-1,y-1,2,white);
const art={
box:p('M9 33L57 10 111 30V84L63 110 9 86Z','#e9b778')+p('M63 55L111 30V84L63 110Z','#cf9452')+p('M9 33L63 55 111 30 57 10Z','#ffdf9c')+p('M27 24L82 46V65L93 59V40L40 18Z','#db9956')+line('M63 55V110M20 53L36 60',ink,4),
clock:p('M17 37Q-1 16 23 9Q38 5 45 18ZM75 18Q88 0 105 15Q119 28 103 38Z',gold)+line('M60 26V10M52 10H68M36 97L28 110M84 97L92 110',ink,7)+c(60,62,45,red)+c(60,62,37,white)+repeat(12,i=>g(line('M60 29V33'),`rotate(${i*30} 60 62)`))+line('M60 39V62L76 72',ink,5)+c(60,62,3,gold),
palette:p('M64 10C10 8 -11 84 38 79Q49 76 48 91C47 122 108 109 108 57Q106 15 64 10Z','#edbf76')+[[30,55,blue],[45,32,red],[72,30,green],[66,89,'#c196d9']].map(([x,y,f])=>c(x,y,9,f,ink,1.8)).join('')+p('M67 66Q106 0 114 8T79 76Z','#906042')+p('M75 54L89 65 79 76 67 66Z','#d6dbd7')+p('M67 66Q55 64 52 83Q75 86 79 76Z',white),
bird:p('M37 66Q7 55 10 65L16 72Q5 76 14 82L38 86',blue)+line('M53 90L48 103M43 102L53 104M67 90L63 104M58 103L68 105',brown,3.5)+p('M89 44L112 49 93 59Z',gold)+p('M25 69Q38 72 50 49C55 16 92 19 98 43Q104 81 72 92Q41 101 25 69Z',fill('sky'))+p('M39 85Q71 86 76 57Q82 48 97 50Q93 103 39 85',white,'none')+p('M64 67C48 71 23 38 30 32Q34 26 47 39Q46 22 56 32Q72 49 64 67Z','#72afcf')+p('M67 65Q54 53 26 50Q19 56 33 63Q21 65 36 71Q35 80 56 79Q66 77 67 65Z','#87cde0')+light('M36 56Q47 59 51 63')+eye(85,43)+e(80,52,5,3,pink,'none'),
balloon:line('M43 77L48 98M77 77L72 98M60 77V98',ink,3)+p('M46 85C40 71 19 63 19 40C19 -3 101 -3 101 40C101 63 79 72 74 85Z',fill('carmine'))+p('M60 9Q16 32 51 84H68Q35 41 60 9M60 9Q103 31 73 83L65 84Q89 30 60 9', '#ffe08a',ink,1.6)+r(44,80,32,8,3,'#e8a960')+p('M45 94H75L72 111H48Z',brown)+r(43,92,34,6,2,'#edbd71')+light('M30 31Q32 24 42 19',4),
plane:p('M45 51L76 15Q83 10 94 16L81 48Z','#fff3d6')+p('M23 72L9 33Q11 26 23 30L42 50','#70b5d7')+p('M12 70Q26 53 73 41C91 36 106 48 111 58Q117 73 86 79L33 83Q9 83 12 70Z',white)+p('M15 77Q51 76 109 62L105 71Q61 84 33 81Z',blue,'none')+p('M84 41Q82 58 102 49Q96 42 84 41Z',blue)+p('M108 54Q95 64 104 71Q118 64 108 54Z',gold)+[42,56,70].map((x,i)=>r(x,57-i*3,7,8,2,blue,ink,1.8)).join('')+p('M53 72L31 101Q30 110 50 105L82 79Q83 64 53 72Z',cream)+p('M41 86L35 95 55 99 64 92Z',red,ink,1.5)+p('M26 69L8 84Q14 92 36 75Z','#f6c65d'),
butterfly:line('M58 51Q50 23 44 24M63 52Q68 22 76 24')+dot(44,24,4)+dot(76,24,4)+[0,1].map(i=>g(p('M57 59C27 -4 -9 24 23 67Q-3 97 31 101Q50 103 58 76Z','#f38e87')+p('M56 68Q25 62 21 69C-3 98 36 118 56 75Z','#c095d7')+e(30,46,10,13,gold,'none')+dot(32,83,8,cream),i?'translate(120 0) scale(-1 1)':'')).join('')+e(60,72,8,24,'#926048')+c(60,49,12,gold)+face(60,47,5),
rocket:g(p('M45 85Q30 94 29 107Q46 105 56 91ZM77 85Q94 92 93 107Q75 103 65 90Z',red)+p('M48 84Q45 104 60 114Q75 102 72 84',gold)+p('M42 87Q25 33 60 7Q95 33 78 87Z',white)+p('M39 37Q45 18 60 7Q75 18 81 37Z',red)+r(40,80,40,10,4,red)+c(60,54,14,'#8faba9')+c(60,54,9,blue)+light('M56 52L60 49',2),'rotate(33 60 60)'),
bee:line('M80 47L86 23M91 47L103 31')+dot(86,23,4)+dot(103,31,4)+e(45,35,15,22,'#d4f2f6')+e(64,35,13,19,'#e7faf6')+p('M26 59L7 69 27 75Z',deep)+e(56,68,39,28,fill('honey'))+p('M31 47Q19 66 32 89L46 95Q31 70 45 42ZM57 41Q42 66 59 95L71 93Q57 72 70 43Z',deep,'none')+c(84,61,24,gold)+face(86,61,10)+light('M73 46Q77 42 84 43'),
car:p('M9 78V66Q10 53 27 51L39 32Q46 24 58 24H72Q86 25 95 51Q109 55 111 70V81Q108 86 96 85H18Q8 85 9 78Z',fill('carmine'))+p('M37 51L46 35Q48 32 53 32H61V51ZM68 32H75Q83 33 89 51H68Z','#b6e5ec')+light('M47 46L54 37M74 45L78 40',3)+line('M65 56V78M70 59H77','#a74e36',2)+r(8,65,10,11,4,gold)+r(103,65,8,11,4,'#ffd769')+r(6,76,104,8,4,'#dfd5bb')+wheel(32,82,13)+wheel(87,82,13)+light('M17 60L26 57'),
bus:r(10,22,100,67,13,fill('honey'))+r(11,32,98,30,6,'#bce9ed')+line('M33 32V62M55 32V62M77 32V62M82 62V87')+r(9,75,103,12,4,'#f68d4b')+r(12,66,13,6,2,white)+wheel(32,87)+wheel(86,87)+light('M18 47L26 39M40 47L48 39M62 47L70 39M86 49L96 39'),
bike:c(31,77,21,'#fff7ed')+c(89,77,21,'#fff7ed')+c(31,77,16,'#e2eee0')+c(89,77,16,'#e2eee0')+line('M31 77L47 45L59 77H31M59 77L78 46H47M42 32L47 45M89 77L74 27H62',ink,8)+line('M31 77L47 45L59 77H31M59 77L78 46H47M42 32L47 45M89 77L74 27H62',red,4)+r(29,25,25,9,4,brown)+c(59,77,6,gold)+line('M59 77L64 88H70',ink,4),
fish:p('M83 55Q117 17 108 50L102 62Q123 106 85 75Z','#70b2bf')+p('M38 42Q45 10 76 31L87 47M38 84Q48 112 71 86',blue)+p('M8 63Q50 5 94 63Q55 120 8 63Z',fill('sky'))+p('M8 63Q18 45 38 40Q54 63 38 86Q21 80 8 63Z','#ffda89')+p('M44 63Q75 42 63 68Q59 77 44 63Z','#70b2bf')+eye(28,56,4.6)+line('M15 67Q22 72 26 66')+line('M58 44q7 4 2 9M70 49q9 6 2 11M72 64q7 5 -1 10M98 58l6 -9M98 67l6 9','#508895',2)+dot(32,66,4,pink),
boat:p('M60 9V85H55V9Z',brown)+p('M59 10L87 18 59 27Z',red)+p('M51 27Q20 51 15 75L51 74Z',fill('sky'))+p('M65 28Q86 52 102 73L65 76Z',white)+p('M65 48L81 47 89 58 65 60Z',red,'none')+p('M8 82H112L96 105Q60 112 25 105Z','#64bcca')+p('M8 82H112L107 92H14Z','#f8b24d')+line('M29 100Q59 104 85 100','#a1e0e1',3),
whale:p('M79 65Q93 72 96 56Q78 50 84 30Q98 32 102 42Q106 30 114 32Q119 50 106 57Q103 105 49 99Q6 100 8 67Q10 32 47 35Q71 35 79 65Z',fill('sky'))+p('M10 77Q35 91 94 82Q82 100 42 98Q18 97 10 77',white,'none')+eye(32,65,5)+line('M10 76Q26 84 32 75')+e(40,75,6,3,pink,'none')+p('M53 71Q80 69 67 91Q57 88 53 71','#62a7c8')+line('M44 28Q25 6 22 22M50 28Q62 6 70 18M47 24V11','#61aec9',5),
sub:line('M57 38V21H72',ink,13)+line('M57 38V21H72',gold,8)+r(37,30,40,20,7,'#f7a53d')+p('M29 63L10 47V89L29 76Z',red)+r(20,44,92,51,25,fill('honey'))+[42,66,90].map(x=>c(x,67,10,'#9ce1e7')+light('M'+(x-4)+' 67l4 -4',2)).join('')+line('M37 86H92','#dc8b34',3),
octopus:p('M31 67C6 40 32 15 59 15C95 14 107 47 89 67Q94 81 101 72C113 66 115 88 101 93Q91 97 84 89Q88 106 75 104Q66 103 64 92Q60 110 50 105Q43 104 43 93Q32 105 24 99Q16 94 24 86Q5 92 8 75Q11 66 18 74Q29 83 31 67Z','#f39099')+face(60,56,18)+light('M34 39Q38 28 49 27',5)+dot(57,26,3,cream)+line('M34 79Q31 87 25 86M79 80L84 89M45 82L43 93M62 82L64 92'),
apple:p('M60 36Q29 18 18 48T34 104Q44 111 60 105Q83 116 96 93C121 45 92 20 60 36Z',fill('carmine'))+line('M60 37Q62 18 51 12',ink,6)+p('M60 28Q65 6 91 13Q85 35 60 28Z',green)+light('M28 56Q30 44 41 42',6)+face(61,72,17),
banana:p('M10 73Q65 94 84 34L81 18 95 13 100 31Q115 77 66 96Q34 107 10 80Z',gold)+p('M13 78Q69 94 95 32Q92 91 42 94Z','#edac37','none')+p('M80 18L95 13 98 23 84 28Z',brown)+light('M43 77Q76 70 84 50')+dot(14,78,5,brown),
cake:p('M15 57L74 28Q106 35 106 58V96H15Z','#edac62')+r(15,69,91,13,1,'#ffddd8')+p('M15 55L74 27Q102 32 106 55Q103 71 92 60Q83 79 70 60Q57 74 46 60Q35 76 27 62Q12 70 15 55Z',white)+line('M18 55H103','#c98557',1.8)+c(72,33,15,red)+p('M73 19Q76 7 90 10Q89 21 73 19',green)+light('M64 31L67 27'),
carrot:p('M66 40Q45 -1 73 12L79 30Q87 1 98 13Q105 19 88 35Q117 20 110 42Q101 51 80 49Z',green)+p('M15 101Q33 37 55 29Q77 21 91 49Q98 70 23 108Q12 112 15 101Z','#f9a346')+line('M44 39L55 50M29 65L41 76M79 70L69 59M55 90L48 83','#b4622b',3)+light('M55 35Q65 30 74 39')
};
function pet(type){
 const dog=type==='dog',cat=type==='cat', f=cat?'#f2b367':white;
 const ears=dog?p('M27 30Q6 31 9 59Q12 73 28 61M77 31Q104 28 95 62Q90 73 78 60','#bd7843'):cat?p('M18 49L20 15Q23 9 45 31H61Q84 8 86 16L87 49Z',f)+p('M25 35L26 23 38 32M69 33L80 22 81 36',pink,'none'):p('M32 44Q8 6 28 5Q42 4 48 36M56 37Q65 0 78 7Q94 14 72 45',white)+line('M31 17L39 36M74 18L66 36',pink,6);
 return (dog||cat?line('M80 91Q112 90 102 60',ink,15)+line('M80 91Q112 90 102 60',f,10):c(90,89,10,white))+e(64,86,31,22,f)+e(82,96,13,12,f)+r(36,80,16,30,8,f)+r(57,80,16,30,8,f)+r(32,71,45,12,6,cat?'#62bbcb':red)+c(53,83,5,gold)+ears+e(52,52,35,26,f)+
 (dog?p('M24 35Q42 16 45 43Q46 66 23 57Q15 49 24 35Z','#d79451','none')+p('M26 31Q21 47 12 50Q6 29 26 31M77 31Q100 29 96 53Q83 54 77 31Z','#b57440'):cat?line('M43 29L46 36M53 27V36M63 29L61 35','#b56c32',3):'')+
 e(52,63,18,12,'#fff2dc','none')+eye(35,51,4.4)+eye(68,51,4.4)+e(52,58,5,3.6,dog?deep:'#ae624c','none')+(dog?p('M46 65Q53 83 59 65Z',pink,ink,1.8):'')+line('M43 63Q45 69 52 62Q58 69 62 63',ink,2)+e(29,60,5,3,pink,'none')+e(76,60,5,3,pink,'none')+(cat?line('M28 62L12 60M29 66L15 70M78 62L94 60M77 66L92 70',ink,1.7):'');
}
for(const id of ['cat','dog','rabbit'])art[id]=pet(id);
function sun(x,y,size,f){
 return g(repeat(8,i=>g(line('M0 -28V-36','#d28b2e',5),`rotate(${45*i})`))+c(0,0,22,f,'#b6702e',2.8)+face(0,-1,9),`translate(${x} ${y}) scale(${size})`)
}
const moon=p('M69 13C15 1 0 82 46 101Q82 116 107 70Q57 87 69 13Z','#ffdb6d')+line('M30 60Q36 66 42 60M48 60Q54 66 58 60M41 71Q45 76 50 71',ink,3)+p(starPath(93,33,13),gold)+p(starPath(77,54,7),white);
art.morning=sun(60,69,1.29,'#ffd859')+p('M7 78Q33 68 60 80Q84 68 113 78L107 94Q80 87 60 99Q40 88 13 94Z','#8cc570')+line('M14 101H107','#58885d',4);
art.noon=sun(60,60,1.33,'#ff9f43');art.night=moon;
const child=e(60,46,33,29,'#ffdbaf')+p('M27 49Q15 20 41 16Q46 4 66 12Q102 10 94 49Q84 45 78 30Q69 42 49 39L54 30Q45 42 27 49Z','#895434')+face(60,50,14);
const plate=e(60,82,52,25,white)+e(60,82,43,17,'#f3dbc1',brown,1.5);
const cup=(x,y)=>g(p('M0 0H33L30 34H3Z','#b5e2f1')+p('M2 11Q11 14 20 10L31 11 29 32H4Z','#76c1e4','none')+light('M7 7L9 25',2),`translate(${x} ${y})`);
Object.assign(art,{
 brush:r(29,65,62,41,14,blue)+child+e(60,61,9,6,white,ink,1.6)+line('M54 61H66M60 56V65',brown,1.4)+g(r(1,-3,47,7,3,red)+r(30,-11,17,9,2,white)+dot(35,-11,4,white)+dot(42,-13,5,white),'translate(14 84) rotate(-23)')+e(20,86,8,10,'#ffdbaf')+cup(77,72)+dot(97,50,6,'#dcf8fb')+dot(104,35,4,'#a7e0e8'),
 lunch:plate+e(57,64,37,23,white)+p('M20 61H94Q90 94 57 94Q25 94 20 61Z',red)+p('M27 74Q54 82 89 74',cream)+line('M40 37Q34 32 41 21M55 34Q50 27 57 17','#c0a38b',4)+line('M72 58L99 14M81 60L109 20',ink,5)+c(26,83,10,green)+c(42,89,7,'#79bc61')+e(88,84,14,8,gold),
 bed:r(10,19,100,87,18,'#b08255')+r(16,28,88,51,17,white)+g(child,'translate(5 9) scale(.8)')+line('M35 48Q41 53 47 48M59 48Q65 53 70 48',ink,3)+r(10,60,100,48,11,'#8497d8')+r(9,57,102,12,6,'#cfdbff')+g(moon,'translate(68 3) scale(.42)')+[28,58,89].map(x=>p(starPath(x,87,9),gold,ink,1.5)).join(''),
 school:r(45,12,30,22,8,red)+r(15,50,90,50,12,blue)+r(24,23,72,85,15,fill('sky'))+r(24,23,72,36,13,red)+r(49,46,22,18,4,gold)+r(34,70,52,30,6,cream)+p(starPath(60,84,12),gold)+line('M36 34H70','#fcb6a1',3),
 park:sun(86,27,.56,gold)+e(60,100,53,8,green)+line('M24 34V97M52 36V97M24 54H52M24 70H52M24 86H52',ink,8)+line('M24 34V97M52 36V97M24 54H52M24 70H52M24 86H52',blue,4)+p('M23 28H52Q65 31 70 50Q80 85 106 85V99Q68 105 54 54Q50 43 46 43H23Z',red)+p('M13 31L36 10 63 31Z',gold),
 story:g(moon,'translate(41 -1) scale(.58)')+p('M9 42L59 56 111 42V96L60 110 9 96Z','#79a1d6')+p('M15 36Q36 32 60 51Q82 32 105 36V88Q80 87 60 102Q41 87 15 88Z',cream)+line('M60 52V100M25 70L47 77M25 79L47 86M72 60L96 50M72 71L96 61M72 82L96 72',brown,2.5)+p(starPath(36,57,11),gold),
 breakfast:plate+g(p('M19 24Q5 3 47 1Q88 4 74 24V64H19Z','#d8924c')+r(25,17,43,41,10,'#ffe5a4'),'translate(0 23) rotate(-10 48 34)')+e(62,76,23,16,white)+c(62,76,9,gold)+r(76,31,30,43,4,'#c2e7ed')+p('M76 31L84 21H100L106 31Z',white)+r(84,15,16,6,1,blue)+p('M78 49H104V68H78Z',white,'none'),
 drink:sun(33,34,.62,'#ff9f43')+r(61,24,35,16,6,'#439989')+r(56,34,45,71,11,'#82d1bf')+r(56,50,45,32,5,cream)+p('M78 53Q59 75 78 78Q97 75 78 53Z',blue)+g(cup(0,0),'translate(15 56) scale(1.4)')+line('M24 72L18 50H10',ink,4),
 bath:g(child,'translate(14 10) scale(.76)')+[22,38,58,72,90].map((x,i)=>c(x,i%2?61:56,13,white)).join('')+r(24,89,12,18,6,brown)+r(83,89,12,18,6,brown)+p('M13 69H107Q102 101 89 101H32Q17 101 13 69Z',blue)+r(8,61,104,13,6,'#b3e9f2')+c(20,31,8,'#d8f8f8')+c(97,28,11,'#d8f8f8')+c(84,12,5,'#e8faf6')+e(83,53,13,8,gold)+c(78,44,9,gold)+dot(76,42,2)+p('M70 44L62 47 70 49Z',red)
});
const shapes=['圓形','正方形','三角形','星星','愛心','菱形'],colors=['紅色','黃色','藍色','綠色','紫色','橘色'],paints=['#e96d6b','#f6c84c','#5ca4da','#79c789','#a68cd9','#f39b5a'];
const geometry=[
 f=>c(60,60,44,f),f=>r(18,18,84,84,9,f),f=>p('M60 13L110 100H10Z',f),f=>p(starPath(60,61,52),f),
 f=>p('M60 106C46 95 9 70 10 43Q11 18 35 17Q53 16 60 34Q70 13 91 18C116 23 120 62 60 106Z',f),
 f=>p('M60 7L103 60 60 113 17 60Z',f)];
function shapeArt(i,j){return geometry[i](paints[j])+light(['M28 53Q30 34 49 29','M28 54V30H48','M34 78L58 34','M33 51L47 49 58 27','M21 44Q25 23 43 30','M33 56L59 24'][i],5)}
function splat(f){return p('M30 35C12 7 51 1 57 27C68 31 71 5 89 15C105 27 82 40 93 47C117 41 120 71 94 73C84 81 109 96 86 104C69 110 69 89 58 94C48 119 21 109 30 89C32 73 9 90 7 69C4 50 39 60 30 35Z',f)+light('M39 56Q40 47 51 46',6)+dot(20,34,7,f)+dot(107,90,6,f)}
const titleNames=['找家家','排作息','形狀顏色'];
$('nav').innerHTML=titleNames.map((t,i)=>'<button class="mode">'+t+svg(g(art[['box','clock','palette'][i]],'',ink,3.5))+'<i>'+svg(g(p(starPath(60,61,55,.58*55),'#ffdf6e','#b57432',7)+light('M36 51L51 48 61 29',6)))+'</i></button>').join('');
function grain(width,height,seed=0){
 let d='';for(let i=0;i<height/17;i++){
  const y=i*17+6,x=width*((i*13+seed)%9)/13;
  d+=line(`M0 ${y}Q${x} ${y-10} ${x+50} ${y}T${width} ${y+3}`,i%3?'#a95c261c':'#fff9dd54',2.5);
 }
 return d;
}
const knot=(x,y,z)=>g(line('M-72 0Q-27 -12 14 -7C58 -3 15 10 -12 3Q-35 -2 -6 -3Q21 -2 7 0','#a961292f',2),`translate(${x} ${y}) scale(${z})`);
$('#table').innerHTML=svg(r(-4,1,1608,449,0,fill('tabletop'),'#b37c46',3)+grain(1600,245,3)+knot(81,133,2)+knot(1325,199,1.3)+r(-5,225,1610,228,3,fill('shelf'),'#a26a41',4)+line('M0 230H1600','#fff0c2',5)+g(grain(1600,190,1),'translate(0 234)')+knot(389,287,2.3)+knot(934,379,2)+knot(1444,271,1.4)+r(-5,426,1610,32,1,'#bd8451','#976039',3)+line('M0 421H1600','#ffefc3',5)+line('M0 437Q440 422 800 437T1600 437','#96542c52',2),'0 0 1600 451','fit');
function crate(index,n){
 const dx=(1-2*index/(n-1))*29,l=41+dx,h=375+dx,edge='#996038';
 const wood=p(`M${dx<0?33:7} 144L${l} 10H${h}L${dx>0?383:409} 144V296H${dx<0?33:7}Z`,'#bf8550')+
 (dx===0?'':p(dx>0?`M383 144L${h} 10V162L383 298Z`:`M33 144L${l} 10V162L33 298Z`,'#ce9258'))+
 p(`M${l} 10H${h}L${dx>0?383:409} 147H${dx<0?33:7}Z`,'#ffe2aa')+
 p(`M${l+11} 22H${h-11}L${dx>0?369:395} 138H${dx<0?47:21}Z`,fill('boxInside'))+
 r(l+11,22,312,88,0,fill('boxInside'),edge,2.4)+g(grain(312,82,4),'translate('+(l+11)+' 22)')+knot(201,64,1.2)+
 p(`M${l+11} 110H${h-11}L${dx>0?369:395} 138H${dx<0?47:21}Z`,'#e0ac71',edge,2)+line(`M${l+6} 17H${h-6}`,'#fff0c7',4)+
 line(`M${l} 11l11 11M${h} 11l-11 11`,edge,2);
 const left=dx<0?33:7,width=dx===0?402:376;
 const front=r(0,146,width,154,7,fill('maple'))+g(grain(width,139,5),'translate(0 148)')+knot(51,202,.77)+knot(width-29,265,.62)+line('M7 151H'+(width-7),'#fff1ba',4)+
 [0,width-16].map(x=>r(x,212,16,30,1,'#c78c52',edge,2)).join('')+[16,width-16].map(x=>[166,282].map(y=>c(x,y,5,'#b77b42',edge,1.6)+dot(x-1,y-2,1.6,'#f5d095')).join('')).join('');
 return svg(g(wood+g(front,`translate(${left} 0)`,edge,3.2),'',edge,3.2),'0 0 416 312','fit box');
}
// The little organizer
function raccoon(){
 const fur=fill('fur'),mask='#67493b',denim=fill('denim'),paw='#795541';
 const tail=p('M160 303C206 288 186 180 269 182C246 207 288 298 224 327Q191 344 164 335Z',fur)+
 p('M206 242Q223 215 261 234L260 204Q242 193 230 199Q211 213 206 242M192 287Q232 265 250 293Q258 277 260 259Q225 241 201 261M169 309Q208 304 220 327Q196 338 169 333Z',mask,'none');
 const feet=[0,1].map(i=>g(p('M69 310Q60 328 72 349Q44 366 75 367Q102 367 98 353L110 316Z',paw)+line('M72 355L67 362M81 357L78 365',ink,2),i?'translate(232 0) scale(-1 1)':'')).join('');
 const arm='<g id="arm">'+p('M81 182Q48 190 36 160L17 167Q28 225 74 223Z',fur)+p('M40 170Q51 151 43 146Q38 144 34 153Q32 129 25 134L24 148Q15 128 11 138L17 152Q1 144 5 156L20 171Q32 178 40 170Z',paw)+'</g>';
 const body=p('M74 158Q43 217 47 273Q40 342 111 339Q195 347 187 268Q188 196 151 156Z',fur)+e(117,232,56,70,cream)+
 p('M63 168L80 173 79 211 146 211 153 170 169 175 162 222Q197 239 190 312Q162 340 116 330Q90 342 42 318Q34 254 61 221Z',denim)+
 '<g stroke-dasharray="5 5">'+line('M49 313Q86 329 113 320Q154 329 184 308M67 180L69 214M160 181L155 215','#eac585',2)+'</g>'+
 r(78,237,66,50,12,'#5484a0','#385973',3)+'<g stroke-dasharray="4 4">'+line('M84 244V274Q101 289 138 277V244H84','#f1ce86',1.8)+'</g>'+p(starPath(111,261,13),gold,'#825632',2)+[70,155].map(x=>c(x,218,7,gold)+dot(x-2,216,2,white)).join('')+
 p('M171 184Q219 195 213 246L181 255Z',fur)+g(r(0,2,66,88,5,'#d89c53')+r(6,11,53,72,2,white)+r(16,-3,34,18,3,'#bcc4b7')+c(33,-4,6,'#a6b8b3')+line('M15 32l4 5 10 -11M15 51l4 5 10 -11M15 69l4 5 10 -11','#659a73',3.4)+line('M36 32H50M36 50H50M36 68H50','#c79f7d',2),'translate(139 236) rotate(-21)')+e(205,242,16,20,paw)+line('M193 238l7 1M194 245l6 1',ink,2);
 const ears=[0,1].map(i=>g(p('M31 84C13 66 8 2 37 12Q67 17 80 44Z',fur)+p('M37 64Q15 8 62 42Z',mask,ink,2)+p('M38 53L34 35 48 44Z','#dc9b84','none'),i?'translate(237 0) scale(-1 1)':'')).join('');
 const head=p('M17 103C38 96 34 31 103 33L96 23Q105 21 122 32L119 21L141 35C200 41 194 89 222 104L214 110L223 119Q193 177 117 178Q45 176 13 122L22 120L11 109Z',fur)+
 p('M16 114Q37 106 49 86Q94 34 112 111H124Q139 39 190 89L217 115Q185 177 117 176Q45 172 16 114Z','#fff3dd','none')+
 [0,1].map(i=>g(p('M19 115C45 116 49 80 78 82C100 82 110 102 108 118C89 119 85 151 49 139Q30 130 19 115Z',mask,'none')+e(56,120,11,5,'#ea9586','none')+line('M74 72Q85 66 93 73',mask,3.5),i?'translate(237 0) scale(-1 1)':'')).join('')+
 '<g id="eyes">'+[82,155].map(x=>e(x,106,14,18,white,'none')+e(x,107,12,16,'#442e24','none')+dot(x-4,100,4.5,white)+dot(x+5,113,2.3,white)).join('')+'</g>'+
 e(118,131,31,18,'#fff6e0','none')+p('M102 137Q118 145 135 137Q122 172 102 137Z','#733e32')+p('M109 145Q117 141 128 146Q119 158 109 145Z',pink,'none')+line('M96 133Q105 146 118 134Q131 146 140 133M118 135V127',ink,3.5)+p('M106 122Q107 114 119 115Q135 115 129 124Q118 137 106 122Z','#4b3023')+e(115,119,5,2,white,'none');
 return svg(e(136,364,113,15,'#9c572838','none')+g(tail+feet+arm+body+g(ears+head,'rotate(-6 120 115)',ink,3.3),'',ink,3.3),'0 0 279 389','fit');
}
$('#helper').innerHTML=raccoon();
const pool=[
 ['bird','小鳥','air','animal'],['balloon','熱氣球','air','vehicle'],['plane','飛機','air','vehicle'],['butterfly','蝴蝶','air','animal'],['rocket','火箭','air','vehicle'],['bee','蜜蜂','air','animal'],
 ['car','小汽車','land','vehicle'],['bus','公車','land','vehicle'],['dog','小狗','land','animal'],['cat','貓咪','land','animal'],['rabbit','兔子','land','animal'],['bike','腳踏車','land','vehicle'],
 ['fish','小魚','water','animal'],['boat','帆船','water','vehicle'],['whale','鯨魚','water','animal'],['sub','潛水艇','water','vehicle'],['octopus','章魚','water','animal'],
 ['apple','蘋果','food'],['banana','香蕉','food'],['cake','蛋糕','food'],['carrot','紅蘿蔔','food']
].map(([id,name,...tags])=>({id,name,tags}));
const routine=[
 [['brush','起床刷牙'],['lunch','吃午餐'],['bed','蓋被睡覺']],
 [['school','背書包上學'],['park','公園玩耍'],['story','看睡前故事']],
 [['breakfast','吃早餐'],['drink','午休喝水'],['bath','洗香香澡']]
];
const times=['morning','noon','night'];
const categories={
 air:['空中飛的','bird','#b4dff6','#365674'],land:['地上跑的','car','#c6e7a9','#4c622e'],water:['水裡游的','fish','#98dfdf','#215866'],
 animal:['小動物','rabbit','#fcd0bb','#804531'],vehicle:['交通工具','bus','#bce2f1','#344e69'],food:['好吃的','apple','#ffe4a1','#865029'],
 morning:['早上','morning','#ffebab','#965723'],noon:['中午','noon','#f9d6a1','#904822'],night:['晚上','night','#abb3eb','#373460']
};
const modes=[
 ['幫大家找到對的盒子吧！','動動小手，\n把東西放進對的\n盒子裡喔！'],
 ['從早上到晚上排整齊喔！','想想看，早上、\n中午、晚上要\n先做什麼？'],
 ['依照形狀或顏色放進盒子吧！','看看盒子上的\n標記，找一樣的\n放進去！']
];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=[...a];for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const sample=(a,n)=>shuffle(a).slice(0,n);
const all=[0,1,2,3,4,5];
const themes={move:['air','land','water'],type:['animal','vehicle','food'],pair:['air','water'],pair2:['animal','food'],pair3:['vehicle','animal']};
function generate(m,d,prev='',intro=false){
 let keys,items=[],rule;
 if(m===0){
  const choices=d===0?['pair','pair2','pair3']:d===1?['move','move','type','type','pair']:['move','type'];
  rule=intro?'move':pick(choices.filter(t=>t!==prev));
  keys=[...themes[rule]];
  if(d===2)keys=shuffle(keys);
  for(const k of keys){
   const options=pool.filter(v=>v.tags.includes(k)&&v.tags.filter(x=>keys.includes(x)).length===1);
   items.push(...sample(options,d===0?2:6/keys.length));
  }
  if(intro)items=shuffle(['plane','dog','boat','bird','car','fish'].map(id=>pool.find(v=>v.id===id)));
 }else if(m===1){
  keys=times;const sets=sample([0,1,2].filter(i=>String(i)!==prev),d===2?2:1);
  rule=String(sets[0]);
  for(const s of sets)routine[s].forEach(([id,name],i)=>items.push({id,name,tags:[times[i]]}));
 }else{
  rule=pick(['shape','color']);const n=d===0?2:3;
  const primary=sample(all,n),secondary=sample(all,n),base=pick(all);
  keys=primary.map(v=>rule+v);
  primary.forEach((v,i)=>{
   const others=d===0?[base,base]:d===1?sample(all,2):[secondary[i],secondary[(i+1)%n]];
   for(const o of others){
    let [a,b]=rule==='shape'?[v,o]:[o,v];
    items.push({id:'geom',a,b,name:colors[b]+shapes[a],tags:['color'+b,'shape'+a]});
   }
  })
 }
 if(!intro)items=shuffle(items);
 if(m===1){
  const ordered=items.every((v,i)=>v.tags[0]===times[i%3])||items.every((v,i)=>v.tags[0]===times[Math.floor(i*3/items.length)]);
  if(ordered){const last=items.length-1;[items[0],items[last]]=[items[last],items[0]]}
 }
 return {keys,items,rule,m,d}
}
function badge(key,i,n){
 let label,artwork,bg,color,landscape='';
 if(categories[key]){
  let id;[label,id,bg,color]=categories[key];artwork=art[id];
  if(key==='air')landscape=p('M0 46Q9 29 22 39Q32 21 45 42Q60 43 60 55H0ZM136 57Q137 43 151 45Q166 21 180 39Q199 33 201 49V60H136Z',white);
  if(key==='land')landscape=p('M0 62Q29 48 69 62Q150 42 200 59V120H0Z','#a6cd6b')+line('M27 57V31',brown,5)+e(27,28,13,18,'#7baf58')+c(177,55,14,'#87b858');
  if(key==='water')landscape=p('M0 56Q12 49 25 56T50 56T75 56T100 56T125 56T150 56T175 56T200 56V120H0Z','#7fcfd1',white,3);
 }else{
  const j=Number(key.slice(-1)),byColor=key.startsWith('color');
  label=(byColor?colors:shapes)[j];artwork=byColor?splat(paints[j]):geometry[j]('#684634');color=ink;bg='#fff3d1';
 }
 return '<div class="badge" style="--bg:linear-gradient(#ffffff45,transparent),'+bg+';--c:'+color+';margin-left:'+((1-2*i/(n-1))*-13)+'px">'+svg(landscape,'0 0 200 113','fit')+svg(g(artwork,'',ink,3.4),'0 0 120 120','art')+'<span>'+label+'</span></div>'
}
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'];
const store=window.KPBStorage('tidy-sort-boxes');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=0,diff=readDiff(),round,selected=-1,placed,counts,isAnimating=false,gesture=null,epoch=0,muted=false,audio;
function paintDiff(){const plaque=$('#diffPlaque');plaque.textContent=DIFF_NAMES[diff];plaque.setAttribute('aria-label','目前難度'+DIFF_NAMES[diff]+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
let nextTimer,hintTimer,speechTimer,resetting=null;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function unlock(){
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!audio&&Context)audio=new Context();
  if(audio&&audio.state!=='running')audio.resume().catch(()=>{});
 }catch{}
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
function tone(start,end,duration,volume=.11,type='sine',delay=0){
 if(muted||!audio)return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+duration*.72);
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(volume,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+duration+.02);
}
function soundIcon(){
 $('#mute').innerHTML=svg(p('M11 45H33L62 20V100L33 75H11Z','#bd8050','#915429',6)+line(muted?'M77 44L106 76M106 44L77 76':'M77 43Q92 60 77 77M92 27Q119 60 92 93','#915429',8));
 $('#mute').setAttribute('aria-label',muted?'開啟音效':'關閉音效')
}
$('#mute').onclick=()=>{muted=!muted;soundIcon();tone(520,620,.06)};
soundIcon();
const delay=(fn,ms)=>{const key=epoch;return setTimeout(()=>{if(key===epoch)fn()},ms)};
function animate(el,frames,ms,easing='ease-out'){
 if(!el||!el.animate)return;
 return el.animate(frames,{duration:reduce?1:ms,easing})
}
function speak(text,ms=0){
 clearTimeout(speechTimer);
 $('#bubble span').textContent=text;
 if(ms){animate($('#bubble'),[{transform:'scale(.95)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],320);speechTimer=delay(()=>speak(modes[mode][1]),ms)}
}
function clearHint(){clearTimeout(hintTimer);document.querySelectorAll('.hint').forEach(el=>el.classList.remove('hint'))}
function deselect(){selected=-1;[...tray.children].forEach(el=>{el.classList.remove('chosen');el.setAttribute('aria-pressed','false')});clearHint()}
const choices=()=>[...tray.children].map((_,i)=>i).filter(i=>!placed.has(i));
const target=i=>round.keys.findIndex(key=>round.items[i].tags.includes(key));
function hint(i=selected){
 if(isAnimating||gesture)return;
 clearHint();
 if(i<0)i=pick(choices());
 if(i===undefined)return;
 tray.children[i].classList.add('hint');crates.children[target(i)].classList.add('hint');
 hintTimer=delay(clearHint,1400);tone(880,880,.25)
}
$('#help').onclick=()=>hint();
function piece(v,cls){
 let a=v.id==='geom'?shapeArt(v.a,v.b):art[v.id];
 if(mode===1&&diff===0)a+=g(c(0,0,24,'#fff9de')+g(art[v.tags[0]],'translate(-23 -23) scale(.38)'),'translate(96 25)');
 return svg('<g filter="url(#die)">'+g(a)+'</g>','-7 -7 134 134',cls)
}
function start(same=false,intro=false){
 epoch++;clearTimeout(nextTimer);clearTimeout(speechTimer);clearHint();cancelReset();
 document.querySelectorAll('.floating,.s').forEach(el=>el.remove());
 gesture=null;isAnimating=false;selected=-1;placed=new Set();
 if(!same)round=generate(mode,diff,round?.m===mode?round.rule:'',intro);
 counts=round.keys.map(()=>0);
 document.querySelectorAll('.mode').forEach((el,i)=>el.setAttribute('aria-pressed',i===mode));
 paintDiff();
 $('#prompt').textContent=modes[mode][0];speak(modes[mode][1]);
 const n=round.keys.length;
 crates.innerHTML=round.keys.map((key,i)=>{
  const total=round.items.filter(v=>v.tags.includes(key)).length;
  const slots=repeat(total,j=>'<div class="slot '+(total===1?'full':total===3?'small':'')+'" style="left:'+(50+(j-(total-1)/2)*(total===3?22:31)+(1-2*i/(n-1))*2)+'%"></div>');
  return '<button class="crate" data-key="'+key+'">'+crate(i,n)+slots+badge(key,i,n)+'</button>';
 }).join('');
 [...crates.children].forEach((b,i)=>b.onclick=()=>{if(gesture||isAnimating)return;if(selected>=0)place(selected,i);else{const v=choices().find(j=>target(j)===i);if(v!==undefined)hint(v)}});
 tray.innerHTML=round.items.map((v,i)=>'<button class="token '+(round.items.length<6?'large':'')+'" aria-label="'+v.name+'" aria-pressed="false" style="--angle:'+[-6,4,-3,5,-5,4][i]+'deg">'+piece(v,'piece')+'</button>').join('');
 [...tray.children].forEach((el,i)=>{
  animate(el,[{opacity:0,transform:'translateY(22px) scale(.84)'},{opacity:1,transform:'translateY(-5px) scale(1.025)'},{transform:'none'}],235+i*35);
  el.onpointerdown=ev=>grab(ev,i);
  el.onclick=ev=>{if(ev.detail===0&&!gesture&&!isAnimating&&!placed.has(i)){unlock();select(i);tone(520,620,.06)}}
 });
}
document.querySelectorAll('.mode').forEach((b,i)=>b.onclick=()=>{mode=i;start();tone(400,610,.12)});
$('#diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[diff],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===diff)return;diff=i;store.set('diff',key);start();tone(460,610,.12)}});
$('#shuffle').onclick=()=>{start();tone(420,660,.14)};
function select(i){
 deselect();selected=i;
 const el=tray.children[i];el.classList.add('chosen');el.setAttribute('aria-pressed','true');
 if(diff===0){crates.children[target(i)].classList.add('hint');hintTimer=delay(clearHint,1400)}
}
function xy(x,y){const b=game.getBoundingClientRect();return [(x-b.left)/scale,(y-b.top)/scale]}
function center(el){let b=el.getBoundingClientRect();return xy(b.left+b.width/2,b.top+b.height/2)}
function boxAt(x,y){
 return [...crates.children].findIndex(el=>{const b=el.getBoundingClientRect();return x>=b.left-4*scale&&x<=b.right+4*scale&&y>=b.top-18*scale&&y<=b.bottom+10*scale})
}
function clone(i){
 const el=tray.children[i],s=el.querySelector('.piece'),z=s.clientWidth||179;
 const f=s.cloneNode(true);f.setAttribute('class','floating');Object.assign(f.style,{width:z+'px',height:z+'px',margin:-z/2+'px'});
 game.appendChild(f);move(f,...center(el));el.classList.add('drag');return f
}
function move(f,x,y){f.style.left=x+'px';f.style.top=y+'px'}
function grab(ev,i){
 if(ev.button!==0||!ev.isPrimary||gesture||!canPlace(i))return;
 ev.preventDefault();const el=tray.children[i];
 gesture={id:ev.pointerId,i,startX:ev.clientX,startY:ev.clientY,same:i===selected};
 el.setPointerCapture(ev.pointerId);select(i);tone(520,620,.06)
}
function drag(ev){
 const h=gesture;if(!h||h.id!==ev.pointerId)return;
 if(!h.f&&Math.hypot(ev.clientX-h.startX,ev.clientY-h.startY)<Math.max(6,10*scale))return;
 if(!h.f)h.f=clone(h.i);
 let [x,y]=xy(ev.clientX,ev.clientY);move(h.f,x,y-30);
 const idx=boxAt(ev.clientX,ev.clientY);
 [...crates.children].forEach((el,j)=>el.classList.toggle('near',idx===j))
}
function release(ev,cancel=false){
 const h=gesture;if(!h||h.id!==ev.pointerId)return;
 if(!cancel)drag(ev);
 gesture=null;
 const dest=cancel?-1:boxAt(ev.clientX,ev.clientY);
 [...crates.children].forEach(el=>el.classList.remove('near'));
 if(h.f)place(h.i,dest,h.f);
 else if(cancel||h.same)deselect()
}
window.addEventListener('pointermove',drag);
window.addEventListener('pointerup',ev=>release(ev));
window.addEventListener('pointercancel',ev=>release(ev,true));
window.addEventListener('lostpointercapture',ev=>release(ev,true));
window.addEventListener('blur',()=>{cancelReset();if(gesture)release({pointerId:gesture.id},true)});
function burst(x,y,n=9,spread=92){
 if(reduce)return;
 repeat(n,i=>{
  const t=Math.PI*2*i/n+.24,z=20+Math.random()*25,k=spread*(.63+Math.random()*.48);
  const a=document.createElement('div');a.className='s';a.innerHTML=svg(i%3?sparkle(20,20,1.62):p(starPath(20,20,16),'#ffda59','#fffcce',2.7),'0 0 40 40');
  Object.assign(a.style,{top:y-z/2+'px',left:x-z/2+'px',width:z+'px'});game.appendChild(a);
  const out='translate('+Math.sin(t)*k+'px,'+Math.cos(t)*k+'px)';
  animate(a,[{transform:'scale(.15)'},{transform:out+' scale(1.1)',opacity:1,offset:.55},{transform:out+' translateY(19px) scale(.35)',opacity:0}],610+Math.random()*170);
  setTimeout(()=>a.remove(),795);return ''
 })
}
function canPlace(i){return !isAnimating&&!placed.has(i)&&!!round.items[i]}
function place(i,j,f){
 if(!canPlace(i)){f?.remove();return}
 const b=crates.children[j],el=tray.children[i],v=round.items[i];
 if(!f)f=clone(i);
 deselect();
 const ok=target(i)===j;
 const slot=ok?b.querySelectorAll('.slot')[counts[j]++]:el;
 const [x,y]=center(slot),[cx,cy]=center(f),dx=x-cx,dy=y-cy;
 const duration=reduce?1:ok?235:360,ratio=ok?Math.min(slot.offsetWidth,slot.offsetHeight)/f.clientWidth:1;
 const dest=`translate(${dx}px,${dy}px) scale(${ratio})`;
 const frames=ok?[{transform:'none'},{transform:`translate(${dx*.53}px,${dy*.55-32}px) scale(1.04)`},{transform:dest}]:
 [{transform:'none'},{transform:`translate(${dx*1.03}px,${dy*1.04}px) scale(.96)`,offset:.72},{transform:dest}];
 if(!ok&&b&&!gesture&&Math.abs(dx)<1&&Math.abs(dy)<1)frames.splice(1,0,{transform:'translateY(-28px) rotate(-6deg)',offset:.3});
 const flight=animate(f,frames,duration,'ease-in-out');if(flight)flight.effect.updateTiming({fill:'forwards'});
 if(ok){
  placed.add(i);el.classList.add('gone');el.disabled=true;
  const complete=placed.size===round.items.length;
  if(complete)isAnimating=true;
  delay(()=>{
   slot.innerHTML=piece(v,'');f.remove();
   animate(slot.firstElementChild,[{transform:'scale(.88)'},{transform:'scale(1.12)'},{transform:'none'}],225);
   burst(x,y);tone(523,784,.16,.16,'triangle');tone(1046,1046,.23,.05,'sine',.05);
   if(complete)celebrate();
   else if(!isAnimating){speak('放對囉！\n真厲害！',1300);animate($('#helper'),[{transform:'none'},{transform:'translateY(-10px) rotate(3deg)'},{transform:'none'}],350)}
  },duration)
 }else{
  if(b){
   tone(329.63,261.63,.22,.14);speak('好像不是這裡喔，\n再試一次！',1700);
   animate(b,[{transform:'none'},{transform:'scale(1.04)'},{transform:'none'}],380);
  }
  delay(()=>{el.classList.remove('drag');f.remove()},duration);
 }
}
function celebrate(){
 speak('太棒了！\n整理得超整齊！');
 [523.25,659.25,784,1046.5].forEach((v,i)=>tone(v,v,.22,.105,'sine',.075*i+.045));
 [...crates.children].forEach(b=>{const [x,y]=center(b);burst(x,y-45,15,202)});
 animate($('#helper'),[{transform:'none'},{transform:'translateY(-26px) rotate(4deg)'},{transform:'none'},{transform:'translateY(-15px)'},{transform:'none'}],730);
 nextTimer=delay(()=>start(),1500)
}
const ring=$('#ring'),reset=$('#reset');
function cancelReset(done=false){
 if(!resetting)return;
 cancelAnimationFrame(resetting.raf);clearTimeout(resetting.timer);
 ring.style.transition=done?'none':'stroke-dashoffset .16s ease-out';ring.style.strokeDashoffset='100';resetting=null;
}
function hold(id){
 if(resetting)return;
 const time=performance.now();ring.style.transition='none';ring.style.strokeDashoffset='100';
 function advance(now){if(!resetting)return;ring.style.strokeDashoffset=String(Math.max(0,100-Math.max(0,now-time)/8));resetting.raf=requestAnimationFrame(advance)}
 resetting={id,raf:requestAnimationFrame(advance),timer:setTimeout(()=>{cancelReset(true);start(true);tone(680,430,.15)},800)}
}
reset.onpointerdown=ev=>{if(ev.button===0&&ev.isPrimary){reset.setPointerCapture(ev.pointerId);hold(ev.pointerId)}};
for(const evt of ['pointerup','pointercancel','lostpointercapture'])reset.addEventListener(evt,ev=>{if(ev.pointerId===resetting?.id)cancelReset()});
reset.onkeydown=ev=>{if(['Enter',' '].includes(ev.key)&&!ev.repeat)hold('keyboard')};
reset.onkeyup=reset.onblur=()=>{if(resetting?.id==='keyboard')cancelReset()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelReset()});
window.SELF_CHECK=function(){
 const checks=[];
 for(let m=0;m<3;m++){
  let pass=true;
  for(let d=0;d<3;d++){
   let prev='';
   for(let j=0;j<100;j++){
    const t=generate(m,d,prev);
    if(m===0&&t.rule===prev)pass=false;
    prev=t.rule;
    if(m===1&&t.items.every((v,i)=>v.tags[0]===times[i%3]))pass=false;
    if(!t.items.every(v=>t.keys.filter(k=>v.tags.includes(k)).length===1&&(m===2?!!shapeArt(v.a,v.b)&&!!paints[v.b]:!!art[v.id])))pass=false;
    if(!t.keys.every(k=>t.items.filter(v=>v.tags.includes(k)).length===t.items.length/t.keys.length))pass=false;
   }
  }
  checks.push({name:titleNames[m],rounds:300,passed:pass})
 }
 const saved=isAnimating;isAnimating=true;const lock=round.items.every((_,i)=>!canPlace(i));isAnimating=saved;
 checks.push({name:'完成時鎖定',passed:lock},{name:'重置環待機留白',passed:!resetting&&parseFloat(getComputedStyle(ring).strokeDashoffset)===100});
 const result={passed:checks.every(v=>v.passed),checks};console.info('小小整理師',result.passed?'通過':'請檢查',checks);return result
};
fit();start(false,diff===1);window.SELF_CHECK();
