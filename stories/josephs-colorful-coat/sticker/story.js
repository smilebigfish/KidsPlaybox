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
const ja=(k,b,x,o)=>C('ja',k,b,x,o),jo=(k,b,x,o)=>C('jo',k,b,x,{s:.5,...o}),jc=(k,b,x,o)=>C('jc',k,b,x,{s:.5,...o}),b1=(k,b,x,o)=>C('b1',k,b,x,o),b2=(k,b,x,o)=>C('b2',k,b,x,o),ph=(k,b,x,o)=>C('ph',k,b,x,o),jr=(k,b,x,o)=>C('jr',k,b,x,o);
const bell=(x=0)=>['bell','bell.w',.66];
const camel=(x,o)=>T('camel',x,{s:.85,a:{p:['camel.b','camel'],sp:2},f:{p:['camel.b','camel'],sp:5,w:[.3,4.8],kf:[[0,0,0],[2.4,36,0],[4.8,0,0]]},snd:[['wood',[.3,.7,1.1,1.5,1.9],150],['note',[2.4],880]],...o});
const sack=(x,o)=>T('sack',x,{s:.66,...o}),wheat=(x,o)=>T('w3',x,{s:.72,...o}),cow=(x,o)=>A('cw.cow','cw.cow.moo',x,{s:.62,snd:[['note',[.3],165],['note',[.9],147]],...o});
KIT({side:'#a86a48',tray:'#f4e4c4',seek:['bell','bell.w',.66],pages:[
P(1315,{dad:ja('wave','wave2',960),joseph:jo('joy','stand',1160),sheep:sheep(775),bird:bird()},[W('約瑟！',960,480),['hearts',1060,640,1,4.8]]),
P(1315,{dad:ja('hold','stand',960),joseph:jc('joy','wave',1150,{a:{p:['jc.wave','jc.joy'],sp:3,hop:[2,30]},f:{p:['jc.wave','jc.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]}}),coat:T('coat',775,{s:.8,snd:[['note',[.3,.6,.9,1.2],1175]]}),dog:dog(1280)},[W('給你！',960,480),['spark',1150,780,.6,5,130],['spark',775,820,1,5,110]]),
P(1315,{bro1:b1('sad','think',790,{f:{p:['b1.think','b1.sad'],sp:2,w:[.4,4.8]}}),bro2:b2('think','point',1180),joseph:jc('oh','stand',985),cat:cat(1295)},[W('哼！',790,480,.4,3,'red'),W('不公平',1180,480,1.6,4.8,'blue')],[['note',[.5],294],['note',[1.3],262]]),
P(700,{joseph:jc('think','stand',985),wheat:T('w3',775,{s:.8,a:{p:['w3.b','w3'],sp:1.4},f:{p:['w3.b','w3'],sp:2,w:[.3,5],wig:[10,.3,4.8]}}),moon:T('moon',1200,{y:450,s:.9,f:{p:['moon.b','moon'],sp:2,w:[.3,5],wig:[6,.3,4.8]},snd:[['note',[.3,1.2],523]]}),sun:sun(790,430)},[W('好奇妙',985,500,1,4.8,'blue'),['spark',985,620,.4,5,170]],[['note',[.5],523],['note',[1.1],659],['note',[1.7],784],['note',[2.3],988]]),
P(700,{pit:T('pit',985,{y:968,s:.9,a:{p:['pit.b','pit'],sp:1.6},f:{p:['pit.b','pit'],sp:3,w:[.3,5],wig:[4,.3,4.8]},snd:[['note',[.4],294],['note',[1.2],262]]}),bro1:b1('point','point2',1200),bro2:b2('think','sad',775),bird:bird()},[W('救我！',985,700,.6,3.4,'blue'),['dust',985,940,.3,2.4]],[['wood',[.3,.7],120],['note',[1.6],262]]),
P(1315,{camel:camel(840),joseph:jo('sad','sad2',1030),bro1:b1('wave','wave2',1200),sheep:sheep(1290,{y:1000,s:.34})},[W('帶走吧',1200,480,.4,3,'red'),['dust',840,950,.6,4.4]],[['wood',[.3,.9],150],['note',[2],294]]),
P(700,{camel:camel(838),joseph:jo('point','point2',1060),bird:bird(790,440),cat:cat(1270)},[W('埃及到了',985,500,.5,4.4),['dust',800,950,.3,4]]),
P(700,{king:ph('think','sad',1190,{f:{seq:[[0,'ph.sad'],[1.4,'ph.think'],[3,'ph.oh'],[3.8,'ph.joy']],end:5.4}}),joseph:jo('point','stand',985),cow:cow(775),wheat:wheat(1285,{s:.55,y:995})},[W('七個豐年',985,480,.6,3,'gold'),W('七個荒年',985,480,3.2,5.6,'blue')]),
P(700,{joseph:jr('clap','stand',985),sack:sack(775),king:ph('wave','point',1190),bird:bird()},[W('存起來！',985,480),['spark',775,860,.6,5,130]]),
P(1315,{joseph:jr('oh','think',985,{y:920}),bro1:b1('bow','stand',1200,{f:{p:['b1.stand','b1.bow'],sp:1.4,w:[.4,5]}}),bro2:b2('bow','stand',790,{f:{p:['b2.stand','b2.bow'],sp:1.4,w:[.4,5]}}),sack:sack(875,{y:998,s:.42})},[W('哥哥！',985,450,.8,4.4,'blue')],[['note',[.5],392],['note',[1.2],523],['note',[2],784]]),
P(1315,{joseph:jr('joy','wave',985,{a:{p:['jr.wave','jr.joy'],sp:2},f:{p:['jr.wave','jr.joy'],sp:1.6,w:[.3,5.4]}}),bro1:b1('sad2','sad',1190),bro2:JP('b2',790),heart:Q('heart',985,{y:500,s:1.5,ts:1.3,a:{hop:[2,30],wig:[10]},f:{hop:[5,40,.3,4.8],wig:[14,.3,4.8]},snd:[['note',[.3,.7,1.1],784]]})},[W('別怕',985,420,.4,3,'gold'),['hearts',985,640,1,5.4]]),
P(1315,{dad:JP('ja',790),joseph:jr('wave','wave2',985),bro1:b1('clap','stand',1190),sheep:sheep(725,{y:1000,s:.34})},[['confetti',.3,5.8],W('回家了',985,460,.8,5,'red'),['hearts',985,640,1,5]],END)]});
}

START();
