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
const cw=(a,b,x,o={},pre='cw_c.')=>Q(pre+a,x,{y:975,s:.66,ts:1.15,a:{p:[pre+b,pre+a],sp:.9,hop:[1,10]},f:{p:[pre+b,pre+a],sp:3,w:[.3,4.8],hop:[3,30,.3,3.4]},snd:[['hey',[.4],330],['hey',[1.2],300]],...o});
const cr=(a,b,x,o)=>cw(a,b,x,o),fr=(a,b,x,o)=>cw(a,b,x,o,'rcw.'),jk=(a,b,x,o={})=>cw(a,b,x,{s:.64,...o},'jk.'),rj=(a,b,x,o={})=>cw(a,b,x,{s:.64,...o},'rjk.');
const pc=(a,b,x,o={},pre='rpc.')=>Q(pre+a,x,{y:980,s:.62,ts:1.15,a:{p:[pre+b,pre+a],sp:.8},f:{p:[pre+b,pre+a],sp:2,w:[.4,4.8],hop:[2,20,.4,3]},snd:[['note',[.3],659],['note',[.7],784]],...o});
const pl=(x,o={})=>T('plume',x,{y:975,s:.66,ts:1.4,a:{p:['plume.b','plume'],sp:1.4,hop:[1,14]},f:{p:['plume.b','plume'],sp:4,w:[.3,5],kf:[[0,0,0],[1.2,-40,-120],[2.4,-90,-40],[4,0,0]]},snd:[['note',[.4,1.2,2],1175]],...o});
const pls=(x,o={})=>T('plumes',x,{y:975,s:.66,ts:1.3,a:{p:['plumes.b','plumes'],sp:1.2},f:{p:['plumes.b','plumes'],sp:5,w:[.3,5],hop:[4,30,.3,4]},snd:[['note',[.4,1,1.6],988]],...o});
const fsh=(x,o={})=>A('fish','fish.j',x,{y:990,s:.6,ts:1.5,a:{p:['fish.j','fish'],sp:1.5,hop:[1,36]},f:{p:['fish.j','fish'],sp:3,w:[.3,5],kf:[[0,0,0],[.8,20,-140],[1.6,40,0],[2.6,20,-100],[3.4,0,0]]},snd:[['blip',[.3,1.8]]],...o});
const duck=(x,o={})=>A('duck','duck.f',x,{y:995,s:.6,ts:1.4,a:{p:['duck.f','duck'],sp:1.2,hop:[1,12]},f:{p:['duck.f','duck'],sp:4,w:[.3,4.6],hop:[4,18,.3,3.8]},snd:[['hey',[.4],520],['hey',[1.1],470]],...o});
const berries=(x,o={})=>Q('berry',x,{y:990,s:1.25,ts:1.3,a:{p:['berry','berry.w'],sp:1,hop:[1,10]},f:{p:['berry','berry.w'],sp:6,w:[.3,5],kf:[[0,0,0],[1,70,0],[2.2,-40,0],[3.2,0,0]]},snd:[['note',[.4,1.4],784]],...o});
KIT({side:'#5a6a8a',tray:'#e8ecf4',seek:['berry','berry.w',.66],pages:[
P(1315,{crow:cr('think','stand',890),friend:fr('happy','stand',1180),bfly:bfly(),frog:frog(720,{y:990})},[W('早安！',1180,480,1,4),W('唉…',880,520,2.4,5,'blue')]),
P(700,{pea:pc('stand','happy',1180),crow:cr('wow','stand',815),bird:bird(),bfly:bfly(1230,420)},[W('好漂亮！',830,520,.6,4,'gold'),['spark',1180,800,.4,4,110]]),
P(700,{pea:pc('open','open',1140,{y:978,s:.66,a:{p:['pc.open'],sp:1,hop:[1,8]},f:{p:['pc.open'],sp:1,w:[.3,5],wig:[5,.3,4.8],hop:[2,24,.3,3]}},'pc.'),crow:cr('sad','stand',790,{s:.56}),bird:bird(),frog:frog(940,{y:992,s:.46})},[W('開屏！',1140,460,.4,3.6,'gold'),['spark',1140,780,.4,4.6,170],['confetti',.6,4]],[['win',[.5]],['note',[2],784]]),
P(700,{plumes:pls(1140),crow:cr('cheer','think',830,{f:{p:['cw_c.cheer','cw_c.think'],sp:4,w:[.3,4.6],hop:[4,44,.3,3]}}),bfly:bfly(),bird:bird(775,430)},[W('有了！',830,500,.6,3.6,'red'),['spark',1140,930,.4,4.6,110]]),
P(1315,{jk:jk('happy','stand',950,{f:{p:['jk.cheer','jk.happy'],sp:3,w:[.3,5],hop:[5,40,.3,4.8]},snd:[['win',[.5]]]}),plume:pl(1210),frog:frog(720,{y:990}),bfly:bfly()},[W('變漂亮！',960,450,.5,4,'gold'),['confetti',.4,4.6]]),
P(700,{jk:rj('cheer','happy',1140),fish:fsh(720),duck:duck(850),bird:bird()},[W('好神氣',1130,460,.4,3.6,'gold'),['drops',760,930,.6,3.6],['spark',1140,760,.4,4.6,130]]),
P(700,{jk:jk('happy','stand',845,{f:{p:['jk.happy','jk.stand'],sp:1,w:[.4,5],kf:[[0,0,0],[2.6,-24,0],[4,-24,0],[5,0,0]]},snd:[['hey',[.4],520]]}),friend:fr('sad','stand',1190),bfly:bfly(),frog:frog(1000,{y:992,s:.46})},[W('哼！',810,480,.4,3,'red'),W('咦？',1190,500,2,5,'blue'),['drops',1190,800,2.4,4.6]],[['hey',[.3],500],['note',[2],262]]),
P(700,{jk:jk('stand','happy',985,{s:.54,f:{p:['jk.happy','jk.stand'],sp:3,w:[.3,4.8],kf:[[0,-40,0],[2.4,40,0],[3.6,40,0],[5,0,0]]},snd:[['wood',[.3,.8,1.3,1.8],260]]}),pea:pc('stand','proud',1225,{s:.52}),peb:pc('proud','stand',745,{s:.52},'pc.'),bird:bird()},[W('大家好',985,450,.4,3.6,'blue'),W('嗯？',1225,500,2.4,5)]),
P(1315,{jk:jk('wow','happy',985,{s:.54,f:{p:['jk.wow','jk.cheer'],sp:3,w:[.3,4],hop:[3,40,.3,2.6]},snd:[['hey',[.4,.9],200],['hey',[1.6],170]]}),pea:pc('wow','stand',1225,{s:.52}),peb:pc('wow','proud',745,{s:.52},'pc.'),frog:frog(1262,{y:992,s:.46})},[W('嘎！嘎！',985,440,.3,2.8,'red'),W('是烏鴉！',1180,560,2.2,5,'gold')],[['hey',[.3],190],['note',[2.2],880]]),
P(700,{crow:cr('wow','sad',985,{s:.62,f:{p:['cw_c.wow','cw_c.sad'],sp:2,w:[.4,4.8],wig:[8,.4,3]}}),plumes:pls(760,{s:.6,f:{p:['plumes.b','plumes'],sp:8,w:[.3,5],kf:[[0,120,-60],[1,20,-220],[2.4,-10,-60],[3.4,0,0]]}}),pea:pc('proud','stand',1225,{s:.56}),bfly:bfly()},[W('唉呀！',985,460,.4,3,'red'),['dust',1000,850,.3,2.6],['confetti',.3,2.8]],[['wood',[.3,.8,1.3],300],['note',[2.4],196]]),
P(700,{crow:cr('sad','stand',815,{s:.62,f:{p:['cw_c.sad','cw_c.think'],sp:.8,w:[.4,5]},snd:[['note',[.4],330],['note',[1.2],294]]}),friend:cw('think','stand',1185,{s:.62}),frog:frog(1000,{y:992,s:.46}),bird:bird()},[W('對不起…',830,520,.4,4,'blue'),['drops',850,760,.6,3.6]],[['note',[.3],294],['note',[1],247]]),
P(1315,{crow:cr('happy','cheer',825,{s:.62}),friend:fr('cheer','happy',1180,{s:.62}),berry2:berries(1000),bfly:bfly(1230,420)},[['confetti',.3,5.8],W('歡迎回來',1000,450,.8,5,'red'),['hearts',1000,720,1.4,5]],END)]});
}

START();
