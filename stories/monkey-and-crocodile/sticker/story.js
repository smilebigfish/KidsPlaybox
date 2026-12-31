{
const Q=(img,x,o={})=>({img,x,...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:988,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.62,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const fish=(x,o={})=>Q('fish',x,{y:975,s:.6,ts:1.4,a:{p:['fish.j','fish'],sp:1.5,hop:[1,40]},f:{p:['fish.j','fish'],sp:3,w:[.3,5],kf:[[0,0,0],[.8,-40,-150],[1.6,-80,0],[2.6,-40,-120],[3.4,0,0]]},snd:[['blip',[.3,1.8]]],...o});
const mk=(k,x,o={})=>Q('mk.'+k,x,{y:955,s:.82,ts:1.2,a:{p:['mk.'+k+'.b','mk.'+k],sp:1.4,hop:[1,28]},f:{p:['mk.'+k+'.b','mk.'+k],sp:3,w:[.4,4.8],hop:[3,30,.4,4]},snd:[['tweet',[.3,.6],620],['laugh',[1.4]]],...o});
const cr=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:975,s:.64,ts:1.15,a:{p:[w+'.'+b,w+'.'+k],sp:1.4},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8],wig:[4,.4,4.8]},snd:[['wood',[.3,.7],160],['note',[1.4],262]],...o});
const ride=(k,o={},x=985)=>Q('ride'+k,x,{y:960,s:.8,a:{p:['ride'+k+'.b','ride'+k],sp:2,hop:[1,16]},f:{p:['ride'+k+'.b','ride'+k],sp:3,w:[.3,5],kf:[[0,0,0],[1.6,-60,6],[3.2,40,-6],[5,0,0]]},snd:[['blip',[.3,.9,1.5,2.1,2.7]],['wood',[3.4],200]],...o});
const bub=(k,x,y,o={})=>thing(k,x,{y,s:.85,a:{p:[k+'.b',k],sp:1.6,hop:[1,18]},f:{p:[k+'.b',k],sp:3,w:[.3,5]},snd:[['note',[.4],523],['note',[.8],392],['note',[1.9],523],['note',[2.3],392]],...o});
const figs=(x,o={})=>thing('figs',x,{y:975,s:.66,snd:[['note',[.3,.7],784]],...o}),splash=(x,o={})=>thing('splash',x,{y:975,s:.72,a:{p:['splash.b','splash'],sp:2.4},f:{p:['splash.b','splash'],sp:6,w:[.3,5],hop:[3,18,.3,3]},snd:[['blip',[.3,.45,.6,.9,1.2]]],...o});
const fsh=(x,o={})=>fish(x,{s:.68,y:980,...o});
const TRI=[['note',[.5],523],['note',[1.1],659],['note',[1.7],784]];
KIT({side:'#4a7a48',tray:'#e4f0d0',seek:['shell','shell.w',.66],pages:[
{bg:'bg.1',sk:[1315,975],FT:5.6,st:{monkey:mk('wave',985),figs:figs(770),bird:bird(790,440),bfly:bfly(1200,430)},
 snd:END.slice(0,3),fx:[['word','早安！',985,520,.4,3.6,'gold'],['notes',985,660,1,4.5]]},
{bg:'bg.2',sk:[700,985],FT:5.8,st:{monkey:mk('eat',790),croc:cr('cr','open','smile',1190),figs:figs(975,{s:.55,f:{p:['figs.b','figs'],sp:4,w:[.3,5],kf:[[0,0,0],[.8,0,0],[1.6,60,-240],[2.4,130,-40],[3.6,130,-40],[5,0,0]]}}),bird:bird(790,440)},
 snd:TRI,fx:[['word','請你吃！',790,620,.4,3,'gold'],['hearts',985,700,2.6,5.2]]},
{bg:'bg.3',sk:[1315,915],FT:6,st:{wife:cr('cw','open','smile',1185,{s:.6}),croc:cr('crr','sad','smile',800,{s:.6}),wish:bub('wish',985,740),frog:frog(985,{y:988})},
 snd:[['wood',[.3,.6,.9],200],['note',[2],294],['note',[2.6],262]],fx:[['word','我想要！',1180,620,.4,3,'red'],['word','可是…',800,620,2.6,5.4,'blue']]},
{bg:'bg.4',sk:[1315,915],FT:5.8,st:{croc:cr('cr','smile','happy',985,{s:.74,f:{seq:[[0,'cr.smile'],[1,'cr.sad'],[2.4,'cr.smile'],[3.2,'cr.happy']],end:5.4,hop:[1,24,3.2,3.9]}}),figs:figs(755),fish:fsh(1265),bird:bird(790,440)},
 snd:[['wood',[1],180],['wood',[1.7],200],['win',[3.2]]],fx:[['word','嗯…',985,640,.6,2.8,'blue'],['word','有了！',985,620,3.2,5.4,'gold']]},
{bg:'bg.5',sk:[700,985],FT:6,st:{croc:cr('cr','happy','open',1180),monkey:mk('joy',790),figs:figs(975,{s:.55}),bfly:bfly(1200,430)},
 snd:TRI,fx:[['word','我載你去',1170,620,.4,3.2,'blue'],['word','好呀！',790,560,2.6,5.2,'red'],['spark',790,800,2.6,5,120]]},
{bg:'bg.6',sk:[1315,915],FT:6,st:{ride:ride('',{snd:[['blip',[.3,.9,1.5,2.1,2.7]],['laugh',[3.4]]]}),fish:fsh(1270),bird:bird(790,440),frog:frog(690,{y:900})},
 snd:[['blip',[.3,.9,1.5,2.1,2.7,3.3]]],fx:[['word','出發！',985,520,.3,3,'gold'],['drops',1150,900,.6,4.4]]},
{bg:'bg.7',sk:[1315,915],FT:5.8,st:{ride:ride('.oh',{f:{p:['ride.oh.b','ride.oh'],sp:5,w:[.3,5],kf:[[0,0,0],[1,0,34],[1.6,0,6],[2.6,0,40],[3.4,0,12],[5,0,0]]},snd:[['hey',[.5,.9],520],['blip',[1,1.2,2.6,2.8]]]},1000),splash:splash(735),fish:fsh(1275),bird:bird(790,440)},
 snd:[['blip',[1,1.2,2.6,2.8]]],fx:[['word','噗通！',985,520,.6,3.2,'blue'],['drops',880,860,1,4.4],['drops',1150,860,2.4,5]]},
{bg:'bg.8',sk:[1315,915],FT:6,st:{ride:ride('.tell',{f:{p:['ride.tell.b','ride.tell'],sp:2.4,w:[.3,5]},snd:[['wood',[.3,.6,.9],170],['note',[2],784]]},970),wish:bub('wish',1205,590,{s:.8}),fish:fsh(1280,{s:.55}),bird:bird(790,440)},
 snd:[['note',[.5],294],['note',[1.3],262],['note',[2.2],247]],fx:[['word','要你的心',1050,470,.6,3.4,'red'],['word','什麼！',900,640,2.6,5.4,'blue']]},
{bg:'bg.9',sk:[1315,915],FT:6,st:{ride:ride('.idea',{f:{p:['ride.idea.b','ride.idea'],sp:1.6,w:[.3,5],hop:[1,30,3,3.7]},snd:[['note',[1],523],['note',[2],659],['win',[3]]]},1000),htree:bub('htree',800,610),fish:fsh(1275),frog:frog(690,{y:900})},
 snd:[['win',[3]]],fx:[['word','叮！',1000,520,2.8,5.4,'gold'],['spark',1000,780,3,5.4,150]]},
{bg:'bg.10',sk:[700,985],FT:6,st:{ride:ride('.back',{f:{p:['ride.back.b','ride.back'],sp:3,w:[.3,5],kf:[[0,0,0],[2.4,110,0],[3.8,110,0],[5.2,0,0]]}},960),fish:fsh(1275),bird:bird(790,440),splash:splash(735)},
 snd:[['blip',[.3,.9,1.5,2.1,2.7]],['laugh',[3.4]]],fx:[['word','快回去！',960,520,.3,3.4,'gold'],['drops',800,880,.6,4]]},
{bg:'bg.11',sk:[1315,915],FT:6,st:{monkey:mk('joy',945,{y:690,s:.78,snd:[['win',[.6]],['laugh',[2]]],f:{p:['mk.joy.b','mk.joy'],sp:3,w:[.3,5],kf:[[0,0,0],[.3,0,240],[.8,0,-60],[1.2,0,0],[5.4,0,0]],end:5.6}}),croc:cr('cr','oh','sad',1180,{y:988,s:.6}),figs:figs(755),bird:bird(790,440)},
 snd:[['win',[1]],['wood',[2.4,2.8],150]],fx:[['word','心在我身上',945,450,1,4.6,'gold'],['confetti',1,4]]},
{bg:'bg.12',sk:[1315,915],FT:6.2,st:{monkey:mk('wave',795),croc:cr('cr','sad','smile',1180),bfly:bfly(1200,430),frog:frog(985,{y:988})},
 snd:END,fx:[['confetti',.3,5.8],['word','冷靜想一想',985,520,.8,5,'red'],['hearts',985,680,1.6,5.4]]}]});
}

START();
