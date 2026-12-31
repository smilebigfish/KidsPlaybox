{
const Q=(img,x,o={})=>({img,x,...o});
// 人物：C(前綴,姿勢,另一個姿勢,x)
const C=(p,k,b,x,o={})=>Q(p+'.'+k,x,{y:945,s:.55,a:{p:[p+'.'+b,p+'.'+k],sp:2.2},f:{p:[p+'.'+b,p+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3,.9],440]],...o});
const WK=(p,x,o={})=>C(p,'walk','walk2',x,{a:{p:[p+'.walk2',p+'.walk'],sp:3,hop:[2,20]},f:{p:[p+'.walk2',p+'.walk'],sp:5,w:[.3,4.8],kf:[[0,0,0],[1.6,80,0],[3.4,-60,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],220]],...o});
const JP=(p,x,o={})=>C(p,'joy','joy2',x,{a:{p:[p+'.joy2',p+'.joy'],sp:4,hop:[2,40]},f:{p:[p+'.joy2',p+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
// 東西：T(名字,x)，名字和名字.b 兩格
const T=(k,x,o={})=>Q(k,x,{y:968,s:.7,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,3]},snd:[['wood',[.3,.7],420]],...o});
// 指定兩格的動物或角色：A(圖1,圖2,x)
const A=(i,j,x,o={})=>Q(i,x,{y:968,s:.7,ts:1.2,a:{p:[j,i],sp:1.8,hop:[1,24]},f:{p:[j,i],sp:3,w:[.3,5],hop:[3,24,.3,3.6]},snd:[['note',[.3,.8],520]],...o});
// 天上飛的
const F=(i,j,x,y,o={})=>Q(i,x,{y,s:.7,ts:1.25,a:{p:[j,i],sp:5,hop:[3,30,.2,1.7]},f:{p:[j,i],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,110,-50],[2.8,-40,-70],[4,-90,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bird=(x=790,y=440,o={})=>F('bird','bird.f',x,y,{s:.66,...o});
const bfly=(x=1200,y=430,o={})=>F('bfly','bfly.b',x,y,{s:.66,f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-190,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>A('frog','frog.p',x,{y:988,s:.46,ts:1.5,snd:[['wood',[.3,.9],220]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.46,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.42,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const sheep=(x,o={})=>A('wf.sh.stand','wf.sh.happy',x,{y:988,s:.42,snd:[['note',[.3,.9],392]],...o});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.9,ts:1.15,a:{p:['sun.o','sun'],sp:2},f:{p:['sun.o','sun'],sp:3,w:[.3,5],wig:[8,.3,4.8]},snd:[['note',[.3,1],880]],...o});
const W=(t,x,y=500,a=.4,b=4,c='gold')=>['word',t,x,y,a,b,c];
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
// 一頁：P(背景, 聲音點x, 貼紙, 特效, 結尾聲音)
let PN=0;const P=(sk,st,fx=[],snd=[['note',[.5],523],['note',[1.2],659],['note',[1.9],784]])=>({bg:'bg.'+(++PN),sk:[sk,985],FT:6,st,fx,snd});
//h
const j=(k,b,x,o)=>C('j',k,b,x,{snd:[['note',[.3,.8],523],['note',[1.3],659]],...o}),pe=(k,b,x,o)=>C('pe',k,b,x,o),an=(k,b,x,o)=>C('an',k,b,x,o),jm=(k,b,x,o)=>C('jm',k,b,x,o),lady=(k,b,x,o)=>C('lady',k,b,x,o);
const boat=(x,o={})=>T('boat',x,{y:975,s:.72,a:{p:['boat.b','boat'],sp:1.2,wig:[2]},f:{p:['boat.b','boat'],sp:2,w:[.3,5],kf:[[0,0,0],[2.4,44,0],[4.8,0,0]]},snd:[['blip',[.4,1,1.6,2.2]]],...o});
const netE=(x,o={})=>T('netE',x,{s:.9,a:{p:['netE.b','netE'],sp:1.4},f:{p:['netE.b','netE'],sp:3,w:[.3,5],wig:[6,.3,4.8]},...o}),netF=(x,o={})=>T('netF',x,{s:1,a:{p:['netF.b','netF'],sp:3},f:{p:['netF.b','netF'],sp:6,w:[.3,5],hop:[3,24,.3,3.6]},snd:[['win',[.6]],['blip',[1.4,1.8,2.2,2.6]]],...o});
const basket=(x,o={})=>T('basket',x,{s:.74,a:{p:['basket.b','basket'],sp:2},f:{p:['basket.b','basket'],sp:5,w:[.3,5]},snd:[['blip',[.3,.7,1.1]]],...o});
const fsh=(x,o={})=>A('fish','fish.j',x,{y:980,s:.68,ts:1.4,a:{p:['fish.j','fish'],sp:1.5,hop:[1,40]},f:{p:['fish.j','fish'],sp:3,w:[.3,5],kf:[[0,0,0],[.8,-40,-150],[1.6,-80,0],[2.6,-40,-120],[3.4,0,0]]},snd:[['blip',[.3,1.8]]],...o});
const splash=(x,o={})=>T('splash',x,{y:980,s:.72,a:{p:['splash.b','splash'],sp:2.4},f:{p:['splash.b','splash'],sp:6,w:[.3,5],hop:[3,18,.3,3]},snd:[['blip',[.3,.45,.6,.9,1.2]]],...o});
KIT({side:'#3a7a8a',tray:'#e0f0f0',seek:['shell','shell.w',.66],pages:[
P(1315,{jesus:j('wave','stand',975),lady:lady('clap','stand',785),andrew:an('point','stand',1185),bird:bird()},[W('早安',975,480,.4,3.6),['notes',975,640,1,4.5]]),
P(700,{peter:pe('sad','think',965),net:netE(785,{y:962,s:.8}),andrew:an('think','sad',1180,{f:{p:['an.sad','an.think'],sp:1.4,w:[.4,4.8]}}),cat:cat(1295,{y:1000,s:.34})},[W('唉…',965,480,.4,3,'blue'),W('好睏',1180,480,2,4.8,'blue')],[['note',[.5],330],['note',[1.3],262]]),
P(1315,{boat:boat(825,{y:960,s:.62}),jesus:j('point','point2',1035),peter:pe('clap','bow',1200),lady:lady('stand','clap',1290,{y:1000,s:.34})},[W('借你的船',1035,480,.4,4),['drops',800,920,.6,4]]),
P(1315,{boat:boat(985,{y:940,s:.95,f:{p:['boat.b','boat'],sp:2.4,w:[.3,5],kf:[[0,0,0],[2.4,60,-10],[4.8,0,0]]}}),fish:fsh(1270),bird:bird(790,440),splash:splash(735)},[W('到深處去',985,450,.4,4.4,'blue'),['drops',820,920,.6,4.6]]),
P(700,{jesus:j('point','point2',795),peter:pe('think','oh',1185),net:netE(985,{y:962,s:.8}),fish:fsh(1285,{y:980,s:.52})},[W('下網吧',795,480,.3,2.6,'red'),W('可是…好吧',1185,480,2.4,5.2,'blue')]),
P(700,{peter:pe('point2','hold',965,{f:{seq:[[0,'pe.hold'],[.8,'pe.point'],[1.4,'pe.point2'],[2,'pe.wave']],end:5}}),net:netE(775,{y:962,s:.8,f:{p:['netE.b','netE'],sp:3,w:[.3,5],kf:[[0,0,0],[.3,180,-260],[1.2,0,0],[2,0,50],[4,0,50],[5,0,0]]},snd:[['blip',[1.3,1.5,1.7]],['wood',[.4],200]]}),splash:splash(1215),bird:bird()},[W('撒！',965,480,.4,2.6,'gold'),['drops',775,900,1.2,3.6]]),
P(1315,{net:netF(985,{y:960}),peter:pe('hold','bow',775,{f:{p:['pe.bow','pe.hold'],sp:2,w:[.3,5]}}),andrew:an('hold','bow',1195,{f:{p:['an.hold','an.bow'],sp:2,w:[.3,5]}}),fish:fsh(1285,{y:980,s:.52})},[W('好多魚！',985,480,.5,4.4,'red'),['spark',985,780,.5,5,180],['drops',985,900,1,4.8]],[['win',[.5]],['note',[2],784]]),
P(700,{boat:boat(810,{y:965,s:.6,f:{p:['boat.b','boat'],sp:3,w:[.3,5],kf:[[0,-200,0],[2.6,0,0],[5,0,0]]}}),james:jm('wave','wave2',1195),andrew:an('wave2','wave',1010,{f:{p:['an.wave2','an.wave'],sp:5,w:[.3,5],hop:[3,26,.3,3]}}),bird:bird()},[W('快來幫忙！',1010,450,.3,3,'red'),W('來了！',800,520,2.4,5,'blue')]),
P(700,{basket:basket(770),boat:boat(990,{y:930,s:.7,f:{p:['boat.b','boat'],sp:3,w:[.3,5],hop:[5,-12,.4,4.6],wig:[5,.3,4.8]}}),james:jm('oh','stand',1220,{y:975,s:.5}),fish:fsh(1080,{y:982,s:.52})},[W('要沉了！',990,400,.6,4,'red'),['drops',990,880,.6,4.6]],[['wood',[.3,.9,1.5],160],['note',[2.4],294]]),
P(1315,{peter:pe('bow','sad',965,{y:965,s:.5}),jesus:j('hold','stand',1180),basket:basket(775),cat:cat(1295,{y:1000,s:.34})},[W('我不配',965,520,.4,2.6,'blue'),W('不要怕',1180,480,2.2,5.2,'gold'),['hearts',1070,680,2.4,5.4]]),
P(1315,{jesus:j('wave','wave2',985),peter:JP('pe',790),james:JP('jm',1190),bfly:bfly()},[W('跟我來',985,460,.4,3,'gold'),W('我願意！',790,480,2,5,'red'),['spark',985,620,.6,5,150]]),
P(700,{jesus:WK('j',975,{y:945}),peter:WK('pe',790,{y:965,s:.5}),andrew:WK('an',1170,{y:965,s:.5}),boat:boat(1250,{y:972,s:.32})},[['confetti',.3,5.8],W('跟著祂',975,460,.8,5,'red'),['dust',975,945,.4,4.6]],END)]});
}

START();
