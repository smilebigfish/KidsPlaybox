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
KIT({side:'#a8603a',tray:'#f2e4cc',pages:[
P(690,{tr:C('tr','point','point2',840,{}),coin:T('coin',990,{s:.6}),dr:C('dr','wave','wave2',1180,{})},[W('叮噹',990,590,0.4,3,'gold'),['spark',990,800,1.6,5]]),
P(690,{tr:WK('tr',840,{}),dk:A('d.std','d.walkA',1010,{s:.6}),dr:WK('dr',1190,{})},[W('喀噠',1010,590,0.4,3,'blue'),['dust',1010,960,1,4.6]]),
P(690,{sun:sun(1180,330,{}),tr:C('tr','sad','sad2',850,{}),dk:A('d.std','d.walkA',1040,{s:.6})},[W('好熱',850,590,0.4,3,'red')]),
P(690,{gourd:T('gourd',900,{s:.66}),tr:C('tr','hold','hold2',1070,{}),dr:C('dr','sad','sad2',1210,{})},[W('咕嚕',900,590,0.4,3,'blue'),['drops',900,850,1,4.6]]),
P(690,{dk:A('d.std','d.walkA',870,{s:.6}),shade:T('shade',1070,{s:.7}),tr:C('tr','point','point2',1210,{})},[W('影子',1070,590,0.4,3,'blue')]),
P(690,{tr:JP('tr',860,{}),shade:T('shade',1040,{s:.7}),dr:C('dr','oh','stand',1200,{})},[W('涼快',860,590,0.4,3,'blue')]),
P(690,{dr:C('dr','point','point2',850,{}),shade:T('shade',1040,{s:.7}),tr:C('tr','oh','stand',1190,{})},[W('我的！',850,590,0.4,3,'red')]),
P(690,{tr:C('tr','point','point2',850,{}),dr:C('dr','think','stand',1060,{}),coin:T('coin',1200,{s:.6})},[W('算我的！',850,590,0.4,3,'red')]),
P(690,{tr:C('tr','oh','stand',840,{}),dr:C('dr','oh','stand',1040,{}),dk:A('d.std','d.walkA',1200,{s:.6}),bird:bird(1110,430,{})},[W('哼！',940,590,0.4,3,'red'),['dust',940,960,1,4.6]]),
P(690,{dkr:A('d.free','d.kick',900,{s:.6}),tr:C('tr','oh','stand',1100,{}),dr:C('dr','oh','stand',1210,{})},[W('喀噠喀噠',900,590,0.4,3,'gold'),['dust',900,960,1,4.6]]),
P(690,{tr:C('tr','sad','sad2',850,{}),dr:C('dr','sad','sad2',1060,{}),sun:sun(1190,330,{})},[W('沒了',950,590,0.4,3,'blue')]),
P(690,{tr:WK('tr',850,{}),dr:JP('dr',1040,{}),dk:A('d.std','d.walkA',1200,{s:.6}),bfly:bfly(1100,430,{})},[W('不吵了',950,590,0.4,3,'green'),['hearts',950,680,1.6,5],['confetti',2,5.4]],END)]});
}

START();
