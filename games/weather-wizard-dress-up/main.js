'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),rnd=i=>{let x=Math.sin(i*127.1+52.7)*43758.5453;return x-Math.floor(x)};
const P=(d,f='none',s='none',w=1.5,e='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+e+'/>';const E=(x,y,rx,ry,f,s='none',w=1.5,e='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+e+'/>';const C=(x,y,r,f,s='none',w=1.5,e='')=>E(x,y,r,r,f,s,w,e);const R=(x,y,w,h,rx,f,s='none',sw=1.5,e='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+e+'/>';const T=(x,y,t,size=20,fill='#5a4937',weight=700,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';const G=i=>'url(#'+i+')';const U=(id,tr='')=>'<use href="#'+id+'"'+(tr?' transform="'+tr+'"':'')+'/>';const grp=(x,y,c,sc=1,a=0,e='')=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+sc+')" '+e+'>'+c+'</g>';
const WEATHER=['sunny','rainy','windy','snowy'],WZH=['晴天','下雨','大風','下雪'],COL=['#f7d781','#8dbed5','#efc38b','#a2c6e0'];
// Each wardrobe item has a true attachment layer, a shared 360×420 coordinate system,
// and a tightly measured source box for its thumbnail / physical cutout.
const ITEMS=[
 ['sun-hat','遮陽帽','hat',[68,22,224,93]],['beanie','毛帽','hat',[92,8,176,101]],['cap','棒球帽','hat',[93,18,193,94]],
 ['raincoat','黃色雨衣','body',[55,8,250,339]],['windbreaker','藍色風衣','body',[51,186,258,164]],['warm-coat','紅色厚外套','body',[51,186,258,164]],['tshirt','短袖 T 恤','body',[65,190,230,152]],
 ['rain-boots','黃色雨靴','shoes',[94,335,168,77]],['snow-boots','保暖雪靴','shoes',[94,330,168,82]],['sneakers','運動鞋','shoes',[94,364,168,48]],
 ['umbrella','雨傘','umbrella',[178,0,180,271]],['scarf','圍巾','neck',[109,191,142,100]],['sunglasses','墨鏡','eyes',[103,103,154,48]],['mittens','手套','mittens',[50,237,265,46]]
].map(([id,zh,slot,box])=>({id,zh,slot,box}));const MAP=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const WEATHER_TASKS=[
 {groups:[['sun-hat'],['tshirt'],['sunglasses','sneakers']],allowed:['sun-hat','cap','tshirt','sunglasses','sneakers']},
 {groups:[['raincoat'],['umbrella'],['rain-boots']],allowed:['raincoat','umbrella','rain-boots','cap']},
 {groups:[['windbreaker'],['scarf'],['cap','sneakers']],allowed:['windbreaker','scarf','cap','sneakers','beanie','warm-coat']},
 {groups:[['warm-coat'],['beanie'],['scarf'],['snow-boots','mittens']],allowed:['warm-coat','beanie','scarf','snow-boots','mittens']}
];
function weatherIcon(i){
 if(i===0){let s='';for(let a=0;a<8;a++)s+=grp(0,0,P('M0-20V-30','none','#dc9c4a',3.6),1,a*45);return s+C(0,0,18,G('yellow'),'#d19c47',2.2)+P('M-11-5Q-9-11-2-13','none','#fff4c4',2.5)}
 if(i===1)return P('M-28-4Q-34-13-23-17Q-22-31-7-27Q3-39 15-26Q31-27 34-12Q38-2 26 2H-25Z','#d9e6e7','#6b91a7',2)+[-18,-5,9,23].map((x,j)=>P('M'+x+' '+(9+j%2*3)+'Q'+(x-6)+' 23 '+x+' 23Q'+(x+6)+' 21 '+x+' '+(9+j%2*3)+'Z','#76b8d6','#5797b6',1.2)).join('');
 if(i===2)return P('M-35-17H8Q24-17 20-28Q15-35 10-28M-39-4H30Q45-4 38-15M-34 10H10Q25 10 20 22Q15 28 10 22','none','#7f9daa',3.8)+grp(20,20,P('M0 0Q-14-15 13-21Q17-3 0 0Z','#a9c287','#78985f',1.7)+P('M0 0L10-17','none','#78985f',1.3),1,-20);
 let s='';for(let i=0;i<6;i++){s+=grp(0,0,P('M0 0V-31M0-17L-8-23M0-17L8-23','none','#f8ffff',3.5),1,i*60)}return s+C(0,0,5.2,'#fff','#d2e7ef',1)
}
function baseBear(mono=false,shoes=false){
 const out=mono?'#5b4c3f':'#ad805e',dark=mono?'#4a3d33':'#805941',f=mono?'#fff':G('teddyBody'),head=mono?'#fff':G('teddyFur'),mu=mono?'#fff':G('teddyMuzzle');
 // A continuous, symmetric plush silhouette; no intersecting open arm seams.
 const upper='M180 188C152 188 130 193 118 206Q115 210 110 209C93 208 79 217 68 232C55 247 51 261 59 270C67 279 80 276 90 266L104 255Q112 248 110 260C108 274 104 291 107 307C109 325 118 334 126 339Q129 341 129 346';
 const feet=shoes?'L129 376C139 381 149 381 158 376L164 349Q165 342 172 342H188Q195 342 196 349L202 376C211 381 221 381 231 376V346Q231 341 234 339':'L129 360Q129 365 124 369C116 376 110 385 113 393C122 406 145 405 155 399Q158 397 159 390L164 349Q165 342 172 342H188Q195 342 196 349L201 390Q202 397 205 399C215 405 238 406 247 393C250 385 244 376 236 369Q231 365 231 360V346Q231 341 234 339';
 const lower='C242 334 251 325 253 307C256 291 252 274 250 260Q248 248 256 255L270 266C280 276 293 279 301 270C309 261 305 247 292 232C281 217 267 208 250 209Q245 210 242 206C230 193 208 188 180 188Z';
 let s=E(180,409,89,7,mono?'none':'#788675','none',0,'opacity=".16"')+P(upper+feet+lower,f,out,mono?2.15:1.8);
 if(!mono)s+=P('M116 213C96 214 81 223 71 237','none','#f9d9aa',1.9,'opacity=".45"')+P('M244 213C264 214 279 223 289 237','none','#f9d9aa',1.9,'opacity=".45"')+P('M112 284Q107 315 123 329M248 284Q253 315 237 329','none','#c39468',1.1,'opacity=".45"');
 s+=E(180,282,48,60,mono?'#fff':G('teddyBelly'),mono?out:'none',1.35)+P('M75 252Q70 257 70 263M85 258Q81 263 80 269M285 252Q290 257 290 263M275 258Q279 263 280 269','none',mono?dark:'#bb8e67',1.15);
 // Soft round ears join the head underneath; no hard double-thick lines.
 for(let x of [112,248]){s+=C(x,69,35,head,out,mono?1.9:1.65)+C(x,69,24,mono?'#fff':G('teddyEar'),mono?out:'#cb977c',1.05);if(!mono)s+=P('M'+(x-17)+' 63Q'+(x-12)+' 46 '+(x+4)+' 48','none','#f9dfb4',2.35,'opacity=".8"')+P('M'+(x-13)+' 75Q'+x+' 86 '+(x+13)+' 75','none','#ecb89b',1.3,'opacity=".65"')}
 // Facial form uses long cubic Bézier curves with matched tangents.
 let contour='M180 48C137 48 107 69 100 100C96 121 87 145 99 168C112 192 146 205 180 206C214 205 248 192 261 168C273 145 264 121 260 100C253 69 223 48 180 48Z';
 s+=P(contour,head,out,mono?2.15:1.8);
 if(!mono){s+=P('M108 103C115 75 140 61 166 60','none','#ffe5ba',2.0,'opacity=".5"')+P('M169 55Q176 49 183 55Q190 49 198 55','none','#d5a16c',1.35)+P('M98 151Q101 176 124 187','none','#d1a073',1.15,'opacity=".6"')}
 // Big gentle eyes and a very soft muzzle. Keep glasses alignment exact.
 s+=E(180,163,44,34,mu,mono?out:'none',1.2);
 for(let x of [147,213]){
  s+=E(x,128,12,14,mono?'#51443c':G('teddyEye'),mono?dark:'#a47551',.65)+E(x,129,8.2,10.7,mono?'#51443c':'#55382c')+E(x-3.3,123.2,3.5,4.1,'#fff8e8')+C(x+3.8,134.1,1.8,'#f4d8a7')+P('M'+(x-8)+' 109Q'+x+' 104 '+(x+8)+' 109','none',mono?dark:'#b5845c',1.5);
  if(!mono)s+=E(x+(x<180?-12:12),153,15,9,G('teddyBlush'))+E(x+(x<180?-12:12),151,6.4,2.8,'#f0b09b','none',0,'opacity=".65"')
 }
 s+=P('M168 150C168 146 174 144 180 144C186 144 192 146 192 150C192 156 185 161 180 164C175 161 168 156 168 150Z',mono?'#6d5545':G('teddyNose'),mono?dark:'#966340',1.05)+P('M172 149Q178 147 184 149','none',mono?'#eee4d9':'#dfac80',1.2)+P('M180 164V169C176 176 168 178 161 172M180 169C184 176 192 178 199 172','none',dark,2.05);
 if(!mono){s+=P('M167 181Q180 187 193 181','none','#e0b77c',1.1,'opacity=".7"')+P('M110 153Q111 161 115 165M250 153Q249 161 245 165','none','#efc498',1.4,'opacity=".45"');for(let x of [158,166,194,202])s+=C(x,159+(x%3),.9,'#c49a72','none',0,'opacity=".58"')}
 return s
}
function outfit(id){
 const o='#887052',st='#6c8493';let s='';
 if(id==='sun-hat')return P('M101 79C99 45 127 27 180 26C233 27 261 45 258 79Z',G('straw'),o,1.8)+P('M104 62Q180 75 256 62L259 76Q180 92 101 76Z','#d58c77','#b57e69',1.35)+P('M110 65Q180 78 250 65','none','#f5c4a2',1.25)+E(180,83,108,28,G('straw'),o,2)+P('M80 84Q180 105 280 84','none','#f9e9c7',1.8)+P('M84 79Q180 99 276 79M95 90Q180 109 265 90M126 46Q180 32 234 46M118 54Q180 41 242 54','none','#bd9c6a',1.05)+P('M134 39Q161 30 183 32','none','#fff3cd',1.8)+Array.from({length:14},(_,j)=>P('M'+(112+j*10)+' '+(77+Math.sin(j*.23)*12)+'L'+(116+j*10)+' '+(79+Math.sin(j*.23)*12),'none','#dfbd82',.8)).join('')
 if(id==='beanie')return P('M99 88C96 57 108 38 126 27Q180 4 234 27C252 38 264 57 261 88Z',G('knit'),'#ad6968',1.8)+P('M169 15Q172 7 180 11Q188 7 192 15Q197 22 191 29Q185 34 180 29Q173 34 167 28Q162 21 169 15Z',G('knit'),'#b2736c',1.2)+P('M172 15Q176 11 181 13M184 16Q190 18 189 23','none','#f2c0ad',1.15)+P('M122 36Q110 52 113 75M143 28Q135 49 137 75M166 23V76M193 23V76M217 28Q225 49 223 75M238 36Q250 52 247 75','none','#b97072',1.45)+P('M127 39Q121 50 123 63M148 33Q143 44 145 57M172 35V65','none','#f4b8a9',1.4)+R(96,73,168,32,9,G('knit'),'#ad6968',1.85)+P('M100 83H260M100 101H260','none','#b66c70',.9)+Array.from({length:15},(_,j)=>P('M'+(103+11*j)+' 79Q'+(101+11*j)+' 89 '+(103+11*j)+' 99','none','#b9656a',1.1)).join('')
 if(id==='cap')return P('M97 86C99 57 109 41 132 31Q180 12 223 36C247 47 259 63 263 86Z',G('red'),'#a66668',1.8)+P('M180 25Q154 44 154 81M180 25Q212 42 217 81','none','#b97373',1.4)+P('M97 86Q180 70 262 86Q288 94 280 105Q256 112 230 103Q154 100 98 102Z','#c9716d','#a66668',1.8)+P('M101 90Q180 77 250 90Q274 96 278 101','none','#f0a99d',1.3)+P('M104 96Q171 87 241 96Q264 101 272 103','none','#a76668',.9,'stroke-dasharray="3 3"')+C(180,26,4,'#efaba1','#ad6968',1)+P('M139 45Q156 34 172 34','none','#f7c4ae',2.1)
 if(['tshirt','raincoat','windbreaker','warm-coat'].includes(id)){
 let line=id==='raincoat'?'#b28a47':id==='warm-coat'?'#a36167':'#5f87a0';
 if(id==='raincoat'){
 let color=G('rainRubber');
 s+=P('M95 118Q85 47 132 25Q180-1 226 25Q275 47 265 118Q280 155 254 191Q226 216 180 216Q134 216 106 191Q80 155 95 118Z M117 121Q107 85 136 66Q180 42 225 66Q253 85 243 121Q258 150 240 173Q213 191 180 191Q147 191 120 173Q102 150 117 121Z',color,line,2.3,'fill-rule="evenodd"')+P('M106 108Q104 55 144 40Q180 21 215 40','none','#fff4c7',3.6)+P('M119 121Q109 84 138 67Q180 44 222 67','none','#bf8d42',1.2);
 s+=P('M115 207Q128 194 151 194Q180 218 209 194Q232 194 245 207Q274 208 292 232Q304 247 298 263Q292 273 277 269L247 246Q253 279 255 319Q257 339 180 342Q103 339 105 319Q107 279 113 246L83 269Q68 273 62 263Q56 247 68 232Q86 208 115 207Z',color,line,2.2);
 s+=P('M65 235L77 257L89 249M295 235L283 257L271 249','none','#c28e46',2.6)+P('M114 246Q119 281 114 317M246 246Q241 281 246 317','none','#f8e3a5',2.9)+P('M180 200V335','none','#ac8848',2.4)+P('M174 203V333','none','#fff5ca',2);
 for(let y of [221,245,270,295,319])s+=C(183,y,3.8,'#fff3c3',line,1.15);
 for(let x of [121,202]){s+=R(x,278,37,29,6,color,line,1.65)+P('M'+x+' 280H'+(x+37)+'V289Q'+(x+18)+' 297 '+x+' 289Z','#f6d480',line,1.2)+C(x+18.5,287,2.5,'#fff5c6',line,.7)}
 s+=P('M160 191L154 221M200 191L206 221','none','#fff3c8',2.6)+C(154,223,3.3,'#fff3c8',line,1)+C(206,223,3.3,'#fff3c8',line,1);
 s+=P('M109 126Q101 156 119 177Q143 198 165 199M251 126Q259 156 241 177Q217 198 195 199','none','#d1a75d',1.1,'stroke-dasharray="3 3"')+P('M124 330Q180 340 237 330','none','#c6984e',1.25,'stroke-dasharray="3 3"')+P('M225 215Q219 224 225 229Q231 225 225 215Z','#92c5d2','#6e9ca8',1.2)
 }else if(id==='windbreaker'){
 // Lightweight sporty silhouette: short elastic hem, contrast yoke, diagonal pockets, tall zip.
 s+=P('M115 207Q130 196 153 194L165 203H195L207 194Q230 196 245 207Q271 211 291 231Q302 248 296 261Q290 271 277 266L246 245Q253 274 255 319Q255 337 180 339Q105 337 105 319Q107 274 114 245L83 266Q70 271 64 261Q58 248 69 231Q89 211 115 207Z',G('blue'),line,2.1);
 s+=P('M115 207Q130 196 153 194L165 203H195L207 194Q230 196 245 207L251 222Q180 242 109 222Z','#a6d0dc',line,1.45)+P('M150 194L180 213L210 194L214 211L180 222L146 211Z','#c8e1e5',line,1.6);
 s+=P('M66 233L78 255L90 248M294 233L282 255L270 248','none','#4d819f',3.6)+P('M106 322Q180 334 254 322L255 331Q180 343 105 331Z','#6c9ebc',line,1.4);
 s+=P('M180 221V337','none','#4c758e',2.8)+P('M176 221V332','none','#dce6e2',1.6)+R(178,222,6,8,2,'#e1e4d8','#698895',1.2);
 for(let y=233;y<=329;y+=6)s+=P('M178 '+y+'H182','none','#c8e0e0',.85);s+=P('M112 328Q180 339 248 328','none','#d4e3df',1.0,'stroke-dasharray="3 3"');s+=P('M130 270L151 289M230 270L209 289','none','#507d9b',3.2)+P('M127 269L150 292M233 269L210 292','none','#d2e7e7',1.25)+P('M121 238Q128 247 128 255M239 238Q232 247 232 255','none','#e3efeb',2.3);
 }else if(id==='warm-coat'){
 // Bulky winter silhouette: oversized padded panels, fleece collar/cuffs, quilt lines and wool toggles.
 s+=P('M115 203Q135 190 153 192L168 205H192L207 192Q225 190 245 203Q276 206 296 230Q309 251 300 267Q294 277 277 271L247 246Q256 282 261 323Q258 346 180 347Q102 346 99 323Q104 282 113 246L83 271Q66 277 60 267Q51 251 64 230Q84 206 115 203Z',G('warmQuilt'),line,2.3);
 s+=P('M112 219Q143 231 174 224M186 224Q217 231 248 219M108 250Q140 262 174 256M186 256Q220 262 252 250M104 284Q139 296 174 290M186 290Q222 296 256 284M103 313Q140 326 174 320M186 320Q220 326 257 313','none','#a85f66',2.0)+P('M111 222Q140 236 173 229M187 229Q218 236 249 222M109 254Q140 267 173 261M187 261Q221 267 251 254','none','#efad9e',1.7);
 s+=P('M153 192Q180 209 207 192L220 208L200 230L180 219L160 230L140 208Z','#f9e5cf','#b49a82',1.8)+P('M144 208L151 213L156 209L162 219L170 216L180 222L190 216L198 219L204 209L209 213L216 207','none','#e7c9b5',1.3);
 s+=P('M60 251Q64 267 78 272L92 261L82 241ZM300 251Q296 267 282 272L268 261L278 241Z','#f4e0ca','#b39a86',1.2);
 s+=P('M178 222V345','none','#9f5b62',2.8);
 for(let y of [234,263,292,321]){s+=P('M167 '+y+'H191','none','#ecd6bb',3.5)+E(180,y,6,2.7,'#bc8b68','#976c55',1)}
 s+=P('M116 231Q144 242 169 236M191 236Q216 242 244 231M112 262Q143 275 170 267M190 267Q217 275 248 262','none','#f3c1ad',1.1,'stroke-dasharray="3 3"');s+=P('M116 287L146 279L151 306L122 315ZM244 287L214 279L209 306L238 315Z','#cb7772',line,1.6)+P('M116 287L146 279M244 287L214 279','none','#f5b7a7',2.1);
 }else{
 // Clearly shorter casual summer T-shirt; contrasting narrow hems, stripes and little sun motif.
 s+=P('M116 207Q132 195 151 195Q162 211 180 212Q198 211 209 195Q228 195 244 207Q271 211 290 231Q286 241 272 250L245 237Q251 276 254 320Q255 337 180 338Q105 337 106 320Q109 276 115 237L88 250Q74 241 70 231Q89 211 116 207Z',G('blue'),line,2.0);
 s+=P('M151 196Q180 225 209 196','none','#e8eee1',4)+P('M76 233L91 244M284 233L269 244M112 326Q180 335 248 326','none','#e4e8db',3);
 s+=P('M111 263Q180 271 249 263M110 277Q180 285 250 277','none','#b0d4dc',4);
 s+=R(203,224,23,25,3,'#9ec5d5',line,1.15)+C(214.5,235.5,5,'#f2ce78','#d0a755',.65)+P('M207 228V245H222M112 331Q180 340 248 331','none','#d4e7e4',.95,'stroke-dasharray="3 2"');
 }
 return s
}
 if(['rain-boots','snow-boots','sneakers'].includes(id)){
 for(let x of [117,203]){let before=s.length;
  if(id==='rain-boots'){let line='#b18745';s+=P('M'+(x-1)+' 341Q'+(x+19)+' 337 '+(x+40)+' 341L'+(x+37)+' 382Q'+(x+51)+' 389 '+(x+53)+' 399Q'+(x+26)+' 409 '+(x-18)+' 401Q'+(x-21)+' 390 '+(x-1)+' 379Z',G('rainRubber'),line,2.15)+P('M'+(x-2)+' 345H'+(x+40),'none','#e4b355',3)+P('M'+(x+6)+' 350L'+(x+7)+' 374','none','#fff4c7',3.2)+P('M'+(x-18)+' 397Q'+(x+20)+' 404 '+(x+53)+' 396V401Q'+(x+24)+' 409 '+(x-18)+' 403Z','#cd885d',line,1.35)+P('M'+(x+22)+' 361Q'+(x+17)+' 367 '+(x+22)+' 372Q'+(x+28)+' 367 '+(x+22)+' 361Z','#fff3bd','#c69a55',.75)}
  else if(id==='snow-boots'){let line='#a08262';s+=P('M'+(x-4)+' 343H'+(x+43)+'L'+(x+39)+' 380Q'+(x+53)+' 389 '+(x+53)+' 399Q'+(x+25)+' 410 '+(x-18)+' 401Q'+(x-21)+' 389 '+(x-2)+' 378Z',G('cream'),line,2.2)+R(x-6,334,50,18,7,'#fff0d8',line,1.5)+P('M'+(x-5)+' 343L'+(x+1)+' 346L'+(x+7)+' 342L'+(x+13)+' 347L'+(x+19)+' 342L'+(x+25)+' 347L'+(x+31)+' 342L'+(x+38)+' 347L'+(x+44)+' 342','none','#d7baa0',1.0)+P('M'+(x+6)+' 356L'+(x+30)+' 376M'+(x+29)+' 356L'+(x+7)+' 376M'+(x+5)+' 365H'+(x+31),'none','#a68a6c',1.8)+P('M'+(x-18)+' 397Q'+(x+20)+' 404 '+(x+53)+' 396V402Q'+(x+24)+' 409 '+(x-18)+' 403Z','#a9896c',line,1.4);for(let j=0;j<5;j++)s+=P('M'+(x-10+j*12)+' 401V405','none','#816e59',1.4)}
  else {let line='#6d889c';s+=P('M'+(x-7)+' 373L'+(x+12)+' 368Q'+(x+24)+' 366 '+(x+29)+' 375Q'+(x+38)+' 383 '+(x+49)+' 387Q'+(x+55)+' 390 '+(x+53)+' 399Q'+(x+22)+' 407 '+(x-18)+' 399Q'+(x-20)+' 385 '+(x-7)+' 373Z',G('sneaker'),line,2.0)+P('M'+(x-10)+' 379L'+(x+1)+' 370L'+(x+13)+' 369L'+(x+17)+' 382L'+(x+8)+' 390Z',G('blue'),line,1.2)+P('M'+(x+14)+' 376L'+(x+26)+' 377M'+(x+16)+' 380L'+(x+30)+' 382M'+(x+19)+' 385L'+(x+35)+' 386','none','#738c9a',1.7)+P('M'+(x+33)+' 390Q'+(x+45)+' 385 '+(x+50)+' 392','none','#81b8d2',3)+P('M'+(x-18)+' 397Q'+(x+20)+' 404 '+(x+53)+' 396V402Q'+(x+22)+' 408 '+(x-18)+' 403Z','#f8f1e0',line,1.3)}
  if(id==='rain-boots')s+=P('M'+(x+2)+' 380Q'+(x+24)+' 383 '+(x+39)+' 382','none','#e7b85f',1.3)+P('M'+(x-10)+' 401L'+(x+43)+' 401','none','#b67e50',.9);
  if(id==='snow-boots')for(let j=0;j<3;j++){s+=C(x+5,355+j*8,1.6,'#a98b6d')+C(x+31,355+j*8,1.6,'#a98b6d')}
  if(id==='sneakers')s+=P('M'+(x-11)+' 395Q'+(x+16)+' 401 '+(x+46)+' 395','none','#8ea7ae',1.1,'stroke-dasharray="3 3"')+P('M'+(x+35)+' 389Q'+(x+44)+' 385 '+(x+49)+' 391','none','#f8fcf2',1.2);
  if(x===117)s=s.slice(0,before)+'<g transform="translate(268 0) scale(-1 1)">'+s.slice(before)+'</g>';
 }
 return s
}
 if(id==='umbrella')return P('M182 94C188 38 220 12 272 10C324 12 349 38 354 94Q337 80 321 94Q302 80 282 94Q263 80 244 94Q214 80 182 94Z',G('yellow'),'#ae8650',1.8)+P('M182 94Q214 80 244 94Q236 42 272 10C220 12 188 38 182 94Z','#f7d58b','#c49a56',1.1)+P('M282 94Q285 43 272 10Q324 12 354 94Q337 80 321 94Q303 82 282 94Z','#e5b15a','#c09245',1.1)+P('M244 94Q239 43 272 10Q306 41 321 94M282 94Q285 43 272 10','none','#c09245',1.35)+P('M187 89Q214 76 244 89M244 90Q263 78 282 90M282 90Q302 78 321 90M321 90Q337 78 348 89','none','#f9e1a8',1.25)+P('M272 8V4M272 94V253Q272 266 285 266Q299 266 299 253','none','#647b86',3.6)+P('M205 68Q226 32 251 28','none','#fff5d4',2.7)+P('M272 253Q272 266 285 266Q299 266 299 253','none','#ba785f',6)+P('M275 255Q276 262 284 263','none','#edbb9f',1.45)
 if(id==='scarf')return P('M115 194Q180 211 245 194L240 222Q180 240 120 222Z',G('knit'),'#a9686b',1.8)+P('M190 221L221 215L242 273L212 286Z',G('knit'),'#a9686b',1.65)+P('M125 207L236 218M202 230L225 225M209 249L230 244','none','#f6c7b3',1.85)+P('M125 212L237 222M202 234L226 229M209 253L231 248','none','#bd7374',.9)+P('M212 273L218 287M221 269L228 283M230 266L238 277','none','#f6c7b3',2)+P('M121 199Q180 216 239 200','none','#f8bfac',1.15,'stroke-dasharray="3 3"')
 if(id==='sunglasses')return P('M107 110Q115 105 122 108H164Q175 108 180 119Q185 108 196 108H238Q245 105 253 110L250 121L247 122Q244 146 222 147Q196 148 189 130Q180 119 171 130Q164 148 138 147Q116 146 113 122Z','#d98075','#a86764',2)+E(141,125,24,17,G('lens'),'#5b6979',1.7)+E(219,125,24,17,G('lens'),'#5b6979',1.7)+P('M126 119L142 113M204 119L220 113','none','#d6e6ed',2.5)+P('M123 128Q131 140 143 140M201 128Q209 140 221 140','none','#c4d8e0',1.1,'opacity=".55"')+C(115,112,1.7,'#e9c0a2')+C(245,112,1.7,'#e9c0a2')
 if(id==='mittens'){let art=mittenArt();return grp(71,261,art,.78,-15)+grp(289,261,'<g transform="scale(-1 1)">'+art+'</g>',.78,15)}
 return ''
}
function mittenArt(){return P('M-18-9C-21-20-12-25-4-25C6-27 15-20 17-10L19-5Q30-9 30 2Q27 12 18 17Q0 26-17 12Z',G('knit'),'#a76867',1.55)+P('M-15-12Q-14-20-5-21','none','#f9c5b2',1.8)+P('M-7-19Q-3-14-7-9M1-20Q5-15 1-10M9-17Q13-12 9-7','none','#b97172',1.15)+R(-16,9,36,10,4,G('fleece'),'#a76867',1.25)+P('M-10 13V17M-1 13V17M8 13V17M16 13V17','none','#ac7970',.9)}
function itemIcon(id,x,y,w,h){let it=MAP[id],b=it.box;if(id==='mittens')return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 100 65" preserveAspectRatio="xMidYMid meet" overflow="hidden" style="overflow:hidden">'+grp(24,33,mittenArt(),.70,-12)+grp(76,33,'<g transform="scale(-1 1)">'+mittenArt()+'</g>',.70,12)+'</svg>';let pad=6;return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+[b[0]-pad,b[1]-pad,b[2]+2*pad,b[3]+2*pad].join(' ')+'" preserveAspectRatio="xMidYMid meet" overflow="hidden" style="overflow:hidden" aria-hidden="true">'+outfit(id)+'</svg>'}
const state={weather:0,mode:'challenge',wear:{},sound:true,done:[false,false,false,false],fx:null,celebrate:false,drag:null};let timer=null,audio=null,previewOpen=false;
function equipped(id){return Object.values(state.wear).includes(id)}
function progress(){return WEATHER_TASKS[state.weather].groups.map(g=>g.some(equipped))}
function clearFX(){if(timer)window.clearTimeout(timer);timer=null;state.fx=null;state.celebrate=false}
function fx(kind,id){clearFX();state.fx={kind,id};state.celebrate=kind==='win';timer=window.setTimeout(()=>{state.fx=null;state.celebrate=false;render()},kind==='win'?1700:380)}
function chooseWeather(i){i=(i+4)%4;if(state.weather===i)return;clearFX();state.weather=i;if(state.mode==='challenge'){state.wear={};state.done[i]=false}unlock();cue(i);announce(WZH[i]);render()}
function mode(v){if(v===state.mode)return;clearFX();state.mode=v;if(v==='challenge'){state.wear={};state.done[state.weather]=false}render()}
function equip(id){const it=MAP[id];if(!it)return;unlock();if(equipped(id)){delete state.wear[it.slot];fx('wear',id);tone(290,230,.12,.018);render();return}
 if(state.mode==='challenge'&&!WEATHER_TASKS[state.weather].allowed.includes(id)){fx('shake',id);tone(220,180,.13,.017);announce('試試看其他衣服');render();return}
 state.wear[it.slot]=id;fx('wear',id);tone(340,500,.11,.023);announce(it.zh);if(state.mode==='challenge'&&progress().every(Boolean)&&!state.done[state.weather]){state.done[state.weather]=true;fx('win',id);fanfare();announce('太棒了！搭配完成，可以轉動下一個天氣。')}render()}
function announce(s){$('live').textContent=s}
function unlock(){if(!state.sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A();if(audio?.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(f,end,dur=.18,vol=.025,delay=0){if(!state.sound||!audio)return;try{let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur+.02)}catch{}}
function noise(dur,f,vol){if(!state.sound||!audio)return;try{let n=Math.ceil(audio.sampleRate*dur),b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);let s=audio.createBufferSource(),g=audio.createGain(),q=audio.createBiquadFilter();s.buffer=b;q.type='lowpass';q.frequency.value=f;g.gain.value=vol;s.connect(q).connect(g).connect(audio.destination);s.start()}catch{}}
function cue(i){if(i===0){tone(700,1000,.17,.016);tone(950,1200,.13,.015,.15)}else if(i===1)noise(.4,1700,.025);else if(i===2)noise(.45,650,.026);else{tone(880,900,.22,.018);tone(1046,1048,.22,.015,.13)}}
function fanfare(){[523,659,784,1046].forEach((f,i)=>tone(f,f*1.01,.3,.026,i*.12))}
function bearWear(){let outfits=state.wear;let group=(id,keys)=>'<g id="'+id+'">'+keys.map(k=>outfits[k]?outfit(outfits[k]):'').join('')+'</g>';
 return '<g id="layer-base">'+baseBear(false,!!outfits.shoes)+'</g>'+group('layer-shoes',['shoes'])+group('layer-body',['body'])+group('layer-neck',['neck'])+group('layer-hat',['hat','eyes'])+group('layer-hand',['mittens','umbrella'])
}
function background(){
 let i=state.weather,s=R(0,0,1280,800,0,G('sky'+i))+P('M0 591Q245 534 460 581Q670 544 890 581Q1120 533 1280 573V800H0Z',i===3?'#dce9e5':i===2?'#d4cea6':'#b6cfa7')+P('M0 660Q290 609 580 660T1280 650V800H0Z',i===3?'#f2f7f3':'#d7e0b3');
 for(let j=0;j<13;j++){let x=j*100+rnd(j)*44,y=595+rnd(j+20)*60;s+=P('M'+x+' '+y+'Q'+(x-9)+' '+(y-13)+' '+(x-12)+' '+(y-8)+'M'+x+' '+y+'Q'+(x+9)+' '+(y-14)+' '+(x+11)+' '+(y-7),'none',i===3?'#bcd1d5':'#90af80',1.6)}
 for(let j=0;j<7;j++){let x=30+j*207,y=590,cl=i===3?'#c9dce0':i===2?'#c6b58a':'#91b59c';s+=P('M'+(x+17)+' '+(y+59)+'V'+(y-12),'none',i===3?'#a7b5b6':'#8c8f70',4)+C(x-2,y-10,25,cl,'none',0,'opacity=".55"')+C(x+23,y-20,33,cl,'none',0,'opacity=".58"')+C(x+48,y-7,24,cl,'none',0,'opacity=".55"');}
 if(i===0){s+=grp(701,110,weatherIcon(0),1.9)+P('M125 0L238 0L590 650L470 650Z','#fff7d0','none',0,'opacity=".25"');for(let j=0;j<3;j++)s+='<g class="cloud">'+E(200+j*390,152+j*22,75,20,'#fbf9ed')+E(181+j*390,141+j*22,37,28,'#fbf9ed')+'</g>'}
 if(i===1){s+=P('M0 0H1280V130Q1120 170 1000 109Q880 170 730 107Q600 166 465 110Q300 167 195 115Q85 150 0 121Z','#7698ab','none');for(let j=0;j<58;j++){let x=rnd(j+5)*1280,y=rnd(j+111)*710;s+=P('M'+x+' '+y+'L'+(x-8)+' '+(y+23),'none','#d7eef5',2,'class="rain" style="animation-delay:'+(-rnd(j)*1.2)+'s" opacity=".6"')}for(let j=0;j<6;j++)s+=E(460+rnd(j)*350,618+rnd(j+1)*66,25+rnd(j+4)*21,6,'#a8cbd7','#d8eaec',1.1)}
 if(i===2){for(let j=0;j<23;j++){let x=rnd(j+5)*1280,y=90+rnd(j+111)*580;s+=grp(x,y,'<g class="wind" style="animation-delay:'+(-rnd(j)*3)+'s">'+P('M0 0Q-14-12 11-17Q15-2 0 0Z',j%3?'#dbad70':'#9eb982','#ab9569',1.1)+'</g>',.75+j%3*.15)}}
 if(i===3){for(let j=0;j<45;j++){let x=rnd(j+5)*1280,y=rnd(j+131)*740;s+=grp(x,y,'<g class="snow" style="animation-delay:'+(-rnd(j)*5)+'s">'+C(0,0,2+rnd(j+4)*3,'#fff')+'</g>',1)}s+=E(650,669,200,13,'#b9d0d9','none',0,'opacity=".4"')}
 return '<g clip-path="url(#sceneClip)">'+s+'</g>'
}
function arc(cx,cy,r,a,b){let rad=x=>x*Math.PI/180,xy=t=>[cx+r*Math.cos(rad(t)),cy+r*Math.sin(rad(t))];let p=xy(a),q=xy(b);return 'M'+cx+' '+cy+'L'+p.join(' ')+'A'+r+' '+r+' 0 0 1 '+q.join(' ')+'Z'}
const WC={x:247,y:416,r:211};
function wheel(cx=WC.x,cy=WC.y,r=WC.r,print=false){
 let s=print?'':E(cx,cy+r+19,r*1.01,15,'#5d6c6b','none',0,'opacity=".18"')+P('M'+(cx-r*.63)+' '+(cy+r*.87)+'L'+(cx-r*.73)+' '+(cy+r+13)+'H'+(cx-r*.38)+'L'+(cx-r*.36)+' '+(cy+r*.87)+'Z','#9a8bb9','#796b99',2)+P('M'+(cx+r*.63)+' '+(cy+r*.87)+'L'+(cx+r*.73)+' '+(cy+r+13)+'H'+(cx+r*.38)+'L'+(cx+r*.36)+' '+(cy+r*.87)+'Z','#9a8bb9','#796b99',2);
 if(!print)s+=C(cx,cy,r+12,G('cream'),'#aa8053',2.3)+C(cx,cy,r+6,'#9289bd','#766ca2',2);
 for(let i=0;i<4;i++){
  // sunny upper-left, rainy upper-right, windy lower-right, snowy lower-left
  let a=[180,270,0,90][i];s+='<g '+(!print?'data-action="weather:'+i+'" role="button" tabindex="0" aria-label="'+WZH[i]+'"':'')+'>'+P(arc(cx,cy,r,a,a+90),COL[i],print?'#687f91':'#f5f0d5',print?2:2.2,'class="hit"')+grp(cx+Math.cos((a+45)*Math.PI/180)*r*.60,cy+Math.sin((a+45)*Math.PI/180)*r*.60,weatherIcon(i),r/123,0,'pointer-events="none"')+'</g>';
 }
 if(print){s+=C(cx,cy,r+10,'none','#8b8b8b',1.25,'stroke-dasharray="5 5"')+C(cx,cy,24,'#fff','#68859b',1.8)+T(cx,cy+8,'+',24,'#52718b',800);return s}
 const a=[225,315,45,135][state.weather];s+=C(cx,cy,r-5,'none','#fff0bd',1.6);for(let j=0;j<12;j++){let a=j*Math.PI/6;s+=C(cx+Math.cos(a)*(r+6),cy+Math.sin(a)*(r+6),3.5,'#f9d58b','#ad8a62',.7)}
 s+=C(cx,cy,25,'#bca6c9','#776b9b',2)+grp(cx,cy,P('M-10-12L'+(r-35)+' 0L-10 12Z',G('yellow'),'#a77c46',2)+C(0,0,12,G('cream'),'#a77c46',1.5),1,a);
 s+=C(cx,cy,31,'#fff','none',0,'fill-opacity="0" data-needle="1" aria-label="轉動天氣轉盤" role="button" tabindex="0"');
 return s
}
function button(x,y,w,h,a,label,art,on=false,opt={}){return '<g data-action="'+a+'" role="button" tabindex="0" aria-label="'+esc(label)+'"'+(opt.toggle?' aria-pressed="'+on+'"':'')+'>'+R(x,y+3,w,h,opt.r||12,'#796a4a','none',0,'opacity=".2"')+R(x,y,w,h,opt.r||12,opt.green?G('green'):on?G('on'):G('panel'),opt.green?'#508d63':on?'#caa052':'#bca58a',on?2.6:1.5,'class="hit"')+art+'</g>'}
function taskBanner(){let ss=R(18,16,1244,115,20,'#fff9e8','#d6b77a',2)+grp(97,73,weatherIcon(state.weather),1.35);
 if(state.mode==='free'){let list=Object.values(state.wear);if(!list.length)return ss+R(213,28,100,88,14,'#fffdf1','#d6c3a1',1.7)+U('freeIcon','translate(239 48) scale(1.5)');for(let i=0;i<list.length;i++)ss+=itemIcon(list[i],195+i*137,25,122,96);return ss}
 let groups=WEATHER_TASKS[state.weather].groups,p=progress(),w=groups.length===4?222:270;
 for(let i=0;i<groups.length;i++){let x=213+i*w,id=groups[i].find(equipped)||groups[i][0];ss+=R(x,28,w-19,88,14,p[i]?'#e4f1d9':'#fffdf1',p[i]?'#8bb97d':'#d6c3a1',1.7)+itemIcon(id,x+15,33,w-85,77)+C(x+w-48,72,20,p[i]?'#87ba79':'#f9f2dc',p[i]?'#609d60':'#c7b597',1.8)+(p[i]?grp(x+w-48,72,U('check'),1.1):'')}
 return ss
}
function wardrobe(){
 let s=R(882,148,380,574,15,G('wood'),'#916a46',2.7)+R(893,159,358,552,10,'#c99a70','#aa7f53',1.6);
 const rows=[['sun-hat','beanie','cap'],['raincoat','windbreaker','warm-coat','tshirt'],['rain-boots','snow-boots','sneakers'],['umbrella','scarf','sunglasses','mittens']];
 for(let i=0;i<4;i++){let y=170+i*135,n=rows[i].length,w=342/n;s+=R(901,y,342,124,10,G('shelf'),'#af855c',1.4)+R(894,y+123,358,10,3,G('wood'),'#ab8057',1.4);
 for(let j=0;j<n;j++){let id=rows[i][j],x=901+j*w,active=equipped(id),sh=state.fx?.kind==='shake'&&state.fx?.id===id;
 let art=itemIcon(id,x+5,y+12,w-10,99)+(active?C(x+w-14,y+15,10,'#8bc17e','#65995f',1.2)+grp(x+w-14,y+15,U('check'),.74):'');
 s+='<g '+(sh?'class="shake"':'')+'>'+button(x+3,y+4,w-6,115,'item:'+id,MAP[id].zh,art,active,{toggle:true,r:9})+'</g>'}}
 return s
}
function character(){let s=E(647,683,129,17,'#718b7d','none',0,'opacity=".2"')+'<svg x="477" y="159" width="390" height="522" viewBox="0 0 360 420" aria-label="小熊穿衣紙娃娃"><g '+(state.celebrate?'class="dance"':'')+'>'+bearWear()+'</g></svg>';
 if(state.celebrate){for(let i=0;i<15;i++){let a=i*2.4,x=653+Math.cos(a)*128,y=350+Math.sin(a)*192;s+=grp(x,y,P('M0-8Q1-1 8 0Q1 1 0 8Q-1 1-8 0Q-1-1 0-8Z','#fff3b8','#edc96e',.7),1.2,0,'class="spark"')}}
 return s
}
function footer(){return R(0,731,1280,69,0,'#fbf6e5','#c5b899',1.4)+button(18,738,91,55,'mode:free','自由換裝',U('freeIcon','translate(44 749) scale(1.13)'),state.mode==='free',{toggle:true})+button(120,738,91,55,'mode:challenge','穿衣小任務',U('taskIcon','translate(146 749) scale(1.13)'),state.mode==='challenge',{toggle:true})+button(222,738,72,55,'sound','音效切換','<g color="#5c7d91">'+U(state.sound?'sound':'mute','translate(241 749) scale(1.06)')+'</g>',state.sound,{toggle:true})+button(1063,738,83,55,'preview','A4 預覽','<g color="#5c7d91">'+U('previewIcon','translate(1088 749) scale(1.06)')+'</g>')+button(1156,738,107,55,'print','列印 A4','<g color="#fff">'+U('print','translate(1168 749) scale(1.06)')+'</g>'+T(1231,772,'A4',22,'#fff',800),false,{green:true})}
function screen(){return background()+taskBanner()+wheel()+character()+wardrobe()+footer()}
function render(){$('game').innerHTML=screen()}
function point(e){let p=$('game').createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform($('game').getScreenCTM().inverse())}
function pickAngle(a){let deg=((a*180/Math.PI)%360+360)%360;return deg>=180?(deg>=270?1:0):(deg>=90?3:2)}
function spin(){unlock();tone(320,660,.18,.018);chooseWeather((state.weather+1+Math.floor(Math.random()*3))%4)}
function action(a){if(a.startsWith('weather:'))chooseWeather(+a.slice(8));else if(a.startsWith('item:'))equip(a.slice(5));else if(a.startsWith('mode:'))mode(a.slice(5));else if(a==='sound'){state.sound=!state.sound;if(state.sound)unlock();render()}else if(a==='preview')showPreview();else if(a==='print')printSheet()}
$('game').addEventListener('pointerdown',e=>{if(!e.target.closest('[data-needle]'))return;let p=point(e);state.drag={id:e.pointerId,start:p,moved:false};try{$('game').setPointerCapture(e.pointerId)}catch{}e.preventDefault()});
$('game').addEventListener('pointermove',e=>{if(state.drag?.id!==e.pointerId)return;let p=point(e);if(Math.hypot(p.x-WC.x,p.y-WC.y)>42){state.drag.moved=true;chooseWeather(pickAngle(Math.atan2(p.y-WC.y,p.x-WC.x)))}});$('game').addEventListener('pointerup',e=>{if(state.drag?.id!==e.pointerId)return;let moved=state.drag.moved;state.drag=null;try{$('game').releasePointerCapture(e.pointerId)}catch{}if(!moved)spin()});$('game').addEventListener('pointercancel',e=>{if(state.drag?.id===e.pointerId)state.drag=null});
$('game').addEventListener('click',e=>{let el=e.target.closest('[data-action]');if(el)action(el.getAttribute('data-action'))});$('game').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){let a=e.target.closest('[data-action]');if(a){e.preventDefault();action(a.getAttribute('data-action'))}else if(e.target.closest('[data-needle]')){e.preventDefault();spin()}}});
function worksheet(){
 let s=R(0,0,794,1123,0,'#fffdf8')+T(397,55,'【天氣魔法師】A4 穿搭紙娃娃與四季轉盤 DIY',27,'#443d38',900)+T(397,85,'親子一起觀察天氣、認識合適穿搭，練習生活自理。',17,'#6c6459',500);
 s+=T(35,130,'① 四季天氣轉盤',23,'#443d38',800,'start')+wheel(232,341,179,true)+U('scissor','translate(368 177) scale(.9)');
 s+=T(502,130,'② 轉盤指針',23,'#443d38',800,'start')+P('M495 193Q475 193 475 214Q475 235 495 235H610V248L661 214L610 180V193Z','#fff','#6486a0',3)+P('M495 185Q467 185 467 214Q467 243 495 243H602V259L675 214L602 169V185Z','none','#8b8b8b',1.3,'stroke-dasharray="5 5"')+T(494,221,'+',24,'#6486a0',700);
 s+=T(465,286,'【製作與互動步驟】',18,'#443d38',800,'start')+T(465,318,'1. 沿虛線剪下轉盤與指針。',16,'#4e4842',500,'start')+T(465,345,'2. 請家長以雙腳釘固定中心。',16,'#4e4842',500,'start')+T(465,372,'3. 轉動天氣、挑選合適服飾。',16,'#4e4842',500,'start')+T(465,407,'紙娃娃：剪下配件、折入小紙耳。',15,'#6b6459',500,'start');
 s+=P('M30 540H764','none','#b8b1a5',1.5,'stroke-dasharray="5 5"')+T(35,578,'③ 小熊紙娃娃',22,'#443d38',800,'start')+T(315,578,'④ 四季服飾配件區',22,'#443d38',800,'start');
 // Same exact scale for the doll and wearables; cropping does not rescale their geometry.
 const scale=.55,dollX=40,dollY=624;
 s+='<g transform="translate('+dollX+' '+dollY+') scale('+scale+')">'+baseBear(true)+'</g>';
 s+='<g transform="translate('+dollX+' '+dollY+') scale('+scale+')">'+P('M96 38Q120 19 147 43Q180 30 213 43Q240 19 264 38Q296 65 276 102Q288 132 280 166Q271 188 247 198Q276 201 301 230Q321 254 305 276Q292 287 271 273L260 255L259 310Q258 333 236 345V364Q256 378 253 395Q230 416 199 404H161Q130 416 107 395Q104 378 124 364V345Q102 333 101 310L100 255L89 273Q68 287 55 276Q39 254 59 230Q84 201 113 198Q89 188 80 166Q72 132 84 102Q64 65 96 38Z','none','#999',2,'stroke-dasharray="6 5"')+'</g>'+P('M'+(dollX+55)+' '+(dollY+221)+'H'+(dollX+144)+'V'+(dollY+254)+'H'+(dollX+55)+'Z','#fff','#999',1.2,'stroke-dasharray="4 4"')+P('M'+(dollX+55)+' '+(dollY+221)+'H'+(dollX+144),'none','#998e82',1.2,'stroke-dasharray="3 3"')+T(dollX+100,dollY+247,'折線',13,'#777',500);
 const CUT={
 'raincoat':'M93 118Q81 45 130 22Q180-4 230 22Q279 45 267 118Q281 158 252 194Q278 206 296 231Q309 247 301 266Q294 278 276 272L251 250Q258 281 259 320Q258 346 180 346Q102 346 101 320Q102 281 109 250L84 272Q66 278 59 266Q51 247 64 231Q82 206 108 194Q79 158 93 118Z',
 'umbrella':'M179 95Q185 10 271 7Q350 13 357 95L353 98Q337 83 321 98Q301 83 282 98Q278 95 276 95V253Q276 262 285 262Q296 262 296 253L303 253Q303 270 285 270Q268 270 268 253V98Q256 91 244 98Q215 84 185 98Z',
 'windbreaker':'M115 203Q130 192 153 190L165 199H195L207 190Q230 192 245 203Q275 207 295 228Q306 248 300 264Q293 275 276 270L250 249Q257 274 259 319Q259 341 180 343Q101 341 101 319Q103 274 110 249L84 270Q67 275 60 264Q54 248 65 228Q85 207 115 203Z',
 'rain-boots':'M113 338H158V385Q173 391 173 402Q146 414 97 406Q94 388 113 380ZM199 338H244V385Q259 391 259 402Q232 414 183 406Q180 388 199 380Z',
 'snow-boots':'M111 331H162V384Q174 391 174 403Q146 414 97 406Q94 388 113 380ZM197 331H248V384Q260 391 260 403Q232 414 183 406Q180 388 199 380Z',
 'sun-hat':'M96 72Q95 22 180 22Q265 22 264 72Q293 78 293 86Q292 115 180 115Q68 115 67 86Q68 78 96 72Z',
 'beanie':'M94 73Q96 38 122 26Q163 8 180 18Q197 8 238 26Q264 38 266 73L267 106H93Z',
 'scarf':'M112 191Q180 208 248 191L244 222L246 275L211 290L189 232Q152 240 116 225Z',
 'sunglasses':'M103 108Q115 101 124 104H165Q176 104 180 113Q185 104 195 104H238Q245 101 257 108L253 125L250 126Q245 150 222 151Q195 152 187 132L180 124L173 132Q165 152 138 151Q115 150 110 126L107 125Z'};
 const cuts=[['raincoat',319,596],['umbrella',525,596],['windbreaker',319,808],['rain-boots',544,762],['sun-hat',535,813],['beanie',319,929],['scarf',433,936],['sunglasses',566,922],['snow-boots',644,970]];
 for(let [id,x,y] of cuts){let it=MAP[id],[bx,by,bw,bh]=it.box,w=bw*scale,h=bh*scale;let tab=(id==='raincoat'||id==='windbreaker')?[[58,237,-16],[302,237,16]]:id==='sun-hat'?[[69,84,-15],[292,84,15]]:id==='beanie'?[[95,85,-15],[265,85,15]]:id==='scarf'?[[114,181,-15],[246,181,15]]:id==='sunglasses'?[[106,117,-15],[254,117,15]]:[];
 s+='<g transform="translate('+x+' '+y+') scale('+scale+') translate('+(-bx)+' '+(-by)+')">'+outfit(id)+(id==='rain-boots'||id==='snow-boots'?'<g transform="translate(268 0) scale(-1 1)">'+P(CUT[id].split('Z')[0]+'Z','none','#888',2,'stroke-dasharray="6 5"')+'</g>'+P(CUT[id].split('Z')[1]+'Z','none','#888',2,'stroke-dasharray="6 5"'):P(CUT[id],'none','#888',2,'stroke-dasharray="6 5"'));
 if(id==='raincoat')s+=P('M117 121Q107 85 136 66Q180 42 225 66Q253 85 243 121Q258 150 240 173Q213 191 180 191Q147 191 120 173Q102 150 117 121Z','none','#888',1.9,'stroke-dasharray="6 5"');
 for(let [tx,ty,d] of tab)s+=P('M'+tx+' '+ty+'H'+(tx+d)+'V'+(ty+17)+'H'+tx+'Z','#fff','#888',1.7)+P('M'+tx+' '+ty+'V'+(ty+17),'none','#888',1.5,'stroke-dasharray="3 3"');s+='</g>'
 }
 return s
}
function prepareSheet(){$('sheet').innerHTML=worksheet()}function showPreview(){prepareSheet();previewOpen=true;$('preview').classList.add('open');$('preview').setAttribute('aria-hidden','false');$('back').focus()}function hidePreview(){previewOpen=false;$('preview').classList.remove('open');$('preview').setAttribute('aria-hidden','true')}function printSheet(){prepareSheet();window.print()}$('back').addEventListener('click',hidePreview);$('print-preview').addEventListener('click',printSheet);window.addEventListener('beforeprint',prepareSheet);
window.verifyWeatherLab=function(){let validSlots=['hat','body','shoes','neck','umbrella','eyes','mittens'],invalid=ITEMS.filter(i=>!validSlots.includes(i.slot)||!outfit(i.id)||/NaN|undefined/.test(outfit(i.id)));let groups=WEATHER_TASKS.every(t=>t.groups.every(g=>g.every(id=>MAP[id]&&t.allowed.includes(id))));return{pass:!invalid.length&&WEATHER.length===4&&groups,items:ITEMS.length,weathers:WEATHER.length,invalid:invalid.map(i=>i.id),taskMap:groups}};
window.SELF_CHECK=()=>{let v=window.verifyWeatherLab(),c=[{name:'4 weather modes & 14 garments',pass:v.pass,details:v},{name:'viewport',pass:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight}];return{pass:c.every(x=>x.pass),checks:c}};
window.__weatherQA={itemIcon,screen,worksheet,action,outfit,baseBear,bearWear,weatherIcon,items:ITEMS,progress,spin,pickAngle,snapshot:()=>JSON.parse(JSON.stringify(state)),previewOpen:()=>previewOpen};
render();prepareSheet();
