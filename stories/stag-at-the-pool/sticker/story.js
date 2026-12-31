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
const de=(v,x,o={})=>Q(v,x,{y:975,s:.86,ts:1.1,a:{p:[v,v.startsWith('r')?'rde.happy':'de.happy'],sp:.8,hop:[1,10]},f:{p:['de.happy','de'],sp:2,w:[.3,4.8],hop:[2,18,.3,3]},snd:[['note',[.3],523],['note',[.8],659]],...o});
const run=(v,x,dx,o={})=>Q(v,x,{y:975,s:.8,ts:1.1,a:{p:['rde.run','rde.run2'],sp:3,hop:[1.5,20]},f:{p:['rde.run','rde.run2'],sp:8,w:[.3,4.8],hop:[6,30,.3,4.8],kf:[[0,0,0],[2.4,dx,0],[3.6,dx,0],[5.2,0,0]]},snd:[['wood',[.3,.55,.8,1.05,1.3,1.55],300]],...o});
const ln=(a,b,x,o={})=>Q('ln.'+a,x,{y:980,s:.42,ts:1.15,a:{p:['ln.'+b,'ln.'+a],sp:1.2},f:{p:['ln.'+b,'ln.'+a],sp:3,w:[.4,4.8],hop:[2,16,.4,3]},snd:[['hey',[.6],140],['hey',[1.6],130]],...o});
const mir=(x,o={})=>T('mirror',x,{y:970,s:.95,a:{p:['mirror.b','mirror'],sp:1.2},f:{p:['mirror.b','mirror'],sp:5,w:[.3,5]},snd:[['note',[.3,.7,1.1,1.5],1319]],...o});
const dust=(x,o={})=>Q('dust',x,{y:945,s:2.1,ts:1.3,a:{p:['dust'],sp:1,hop:[2,14]},f:{p:['dust'],sp:1,w:[.3,5],hop:[5,30,.3,4],wig:[10,.3,4]},snd:[['wood',[.3,.7,1.1],200]],...o});
const br=(x,y,o={})=>T('branch',x,{y,s:.8,a:{p:['branch.b','branch'],sp:1.4},f:{p:['branch.b','branch'],sp:8,w:[.3,4]},snd:[['wood',[.4,1,1.6],160]],...o});
const fsh=(x,o={})=>A('fish','fish.j',x,{y:990,s:.6,ts:1.5,a:{p:['fish.j','fish'],sp:1.5,hop:[1,36]},f:{p:['fish.j','fish'],sp:3,w:[.3,5],kf:[[0,0,0],[.8,20,-140],[1.6,40,0],[2.6,20,-100],[3.4,0,0]]},snd:[['blip',[.3,1.8]]],...o});
const duck=(x,o={})=>A('duck','duck.f',x,{y:995,s:.6,ts:1.4,a:{p:['duck.f','duck'],sp:1.2,hop:[1,12]},f:{p:['duck.f','duck'],sp:4,w:[.3,4.6],hop:[4,18,.3,3.8]},snd:[['hey',[.4],520],['hey',[1.1],470]],...o});
KIT({side:'#7a6a3a',tray:'#f4ecd4',seek:['petal','petal.w',.66],pages:[
P(700,{deer:de('de',985,{f:{p:['de.happy','de'],sp:2,w:[.3,4.8],kf:[[0,0,0],[1.6,-40,0],[3.4,30,0],[5,0,0]]}}),bird:bird(),bfly:bfly(),frog:frog(760,{y:988})},[W('早安！',985,520,.4,3.6),['notes',985,640,1,4.5]]),
P(1315,{deer:de('de.drink',1060,{a:{p:['de.drink','de'],sp:.6},f:{p:['de.drink','de'],sp:1,w:[.3,5]},snd:[['blip',[.4,.9,1.4,1.9]]]}),fish:fsh(720),duck:duck(1290),bird:bird()},[W('咕嚕',860,780,.4,3.6,'blue'),['drops',900,920,.4,4]]),
P(700,{mirror:mir(820),deer:de('de.drink',1150,{s:.8,a:{p:['de.drink','de.wow'],sp:.5},f:{p:['de.drink','de.wow'],sp:1.4,w:[.3,5]},snd:[['note',[.5],784],['note',[1.4],988]]}),bfly:bfly(),frog:frog(1300,{y:990})},[W('咦？',985,560,.6,3.6,'blue'),['spark',820,930,.5,4,110]],[['note',[.3,.8],1047]]),
P(1315,{deer:de('de',1140,{a:{p:['de.happy','de'],sp:1},f:{p:['de','de.happy'],sp:2,w:[.3,5],hop:[3,22,.3,4]},snd:[['win',[.4]]]}),mirror:mir(800),bird:bird(),duck:duck(1305,{y:1000,s:.5})},[W('好漂亮！',1000,480,.4,4,'gold'),['spark',1140,640,.4,4,120],['hearts',1100,620,1.4,5]]),
P(700,{deer:de('de.sad',985,{a:{p:['de.sad','de'],sp:.6},f:{p:['de.sad','de'],sp:.8,w:[.4,5]},snd:[['note',[.4],330],['note',[1.2],262]]}),frog:frog(1270,{y:988}),bird:bird(),duck:duck(740)},[W('唉…',985,520,.5,4,'blue'),['drops',920,720,.8,3.4]],[['note',[.3],294],['note',[1],247]]),
P(1315,{lion:ln('peek','sit',780),deer:de('de.wow',1170,{a:{p:['de.wow','de'],sp:2},f:{p:['de.wow','de'],sp:3,w:[.3,3],hop:[2,70,.3,2.2]},snd:[['hey',[.3],600]]}),bird:bird(1200,430),frog:frog(985,{y:990})},[W('危險！',985,480,.4,4,'red')],[['hey',[.3],130],['note',[1.2],196]]),
P(1315,{deer:run('rde.run',1090,160),lion:ln('press','roll',800,{f:{p:['ln.press','ln.roll'],sp:6,w:[.3,4.8],kf:[[0,0,0],[2.4,70,0],[3.6,70,0],[5.2,0,0]]}}),dust:dust(960),bird:bird()},[W('快跑！',985,460,.3,3.6,'red'),['dust',900,960,.3,4.4]]),
P(700,{deer:run('rde.run',1000,170),lion:ln('lie','chin',780,{a:{p:['ln.chin','ln.lie'],sp:2},snd:[['note',[.4,1,1.6],131]],f:{p:['ln.chin','ln.lie'],sp:2,w:[.4,4.8]}}),bfly:bfly(),frog:frog(1290,{y:990})},[W('衝啊！',1080,480,.3,3.4,'gold'),W('呼…呼…',790,620,2,5,'blue')]),
P(1315,{deer:de('de.wow',1030,{a:{p:['de.wow','de.sad'],sp:2},f:{p:['de.wow','de.sad'],sp:5,w:[.3,4.8],wig:[5,.3,4.6]},snd:[['hey',[.4,1.6],500]]}),branch:br(1150,948),lion:ln('press','sit',775,{f:{p:['ln.sit','ln.press'],sp:2,w:[.4,4.8],kf:[[0,0,0],[2.6,40,0],[4,40,0],[5,0,0]]}}),bird:bird()},[W('卡住了！',985,440,.4,4,'red'),['spark',1110,720,.4,3,80]],[['wood',[.3,.9],160],['note',[2],196]]),
P(700,{deer:de('de.run',1020,{a:{p:['de.run','de.run2'],sp:4},f:{p:['de.run','de.wow'],sp:5,w:[.3,4],hop:[3,40,.3,3]},snd:[['wood',[.3,.8,1.3],240]]}),branch:br(1180,930,{f:{p:['branch.b','branch'],sp:6,w:[.3,2],wig:[16,.3,3],hop:[1,60,1.2,2]},snd:[['wood',[1.2],90],['hey',[1.4],300]]}),lion:ln('sneeze2','press',775,{f:{p:['ln.press','ln.sneeze2'],sp:3,w:[.4,4.8],kf:[[0,0,0],[.8,40,-70],[1.6,60,0],[4,60,0],[5,0,0]]}}),dust:dust(1262,{s:2.3,y:940})},[W('啪啦！',985,450,1,4.6,'gold'),['confetti',1.2,4]],[['wood',[1.2],120],['win',[2.2]]]),
P(700,{deer:run('rde.run',1120,140),lion:ln('roll','sit',800,{f:{p:['ln.sit','ln.roll'],sp:3,w:[.3,4.8],wig:[8,.4,3]},snd:[['wood',[.5,1.5],110],['note',[2.4],196]]}),bird:bird(),bfly:bfly()},[W('逃掉嘍',1030,460,.4,4,'blue'),['dust',980,960,.3,3.4]]),
P(1315,{deer:de('de.happy',975,{a:{p:['de.happy','de'],sp:.8},f:{p:['de','de.happy'],sp:2,w:[.3,5],hop:[3,24,.3,4]}}),frog:frog(1290,{y:990}),duck:duck(730),bfly:bfly(1230,420)},[['confetti',.3,5.8],W('謝謝我的腿',985,450,.8,5,'red'),['hearts',985,700,1.4,5]],END)]});
}

START();
