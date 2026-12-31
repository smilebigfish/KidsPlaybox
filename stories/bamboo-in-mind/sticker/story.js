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
const wn=(k,b,x,o={})=>C('hs',k,b,Math.min(x,1150),{s:.86,...o}),kd=(k,b,x,o={})=>C('kd',k,b,x,{s:.72,snd:[['tweet',[.3,.8],760]],...o});
const th=(n,x,o={})=>T(n,x,{y:975,s:.8,ts:1.2,a:{p:[n+'.b',n],sp:1},f:{p:[n+'.b',n],sp:4,w:[.3,4.8]},snd:[['wood',[.3,.8,1.3],420]],...o});
const sk=(x,o={})=>th('stalk',x,{s:1,f:{p:['stalk.b','stalk'],sp:3,w:[.3,4.8]},snd:[['note',[.3,.9,1.5],587]],...o}),sh=(x,o={})=>th('shoot',x,{s:.9,f:{p:['shoot.b','shoot'],sp:2,w:[.3,5],hop:[2,20,.3,2.4]},snd:[['note',[.4],392],['note',[.9],523],['note',[1.4],659]],...o});
const fsh=(x,o={})=>A('duck','duck.f',x,{y:978,s:.6,ts:1.4,a:{p:['duck.f','duck'],sp:1.2,hop:[1,12]},f:{p:['duck.f','duck'],sp:4,w:[.3,4.6],hop:[4,18,.3,3.8]},snd:[['hey',[.4],520],['hey',[1.1],470]],...o});
KIT({side:'#3a7a5a',tray:'#e4f2e4',seek:['seal','seal.w',.66],pages:[
P(1315,{wen:wn('joy','stand',1150),stalk:sk(800),bird:bird(),bfly:bfly()},[W('好綠的竹',975,450,.4,4,'gold'),['notes',800,620,.4,4]],[['note',[.3],523],['note',[.7],659],['note',[1.1],784]]),
P(700,{shoot:sh(820),wen:wn('oh','stand',1160),frog:frog(985,{y:992,s:.46}),bird:bird()},[W('冒出來！',830,620,.4,4,'red'),['dust',820,960,.3,3],['spark',820,840,1,4.4,110]]),
P(1315,{stalk:sk(800),wen:wn('point','stand',1170),bfly:bfly(),duck:fsh(985)},[W('沙沙沙',800,480,.3,4.4,'blue'),['notes',820,620,.3,4.6]]),
P(700,{wen:wn('oh','think',1200),stalk:sk(765,{f:{p:['stalk.b','stalk'],sp:1.4,w:[.3,5],wig:[5,.3,4.6]},snd:[['blip',[.3,.7,1.1,1.5]]]}),frog:frog(1090,{y:998,s:.4}),kid:kd('wave','wave2',955,{y:978,f:{p:['kd.wave2','kd.wave'],sp:4,w:[.3,4.8],kf:[[0,-60,0],[1.6,0,0],[5,0,0]]}})},[W('下雨啦',975,450,.3,3.4,'blue'),['drops',800,640,.3,5],['drops',1150,560,.6,5]],[['blip',[.2,.6,1,1.4]],['note',[2.4],523]]),
P(700,{wen:wn('hold','hold2',1180,{f:{p:['hs.hold2','hs.hold'],sp:4,w:[.3,4.6],wig:[3,.3,4.4]}}),stalk:sk(780,{f:{p:['stalk.b','stalk'],sp:6,w:[.3,2],wig:[5,.3,1.8]}}),kid:kd('clap','stand',975,{y:978,f:{p:['kd.clap','kd.stand'],sp:5,w:[.3,4.8],hop:[6,26,.3,4.8]}}),bird:bird()},[W('好冷喔',975,450,.4,3.8,'blue'),['dust',800,700,1.6,3.6]]),
P(1315,{wen:wn('think','stand',975,{a:{p:['hs.stand','hs.think'],sp:.4},f:{p:['hs.think','hs.joy'],sp:.4,w:[2.4,5]},snd:[['note',[.5],262],['note',[1.3],330],['note',[2.6],523]]}),stalk:sk(765,{s:.9}),shoot:sh(1215,{s:.8}),bird:bird()},[W('記住了',975,470,2.4,5,'gold'),['spark',975,620,1.6,4.8,150]]),
P(700,{kid:kd('think','sad',775,{f:{p:['kd.think','kd.sad'],sp:1.4,w:[.3,5]},snd:[['note',[.3],330],['note',[1],294]]}),half:th('half',975,{f:{p:['half.b','half'],sp:3,w:[.3,4.2]}}),wen:wn('wave','stand',1180,{f:{p:['hs.wave','hs.wave2'],sp:4,w:[.3,3.6]}}),frog:frog(1110,{y:998,s:.4})},[W('不像…',780,520,.4,3,'blue'),W('一節一節',975,480,2.4,5.2,'red')]),
P(1315,{wen:wn('point','think',1180,{f:{p:['hs.point','hs.think'],sp:1,w:[.3,4.8]}}),kid:kd('oh','stand',790),stalk:sk(985,{s:.9}),bfly:bfly()},[W('長在心裡',1150,450,.5,3.4,'red'),W('喔！',790,620,2.6,5,'blue'),['hearts',1110,760,1,4]]),
P(700,{kid:kd('point','stand',955),stalk:sk(765),shoot:sh(1190),wen:wn('joy','stand',1075,{y:878,s:.55})},[W('仔細看',960,500,.4,4,'gold'),['spark',800,760,.6,4.4,130]]),
P(1315,{wen:wn('draw','draw2',1180,{a:{p:['hs.stand','hs.draw'],sp:.7},f:{p:['hs.draw','hs.draw2'],sp:4,w:[.3,4.8]},snd:[['wood',[.3,.6,.9,1.2,1.5,1.8],240]]}),blank:th('blank',830),inkstone:th('inkstone',1030,{y:985,s:.7}),kid:kd('oh','stand',762,{y:872,s:.5})},[W('下筆囉！',975,450,.4,3.8,'red'),['dust',1100,880,.6,3]]),
P(700,{paint:th('paint',975,{s:1,f:{p:['paint.b','paint'],sp:4,w:[.3,5]},snd:[['win',[.4]]]}),wen:wn('joy2','stand',1150,{s:.8}),kid:kd('clap','stand',750,{f:{p:['kd.clap','kd.joy'],sp:5,w:[.3,4.8],hop:[5,26,.3,4]}}),bird:bird()},[W('好像真的！',975,470,.5,4.4,'gold'),['confetti',.5,4.8]]),
P(1315,{paint:th('paint',975,{s:.9}),kid:kd('joy','stand',800,{f:{p:['kd.joy','kd.joy2'],sp:4,w:[.3,5],hop:[5,34,.3,4.6]}}),wen:wn('joy','stand',1220,{s:.8}),bfly:bfly(1230,400)},[['confetti',.3,5.8],W('胸有成竹',975,460,.8,5,'red'),['hearts',975,700,1.4,5]],END)]});
}

START();
