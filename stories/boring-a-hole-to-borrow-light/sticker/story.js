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
const kh=(k,b,x,o={})=>C('kh',k,b,x,{s:.55,...o}),aunt=(k,b,x,o={})=>C('aunt',k,b,x,{s:.55,...o}),wen=(k,b,x,o={})=>C('wen',k,b,x,{s:.57,...o});
const read=(x,o={})=>kh('read','read2',x,{f:{p:['kh.read2','kh.read'],sp:1.4,w:[.4,4.8]},snd:[['note',[.4,1.6],523]],...o});
const book=(x,o={})=>T('book',x,{y:975,s:.66,ts:1.3,f:{p:['book.b','book'],sp:3,w:[.3,5]},snd:[['puff',[.3,1,1.7]]],...o});
const lamp=(x,o={})=>T('lamp',x,{y:978,s:.72,ts:1.15,f:{p:['lamp.b','lamp'],sp:5,w:[.3,5]},snd:[['bell',[.4]]],...o});
const off=(x,o={})=>Q('lamp0',x,{y:978,s:.72,ts:1.15,a:{wig:[6]},f:{wig:[5,.3,3]},snd:[['wood',[.3,.8],240]],...o});
const hole=(x,o={})=>Q('hole',x,{y:850,s:.72,ts:1.2,a:{p:['hole.b','hole'],sp:3},f:{p:['hole.b','hole'],sp:3,w:[.3,5.2]},snd:[['bell',[.4,1.4]]],...o});
const air=(p,a,dec)=>Object.assign(p,{air:a,dec});const SKY=[['cloud',720,220,.65],['cloud',1270,210,.6],['bfly',1000,450,.42]];
KIT({side:'#7a5a34',tray:'#e8f0f4',pages:[
air(P(1325,{kh:kh('wave','wave2',800),book:book(1000),bird:bird(1190,430),sun:sun(1230,250,{s:.7})},[W('我愛看書！',850,470,.5,3.5,'red')]),[['cloud',720,220,.65],['cloud',980,200,.55],['bfly',1000,450,.42]]),
air(P(1330,{kh:kh('sad','sad2',780,{f:{p:['kh.sad2','kh.sad'],sp:1,w:[.4,4.8]},snd:[['hey',[.4],200]]}),book:book(975),off:off(1110),cat:cat(1260,{s:.4})},[W('好黑呀…',880,500,.5,3,'blue'),W('看不到字',1110,660,2.4,5,'blue')])),
air(P(1330,{kh:read(800),cloud:Q('cloud',1200,{y:330,s:.95,ts:1.1,a:{hop:[1,30]},f:{kf:[[0,0,0],[1.8,-170,-30],[3.8,-170,-30],[5.2,0,0]]},snd:[['puff',[.3,1.8]]]}),cat:cat(1130,{s:.42})},[W('借一點月光',850,470,.4,1.8,'gold'),W('雲來了！',1060,520,2,4.4,'blue')])),
air(P(700,{kh:kh('oh','point',900,{f:{p:['kh.point','kh.point2'],sp:1.4,w:[.4,4.8]},snd:[['hey',[.4],520]]}),crack:Q('crack',1150,{y:850,s:.85,ts:1.3,a:{wig:[4]},f:{wig:[3,.3,5]},snd:[['bell',[.4,1.2,2]]]}),cat:cat(1290,{s:.38})},[W('有亮光！',1100,520,.6,4.6,'gold'),['spark',1150,760,.5,5,100]])),
air(P(1330,{kh:kh('bow','stand',830,{f:{p:['kh.bow','kh.stand'],sp:1.2,w:[.3,4.8]}}),aunt:aunt('wave','wave2',1060),lamp:lamp(1230,{s:.66})},[W('可以借光嗎？',850,480,.4,2.8,'blue'),W('好呀！',1080,520,2.8,5,'red'),['hearts',950,640,3,5]]),SKY),
air(P(700,{kh:kh('pointx','pointx',800,{img:'kh.point',a:{p:['kh.point2','kh.point'],sp:4},f:{p:['kh.point2','kh.point'],sp:5,w:[.3,3.6],kf:[[0,0,0],[.3,30,0],[3.6,30,0],[4.4,0,0]]},snd:[['wood',[.5,1.1,1.7,2.3,2.9],320]]}),aunt:aunt('clap','stand',980,{s:.5,f:{p:['aunt.clap','aunt.stand'],sp:2,w:[3,5]}}),hole:hole(1210)},[W('叩、叩、叩',930,500,.5,3.2,'gold'),W('亮了！',1210,620,3.2,5.2,'red'),['dust',1180,860,.5,3]])),
air(P(700,{kh:read(850,{s:.6}),hole:hole(1210),book:book(1055,{s:.56}),cat:cat(1310,{s:.34,y:992})},[W('看得見了！',900,470,.5,3.4,'red'),['notes',850,620,1,5]])),
air(P(700,{kh:kh('think','sad',800,{f:{seq:[[0,'kh.think'],[2.4,'kh.sad'],[3.6,'kh.think']],end:5}}),book:book(1000,{s:.6}),bk2:Q('book',1180,{y:972,s:.56,ts:1.35,a:{hop:[2,30]},f:{p:['book.b','book'],sp:4,w:[.3,4]},snd:[['puff',[.3,.9]]]}),bird:bird(1190,420)},[W('都看完了',820,480,.5,2.6,'blue'),W('還想看！',830,500,2.8,5,'red')])),
air(P(1340,{kh:WK('kh',800,{s:.55}),wen:wen('wave','wave2',1070),book:book(1250,{s:.56})},[W('我幫您做事',830,480,.4,2.6,'blue'),W('好多書呀！',1180,560,2.8,5,'red')]),SKY),
air(P(700,{wen:wen('think','point',1110,{f:{p:['wen.point','wen.think'],sp:.8,w:[.3,4.8]}}),kh:kh('bow','hold',850,{f:{seq:[[0,'kh.bow'],[2.4,'kh.hold2'],[3.2,'kh.bow']],end:5}}),book:book(990,{y:770,s:.46,ts:1.5})},[W('為什麼不要錢？',1120,480,.4,2.4,'blue'),W('我想讀您的書',850,500,2.6,5,'red')])),
air(P(1345,{wen:wen('clap','joy',1080,{f:{p:['wen.joy','wen.clap'],sp:2,w:[.3,4.8]},snd:[['laugh',[.6]]]}),kh:JP('kh',820,{s:.55}),book:book(965,{y:770,s:.46,ts:1.5}),lamp:lamp(1250,{s:.66})},[W('書都借你！',1080,470,.4,2.8,'red'),W('謝謝您！',820,480,2.8,5,'gold'),['hearts',950,640,2.6,5],['confetti',2.4,5.4]],END)),
air(P(700,{kh:read(790,{s:.57}),aunt:aunt('wave2','wave',955,{s:.5}),wen:wen('clap','stand',1110,{s:.53}),lamp:lamp(1260,{s:.68})},[W('一起看書',950,460,.6,3.6,'gold'),['hearts',900,620,1.5,5],['notes',1100,620,2,5]],END))]});
}

START();
