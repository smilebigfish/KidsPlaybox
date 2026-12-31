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
const bo=(k,alt,x,o={})=>A('bo.'+k,'bo.'+alt,x,{y:980,s:.6,ts:1,snd:[['note',[.3,.9],392]],f:{p:['bo.'+alt,'bo.'+k],sp:2.4,w:[.3,5]},...o});
const b2=(k,alt,x,o={})=>A('b2.'+k,'b2.'+alt,x,{y:980,s:.57,ts:1,snd:[['note',[.3,.9],294]],f:{p:['b2.'+alt,'b2.'+k],sp:2.4,w:[.3,5]},...o});
const tr=(k,alt,o={})=>A(k,alt,1000,{y:958,s:.78,ts:.9,a:{p:[alt,k],sp:2,wig:[2]},f:{p:[alt,k],sp:2,w:[.3,5],wig:[2.5,.3,4.6]},snd:[['puff',[.3,1,1.7]]],...o});
const jug=(x,o={})=>A('jug','jug.b',x,{y:982,s:.56,ts:1.8,a:{p:['jug.b','jug'],sp:3},f:{p:['jug.b','jug'],sp:2,w:[.3,4]},snd:[['wood',[.3,.6,.9],600]],...o});
const WALK=(dx)=>({p:null,kf:[[0,0,0],[1.8,dx,0],[3.4,dx,0],[5.1,0,0]],hop:[6,24,.3,2]});
const air=(p,a)=>Object.assign(p,{air:a});const SKY=[['cloud',720,210,.65],['cloud',1270,180,.6]];
const hotSun=(x,y)=>sun(x,y,{s:1.1});
KIT({side:'#6a5a34',tray:'#dfeaf2',pages:[
P(690,{ming:bo('stand','wave',800,{f:{p:['bo.wave2','bo.wave'],sp:3,w:[.3,5],hop:[6,24,.3,3]}}),fu:b2('stand','wave',1170),sun:hotSun(975,330),jug:jug(985)},[W('出發！',985,620,.5,3,'green'),['dust',900,970,.6,4]]),
P(690,{ming:bo('shrug','stand',800,{f:{p:['bo.stand','bo.shrug'],sp:1.4,w:[.3,5]}}),fu:b2('wave','wave2',1110),sun:hotSun(760,320)},[['drops',800,700,.3,4],W('好熱……',800,600,.4,2.4,'blue'),W('有大樹！',1100,620,2,4.8,'green')]),
P(690,{tree:tr('tree','tree.b'),ming:bo('joy','stand',780,{f:{p:['bo.stand','bo.joy'],sp:4,w:[.3,5],hop:[5,44,.3,4.4]}}),fu:b2('wave2','wave',1215)},[W('好涼～',780,600,.5,3.6,'blue'),['notes',960,640,1,5]]),
air(P(690,{tree:tr('tree.h','tree.hb'),ming:bo('stand','think',785),jug:jug(1010),bfly:bfly(1230,330,{s:.55})},[W('咕嚕咕嚕',1010,800,.4,2.8,'blue'),W('好舒服',800,600,2.4,5,'green'),['hearts',900,720,2,5]]),SKY),
P(690,{tree:tr('tree.m','tree'),fu:b2('pat','stand',1190),ming:bo('shrug','stand',790),ball:A('ball','ball.b',990,{y:982,s:.55,ts:1.8,a:{p:['ball.b','ball'],sp:4},f:{p:['ball.b','ball'],sp:5,w:[.8,4],kf:[[0,0,-420],[.8,0,0],[2.6,110,0],[4,110,0],[5.2,0,0]]},snd:[['wood',[.8,1.2],420]]})},[W('果子呢？',1180,640,.5,3,'red'),W('咕嚕～',1190,860,2.4,5,'blue')]),
P(690,{tree:tr('tree.s','tree.m'),fu:b2('stand','pat',1200),ming:bo('think','stand',800),leaf:A('leaf','leaf.b',990,{y:640,s:.45,ts:2,a:{p:['leaf.b','leaf'],sp:3,wig:[12]},f:{p:['leaf.b','leaf'],sp:2,w:[.3,5],kf:[[0,0,0],[1.2,-80,110],[2.4,60,220],[3.6,-40,330],[5,40,330],[5.2,0,0]]},snd:[['puff',[.3,1.5,2.7]]]})},[W('沒用！',1200,640,.4,2.6,'red'),W('嗚……',1000,560,2.4,5,'blue'),['drops',950,720,2.4,5]]),
P(690,{tree:tr('tree.t','tree'),ming:bo('point','wave',785,{f:{p:['bo.wave','bo.point'],sp:2,w:[.3,5],hop:[3,50,.3,2]}}),fu:b2('stand','pat',1215)},[W('你們靠著誰呀？',1000,380,.4,3.6,'green'),W('咦！',790,620,1,3,'red'),W('這個嘛……',1200,640,3,5,'blue')]),
air(P(690,{ming:bo('stand','shrug',850,{f:WALK(-70)}),fu:b2('stand','wave',1090,{f:WALK(150)}),sun:hotSun(975,330)},[W('不坐就不坐！',1080,620,.4,2.8,'red'),W('嘿嘿',975,470,2.4,5,'gold'),['dust',960,970,.4,3]]),SKY),
P(690,{ming:bo('shrug','think',790),fu:b2('pat','stand',1180),sun:hotSun(1210,340),jug:jug(985,{f:{p:['jug.b','jug'],sp:3,w:[.3,5],wig:[14,.3,4]}})},[['drops',790,700,.3,4.4],['drops',1180,700,1,5],W('沒水了！',985,780,.6,3,'blue'),W('好想那棵樹',960,580,2.8,5,'red')]),
P(690,{tree:tr('tree','tree.b'),ming:bo('think','shrug',785),fu:b2('pat','stand',1215)},[W('對不起',790,610,.5,3,'blue'),W('快進來',1000,370,2.4,5,'green'),['hearts',1000,700,2.6,5]]),
P(690,{tree:tr('tree.h','tree.hb'),ming:bo('wave','wave2',780),fu:b2('stand','pat',1215),jug:jug(905,{f:{seq:[[.3,'jug.b']],end:3.6,kf:[[0,0,0],[.8,20,-60],[3,20,-60],[3.8,0,0],[5.2,0,0]]}})},[['drops',960,930,.9,3.4],W('好好喝！',1000,370,1.6,4.8,'green'),['spark',1000,500,2,5,190]]),
air(P(690,{tree:tr('tree.h','tree.hb'),ming:bo('joy','wave',785),fu:b2('wave','wave2',1215),bird:bird(1180,470,{s:.6})},[W('謝謝你！',1000,370,.5,3.6,'red'),['hearts',990,700,1.5,5],['confetti',2,5.4]],END),SKY)]});
}

START();
