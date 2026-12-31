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
const tl=(a,b,x,o={})=>Q('c_bo.'+a,x,{y:975,s:.62,ts:1.1,a:{p:['c_bo.'+b,'c_bo.'+a],sp:.8,hop:[1,8]},f:{p:['c_bo.'+b,'c_bo.'+a],sp:3,w:[.3,4.8],hop:[4,30,.3,3.6]},snd:[['tweet',[.3,.8],760]],...o});
const gi=(a,b,x,o={})=>Q('j_g.'+a,x,{y:975,s:.95,ts:1.05,a:{p:['j_g.'+b,'j_g.'+a],sp:.7},f:{p:['j_g.'+b,'j_g.'+a],sp:2,w:[.4,4.8],hop:[2,14,.4,3]},snd:[['hey',[.5],110],['hey',[1.4],98]],...o});
const kg=(a,b,x,o={})=>Q('c_kg.'+a,x,{y:975,s:.62,ts:1.1,a:{p:['c_kg.'+b,'c_kg.'+a],sp:.6},f:{p:['c_kg.'+b,'c_kg.'+a],sp:2,w:[.3,4.8]},snd:[['note',[.4],392],['note',[.9],523]],...o});
const th=(n,x,o={})=>T(n,x,{y:975,s:.72,ts:1.2,a:{p:[n+'.b',n],sp:1},f:{p:[n+'.b',n],sp:4,w:[.3,4.8]},snd:[['note',[.3,.8,1.3],523]],...o});
const fl=(x,y,o={})=>th('flies',x,{y,s:.8,a:{p:['flies.b','flies'],sp:6,hop:[2,16]},f:{p:['flies.b','flies'],sp:12,w:[.3,5],kf:[[0,0,0],[1,60,-30],[2,-40,20],[3,50,30],[4,-20,-20],[5,0,0]]},snd:[['note',[.3,.45,.6,.75],988],['note',[1.8,1.95],1047]],...o});
const bt=(x,y,o={})=>th('belt',x,{y,s:.66,f:{p:['belt.b','belt'],sp:3,w:[.3,5],hop:[3,20,.3,3]},snd:[['win',[.4]]],...o});
const bo=(x,o={})=>th('boar',x,{s:.78,a:{p:['boar.b','boar'],sp:2},f:{p:['boar.b','boar'],sp:7,w:[.3,4.8],kf:[[0,0,0],[1.6,-110,0],[3.2,-110,0],[5,0,0]]},snd:[['wood',[.3,.5,.7,.9,1.1,1.3],180],['hey',[1.8],120]],...o});
const ht=(x,o={})=>Q('hut',x,{y:975,s:.6,a:{p:['hut'],sp:1},f:{p:['hut','hut.b'],sp:2,w:[.3,4]},snd:[['wood',[.3,1.3],120]],...o});
KIT({side:'#8a5a3a',tray:'#f8ecd8',seek:['button','button.w',.66],pages:[
P(1315,{tailor:tl('stand','joy',785),sew:th('sew',1070,{s:.68}),bird:bird(785,420),bfly:bfly()},[W('縫呀縫',990,500,.4,4,'blue'),['notes',800,560,.4,4]]),
P(700,{bread:th('bread',980,{f:{p:['bread.b','bread'],sp:2,w:[.3,4.8]},snd:[['note',[.4],784],['note',[1.2],880]]}),tailor:tl('think','stand',800),flies:fl(1120,600),frog:frog(1270,{y:992,s:.46})},[W('好香喔',980,480,.4,2.8,'red'),W('嗡嗡嗡',1140,460,2,5,'blue')]),
P(1315,{tailor:tl('point','think',815,{f:{p:['c_bo.point','c_bo.joy'],sp:4,w:[.3,3.6],hop:[4,30,.3,3]},snd:[['wood',[.6],90],['win',[1.4]]]}),flies:fl(1060,620,{f:{p:['flies.b','flies'],sp:14,w:[.3,4],kf:[[0,0,0],[.6,0,0],[1.4,150,-190],[3.2,150,-190],[5,0,0]]}}),bread:th('bread',980),bird:bird(1210,430)},[W('啪！',960,640,.6,2.8,'red'),['spark',990,660,.6,2.6,150],W('七個！',820,450,2.4,5,'gold')]),
P(700,{belt:bt(990,620,{s:.9}),tailor:tl('joy','stand',800),sew:th('sew',990),bfly:bfly()},[W('一下七個！',990,430,.4,4.4,'red'),['confetti',.5,4]]),
P(700,{giant:gi('sniff','std',1170),tailor:tl('stand','joy',815),belt:bt(975,975,{s:.46}),bird:bird()},[W('一下七個？',1150,450,.4,3,'blue'),W('就是我！',830,500,2.4,5,'red')]),
P(1315,{giant:gi('std','sniff',1180),rock:th('rock',975,{s:.66,f:{p:['rock.b','rock'],sp:6,w:[.3,3],wig:[6,.3,2.8]},snd:[['wood',[.3,.9,1.5],90]]}),tailor:tl('joy','point',800),cheese:th('cheese',950,{y:620,s:.8,f:{p:['cheese.b','cheese'],sp:2,w:[.4,4.8]},snd:[['blip',[1,1.5,2,2.5]]]})},[W('嘿呀！',1150,460,.3,2.4,'blue'),W('滴答',950,720,2,5,'gold'),['drops',950,640,2,4.8]]),
P(700,{giant:gi('wave','std',1140,{s:.9}),rock:th('rock',980,{s:.6,f:{p:['rock','rock.b'],sp:3,w:[.3,4.6],kf:[[0,0,0],[.8,-90,-170],[1.6,-180,0],[3.4,-180,0],[5,0,0]]},snd:[['wood',[1.6],80]]}),tailor:tl('point','think',800),bird:Q('bird',965,{y:560,s:1,a:{p:['bird','bird.f'],sp:3,hop:[2,16]},f:{p:['bird.f','bird'],sp:8,w:[.3,5],kf:[[0,0,0],[2,220,-240],[4,220,-240],[5.2,0,0]]},snd:[['tweet',[.3,.8,1.3],1100]]})},[W('飛走了！',990,430,1.6,4.6,'red')]),
P(700,{king:kg('ask','stand',1150),tailor:tl('think','stand',815),belt:bt(975,975,{s:.46}),bfly:bfly(800,430)},[W('請幫忙',1140,450,.4,3.2,'gold'),W('好的！',830,520,2.6,5,'blue')]),
P(1315,{boar:bo(1180),tailor:tl('joy','shrug',815,{f:{p:['c_bo.joy','c_bo.shrug'],sp:6,w:[.3,4.8],hop:[6,40,.3,4.8]}}),hut:ht(975,{y:890,s:.48}),bird:bird()},[W('快跑！',830,480,.3,3,'red'),['dust',1190,960,.3,4.4]],[['wood',[.3,.6,.9,1.2],180]]),
P(700,{hut:ht(1010,{s:.74,f:{p:['hut.b','hut'],sp:.4,w:[.3,5],wig:[4,.6,3]},snd:[['wood',[.3],60],['wood',[1,1.6,2.2],120]]}),tailor:tl('joy','stand',790),bfly:bfly(),frog:frog(1265,{y:992,s:.46})},[W('砰！',1010,480,.3,2.4,'red'),['dust',1010,950,.3,3],W('抓到囉',800,480,2.4,5,'gold')]),
P(1315,{king:kg('stand','ask',1150,{f:{p:['c_kg.ask','c_kg.stand'],sp:3,w:[.3,4.8]}}),tailor:tl('joy','stand',815),belt:bt(975,975,{s:.46}),bird:bird()},[W('了不起！',1130,450,.4,3.6,'red'),['confetti',.4,5]],[['win',[.4]],['note',[1.6],1047]]),
P(700,{tailor:tl('point','stand',800),giant:gi('wave','std',1150,{s:.85}),sew:th('sew',985,{s:.66}),bfly:bfly(985,420)},[['confetti',.3,5.8],W('真聰明',975,500,.8,5,'red'),['hearts',975,700,1.4,5]],END)]});
}

START();
