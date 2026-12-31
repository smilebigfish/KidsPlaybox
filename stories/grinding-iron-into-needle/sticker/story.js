{
const Q=(img,x,o={})=>({img,x,...o});
const kid=(k,b,x,o={})=>Q('kd.'+k,x,{y:945,s:.47,a:{p:['kd.'+b,'kd.'+k],sp:2.2},f:{p:['kd.'+b,'kd.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],587]],...o});
const gran=(k,b,x,o={})=>Q('gr.'+k,x,{y:942,s:.55,a:{p:['gr.'+b,'gr.'+k],sp:2},f:{p:['gr.'+b,'gr.'+k],sp:2,w:[.4,4.8]},snd:[['note',[.3],294]],...o});
const SCRAPE=[['wood',[.3,.8,1.3,1.8,2.3,2.8,3.3],300]];
const grind=(x,o={})=>gran('grind','grind2',x,{a:{p:['gr.grind2','gr.grind'],sp:3},f:{p:['gr.grind2','gr.grind'],sp:5,w:[.3,5]},snd:SCRAPE,...o});
const thing=(k,x,o={})=>Q(k,x,{y:975,s:.55,ts:1.2,a:{p:[k+'.w',k],sp:3,wig:[4]},f:{p:[k+'.w',k],sp:3,w:[.3,5],hop:[2,20,.3,2]},snd:[['note',[.3,.7],1318]],...o});
const books=(x,o={})=>thing('books',x,{s:.6,a:{p:['books.w','books'],sp:2},snd:[['wood',[.3,.6],420]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:962,s:.5,ts:1.3,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const duck=(x,o={})=>Q('duck',x,{y:862,s:.62,ts:1.3,a:{p:['duck.f','duck'],hop:[2,20]},f:{p:['duck.f','duck'],w:[.5,4.6],kf:[[0,0,0],[1.6,60,-6],[3.2,-10,4],[4.8,0,0]]},snd:[['blip',[.3,.7]]],...o});
const fish=(x,o={})=>Q('fish',x,{y:870,s:.6,ts:1.4,a:{p:['fish.j'],w:[.2,1.6],kf:[[0,0,0],[.7,20,-120,1,-20],[1.4,40,-10,1,20],[2,0,0]]},f:{p:['fish.j','fish'],sp:2,w:[1,4.4],hop:[3,90,1,4.2]},snd:[['blip',[.3,1.3]]],...o});
const frog=(x,o={})=>Q('frog',x,{y:968,s:.56,ts:1.4,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
KIT({side:'#7a9a68',tray:'#e4ecd0',seek:['mark','mark.w',.66],pages:[
// 1 書房
{bg:'bg.1',sk:[1310,975],FT:5.8,
 st:{abai:kid('read','read2',1000),books:books(760),bird:bird(800,300,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,160,-30],[2.8,80,-90],[4,-20,-20],[5.2,0,0]]}}),cat:cat(1215)},
 snd:[['note',[.5],523],['note',[1.5],494]],fx:[['word','哈～啊',1000,480,2.4,5,'blue'],['notes',800,330,.5,3]]},
// 2 不想讀了
{bg:'bg.2',sk:[1310,975],FT:5.8,
 st:{abai:kid('sad','sad2',1000,{a:{p:['kd.sad2','kd.sad'],sp:1.4},f:{seq:[[0,'kd.sad'],[1.2,'kd.sad2'],[2.6,'kd.walk'],[3,'kd.walk2'],[3.4,'kd.walk'],[3.8,'kd.walk2']],end:5.4,kf:[[0,0,0],[2.6,0,0],[4.4,120,0],[5.4,0,0]]},snd:[['note',[.3],330],['note',[1.2],262]]}),books:books(760),bfly:bfly(800,300),cat:cat(1215)},
 snd:[['tweet',[.6],900]],fx:[['word','不讀了！',1000,480,.4,3.4,'red'],['dust',1080,940,2.6,4.6]]},
// 3 溪邊
{bg:'bg.3',sk:[700,985],FT:6,air:[['cloud',900,160,.55]],
 st:{abai:kid('walk','walk2',990,{a:{p:['kd.walk2','kd.walk'],sp:2.4},f:{p:['kd.walk2','kd.walk'],sp:4,w:[.3,4.8],kf:[[0,0,0],[1.4,90,0],[3,-80,0],[4.6,0,0]]},snd:[['wood',[.3,.8,1.3,1.8],220]]}),duck:duck(760),fish:fish(1240),crab:Q('crab',1225,{y:978,s:.5,ts:1.4,a:{p:['crab.w','crab'],sp:4,wig:[8]},f:{p:['crab.w','crab'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-60,0],[3.2,30,0],[4.6,0,0]]},snd:[['wood',[.3,.6,.9],520]]})},
 snd:[['wood',[.3,.8,1.3,1.8],220],['wood',[3,3.4,3.8],300]],fx:[['word','沙沙沙…？',1180,500,2.6,5.4,'gold']]},
// 4 磨鐵棒
{bg:'bg.4',sk:[700,985],FT:6,
 st:{gran:grind(1185),abai:kid('oh','stand',935),rod:thing('rod',790,{s:.6}),frog:frog(1285,{y:985,s:.46})},
 snd:SCRAPE,fx:[['word','沙沙沙',1150,520,.3,4.6,'gold'],['spark',1210,880,.4,4.6,70],['word','哇！',935,500,1.4,4,'blue']]},
// 5 問一問
{bg:'bg.5',sk:[1310,985],FT:5.8,
 st:{abai:kid('think','stand',940),gran:gran('clap','stand',1180),rod:thing('rod',775,{s:.55}),bird:bird(790,480)},
 snd:[['note',[.4],587],['note',[.9],659],['note',[2.4],294]],fx:[['word','磨什麼呀？',940,500,.4,3,'gold'],['word','你猜猜～',1180,480,2.6,5.4,'blue']]},
// 6 要磨成針
{bg:'bg.6',sk:[700,985],FT:6,
 st:{gran:gran('show','stand',1185),abai:kid('joy','oh',945,{a:{p:['kd.oh','kd.stand'],sp:2,hop:[1,30]},f:{p:['kd.oh','kd.joy'],sp:2.4,w:[1.4,4.8],hop:[3,30,1.4,3.4]},snd:[['hey',[1.4],600]]}),needle:thing('needle',760,{s:.6,y:900}),turtle:Q('turtle',1270,{y:988,s:.62,ts:1.4,a:{p:['turtle.w','turtle'],sp:2.4,hop:[2,14]},f:{p:['turtle.w','turtle'],sp:2,w:[.6,4.8]},snd:[['wood',[.3],300]]})},
 snd:[['note',[.4],784],['note',[.8],1046]],fx:[['word','磨成一根針！',1180,450,.4,3.6,'gold'],['word','針？！',945,520,1.6,4.6,'red'],['spark',760,800,.4,4.6,90]]},
// 7 磨得成嗎
{bg:'bg.7',sk:[700,985],FT:6,
 st:{abai:kid('think','sad',935,{f:{p:['kd.think','kd.stand'],sp:1.6,w:[.4,4.8]}}),gran:grind(1185,{f:{seq:[[0,'gr.stand'],[1.8,'gr.clap'],[3,'gr.grind'],[3.4,'gr.grind2'],[3.8,'gr.grind'],[4.2,'gr.grind2']],end:5.4}}),rod:thing('rod',785,{s:.56}),fish:fish(760,{y:852,s:.5})},
 snd:[['note',[.4],494],['note',[1.8],523],['wood',[3,3.5,4,4.5],300]],fx:[['word','要磨到何時？',935,500,.4,2.6,'blue'],['word','天天磨！',1180,490,2.8,5.4,'gold']]},
// 8 一天天磨
{bg:'bg.8',sk:[700,985],FT:6,
 st:{gran:grind(1185),thin:thing('thin',785,{s:.6}),sun:Q('sun',1190,{y:330,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]]}),abai:kid('think','stand',945,{y:965,s:.43})},
 snd:SCRAPE,fx:[['word','一天、兩天、三天…',1000,500,.5,4.8,'gold'],['spark',785,900,1,4.8,80]]},
// 9 想明白了
{bg:'bg.9',sk:[700,985],FT:6,
 st:{abai:kid('joy','clap',950,{a:{p:['kd.clap','kd.joy'],sp:4,hop:[2,40]},f:{seq:[[0,'kd.think'],[1.4,'kd.oh'],[2.4,'kd.clap'],[2.7,'kd.joy'],[3,'kd.clap'],[3.3,'kd.joy']],end:5.4,hop:[3,30,2.4,4.6]}}),gran:gran('clap','wave',1185),books:books(765),frog:frog(1280,{y:985,s:.46})},
 snd:[['note',[1.4],784],['note',[1.8],1046]],fx:[['word','慢慢來就行！',950,480,1.4,4.8,'gold'],['spark',950,640,1.4,4.6,120]]},
// 10 回去讀書
{bg:'bg.10',sk:[1310,975],FT:5.8,
 st:{abai:kid('read','read2',1000),books:books(760),cat:cat(1215),bird:bird(800,300,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,160,-30],[2.8,80,-90],[4,-20,-20],[5.2,0,0]]}})},
 snd:[['note',[.5],523],['note',[1],587],['note',[1.5],659]],fx:[['word','今天讀一頁',1000,480,.5,4,'gold']]},
// 11 越讀越好
{bg:'bg.11',sk:[1310,975],FT:5.8,
 st:{abai:kid('joy','joy2',1000,{a:{p:['kd.joy2','kd.joy'],sp:4,hop:[2,40]},f:{p:['kd.joy2','kd.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]]}),books:books(760,{f:{p:['books.w','books'],sp:3,w:[.3,5],hop:[4,30,.3,4]}}),bfly:bfly(800,300),cat:cat(1215,{f:{hop:[5,40,.3,4.6],wig:[10,.3,4.8]}})},
 snd:[['win',[.5]]],fx:[['word','我懂了好多！',1000,470,.4,4.4,'red'],['confetti',.5,4.4]]},
// 12 磨成針了
{bg:'bg.12',sk:[700,985],FT:6.2,
 st:{gran:gran('show','clap',1185),abai:kid('joy','wave',945,{a:{p:['kd.wave','kd.joy'],sp:3,hop:[2,36]}}),needle:thing('needle',760,{s:.6,y:900}),duck:duck(1290,{y:990,s:.48})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.3,5.8],['word','磨成了！',1000,460,.6,4.8,'red'],['spark',1215,700,.6,5,90]]}]});
}

START();
