{
const Q=(img,x,o={})=>({img,x,...o});
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:w==='kg'||w==='nk'?.56:.52,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],{ng:392,kg:262,nk:294,ya:523}[w]]],...o});
const ng=(k,b,x,o={})=>man('ng',k,b,x,o),kg=(k,b,x,o={})=>man('kg',k,b,x,o),nk=(k,b,x,o={})=>man('nk',k,b,x,o),ya=(k,b,x,o={})=>man('ya',k,b,x,o);
const TUNE=[['tweet',[.3],523],['note',[.3,.9,1.5,2.1],392],['note',[.6,1.2,1.8,2.4],523],['note',[3,3.6],659]];
const playing=(x,o={})=>ya('play','play2',x,{a:{p:['ya.play2','ya.play'],sp:2},f:{p:['ya.play2','ya.play'],sp:4,w:[.3,5]},snd:TUNE,...o});
const band=(x,o={})=>Q('band',x,{y:958,s:.78,ts:1,a:{p:['band.b','band'],sp:2},f:{p:['band.b','band'],sp:4,w:[.3,5],hop:[2,12,.3,4.6]},snd:TUNE,...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.42,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:992,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.6,ts:1.2,a:{p:[k+'.w',k],sp:2.4},f:{p:[k+'.w',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const yu=(x,o={})=>thing('yu',x,{s:.7,snd:[['note',[.3,.7],587]],...o}),bag=(x,o={})=>thing('bag',x,{s:.7,snd:[['note',[.3,.5,.7],1318]],...o}),pack=(x,o={})=>thing('pack',x,{s:.62,...o});
const CLAP=[['wood',[.3,.55,.8,1.05],500]];
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
KIT({side:'#a86a48',tray:'#f4dcc0',seek:['jade','jade.w',.66],pages:[
// 1
{bg:'bg.1',sk:[1315,985],FT:5.8,
 st:{king:kg('clap','stand',1190,{f:{p:['kg.clap','kg.joy'],sp:2,w:[.4,4.8]}}),band:band(945),yu:yu(725,{y:990,s:.55}),bird:bird(790,440)},
 snd:TUNE,fx:[['word','嗚嘟嘟～',945,620,.4,4.4,'gold'],['notes',945,700,.3,4.8],['word','好聽！',1190,500,2.4,5,'red']]},
// 2
{bg:'bg.2',sk:[1315,985],FT:5.8,air:[['cloud',900,160,.55]],
 st:{nan:ng('think','stand',980),bag:bag(775),frog:frog(1265),bfly:bfly(1200,460)},
 snd:[['note',[1],392],['note',[1.6],440]],fx:[['word','好想要錢',980,500,.6,4,'blue'],['spark',775,880,.5,4,80]]},
// 3
{bg:'bg.3',sk:[700,985],FT:5.8,
 st:{nan:ng('bow','joy',950,{f:{seq:[[0,'ng.stand'],[1,'ng.joy'],[2.4,'ng.bow'],[4,'ng.joy']],end:5.4},a:{p:['ng.stand','ng.bow'],sp:1.4}}),king:kg('wave','stand',1190),yu:yu(775),cat:cat(725,{y:998,s:.36})},
 snd:[['note',[1],523],['note',[3],262]],fx:[['word','我很會吹！',950,500,.6,2.8,'red'],['word','好，加入！',1190,480,2.8,5.4,'gold']]},
// 4
{bg:'bg.4',sk:[1315,985],FT:6,
 st:{nan:ng('fake','play2',1200,{a:{p:['ng.play2','ng.fake'],sp:2},f:{p:['ng.play2','ng.fake'],sp:4,w:[.3,5]},snd:[['wood',[.8],140]]}),band:band(945),bird:bird(790,440),cat:cat(725)},
 snd:TUNE,fx:[['notes',945,700,.3,4.8],['word','（沒聲音）',1195,500,1.6,5,'blue']]},
// 5
{bg:'bg.5',sk:[1315,985],FT:5.8,
 st:{nan:ng('hold2','hold',950,{a:{p:['ng.hold','ng.hold2'],sp:2,hop:[2,20]}}),king:kg('wave','wave2',1190),bag:bag(770),frog:frog(725,{y:988,s:.46})},
 snd:[['note',[.5,.7,.9],1318],['note',[2,2.2,2.4],1568]],fx:[['word','大家都有賞',1190,480,.4,3.4,'gold'],['word','嘻嘻',950,520,2.2,5,'blue'],['spark',770,860,.5,4.8,90]]},
// 6
{bg:'bg.6',sk:[1315,985],FT:5.8,
 st:{nan:ng('joy','joy2',945,{a:{p:['ng.joy2','ng.joy'],sp:3,hop:[2,30]},f:{p:['ng.joy2','ng.joy'],sp:4,w:[.3,5],hop:[5,22,.3,4.8]},snd:[['laugh',[.3]]]}),player:ya('think','stand',1185),yu:yu(770,{a:{p:['yu.w','yu'],sp:1,wig:[6]}}),bird:bird(790,440)},
 snd:[['laugh',[.4,2]],['note',[3.4],294]],fx:[['word','哈哈！',945,500,.4,3,'red'],['word','不練習嗎？',1185,500,2.4,5.2,'blue']]},
// 7
{bg:'bg.7',sk:[1315,985],FT:6,
 st:{newking:nk('point','stand',1190),nan:ng('oh','stand',960,{a:{p:['ng.stand','ng.oh'],sp:2,hop:[1,30]},f:{p:['ng.oh','ng.sad'],sp:1.4,w:[1.2,5],hop:[1,60,1.2,1.9]},snd:[['hey',[1.2],600]]}),band:band(800,{s:.6,y:975,f:{p:['band.b','band'],sp:2,w:[.3,3]},snd:[['wood',[.4,.8,1.2],300]]}),cat:cat(1285,{y:998,s:.4})},
 snd:[['note',[.3],392],['note',[.6],523],['hey',[1.3],600]],fx:[['word','一個一個吹！',1190,480,.3,3.4,'gold'],['word','什麼？！',960,500,1.3,4.6,'red']]},
// 8
{bg:'bg.8',sk:[1315,985],FT:6,
 st:{player:playing(960),newking:nk('clap','joy',1190,{f:{p:['nk.clap','nk.joy'],sp:2,w:[2.4,5]},snd:CLAP}),nan:ng('ears','sad',770,{a:{p:['ng.sad','ng.ears'],sp:1.2},f:{p:['ng.ears','ng.sad'],sp:6,w:[.3,5],wig:[4,.3,5]}}),bird:bird(790,440)},
 snd:TUNE.concat([['wood',[4.2,4.4,4.6,4.8],500]]),fx:[['notes',960,640,.3,4],['word','好聽！',1190,480,2.6,5.2,'gold'],['drops',770,640,.6,4.6]]},
// 9
{bg:'bg.9',sk:[1315,985],FT:6,
 st:{nan:ng('fake','play2',955,{a:{p:['ng.fake','ng.play2'],sp:1.2},f:{p:['ng.play2','ng.fake'],sp:6,w:[.3,3.6],wig:[5,.3,3.6]},snd:[['wood',[.5,1.3,2.1],120]]}),newking:nk('think','stand',1190),player:ya('oh','stand',765,{a:{p:['ya.stand','ya.oh'],sp:1.4}}),frog:frog(1265,{s:.46,y:985})},
 snd:[['wood',[.5,1.3,2.1],120],['hey',[3.6],500]],fx:[['word','噗…噗…',955,520,.4,3,'blue'],['word','你不會吹！',765,500,3,5.6,'red'],['dust',955,700,.5,3]]},
// 10
{bg:'bg.10',sk:[700,985],FT:6,
 st:{nan:ng('walk','walk2',1000,{a:{p:['ng.walk2','ng.walk'],sp:5,hop:[2,26]},f:{p:['ng.walk2','ng.walk'],sp:8,w:[.3,4.8],kf:[[0,0,0],[2,200,0],[2.1,-200,0],[4.6,0,0]]},snd:[['wood',[.3,.55,.8,1.05,1.3,1.55],220]]}),pack:pack(775),cat:cat(1225,{y:980,s:.46}),bfly:bfly(800,440,{f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]}})},
 snd:[['wood',[.3,.55,.8,1.05,1.3,1.55,2.4,2.65,2.9],220]],fx:[['word','快溜！',1000,500,.3,3.4,'red'],['dust',1000,940,.3,4.4]]},
// 11
{bg:'bg.11',sk:[700,985],FT:6,
 st:{player:ya('wave','stand',1185),nan:ng('think','sad',960,{f:{seq:[[0,'ng.sad'],[1.6,'ng.think'],[3.2,'ng.oh'],[4,'ng.joy']],end:5.4}}),yu:yu(775),bird:bird(790,440)},
 snd:[['note',[.4],523],['note',[2],659],['note',[4],784]],fx:[['word','可以學呀',1185,490,.4,3,'gold'],['word','好！我學！',960,500,3.6,5.6,'red']]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{nan:ng('play','play2',955,{a:{p:['ng.play2','ng.play'],sp:2},f:{p:['ng.play2','ng.play'],sp:4,w:[.3,5],hop:[5,14,.3,5]},snd:TUNE}),player:ya('clap','joy',1190),frog:frog(720),cat:cat(810,{y:990,s:.4})},
 snd:END.concat([['wood',[4,4.2,4.4],500]]),fx:[['confetti',.3,5.8],['word','我會吹了！',955,490,.6,4.8,'red'],['notes',955,620,.4,5]]}]});
}

START();
