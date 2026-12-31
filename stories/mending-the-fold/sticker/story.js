{
const Q=(img,x,o={})=>({img,x,...o});
const ming=(k,b,x,o={})=>Q('ms.k.'+k,x,{y:940,s:.53,a:{p:['ms.k.'+b,'ms.k.'+k],sp:2.4},f:{p:['ms.k.'+b,'ms.k.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],587]],...o});
const gp=(k,b,x,o={})=>Q('gp.'+k,x,{y:935,s:.53,a:{p:['gp.'+b,'gp.'+k],sp:2},f:{p:['gp.'+b,'gp.'+k],sp:1.8,w:[.4,4.8]},snd:[['note',[.3],294]]});
const BAA=[['hey',[.3],330],['hey',[.7],360]];
const ewe=(w,k,b,x,o={})=>Q('wf.'+w+'.'+k,x,{y:962,s:.56,ts:1.3,a:{p:['wf.'+w+'.'+b,'wf.'+w+'.'+k],sp:2,hop:[1,40]},f:{p:['wf.'+w+'.'+b,'wf.'+w+'.'+k],sp:2.4,w:[.3,5],hop:[4,24,.3,4.6]},snd:BAA,...o});
const sheep=(x,o={})=>ewe('sh','stand','happy',x,o);
const lamb=(x,o={})=>ewe('lamb','stand','happy',x,{s:.5,snd:[['hey',[.3],520],['hey',[.6],560]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:962,s:.5,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const hole=(x,o={})=>Q('fence.hole',x,{y:955,s:.55,ts:1.15,a:{p:['fence.hole2','fence.hole'],sp:3,wig:[3]},f:{p:['fence.hole2','fence.hole'],sp:3,w:[.3,4],wig:[4,.3,3]},snd:[['wood',[.3,.7],200]],...o});
const good=(x,o={})=>Q('fence.ok',x,{y:955,s:.55,ts:1.15,a:{p:['fence.ok2','fence.ok'],sp:3},f:{p:['fence.ok2','fence.ok'],sp:3,w:[.3,5],hop:[2,16,.3,1.6]},snd:[['wood',[.3],300],['note',[.7,1.1],1318]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const wolf=(k,b,x,o={})=>Q('wf.w.'+k,x,{y:955,s:.46,a:{p:['wf.w.'+b,'wf.w.'+k],sp:2},f:{p:['wf.w.'+b,'wf.w.'+k],sp:2,w:[.4,4.8]},snd:[['note',[.3],196],['note',[.7],175]],...o});
const JOY=[['note',[.5],523],['note',[1],659],['note',[1.5],784]];
KIT({side:'#5f8a48',tray:'#dcebc8',seek:['sbell','sbell.w',.62],pages:[
// 1
{bg:'bg.1',sk:[1310,975],FT:5.6,air:[['cloud',900,170,.55]],
 st:{ming:ming('wave','wave2',995),sheep:sheep(1195),lamb:lamb(785),sun:Q('sun',790,{y:300,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]]})},
 snd:JOY,fx:[['word','咩～',1195,740,.6,3,'gold'],['word','咩咩～',785,760,1.6,4.6,'blue']]},
// 2
{bg:'bg.2',sk:[700,975],FT:5.8,
 st:{fence:hole(1180),ming:ming('wow','std',950),dog:dog(770),sheep:sheep(850,{y:988,s:.46})},
 snd:[['wood',[.4,.9],160],['hey',[1.8],420]],fx:[['word','喀啦！',1180,620,.4,2.8,'red'],['dust',1180,920,.4,2.6],['word','破了！',950,500,2.4,5,'blue']]},
// 3
{bg:'bg.3',sk:[1310,975],FT:6,
 st:{gp:gp('point','point2',1190),ming:ming('std','wave',990),fence:hole(780,{s:.48}),bird:bird(1200,480)},
 snd:[['note',[.4],294],['note',[2.6],523],['note',[3],494]],fx:[['word','快補洞喔',1190,490,.4,2.8,'gold'],['word','明天再說～',990,520,2.6,5.4,'blue']]},
// 4
{bg:'bg.4',sk:[1315,975],FT:6,
 st:{wolf:wolf('lick','lick2',1205,{kf:[[0,0,0]]}),lamb:ewe('lamb','jump','scared',975,{s:.5,snd:[['hey',[.3],560],['hey',[.5],600]],f:{p:['wf.lamb.scared','wf.lamb.jump'],sp:4,w:[.3,4],kf:[[0,0,0],[1,-30,-70],[2,-90,0],[3.4,-90,0],[5,0,0]]}}),dog:dog(780),sheep:sheep(870,{y:990,s:.44})},
 snd:[['note',[.3],196],['hey',[1.2,1.7,2.2],420]],fx:[['word','嘿嘿…',1205,620,.3,2.8,'blue'],['word','汪汪！',780,740,1.4,4,'red'],['dust',960,930,1,3]]},
// 5
{bg:'bg.5',sk:[1310,975],FT:6,
 st:{ming:ming('sad','std',985,{a:{p:['ms.k.sad'],sp:1},f:{p:['ms.k.sad','ms.k.ask'],sp:1,w:[.4,4.8]},snd:[['note',[.3],262]]}),sheep:sheep(1185),fence:hole(785,{s:.48}),dog:dog(1010,{y:992,s:.4})},
 snd:[['note',[.6],392],['note',[1.4],330],['note',[2.2],262]],fx:[['word','一、二… 少一隻！',985,500,.5,4.4,'blue']]},
// 6
{bg:'bg.6',sk:[1310,975],FT:6,
 st:{gp:gp('wave','stand',1190),ming:ming('ask','sad',990,{f:{seq:[[0,'ms.k.sad'],[1.6,'ms.k.ask'],[3,'ms.k.wow'],[4,'ms.k.joy']],end:5.4}}),fence:hole(780,{s:.48}),
  cat:Q('wf.cat',1085,{y:992,s:.44,ts:1.4,a:{hop:[1,50],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['tweet',[.3],600]]})},
 snd:[['note',[1.6],523],['note',[3],659],['note',[4],784]],fx:[['word','現在補還不晚',1190,490,.4,3.4,'gold'],['word','好！',990,520,3.8,5.6,'red']]},
// 7
{bg:'bg.7',sk:[700,975],FT:6,air:[['cloud',900,150,.55]],
 st:{ming:ming('run','run2',955,{a:{p:['ms.k.run2','ms.k.run'],sp:4,hop:[2,26]},f:{p:['ms.k.run2','ms.k.run'],sp:6,w:[.3,4.8],kf:[[0,0,0],[1.4,90,0],[3,-80,0],[4.6,0,0]]},snd:[['wood',[.3,.6,.9,1.2,1.5],200]]}),
  dog:dog(1190,{y:958}),bfly:Q('bfly',800,{y:480,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]]}),
  frog:Q('frog',760,{y:962,s:.6,ts:1.4,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]]})},
 snd:[['wood',[.3,.6,.9,1.2,1.5,1.8],200]],fx:[['word','小羊～你在哪？',955,520,.4,4.4,'gold'],['dust',955,940,.3,4]]},
// 8
{bg:'bg.8',sk:[700,975],FT:6,
 st:{lamb:lamb(1180,{s:.56}),ming:ming('hug','hug2',965,{a:{p:['ms.k.hug2','ms.k.hug'],sp:3,hop:[2,30]},f:{p:['ms.k.hug2','ms.k.hug'],sp:3,w:[.3,5],hop:[4,24,.3,4]},snd:[['laugh',[.3]]]}),dog:dog(780),bird:bird(790,480)},
 snd:[['win',[.6]]],fx:[['word','找到你了！',965,490,.4,3.6,'red'],['hearts',1080,720,1,4.6],['confetti',.6,4]]},
// 9
{bg:'bg.9',sk:[700,975],FT:6,
 st:{tool:Q('tool',785,{y:965,s:.55,ts:1.3,a:{p:['tool.w','tool'],sp:3},f:{p:['tool.w','tool'],sp:5,w:[.3,5]},snd:[['wood',[.3,.7,1.1,1.5],420]]}),
  ming:ming('joy2','std',955,{y:920,a:{p:['ms.k.joy2','ms.k.std'],sp:4},f:{p:['ms.k.joy2','ms.k.std'],sp:5,w:[.3,5]},snd:[['wood',[.3,.7,1.1],460]]}),
  gp:gp('clap','wave',1190),fence:hole(985,{y:988,s:.44})},
 snd:[['wood',[.3,.8,1.3,1.8,2.3,2.8,3.3],420]],fx:[['word','叩叩叩！',960,490,.3,4.6,'gold'],['spark',985,900,.4,4.4,90]]},
// 10
{bg:'bg.10',sk:[700,975],FT:6,
 st:{fence:good(1165),ming:ming('joy','joy2',955,{a:{p:['ms.k.joy2','ms.k.joy'],sp:4,hop:[2,40]},f:{p:['ms.k.joy2','ms.k.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]]}),gp:gp('clap','joy',780),sheep:sheep(1100,{y:990,s:.44})},
 snd:[['win',[.5]]],fx:[['word','修好啦！',955,490,.4,3.6,'red'],['spark',1165,860,.6,5,100],['confetti',.5,4]]},
// 11
{bg:'bg.11',sk:[700,975],FT:6,
 st:{wolf:wolf('walk','walk2',1200,{f:{seq:[[0,'wf.w.stand'],[1,'wf.w.lick'],[2,'wf.w.ears'],[3,'wf.w.walk'],[3.4,'wf.w.walk2'],[3.8,'wf.w.walk'],[4.2,'wf.w.walk2']],end:5.4,kf:[[0,0,0],[2.6,0,0],[4.2,60,0],[5.4,0,0]]}}),
  fence:good(985),lamb:lamb(790,{s:.46,f:{p:['wf.lamb.shut','wf.lamb.happy'],sp:1,w:[.3,5],hop:[2,14,.5,4]},a:{p:['wf.lamb.shut','wf.lamb.happy'],sp:.6}}),dog:dog(850,{y:992,s:.4})},
 snd:[['note',[.3],196],['hey',[1.6,2.1],420],['note',[3],294],['note',[3.5],262]],fx:[['word','沒有洞了？',1190,620,.6,3.2,'blue'],['word','汪！',850,780,1.6,3.6,'red'],['spark',985,860,1,3,110]]},
// 12
{bg:'bg.12',sk:[700,975],FT:6.2,
 st:{ming:ming('joy','wave',960),gp:gp('clap','wave',1185),lamb:lamb(785),sheep:sheep(870,{y:992,s:.44})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.3,5.8],['word','還不晚！',960,490,.6,4.8,'red'],['hearts',870,760,1,5]]}]});
}

START();
