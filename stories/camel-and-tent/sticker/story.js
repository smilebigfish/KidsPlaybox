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
const ali=(k,b,x,o={})=>C('ali',k,b,x,{s:.55,...o});
const cam=(k,b,x,o={})=>Q(k,x,{y:975,s:.55,a:{p:[b,k],sp:2},f:{p:[b,k],sp:2.4,w:[.3,4.8]},snd:[['hey',[.4,1.6],160]],...o});
const shiverC=(x,o={})=>cam('cam.c','cam',x,{a:{p:['cam','cam.c'],sp:8},f:{p:['cam','cam.c'],sp:8,w:[.3,4.8]},snd:[['puff',[.4,1.4,2.4]]],...o});
const push=(k,x,o={})=>Q(k,x,{y:975,s:.5,ts:1.05,a:{p:[k+'.b',k],sp:2},f:{p:[k+'.b',k],sp:1.6,w:[.3,4.8],wig:[1.5,.3,4.6]},snd:[['puff',[.3,1.2]],['hey',[2],160]],...o});
const shiver=(x,o={})=>ali('sad','hold',x,{a:{p:['ali.hold','ali.sad'],sp:8},f:{p:['ali.hold','ali.sad'],sp:8,w:[.3,4.8]},snd:[['puff',[.4,1.4,2.4]]],...o});
const moonC=(x,y=430)=>Q('cloud',x,{y,s:.8,ts:1.15,a:{hop:[1,26]},f:{kf:[[0,0,0],[1.6,110,0],[3.6,110,0],[5.1,0,0]]},snd:[['puff',[.3,1.8]]]});
const tent=(x,o={})=>Q('tent',x,{y:975,s:.55,a:{wig:[2]},f:{wig:[1.5,.3,3],hop:[2,12,.3,2]},snd:[['wood',[.3,.8,1.3],220]],...o});
const lamp=(x,o={})=>T('lamp',x,{y:978,s:.6,...o});
const air=(p,a,dec)=>Object.assign(p,{air:a,dec});const SKY=[['cloud',720,220,.65],['cloud',1270,210,.6],['bfly',1000,450,.42]];const NO=[];
KIT({side:'#5a3e30',tray:'#dfeaf2',pages:[
air(P(1320,{ali:ali('walk','walk2',800,{f:{p:['ali.walk2','ali.walk'],sp:5,w:[.3,4.8],hop:[6,16,.3,4.4]}}),cam:cam('cam.w','cam',1060,{f:{p:['cam','cam.w'],sp:5,w:[.3,4.8],hop:[6,20,.3,4.4]}}),sun:sun(1230,250,{s:.7}),bird:bird(1180,450)},[W('出發囉！',860,470,.5,3.4,'red'),['dust',1000,965,.5,4]]),[['cloud',720,220,.65],['cloud',980,200,.55]]),
air(P(1330,{ali:ali('point','point2',780),tent:tent(1060),cam:cam('cam.h','cam',750,{s:.3,y:890,ts:1.9,img:'cam.h'})},[W('搭帳篷！',900,480,.5,3.4,'gold'),['dust',1060,965,.3,3]]),NO),
air(P(1340,{ali:ali('wave2','wave',1240,{s:.5}),tent:tent(1045,{s:.5}),cam:shiverC(770,{s:.45})},[W('好冷呀…',800,540,.6,3,'blue'),W('呼～',1150,500,2.8,5,'gold')]),NO),
air(P(700,{cloud:moonC(760),tcn:push('tcn',1020),ali:ali('think','oh',1240,{s:.48,f:{p:['ali.think','ali.oh'],sp:.8,w:[1,4.6]}})},[W('只放鼻子，好嗎？',850,540,.4,3.4,'blue')]),NO),
air(P(1340,{ali:ali('clap','stand',1230,{s:.48}),tcn:push('tcn',980),lamp:lamp(800,{y:780,s:.45,ts:1.6})},[W('好吧，只有鼻子喔',1100,520,.4,3.6,'gold'),['hearts',1000,640,2,5]]),NO),
air(P(700,{cloud:moonC(760),tch:push('tch',1020),ali:ali('oh','think',1240,{s:.48})},[W('再放頭就好',860,530,.4,2.8,'blue'),W('咦？',1230,560,2.8,5,'red')]),NO),
air(P(1340,{cloud:moonC(760),tck:push('tck',990),ali:ali('sad','sad2',1230,{s:.48})},[W('脖子也好冷',850,530,.4,2.8,'blue'),W('好擠呀！',1200,560,2.8,5,'red')],[['wood',[.5,1.5,2.5],150]]),NO),
air(P(700,{cloud:moonC(760),tca:push('tca',980,{f:{p:['tca.b','tca'],sp:2,w:[.3,4.8],wig:[4,.3,4.6]}}),ali:ali('oh','joy',1230,{s:.48,y:930})},[W('我整隻進來囉！',930,480,.4,3,'gold'),W('哎呀！',1220,560,3,5,'red')],[['dong',[.6,1.6]]]),NO),
air(P(1340,{cloud:moonC(760),ali:shiver(1220,{s:.52}),tca:push('tca',920)},[W('好冷！哈啾！',1180,520,.8,3.4,'blue'),W('呼嚕…',860,500,3,5,'gold')]),NO),
air(P(1340,{ali:ali('point','point2',770,{f:{p:['ali.point2','ali.point'],sp:1.4,w:[.3,4.8]}}),cam:cam('cam.c','cam.h',1120,{s:.55}),tent:tent(940,{s:.4,y:890})},[W('帳篷太小了',800,460,.4,2.8,'red'),W('對不起…',1130,540,2.8,5,'blue')]),NO),
air(P(1340,{ali:ali('hold','hold2',760),cam:cam('cam.b1','cam.b2',1010,{s:.55,img:'cam.b1'}),lamp:lamp(1250)},[W('給你蓋毯子',790,470,.4,2.8,'gold'),W('好暖和！',1060,520,2.8,5,'red'),['hearts',920,640,2,5]],END),NO),
air(P(690,{ali:JP('ali',780,{s:.54}),cam:cam('cam.h','cam.w',1010),tent:tent(1230,{s:.4}),sun:sun(1200,420,{s:.75})},[W('早安！',800,470,.4,2.6,'red'),W('我們是好夥伴',960,520,2.6,5.4,'gold'),['confetti',1,5.4]],END),[['cloud',720,220,.65],['cloud',980,200,.6],['bird',1000,330,.4]])]});
}

START();
