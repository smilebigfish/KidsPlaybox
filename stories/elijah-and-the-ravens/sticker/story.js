{
const Q=(img,x,o={})=>({img,x,...o});
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:.55,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],440]],...o});
const walk=(w,x,o={})=>man(w,'walk','walk2',x,{a:{p:[w+'.walk2',w+'.walk'],sp:3,hop:[2,20]},f:{p:[w+'.walk2',w+'.walk'],sp:5,w:[.3,4.8],kf:[[0,0,0],[1.6,90,0],[3.4,-60,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],220]],...o});
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.44,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:988,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.62,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const sheep=(x,o={})=>Q('wf.sh.stand',x,{y:988,s:.42,ts:1.4,a:{p:['wf.sh.happy','wf.sh.stand'],sp:1.6,hop:[1,40]},f:{p:['wf.sh.happy','wf.sh.stand'],sp:3,w:[.3,5],hop:[4,26,.4,4.4]},snd:[['note',[.3,.9],392]],...o});
const el=(k,b,o={},x=985)=>man('el',k,b,x,{snd:[['note',[.3,.8],392],['note',[1.3],523]],...o});
const fly=(f,x,y,from,o={})=>Q(f,x,{y,s:.72,ts:1.2,a:{p:[f+'.u',f+'.d'],sp:3,hop:[1.5,26]},f:{p:[f+'.u',f+'.d'],sp:7,w:[.3,4.4],kf:[[0,0,0],[.3,from,-220],[2.6,0,0],[3.4,0,-30],[4.4,0,0]],end:5},snd:[['hey',[.5],260],['hey',[1.1],230],['wood',[2.6],420]],...o});
const sit=(f,x,o={})=>Q(f,x,{y:960,s:.66,ts:1.2,a:{p:[f+'.s',f],sp:1.6,hop:[1,24]},f:{p:[f+'.u',f+'.d'],sp:5,w:[.3,3],hop:[3,30,.3,2.8]},snd:[['hey',[.3],260],['hey',[1],230]],...o});
const brook=(x,o={})=>thing('brook',x+30,{y:975,s:.66,a:{p:['brook.b','brook'],sp:2},f:{p:['brook.b','brook'],sp:5,w:[.3,5]},snd:[['blip',[.3,.6,.9,1.2,1.5,1.8]]],...o});
const fish=(x,o={})=>Q('fish',x,{y:975,s:.6,ts:1.4,a:{p:['fish.j','fish'],sp:1.5,hop:[1,40]},f:{p:['fish.j','fish'],sp:3,w:[.3,5],kf:[[0,0,0],[.8,-40,-150],[1.6,-80,0],[2.6,-40,-120],[3.4,0,0]]},snd:[['blip',[.3,1.8]]],...o});
const thg=(k,x,y,s,o={})=>thing(k,x,{y,s,...o});
const glow=(x,y)=>thg('light',x,y,.8,{a:{p:['light.b','light'],sp:2},f:{p:['light.b','light'],sp:3,w:[.3,5]},snd:[['note',[.3],784],['note',[.9],988],['note',[1.5],1175]]});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.9,ts:1.15,a:{p:['sun.o','sun'],sp:2},f:{p:['sun.o','sun'],sp:3,w:[.3,5],wig:[8,.3,4.8]},snd:[['note',[.3,1],880]],...o});
KIT({side:'#7a6448',tray:'#f0e4c8',seek:['feather','feather.w',.66],pages:[
{bg:'bg.1',sk:[1315,975],FT:5.6,st:{eli:el('wave','stand'),sheep:sheep(775),bird:bird(790,440),dog:dog(1225)},
 snd:END.slice(0,3),fx:[['word','以利亞',985,500,.4,3.6,'gold'],['notes',985,640,1,4.5]]},
{bg:'bg.2',sk:[700,985],FT:6,st:{eli:el('point','point2',{},800),king:man('ah','oh','stand',1180,{f:{seq:[[0,'ah.stand'],[1.6,'ah.oh'],[3.4,'ah.think'],[4.4,'ah.sad']],end:5.6,hop:[1,34,1.6,2.3]},snd:[['note',[1.6],294],['note',[2.2],262]]}),cat:cat(1295,{y:1000,s:.34}),sun:sun(800,430)},
 snd:[['note',[.5],523],['note',[2],294]],fx:[['word','不下雨！',800,520,.4,2.8,'blue'],['word','什麼！',1180,500,2,4.6,'red']]},
{bg:'bg.3',sk:[700,985],FT:6,st:{eli:el('think','stand',{f:{seq:[[0,'el.stand'],[1,'el.think'],[3.4,'el.bow'],[4.4,'el.stand']],end:5.6}}),light:glow(1195,450),bird:bird(790,440),frog:frog(1285)},
 snd:[['note',[.3],784],['note',[1],988],['note',[1.7],1175]],fx:[['word','往東去',1180,590,.5,4,'gold'],['spark',1195,450,.3,5,160]]},
{bg:'bg.4',sk:[700,985],FT:5.8,st:{eli:walk('el',975),bfly:bfly(1200,430),sheep:sheep(775),cat:cat(1285,{y:1000,s:.34})},
 snd:[['wood',[.3,.8,1.3,1.8,2.3,2.8],220]],fx:[['word','走呀走',975,500,.4,3.4,'gold'],['dust',975,945,.4,4.4]]},
{bg:'bg.5',sk:[1315,915],FT:5.8,st:{eli:jump('el',975),brook:brook(775),fish:fish(1180),frog:frog(1290)},
 snd:[['win',[.5]],['blip',[1.5,1.8,2.1]]],fx:[['word','有水！',975,480,.4,3.6,'blue'],['drops',775,900,.6,4.4],['spark',775,930,1,5,110]]},
{bg:'bg.6',sk:[1315,915],FT:5.8,st:{eli:el('bow','stand',{a:{p:['el.stand','el.bow'],sp:1.2},f:{p:['el.bow','el.stand'],sp:1.4,w:[.3,5]},snd:[['blip',[.5,.8,1.9,2.2]]]},920),brook:brook(770),fish:fish(1215),bird:bird(790,440,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,20,440],[3.2,20,440],[4.4,0,0]]}})},
 snd:[['blip',[.5,.8,1.9,2.2,3.3]]],fx:[['word','咕嘟咕嘟',940,500,.4,4.4,'blue'],['drops',880,800,.6,4]]},
{bg:'bg.7',sk:[700,985],FT:6,st:{raven:fly('lv',780,640,-260),raven2:fly('rv',1190,610,260),eli:el('oh','stand',{f:{seq:[[0,'el.stand'],[1.6,'el.oh'],[3.2,'el.joy'],[4.6,'el.stand']],end:5.6,hop:[2,30,3.2,4.4]}},975),brook:brook(775)},
 snd:[['hey',[.5,1.1],260],['hey',[.8,1.4],230]],fx:[['word','嘎！嘎！',985,450,.6,3.4,'red'],['dust',780,640,2.6,4.2],['dust',1190,610,2.6,4.2]]},
{bg:'bg.8',sk:[700,985],FT:6,st:{raven:fly('lvb',795,730,-240),raven2:fly('rvm',1185,730,240),eli:el('wave','hold',{f:{seq:[[0,'el.stand'],[2,'el.hold'],[3.2,'el.joy'],[4.6,'el.hold']],end:5.6}},985),fish:fish(1280,{s:.52})},
 snd:[['hey',[.5],260],['win',[2.8]]],fx:[['word','有餅有肉',985,450,.8,4.4,'gold'],['spark',985,780,2.6,5,130]]},
{bg:'bg.9',sk:[1315,915],FT:6,st:{sun:sun(800,450,{f:{p:['sun.o','sun'],sp:2,w:[.3,5],kf:[[0,0,0],[.3,0,380],[3,0,0],[5.2,0,0]]}}),raven:fly('lvb',800,740,-240),eli:el('joy','stand',{a:{p:['el.joy2','el.joy'],sp:3,hop:[1,30]},f:{p:['el.joy2','el.joy'],sp:4,w:[1.8,5],hop:[3,26,1.8,4.4]}},1030),frog:frog(1290)},
 snd:[['note',[.5],523],['note',[1.1],659],['note',[1.7],784],['laugh',[2.6]]],fx:[['word','早安！',1030,480,1.4,4.6,'gold']]},
{bg:'bg.10',sk:[700,985],FT:6,st:{moon:thg('moon',1200,450,1,{a:{p:['moon.b','moon'],sp:.8,hop:[1,14]},f:{p:['moon.b','moon'],sp:2,w:[.3,5],wig:[6,.3,4.8]},snd:[['note',[.3],523],['note',[1.2],392]]}),raven:fly('lvm',795,740,-240),eli:el('hold','think',{},985),fire:thg('fire',1200,975,.72,{a:{p:['fire.b','fire'],sp:4},f:{p:['fire.b','fire'],sp:8,w:[.3,5]},snd:[['wood',[.3,.7,1.2,1.9,2.4],600]]})},
 snd:[['note',[.5],523],['note',[1.4],392],['note',[2.3],523]],fx:[['word','晚安',985,480,1,4.6,'blue'],['hearts',985,660,2,5.4]]},
{bg:'bg.11',sk:[700,985],FT:5.8,st:{food:thg('food',785,975,.8,{a:{p:['food.b','food'],sp:1.4},f:{p:['food.b','food'],sp:3,w:[.3,5],hop:[2,18,.3,3]}}),eli:el('clap','stand',{},985),raven:sit('rv',1195),bird:bird(790,440)},
 snd:[['note',[.3,.9,1.5],659],['note',[.6,1.2],784]],fx:[['word','天天都有',985,480,.4,4.4,'gold'],['notes',1195,800,.8,4.6]]},
{bg:'bg.12',sk:[1315,915],FT:6.2,st:{eli:el('joy','wave',{a:{p:['el.wave','el.joy'],sp:2}},985),raven:fly('lv',775,660,-240),raven2:fly('rv',1195,660,240),brook:brook(770,{y:975,s:.6})},
 snd:END,fx:[['confetti',.3,5.8],['word','神照顧你',985,450,.8,5,'red'],['hearts',985,640,1.4,5.4]]}]});
}

START();
