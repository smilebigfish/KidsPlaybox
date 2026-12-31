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
const sm=(k,b,x,o)=>C('sm',k,b,x,{s:.46,y:950,...o}),el=(k,b,x,o)=>C('el',k,b,x,o),hn=(k,b,x,o)=>C('hn',k,b,x,o);
const zz=[['note',[.5],196],['note',[1.5],175],['note',[2.5],196]],CALL=[['note',[.3],784],['note',[.7],659],['note',[1.6],784],['note',[2],659]];
const cot=(x,o={})=>T('cot',x,{y:965,s:.66,a:{p:['cot.b','cot'],sp:.7},f:{p:['cot','cot.b'],sp:1.2,w:[.3,5],hop:[1,10,1,2]},snd:zz,...o});
const elbed=(x,o={})=>T('elbed',x,{y:965,s:.66,a:{p:['elbed.b','elbed'],sp:.6},f:{p:['elbed','elbed.b'],sp:.8,w:[.3,5],wig:[2,.3,4.8]},snd:[['note',[.5],131],['note',[1.8],110],['note',[3.1],131]],...o});
const lamp=(x,o={})=>T('lamp',x,{y:972,s:.7,a:{p:['lamp.b','lamp'],sp:3},f:{p:['lamp.b','lamp'],sp:7,w:[.3,5]},snd:[['wood',[.3,.7],800]],...o});
const light=(x,y,o={})=>T('light',x,{y,s:.85,a:{p:['light.b','light'],sp:1.4,hop:[1,12]},f:{p:['light.b','light'],sp:2.4,w:[.3,5]},snd:CALL,...o});
const door=(x,o={})=>T('door',x,{y:935,s:.72,a:{p:['door','door.b'],sp:.6},f:{seq:[[0,'door'],[.5,'door.b'],[4.6,'door']],end:5},snd:[['wood',[.5,.8],240]],...o});
const owl=(x=790,y=440,o={})=>T('owl',x,{y,s:.8,a:{p:['owl.b','owl'],sp:1},f:{p:['owl.b','owl'],sp:3,w:[.3,5],hop:[3,30,.3,3]},snd:[['note',[.3,.8],330],['note',[1.8,2.3],294]],...o});
KIT({side:'#5a5484',tray:'#e8dcf0',seek:['star','star.w',.6],pages:[
P(1315,{mom:hn('hold','stand',790),boy:sm('joy','wave',985,{s:.42}),bird:bird(),sheep:sheep(1225,{y:975})},[['hearts',890,700,1,5],W('謝謝神',790,480)]),
P(1315,{mom:hn('wave','wave2',775),boy:sm('bow','stand',965),eli:el('wave','stand',1180),lamp:lamp(1295,{y:995,s:.55})},[W('好好幫忙',775,480,.4,4,'red'),W('我教你',1180,480,1.8,5,'blue')]),
P(700,{cot:cot(955,{y:975}),elbed:elbed(1215,{y:905,s:.55}),lamp:lamp(745,{y:965}),owl:owl()},[W('晚安',985,500,.4,4,'blue'),['notes',1200,760,1,4.6]],zz),
P(1315,{boy:sm('oh','stand',970,{f:{seq:[[0,'sm.stand'],[1,'sm.oh'],[2.2,'sm.wave'],[3,'sm.wave2'],[3.8,'sm.wave']],end:5.2,hop:[1,30,1,1.7]}}),light:light(985,520),lamp:lamp(765),elbed:elbed(1220,{y:940,s:.55})},[W('撒母耳！',985,380,.3,3,'gold'),W('我在這裡',970,640,2.4,5,'blue')],CALL),
P(700,{boy:C('sm','walk','walk2',805,{s:.46,y:950,a:{p:['sm.walk2','sm.walk'],sp:3,hop:[2,18]},f:{p:['sm.walk2','sm.walk'],sp:7,w:[.3,3],kf:[[0,-80,0],[2.4,60,0],[5,0,0]]},snd:[['wood',[.3,.6,.9,1.2,1.5,1.8],300]]}),eli:el('think','sad',1195),door:door(1000),owl:owl()},[W('你叫我嗎',805,480,.6,3,'red'),W('沒有呀',1195,480,2.6,5,'blue'),['dust',805,940,.3,2.4]]),
P(1315,{boy:sm('think','oh',975),light:light(985,520),eli:el('sad','sad2',1195),lamp:lamp(765)},[W('撒母耳',985,380,.3,2.6,'gold'),W('回去睡吧',1195,480,2.8,5.2,'blue')],CALL),
P(700,{boy:sm('point','point2',800),eli:el('clap','think',1180,{f:{seq:[[0,'el.think'],[1.6,'el.oh'],[2.6,'el.clap'],[3.2,'el.joy'],[3.8,'el.clap']],end:5.4,hop:[1,30,2.6,3.3]}}),owl:owl(),lamp:lamp(990,{y:995,s:.56})},[W('第三次了',800,480,.4,3,'red'),W('是神！',1180,480,2.4,5.2,'gold'),['spark',1180,620,2.4,5,130]]),
P(1315,{eli:el('point','point2',1180),boy:sm('clap','stand',985,{f:{p:['sm.stand','sm.bow'],sp:2,w:[1.6,4.6]}}),cot:cot(765,{y:985,s:.52,a:{p:['cot','cot.b'],sp:.8}}),bird:bird()},[W('請說…',1180,470,.6,4.4,'gold')]),
P(1315,{boy:sm('bow','hold',975),light:light(985,500,{s:1.05}),lamp:lamp(765),owl:owl(1200,450)},[W('請說',975,660,1.6,4.8,'blue'),['spark',985,500,.4,5,190]],CALL),
P(700,{boy:sm('think','stand',985),light:light(800,480,{s:.75}),lamp:lamp(775,{y:985}),star:T('star',1200,{y:470,s:1.4,a:{p:['star.w','star'],sp:1,hop:[1,14]},f:{p:['star.w','star'],sp:3,w:[.3,5],wig:[14,.3,4.8]},snd:[['note',[.3,1,1.7],1175]]})},[['notes',985,720,.8,4.8],['spark',800,480,.4,5,150]],CALL),
P(1315,{boy:sm('point','stand',965),eli:el('think','bow',1185),door:door(775,{f:{seq:[[0,'door'],[.4,'door.b']],end:5}}),bird:bird()},[W('都告訴你',965,480,.4,4.4,'red'),['spark',775,760,.6,5,100]]),
P(1315,{boy:JP('sm',985,{s:.56,y:945}),eli:el('wave','wave2',1190),mom:hn('clap','stand',785),sheep:sheep(725,{y:1000,s:.34})},[['confetti',.3,5.8],W('用心聽',985,460,.8,5,'red'),['hearts',985,640,1,5]],END)]});
}

START();
