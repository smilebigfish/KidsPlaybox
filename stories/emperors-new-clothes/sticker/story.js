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
const man=(who,k,alt,x,o={})=>A(who+'.'+k,who+'.'+alt,x,{y:980,s:who==='kg'||who==='ku'?.56:who==='kid'?.66:.55,ts:1,snd:[['note',[.3,.9],330]],f:{p:[who+'.'+alt,who+'.'+k],sp:2.4,w:[.3,5]},...o});
const loom=(x,o={})=>A('loom','loom.b',x,{y:980,s:.66,ts:1,a:{p:['loom.b','loom'],sp:3},f:{p:['loom.b','loom'],sp:3,w:[.3,5]},snd:[['wood',[.3,.8,1.3,1.8],260]],...o});
const mirror=(x,o={})=>A('mirror','mirror.b',x,{y:980,s:.6,ts:1,a:{p:['mirror.b','mirror'],sp:2},f:{p:['mirror.b','mirror'],sp:3,w:[.3,5]},snd:[['note',[.3,.8],990]],...o});
const coins=(x,o={})=>A('coins','coins.b',x,{y:982,s:.62,ts:1.6,a:{p:['coins.b','coins'],sp:3,hop:[2,30]},f:{p:['coins.b','coins'],sp:5,w:[.3,4],hop:[5,40,.3,3.6]},snd:[['note',[.3,.6,.9,1.2],1200]],...o});
const WALK=(dx)=>({p:null,kf:[[0,0,0],[2,dx,0],[3.4,dx,0],[5.1,0,0]],hop:[8,16,.3,2.4]});
KIT({side:'#5a3a6a',tray:'#e8e0f2',pages:[
P(690,{king:man('kg','stand','beard',960),mirror:mirror(1200),min:man('b1','stand','key',760)},[W('我要新衣服！',950,590,.4,3.4,'red'),['spark',1200,780,1,4.6,120]]),
P(690,{hua:man('bo','wave','wave2',770),liu:man('b2','wave','wave2',1200),king:man('kg','ask','ask2',980)},[W('神奇的布！',780,620,.4,2.6,'blue'),W('真的嗎？',980,560,2.4,4.8,'gold'),['spark',980,720,2,5,200]]),
P(690,{king:man('kg','say','ask',950),coins:coins(1180),liu:man('b2','stand','wave',760)},[W('拿去！',940,580,.3,2.4,'red'),W('嘿嘿嘿',770,640,2.4,5,'blue'),['notes',1180,830,.6,4]]),
P(690,{loom:loom(985),hua:man('bo','joy','point',750),liu:man('b2','pat','stand',1225)},[W('喀啦喀啦',985,700,.4,2.6,'blue'),W('空的！',985,560,2.6,5,'red')]),
P(690,{min:man('b1','stand','key',750,{f:{p:['b1.key','b1.stand'],sp:2,w:[.3,5],wig:[5,.3,4]}}),loom:loom(985),hua:man('bo','point','wave',1225)},[W('花紋多美！',1180,620,.4,2.6,'gold'),W('我怎麼看不到？',800,540,2.4,5,'blue'),['drops',750,720,2.4,5]]),
P(690,{min:man('b1','key','key2',760),king:man('kg','clap','clap2',970),liu:man('b2','wave','stand',1200)},[W('好漂亮！',760,600,.3,2.6,'red'),W('我去看看',970,560,2.4,5,'gold')]),
P(690,{king:man('kg','wow','stand',760,{f:{seq:[[0,'kg.wow'],[2.6,'kg.beard'],[3.8,'kg.clap']],end:5}}),loom:loom(990),hua:man('bo','wave','joy',1225)},[W('我看不見！',800,560,.3,2.4,'red'),W('太、太美了',800,560,2.8,5,'gold'),['drops',760,720,.4,3]]),
P(690,{king:man('ku','stand','proud',955),mirror:mirror(1215),hua:man('bo','wave','joy',775)},[W('好合身！',780,620,.4,2.6,'blue'),W('好輕喔',955,580,2.4,5,'green'),['spark',955,800,1,4.6,180]]),
P(690,{king:man('ku','wave','wave2',950,{f:{p:['ku.wave2','ku.wave'],sp:3,w:[.3,5],kf:[[0,0,0],[1.8,60,0],[3.4,-60,0],[5,0,0]],hop:[8,16,.3,4.4]}}),min:man('b1','key','stand',750),kid:man('kid','stand','wave',1190),bird:bird(1180,420,{s:.6})},[W('好看好看！',760,580,.5,2.8,'gold'),['confetti',.5,5]]),
P(690,{kid:man('kid','point','laugh',1180,{f:{p:['kid.point','kid.stand'],sp:1.6,w:[.3,4],hop:[2,30,.3,1.6]},snd:[['hey',[.4,1.2],620]]}),king:man('ku','wow','stand',950),min:man('b1','stand','key',750)},[W('沒有穿新衣服！',1090,640,.3,3,'red'),W('噓！',760,600,2.6,5,'blue')]),
P(690,{king:man('ku','shy','stand',1000,{f:{seq:[[0,'ku.shy']],end:5,wig:[4,.3,4]}}),hua:man('bo','shrug','stand',760),coins:coins(870,{y:990,s:.5}),kid:man('kid','laugh','wave',1215)},[W('哈哈哈！',1180,640,.5,2.8,'gold'),W('臉紅紅',1000,570,2.4,5,'red'),['notes',870,800,2,5]]),
P(690,{king:man('kg','ask2','clap',950,{f:{p:['kg.clap','kg.clap2'],sp:2.4,w:[.3,5]}}),kid:man('kid','wave','laugh',1185,{f:{p:['kid.laugh','kid.wave'],sp:3,w:[.3,5],hop:[5,30,.3,4]}}),min:man('b1','stand','key',750),sun:sun(1240,300,{s:.7})},[W('謝謝你！',950,580,.5,3.6,'red'),['hearts',1060,760,1.5,5],['confetti',2,5.4]],END)]});
}

START();
