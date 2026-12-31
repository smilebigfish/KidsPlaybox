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
KIT({side:'#2c6a8a',tray:'#e0ecf0',pages:[
P(690,{mo:C('mo','point','point2',850,{}),m1:C('m1','sad','sad2',1040,{}),w1:C('w1','think','stand',1200,{})},[W('走吧',850,590,0.4,3,'gold')]),
P(690,{mo:WK('mo',830,{}),kd:JP('kd',1010,{s:.52}),sheep:A('wf.sh.stand','wf.sh.happy',1180,{s:.5})},[W('出發',930,590,0.4,3,'green'),['dust',930,960,1,4.6]]),
P(690,{mo:C('mo','stand','wave',840,{}),kd:C('kd','oh','stand',1030,{s:.52}),fish:A('fish','fish.j',1190,{s:.8})},[W('大海',950,590,0.4,3,'blue'),['drops',1100,850,1,4.6]]),
P(690,{ph:C('ph','point','point2',830,{}),cart:T('cart',1060,{s:.62}),sun:sun(1190,330,{})},[W('追！',830,590,0.4,3,'red'),['dust',1060,960,1,4.6]]),
P(690,{m1:C('m1','oh','stand',830,{}),kd:C('kd','sad','sad2',1020,{s:.52}),sheep:A('wf.sh.stand','wf.sh.happy',1180,{s:.5})},[W('怎麼辦',930,590,0.4,3,'blue')]),
P(690,{mo:C('mo','hold','hold2',850,{}),w1:C('w1','think','stand',1040,{}),m1:C('m1','stand','wave',1190,{})},[W('不要怕',950,590,0.4,3,'gold'),['spark',850,680,1.6,5]]),
P(690,{pillar:T('pillar',1000,{s:.6}),ph:C('ph','oh','stand',820,{}),kd:JP('kd',1180,{s:.52})},[W('擋住',1000,590,0.4,3,'blue')]),
P(690,{mo:C('mo','wave','wave2',850,{}),staff:T('staff',1040,{s:.66}),fish:A('fish','fish.j',1190,{s:.8})},[W('呼呼',1100,590,0.4,3,'blue'),['drops',1100,850,1,4.6]]),
P(690,{mo:JP('mo',850,{}),w1:C('w1','oh','stand',1020,{}),fish:A('fish','fish.j',1190,{s:.8})},[W('分開了！',950,590,0.4,3,'gold'),['spark',1000,760,1.6,5]]),
P(690,{mo:WK('mo',820,{}),kd:WK('kd',980,{s:.52}),m1:WK('m1',1100,{}),sheep:A('wf.sh.stand','wf.sh.happy',1200,{s:.5})},[W('一步一步',950,590,0.4,3,'green'),['dust',950,960,1,4.6]]),
P(690,{brk:T('brk',1040,{s:.6}),ph:C('ph','sad','sad2',830,{}),fish:A('fish','fish.j',1200,{s:.8})},[W('嘩啦',1040,590,0.4,3,'blue'),['drops',1040,800,1,4.6]]),
P(690,{w1:JP('w1',840,{}),tamb:T('tamb',1010,{s:.6}),mo:C('mo','clap','joy',1180,{}),bird:bird(960,430,{})},[W('感謝神',950,590,0.4,3,'red'),['hearts',950,720,1.6,5],['confetti',2,5.4],['notes',960,700,1,4.6]],END)]});
}

START();
