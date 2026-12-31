{
const Q=(img,x,o={})=>({img,x,...o});
const D=918;// 船上站的高度
const chu=(img,x,o={})=>Q('ch.'+img,x,{y:D,s:.53,a:{p:['ch.joy','ch.'+img],sp:3,hop:[2,26]},f:{p:['ch.joy','ch.joy2'],sp:2.4,w:[.4,4.8],hop:[4,16,.4,4.4]},snd:[['note',[.3],523]],...o});
const bm=(img,x,o={})=>Q(img,x,{y:D,s:.5,a:{p:['bm.row2','bm.row'],sp:2.5},f:{p:['bm.row2','bm.row'],sp:2,w:[.3,5]},snd:[['wood',[.3,.9,1.5],180]],...o});
const fish=(x,o={})=>Q('fish',x,{y:976,s:.62,ts:1.4,a:{p:['fish.j'],w:[.2,1.6],kf:[[0,0,0],[.7,20,-120,1,-20],[1.4,40,-10,1,20],[2,0,0]]},f:{p:['fish.j','fish'],sp:2,w:[1,4.4],hop:[3,100,1,4.2]},snd:[['blip',[.3,1.3]]],...o});
const duck=(x,o={})=>Q('duck',x,{y:978,s:.66,ts:1.3,a:{p:['duck.f','duck'],hop:[2,20]},f:{p:['duck.f','duck'],w:[.5,4.6],kf:[[0,0,0],[1.6,60,-6],[3.2,-10,4],[4.8,0,0]]},snd:[['blip',[.3,.7]]],...o});
const turtle=(x,o={})=>Q('turtle',x,{y:978,s:.82,ts:1.3,a:{p:['turtle.w','turtle'],sp:2.4,hop:[2,14]},f:{p:['turtle.w','turtle'],sp:2,w:[.6,4.8]},snd:[['wood',[.3],300]],...o});
const frog=(x,o={})=>Q('frog',x,{y:968,s:.6,ts:1.4,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const sword=(x,o={})=>Q('sword',x,{y:D,s:.6,ts:1.2,a:{p:['sword.g','sword'],sp:3,wig:[12]},f:{p:['sword.g','sword'],sp:3,w:[.3,5],hop:[3,30,.3,4]},snd:[['note',[.3,.7],1760]],...o});
const splash=(x,o={})=>Q('splash',x,{y:976,s:.6,ts:1.2,a:{p:['splash.w','splash'],sp:6,hop:[2,30]},f:{p:['splash.w','splash'],sp:6,w:[.2,3.5],hop:[4,20,.2,3]},snd:[['blip',[.3,.5,.7]]],...o});
const mark=(x,o={})=>Q('mark',x,{y:996,s:.9,ts:1.2,a:{p:['mark.w','mark'],sp:5,wig:[6]},f:{p:['mark.w','mark'],sp:3,w:[.3,5]},snd:[['wood',[.3,.5],500],['note',[.8],1318]],...o});
const water=(img,x,alt,o={})=>Q('wt.'+img,x,{y:970,s:.56,a:{p:['wt.'+alt,'wt.'+img],sp:2,hop:[2,24]},f:{p:['wt.'+alt,'wt.'+img],sp:1.6,w:[.4,4.8]},snd:[['blip',[.3,.7]]],...o});
const bob=(o={})=>({w:[.2,5],p:o.p,sp:o.sp,hop:o.hop});
const rowS=[['wood',[.3,1,1.7,2.4,3.1,3.8],180],['blip',[.6,2,3.4]]];
KIT({side:'#5ea8bc',tray:'#bfe0e4',seek:['bead','bead.w',.66],pages:[
// 1 大河邊
{bg:'bg.1',sk:[1306,1000],FT:5.6,air:[['cloud',900,170,.55]],
 st:{chu:chu('stand',930,{y:946,a:{p:['ch.wave','ch.wave2'],sp:3},f:{p:['ch.wave','ch.wave2','ch.joy'],sp:2,w:[.4,4.8]}}),
  boatman:Q('ms.d.std',1175,{y:944,s:.5,a:{p:['ms.d.wave','ms.d.std'],sp:3},f:{p:['ms.d.wave','ms.d.nod'],sp:2,w:[.4,4.8]},snd:[['note',[.3],392]]}),
  duck:duck(745),sun:sun(800,330)},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784]],fx:[['word','過河囉！',1000,520,.6,4,'gold']]},
// 2 上船囉
{bg:'bg.2',sk:[694,880],FT:6,
 st:{chu:chu('stand',935,{a:{p:['ch.point2','ch.point'],sp:1.6},f:{p:['ch.point','ch.stand','ch.joy'],sp:1.4,w:[.4,5]}}),
  boatman:bm('bm.row',1150),sword:sword(785),fish:fish(1265)},
 snd:rowS,fx:[['word','嘿咻、嘿咻',1120,520,.5,4.6,'blue'],['drops',1260,900,.6,4]]},
// 3 撲通
{bg:'bg.3',sk:[1306,880],FT:5.8,
 st:{sword:sword(790,{y:955,a:{seq:[[0,'sword'],[.3,'sword.w']],end:2,kf:[[0,0,0],[.4,0,-60,1,20],[1.2,-20,50,1,-50],[2.2,0,0]]},f:{p:['sword.w','sword'],sp:3,w:[.2,3],kf:[[0,0,0],[.5,0,-80,1,30],[1.8,-30,200,.8,-60],[3.8,-30,200,.8,-60],[5,0,0]]},snd:[['blip',[1]]]}),
  chu:chu('oh',990,{a:{p:['ch.oh','ch.stand'],sp:3,hop:[1,60]},f:{p:['ch.oh','ch.sad'],sp:1.2,w:[.6,4.8],hop:[1,40,.2,1]},snd:[['hey',[.3],500]]}),
  splash:splash(720,{y:976}),bird:bird(1220,480)},
 snd:[['blip',[1,1.2,1.4]],['hey',[1.8],600]],fx:[['word','撲通！',780,700,1,3.6,'blue'],['word','我的劍！',990,480,1.8,5,'red'],['drops',750,940,1,3]]},
// 4 快去撈
{bg:'bg.4',sk:[1306,880],FT:6,
 st:{boatman:Q('ms.d.std',1155,{y:D,s:.5,a:{p:['ms.d.stomp','ms.d.stomp2'],sp:4},f:{p:['ms.d.stomp','ms.d.wave','ms.d.stomp2'],sp:3,w:[.3,5]},snd:[['hey',[.3],420],['hey',[.7],480]]}),
  chu:chu('think',940,{a:{p:['ch.think','ch.stand'],sp:2},f:{p:['ch.think','ch.wave','ch.wave2'],sp:1.6,w:[.4,5]},snd:[['note',[.3],440]]}),
  fish:fish(720),splash:splash(800,{y:980,s:.5})},
 snd:[['hey',[.5],440],['note',[2.2],523],['note',[2.8],659]],fx:[['word','快撈呀！',1150,500,.4,2.8,'red'],['word','別急別急',940,480,2.4,5.2,'blue']]},
// 5 刻記號
{bg:'bg.5',sk:[694,880],FT:6,
 st:{chu:chu('hold',990,{a:{p:['ch.hold2','ch.hold'],sp:6,wig:[5]},f:{p:['ch.hold','ch.hold2'],sp:6,w:[.3,4],wig:[4,.3,4]},snd:[['wood',[.3,.6,.9,1.2],420]]}),
  mark:mark(985),boatman:Q('ms.d.std',1190,{y:D,s:.5,a:{p:['ms.d.think','ms.d.think2'],sp:2},f:{p:['ms.d.think','ms.d.think2'],sp:1.4,w:[.5,4.8]},snd:[['note',[.3],294]]}),bird:bird(780,500)},
 snd:[['wood',[.4,.8,1.2,1.6,2,2.4],420],['note',[3.2],1318]],fx:[['word','叩叩叩',990,520,.3,3,'gold'],['spark',985,950,.5,5,90],['word','咦？',1190,540,3,5.2,'blue']]},
// 6 好得意
{bg:'bg.6',sk:[1306,880],FT:6,
 st:{chu:chu('joy',960,{a:{p:['ch.joy2','ch.joy'],sp:4,hop:[3,34]},f:{p:['ch.joy2','ch.joy'],sp:4,w:[.3,5],hop:[6,26,.3,5]},snd:[['laugh',[.3]]]}),
  mark:mark(1110),turtle:turtle(740),duck:duck(1265)},
 snd:[['laugh',[.4,1.8]],['blip',[3.2,3.6]]],fx:[['word','有記號！',960,480,.4,3.4,'gold'],['spark',1110,950,1,5,90]]},
// 7 船往前走
{bg:'bg.7',sk:[694,880],FT:6,air:[['cloud',850,160,.55]],
 st:{boatman:bm('bm.row',1150),
  chu:chu('sad2',935,{a:{p:['ch.sad2','ch.sad'],sp:1.2},f:{p:['ch.sad','ch.sad2'],sp:.9,w:[.3,5],wig:[4,.3,5]},snd:[['note',[.3],262]]}),
  mark:mark(1010),fish:fish(725,{f:{p:['fish'],w:[.3,5],kf:[[0,0,0],[2.4,-160,0],[2.5,-160,60],[4.4,0,60],[5,0,0]]}})},
 snd:rowS,fx:[['word','呼…呼…',870,500,.6,4.6,'blue'],['drops',1190,930,.4,4.6]]},
// 8 靠岸了
{bg:'bg.8',sk:[694,880],FT:6,
 st:{chu:chu('point',925,{a:{p:['ch.point2','ch.point'],sp:3},f:{p:['ch.point','ch.point2','ch.joy'],sp:1.8,w:[.4,5]}}),
  mark:mark(985),boatman:Q('ms.d.std',1140,{y:D,s:.5,a:{p:['ms.d.sad','ms.d.sad2'],sp:3},f:{p:['ms.d.sad','ms.d.sad2'],sp:2,w:[.4,4.8]},snd:[['note',[.3],262]]}),frog:frog(720)},
 snd:[['wood',[.4],160],['note',[1.2],523],['note',[2],659]],fx:[['word','到了！',925,500,.5,3,'gold'],['spark',985,950,1,4.6,90]]},
// 9 跳下水
{bg:'bg.9',sk:[694,880],FT:6.2,
 st:{water:water('stand',920,'point',{f:{seq:[[0,'wt.point'],[1,'wt.stand'],[1.8,'wt.think'],[3,'wt.oh'],[4,'wt.think']],end:5.4,hop:[2,60,.2,1]},snd:[['blip',[.2,.4,.6]]]}),
  mark:mark(1210,{y:990}),fish:fish(790,{y:880}),duck:duck(715)},
 snd:[['blip',[.3,.6,1.6,2.6,3.6]]],fx:[['drops',920,920,.2,2],['word','咕嚕咕嚕',920,520,1,4.6,'blue']]},
// 10 找不到
{bg:'bg.10',sk:[694,880],FT:6,
 st:{water:water('sad',915,'sad2',{a:{p:['wt.sad2','wt.sad'],sp:1.4}}),
  turtle:turtle(735),boatman:Q('ms.d.std',1190,{y:D,s:.5,a:{p:['ms.d.wave','ms.d.std'],sp:2},f:{p:['ms.d.wave','ms.d.nod'],sp:1.4,w:[.5,4.8]},snd:[['note',[.3],330]]}),frog:frog(1270,{y:968,s:.55})},
 snd:[['note',[.6],392],['note',[1.4],330],['note',[2.2],262]],fx:[['word','找不到…',915,560,.6,4.4,'blue']]},
// 11 想通了
{bg:'bg.11',sk:[694,880],FT:6,
 st:{chu:chu('joy',940,{a:{p:['ch.clap','ch.joy'],sp:4,hop:[2,44]},f:{seq:[[0,'ch.think'],[1.4,'ch.oh'],[2.4,'ch.clap'],[2.7,'ch.joy'],[3,'ch.clap'],[3.3,'ch.joy']],end:5.4,hop:[3,30,2.4,4.6]}}),
  boatman:bm('bm.rowsay',1155),bird:bird(780,500),mark:mark(975)},
 snd:[['note',[1.4],784],['note',[1.8],1046]].concat([['wood',[3,3.6,4.2],180]]),fx:[['word','我懂了！',940,470,1.4,4.6,'gold'],['spark',940,620,1.4,4.6,130]]},
// 12 找到了
{bg:'bg.12',sk:[694,880],FT:6.2,
 st:{chu:chu('joy',950),
  sword:sword(785,{a:{p:['sword.g','sword'],sp:4,hop:[2,60]},f:{p:['sword.g'],w:[.3,5],hop:[2,120,.3,2.6]}}),
  fish:fish(1270),boatman:Q('ms.d.std',1155,{y:D,s:.5,a:{p:['ms.d.clap','ms.d.clap2'],sp:5},f:{p:['ms.d.clap','ms.d.clap2'],sp:5,w:[.3,5]},snd:[['wood',[.3,.5,.7],500]]})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.3,5.8],['word','找到了！',960,450,.6,4.8,'red'],['spark',785,780,.5,5,100]]}]});
}

START();
