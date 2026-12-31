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
const j=(k,b,x,o)=>C('j',k,b,x,{snd:[['note',[.3,.8],523],['note',[1.3],659]],...o}),a=(k,b,x,o)=>C('a',k,b,x,o),b=(k,bb,x,o)=>C('b',k,bb,x,o),man=(k,bb,x,o)=>C('c',k,bb,x,o),lady=(k,bb,x,o)=>C('lady',k,bb,x,o),sickm=(k,bb,x,o)=>C('m',k,bb,x,o),scr=(k,bb,x,o)=>C('sc',k,bb,x,o);
const bed=(x,o={})=>T('bed',x,{y:978,s:.66,a:{p:['bed.b','bed'],sp:.9},f:{p:['bed.b','bed'],sp:1.6,w:[.3,5],hop:[1,14,1,2]},snd:[['note',[.4],392],['note',[1.4],523]],...o});
const carry=(x,o={})=>T('carry',x,{y:955,s:.72,a:{p:['carry.b','carry'],sp:2,hop:[2,14]},f:{p:['carry.b','carry'],sp:4,w:[.3,5],kf:[[0,0,0],[2.4,44,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3,2.8],200]],...o});
const roll=(x,o={})=>T('roll',x,{y:975,s:.8,...o});
const PARTY=[['note',[.3,.9,1.5,2.1],523],['note',[.6,1.2,1.8],659],['win',[2.6]]];
KIT({side:'#a86a48',tray:'#f4e4c4',seek:['key','key.w',.66],pages:[
P(1315,{jesus:j('wave','stand',975),man:man('clap','stand',1190),lady:lady('clap','stand',785),bird:bird()},[W('聽我說',975,480,.4,3.6),['notes',975,640,1,4.5]]),
P(1315,{bed:bed(985),a:a('point','stand',1190),b:b('point','point2',780),cat:cat(1290,{y:1000,s:.34})},[W('我們幫你',1190,480,.6,4,'blue'),['hearts',985,780,1.6,5]]),
P(700,{carry:carry(985),dog:dog(760,{y:1000,s:.34}),bird:bird(),bfly:bfly()},[W('嘿咻！',985,480,.3,4.4),['dust',985,950,.3,4.6]]),
P(1315,{a:a('think','stand',785,{f:{p:['a.stand','a.think'],sp:2,w:[.4,4.8],hop:[3,36,.4,3]}}),b:b('wave','wave2',1205),bed:bed(985,{y:995,s:.55}),man:man('wave2','wave',1010,{y:880,s:.46})},[W('借過！',1205,480,.4,3,'red'),W('沒位子',1000,560,2,4.6,'blue')],[['wood',[.3,.7],200],['note',[2],294]]),
P(700,{ladder:T('ladder',775,{y:872,s:1,f:{p:['ladder.b','ladder'],sp:3,w:[.3,5],wig:[3,.3,1.4]},snd:[['wood',[.3,.6,.9],520]]}),a:JP('a',975),bed:bed(1185,{y:985,s:.55}),bird:bird()},[W('上屋頂！',975,480,.4,4,'red'),['spark',775,560,.6,4,130]],[['win',[.5]],['note',[2],659]]),
P(700,{roof:T('roof',985,{y:575,s:.9,a:{p:['roof.b','roof'],sp:2},f:{p:['roof.b','roof'],sp:5,w:[.3,5]},snd:[['wood',[.3,.7,1.1,1.5,1.9,2.3],240]]}),a:a('bow','stand',790,{y:565,s:.46,f:{p:['a.stand','a.bow'],sp:2,w:[.3,5]}}),b:b('bow','stand',1190,{y:565,s:.46,f:{p:['b.bow','b.stand'],sp:2,w:[.3,5]}}),cat:cat(985,{y:990})},[['dust',985,560,.4,4.6],['dust',985,900,1.4,4],W('沙沙沙',985,380,.4,4,'blue')],[['wood',[.3,.8,1.3],240],['note',[2],523]]),
P(700,{lower:T('lower',990,{y:905,s:.8,a:{p:['lower.b','lower'],sp:1.2,hop:[1,12]},f:{p:['lower.b','lower'],sp:2,w:[.3,5],kf:[[0,0,0],[.3,0,-420],[3,0,0],[5.2,0,0]]},snd:[['note',[.4],784],['note',[1.2],659],['note',[2],523]]}),jesus:j('think','stand',775,{y:975,s:.5}),man:man('oh','stand',1220,{y:975,s:.5}),bird:bird()},[W('慢慢放',990,400,.4,3.4,'blue'),['dust',990,330,.3,2.4]],[['note',[.5],784],['note',[1.3],659],['note',[2.1],523]]),
P(700,{jesus:j('point','stand',985,{y:925}),bed:bed(800,{y:990,s:.55}),a:a('hold','stand',1190),heart:Q('heart',985,{y:470,s:1.4,ts:1.3,a:{hop:[2,30],wig:[10]},f:{hop:[5,40,.3,4.8],wig:[14,.3,4.8]},snd:[['note',[.3,.7,1.1],784]]})},[['hearts',985,660,.6,5.4],W('放心吧',985,380,.6,4)]),
P(700,{jesus:j('wave','stand',985,{y:925}),scribe:scr('think','sad',1195),bed:bed(800,{y:990,s:.55,f:{p:['bed.b','bed'],sp:3,w:[.3,5],hop:[2,24,.6,2.4]}}),cat:cat(1295,{y:1000,s:.34})},[W('赦免了',985,460,.4,3.4),W('哼…',1195,500,2,4.8,'blue'),['spark',800,900,1,5,110]]),
P(700,{jesus:j('point','point2',1190),healed:sickm('joy','stand',975,{f:{seq:[[0,'m.sad'],[1,'m.oh'],[1.8,'m.joy'],[2.4,'m.joy2'],[3,'m.joy'],[3.6,'m.joy2']],end:5.4,hop:[2,40,1.8,3.8]},snd:[['win',[1.8]]]}),roll:roll(775),man:man('oh','stand',850,{y:870,s:.4})},[W('起來！',1190,480,.3,2.6,'red'),['spark',975,760,1.8,5,160]],[['note',[.4],523],['win',[1.8]]]),
P(1315,{healed:C('m','walk','walk2',985,{a:{p:['m.walk2','m.walk'],sp:3,hop:[2,20]},f:{p:['m.walk2','m.walk'],sp:5,w:[.3,4.8],kf:[[0,0,0],[2.4,50,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],220]]}),roll:roll(1185,{y:960,s:.66}),a:JP('a',775),b:b('clap','stand',1270,{y:965,s:.44})},[W('我會走了',985,480,.4,4,'red'),['dust',985,940,.3,4]]),
P(1315,{healed:JP('m',985),a:a('wave','wave2',790),jesus:j('wave','wave2',1190),bird:bird()},[['confetti',.3,5.8],W('讚美神',985,460,.8,5,'red'),['hearts',985,640,1,5]],END)]});
}

START();
