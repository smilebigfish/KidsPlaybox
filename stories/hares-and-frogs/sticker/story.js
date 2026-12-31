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
const PF={bai:'h',hui:'h2',zong:'h3'};
const hare=(who,k,x,o={})=>{const p=PF[who]+'.';const alt={stand:'look',look:'look2',wake:'wake2',laugh:'laugh2',chin:'look',run:'run2',clap:'clap2',nod:'stand',sleep:'sleep4',pant:'look'}[k];return A(p+k,p+alt,x,{y:975,s:.66,ts:1.1,snd:[['blip',[.4,1.1]]],...o});};
const jump={hop:[3,60,.3,3.6]};
const scared=(who,x,o={})=>hare(who,'wake',x,{f:{p:['h2.wake2'.replace('h2',PF[who]),PF[who]+'.wake'],sp:6,w:[.3,4],hop:[5,70,.3,3.4]},snd:[['hey',[.3],560],['wood',[.6,1.1,1.6],240]],...o});
const run=(who,x,o={})=>hare(who,'run',x,{s:.56,f:{p:[PF[who]+'.run2',PF[who]+'.run'],sp:6,w:[.3,4.6],hop:[6,60,.3,4.6],kf:[[0,0,0],[2,120,0],[4,-60,0],[5.1,0,0]]},a:{p:[PF[who]+'.run2',PF[who]+'.run'],sp:5,hop:[2,50]},snd:[['wood',[.3,.7,1.1,1.5,1.9,2.3],260]],...o});
const bush=(x,o={})=>A('bush','bush.b',x,{y:985,s:.6,ts:1,a:{p:['bush.b','bush'],sp:7},f:{p:['bush.b','bush'],sp:7,w:[.3,4.2]},snd:[['puff',[.2,.6,1,1.4]]],...o});
const acorn=(x,o={})=>A('acorn','acorn.b',x,{y:975,s:.85,ts:1.4,a:{p:['acorn.b','acorn'],sp:3,hop:[3,60]},f:{p:['acorn.b','acorn'],sp:2,w:[.3,5],hop:[4,50,.8,4],kf:[[0,0,-500],[.8,0,0],[5,0,0]]},snd:[['wood',[.8,1.6,2.4],520]],...o});
const fr=(k,x,o={})=>A('fr.'+k,'fr.'+(k==='talk'?'sit':k==='jump'?'hi':'talk'),x,{y:975,s:.66,ts:1.3,f:{p:['fr.hi','fr.jump'],sp:3,w:[.3,5],hop:[4,44,.3,4.2]},snd:[['wood',[.3,.9],200]],...o});
const baby=(x,o={})=>A('frog','frog.p',x,{y:980,s:.62,ts:1.6,f:{p:['frog.p','frog'],sp:3,w:[.3,5],hop:[5,46,.3,4.6]},snd:[['wood',[.3,.8],420]],...o});
const lily=(x,o={})=>A('lily','lily.o',x,{y:972,s:.62,ts:1.4,a:{p:['lily.o','lily'],sp:1.6},f:{p:['lily.o','lily'],sp:1.4,w:[.3,5]},snd:[['note',[.3,.8],660]],...o});
const hog=(x,o={})=>A('hog.a','hog.h',x,{y:982,s:.7,ts:1.3,f:{p:['hog.h','hog.a'],sp:3,w:[.3,5],wig:[10,.3,4],hop:[2,24,2,4]},...o});
const air=(p,a)=>Object.assign(p,{air:a});const SKY=[['cloud',720,210,.65],['cloud',1270,180,.6]];
KIT({side:'#3f6f5a',tray:'#dfeaf2',pages:[
air(P(1340,{bai:hare('bai','stand',760),hui:hare('hui','look',950),zong:hare('zong','chin',1150),sun:sun(1240,270,{s:.7})},[W('豎耳朵～',950,620,.5,3.6,'green')]),SKY),
air(P(690,{bush:bush(1200),bai:scared('bai',780),hui:run('hui',980)},[W('沙沙沙！',1200,720,.3,2.4,'blue'),W('快跑！',850,580,1.6,4.6,'red'),['dust',920,950,.6,4]]),SKY),
air(P(690,{acorn:acorn(975),bai:scared('bai',790),zong:scared('zong',1170)},[W('咚！',980,720,.8,2.6,'red'),W('天塌下來了！',960,540,2,5,'blue')]),SKY),
air(P(1340,{bird:bird(975,540,{s:.85}),hui:run('hui',780),zong:scared('zong',1150),bfly:bfly(1230,400)},[W('啾！',975,430,.3,2.4,'gold'),W('快逃！',820,680,1.2,4,'red'),['notes',975,500,.3,3]]),SKY),
air(P(690,{bai:hare('bai','sleep',965,{s:.72,y:978}),hui:hare('hui','pant',770),zong:hare('zong','chin',1170),cloud:Q('cloud',975,{y:420,s:1.1,a:{hop:[1,20]},f:{kf:[[0,0,0],[2,-60,30],[5,0,0]]}})},[W('唉……',965,700,.5,3,'blue'),W('躲起來吧',965,560,2.6,5,'gold')]),SKY),
air(P(690,{bai:run('bai',980),hui:run('hui',780),zong:run('zong',1180)},[['dust',760,950,.4,4.4],['dust',1160,950,1,4.8],W('蹦蹦蹦！',975,660,.6,3.6,'gold')]),SKY),
air(P(690,{frog:fr('jump',1150,{y:960,f:{p:['fr.hi','fr.jump'],sp:3,w:[.3,3],kf:[[0,0,0],[1,60,-230],[1.8,90,90],[3,90,90],[4.4,0,-40],[5.2,0,0]]},snd:[['puff',[1.8,2]],['wood',[.3],200]]}),baby:baby(1010),bai:scared('bai',780),lily:lily(1250,{y:968,s:.5})},[W('撲通！',1070,720,1.7,3.6,'blue'),['drops',1220,970,1.8,4],W('有怪物！',1050,600,.3,1.8,'red')]),SKY),
air(P(690,{bai:hare('bai','chin',780),frog:fr('up',1150,{y:995,s:.6}),hui:hare('hui','look',950)},[W('他們怕我們？',830,560,.5,3.8,'gold'),W('你們不咬人吧？',1090,760,2.8,5,'green')]),SKY),
air(P(690,{bai:hare('bai','nod',780),frog:fr('sit',1180,{s:.62}),baby:baby(1000),lily:lily(1270,{y:968,s:.45})},[W('別怕～',780,610,.4,2.8,'green'),W('一起玩！',1040,760,2.6,5,'red'),['hearts',920,780,2.4,5]]),SKY),
air(P(690,{bush:bush(1220),bai:hare('bai','look',1010,{f:{p:['h.look2','h.look'],sp:2,w:[.3,5],kf:[[0,0,0],[1,30,0],[1.6,30,0],[2.6,70,0],[4.6,70,0],[5.2,0,0]]}}),hui:hare('hui','wake',760),baby:baby(875,{y:995,s:.5})},[W('沙沙！',1210,740,.3,2,'blue'),W('我去看看',960,560,1.8,4.8,'gold')]),SKY),
air(P(690,{hog:hog(1190),bai:hare('bai','laugh',790),acorn:acorn(990,{s:.7,f:{p:['acorn.b','acorn'],sp:2,w:[.3,5],hop:[5,70,.3,4]}})},[W('我找橡果啦',1140,720,.4,3,'green'),W('哈哈哈！',820,560,2,5,'red'),['notes',800,620,2,5]]),SKY),
air(P(690,{bai:hare('bai','clap',960),hui:hare('hui','laugh',770),frog:fr('talk',1180,{s:.62}),sun:sun(1250,330,{s:.7,f:{p:['sun.o','sun'],sp:2,w:[.3,5],kf:[[0,0,0],[4,0,70],[5.3,0,0]]}})},[W('先看一看！',960,620,.5,3.6,'red'),['hearts',860,800,1.5,5],['confetti',2,5.4]],END),SKY)]});
}

START();
