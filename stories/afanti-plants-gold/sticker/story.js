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
const af=(k,b,x,o={})=>C('af',k,b,x,{s:.66,...o}),ld=(k,b,x,o={})=>C('ld',k,b,x,{s:.66,snd:[['hey',[.4],200],['hey',[1.2],180]],...o}),v1=(k,b,x,o={})=>C('v1',k,b,x,{s:.62,...o}),v2=(k,b,x,o={})=>C('v2',k,b,x,{s:.62,...o});
const dk=(x,o={})=>Q('d.std',x,{y:975,s:.6,ts:1.15,a:{p:['d.walkA','d.std'],sp:.6,hop:[1,8]},f:{p:['d.walkA','d.walkB'],sp:4,w:[.3,4],hop:[3,18,.3,3.6]},snd:[['hey',[.4],520],['hey',[.7],330],['hey',[1.6],520],['hey',[1.9],330]],...o});
const th=(n,x,o={})=>T(n,x,{y:975,s:.62,ts:1.25,a:{p:[n+'.b',n],sp:1},f:{p:[n+'.b',n],sp:4,w:[.3,4.8]},snd:[['note',[.3,.8,1.3],1047]],...o});
const pl=(x,o={})=>th('pile',x,{s:.62,f:{p:['pile.b','pile'],sp:4,w:[.3,5]},snd:[['note',[.3,.45,.6,.75],1319],['win',[1.4]]],...o}),ho=(x,o={})=>th('hole',x,{y:985,...o}),sv=(x,o={})=>th('sieve',x,{y:970,f:{p:['sieve.b','sieve'],sp:7,w:[.3,4.8],wig:[5,.3,4.6]},snd:[['wood',[.3,.6,.9,1.2,1.5,1.8],420]],...o}),bg_=(x,o={})=>th('bag',x,{f:{p:['bag.b','bag'],sp:3,w:[.3,4.8],hop:[3,26,.3,3]},...o}),cn_=(x,o={})=>th('can',x,{f:{p:['can.b','can'],sp:3,w:[.3,4.6],wig:[12,.3,4.4]},snd:[['blip',[.4,.8,1.2,1.6,2]]],...o});
KIT({side:'#b8843a',tray:'#fbf0d0',seek:['date','date.w',.66],pages:[
P(1315,{af:af('wave','stand',815),donkey:dk(1160),bird:bird(),bfly:bfly()},[W('你好呀！',830,450,.4,3.6,'red'),['notes',1160,640,.6,4]]),
P(700,{af:af('bow','stand',800,{f:{p:['af.bow','af.stand'],sp:1.4,w:[.3,5]}}),sieve:sv(985),donkey:dk(1185,{s:.52,f:{p:['d.std','d.walkA'],sp:1,w:[.4,4.8]}}),frog:frog(1270,{y:992,s:.46})},[W('沙沙沙',985,640,.3,4.4,'gold'),['dust',985,960,.4,4.4],['spark',985,880,.6,4.4,90]]),
P(1315,{lord:ld('point','stand',1175),af:af('joy','stand',815),hole:ho(985),bird:bird(800,400)},[W('你在幹嘛？',1140,440,.3,3,'blue'),W('種金子！',830,420,2.4,5,'gold')]),
P(700,{lord:ld('joy','think',1180,{f:{p:['ld.joy','ld.joy2'],sp:4,w:[.3,4.6],hop:[5,40,.3,4.4]}}),af:af('think','stand',810),bag:bg_(985),bfly:bfly(985,430)},[W('幫我種！',1150,430,.4,3.6,'red'),['hearts',1160,640,1,4],['spark',985,880,.5,4,100]]),
P(1315,{af:af('hold','hold2',815,{f:{p:['af.hold','af.hold2'],sp:3,w:[.3,4.8]}}),can:cn_(965,{y:900}),hole:ho(1150),frog:frog(995,{y:995,s:.42})},[W('澆一澆',815,450,.4,3.6,'blue'),['drops',1100,930,.5,4.8]],[['blip',[.3,.6,.9,1.2,1.5]],['note',[2.4],784]]),
P(700,{af:af('hold','stand',800),lord:ld('clap','joy',1180,{f:{p:['ld.joy','ld.clap'],sp:4,w:[.3,4.8]}}),pile:pl(990),bird:bird()},[W('收成囉',820,450,.4,3,'gold'),W('變多了！',1150,450,2.2,5,'red'),['spark',990,850,.4,5,140]]),
P(1315,{lord:ld('clap','stand',1180),bag:bg_(1000,{s:.82,y:975}),af:af('stand','bow',820),bird:bird()},[W('再種更多！',1140,450,.4,4,'red'),['confetti',.6,3.6]]),
P(700,{af:af('hold2','stand',975),poor:v1('joy','stand',785,{f:{p:['v1.joy','v1.joy2'],sp:5,w:[.3,4.8],hop:[5,36,.3,4.6]}}),lady:v2('clap','stand',1180),bird:bird()},[W('拿去買米',975,450,.4,3.4,'gold'),W('謝謝！',785,520,2.2,5,'red'),['hearts',1000,700,1.4,5],['spark',975,760,.4,3,100]]),
P(1315,{lord:ld('point','point2',1180,{f:{p:['ld.point2','ld.point'],sp:3,w:[.3,4.6]}}),af:af('sad','think',810),hole:ho(985,{f:{p:['hole','hole.b'],sp:.3,w:[.3,4],wig:[4,.3,3]},snd:[['wood',[.4,1],160]]}),frog:frog(1270,{y:992,s:.46})},[W('金子呢？',1140,450,.4,3.6,'red'),W('唉…',820,480,2.4,5,'blue')]),
P(700,{af:af('sad','sad2',810,{f:{p:['af.sad','af.sad2'],sp:3,w:[.3,4.8]},snd:[['note',[.4],330],['note',[1.2],294],['note',[2],262]]}),lord:ld('oh','stand',1180,{f:{p:['ld.oh','ld.joy'],sp:5,w:[.3,4],hop:[4,60,.3,3]}}),can:cn_(975,{s:.56,f:{p:['can'],sp:1,w:[.3,4],wig:[10,.3,3.6]},snd:[['wood',[.4,1],200]]}),bfly:bfly()},[W('乾死了',820,450,.4,3.4,'blue'),W('什麼！',1160,450,2,4.8,'red'),['drops',830,640,.5,4]]),
P(700,{af:af('clap','stand',800,{f:{p:['af.joy','af.stand'],sp:1.4,w:[.3,5]}}),lord:ld('think','stand',1180,{f:{p:['ld.think','ld.sad'],sp:1,w:[.4,5]}}),poor:v1('clap','stand',990,{s:.54,f:{p:['v1.clap','v1.joy'],sp:4,w:[1.6,4.8],hop:[4,24,1.6,4]},snd:[['tweet',[1.8,2.2,2.6],600]]}),bird:bird()},[W('能活也能死',830,450,.4,3.4,'gold'),W('這…',1150,500,2,5,'blue'),['drops',1190,620,2,4.6]]),
P(700,{af:af('wave','stand',800,{f:{p:['af.wave','af.wave2'],sp:4,w:[.3,4.8]}}),donkey:dk(1160,{f:{p:['d.walkA','d.walkB'],sp:4,w:[.3,4.8],kf:[[0,0,0],[2.4,-40,0],[4,-40,0],[5,0,0]]}}),lady:v2('wave','stand',975,{s:.52}),bfly:bfly(1230,400)},[['confetti',.3,5.8],W('別太貪心',975,450,.8,5,'red'),['hearts',975,650,1.4,5]],END)]});
}

START();
