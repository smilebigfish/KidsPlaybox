'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const TAU=Math.PI*2, ink='#74452e',milk='#fff3cf', leaf='#94b464';
function grad(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function brush(c){
 c.lineJoin='round';c.lineCap='round';
 function paint(p,f,s=ink,w=3.1){
  if(f){c.fillStyle=f;c.fill(p,'evenodd')}
  if(s&&w){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  return p
 }
 function path(d,...a){return paint(new Path2D(d),...a)}
 function line(d,s=ink,w=2){return path(d,null,s,w)}
 function oval(x,y,rx,ry,f,s=ink,w=3.1,rot=0){
  const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,TAU);return paint(p,f,s,w)
 }
 function dot(x,y,r,f,s=null,w=2.4){return oval(x,y,r,r,f,s,w)}
 function box(x,y,w,h,r,f,s=ink,l=3){const p=new Path2D();
  p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
  return paint(p,f,s,l)}
 function turn(x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
 function clip(p,fn){c.save();c.clip(p,'evenodd');fn();c.restore()}
 function wash(a,b,y=-70,h=140){return grad(c,-22,y,19,y+h,a,b)}
 function eye(x,y,r=4){oval(x,y,r,r*1.22,'#603826',null);dot(x-r*.23,y-r*.52,r*.32,'#fff8df')}
 function cheeks(x,y){oval(x,y,7,4,'#f59780b0',null)}
 function shine(d,w=5){line(d,'#ffffedb8',w)}
 function star(x,y,r,f,s=ink,w=2.4){
  const p=new Path2D();for(let i=0;i<10;i++){let a=i*Math.PI/5,t=i%2?r*.52:r;p.lineTo(x+Math.sin(a)*t,y-Math.cos(a)*t)}p.closePath();return paint(p,f,s,w)
 }
 return {path,line,oval,dot,box,turn,clip,wash,eye,cheeks,shine,star,paint}
}
const ITEMS=[];
function item(id,name,category,x,y,draw){ITEMS.push({id,name,category,anchorX:x/200,anchorY:y/200,draw})}
function drawItem(ctx,id,size){
 const it=ITEMS.find(v=>v.id===id);
 ctx.save();ctx.scale(size/200,size/200);it.draw(ctx);ctx.restore()
}
item('snail','蝸牛','animal',-23,-9,c=>{
 const {path,line,oval,dot,wash,clip,shine,eye,cheeks}=brush(c);
 path('M-88 66Q-77 60 -67 52Q-43 16 14 31Q68 42 95 24Q77 65 27 73Q-17 83 -62 57L-84 72Z',wash('#d7de94','#a8b461',25,53));
 line('M-68 55Q1 43 83 33M-24 50 8 66M10 46 44 61M44 40 65 49','#80813e',1.6);
 const body=wash('#fff3d6','#f4ca8e',-25,85);
 for(let [x,y,u,v] of [[50,-23,45,-61],[66,-21,76,-57]]){
  const d='M'+x+' '+y+'Q'+(x-2)+' -41 '+u+' '+v;
  line(d,ink,7);line(d,'#ffdfaf',3);dot(u,v,5,'#ffe0ae',ink,2.2)
 }
 path('M-79 44Q-70 36 -45 32L1 25Q30 17 35 -8C40 -37 75 -39 76 -10Q76 24 45 42Q31 52 14 50Q4 48 -4 51Q-19 56 -37 51Q-47 48 -63 51Q-83 53 -79 44Z',body);
 line('M-70 45Q-61 42 -38 45T1 45T33 43Q54 34 59 25','#dc9f65',2);
 eye(49,-11,2.8);eye(66,-12,2.8);line('M54 -6Q58 -1 62 -7',ink,2.1);cheeks(44,-4);cheeks(71,-5);
 for(let i=0;i<5;i++)dot(22+i*5,32-i*3,1.8,'#dc9e66');
 const shell=path('M-22 39C-48 40 -73 23 -72 -10C-72 -42 -50 -62 -20 -61C12 -60 31 -38 31 -8Q31 -2 39 -4Q34 17 9 26Q-5 40 -22 39Z',wash('#ffcab5','#e88177',-60,100));
 clip(shell,()=>{
   for(let i=0;i<11;i++){
    c.save();c.translate(-24,-9);c.rotate(i*TAU/11+.23);
    path('M0 0Q6 -20 -9 -63L11 -63Q11 -29 0 0','#fff1d594',null);c.restore()
   }
   line('M-70 5Q-51 54 -9 32M9 25Q22 8 39 1','#b75b4d69',7);
   shine('M-61 -28Q-55 -44 -36 -50',6);shine('M-26 -52L-22 -52',5)
 });
 line('M9 26C27 -4 7 -38 -23 -36C-57 -34 -60 12 -29 16C-6 19 0 -12 -19 -15C-35 -18 -36 -1 -27 0Q-22 1 -22 -4','#8c4b36',3.1)
});
item('ladybug','瓢蟲','animal',-18,8,c=>{
 const {path,line,oval,dot,wash,turn,shine,eye,cheeks}=brush(c);
 for(let s of [-1,1]){c.save();c.scale(s,1);line('M29 -46Q40 -74 56 -73M58 -14 76 -24 85 -19M60 20 83 19 89 30M46 53 62 71 60 78',ink,5);dot(56,-73,6,'#764633');c.restore()}
 oval(0,-44,43,36,wash('#986043','#563527'));oval(0,-55,30,20,'#ffdcac',null);
 for(let s of [-1,1]){eye(s*12,-59);cheeks(s*20,-52)}
 line('M-5 -52Q0 -46 5 -52');
 oval(0,17,65,62,'#673e31');
 for(let s of [-1,1]){c.save();c.scale(s,1);
 path('M0 -28C27 -47 72 -18 69 22Q68 55 38 73Q15 84 9 55Q0 8 0 -28Z',wash('#ff9570','#d74332',-32,105));
 for(let [x,y,r] of [[24,-9,10],[48,19,12],[29,48,10]])dot(x,y,r,'#643828');
 shine('M41 -17Q52 -11 56 -2');c.restore()}
});
item('whale','小鯨魚','animal',-36,-16,c=>{
 const {path,line,oval,dot,clip,wash,shine,eye,cheeks}=brush(c);
 path('M46 8Q69 10 66 -21Q45 -21 46 -47Q68 -48 74 -34Q81 -51 96 -50Q99 -28 81 -21Q79 44 18 57Z',wash('#bde2e8','#72a9c5'));
 let b=path('M59 4C52 -47 -10 -64 -55 -38Q-99 -15 -87 26C-75 72 20 83 61 35Q73 21 75 3',wash('#aad9e9','#689bc0',-50,110),null);
 clip(b,()=>{path('M-92 14Q-45 54 61 27Q-8 100 -89 50Z','#ffebca',ink,2.4);
 for(let x=-79;x<33;x+=14)line('M'+x+' '+(34-0.0023*(x+15)**2)+'q6 29 26 40','#c89971',1.6)});
 line('M58 7C52 -47 -10 -64 -55 -38Q-99 -15 -87 26C-75 72 20 83 61 35Q73 21 75 3',ink,3.2);
 path('M-3 17Q4 48 32 39Q28 19 13 15',wash('#90c1d9','#6997b8'),ink,2.7);
 eye(-44,1,5.5);cheeks(-33,11);line('M-88 9Q-82 25 -62 18',ink,3);
 shine('M-69 -16Q-62 -26 -48 -30',6);
 path('M-18 -48Q-25 -69 -40 -67C-58 -67 -49 -88 -34 -80Q-19 -74 -16 -57Q-12 -83 3 -84C17 -86 18 -69 6 -70Q-7 -71 -11 -48Z','#97d7e8','#578fa9',2.3);
 for(const [x,y] of [[-57,-59],[19,-60],[-18,-87]])dot(x,y,3.7,'#85c9e2')
});
item('owl','貓頭鷹','animal',0,-19,c=>{
 const {path,line,oval,dot,wash,shine,cheeks}=brush(c);
 for(const x of [-25,25])oval(x,74,16,9,'#efad54');
 path('M-59 -27Q-77 32 -49 62Q-35 79 0 77Q44 82 57 49Q71 18 58 -28L69 -78Q43 -78 32 -64Q0 -77 -31 -64Q-53 -80 -69 -78Z',wash('#e5ac6c','#a46643'));
 oval(0,34,43,42,'#ffe1ab',ink,2);
 for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)line('M'+(i*19-7)+' '+(29+13*j)+'q7 11 14 0','#bf8851',3);
 for(let s of [-1,1]){
  c.save();c.scale(s,1);path('M43 5Q77 -2 61 56Q37 44 43 5',wash('#cb8c55','#985934'));
  dot(27,-20,31,'#ffefd0',ink,2.4);dot(26,-20,21,'#ffbe51',ink,2);dot(24,-20,15,'#523228');dot(19,-26,5.5,'#fffaf0');dot(30,-16,2.6,milk);cheeks(44,7);c.restore()}
 path('M-10 0Q0 -10 10 0L0 13Z','#ffad40',ink,2.5);
 line('M-11 -59 0 -49 11 -59','#fce1b3',4)
});
item('hedgehog','小刺蝟','animal',-19,-38,c=>{
 const {path,line,oval,dot,wash,eye,cheeks}=brush(c);
 for(let x of [-38,35])oval(x,59,15,10,'#d8ac81');
 path('M-67 48 -86 34 -76 24 -94 7 -80 0 -91 -22 -73 -23 -77 -42 -57 -41 -53 -62 -35 -54 -22 -73 -7 -61 8 -74 21 -57 39 -62 43 -44 63 -42 60 -22 77 -16 63 25 29 50Z',wash('#bd8252','#79402c'));
 for(let [x,y] of [[-55,-23],[-30,-43],[-10,-31],[11,-46],[30,-30],[-60,4],[-37,-9],[-48,20]])line('M'+x+' '+y+'l-4 -8 10 4','#f3bf85',3);
 path('M-69 33Q-25 38 -12 0C-4 -40 44 -43 61 -10Q70 7 86 9Q88 36 51 53Q-41 78 -69 33Z',wash('#fff1c8','#eabb85',-28,99));
 oval(9,-16,12,14,'#e8b986',ink,2.5);oval(10,-14,6,7,'#d89173',null);eye(45,3,4.9);cheeks(37,15);line('M54 20Q61 27 68 17',ink,2.5);
 oval(85,9,9,7,'#573626');dot(82,6,2.4,'#fff7dc')
});
item('octopus','章魚','animal',-25,42,c=>{
 const {path,line,dot,oval,wash,eye,cheeks,shine}=brush(c);
 const pink=wash('#ffbfaf','#d687ab');
 path('M-45 10C-72 -20 -56 -77 0 -77C56 -77 72 -20 45 10Q58 34 74 18C89 0 102 34 72 46Q62 50 49 44C77 78 30 90 28 60L24 44Q21 55 13 67C8 79 -11 80 -12 64L-15 44Q-24 71 -48 67Q-69 61 -49 39C-71 53 -92 39 -92 21Q-90 6 -77 15Q-60 33 -45 10Z',pink);
 line('M-81 24Q-78 36 -63 33M-41 52Q-34 55 -30 45M2 62 6 48M44 58 41 49M66 36Q75 35 80 29','#ffe4cf',5);
 for(let [x,y] of [[-67,39],[-55,33],[-34,61],[-24,53],[10,62],[15,50],[51,55],[68,41],[78,36]])dot(x,y,2.4,'#fff2d5');
 for(let s of [-1,1]){eye(s*24,-20,5);cheeks(s*35,-8)}
 oval(0,-7,10,8,'#ffccba',ink,2.2);dot(0,-7,3.5,ink);shine('M-40 -45Q-34 -55 -22 -60',7);dot(-11,-64,3,milk)
});
item('strawberry','草莓','food',-12,3,c=>{
 const {path,line,oval,wash,shine}=brush(c);
 path('M0 -45C-48 -73 -90 -36 -65 18Q-36 82 0 85Q35 85 67 16C90 -38 43 -70 0 -45Z',wash('#ff9079','#df3e3b',-48,125));
 for(let [y,n] of [[-20,4],[1,5],[22,4],[43,3],[62,2]])for(let i=0;i<n;i++){
 let x=(i-(n-1)/2)*21;oval(x,y+Math.cos(i*2)*3,3.2,5.2,'#ffe9a2','#b95138',1.2,x*.007)}
 shine('M-57 -9Q-57 -26 -45 -33',6);
 path('M-5 -52Q-13 -76 2 -86L11 -80Q0 -69 5 -53Q39 -75 54 -52L26 -41Q44 -35 42 -19Q16 -21 7 -32Q3 -20 -5 -14L-17 -33Q-37 -19 -48 -23L-34 -41 -59 -47Q-44 -68 -5 -52Z',wash('#bfd781','#729d49',-85,68));
 line('M-31 -49 -5 -43 25 -49M-5 -43 -5 -31','#618337',2)
});
item('watermelon','西瓜片','food',0,37,c=>{
 const {path,line,oval,wash,shine}=brush(c);
 path('M-93 29 -5 -71Q0 -77 5 -71L93 29Q0 118 -93 29Z',wash('#b0d07e','#639c58',30,45));
 path('M-84 18 -5 -71Q0 -77 5 -71L84 18Q0 99 -84 18Z','#fff1bc','#819c4a',1.8);
 path('M-77 11 -5 -71Q0 -77 5 -71L77 11Q0 83 -77 11Z',wash('#ffab89','#ec564a',-73,122),'#db5941',1.5);
 line('M-93 29 -5 -71Q0 -77 5 -71L93 29',ink,3.1);
 for(let [x,y] of [[0,-40],[-19,-17],[19,-17],[-47,4],[0,8],[47,4],[-25,22],[25,22]])oval(x,y,3.5,6.6,'#613a28',null,0,-x*.012);
 shine('M-58 1 -32 -30',5)
});
item('pineapple','鳳梨','food',0,17,c=>{
 const {path,line,oval,dot,clip,wash}=brush(c);
 path('M-30 -23Q-34 -45 -60 -56Q-30 -64 -20 -48L-35 -79Q-12 -74 -6 -60L1 -92Q17 -76 13 -58Q26 -74 43 -75L28 -46Q42 -60 62 -51L27 -19Z',wash('#b6cf77','#598947',-88,71));
 line('M-21 -34 -32 -44M-6 -35 -9 -56M11 -36 20 -53','#568048',3);
 const fruit=oval(0,22,56,65,wash('#ffe692','#ee9d30',-38,123));
 clip(fruit,()=>{
  for(let i=-5;i<=5;i++){line('M-64 '+(i*32-62)+'l128 150M-64 '+(i*32+88)+'l128 -150','#bf762d',2.5)}
  for(let j=-4;j<=4;j++)for(let i=-2;i<=2;i++){let x=i*27.3+(j%2?13.6:0),y=13+j*16;line('M'+(x-3)+' '+(y-2)+'l3 3 3 -3','#b97729',2);dot(x-2,y-5,1.8,milk)}
 })
});
item('cupcake','杯子蛋糕','food',4,-40,c=>{
 const {path,line,oval,dot,clip,wash,shine}=brush(c);
 const wrap=path('M-62 9H62L49 73Q0 86 -49 73Z',wash('#f9c6b1','#e99682',13,68));
 clip(wrap,()=>{for(let x=-48;x<=48;x+=16)line('M'+x+' 12L'+(x*.76)+' 79','#fff3cc',8)});
 const icing=wash('#fff9e2','#f6cd95',-45,79);
 path('M-58 -6Q-69 -26 -39 -33Q-40 -55 4 -59Q48 -56 44 -30Q69 -22 57 -6C82 14 57 35 37 20Q21 36 0 21Q-20 36 -38 20C-63 37 -81 8 -58 -6Z',icing);
 line('M-58 -6Q-10 0 44 -30M-39 -33Q-7 -26 14 -46','#ae6b44',2.5);
 line('M5 -61Q4 -80 24 -89',ink,3.4);dot(2,-60,17,wash('#ff9b7c','#d33934',-76,32),ink,2.8);shine('M-8 -63 -5 -68',3.6);
 for(const [x,y,col] of [[-45,8,'#fa916b'],[-25,-18,'#70adab'],[8,6,'#dc7a84'],[32,-7,'#8bb56a'],[48,7,'#edb047']])line('M'+x+' '+y+'l5 -4',col,4)
});
item('donut','甜甜圈','food',-15,-49,c=>{
 const {path,line,oval,dot,wash,shine}=brush(c);
 path('M-85 1A85 76 0 1 0 85 1A85 76 0 1 0 -85 1M-28 -2A28 24 0 1 0 28 -2A28 24 0 1 0 -28 -2',wash('#ffd691','#d88748'));
 path('M-82 -5C-79 -49 -44 -74 0 -74C45 -74 82 -46 82 -7Q83 18 67 16Q68 43 46 38Q33 63 13 51Q-7 71 -24 50Q-51 58 -55 35Q-76 38 -73 12Q-84 10 -82 -5ZM-30 -6C-31 -41 28 -43 31 -8Q33 17 14 13Q3 25 -10 14Q-29 19 -30 -6Z',wash('#ffc6c8','#f28799',-76,126),'#a4513c',2.7);
 for(let i=0;i<17;i++){let a=i*TAU/17, x=Math.cos(a)*(51+6*Math.sin(i*11)), y=Math.sin(a)*(43+6*Math.cos(i*4))-10;line('M'+x+' '+y+'l'+(i%3?6:-5)+' '+(i%2?5:-5),['#fff5bf','#71b4b1','#ae5b43','#fcce51'][i%4],4.5)}
 shine('M-68 -25Q-60 -43 -45 -48',5)
});
item('carrot','紅蘿蔔','food',12,-12,c=>{
 const {path,line,oval,wash,turn,shine}=brush(c);
 turn(0,0,.54,()=>{
 path('M-12 -28Q-56 -49 -37 -69Q-26 -76 -13 -56Q-20 -95 0 -96Q20 -92 13 -56Q33 -83 44 -64Q54 -46 11 -28Z',wash('#bad575','#61903c',-93,65));
 line('M0 -31 0 -77M0 -33 32 -57M0 -34 -30 -55','#537f3b',2.6);
 path('M-38 -8Q-42 -42 0 -41Q42 -42 38 -8Q29 48 5 91Q0 98 -5 91Q-31 41 -38 -8Z',wash('#ffb459','#eb7029',-44,128));
 line('M-37 -6 -16 -6M35 7 13 7M-30 21 -12 21M24 41 7 41M-15 61 -3 61M20 -20 36 -20','#b45225',3);
 shine('M-26 -15Q-26 -26 -14 -29',6);shine('M-21 7 -20 11',4)
 })
});
item('umbrella','雨傘','object',12,-42,c=>{
 const {path,line,box,clip,dot,wash,turn,shine}=brush(c);
 turn(0,0,.32,()=>{
  line('M0 -85V61Q0 83 -17 83Q-33 83 -33 66',ink,8);line('M0 -85V61Q0 83 -17 83Q-33 83 -33 66','#e9bd82',3.5);
  line('M0 52V61Q0 83 -17 83Q-33 83 -33 66',ink,13);line('M0 52V61Q0 83 -17 83Q-33 83 -33 66','#d99659',7);
  let top=path('M-87 4C-86 -38 -48 -75 0 -75Q78 -72 87 4Q67 -10 44 4Q20 -11 0 4Q-21 -11 -44 4Q-65 -10 -87 4Z',wash('#ffda90','#e38e5e',-75,84));
  clip(top,()=>{path('M-44 4Q-37 -56 0 -75Q35 -62 44 4Q17 -10 0 4Q-20 -10 -44 4Z',wash('#fff0c2','#f2b774',-70,78),ink,2);
  for(let y=-65,j=0;y<8;y+=19,j++)for(let x=-86+(j%2)*10;x<87;x+=21)dot(x,y,4.6,'#fff8e1e0')});
  line('M0 -75V4',ink,2);shine('M-62 -35Q-55 -46 -38 -55',5)
 })
});
item('alarm_clock','雙鈴鬧鐘','object',-28,-42,c=>{
 const {path,line,box,oval,dot,wash,turn,shine}=brush(c);
 box(-11,-74,22,11,4,'#ebaf61');line('M0 -60V-50',ink,6);
 for(const s of [-1,1]){
 c.save();c.scale(s,1);line('M37 55 49 78',ink,12);line('M37 55 49 78','#c18652',6);
 turn(49,-54,.58,()=>{line('M0 -29V25',ink,6);path('M-30 4A30 26 0 0 1 30 4Z',wash('#ffe491','#e99e41',-25,31));shine('M-20 -7Q-17 -13 -11 -14',4)});c.restore()}
 dot(0,10,65,wash('#bce5d1','#74b5aa'),ink,3.5);dot(0,10,53,'#fff7df',ink,2.8);
 for(let i=0;i<12;i++)turn(0,10,i*TAU/12,()=>line('M0 -45V-39',ink,i%3?2.5:4));
 line('M-23 -10 0 10 24 -20',ink,5);line('M0 10 23 30','#db6743',3);dot(0,10,6,'#f3b052',ink)
});
item('hot_air_balloon','熱氣球','object',0,-22,c=>{
 const {path,line,box,clip,wash,shine}=brush(c);
 line('M-23 35 -15 71H15L23 35M0 43V78',ink,2.7);
 box(-20,62,40,27,5,wash('#f5c180','#c0854d',62,30));
 line('M-18 71H18M-18 80H18M-9 65V87M1 65V87M10 65V87','#a57141',1.5);
 const top=path('M-14 47C-23 31 -66 8 -66 -32C-66 -107 66 -107 66 -32C66 9 23 31 14 47Z',wash('#ffbc92','#e77a56',-84,126));
 path('M-12 46C-51 -6 -49 -76 0 -88C49 -76 51 -6 12 46Z',wash('#fff4ce','#ffd990',-88,122),ink,2.3);
 path('M-6 46C-21 -11 -20 -79 0 -88C20 -79 21 -11 6 46Z',wash('#a5d9df','#6ba9ba',-87,129),ink,2);
 box(-17,41,34,10,4,'#e5aa61',ink,2.6);
 shine('M-53 -41Q-50 -58 -34 -68',6)
});
item('sailboat','帆船','object',-10,-16,c=>{
 const {path,line,dot,wash}=brush(c);
 line('M-5 -83V40',ink,6);
 path('M-4 -82Q11 -90 39 -75L-4 -62Z','#ec6f51');
 path('M-13 -58Q-31 -8 -79 18L-13 18Z',wash('#ffbc99','#e87854'));
 path('M4 -60Q55 -40 75 17L4 17Z',wash('#fff5d3','#f7ce86'));
 path('M4 -38Q32 -25 46 17H62Q46 -29 4 -52Z','#e89760',null);
 path('M-88 30H88L61 63Q0 75 -61 63Z',wash('#f6bd79','#be7445',27,40));
 line('M-75 43H74','#99623a',2.4);
 for(let x=-42;x<44;x+=21)dot(x,53,5,'#fff4cc',ink,2.2);
 line('M-86 73q14 11 28 0t28 0t28 0t28 0t28 0t28 0','#7fb4c1',5)
});
item('locomotive','小火車頭','object',-45,20,c=>{
 const {path,line,dot,box,wash,turn,shine}=brush(c);
 path('M43 -55C62 -55 67 -71 52 -73Q48 -88 28 -82Q18 -91 5 -84C-19 -86 -15 -60 2 -64Q14 -56 26 -62Z','#ffeed5','#967057',2.4);
 box(29,-42,24,40,4,'#527f98');box(23,-48,36,12,4,'#e19162');
 box(-80,-42,61,85,5,wash('#fb9b76','#d55542'));
 box(-88,-54,77,16,7,'#71a5b4');box(-69,-28,36,34,6,'#ffedbf');shine('M-61 -9 -50 -20',5);
 box(-19,-8,85,51,9,wash('#97ccda','#558da9',-8,53));
 box(53,-13,18,57,6,'#e27b56');
 dot(73,9,11,'#ffde79',ink);
 box(-89,33,179,13,5,'#ae6947');
 for(const x of [-49,10,57]){let r=x<0?27:20;dot(x,50,r,'#744632',ink,3);dot(x,50,r-5,'#f1b65d');
 for(let j=0;j<6;j++)turn(x,50,j*TAU/6,()=>line('M0 0V'+(6-r),'#ae6738',2.7));dot(x,50,6,milk,ink,2.2)}
});
item('crown','皇冠','object',0,-8,c=>{
 const {path,line,dot,box,wash,shine}=brush(c);
 path('M-68 56 -87 -47Q-54 -24 -40 -13L0 -69 40 -13 87 -47 68 56Z',wash('#fff19c','#eba035'));
 for(const x of [-84,0,84])dot(x,x?-46:-68,9,'#ffcb56',ink);
 for(const x of [-47,0,47]){
  const y=x?10:-6;dot(x,y,x?13:18,'#ffe8a1',ink,2.1);dot(x,y,x?9:13,x?'#83c6ce':'#ed7f83',ink,2.2);dot(x-3,y-4,3,'#fff4db')
 }
 path('M-69 30Q-52 17 -35 30Q-17 15 0 30Q17 15 35 30Q52 17 69 30V56H-69Z','#fff1bd',ink,2.4);
 box(-73,43,146,19,7,'#f8bc47');line('M-64 50H60','#fff0af',3)
});
item('sunflower','向日葵','nature',1,-28,c=>{
 const {path,line,oval,dot,turn,wash,shine}=brush(c);
 line('M-2 0Q13 42 -3 88',ink,11);line('M-2 0Q13 42 -3 88','#80a256',5);
 path('M1 72Q-47 80 -65 38Q-19 26 1 72ZM4 59Q18 21 63 29Q53 64 4 59Z',wash('#c2d67f','#769d4e',31,49));
 line('M-45 47 -3 69M10 55 44 37','#648343',2);
 for(let i=0;i<16;i++)turn(0,-23,i*TAU/16,()=>oval(0,-43,13,25,i%2?'#f5a538':'#ffc94c',ink,2.4));
 for(let i=0;i<8;i++)turn(0,-23,(i+.25)*TAU/8,()=>{oval(0,-40,13,23,wash('#ffe578','#f4a032',-59,40),'#a76527',2);line('M0 -37V-48','#e7932e',2)});
 dot(0,-23,34,wash('#bd7c3c','#78402b',-55,65),ink,3.2);
 for(let j=0;j<22;j++){let r=5.6*Math.sqrt(j),a=j*2.4;dot(Math.cos(a)*r,Math.sin(a)*r-23,2.45,'#f3be6e')}
});
item('rainbow_cloud','彩虹雲','nature',-34,-24,c=>{
 const {path,line,dot,shine,star,wash}=brush(c);
 for(const [w,col] of [[55,ink],[50,'#f18e75'],[37,'#ffcf67'],[24,'#a7c87e'],[12,'#82c5d7']])line('M-61 22A61 61 0 0 1 61 22',col,w);
 path('M-66 65C-102 65 -104 21 -76 20C-74 -4 -40 -12 -26 9Q-8 -1 6 17Q14 12 27 17C35 -10 74 -11 78 19C104 23 99 65 70 65Z',wash('#fffdf1','#f3d8af',4,67));
 line('M-76 20Q-64 19 -58 26M78 19Q65 16 62 23','#cea476',2.5);
 star(67,-54,12,'#ffdb65',ink,1.9);star(-68,-63,8,'#ffdb65',ink,1.8)
});
item('mushroom','蘑菇','nature',0,-36,c=>{
 const {path,line,oval,dot,clip,shine,wash}=brush(c);
 oval(0,17,76,17,'#d39255');
 path('M-22 5Q-22 39 -35 55Q-46 82 0 82Q45 82 35 55Q20 35 22 5Z',wash('#e8ba83','#fff1c9',14,55));
 line('M-20 59Q-27 68 -14 70','#f8d29c',4);
 let cap=path('M-81 9C-73 -32 -47 -77 0 -77C47 -77 73 -32 81 9Q84 30 56 24Q0 12 -56 24Q-85 30 -81 9Z',wash('#fa9c72','#d34e3b',-75,99));
 clip(cap,()=>{for(let [x,y,r] of [[-50,-9,13],[-32,-57,11],[-9,-29,16],[18,-61,12],[38,-17,14],[66,3,9],[-20,7,7],[9,3,8]])dot(x,y,r,'#fff2cc')});
 shine('M-63 -22Q-57 -35 -48 -41',5)
});
item('pinecone','松果','nature',-7,9,c=>{
 const {path,line,oval,dot,clip,wash,turn}=brush(c);
 turn(0,0,.27,()=>{
 path('M-8 -49Q-13 -73 3 -92L14 -87Q-3 -70 4 -53Z','#b68252');
 path('M2 -57Q16 -84 52 -74Q45 -48 2 -57Z','#a5bf71');line('M6 -59 36 -69','#638045',1.8);
 let cone=oval(0,9,58,74,'#824726');
 clip(cone,()=>{for(let j=0;j<7;j++){
 const y=52-j*21;
 for(let i=-2;i<=2;i++){
 let x=i*37+(j%2?18.5:0);
 path('M'+(x-19)+' '+y+'q19 -19 38 0q2 18 -19 30q-21 -12 -19 -30Z',wash('#9a5330','#e6aa63',y-3,33),ink,2.6);
 line('M'+(x-10)+' '+(y+12)+'q5 7 10 9l10 -8','#f3bd7c',2.6)
 }
 }});
 oval(0,9,58,74,null,ink,3.5)
 })
});
item('moon_star','月亮星星','nature',15,1,c=>{
 const {path,line,star,dot,shine,wash}=brush(c);
 path('M13 -80C-44 -49 -20 47 74 31C30 118 -91 79 -83 -11C-78 -55 -35 -91 13 -80Z',wash('#fff3a1','#f9bb43'));
 shine('M-66 -26Q-58 -46 -39 -56',6);dot(-69,-12,3.3,milk);
 for(let [x,y,r] of [[-52,17,7],[-29,44,5],[-42,38,3]])dot(x,y,r,'#eca03b90');
 star(38,-16,44,wash('#ffe998','#ffac41',-55,76),ink,3.3);shine('M30 -24 38 -38',4);
 star(70,-62,10,'#f5a768',ink,2);star(6,-58,7,'#ffde78',ink,1.8)
});
item('cactus','小仙人掌','nature',5,-48,c=>{
 const {path,line,box,oval,dot,wash,turn}=brush(c);
 path('M-26 43V23Q-71 26 -71 -18Q-71 -40 -50 -34Q-43 -31 -43 -15Q-44 -4 -26 -4V-38C-26 -80 26 -80 26 -38V5Q46 6 46 -6Q46 -33 64 -24Q73 -21 71 -2Q70 32 26 30V43Z',wash('#b7d784','#679f64',-56,92));
 line('M-10 34Q-16 -45 -4 -65M11 34Q16 -49 4 -62M-60 -18Q-60 10 -33 10M35 19Q59 15 58 -6','#639451',2.7);
 for(let [x,y] of [[-17,-37],[4,-26],[19,-13],[-12,-6],[0,13],[-58,-12],[57,5],[17,22]])line('M'+(x-4)+' '+(y-4)+'l4 5 4 -5','#455f37',2);
 for(let i=0;i<5;i++)turn(11,-67,i*TAU/5,()=>oval(0,-11,8.7,12,'#f899a1',ink,2.2));
 dot(11,-67,7,'#ffda77',ink,1.8);
 path('M-44 43H44L35 83Q0 91 -35 83Z',wash('#e7976b','#ca724b',49,42));box(-49,33,98,19,5,'#ffb57d');
 line('M-34 62  -23 71 -11 62 0 71 11 62 23 71 34 62','#ffe5b7',4)
});
/* 玩法參數 */
const MODES=[[.34,.56,.78],[.27,.48,.71,.82],[.20,.40,.64,.85]];
const STATES={ZOOM_LEVEL_1:['EXPAND','REVEAL_WIN','NEXT_ROUND'],EXPAND:['EXPAND','REVEAL_WIN','NEXT_ROUND'],REVEAL_WIN:['NEXT_ROUND'],NEXT_ROUND:['ZOOM_LEVEL_1']};
const lens=$('#lens'),canvas=$('#lens canvas'),ctx=canvas.getContext('2d'),fx=$('#effects'),cards=$$('.choice'),fox=$('#fox'),reset=$('#reset'),ring=$('#ring'),zoom=$('#zoom'),banner=$('#prompt'),sound=$('#sound');
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('telescope-guess');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const plaque=$('#diffPlaque');plaque.textContent=DIFF_NAMES[mode];plaque.setAttribute('aria-label','目前難度'+DIFF_NAMES[mode]+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=2600, holdMs=800, radius=177, circ=44*TAU;
let mode=readDiff(),stage='NEXT_ROUND',target,options=[],step=0,wrong=new Set(),streak=0,trim=0,rounds=0;
let nextTimer=null,animation=0,startTime=0,celebrateTime=-5000,focusTime=-5000,transitionTime=-5000;
let openness=MODES[0][0],from=openness,to=openness,particles=[],silenced=false;
const sample=a=>a[Math.floor(Math.random()*a.length)];
const clamp=t=>Math.max(0,Math.min(1,t));
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawOptions(t){
 const a=sample(ITEMS.filter(x=>x.category!==t.category));
 const b=sample(ITEMS.filter(x=>x.category!==t.category&&x.category!==a.category));
 return shuffle([a,t,b])
}
function change(next){if(!STATES[stage].includes(next))throw new Error('狀態切換失敗');stage=next}
/* 紙張與鏡框 */
function texture(){
 const el=$('#grain'),g=el.getContext('2d'),tile=document.createElement('canvas');
 el.width=innerWidth;el.height=innerHeight;tile.width=tile.height=300;
 const t=tile.getContext('2d'),d=t.createImageData(300,300);
 for(let i=0;i<d.data.length;i+=4){let a=Math.random()*27;d.data.set([255-a*.73,255-a*.88,255-a,255],i)}
 t.putImageData(d,0,0);
 for(let i=0;i<780;i++){
  t.fillStyle='rgba(165,108,60,'+Math.random()*.23+')';t.fillRect(Math.random()*300,Math.random()*300,Math.random()*2+.5,Math.random()*1.28+.15)
 }
 g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,el.width,el.height)
}
const finishes=[
 ['#fff3bc','#efc46b','#d3924c','#ab6837','#f6cf80'],
 ['#e6f2c7','#acd1ab','#6ba688','#638774','#bbdcac'],
 ['#ffe0d3','#efaea6','#d37c76','#a86158','#ffc5ab'],
 ['#e0f5f4','#a6d3e6','#709fbd','#597e96','#b2d5e4']
];
const frame=document.createElement('canvas'), scenery=document.createElement('canvas');
function makeFrame(){
 const n=canvas.width;
 frame.width=frame.height=scenery.width=scenery.height=n;
 const f=frame.getContext('2d'),s=scenery.getContext('2d');
 for(const g of [f,s])g.setTransform(n/500,0,0,n/500,n/2,n/2);
 const {dot,oval,line,turn,path}=brush(f),[light,mid,dark,shade,base]=finishes[trim];
 const rim='#835333',gilt=(...a)=>grad(f,-140,-206,116,230,...a);
 dot(0,0,246,gilt(light,mid,dark,base,shade),rim,3.8);
 dot(0,-2,239,gilt('#ad7342',light,shade),'#ad7441',1.7);
 dot(0,-3,233,gilt(light,base,mid,dark),rim,3.3);
 line('M-227 -26A229 229 0 0 1 196 -121','#fff9d58a',5);
 line('M-223 53A229 229 0 0 0 224 46','#98543447',5);
 dot(0,0,194,null,'#fff2c999',4);
 dot(0,0,192,gilt('#9d5e36','#eab568','#bc773e','#f4c07d'),rim,3.4);
 dot(0,0,186,null,'#d8a263',1.6);dot(0,0,180,null,'#75472c',4);
 for(let i=0;i<8;i++)turn(0,0,i*TAU/8,()=>{
  f.translate(0,-212);f.rotate(-i*TAU/8);
  dot(1,2,10,'#76412b40');dot(0,0,8.8,grad(f,-3,-8,5,8,'#ffebab','#e3ac5b','#c0803f'),rim,2.5);
  oval(-2,-3.8,4.4,2.6,'#ffffdcab',null,0,-.54)
 });
 f.save();f.globalCompositeOperation='destination-out';dot(0,0,radius,'white');f.restore();
 const shadeGlass=f.createRadialGradient(0,0,117,0,0,179);
 shadeGlass.addColorStop(0,'#af895300');shadeGlass.addColorStop(.68,'#8560370a');shadeGlass.addColorStop(1,'#653e2654');
 dot(0,0,radius,shadeGlass);
 for(let i=0;i<4;i++)turn(0,0,i*TAU/4,()=>path('M-2.6 -176Q-2 -144 0 -142Q2 -144 2.6 -176Z','#7745286b',null));
 path('M-143 -62Q-125 -119 -69 -139C-41 -150 -36 -131 -61 -122Q-108 -99 -131 -55C-138 -42 -149 -46 -143 -62Z','#ffffff69',null);
 oval(-146,-32,5.6,10,'#ffffff75',null,0,.22);
 path('M66 142Q118 119 146 66Q153 56 150 78Q127 132 74 149Q48 154 66 142Z','#ffffff59',null);
 const a=brush(s);
 a.dot(0,0,180,grad(s,0,-170,0,160,'#cde0df','#fbf5e1','#fff6dd','#f3e2b7'));
 a.path('M-178 132Q-73 78 20 123Q84 100 174 108V181H-178Z','#c7cc88a8',null);
 for(let [x,y,k] of [[-113,112,1],[100,117,.9],[-43,151,.57],[62,143,.5]]){
  s.save();s.translate(x,y);s.scale(k,k);a.path('M-19 0Q-24 -13 -31 -17Q-18 -15 -12 -7Q-10 -27 -23 -46Q-7 -39 1 -9Q8 -26 17 -27Q11 -18 11 -6Q16 -13 25 -12L18 1','#b9c579','#989d58',2);s.restore()
 }
}
function drawLens(now){
 const n=canvas.width,scale=n/500,elapsed=now-celebrateTime;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,n,n);ctx.drawImage(scenery,0,0);
 ctx.setTransform(scale,0,0,scale,n/2,n/2);
 ctx.save();ctx.beginPath();ctx.arc(0,0,radius,0,TAU);ctx.clip();
 const ratio=(1-openness)/(1-MODES[mode][0]),factor=radius/(openness*114);
 ctx.translate(-target.anchorX*200*factor*ratio,-target.anchorY*200*factor*ratio);
 if(stage==='REVEAL_WIN'&&!reduce){
  const k=clamp((elapsed-260)/960);
  ctx.translate(0,-Math.abs(Math.sin(k*2*Math.PI))*(1-k)*26);
  ctx.rotate(Math.sin(k*4*Math.PI)*(1-k)*.15)
 }
 if(!reduce&&now-transitionTime<320){const t=clamp((now-transitionTime)/320);ctx.globalAlpha=1-Math.pow(1-t,3)}
 drawItem(ctx,target.id,200*factor);
 ctx.restore();
 ctx.setTransform(1,0,0,1,0,0);
 if(!reduce&&now-focusTime<420){
  const b=4.5*scale*Math.sin(Math.PI*clamp((now-focusTime)/420));
  ctx.save();ctx.filter='blur('+b+'px)';ctx.drawImage(canvas,0,0);ctx.restore()
 }
 ctx.drawImage(frame,0,0)
}
function thumbnail(card,it){
 const cv=card.querySelector('canvas'),g=cv.getContext('2d'),dpr=window.devicePixelRatio||1;
 cv.width=Math.round(cv.clientWidth*dpr);cv.height=Math.round(cv.clientHeight*dpr);
 g.translate(cv.width/2,cv.height/2);drawItem(g,it.id,Math.min(cv.width,cv.height)*1.04)
}
function resize(){
 const dpr=window.devicePixelRatio||1;
 canvas.width=canvas.height=Math.round(canvas.clientWidth*dpr);
 fx.width=Math.round(fx.clientWidth*dpr);fx.height=Math.round(fx.clientHeight*dpr);
 makeFrame();texture();cards.forEach((el,i)=>thumbnail(el,options[i]));drawLens(performance.now());drawFX(performance.now())
}
function burst(){
 particles=[];
 if(reduce)return;
 for(let i=0;i<82;i++){
  const sign=i%2?1:-1;
  particles.push({x:sign*(.22+Math.random()*.25),y:Math.random()*.4-.2,vx:sign*(.05+Math.random()*.45),vy:-.23-Math.random()*.85,spin:Math.random()*9+2,delay:Math.random()*.25,size:4+Math.random()*8,col:sample(['#ef9176','#e6b349','#91b56e','#8bbdce','#d89aaf']),star:i%7===0})
 }
}
function drawFX(now){
 const c=fx.getContext('2d'),r=lens.getBoundingClientRect(),m=fx.getBoundingClientRect(),d=fx.width/m.width,u=d*r.width/500;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,fx.width,fx.height);
 c.setTransform(u,0,0,u,(r.left+r.width/2-m.left)*d,(r.top+r.height/2-m.top)*d);
 const {turn,box,star,path,dot}=brush(c);
 for(let [x,y,k] of [[291,9,1],[327,-24,.55],[-291,107,.57],[-334,148,.92]]){
  if(innerWidth<=innerHeight&&x<0&&y<125)continue;
  turn(x,y,0,()=>{c.scale(k,k);path('M0 -18Q2 -2 14 0Q2 2 0 18Q-2 2 -14 0Q-2 -2 0 -18Z','#f8cf74','#c18a41',1.7);dot(17,17,2.4,'#dfac62')})
 }
 for(const p of particles){
  const t=(now-celebrateTime)/1000-p.delay;
  if(t<=0||t>2.15)continue;
  c.globalAlpha=clamp((2.15-t)*2.4);
  turn((p.x+p.vx*t)*500,(p.y+p.vy*t+.64*t*t)*500,p.spin*t,()=>{
   if(p.star)star(0,0,p.size,p.col,null);
   else{c.scale(1,Math.cos(p.spin*t));box(-p.size*.43,-p.size*.7,p.size*.86,p.size*1.4,1.6,p.col,null)}
  })
 }
 c.globalAlpha=1
}
function animate(){if(!animation)animation=requestAnimationFrame(tick)}
function tick(now){
 animation=0;
 const t=reduce?1:clamp((now-startTime)/470);
 openness=from+(to-from)*(1-(1-t)**3);
 drawLens(now);
 if(particles.length){if(now-celebrateTime>2400)particles=[];drawFX(now)}
 if(!reduce&&(t<1||now-focusTime<430||now-transitionTime<330||particles.length))animate()
}
function expand(value){
 from=openness;to=value;startTime=performance.now();animate()
}
/* 觸控音效 */
let ac=null,unlocked=false,audioError=false;
function unlock(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  if(!ac)ac=new AC();
  if(ac.state!=='running')ac.resume().catch(()=>{});
  unlocked=true
 }catch(e){audioError=true}
}
window.addEventListener('pointerdown',unlock,{capture:true,passive:true});
window.addEventListener('keydown',unlock,{capture:true});
function tone(hz,dur,vol,delay=0,end=hz,wave='sine'){
 if(!ac||silenced||ac.state==='closed')return;
 const at=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
 o.type=wave;o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(end,at+dur);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.009);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
 o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+dur+.015)
}
function focusSound(){
 tone(810,.065,.078,0,290);tone(390,.18,.031,.025,620,'triangle');tone(970,.06,.04,.11,720);
 if(!ac||silenced)return;
 const source=ac.createBufferSource(),buf=ac.createBuffer(1,Math.floor(ac.sampleRate*.065),ac.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.12*Math.pow(1-i/data.length,4);
 source.buffer=buf;const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1600;source.connect(filter);filter.connect(ac.destination);source.start()
}
function chime(){tone(680,.21,.07,0,1230);tone(1090,.34,.06,.12,1480)}
function knock(){for(let i=0;i<2;i++){tone(328-i*36,.185,.105,.155*i,200);tone(567,.086,.03,.155*i,404)}}
function fanfare(){[523.25,659.25,783.99,987.77,1046.5].forEach((v,i)=>{tone(v,i===4?.88:.52,.083,i*.105);tone(v*2,.27,.017,i*.105)})}
/* 題目互動 */
function react(type){
 fox.className='';void fox.offsetWidth;fox.className=type
}
function promptText(t){banner.querySelector('span').textContent=t}
function zoomLabel(){
 const won=stage==='REVEAL_WIN',last=step===MODES[mode].length-1;
 zoom.querySelector('span').textContent=won?'下一題':last?'再看一次':'看大一點';
 zoom.classList.toggle('finished',won);
 lens.setAttribute('aria-label',won?'下一題':last?'重新對焦':'點望遠鏡看大一點')
}
function begin(fresh=true){
 clearTimeout(nextTimer);cancelHold();
 if(stage!=='NEXT_ROUND')change('NEXT_ROUND');
 if(fresh){
  target=sample(ITEMS.filter(it=>it!==target));options=drawOptions(target);rounds++;
  if(rounds>1&&rounds%4===2&&!reduce){
   const bird=$('#bird');bird.classList.remove('fly');void bird.offsetWidth;bird.classList.add('fly')
  }
 }
 step=0;wrong.clear();change('ZOOM_LEVEL_1');
 transitionTime=performance.now();from=to=openness=MODES[mode][0];startTime=transitionTime;
 particles=[];celebrateTime=focusTime=-5000;
 cards.forEach((el,i)=>{
  const it=options[i];el.className='paper choice';el.disabled=false;
  el.querySelector('span').textContent=it.name;
  thumbnail(el,it);void el.offsetWidth;el.classList.add('new')
 });
 banner.classList.remove('win');promptText('看一看，這是什麼東西呢？');zoomLabel();
 if(canvas.width===canvas.height){drawFX(transitionTime);animate()}
}
function widen(assist=false){
 if(stage==='REVEAL_WIN'){begin();return}
 if(step<MODES[mode].length-1){
  step++;change('EXPAND');expand(MODES[mode][step]);zoomLabel();
  if(!assist){focusSound();react('nod');promptText(step===MODES[mode].length-1?'看清楚了嗎？選一張圖卡吧！':'再靠近一點看看喔！')}
 }else if(!assist){refocus();react('nod');promptText('看清楚了嗎？選一張圖卡吧！')}
}
function choose(i){
 if(stage==='REVEAL_WIN'||wrong.has(i))return;
 if(options[i]!==target){
  streak=0;wrong.add(i);cards[i].classList.remove('new');cards[i].classList.add('wrong');cards[i].disabled=true;
  knock();react('think');widen(true);promptText('哎呀，不是這個，我們再看清楚一點！');return
 }
 change('REVEAL_WIN');celebrateTime=performance.now();
 cards.forEach(el=>el.disabled=true);cards[i].classList.remove('new');cards[i].classList.add('correct');
 if(!wrong.size&&++streak%3===0){trim=(trim+1)%finishes.length;makeFrame()}
 promptText('答對了！是'+target.name+'！');banner.classList.add('win');zoomLabel();
 expand(1);react('happy');burst();fanfare();nextTimer=setTimeout(()=>begin(),wait)
}
function refocus(){focusTime=performance.now();animate();focusSound()}
lens.addEventListener('click',e=>{
 if(stage==='REVEAL_WIN'){begin();return}
 const r=lens.getBoundingClientRect();
 if(e.detail&&Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)>r.width*radius/500)refocus();
 else widen()
});
zoom.onclick=banner.onclick=()=>widen();
cards.forEach((el,i)=>el.onclick=()=>choose(i));
fox.onclick=()=>{react('wave');chime()};
sound.onclick=()=>{silenced=!silenced;sound.setAttribute('aria-pressed',String(!silenced));if(!silenced)chime()};
$('#diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);paintDiff();streak=0;begin(stage==='REVEAL_WIN');focusSound();react('nod')}});
paintDiff();
let hold=null,holdFrame=0;
function progress(p){ring.setAttribute('stroke-dashoffset',String(circ*(1-clamp(p))))}
ring.setAttribute('stroke-dasharray',String(circ));
function cancelHold(){hold=null;cancelAnimationFrame(holdFrame);progress(0)}
function holding(){
 if(!hold)return;
 let k=(performance.now()-hold.start)/holdMs;progress(k);
 if(k>=1){cancelHold();streak=0;begin(false);react('nod');focusSound()}
 else holdFrame=requestAnimationFrame(holding)
}
function startHold(id){if(hold)return;hold={id,start:performance.now()};holding()}
reset.onpointerdown=e=>{
 if(e.button!==0||hold)return;
 reset.setPointerCapture(e.pointerId);startHold(e.pointerId)
};
for(const ev of ['pointerup','pointercancel','lostpointercapture'])reset.addEventListener(ev,e=>{if(hold&&hold.id===e.pointerId)cancelHold()});
reset.onpointermove=e=>{
 if(!hold||hold.id!==e.pointerId)return;
 const r=reset.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width*.62)cancelHold()
};
reset.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('keyboard')}};
reset.onkeyup=e=>{if(['Enter',' '].includes(e.key))cancelHold()};
window.addEventListener('blur',cancelHold);reset.addEventListener('blur',()=>{if(hold?.id==='keyboard')cancelHold()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.SELF_CHECK=function(){
 const checks=[],check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 const cats=['animal','food','object','nature'],counts=cats.map(k=>ITEMS.filter(i=>i.category===k).length);
 check('library_has_24_items',ITEMS.length===24&&new Set(ITEMS.map(v=>v.id)).size===24&&counts.every(n=>n===6),counts.join(' / '));
 const probe=document.createElement('canvas').getContext('2d');
 let art=true;
 for(const it of ITEMS){
  try{probe.save();probe.translate(32-it.anchorX*200,32-it.anchorY*200);drawItem(probe,it.id,200);probe.restore();
  art=art&&probe.getImageData(10,10,44,44).data.some((v,i)=>i%4===3&&v>0);probe.clearRect(0,0,300,150)
  }catch(e){art=false;break}
 }
 check('all_items_render',art,'逐張檢查圖案與鏡頭起點');
 const walk=['NEXT_ROUND','ZOOM_LEVEL_1','EXPAND','EXPAND','REVEAL_WIN','NEXT_ROUND','ZOOM_LEVEL_1','REVEAL_WIN','NEXT_ROUND'];
 check('state_machine_valid',!!STATES[stage]&&walk.slice(1).every((s,i)=>STATES[walk[i]].includes(s))&&step>=0&&step<MODES[mode].length,stage);
 const off=+ring.getAttribute('stroke-dashoffset'),circumference=TAU*(+ring.getAttribute('r'));
 check('reset_ring_idle_blank',hold?off>=0&&off<=circumference:Math.abs(off-circumference)<.1,'偏移 '+off.toFixed(3));
 const valid=(t,a)=>a.length===3&&a.includes(t)&&new Set(a.map(i=>i.id)).size===3&&a.every(i=>i===t||i.category!==t.category);
 check('valid_options_set',valid(target,options)&&ITEMS.every(t=>valid(t,drawOptions(t)))&&cards.every((el,i)=>el.textContent===options[i].name),options.map(v=>v.name).join('、'));
 const html=document.documentElement.outerHTML;
 check('zero_emoji_and_external_refs',!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u.test(html)&&!document.querySelector('img[src],script[src],link[href],audio[src],video[src],iframe[src]'),'內嵌圖案與音效');
 check('audio_unlock_ready',!!(window.AudioContext||window.webkitAudioContext)&&!audioError&&typeof unlock==='function',unlocked?ac.state:'等待首次觸控');
 return {passed:checks.every(x=>x.passed),checks}
};
begin();resize();animate();
window.addEventListener('resize',resize);
