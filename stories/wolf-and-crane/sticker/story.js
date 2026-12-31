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
KIT({side:'#4a7a52',tray:'#e2ead8',pages:[
P(690,{wg:A('wolf.glad','wolf.std',880,{s:.64}),meal:T('meal',1090,{s:.66}),bird:bird(1180,430,{})},[W('咕嚕',880,590,0.4,3,'red'),['dust',880,960,1,4.6]]),
P(690,{wo:A('wolf.wow','wolf.std',860,{s:.64}),bone:T('bone',1070,{s:.6}),sun:sun(1190,330,{})},[W('卡住！',860,590,0.4,3,'red'),['spark',860,760,1.6,5]]),
P(690,{w:A('wolf.std','wolf.glad',880,{s:.64}),bunny:A('bunny','bunny',1090,{s:.75}),bfly:bfly(1180,430,{})},[W('不敢',1090,590,0.4,3,'blue'),['dust',1090,960,1,4.6]]),
P(690,{wt:A('wolf.sit','wolf.shy2',860,{s:.64}),pig:A('pig','pig',1090,{s:.75}),bird:bird(1180,430,{})},[W('獎品！',860,590,0.4,3,'gold')]),
P(690,{ws:A('wolf.shy','wolf.sit',840,{s:.64}),crt:A('cr.think','cr.stand',1180,{s:.64}),sun:sun(1200,330,{})},[W('我來',1090,590,0.4,3,'green')]),
P(690,{wo:A('wolf.wow','wolf.std',860,{s:.64}),crl:A('cr.look','cr.look2',1180,{s:.64}),bird:bird(1190,430,{})},[W('啊——',860,590,0.4,3,'blue')]),
P(690,{crp:A('cr.peck','cr.peck2',1180,{s:.64}),bone:T('bone',1030,{s:.6}),wg:A('wolf.glad','wolf.std',850,{s:.64})},[W('喀！',1000,590,0.4,3,'gold'),['spark',1000,800,1.6,5]]),
P(690,{crh:A('cr.happy','cr.wave',1180,{s:.64}),w:A('wolf.std','wolf.glad',880,{s:.64}),bone:T('bone',1030,{s:.6})},[W('獎品呢？',1080,590,0.4,3,'gold')]),
P(690,{wg:A('wolf.glad','wolf.std',870,{s:.64}),crs:A('cr.sad','cr.stand',1180,{s:.64}),sun:sun(1190,330,{})},[W('嘿嘿',870,590,0.4,3,'red')]),
P(690,{crh:A('cr.happy','cr.wave',1190,{s:.64}),wt:A('wolf.sit','wolf.shy2',850,{s:.64}),bfly:bfly(1190,430,{})},[W('啪啪',1100,590,0.4,3,'blue'),['dust',1100,960,1,4.6]]),
P(690,{crt:A('cr.think','cr.stand',830,{s:.64}),bunny:A('bunny','bunny',1030,{s:.75}),pig:A('pig','pig',1190,{s:.75})},[W('小心',830,590,0.4,3,'blue')]),
P(690,{crp:A('cr.peck','cr.peck2',860,{s:.64}),bunny:A('bunny','bunny',1050,{s:.75}),pig:A('pig','pig',1190,{s:.75}),bird:bird(950,430,{})},[W('謝謝',1050,590,0.4,3,'gold'),['hearts',960,720,1.6,5],['confetti',2,5.4]],END)]});
}

START();
