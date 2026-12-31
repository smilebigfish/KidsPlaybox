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
const man=(k,b,x,o={})=>C('man',k,b,x,{s:.55,...o}),ji=(k,b,x,o={})=>C('ji',k,b,x,{s:.55,...o}),drv=(k,b,x,o={})=>C('drv',k,b,x,{s:.53,...o});
// 馬車：dx 負的往左（北），正的往右（南）
const rig=(n,x,dx,o={})=>Q(n+'.s',x,{y:985,s:.36,ts:1.1,a:{p:[n+'.r',n+'.s'],sp:4,hop:[3,24,.2,1.8]},f:{p:[n+'.r',n+'.s'],sp:5,w:[.3,4.6],hop:[7,14,.3,4.4],kf:[[0,0,0],[2.2,dx,0],[3.4,dx,0],[5.1,0,0]]},snd:[['wood',[.2,.45,.7,.95,1.2,1.45],220]],...o});
const sign=(x,o={})=>T('sign',x,{y:978,s:.6,ts:1.2,f:{p:['sign.b','sign'],sp:3,w:[.3,4.6]},snd:[['bell',[.3,1.2]]],...o});
const gold=(x,o={})=>T('gold',x,{y:978,s:.66,ts:1.3,f:{p:['gold.b','gold'],sp:3,w:[.3,5],hop:[3,30,.3,3]},snd:[['bell',[.3,.9]]],...o});
const shiver=(x,o={})=>man('sad','hold',x,{a:{p:['man.hold','man.sad'],sp:8},f:{p:['man.hold','man.sad'],sp:8,w:[.3,4.8]},snd:[['puff',[.4,1.4,2.4]]],...o});
const air=(p,a,dec)=>Object.assign(p,{air:a,dec});const SKY=[['cloud',720,220,.65],['cloud',1270,210,.6],['bfly',1000,450,.42]];const NO=[];
KIT({side:'#7a5a34',tray:'#e8f0f4',pages:[
air(P(1325,{man:man('wave','wave2',820),sign:sign(1090),bird:bird(1190,430),sun:sun(1230,250,{s:.7})},[W('我要去楚國！',870,470,.5,3.5,'red')]),[['cloud',720,220,.65],['cloud',980,200,.55],['bfly',1000,450,.42]]),
air(P(1340,{rig:rig('rig',840,-30),drv:drv('wave','wave2',1085),gold:gold(1240)},[W('好馬好車！',840,500,.5,2.6,'blue'),W('出發囉！',1100,500,2.6,4.8,'red')]),SKY),
air(P(1340,{drv:drv('wave2','wave',730,{s:.48}),rig:rig('rig',950,-70,{s:.33}),sign:sign(1190,{s:.55})},[W('往北跑！',880,480,.6,3.6,'red'),['dust',1020,960,.4,3]]),SKY),
air(P(1330,{ji:ji('wave','wave2',760),man:man('wave2','wave',920,{s:.53}),rig:rig('rig',1150,-20,{s:.32})},[W('你要去哪裡？',780,480,.4,2.6,'blue'),W('去楚國！',950,540,2.6,4.8,'red')]),SKY),
air(P(1340,{ji:ji('point','point2',790,{f:{p:['ji.point2','ji.point'],sp:1.4,w:[.3,4.8]}}),sign:sign(1010),man:man('think','oh',1220,{f:{p:['man.think','man.oh'],sp:.8,w:[1.6,4.8]}})},[W('楚國在南邊呀！',900,470,.4,3,'red'),W('沒關係！',1220,520,3,5,'blue')]),SKY),
air(P(1340,{man:man('joy','joy2',750,{s:.52}),ji:ji('think','oh',920,{s:.52}),rig:rig('rig',1150,-60,{s:.33})},[W('我的馬跑很快！',780,470,.4,2.6,'blue'),W('越快越遠呀！',960,540,2.6,5,'red')]),SKY),
air(P(1340,{man:man('point','point2',760),gold:gold(940),ji:ji('sad2','sad',1130,{f:{p:['ji.sad','ji.sad2'],sp:1,w:[.3,4.8]}})},[W('我的錢很多！',820,470,.4,2.6,'blue'),W('錢不會帶路呀！',1080,540,2.6,5,'red')]),SKY),
air(P(1340,{drv:drv('joy','joy2',760),man:man('clap','stand',930,{s:.53}),ji:ji('oh','think',1120,{f:{p:['ji.oh','ji.think'],sp:.8,w:[.3,4.8]}})},[W('我的車夫很棒！',900,470,.4,2.6,'blue'),W('走錯路，沒用呀！',1100,540,2.6,5,'red')]),SKY),
air(P(1340,{man:shiver(770),drv:drv('hold','sad',910,{a:{p:['drv.sad','drv.hold'],sp:8},f:{p:['drv.sad','drv.hold'],sp:8,w:[.3,4.8]},snd:[['puff',[.6,1.8]]]}),rig:rig('rig',1140,-60)},[W('哈啾！',820,500,1,2.6,'blue'),W('好冷呀！',830,500,2.8,5,'blue')]),NO),
air(P(1340,{man:man('think','oh',780,{f:{seq:[[0,'man.think'],[2,'man.oh'],[3.6,'man.think']],end:5}}),drv:drv('sad','sad2',970,{f:{p:['drv.sad2','drv.sad'],sp:1,w:[.3,4.8]}}),sign:sign(1190)},[W('楚國呢？',800,480,.4,2.2,'blue'),W('啊，走反了！',870,500,2.2,5,'red')]),NO),
air(P(1340,{rigR:rig('rigR',900,150),sign:sign(1210,{s:.55}),ji:ji('clap','wave',720,{s:.5})},[W('掉頭！往南走！',960,480,.5,3.8,'red'),['dust',800,960,.4,3]]),SKY),
air(P(700,{man:JP('man',800,{s:.55}),ji:ji('wave','wave2',980,{s:.53}),drv:drv('clap','stand',1140,{s:.5}),sun:sun(1240,420,{s:.75})},[W('到楚國了！',900,470,.4,3,'red'),W('方向對，就會到！',1000,520,3,5.4,'gold'),['confetti',.4,5.4]],END),[['cloud',720,220,.65],['cloud',1000,200,.6],['bird',1200,300,.4]])]});
}

START();
