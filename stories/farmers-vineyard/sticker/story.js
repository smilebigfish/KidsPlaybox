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
const dad=(k,b,x,o={})=>C('dad',k,b,x,{s:.56,...o}),son=(n,k,b,x,o={})=>C(n,k,b,x,{s:.52,...o});
const dig=(n,x,o={})=>son(n,'dig','dig2',x,{a:{p:[n+'.dig2',n+'.dig'],sp:3},f:{p:[n+'.dig2',n+'.dig'],sp:3.4,w:[.3,5]},snd:[['wood',[.3,.9,1.5,2.1,2.7],160]],...o});
const vine=(k,x,o={})=>Q('vine'+k,x,{y:968,s:.64,ts:1.1,a:{wig:[3]},f:{wig:[3,.3,4],hop:[2,10,.3,2]},snd:[['puff',[.3,.9]]],...o});
const bask=(x,o={})=>T('bask',x,{y:978,s:.64,ts:1.25,f:{p:['bask.b','bask'],sp:3,w:[.3,5],hop:[3,26,.3,3]},snd:[['bell',[.3,.9]]],...o});
const air=(p,a,dec)=>Object.assign(p,{air:a,dec});const SKY=[['cloud',720,220,.65],['cloud',1270,210,.6],['bfly',1000,450,.42]];const NO=[];
KIT({side:'#5a3e30',tray:'#dfeaf2',pages:[
air(P(1320,{dad:dad('wave','wave2',790),vine:vine(1,1050),bird:bird(1190,430),sun:sun(1230,250,{s:.7})},[W('我愛我的葡萄',860,470,.5,3.6,'red')]),[['cloud',720,220,.65],['cloud',980,200,.55],['bfly',1000,560,.42]]),
air(P(1340,{s1:son('s1','think','sad',760),s2:son('s2','clap','stand',930),s3:son('s3','wave','wave2',1100),cat:cat(1260,{s:.4})},[W('呼～想睡',780,500,.4,2.4,'blue'),W('不想下田！',1000,520,2.4,4.8,'red')]),NO),
air(P(1340,{dad:dad('point','point2',760),s1:son('s1','oh','stand',950),s2:son('s2','oh','think',1100),s3:son('s3','joy','joy2',1250,{s:.48})},[W('園裡有寶藏！',830,470,.4,3,'gold'),W('哇！寶藏！',1100,520,3,5,'red')]),NO),
air(P(1340,{s1:dig('s1',780),s2:dig('s2',960),s3:son('s3','point','point2',1140),frog:frog(1270,{s:.38,ts:1.9})},[W('衝呀！',830,480,.4,2.4,'red'),W('找寶藏！',1100,500,2.4,4.8,'gold')]),SKY),
air(P(690,{s1:dig('s1',800),s2:dig('s2',1000),vine:vine(0,1215,{s:.56})},[W('挖呀挖！',900,500,.4,4,'red'),['dust',820,960,.3,4.6],['dust',1030,960,.6,4.6]]),SKY),
air(P(1330,{s1:son('s1','sad','sad2',780),s3:dig('s3',990),bird:bird(1180,420),frog:frog(1200)},[W('沒有金子…',800,480,.4,2.6,'blue'),W('只有石頭呀',1150,600,2.6,5,'blue')]),SKY),
air(P(1340,{s3:son('s3','point','point2',760),s2:dig('s2',960),vine:vine(0,1180,{s:.58})},[W('爸爸不會騙人！',850,470,.4,3,'red'),W('再挖深一點！',1000,540,3,5,'gold'),['dust',990,960,.3,4.6]]),SKY),
air(P(690,{s1:son('s1','sad','sad2',800),s2:son('s2','think','sad',980),s3:son('s3','sad2','think',1160)},[W('好累呀…',830,480,.4,2.4,'blue'),W('都挖過了',1080,520,2.4,4.8,'blue')],[['hey',[.4,2.4],200]]),SKY),
air(P(690,{vine:vine(1,880,{s:.7,f:{wig:[3,.3,4],hop:[3,14,.3,3]}}),cloud:Q('cloud',1140,{y:430,s:.95,a:{hop:[1,30]},f:{kf:[[0,0,0],[1.6,-220,0],[3.6,-220,0],[5.1,0,0]]},snd:[['puff',[.3,1.8]]]}),s3:son('s3','oh','joy',1200)},[W('下雨囉！',960,540,1.6,3.6,'blue'),W('長葉子了！',1180,580,3.4,5.2,'green'),['drops',880,720,1.6,4.6]]),[['cloud',720,220,.65],['cloud',1290,230,.5],['bfly',750,480,.42]]),
air(P(1330,{vine:vine(2,850,{s:.72}),s2:JP('s2',1060,{s:.52}),bask:bask(1220)},[W('好多葡萄！',880,460,.4,3,'red'),['spark',850,820,1,4.6,150],['confetti',2.6,5.4]],END),SKY),
air(P(690,{dad:dad('clap','joy',780),s1:son('s1','wave','wave2',950),bask:bask(1110),vine:vine(2,1250,{s:.52,ts:1.2})},[W('哈哈哈！',790,480,.4,2.4,'gold'),W('找到寶藏了！',960,500,2.4,5,'red'),['hearts',900,620,2.4,5]],END),SKY),
air(P(690,{dad:dad('wave2','wave',780),s1:son('s1','joy','joy2',930),s2:son('s2','hold2','clap',1070),s3:son('s3','wave','joy',1215),bask:bask(1000,{y:1000,s:.42,ts:1.6})},[W('一起努力！',1000,470,.5,3,'red'),['hearts',900,640,2,5],['confetti',1.5,5.4]],END),NO)]});
}

START();
