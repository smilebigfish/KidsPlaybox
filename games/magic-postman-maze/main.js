'use strict';
const $=id=>document.getElementById(id),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=(d,f='none',s='none',w=1.4,extra='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const E=(x,y,rx,ry,f,s='none',w=1.4,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+extra+'/>';
const C=(x,y,r,f,s='none',w=1.4,extra='')=>E(x,y,r,r,f,s,w,extra);
const R=(x,y,w,h,rx,f,s='none',sw=1.4,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+extra+'/>';
const T=(x,y,t,size=20,fill='#465f60',weight=700,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';
const U=(id,tr='')=>'<use href="#'+id+'"'+(tr?' transform="'+tr+'"':'')+'/>';const G=id=>'url(#'+id+')';
const grp=(x,y,c,sc=1,a=0,extra='')=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+sc+')" '+extra+'>'+c+'</g>';
function boxArt(raw,x,y,w,h){return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+raw+'</svg>'}
const CATS=[{sender:'bear',recipient:'owl',mail:'cookie',color:'mailBlue',zh:'小熊、貓頭鷹',letter:'餅乾信',dest:'藍色信箱：貓頭鷹家',start:0,goal:4},{sender:'rabbit',recipient:'squirrel',mail:'gift',color:'mailPink',zh:'小兔、松鼠',letter:'禮物信',dest:'粉紅信箱：松鼠家',start:5,goal:14},{sender:'shiba',recipient:'duck',mail:'postcard',color:'mailGreen',zh:'柴犬、鴨子',letter:'明信片',dest:'綠色信箱：鴨子家',start:15,goal:19}];
const LANDMARKS=['bakery','windmill','pond','playground','school','house','tree'];
// Art is original inline SVG. Animal faces use consistent warm contours but distinct species silhouettes.
function eye(x,y,r=3){return E(x,y,r*1.08,r*1.27,'#644638','#553a2c',.85)+E(x,y+r*.15,r*.65,r*.8,'#43322b','none')+C(x-r*.27,y-r*.42,r*.43,'#fff7e6','none')+C(x+r*.4,y+r*.39,r*.18,'#d7ad84','none')}
function head(kind,post=false){
 let s='',o='#896449',coat=kind==='bear'?G('bearFur'):kind==='shiba'?G('shibaFur'):kind==='squirrel'?G('bearFur'):kind==='rabbit'?G('rabbitFur'):kind==='owl'?G('owlFur'):G('duckDown');
 if(kind==='bear')for(let x of [24,76])s+=C(x,29,15.5,coat,o,1.6)+C(x,29,10.6,'#e9b58f','#b18465',1.1)+P('M'+(x-7)+' 30Q'+(x-5)+' 23 '+(x+2)+' 22Q'+(x+7)+' 22 '+(x+7)+' 27','none','#f8d5b0',1.35);
 if(kind==='rabbit'){s+=P('M28 39C21 27 12 10 22 5C31 0 38 10 44 30M56 30C62 10 69 0 78 5C88 10 79 27 72 39',coat,'#a58e7b',1.65)+P('M25 9C20 8 24 19 30 26L38 32Q35 16 25 9ZM75 9C80 8 76 19 70 26L62 32Q65 16 75 9Z','#e9b4bb','#c698a0',.9)+P('M26 11Q27 17 31 22M74 11Q73 17 69 22','none','#f9d6d7',1.4)}
 if(kind==='shiba'){s+=P('M16 40C11 28 13 13 18 7C24 5 35 18 41 30Q50 24 59 30C65 18 76 5 82 7C87 13 89 28 84 40Z',coat,o,1.7)+P('M20 13Q25 16 34 30L21 34ZM80 13Q75 16 66 30L79 34Z','#e2ae96','#bd8a72',1.15)+P('M18 10Q18 20 20 24M82 10Q82 20 80 24','none','#f8dcac',1.6)}
 if(kind==='squirrel'){s+=P('M22 40C14 24 15 10 27 9C37 8 42 20 43 33M57 33C58 20 63 8 73 9C85 10 86 24 78 40',coat,o,1.65)+P('M24 15Q29 13 33 24L36 33M76 15Q71 13 67 24L64 33','none','#e7ac96',3.4)}
 if(kind==='owl'){s+=P('M17 37C15 26 10 19 13 13Q26 14 36 25Q50 20 64 25Q74 14 87 13C90 19 85 26 83 37C93 52 94 71 80 83Q50 101 20 83C6 71 7 52 17 37Z',coat,o,1.7)+P('M15 16Q21 18 31 28M85 16Q79 18 69 28','none','#e7bc91',1.65)+P('M50 43Q39 26 25 31C10 36 10 56 18 68Q34 84 50 67Q66 84 82 68C90 56 90 36 75 31Q61 26 50 43Z',G('owlMask'),'#b38b67',1.2)+C(33,48,13,'#d6aa70','#a58357',1.05)+C(67,48,13,'#d6aa70','#a58357',1.05)+C(33,48,10,'#f7e1a9','#a58357',1)+C(67,48,10,'#f7e1a9','#a58357',1)+eye(33,48,6)+eye(67,48,6)+P('M44 60Q50 57 56 60Q56 64 50 72Q44 64 44 60Z',G('beakOrange'),'#a98153',1.15)+P('M47 61Q50 60 53 61','none','#fff0c3',.9)+P('M27 75Q33 79 38 75M44 80Q50 85 56 80M62 75Q67 79 73 75','none','#b48c64',1.05);return s}
 if(kind==='duck')return P('M16 53C13 34 20 22 36 17C54 11 68 24 76 40C81 53 81 70 67 80Q50 94 30 83C19 77 14 66 16 53Z',coat,'#ad8853',1.65)+P('M71 50C78 44 88 47 94 53Q99 59 91 65Q79 73 70 65Z',G('beakOrange'),'#ad8050',1.2)+P('M72 59Q83 61 92 57','none','#b17c4f',1.15)+eye(62,43,4.6)+C(82,52,1.2,'#a1764c')+P('M28 27Q38 19 51 23','none','#fff3bd',2.6)+P('M19 54Q20 72 33 78','none','#e7bc77',1.3)+E(57,58,6.3,3.3,'#efa788');
 s+=P('M17 48C11 35 21 29 31 26Q43 21 50 26Q57 21 69 26C79 29 89 35 83 48C93 59 88 73 81 80Q69 92 50 91Q31 92 19 80C12 73 7 59 17 48Z',coat,o,1.65);
 if(kind==='shiba')s+=P('M16 54Q29 41 40 56Q50 49 60 56Q71 41 84 54C91 67 82 78 75 82Q50 96 25 82C18 78 9 67 16 54Z',G('muzzleSoft'),'#ccad85',1)+P('M38 29L44 39M62 29L56 39','none','#b8895a',1.6);
 if(kind==='squirrel')s+=P('M42 27Q43 34 46 39M53 26Q55 32 54 36M61 28L58 38','none','#ac744e',1.55)+P('M17 59Q20 52 32 57Q44 66 42 80Q29 89 21 78Q13 70 17 59ZM83 59Q80 52 68 57Q56 66 58 80Q71 89 79 78Q87 70 83 59Z',G('muzzleSoft'),'#bf9467',.9);
 s+=P('M24 43Q27 34 39 31','none',kind==='rabbit'?'#fff':'#fce5b4',2.15)+E(50,68,20,14,kind==='rabbit'?G('rabbitMuzzle'):G('muzzleSoft'),'#c59772',.8)+eye(35,53,4.05)+eye(65,53,4.05)+P('M30 44Q35 40 40 43M60 43Q65 40 70 44','none',o,1.45)+E(26,65,6.2,3.4,'#e5a49a')+E(74,65,6.2,3.4,'#e5a49a')+P('M43 62Q50 58 57 62Q58 66 50 69Q42 66 43 62Z','#885841','#6d4835',1.05)+P('M46 61Q50 59 53 61','none','#d4a27f',1)+P('M50 69Q45 76 40 72M50 69Q55 76 60 72','none','#76543f',1.5);
 if(kind==='rabbit')s+=P('M25 69L19 68M25 72L18 73M75 69L81 68M75 72L82 73','none','#b59b8b',.85)+R(46.5,72,7,4.6,1.2,'#fffdf1','#ab8c6b',.65)+P('M50 72V76','none','#b59b8b',.7);
 else for(let x of [28,32,68,72])s+=C(x,70,1,'#b78a63');if(kind==='squirrel')s+=R(46,71,3.7,6.7,1,'#fff4df','#ab8c6b',.5)+R(50,71,3.7,6.7,1,'#fff4df','#ab8c6b',.5);
 if(post)s+=P('M24 32C21 18 29 12 39 10Q50 8 61 10C71 12 79 18 76 32Z',G('visor'),'#537d97',1.55)+P('M24 31Q50 25 76 31Q81 38 69 39Q50 35 31 39Q19 38 24 31Z','#547f99','#43697d',1.35)+P('M27 31Q50 26 73 31','none','#b0d2df',1.05)+P('M33 18Q50 11 67 18','none','#d9edf0',1.65)+C(50,22,5.2,'#f1cd7a','#b99752',1)+C(50,22,2.5,'#fff3bd');
 return s
}
function animal(kind,post=false){
 let s='',o='#896449';
 if(kind==='owl'){s+=P('M23 57Q7 66 20 85L34 76M77 57Q93 66 80 85L66 76',G('owlFur'),o,1.5)+E(50,75,29,21,G('owlFur'),o,1.5)+E(50,74,16,19,'#f5dfb1','#b38e64',1.05)+P('M37 69L42 73L47 69M48 70L53 74L58 70M41 80L46 84L51 80M52 81L57 85L62 81','none','#b99668',1.25)+P('M31 90L28 95M36 90L36 96M69 90L72 95M64 90L64 96','none','#a97c4e',2.1)+grp(8,0,head(kind),.84);return s}
 if(kind==='duck'){
 s+=P('M10 73L23 62L22 70Q33 61 45 64Q58 42 72 51Q92 64 83 81Q60 99 24 89Q12 84 10 73Z',G('duckDown'),'#b08a51',1.65)+P('M24 76Q37 66 60 77Q49 89 34 86Q29 84 24 76Z','#ebc17d','#b99454',1.3)+P('M32 79Q41 83 49 80','none','#c69d5d',1.25)+P('M44 89L39 96H51M63 89L66 96H77','none','#bb8c50',2.5)+grp(32,1,head(kind),.62);return s}
 const coat=kind==='rabbit'?G('rabbitFur'):kind==='shiba'?G('shibaFur'):G('bearFur');
 if(kind==='squirrel'){s+=P('M61 87Q93 94 95 58Q97 29 78 25Q62 24 74 44Q90 61 66 69Z',G('owlFur'),'#896449',1.6)+P('M78 35Q91 44 86 65Q81 78 70 81','none','#e9b780',3)+P('M75 29Q82 29 84 34','none','#f3ca91',1.8)}
 if(kind==='shiba')s+=P('M63 82Q91 88 92 63Q92 51 82 55Q76 58 80 64Q79 75 67 72Z','#d49a66','#9d724f',1.5)+P('M83 57Q89 63 85 70','none','#fff0d8',2);
 if(kind==='rabbit')s+=C(72,84,12,'#fff5e4','#b7a48a',1.45);
 s+=E(50,75,24,21,coat,o,1.7)+E(37,90,11,6,coat,o,1.4)+E(63,90,11,6,coat,o,1.4)+E(50,77,13,14,'#fff0d6','none')+P('M31 89V92M36 88V93M60 88V92M66 89V93','none','#b5865e',.85)+grp(11,1,head(kind,post),.78);
 if(post)s+=P('M33 67L65 86','none','#986e49',4)+P('M34 66L65 85','none','#d3ac80',1)+R(58,76,23,17,3,'#bd9067','#8a6547',1.25)+P('M58 79L70 85L81 79','none','#e7b98b',1.4)+R(67,82,6,6,1,'#d7b575','#977951',.7)+grp(29,75,envelope('#fff2d1'),.35,-15)
 return s
}
function envelope(color='#fff4d7'){return P('M-34-20H34Q37-20 37-17V19Q37 22 34 22H-34Q-37 22-37 19V-17Q-37-20-34-20Z',color,'#ad8e64',1.5)+P('M-36-17L0 6L36-17M-36 19L-9-1M36 19L9-1','none','#b79361',1.25)+C(0,6,4.3,'#dc916e','#b77855',.9)}
function mailItem(kind){let s=grp(47,48,envelope('#fff4df'),.92);
 if(kind==='cookie'){s+=P('M75 45C86 44 97 54 95 66C98 77 87 85 76 84C65 86 55 77 56 65C54 54 64 45 75 45Z','#e4b579','#a67d4f',1.55)+P('M60 61Q64 50 73 50','none','#f8dca8',1.8)+P('M63 78Q74 85 86 78','none','#c18c57',1.05);for(let [x,y,r] of [[69,53,2.5],[81,58,3.2],[67,67,2.6],[83,72,2.8],[76,78,2.4]])s+=C(x,y,r,'#946347')+C(x-.6,y-.6,.8,'#c78f64')}
 else if(kind==='gift'){s+=R(55,42,36,36,3,'#e5aaa4','#b67d78',1.25)+R(58,50,30,26,2,'#eac0b5','none')+R(53,40,40,8,2,'#f0c68d','#b79260',1.25)+P('M72 48V78','none','#b76f6b',3)+P('M72 40C58 39 51 28 59 28Q67 27 72 40C77 27 85 28 88 31Q90 39 72 40Z','#e5aaa4','#b76f6b',1.7)+C(72,40,3.1,'#e8b198','#b76f6b',.9)}
 else{s+=R(22,26,68,49,4,'#f7efe0','#a2b5ab',1.4)+R(67,31,16,15,2,'#aacba9','#7da77d',1)+P('M69 43L77 35L81 42','none','#f7eee3',.9)+P('M29 40H50M29 51H60M29 61H54','none','#83a5b6',1.8)+grp(73,60,head('duck'),.20)}
 return s}
function mailbox(c,open=false){let f=G(CATS[c].color);return E(50,94,18,3,'#607d76','none',0,'opacity=".18"')+R(43,65,15,29,3,f,'#729087',1.25)+P('M18 65V37C18 20 28 12 47 12H64C81 12 88 22 88 37V65Z',f,'#6a8790',1.7)+P('M18 65V37C18 20 28 12 47 12C60 13 68 21 68 37V65Z',f,'#688a92',1.45)+P('M27 30Q31 20 43 20','none','#f7fbf3',2.5)+P('M71 25Q83 34 83 48V60','none','#eff7ee',1.4)+P('M20 62H66M69 62H87','none','#628991',1.2)+R(42,68,16,4,1.5,'#dae5d6','#73928b',.8)+R(26,35,35,7,3,'#48636d','#537681',.9)+P('M30 36H57','none','#93bac0',.85)+ (open?P('M27 46H59V67L35 77L27 67Z','#e6ebdf','#557680',1.45)+grp(43,57,envelope(),.3):grp(44,52,envelope('#fff9e7'),.33))}
function landmark(k){
 let o='#9a7b5e',s='';
 if(k==='tree'){s+=E(50,91,29,6,'#98b888','none',0,'opacity=".55"')+P('M42 53C45 70 43 83 40 91H61C57 81 56 69 58 53Z','#b98c5d',o,1.45)+P('M46 87L47 61L33 46M55 77L58 60L72 48','none','#98734f',1.75)+P('M11 45C8 31 19 25 27 26C25 11 39 7 49 14C58 2 77 12 76 25C91 27 97 42 87 54C92 69 74 75 63 67C52 80 36 72 30 64C14 69 5 56 11 45Z',G('leaf'),'#769a69',1.3)+P('M14 45C11 34 19 29 29 30C28 19 39 14 47 20C52 10 65 11 71 21','none','#e2edbc',1.8)+P('M19 49Q30 38 43 49M43 33Q57 24 68 36M59 58Q72 45 83 52','none','#79a268',1.15)+P('M29 35Q35 29 41 33M61 22Q67 19 71 24','none','#d7e8b5',1.55);return s}
 if(k==='pond'){s+=E(50,62,46,31,'#bad59d','#90b280',1.45)+P('M7 61Q9 42 36 42Q60 30 81 46Q98 50 94 67Q85 85 58 85Q31 89 18 77Q5 74 7 61Z',G('pond'),'#699da9',1.45)+P('M16 58Q25 53 35 55M41 74Q55 71 65 74M70 56L86 58M20 73L29 76','none','#e9f5ed',1.65)+grp(70,20,landmark('tree'),.30)+grp(12,29,landmark('tree'),.24);
 s+=P('M22 55Q43 34 65 55L61 62Q43 47 26 62Z','#d9b583','#aa865e',1.5)+P('M28 49L32 56M36 43L39 51M44 41V49M52 44L50 52M59 50L56 57','none','#a17b57',1.2)+P('M22 55Q43 34 65 55','none','#f4d8a4',1.65)+E(72,73,7,3.3,'#98be83','#71a06e',.7);return s}
 if(k==='windmill'){s+=E(50,92,30,4,'#9fbf83')+P('M38 35L24 90H76L62 35Z',G('brick'),o,1.7)+P('M29 72H71M34 54H65M36 45L44 46M49 72V87','none','#c4a67e',1.2)+P('M29 37L50 12L71 37Z',G('roof'),'#a67860',1.7)+R(43,68,14,22,5,'#b28d65',o)+R(43,46,14,14,2,G('glass'),'#779ba4')+P('M50 46V60M43 53H57','none','#779ba4',1.2);
 for(let a of [45,135,225,315])s+=grp(50,38,P('M-3 0L-11-43L10-43L5 0Z','#e2c398',o,1.5)+R(-7,-39,12,27,1,G('glass'),'#86a6a9',1)+P('M-7-30H5M-7-21H5M-3-39V-12','none','#82a0a4',1),1,a);return s+C(50,38,6.3,'#efc886','#9b774f',1.35)}
 if(k==='playground')return E(50,90,45,5,'#bad3a2')+P('M16 89V31H46V89M51 89V40H83V89','none','#789aa7',4)+P('M11 32L31 13L51 32Z',G('roof'),'#aa7659',1.45)+P('M48 40L67 22L86 40Z','#edc783','#b28b5d',1.5)+P('M17 43H45M53 51H81','none','#7ea2af',2.7)+P('M17 48H28M17 58H28M17 69H28M17 78H28','none','#9b997e',2.6)+P('M38 43Q48 55 49 64Q55 82 81 83L83 90Q46 92 39 70L27 44Z','#edc370','#b89153',1.55)+P('M34 47Q43 63 46 74Q55 86 77 86','none','#fff0b0',1.7)+P('M59 52V74M76 52V74','none','#7d8d8f',1.7)+R(58,73,20,5,2,'#cc9670','#99775d',1.2)+P('M52 88L58 82M83 88L78 82','none','#8da8aa',1.6);
 let school=k==='school',bakery=k==='bakery';
 s+=E(50,91,45,5,'#b0c892','none')+R(13,40,74,49,3,G('brick'),o,1.65)+P('M8 40L50 11L92 40L88 46L50 20L12 46Z',G('roof'),'#a77561',1.8)+P('M24 33L50 15L78 34M31 29L35 33M40 22L45 27M60 22L55 27M69 29L65 33','none','#b9866b',1.1);
 s+=P('M13 79H87M13 83H87','none','#be9d75',1.25);
 if(school){s+=R(38,46,24,43,3,'#b59671',o)+P('M50 48V87M42 54H47V66H42ZM53 54H58V66H53Z',G('glass'),'#9e8b72',1.0)+C(50,32,9,'#fff7df',o,1.2)+P('M50 27V32L54 35','none','#967653',1.5)+P('M50 13V3L66 8L50 12Z','#e5a08a','#aa785f',1.25)}
 else if(!bakery)s+=R(43,60,17,29,4,'#b18b62',o)+R(46,63,11,10,2,G('glass'),'#8ca7a2',.85)+C(56,79,1.5,'#e9c886','#9e7b53',.7);
 s+=R(20,50,16,20,2,G('glass'),'#749ba7')+P('M28 50V70M20 60H36','none','#769fa9',1.2)+R(64,50,16,20,2,G('glass'),'#759da7')+P('M72 50V70M64 60H80','none','#769fa9',1.2);
 if(bakery){s+=R(38,56,24,33,2,'#bb9163',o)+R(42,59,16,19,2,G('glass'),'#859d9b',1)+C(58,82,1.5,'#ead19c','#a18562',.6)+P('M15 40H85L91 52Q80 58 70 52Q60 58 50 52Q40 58 30 52Q20 58 9 52Z','#f5d0a1','#ad8762',1.45)+P('M20 41L16 53M34 41L32 53M47 41L47 53M61 41L64 53M75 41L80 53','none','#d68b77',3.7)+P('M25 22Q22 7 50 6Q77 7 76 20Q72 29 50 27Q26 27 25 22Z','#d6a467','#a37b4f',1.5)+P('M36 11L41 21M50 10L54 22M64 12L67 21','none','#f8dca2',2.15)}
 else if(!school)s+=R(76,19,9,17,1,'#c39772','#9a7b5e',1.2)+E(22,86,6,3,'#97b97b')+E(77,86,7,3,'#a3c18a');
 return s
}
const DIFFS={easy:{label:'簡單',cols:4,rows:3},normal:{label:'普通',cols:5,rows:4},hard:{label:'困難',cols:6,rows:5}};
const store=window.KPBStorage('magic-postman-maze');
let diff=DIFFS[store.get('diff',null)]?store.get('diff',null):'easy';
let COLS=DIFFS[diff].cols,ROWS=DIFFS[diff].rows,N=COLS*ROWS;
function applyGrid(){COLS=DIFFS[diff].cols;ROWS=DIFFS[diff].rows;N=COLS*ROWS;CATS[0].start=0;CATS[0].goal=COLS-1;CATS[1].start=COLS;CATS[1].goal=Math.min(N-1,2*COLS-1);CATS[2].start=(ROWS-1)*COLS;CATS[2].goal=N-1}
applyGrid();
const XY=i=>{let dx=COLS>1?600/(COLS-1):150,dy=ROWS>1?390/(ROWS-1):130;return {x:100+(i%COLS)*dx,y:80+Math.floor(i/COLS)*dy}},near=i=>{let c=i%COLS,r=Math.floor(i/COLS);return [c>0?i-1:-1,c<COLS-1?i+1:-1,r>0?i-COLS:-1,r<ROWS-1?i+COLS:-1].filter(x=>x>=0)},key=(a,b)=>[Math.min(a,b),Math.max(a,b)].join('-');
function generateOnce(seed){
 let x=seed>>>0;const rnd=()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296},shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=(rnd()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 let chosen=new Set([0]),stack=[0],edges=[],used=new Set;function add(a,b){edges.push([a,b]);used.add(key(a,b))}
 while(stack.length){let a=stack[stack.length-1],next=shuf(near(a).filter(b=>!chosen.has(b)));if(next.length){let b=next[0];chosen.add(b);add(a,b);stack.push(b)}else stack.pop()}
 let extra=[];for(let a=0;a<N;a++)for(let b of near(a))if(a<b&&!used.has(key(a,b)))extra.push([a,b]);extra=shuf(extra);let degrees=Array(N).fill(0);for(let[a,b]of edges){degrees[a]++;degrees[b]++}for(let i=0,n=2+(rnd()>.5?1:0);i<n;i++){extra.sort((e,f)=>(degrees[f[0]]===1)+(degrees[f[1]]===1)-(degrees[e[0]]===1)-(degrees[e[1]]===1));let[a,b]=extra.shift();add(a,b);degrees[a]++;degrees[b]++}
 let adj=Array.from({length:N},()=>[]);for(let [a,b] of edges){adj[a].push(b);adj[b].push(a)}
 let parcels=(COLS-1)*(ROWS-1),take=Math.min(7,parcels);
 let blocks=shuf(Array.from({length:parcels},(_,i)=>i)).slice(0,take).map((i,j)=>({i,k:LANDMARKS[j]}));
 return {seed,edges,adj,blocks,cols:COLS,rows:ROWS,signature:[...used].sort().join(',')}
}
function generate(seed=Date.now()+(Math.random()*1e7|0)){let best=null;for(let i=0;i<24;i++){let m=generateOnce((seed+i*8191)>>>0),dead=m.adj.filter(x=>x.length<2).length;if(!best||dead<best.dead)best={m,dead};if(!dead)return m}return best.m}
function bfs(map,start,target){let q=[start],prev=Array(N).fill(-1);prev[start]=start;for(let k=0;k<q.length;k++){let a=q[k];if(a===target)break;for(let b of map.adj[a])if(prev[b]===-1){prev[b]=a;q.push(b)}}if(prev[target]<0)return [];let out=[target];while(out[0]!==start)out.unshift(prev[out[0]]);return out}
function verifyMazeConnectivity(map=state.map){let paths=CATS.map(m=>bfs(map,m.start,m.goal));return {pass:paths.every(p=>p.length>0),paths}}
const state={map:generate(),mission:0,completed:[false,false,false],node:0,edge:null,walk:[0],angle:0,traffic:false,sound:true,hint:false,celebrate:false,drag:null};let ht=null,ct=null,audio=null,previewOpen=false;
function pos(){if(!state.edge)return XY(state.node);let a=XY(state.edge.a),b=XY(state.edge.b),t=state.edge.t;return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}}
function cancelTimers(){if(ht)window.clearTimeout(ht);if(ct)window.clearTimeout(ct);ht=ct=null;state.hint=false;state.celebrate=false}
function select(i){if(i<0||i>2||state.completed[i])return;cancelTimers();state.mission=i;state.node=CATS[i].start;state.edge=null;state.walk=[state.node];state.angle=0;state.drag=null;announce(CATS[i].zh+' 送信任務');render()}
function newMap(){cancelTimers();let old=state.map.signature,m=generate();for(let i=0;i<4&&m.signature===old;i++)m=generate(Date.now()+i*137);state.map=m;state.completed=[false,false,false];state.traffic=false;select(0)}
function announce(m){$('live').textContent=m}
function unlock(){if(!state.sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A();if(audio?.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(f,end,dur=.13,vol=.025,delay=0){if(!state.sound||!audio)return;try{let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur+.02)}catch{}}
function deliver(){if(state.completed[state.mission])return false;state.completed[state.mission]=true;state.drag=null;state.hint=false;state.celebrate=true;[660,523,698,880].forEach((f,i)=>tone(f,f*1.005,.22,.028,i*.11));announce(state.completed.every(Boolean)?'三封信全部送到了！下一張地圖來囉！':'信件送達！');if(ct)window.clearTimeout(ct);ct=window.setTimeout(()=>{state.celebrate=false;if(state.completed.every(Boolean))newMap();else{let n=state.completed.findIndex(x=>!x);if(n>=0)select(n);else render()}},1450);render();return true}
function arrive(n){state.node=n;state.edge=null;let i=state.walk.indexOf(n);if(i>=0)state.walk=state.walk.slice(0,i+1);else state.walk.push(n);tone(300,390,.09,.012);if(n===CATS[state.mission].goal)return deliver();return false}
function beginDrag(p,id){if(state.completed[state.mission]||state.drag!==null)return false;let a=pos();if(Math.hypot(p.x-a.x,p.y-a.y)>48)return false;unlock();state.drag=id;return true}
function moveDrag(p,id){
 if(state.drag!==id||state.completed[state.mission])return false;let steps=0;
 while(steps++<N){
  if(state.edge){let e=state.edge,a=XY(e.a),b=XY(e.b),dx=b.x-a.x,dy=b.y-a.y,raw=((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy),nt=clamp(raw,0,1);state.angle=Math.atan2(dy,dx)*180/Math.PI+(nt<e.t-0.001?180:0);e.t=nt;
   if(raw>=.98){if(arrive(e.b))return true;continue}if(raw<=.02){state.node=e.a;state.edge=null;break}break
  }
  let a=XY(state.node),d=Math.hypot(p.x-a.x,p.y-a.y);if(d<3)break;
  let best=null;for(let b of state.map.adj[state.node]){let q=XY(b),dx=q.x-a.x,dy=q.y-a.y,L=Math.hypot(dx,dy),dot=((p.x-a.x)*dx+(p.y-a.y)*dy)/L,perp=Math.abs((p.x-a.x)*dy-(p.y-a.y)*dx)/L;if(dot>3&&perp<=55&&(!best||perp<best.perp-1||Math.abs(perp-best.perp)<1&&dot>best.dot))best={b,dot,perp,L}}
  if(!best)break;state.edge={a:state.node,b:best.b,t:0};
 }
 updateDynamic();return true
}
function endDrag(id){if(state.drag===id)state.drag=null}
function hintPath(){let target=CATS[state.mission].goal;if(!state.edge)return bfs(state.map,state.node,target).map(XY);let e=state.edge,pa=bfs(state.map,e.a,target),pb=bfs(state.map,e.b,target);let best=e.t+pa.length-1<1-e.t+pb.length-1?pa:pb;return [pos(),...best.map(XY)]}
function hint(){if(state.completed[state.mission])return;unlock();state.hint=true;if(ht)window.clearTimeout(ht);ht=window.setTimeout(()=>{state.hint=false;render()},5000);tone(580,720,.18,.016);render()}
function linePath(points){return points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ')}
function trailPath(){let a=state.walk.map(XY);if(state.edge)a.push(pos());return linePath(a)}
function trackArt(){let pts=state.walk.map(XY);if(state.edge)pts.push(pos());let s='';for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<21)continue;for(let t=19;t<L-2;t+=31){let x=a.x+dx*t/L,y=a.y+dy*t/L;if(dx)s+=E(x,y-9,4,1.5,'#c6a676','none')+E(x,y+9,4,1.5,'#c6a676','none');else s+=E(x-9,y,1.5,4,'#c6a676','none')+E(x+9,y,1.5,4,'#c6a676','none')}}return s}
function roadEdges(map){return map.edges.map(([a,b])=>linePath([XY(a),XY(b)])).join(' ')}
function roadLayer(map){let d=roadEdges(map);return P(d,'none','#faf8e8',47)+P(d,'none','#8e9aaf',41)+P(d,'none','#fbf9ef',2.3,'stroke-dasharray="9 8"')}
function scooter(){return R(-29,-8,13,16,5,'#46545a','#35434a',1.2)+R(17,-8,13,16,5,'#46545a','#35434a',1.2)+P('M-25-11Q-18-16-4-13L18-11Q31-8 31 0Q31 8 18 11L-4 13Q-18 16-25 11Z',G('scooterRed'),'#9b5145',1.4)+P('M-21-9Q-12-13-2-10M-21 9Q-12 13-2 10','none','#f6b4a0',1.3)+R(-20,-9,21,18,7,'#76675c','#594c45',1.3)+P('M-15-5H-5M-15 5H-5','none','#b1a08a',.9)+P('M7-12Q12-14 19-10L23 0L19 10Q12 14 7 12Z','#eba184','#a66d55',1.1)+P('M11-17H15V17H11Z','#7b8b91','#62747b',1.25)+E(13,-18,4,2,'#c7d8d8','#718e95',.8)+E(13,18,4,2,'#c7d8d8','#718e95',.8)+E(25,0,4,6,'#fff2b7','#b7975d',1)+C(24,-1,1.8,'#fffaf0','none')+R(-23,-6,4,12,1.6,'#b94d46','#943e39',.9)+R(-19,-6,9,12,2,'#c9a575','#8b7258',1)+P('M-19-3L-10-3','none','#ecc79d',.9)}
function riderArt(){let p=pos(),m=CATS[state.mission];return '<g id="rider" transform="translate('+p.x+' '+p.y+')" pointer-events="none">'+E(0,4,33,22,'#5e6e73','none',0,'opacity=".2"')+'<g id="vehicle-angle" transform="rotate('+state.angle+')">'+scooter()+'</g>'+boxArt(head(m.sender,true),-24,-43,48,48)+grp(-17,10,envelope(),.26,-14)+'</g>'}
function mapScene(){
 let map=state.map,s=R(0,0,800,560,17,'#dce8d0','#91b3a0',1.7)+R(6,6,788,548,12,'#e7eddb','none');
 s+='<g clip-path="url(#mapClip)">';
 for(let r=0;r<ROWS-1;r++)for(let c=0;c<COLS-1;c++){let a=XY(r*COLS+c),b=XY(r*COLS+c+1),d=XY((r+1)*COLS+c);s+=R(a.x+18,a.y+18,b.x-a.x-36,d.y-a.y-36,12,(r+c)%2?'#cfe2b6':'#dfebcd','#b2c8a0',1.1)}
 for(let o of map.blocks){let r=Math.floor(o.i/(COLS-1)),c=o.i%(COLS-1),a=XY(r*COLS+c),b=XY(r*COLS+c+1),d=XY((r+1)*COLS+c);s+=boxArt(landmark(o.k),a.x+(b.x-a.x)*.22,a.y+(d.y-a.y)*.18,(b.x-a.x)*.56,(d.y-a.y)*.62)}
 s+=roadLayer(map);
 let path=hintPath();if(state.hint&&path.length>1)s+=P(linePath(path),'none','#f8d473',16,'class="hint" opacity=".75"')+P(linePath(path),'none','#fff6cb',3.4,'stroke-dasharray="9 7" class="hint"');
 s+=P(trailPath(),'none','#f7d471',8,'id="trail" stroke-dasharray="10 8"')+P(trailPath(),'none','#fff5c1',2.8,'id="trail-light" stroke-dasharray="10 8"');
 // Distinct mailboxes remain near the road ends, and are linked to their exact graph nodes.
 for(let i=0;i<3;i++){let n=XY(CATS[i].goal),active=state.mission===i&&!state.completed[i];if(active)s+=C(n.x,n.y,31,'none','#edc76a',4,'class="glow"');s+=boxArt(mailbox(i,state.completed[i]),n.x+16,n.y-50,67,64)+boxArt(head(CATS[i].recipient),n.x+27,n.y+4,45,45);if(state.completed[i])s+=C(n.x+55,n.y-39,12,'#7ab27a','#52965c',1.2)+grp(n.x+55,n.y-39,U('tick'),.8)}
 const tr=XY(Math.min(N-1,COLS+1));s+='<g role="button" tabindex="0" data-action="traffic" aria-label="紅綠燈">'+R(tr.x+9,tr.y-46,40,69,9,'#fff9e5','#b1bda3',1.4,'class="hit"')+R(tr.x+16,tr.y-40,26,49,7,'#71818a','#4e676f',1.5)+C(tr.x+29,tr.y-29,6,state.traffic?'#caa4a0':'#e78883','#9b7474',.8)+C(tr.x+29,tr.y-15,6,'#e2c57d','#b2a268',.8)+C(tr.x+29,tr.y-1,6,state.traffic?'#85c58a':'#98ae91','#6b926c',.8)+P('M'+(tr.x+29)+' '+(tr.y+9)+'V'+(tr.y+19),'none','#637c83',3)+'</g>';
 s+='<g id="tracks" pointer-events="none">'+trackArt()+'</g>'+riderArt();
 if(state.celebrate){let n=XY(CATS[state.mission].goal);for(let i=0;i<18;i++){let a=i*2.4,xx=n.x+Math.cos(a)*18,yy=n.y+Math.sin(a)*15;let f=i%3?'#f2c986':'#dba2b3';s+=C(xx,yy,4,f,'none',0,'class="conf" style="--dx:'+(-55+Math.cos(a)*93)+'px;--dy:'+(-35+Math.sin(a)*75)+'px" pointer-events="none"')}s+=grp(n.x-60,n.y-38,C(0,0,22,'#fff5d8','#d8ac55',1.6)+grp(0,0,envelope(),.49),1)}
 return s+'</g>'
}
function button(x,y,w,h,a,label,content,on=false,opt={}){return '<g role="button" tabindex="0" data-action="'+a+'" aria-label="'+esc(label)+'"'+(opt.toggle?' aria-pressed="'+on+'"':'')+'>'+R(x,y+4,w,h,14,'#78918a','none',0,'opacity=".18"')+R(x,y,w,h,14,opt.green?G('green'):on?G('selected'):G('card'),opt.green?'#57966b':on?'#d1ad57':'#abc2be',on?2.5:1.5,'class="hit"')+content+'</g>'}
function missionBanner(){let m=CATS[state.mission],s=R(18,15,904,144,20,'#fffdf5','#a8c1b7',2);s+=boxArt(head(m.sender,true),83,25,124,126)+P('M235 84H300L290 71M300 84L290 97','none','#789ba5',6)+boxArt(mailItem(m.mail),354,30,132,116)+P('M526 84H591L581 71M591 84L581 97','none','#789ba5',6)+boxArt(head(m.recipient),633,25,112,124)+boxArt(mailbox(state.mission,state.completed[state.mission]),742,31,78,96);
 s+=button(828,48,80,78,'diff','目前難度'+DIFFS[diff].label+'，點一下選擇難度',T(868,96,DIFFS[diff].label,24,'#465f60',800));
 if(state.completed.every(Boolean))s+=C(880,36,16,'#8bbd83','#639e69',1.5)+grp(880,36,U('tick'),1.1);return s}
function sidebar(){let s=R(943,15,319,768,20,'#f3f8ef','#a2bcb0',1.8);
 for(let i=0;i<3;i++){let m=CATS[i],y=28+i*158,active=state.mission===i&&!state.completed[i],body=boxArt(head(m.sender,true),963,y+12,108,106)+P('M1080 '+(y+62)+'H1112L1104 '+(y+54)+'M1112 '+(y+62)+'L1104 '+(y+70),'none','#7199a2',4)+boxArt(head(m.recipient),1117,y+7,115,115)+boxArt(mailItem(m.mail),1066,y+91,62,55);
 if(state.completed[i])body+=C(1233,y+17,13,'#86bd84','#589361',1.1)+grp(1233,y+17,U('tick'),.85);
 s+=button(956,y,293,143,'mission:'+i,m.zh,body,active,{toggle:true})}
 let ic=(id,x,y)=>'<g color="#638b98">'+U(id,'translate('+x+' '+y+') scale(1.42)')+'</g>';
 s+=button(956,514,91,78,'new','隨機新地圖',ic('resetIcon',980,530))+button(1057,514,91,78,'hint','路線提示',ic('hintIcon',1080,530),state.hint)+button(1158,514,91,78,'sound',state.sound?'關閉音效':'啟用音效',ic(state.sound?'soundIcon':'muteIcon',1181,530),state.sound,{toggle:true});
 s+=button(956,611,91,72,'preview','A4 預覽',ic('previewIcon',979,623))+button(1057,611,192,72,'print','列印 A4','<g color="#fff">'+U('printIcon','translate(1080 625) scale(1.35)')+'</g>'+T(1197,654,'A4',28,'#fff',800),false,{green:true});
 if(state.completed.every(Boolean))s+=C(1102,733,27,'#e1efce','#87b37c',2)+grp(1102,733,U('tick'),1.5);
 return s}
function screen(){return R(0,0,1280,800,0,G('bg'))+'<g transform="translate(0 28)">'+missionBanner()+'<svg id="map" x="18" y="172" width="904" height="610" viewBox="0 0 800 560" aria-label="直角街區道路">'+mapScene()+'</svg>'+sidebar()+'</g>'}
function render(){$('game').innerHTML=screen()}
function updateDynamic(){let r=$('rider'),v=$('vehicle-angle'),p=pos();if(r)r.setAttribute('transform','translate('+p.x+' '+p.y+')');if(v)v.setAttribute('transform','rotate('+state.angle+')');for(let id of ['trail','trail-light']){let el=$(id);if(el)el.setAttribute('d',trailPath())}let tracks=$('tracks');if(tracks)tracks.innerHTML=trackArt()}
function toggleSound(){state.sound=!state.sound;if(state.sound)unlock();render()}
function setDiff(key){if(!DIFFS[key]||key===diff)return;diff=key;store.set('diff',key);applyGrid();if(window.KPBDiffPicker)KPBDiffPicker.refresh();newMap()}
function action(a){if(a==='diff'){if(window.KPBDiffPicker)KPBDiffPicker.open()}else if(a.startsWith('mission:'))select(+a.slice(8));else if(a==='new')newMap();else if(a==='hint')hint();else if(a==='sound')toggleSound();else if(a==='traffic'){unlock();state.traffic=!state.traffic;tone(500,670,.16,.018);render()}else if(a==='preview')showPreview();else if(a==='print')printSheet()}
function eventPoint(e){let m=$('map'),pt=m.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(m.getScreenCTM().inverse())}
$('game').addEventListener('pointerdown',e=>{if(e.target.closest('[data-action]')||!e.target.closest('#map'))return;if(beginDrag(eventPoint(e),e.pointerId)){e.preventDefault();try{$('game').setPointerCapture(e.pointerId)}catch{}}});
$('game').addEventListener('pointermove',e=>{if(state.drag===e.pointerId){e.preventDefault();moveDrag(eventPoint(e),e.pointerId)}});for(let name of ['pointerup','pointercancel','lostpointercapture'])$('game').addEventListener(name,e=>{endDrag(e.pointerId);try{$('game').releasePointerCapture(e.pointerId)}catch{}});
$('game').addEventListener('click',e=>{let a=e.target.closest('[data-action]');if(a)action(a.getAttribute('data-action'))});$('game').addEventListener('keydown',e=>{let a=e.target.closest('[data-action]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();action(a.getAttribute('data-action'))}});
let previewMap=null,printedMap=null;
function printMaze(map){
 // Render the SAME graph geometry and land parcels as gameplay. No hint or
 // completed trail is printed; all three sending missions are reusable.
 let art=R(0,0,800,560,17,'#e7efdf','#9bb8a4',1.7)+R(6,6,788,548,12,'#edf3e6');
 for(let r=0;r<ROWS-1;r++)for(let c=0;c<COLS-1;c++){let a=XY(r*COLS+c),b=XY(r*COLS+c+1),d=XY((r+1)*COLS+c);art+=R(a.x+18,a.y+18,b.x-a.x-36,d.y-a.y-36,12,(r+c)%2?'#d3e5bd':'#e3eed0','#b2c8a0',1)}
 for(let o of map.blocks){let r=Math.floor(o.i/(COLS-1)),c=o.i%(COLS-1),a=XY(r*COLS+c),b=XY(r*COLS+c+1),d=XY((r+1)*COLS+c);art+=boxArt(landmark(o.k),a.x+(b.x-a.x)*.22,a.y+(d.y-a.y)*.18,(b.x-a.x)*.56,(d.y-a.y)*.62)}
 art+=roadLayer(map);
 const marks=['#5c9ec1','#d4939f','#85ad77'];
 for(let i=0;i<3;i++){let m=CATS[i],a=XY(m.start),b=XY(m.goal),col=marks[i];
  art+=C(a.x,a.y,22,'#fffef6',col,4)+C(b.x,b.y,22,'#fffef6',col,4)+grp(a.x,a.y,envelope('#fff4df'),.37)+boxArt(head(m.sender,true),a.x-89,a.y-39,73,73)+boxArt(mailbox(i),b.x+17,b.y-49,64,64)+boxArt(head(m.recipient),b.x+29,b.y+7,43,43);
 }
 return art
}
function worksheet(map=state.map){
 let s=R(0,0,794,1123,0,'#fffef9')+T(397,56,'【魔法郵差】A4 全彩直角街區寄信大迷宮',27,'#334e53',900)+T(397,89,'家長引導：沿著道路畫線，把信送到相同顏色的信箱。',16,'#52656a',500);
 s+='<svg x="32" y="114" width="730" height="511" viewBox="0 0 800 560" preserveAspectRatio="xMidYMid meet" overflow="hidden">'+printMaze(map)+'</svg>';
 s+=R(33,650,728,438,15,'#edf4e9','#bbd3c2',1.6)+T(52,686,'郵差任務打卡與彩色郵票區',23,'#3a5c5b',800,'start');
 const marks=['#5c9ec1','#d4939f','#85ad77'];
 for(let i=0;i<3;i++){let x=47+i*242,m=CATS[i],y=710;s+=R(x+5,y,226,191,13,['#dbeaf1','#fbe0df','#e6f1d5'][i],marks[i],1.7,'stroke-dasharray="5 4"')+boxArt(head(m.sender,true),x+12,y+11,80,81)+P('M'+(x+95)+' '+(y+49)+'H'+(x+126)+'L'+(x+119)+' '+(y+42)+'M'+(x+126)+' '+(y+49)+'L'+(x+119)+' '+(y+56),'none',marks[i],3.4)+boxArt(head(m.recipient),x+137,y+12,72,77)+boxArt(mailItem(m.mail),x+58,y+83,115,98)+R(x+6,925,21,21,4,'#fff',marks[i],1.7)+T(x+37,942,['小熊寄餅乾信','小兔寄禮物信','柴犬寄明信片'][i],15.3,'#46635f',700,'start')+T(x+7,977,['送到貓頭鷹家','送到松鼠家','送到鴨子家'][i],15.3,'#46635f',600,'start')}
 s+=T(397,1060,'每送到一封信，就在對應格子打勾。',17,'#48665e',600);return s
}
function prepareSheet(map=previewOpen&&previewMap?previewMap:state.map){printedMap=map;$('sheet').innerHTML=worksheet(map)}
function showPreview(){previewMap=state.map;previewOpen=true;prepareSheet(previewMap);$('preview').classList.add('open');$('preview').setAttribute('aria-hidden','false');$('back').focus()}
function hidePreview(){previewOpen=false;previewMap=null;$('preview').classList.remove('open');$('preview').setAttribute('aria-hidden','true')}
function shufflePrint(){let old=previewMap||state.map,m=generate();for(let i=0;i<20&&m.signature===old.signature;i++)m=generate(Date.now()+i*197+7331);previewMap=m;prepareSheet(m)}
function currentPrint(){previewMap=state.map;prepareSheet(previewMap)}
function printSheet(){prepareSheet(previewOpen&&previewMap?previewMap:state.map);window.print()}
$('back').addEventListener('click',hidePreview);$('current-map').addEventListener('click',currentPrint);$('shuffle-map').addEventListener('click',shufflePrint);$('print-preview').addEventListener('click',printSheet);window.addEventListener('beforeprint',()=>prepareSheet(previewOpen&&previewMap?previewMap:state.map));
window.verifyMaze=function(){let maps=Array.from({length:5},(_,i)=>generate(9871+i*1337));let orth=maps.every(m=>m.edges.every(([a,b])=>{let p=XY(a),q=XY(b);return p.x===q.x||p.y===q.y}));let connected=maps.every(m=>verifyMazeConnectivity(m).pass&&Array.from({length:N},(_,i)=>bfs(m,0,i)).every(p=>p.length));let random=new Set(maps.map(m=>m.signature)).size>=2;return {pass:orth&&connected&&random,orthogonal:orth,connectivity:connected,distinctMaps:new Set(maps.map(m=>m.signature)).size}};
window.SELF_CHECK=()=>{let m=window.verifyMaze(),c=[{name:'5 randomized orthogonal connected maps',pass:m.pass,details:m},{name:'viewport',pass:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight},{name:'finite SVG',pass:!screen().includes('NaN')}];return {pass:c.every(t=>t.pass),checks:c}};
window.verifyMazeConnectivity=verifyMazeConnectivity;window.__postQA={generate,bfs,XY,screen,worksheet,printMaze,roadEdges,previewMap:()=>previewMap,printedMap:()=>printedMap,action,beginDrag,moveDrag,endDrag,pos,hintPath,animal,head,landmark,mailbox,mailItem,snapshot:()=>JSON.parse(JSON.stringify(state)),previewOpen:()=>previewOpen};
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>diff,setDiff});
render();prepareSheet();
