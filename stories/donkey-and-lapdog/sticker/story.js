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
const don=(k,alt,x,o={})=>A('d.'+k,'d.'+alt,x,{y:982,s:.66,ts:1.1,snd:[['hey',[.4],220]],...o});
const pup=(k,alt,x,o={})=>A('dg.'+k,'dg.'+alt,x,{y:978,s:.45,ts:1.5,snd:[['note',[.3,.8],700]],f:{p:['dg.'+alt,'dg.'+k],sp:4,w:[.3,5],hop:[5,30,.3,4]},...o});
const man=(k,alt,x,o={})=>A('m.'+k,'m.'+alt,x,{y:978,s:.62,ts:1,snd:[['note',[.3,.9],330]],f:{p:['m.'+alt,'m.'+k],sp:2.4,w:[.3,5]},...o});
const sacks=(x,o={})=>A('sacks','sacks.b',x,{y:978,s:.62,ts:1.2,snd:[['wood',[.3,.8],180]],f:{p:['sacks.b','sacks'],sp:3,w:[.3,4]},...o});
const table=(x,o={})=>A('table','table.b',x,{y:978,s:.64,ts:1,snd:[['note',[.3,.8],880]],f:{p:['table.b','table'],sp:4,w:[.3,5]},...o});
const air=(p,a)=>Object.assign(p,{air:a});const SKY=[['cloud',720,210,.65],['cloud',1270,180,.6]];
const jumpIn=(x0)=>({p:['d.hop','d.happy'],sp:4,w:[.3,4],hop:[5,50,.3,3.4],kf:[[0,0,0],[.1,x0,0],[2.6,0,0],[5,0,0]]});
KIT({side:'#6a4a34',tray:'#dfeaf2',pages:[
air(P(1345,{don:don('std','happy',790),man:man('std','wave',1000),sacks:sacks(1200),sun:sun(1240,280,{s:.7})},[W('早安！',1000,620,.4,2.8,'gold'),W('好重喔',1200,780,2.4,5,'blue')]),SKY),
P(690,{dog:pup('sit','sit2',950),man:man('std','clap',760),table:table(1200)},[W('汪！',950,780,.4,2.4,'gold'),W('乖寶寶',770,560,2,4.8,'red'),['hearts',900,700,1.2,5]]),
P(1345,{man:man('clap','clap2',970),dog:pup('sit2','wave',1180),don:don('sly','std',795,{s:.6})},[['hearts',1080,740,.5,4.4],W('好好喔……',780,620,1.6,4.8,'blue')]),
air(P(690,{don:don('sitflat','flop',930,{a:{p:['d.flop','d.sitflat'],sp:1.4},f:{p:['d.flop','d.sitflat'],sp:1.2,w:[.3,5]}}),sacks:sacks(1210),cloud:Q('cloud',940,{y:430,s:1.1,a:{hop:[1,20]},f:{kf:[[0,0,0],[2,-60,30],[5,0,0]]}})},[W('唉……',820,660,.6,3,'blue'),W('怎麼都不抱我？',960,560,2.4,5,'red')]),SKY),
air(P(690,{don:don('std','hop',800,{f:{p:['d.hop','d.happy'],sp:4,w:[.3,4.4],hop:[6,70,.3,4.4]}}),dog:pup('sit','wave2',1170),bfly:bfly(1000,480)},[W('有了！',800,620,.3,2.6,'red'),W('很簡單呀',1160,780,2.4,5,'gold'),['spark',800,840,.3,3,170]]),SKY),
air(P(1345,{don:don('std','sitbray',950,{f:{p:['d.happy','d.std'],sp:4,w:[.3,4],wig:[5,.3,4]},snd:[['hey',[.4,1.4],180]]}),dog:pup('hmm','bark',1200),frog:frog(720,{s:.6,f:{p:['frog.p','frog'],sp:4,w:[.3,5],hop:[5,80,1.4,4.6]}}),bird:bird(1190,500,{s:.6})},[W('汪……',950,640,.3,1.5,'gold'),W('咿喔——！',950,590,1.5,4.6,'red'),['notes',850,700,1.4,4.6]]),SKY),
P(690,{don:don('happy','std',800,{f:jumpIn(-260),snd:[['wood',[.3,.7,1.1,1.5,1.9,2.3],150]]}),man:man('std','oh',1020,{f:{p:['m.oh','m.std'],sp:2,w:[1,5]}}),dog:pup('sit','bark',1140,{s:.36}),table:table(1255,{s:.46})},[['dust',760,960,.5,3],W('我來啦！',820,610,.5,2.8,'red'),W('咦？',1030,560,2.2,4.8,'blue')]),
P(1345,{don:don('hop','happy',900,{y:930,a:{p:['d.happy','d.hop'],sp:3,hop:[2,40]},f:{p:['d.happy','d.hop'],sp:4,w:[.3,5],kf:[[0,0,0],[.9,-160,40,1,0],[1.8,60,-130,1,14],[2.8,30,0,1,6],[5,0,0]]},snd:[['hey',[.4],200],['dong',[1.8,2.4]]]}),man:man('oh','cheer',1150),chair:A('chair','chair.b',715,{y:982,s:.56,ts:1.1,a:{p:['chair.b','chair'],sp:4},f:{seq:[[1.8,'chair.b']],end:4.6,kf:[[0,0,0],[1.8,0,0],[2.4,-20,0,1,-30],[4.4,-20,0,1,-30],[5.2,0,0]]},snd:[['wood',[1.9,2.4],160]]}),cake:A('cake','cake.b',990,{y:560,s:.6,ts:1.2,a:{p:['cake.b','cake'],sp:3,wig:[8]},f:{p:['cake.b','cake'],sp:4,w:[.3,5],kf:[[0,0,0],[1.8,0,0],[2.6,120,-120,1,140],[3.6,-140,-60,1,300],[5,0,0,1,360]]},snd:[['puff',[2,2.6,3.2]]]})},[W('抱抱～',870,640,.3,1.8,'red'),W('乒乒乓乓！',960,780,2,4.8,'gold'),['dust',900,950,1.9,4.6]]),
P(690,{don:don('sitbray','sitflat',812,{a:{p:['d.sitflat','d.sitbray'],sp:1.4},f:{p:['d.sitflat','d.sitbray'],sp:1.2,w:[.3,5]},snd:[['hey',[.4,1.6],170]]}),dog:pup('sleep','sleep2',1190,{f:{p:['dg.sleep2','dg.sleep'],sp:2,w:[.3,5],wig:[4,.3,4]}}),cake:Q('cake.flat',990,{y:978,s:.56,ts:1.2,a:{wig:[6]},f:{wig:[5,.3,3]},snd:[['puff',[.3]]]})},[['drops',800,780,.6,4],W('對不起……',820,620,.6,4.6,'blue')]),
air(P(690,{don:don('sitflat','std',790,{f:{seq:[[0,'d.sitflat'],[2.4,'d.std'],[3.4,'d.happy']],end:5}}),man:man('std','wave2',1040),sun:sun(1240,320,{s:.7,f:{p:['sun.o','sun'],sp:2,w:[.3,5],kf:[[0,0,0],[4,0,70],[5.3,0,0]]}})},[W('我只是想要抱抱',830,660,.4,2.6,'blue'),W('你做自己就好',1040,540,2.6,5,'gold'),['hearts',900,780,2.6,5]]),SKY),
air(P(690,{don:don('eat','proud',960,{f:{p:['d.proud','d.eat'],sp:2.4,w:[.3,5],hop:[3,30,.3,3]}}),man:man('clap','clap2',750),sacks:sacks(1210)},[W('我來搬！',960,600,.4,2.8,'red'),W('好夥伴！',760,540,2.4,5,'gold'),['spark',960,800,1,4.6,200]]),SKY),
air(P(690,{don:don('happy','hop',785),man:man('cheer','clap',1000),dog:pup('sit2','wave2',1225),carrot:A('carrot','carrot.b',1125,{y:978,s:.5,ts:1.6,a:{p:['carrot.b','carrot'],sp:3,hop:[2,40]},f:{p:['carrot.b','carrot'],sp:3,w:[.3,5],hop:[6,40,.3,4.6]},snd:[['wood',[.3,.7],520]]})},[W('做自己最好！',960,580,.5,3.6,'red'),['hearts',880,760,1.5,5],['confetti',2,5.4]],END),SKY)]});
}

START();
