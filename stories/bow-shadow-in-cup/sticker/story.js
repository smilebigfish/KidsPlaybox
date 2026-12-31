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
const ho=(k,b,x,o={})=>C('hs',k,b,Math.min(x,1150),{s:.82,...o}),gu=(k,b,x,o={})=>C('ww',k,b,Math.max(x,818),{s:.82,snd:[['tweet',[.3,.8],600]],...o});
const th=(n,x,o={})=>T(n,x,{y:975,s:.72,ts:1.2,a:{p:[n+'.b',n],sp:1},f:{p:[n+'.b',n],sp:4,w:[.3,4.8]},snd:[['note',[.3,.8,1.3],523]],...o});
const cp=(x,o={})=>th('cup',x,{snd:[['blip',[.4,1.2]]],...o}),sc=(x,o={})=>th('snakecup',x,{f:{p:['snakecup.b','snakecup'],sp:5,w:[.3,5],wig:[3,.3,4.6]},snd:[['wood',[.3,.6,.9,1.2],900]],...o});
const pt=(x,o={})=>th('pot',x,{s:.7,f:{p:['pot.b','pot'],sp:1,w:[.3,4],wig:[10,.3,3.6]},snd:[['blip',[.6,.9,1.2,1.5,1.8]]],...o});
const bw=(x,o={})=>th('bow',x,{y:640,s:.8,f:{p:['bow.b','bow'],sp:6,w:[.3,3]},snd:[['note',[.4,.9],196],['note',[1.4],262]],...o});
const sk=(x,o={})=>th('sick',x,{y:975,s:.86,ts:1.05,a:{p:['sick.b','sick'],sp:.6},f:{p:['sick.b','sick'],sp:2,w:[.4,4.8],wig:[3,.4,4.4]},snd:[['note',[.4],262],['note',[1.2],233]],...o});
const tk=(x,y,o={})=>th('think',x,{y,s:.8,a:{p:['think.b','think'],sp:1.2,hop:[1,14]},f:{p:['think.b','think'],sp:5,w:[.3,5]},snd:[['wood',[.3,.7,1.1,1.5],700]],...o});
KIT({side:'#8a4a3a',tray:'#f8ead4',seek:['cake','cake.w',.66],pages:[
P(1315,{host:ho('wave','wave2',1150),guest:gu('joy','stand',800),pot:pt(975),bird:bird(800,430)},[W('歡迎！',1140,470,.5,3.6,'red'),['hearts',975,640,1.4,5]]),
P(700,{pot:pt(775,{s:.62,f:{p:['pot.b','pot'],sp:1,w:[.3,4],kf:[[0,0,0],[1.2,60,-70],[3,60,-70],[4.2,0,0]]}}),cup:cp(975),host:ho('point','stand',1180),guest:gu('clap','stand',850,{y:872,s:.56})},[W('好香喔',975,470,.8,4.6,'gold'),['notes',975,720,1,4.6]]),
P(1315,{snakecup:sc(975),guest:gu('oh','stand',790,{f:{p:['ww.oh','ww.joy'],sp:4,w:[.3,3.6],hop:[4,60,.3,2.4]},snd:[['hey',[.3],800],['hey',[.9],700]]}),host:ho('joy','stand',1160),think:tk(975,520)},[W('有蛇！',820,450,.3,3.4,'red'),['spark',975,840,.3,4,130]],[['hey',[.3],800],['wood',[1,1.3,1.6],900]]),
P(700,{guest:gu('drink','drink2',800,{a:{p:['ww.sad','ww.drink'],sp:.7},f:{p:['ww.drink','ww.drink2'],sp:1.6,w:[.3,5]},snd:[['blip',[.6,1.2,1.8,2.4]]]}),host:ho('wave','stand',1160),snakecup:sc(975,{s:.66}),bfly:bfly()},[W('咕嚕…',820,460,.6,4,'blue'),['drops',800,640,2,4.6]]),
P(1315,{sick:sk(985),think:tk(800,500),cup:cp(1240,{s:.5}),frog:frog(720,{y:995,s:.46})},[W('肚子痛',1100,560,.5,4,'blue'),['notes',800,620,.5,4]],[['note',[.3],233],['note',[1],208],['note',[1.7],196]]),
P(700,{host:ho('point','think',1190),sick:sk(850),pot:pt(1040,{s:.54,y:990}),bird:bird()},[W('你怎麼了？',1110,460,.5,4,'red'),['hearts',960,700,1.6,5]]),
P(700,{sick:sk(850,{f:{p:['sick.b','sick'],sp:5,w:[.3,4.8]}}),host:ho('think','stand',1180),think:tk(975,480),bfly:bfly(1250,430)},[W('有蛇…',820,620,.5,3.4,'blue'),W('哪來的蛇？',1150,480,2.4,5,'gold')]),
P(1315,{bow:bw(1210),host:ho('oh','think',815,{f:{p:['hs.oh','hs.think'],sp:1,w:[.4,4.8]}}),cup:cp(1030),bird:bird(800,430)},[W('咦？',830,480,.6,3.8,'red'),['spark',1190,520,.8,4.4,120]]),
P(700,{bow:bw(1190),snakecup:sc(1000,{s:.8}),host:ho('joy2','joy',815,{f:{p:['hs.joy','hs.joy2'],sp:5,w:[.3,4.8],hop:[5,34,.3,4]}}),bfly:bfly(800,430)},[W('是影子！',975,450,.5,4.4,'red'),['spark',1190,520,.3,3,110],['dust',1090,720,1,3]]),
P(700,{host:ho('wave','wave2',1150),guest:gu('think','stand',800,{f:{p:['ww.think','ww.sad'],sp:1,w:[.4,5],kf:[[0,-40,0],[2.6,20,0],[5,0,0]]}}),bird:bird(),frog:frog(975,{y:992,s:.46})},[W('再來坐！',1140,470,.5,3.8,'gold'),['dust',800,970,.4,3]]),
P(1315,{bow:bw(1220,{f:{p:['bow.b','bow'],sp:3,w:[.3,5],kf:[[0,0,0],[2,40,260],[4,40,260],[5,0,0]]}}),cup:cp(975,{s:.8}),guest:gu('oh','think',800,{f:{p:['ww.think','ww.oh'],sp:.4,w:[2.4,5]}}),host:ho('point','stand',1110)},[W('蛇不見了！',830,450,2.4,5,'red'),['spark',975,840,2.4,5,130]]),
P(700,{guest:gu('joy','joy2',800,{f:{p:['ww.joy','ww.joy2'],sp:5,w:[.3,4.8],hop:[5,30,.3,4.4]},snd:[['win',[.4]]]}),host:ho('clap','stand',1160),cup:cp(975),bfly:bfly(1230,400)},[['confetti',.3,5.8],W('病好了！',975,450,.8,5,'red'),['hearts',975,640,1.4,5]],END)]});
}

START();
