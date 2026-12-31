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
const tg=(a,b,x,o={})=>Q(a,x,{y:975,s:.6,ts:1.1,a:{p:[b,a],sp:.8,hop:[1,10]},f:{p:[b,a],sp:3,w:[.3,4.8],hop:[3,24,.3,3.4]},snd:[['hey',[.4],130],['hey',[1.4],116]],...o});
const fx=(a,b,x,o={})=>Q(a,x,{y:975,s:.5,ts:1.2,a:{p:[b,a],sp:.9,hop:[1,10]},f:{p:[b,a],sp:3,w:[.3,4.8],hop:[4,30,.3,4]},snd:[['tweet',[.4,.9],900]],...o});
const lv=(x,o={})=>T('leaves',x,{y:985,s:.7,a:{p:['leaves.b','leaves'],sp:1},f:{p:['leaves.b','leaves'],sp:6,w:[.3,4.8]},snd:[['wood',[.3,.6,.9,1.2],320]],...o});
const sw=(x,o={})=>Q('straw',x,{y:990,s:1.3,ts:1.3,a:{p:['straw','straw.w'],sp:1,hop:[1,10]},f:{p:['straw','straw.w'],sp:6,w:[.3,5],kf:[[0,0,0],[1,60,0],[2.2,-40,0],[3.2,0,0]]},snd:[['note',[.4,1.4],784]],...o});
const de=(x,o={})=>Q('de.wow',x,{y:975,s:.6,ts:1.1,a:{p:['de','de.wow'],sp:1},f:{p:['de.run','de.run2'],sp:8,w:[.3,4],hop:[6,30,.3,4],kf:[[0,0,0],[2,-60,0],[4,-60,0],[5,0,0]]},snd:[['wood',[.3,.55,.8,1.05,1.3],300]],...o});
KIT({side:'#3a6a3a',tray:'#eaf4dc',seek:['straw','straw.w',.66],pages:[
P(1315,{tiger:tg('tg','tg.happy',1100,{f:{p:['tg.wow','tg.happy'],sp:2,w:[.3,4.6],hop:[3,30,.3,3.4]},snd:[['hey',[.3,.9],120],['hey',[1.6],105]]}),bird:bird(),bfly:bfly(),frog:frog(750,{y:990,s:.46})},[W('吼！',1100,470,.3,3,'red'),['dust',1100,970,.4,3]],[['hey',[.3],110],['hey',[1],100]]),
P(700,{tiger:tg('tg.point','tg',1150),fox:fx('fx.ask','fx',820,{f:{p:['fx.ask','fx.shy'],sp:4,w:[.3,4.6],hop:[3,60,.3,2.4]},snd:[['hey',[.3],900]]}),leaves:lv(975),bird:bird()},[W('抓到了！',1120,450,.4,3.2,'red'),W('哎呀！',830,560,1.4,4.4,'blue'),['dust',950,960,.3,3]]),
P(700,{fox:fx('fx.think','fx',820,{f:{p:['fx.think','fx.yay'],sp:.4,w:[2.6,5]},snd:[['note',[.5],330],['note',[1.3],392],['note',[2.8],784]]}),tiger:tg('tg.happy','tg',1140),frog:frog(975,{y:992,s:.46}),bfly:bfly(1230,400)},[W('嗯…',820,520,.4,2.6,'blue'),W('有了！',820,480,2.8,5.2,'red'),['spark',820,620,2.6,5,110]]),
P(1315,{fox:fx('fx.yay','fx.tip',815),tiger:tg('tg.think','tg',1140),bird:bird(),leaves:lv(975,{s:.56})},[W('我是大王！',830,480,.4,4,'red'),W('？',1140,460,2,5,'blue')]),
P(700,{tiger:tg('tg.think','tg.shut',1140),fox:fx('fx.tip','fx',820,{f:{p:['fx.tip','fx.yay'],sp:2,w:[.3,4.8]}}),frog:frog(975,{y:992,s:.46}),bfly:bfly()},[W('你？',1140,460,.5,2.6,'blue'),W('跟我走！',830,500,2.2,5,'gold')]),
P(700,{fox:fx('fx.run','fx.run2',830,{a:{p:['fx.run','fx.run2'],sp:2.4},f:{p:['fx.run','fx.run2'],sp:6,w:[.3,4.8],kf:[[0,30,0],[2.6,-30,0],[4,-30,0],[5,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],460]]}),tiger:tg('tg','tg.shut',1150,{f:{p:['tg.run','tg'],sp:4,w:[.3,4.8],kf:[[0,30,0],[2.6,-20,0],[4,-20,0],[5,0,0]]},snd:[['wood',[.5,1.2,1.9,2.6],160]]}),bird:bird(),straw:sw(985)},[W('讓路！',830,460,.4,3.6,'red'),['dust',990,970,.4,4]]),
P(700,{deer:de(800),fox:fx('fx.yay','fx.tip',975,{s:.4,y:985}),tiger:tg('tg.wow','tg',1180,{s:.52}),leaves:lv(975,{y:720,s:.5})},[W('老虎！',800,480,.3,3,'red'),W('看吧',975,620,2.4,5,'gold'),['dust',760,970,.3,3.6]]),
P(1315,{sheep:sheep(790,{y:985,s:.62}),fox:fx('fx.yay','fx.tip',975,{s:.4,y:985}),tiger:tg('tg.wow','tg',1180,{s:.52}),dog:dog(730,{y:875,s:.46})},[W('快逃！',800,560,.3,3.4,'red'),['dust',760,970,.3,3.6]],[['hey',[.3],600],['hey',[.9],520]]),
P(700,{tiger:tg('tg.think','tg.sad',1140),fox:fx('fx.tip','fx',820),bird:bird(),frog:frog(975,{y:992,s:.46})},[W('真厲害…',1140,460,.5,3.8,'blue'),W('是吧！',820,500,2.4,5,'gold')]),
P(700,{tiger:tg('tg.proud','tg.shut',1150,{a:{p:['tg.shut','tg.proud'],sp:.7}}),fox:fx('fx.yay','fx',820,{f:{p:['fx.yay','fx.run'],sp:3,w:[.3,4.8],kf:[[0,0,0],[2.6,-60,0],[4,-60,0],[5,0,0]]}}),bfly:bfly(),leaves:lv(985)},[W('您請走',1140,470,.5,3.6,'blue'),W('再見！',820,520,2.4,5,'gold')]),
P(700,{fox:fx('fx.shy','fx.sit2',900,{s:.54,f:{p:['fx.shy','fx.yay'],sp:2,w:[.3,4.8]}}),tiger:tg('tg.think','tg',1170,{s:.54}),bird:bird(),frog:frog(720,{y:990,s:.46})},[W('好險！',900,500,.4,3.6,'red'),W('怪怪的',1160,500,2.4,5,'blue'),['drops',900,700,.4,2.6]]),
P(1315,{tiger:tg('tg.wow','tg.happy',1120,{f:{p:['tg.wow','tg.happy'],sp:1,w:[.4,4.8],hop:[3,30,.4,3]}}),fox:fx('fx.peek','fx.shy',815),bird:bird(),bfly:bfly(1230,380)},[['confetti',.3,5.8],W('狐假虎威',975,450,.8,5,'red'),['hearts',975,700,1.4,5]],END)]});
}

START();
