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
let PN=0;const P=(sk,st,fx=[],snd=[['note',[.5],523],['note',[1.2],659],['note',[1.9],784]])=>({bg:'bg.'+(++PN),FT:6,st,fx,snd});
//h
const tian=(k,b,x,o={})=>C('tian',k,b,x,{s:.56,...o}),king=(k,b,x,o={})=>C('king',k,b,x,{s:.56,...o}),sb=(k,b,x,o={})=>C('sun1',k,b,x,{y:975,s:.54,...o});
const SZ={a:.42,b:.37,c:.32};
const H=(n,x,dx=-90,o={})=>Q(n+'.s',x,{y:975,s:SZ[n[1]],ts:n[1]==='c'?1.4:1.15,a:{p:[n+'.r',n+'.s'],sp:4,hop:[3,30,.2,1.8]},f:{p:[n+'.r',n+'.s'],sp:5,w:[.3,4.8],hop:[7,20,.3,4.6],kf:[[0,0,0],[2,dx,0],[3.6,dx,0],[5.1,0,0]]},snd:[['wood',[.2,.45,.7,.95,1.2],220]],...o});
const still=(n,x,o={})=>H(n,x,0,{f:{p:[n+'.h',n+'.s'],sp:2,w:[.4,4.8],hop:[3,24,.4,4]},snd:[['wood',[.3,.8],220]],...o});
const eat=(n,x,o={})=>H(n,x,0,{f:{p:[n+'.e',n+'.h'],sp:1.4,w:[.4,4.9]},snd:[['blip',[.6,1.5,2.4]]],...o});
const flag=(x,o={})=>T('flag',x,{y:975,s:.6,ts:1.2,f:{p:['flag.b','flag'],sp:4,w:[.3,5]},snd:[['puff',[.3,1]]],...o});
const gold=(x,o={})=>T('gold',x,{y:978,s:.66,ts:1.3,f:{p:['gold.b','gold'],sp:3,w:[.3,5],hop:[3,30,.3,3]},snd:[['bell',[.3,.9]]],...o});
const air=(p,a,dec)=>Object.assign(p,{air:a,dec});const SKY=[['cloud',720,220,.65],['cloud',1270,210,.6],['bfly',1000,450,.42]];
KIT({side:'#7a5a34',tray:'#e8f0f4',pages:[
air(P(1320,{tian:tian('wave','wave2',790),king:king('wave2','wave',1010),flag:flag(1180),bird:bird(1190,430)},[W('比賽囉！',900,470,.5,3.5,'red')]),SKY),
air(P(1330,{ta:still('ta',785),tb:still('tb',1020),tc:still('tc',1230),bird:bird(1180,400)},[W('大！',785,640,.6,2,'blue'),W('中！',1020,660,1.6,3,'blue'),W('小！',1230,690,2.6,4.5,'blue')]),SKY),
air(P(1330,{ka:H('ka',930,-220,{y:905}),ta:H('ta',1100,-110),king:king('joy','joy2',1250,{s:.5,f:{p:['king.joy2','king.joy'],sp:4,w:[2.4,5],hop:[4,30,2.4,4.8]},snd:[['laugh',[2.4]]]})},[W('齊王贏了',900,500,2.2,4.8,'red')],[['wood',[.3,.6,.9,1.2,1.5,1.8],220],['dong',[2.2]]]),SKY),
air(P(1330,{tian:tian('sad','sad2',770,{f:{p:['tian.sad2','tian.sad'],sp:1,w:[.4,4.8]},snd:[['hey',[.4],200]]}),sun1:sb('wave','wave2',985,{f:{p:['sun1.wave','sun1.wave2'],sp:3,w:[.4,4.8]}}),ta:still('ta',1215)},[W('又輸了…',790,490,.4,2.6,'blue'),W('我有辦法！',1030,540,2.4,5,'red')]),SKY),
air(P(700,{sun1:sb('think','point',780,{f:{seq:[[0,'sun1.think'],[2.6,'sun1.joy'],[3.4,'sun1.joy2'],[4.2,'sun1.joy']],end:5}}),ta:still('ta',1010),ka:still('ka',1230)},[W('只差一點點！',1110,520,2.4,5,'gold'),['spark',780,620,2.6,4.8,110]]),SKY),
air(P(1340,{sun1:sb('point','point2',725,{s:.5,f:{p:['sun1.point2','sun1.point'],sp:2,w:[.3,4.8]}}),tc:H('tc',915,-30),ta:H('ta',1085,-20,{y:940}),tb:H('tb',1255,-20,{y:985})},[W('先派小馬！',900,480,.5,3,'red'),W('噓——',760,560,2.8,5,'blue')]),SKY),
air(P(1330,{tian:tian('bow','point',780,{f:{p:['tian.point','tian.point2'],sp:1.4,w:[.3,4.8]}}),king:king('clap','stand',1020,{f:{p:['king.joy','king.stand'],sp:2,w:[1.6,4.8]},snd:[['laugh',[1.6]]]}),gold:gold(1210),bird:bird(1180,410)},[W('再比一次！',790,480,.4,2.6,'red'),W('好啊！',1020,500,2.4,4.8,'gold')]),SKY),
air(P(1340,{ka:H('ka',950,-230,{y:905}),tc:H('tc',1125,-60),sun1:sb('clap','stand',735,{s:.48,f:{p:['sun1.clap','sun1.stand'],sp:3,w:[2,4.8]}})},[W('第一場：輸了',900,480,2.2,4.8,'blue')],[['wood',[.3,.6,.9,1.2,1.5],220],['dong',[2.2]]]),SKY),
air(P(700,{ta:H('ta',1085,-240),kb:H('kb',900,-80,{y:905}),flag:flag(1245)},[W('第二場：贏了！',940,480,2.2,4.9,'red'),['spark',850,840,2.4,4.6,140]],[['wood',[.3,.6,.9,1.2,1.5],220],['win',[2.2]]]),SKY),
air(P(1340,{tb:H('tb',1095,-240),kc:H('kc',925,-70,{y:905}),tian:tian('joy','joy2',735,{s:.48,f:{p:['tian.joy2','tian.joy'],sp:4,w:[2.2,5],hop:[5,30,2.2,4.8]},snd:[['laugh',[2.4]]]})},[W('又贏了！',930,480,2.2,4.9,'red'),['confetti',2.4,5.4]],[['wood',[.3,.6,.9,1.2,1.5],220],['win',[2.2]]]),SKY),
air(P(1345,{tian:tian('joy','joy2',740,{s:.52}),sun1:sb('wave','wave2',910,{s:.5}),king:king('oh','clap',1100,{s:.52,f:{seq:[[0,'king.oh'],[1.6,'king.clap'],[2,'king.hold2'],[2.4,'king.clap'],[2.8,'king.hold2'],[3.2,'king.clap']],end:5}}),gold:gold(1260,{s:.56})},[W('兩場贏！',930,470,.5,3,'red'),['confetti',.4,5.4],['hearts',910,620,2,5]],END),SKY),
air(P(700,{king:king('bow','stand',750,{s:.52,f:{p:['king.bow','king.stand'],sp:1.2,w:[.3,4.8]}}),sun1:sb('bow','wave',915,{s:.5}),tian:tian('wave','wave2',1080,{s:.52}),ta:eat('ta',1265,{s:.36})},[W('老師好！',760,480,.5,2.8,'gold'),W('好吃！',1250,690,2.4,5,'blue'),['hearts',1000,620,2.4,5]],END),SKY)]});
}

START();
