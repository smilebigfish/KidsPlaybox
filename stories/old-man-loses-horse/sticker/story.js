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
const ol=(k,b,x,o={})=>C('lw',k,b,Math.max(x,800),{s:.74,snd:[['note',[.4],196],['note',[1],175]],...o}),so=(k,b,x,o={})=>C('so',k,b,x,{s:.74,...o}),ht=(k,b,x,o={})=>C('hurt',k,b,x,{s:.74,...o});
const nb=(k,b,x,o={})=>C('kk',k,b,Math.min(x,1160),{s:.74,snd:[['tweet',[.3,.8],600]],...o});
const hr=(a,b,x,o={})=>Q(a,x,{y:975,s:.6,ts:1.15,a:{p:[b,a],sp:.8},f:{p:[b,a],sp:3,w:[.3,4.8],hop:[3,20,.3,3.4]},snd:[['hey',[.4],520],['hey',[.7],440],['wood',[1.4,1.7],200]],...o});
const gal=(n,x,dx,o={})=>hr(n+'.run',n+'.run2',x,{a:{p:[n+'.run2',n+'.run'],sp:3,hop:[1.5,18]},f:{p:[n+'.run',n+'.run2'],sp:7,w:[.3,4.8],hop:[5,30,.3,4.8],kf:[[0,0,0],[2.4,dx,0],[3.6,dx,0],[5.2,0,0]]},snd:[['wood',[.3,.5,.9,1.1,1.5,1.7],260]],...o});
const du=(x,o={})=>Q('dust',x,{y:905,s:2.2,ts:1.3,a:{p:['dust'],sp:1,hop:[2,12]},f:{p:['dust'],sp:1,w:[.3,5],hop:[5,26,.3,4],wig:[10,.3,4]},snd:[['wood',[.3,.7,1.1],200]],...o});
const dm=(x,o={})=>T('drum',x,{y:975,s:.62,ts:1.2,a:{p:['drum.b','drum'],sp:1},f:{p:['drum.b','drum'],sp:6,w:[.3,4.8],hop:[6,12,.3,4.8]},snd:[['wood',[.3,.7,1.1,1.9,2.3,2.7],90]],...o});
KIT({side:'#8a6a3a',tray:'#f8ecd0',seek:['apple','apple.w',.66],pages:[
P(1315,{old:ol('wave','stand',800),horse:hr('hs1.happy','hs1',1150),son:so('joy','stand',975),bird:bird()},[W('早安！',975,450,.4,3.6,'gold'),['hearts',1060,700,1.4,5]]),
P(700,{horse:gal('hs1',815,-20),son:so('oh','wave',1160,{f:{p:['so.wave','so.oh'],sp:4,w:[.3,4.6],kf:[[0,0,0],[2.4,-80,0],[4,-80,0],[5,0,0]]},snd:[['hey',[.4],700],['hey',[1.6],660]]}),dust:du(990),bird:bird(1190,430)},[W('回來呀！',1150,460,.5,3.8,'red'),['dust',850,970,.3,4]]),
P(700,{nb:nb('sad','think',1160),old:ol('think','stand',800),bfly:bfly(),frog:frog(975,{y:992,s:.46})},[W('好可惜',1140,470,.4,2.6,'blue'),W('說不定是好事',850,500,2.4,5,'red')]),
P(1315,{horse:gal('hs1',1190,-60,{s:.54}),horse2:gal('hs2',800,60,{s:.54}),son:so('oh','joy',975,{s:.66,y:900,f:{p:['so.joy','so.joy2'],sp:5,w:[.3,4.8],hop:[5,34,.3,4.4]}}),bird:bird()},[W('兩匹馬！',975,450,.6,4,'gold'),['dust',800,970,.3,3],['dust',1190,970,.6,3]]),
P(700,{nb:nb('clap','joy',1160),old:ol('think','stand',800),horse2:hr('hs2','hs2.happy',975,{s:.5}),bfly:bfly()},[W('恭喜！',1140,470,.4,2.6,'gold'),W('說不定是壞事',850,500,2.4,5,'blue')]),
P(1315,{ride:Q('ride',990,{y:975,s:.62,ts:1.1,a:{p:['ride.b','ride'],sp:2,hop:[1,14]},f:{p:['ride.b','ride'],sp:7,w:[.3,4.8],hop:[5,30,.3,4.8],kf:[[0,0,0],[1.6,-100,0],[3.4,80,0],[5,0,0]]},snd:[['wood',[.3,.5,.9,1.1,1.5,1.7,2.1,2.3],260],['hey',[2.8],700]]}),old:ol('wave','stand',800,{s:.6,y:890}),dust:du(1170,{s:2}),bird:bird()},[W('駕！',1000,460,.3,3,'red'),['dust',1000,970,.4,4.4]]),
P(700,{son:Q('fallen',955,{y:975,s:.62,a:{p:['fallen.b','fallen'],sp:1},f:{p:['fallen.b','fallen'],sp:2,w:[.4,4.8],wig:[5,.4,3]},snd:[['hey',[.4],600],['hey',[1.6],500]]}),horse2:hr('hs2.eat','hs2',1222,{s:.48}),old:ol('oh','stand',800,{f:{p:['lw.oh','lw.stand'],sp:2,w:[.3,4.8],kf:[[0,-50,0],[1.6,0,0],[5,0,0]]}}),frog:frog(1270,{y:992,s:.4})},[W('哎喲！',975,450,.4,3.4,'red'),['spark',975,900,.4,3,100],['dust',975,970,.3,2.4]]),
P(700,{nb:nb('sad','oh',1160),old:ol('think','stand',800),son:ht('think','stand',990,{s:.66}),bird:bird(1190,430)},[W('真不幸',1140,460,.4,2.6,'blue'),W('說不定是好事',850,500,2.4,5,'red')]),
P(700,{drum:dm(975),nb:nb('oh','point',1180),old:ol('think','stand',800),bird:bird()},[W('咚！咚！',975,460,.3,4,'red'),['notes',975,720,.3,4.6]],[['wood',[.3,.7,1.1],90],['wood',[1.9,2.3,2.7],90]]),
P(700,{son:ht('sad','think',985,{s:.66}),old:ol('wave','stand',800,{f:{p:['lw.wave','lw.wave2'],sp:2,w:[.3,4.8]}}),horse:hr('hs1','hs1.happy',1175,{s:.5}),bfly:bfly()},[W('留在家吧',850,460,.6,4.4,'blue'),['hearts',900,700,1.4,5]]),
P(1315,{son:so('joy','stand',975,{f:{p:['so.joy','so.joy2'],sp:4,w:[.3,5],hop:[5,40,.3,4.6]},snd:[['win',[.4]]]}),old:ol('joy','stand',800),horse2:hr('hs2.happy','hs2',1170,{s:.54}),bird:bird()},[W('腳好了！',975,450,.5,4.4,'gold'),['confetti',.5,4.8]]),
P(700,{old:ol('point','stand',800),son:so('clap','stand',975),horse:hr('hs1.happy','hs1',1160,{s:.54}),bfly:bfly(1230,400)},[['confetti',.3,5.8],W('事情很難說',975,450,.8,5,'red'),['hearts',975,640,1.4,5]],END)]});
}

START();
