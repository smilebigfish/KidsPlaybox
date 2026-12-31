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
const mn=(a,b,x,o={})=>Q('h.'+a,x,{y:975,s:.5,ts:1.2,a:{p:['h.'+b,'h.'+a],sp:.8,hop:[1,8]},f:{p:['h.'+b,'h.'+a],sp:3,w:[.3,4.8],hop:[4,30,.3,3.6]},snd:[['tweet',[.3,.8],620]],...o});
const mk=(k,a,b,x,o={})=>Q(`m${k}.${a}`,x,{y:652,s:.56,ts:1.2,a:{p:[`m${k}.${b}`,`m${k}.${a}`],sp:.9,hop:[1,10]},f:{p:[`m${k}.${b}`,`m${k}.${a}`],sp:5,w:[.3,4.8],hop:[5,24,.3,4]},snd:[['tweet',[.3,.6,.9],900],['tweet',[1.8,2.1],1100]],...o});
const bare=(a,b,x,o={})=>Q(`m.${a}`,x,{y:652,s:.56,ts:1.2,a:{p:[`m.${b}`,`m.${a}`],sp:.9,hop:[1,10]},f:{p:[`m.${b}`,`m.${a}`],sp:4,w:[.3,4.8],hop:[4,24,.3,3.6]},snd:[['tweet',[.3,.6,.9],900]],...o});
const L1=762,R1=1190;
const th=(n,x,o={})=>T(n,x,{y:975,s:.62,ts:1.25,a:{p:[n+'.b',n],sp:1},f:{p:[n+'.b',n],sp:4,w:[.3,4.8]},snd:[['note',[.3,.8,1.3],523]],...o});
const sk=(x,o={})=>th('hstack',x,{f:{p:['hstack.b','hstack'],sp:4,w:[.3,4.8]},snd:[['note',[.3,.6,.9],523],['note',[1.2],659]],...o});
const zz=(x,y,o={})=>th('zzz',x,{y,s:.8,a:{p:['zzz.b','zzz'],sp:.8,hop:[.6,10]},f:{p:['zzz.b','zzz'],sp:2,w:[.3,5],kf:[[0,0,0],[2.5,-30,-90],[4,-30,-90],[5,0,0]]},snd:[['note',[.4],196],['note',[1.6],175],['note',[2.8],196]],...o});
KIT({side:'#5a8a4a',tray:'#eaf4dc',seek:['banana','banana.w',.66],pages:[
P(1315,{man:mn('stand','joy',830,{a:{p:['h.joy','h.stand'],sp:.5},f:{p:['h.run','h.stand'],sp:5,w:[.3,4.8],kf:[[0,0,0],[2.4,60,0],[4,60,0],[5,0,0]]},snd:[['wood',[.3,.8,1.3,1.8],460]]}),stack:sk(1150,{s:.8}),bird:bird(),bfly:bfly()},[W('出發囉！',975,450,.4,3.6,'gold'),['notes',830,620,.4,4]]),
P(700,{man:mn('joy','stand',830),stack:sk(1160,{s:.8}),dog:dog(990,{y:990,s:.46}),bird:bird()},[W('好帽子喔！',850,450,.4,4,'red'),['notes',900,640,.4,4.6]]),
P(1315,{man:mn('sit','look',960,{s:.5,a:{p:['h.sit'],sp:.5},f:{p:['h.sit'],sp:.5,w:[.3,5],wig:[3,.3,4.8]},snd:[['note',[.5],196],['note',[1.8],175]]}),stack:sk(1190,{s:.66}),zzz:zz(780,760),frog:frog(730,{y:990,s:.46})},[W('好睏…',960,480,.4,3.6,'blue')],[['note',[.4],294],['note',[1.2],247],['note',[2],196]]),
P(700,{mr:bare('point','std',L1),my:bare('wave','std',R1),stack:sk(975,{s:.62}),bfly:bfly(975,470)},[W('吱吱？',760,380,.4,3.6,'red'),W('好好玩！',1185,380,1.8,5,'gold')],[['tweet',[.3,.6],900],['tweet',[2,2.3],1100]]),
P(1315,{mr:mk('r','joy','std',L1),my:mk('y','joy','std',R1),mp:mk('p','joy','clap',975,{y:975,s:.5,f:{p:['mp.joy','mp.clap'],sp:5,w:[.3,4.8],kf:[[0,0,0],[2,0,-200],[3.6,0,-200],[5,0,0]]}}),man:mn('sit','look',1215,{s:.36,a:{p:['h.sit'],sp:.5},f:{p:['h.sit'],sp:.5,w:[.3,5],wig:[3,.3,4.8]}})},[W('我戴紅的',760,360,.4,3,'red'),W('我戴黃的',1185,360,1.4,4,'gold'),['confetti',.6,4]]),
P(700,{man:mn('scratch','stand',975,{f:{p:['h.scratch','h.joy'],sp:3,w:[.3,4.8],hop:[3,30,.3,3]},snd:[['hey',[.4],700],['hey',[1.4],660]]}),mr:mk('r','clap','std',L1),my:mk('y','clap','std',R1),frog:frog(1260,{y:992,s:.46})},[W('帽子呢？！',975,500,.3,3.6,'red'),W('嘻嘻',760,360,2.4,5,'blue')]),
P(700,{man:mn('joy','stand',975),mr:mk('r','point','std',L1),my:mk('y','wave','std',R1),bird:bird(770,880)},[W('在那裡！',975,520,.4,3.6,'red'),['spark',760,540,.4,3,110],['spark',1190,540,.8,3.4,110]]),
P(1315,{man:mn('joy','run',975,{f:{p:['h.joy','h.run'],sp:5,w:[.3,4.8],hop:[6,50,.3,4.8]},snd:[['wood',[.3,.8,1.3,1.8,2.3],120],['hey',[.3],500]]}),mr:mk('r','joy','clap',L1,{f:{p:['mr.joy','mr.clap'],sp:5,w:[.3,4.8],hop:[6,40,.3,4.8]}}),my:mk('y','joy','clap',R1,{f:{p:['my.joy','my.clap'],sp:5,w:[.3,4.8],hop:[6,40,.3,4.8]}}),mp:mk('p','joy','clap',1220,{y:975,s:.46,f:{p:['mp.joy','mp.clap'],sp:5,w:[.3,4.8],hop:[6,40,.3,4.8]}})},[W('還給我！',975,500,.3,3,'red'),W('吱吱！',760,360,1.4,4.4,'blue'),['dust',975,975,.3,4.8]]),
P(700,{man:mn('scratch','stand',975,{f:{p:['h.scratch','h.stand'],sp:2,w:[.3,4.8]},snd:[['note',[.4],330],['note',[1.2],392]]}),mr:mk('r','scratch','std',L1,{f:{p:['mr.scratch','mr.std'],sp:2,w:[.8,5]}}),my:mk('y','scratch','std',R1,{f:{p:['my.scratch','my.std'],sp:2,w:[1.2,5]}}),bfly:bfly(1230,860)},[W('嗯…',975,520,.4,3,'blue'),W('嗯？',760,360,1.4,4.4,'gold')]),
P(700,{man:mn('joy','stand',975,{f:{p:['h.joy','h.stand'],sp:4,w:[.3,4.8]},snd:[['wood',[.6,1.1,1.6],600],['win',[2.4]]]}),mr:mk('r','clap','joy',L1),my:mk('y','clap','joy',R1),bird:bird(770,880)},[W('有了！',975,510,.6,4,'red'),['spark',975,640,.6,4,120]]),
P(1315,{man:mn('run','stand',975,{f:{p:['h.run','h.joy'],sp:2,w:[.3,3]}}),rhat:th('rhat',1210,{s:.6,f:{p:['rhat.b','rhat'],sp:5,w:[.3,4],kf:[[0,-200,-420],[1.2,0,0],[5,0,0]]},snd:[['wood',[1.2],300]]}),mr:bare('wave','joy',L1,{f:{p:['m.wave','m.joy'],sp:4,w:[1.6,4.8],hop:[4,24,1.6,3.6]}}),hats:th('hats',780,{s:.55,y:975,f:{p:['hats.b','hats'],sp:4,w:[.3,4.8],kf:[[0,0,-380],[2.4,0,-380],[3.4,0,0],[5,0,0]]},snd:[['wood',[3.4,3.7],300],['win',[4]]]})},[W('丟！',975,500,.3,2,'red'),W('我也丟',760,360,2,4.4,'gold')]),
P(700,{man:mn('joy','stand',810),stack:sk(1010,{s:.78}),mr:bare('wave','std',1180,{y:975,s:.5}),bfly:bfly(800,430)},[['confetti',.3,5.8],W('回家囉',975,450,.8,5,'red'),['hearts',975,650,1.4,5]],END)]});
}

START();
