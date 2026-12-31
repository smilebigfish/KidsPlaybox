{
const Q=(img,x,o={})=>({img,x,...o});
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:w==='mm'?.55:.46,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],w==='mm'?392:659]],...o});
const mz=(k,b,x,o={})=>man('mz',k,b,x,o),mm=(k,b,x,o={})=>man('mm',k,b,x,o),tu=(k,b,x,o={})=>man('tu',k,b,x,{snd:[['note',[.3],523]],...o});
const bow=(w,x,o={})=>man(w,'bow','stand',x,{a:{p:[w+'.stand',w+'.bow'],sp:1.4},f:{p:[w+'.stand',w+'.bow'],sp:1.4,w:[.3,5],hop:[2,10,.4,2]},snd:[['note',[.3,1.7,3.1],523]],...o});
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:965,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:985,s:.42,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const sun=(x,o={})=>Q('sun',x,{y:320,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const frog=(x,o={})=>Q('frog',x,{y:985,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:965,s:.6,ts:1.2,a:{p:[k+'.w',k],sp:2.4},f:{p:[k+'.w',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const altar=(x,o={})=>thing('altar',x,{a:{p:['altar.w','altar'],sp:1},snd:[['note',[.3],330]],...o});
const stall=(x,o={})=>thing('stall',x,{s:.6,y:955,snd:[['blip',[.3,.7]]],...o});
const rack=(x,o={})=>thing('rack',x,{snd:[['note',[.3,.7],1318]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
KIT({side:'#8a9a58',tray:'#e8ecc8',seek:['copter','copter.w',.66],pages:[
// 1
{bg:'bg.1',sk:[1310,975],FT:5.6,air:[['cloud',900,170,.55]],
 st:{meng:mz('wave','wave2',960),mom:mm('stand','clap',1180),dog:dog(770),sun:sun(790)},
 snd:END.slice(0,3),fx:[['word','你好！',960,520,.5,3.4,'gold']]},
// 2
{bg:'bg.2',sk:[1310,975],FT:5.8,
 st:{meng:bow('mz',965),friend:bow('tu',1175,{f:{p:['tu.stand','tu.bow'],sp:1.4,w:[.6,5]}}),altar:altar(765),bird:bird(790,450)},
 snd:[['note',[.5,1.9,3.3],262]],fx:[['word','拜～拜～',965,520,.4,3,'gold'],['word','嗚嗚嗚',1175,520,2,5,'blue']]},
// 3
{bg:'bg.3',sk:[1310,975],FT:5.8,
 st:{mom:mm('think','sad',1180,{f:{p:['mm.think','mm.sad2'],sp:1.4,w:[.4,4.8]},snd:[['note',[.3],294]]}),meng:jump('mz',965),dog:dog(770,{a:{wig:[16],hop:[1,20]}}),bird:bird(790,450)},
 snd:[['note',[1],330],['note',[2],294]],fx:[['word','要搬家了',1180,480,.5,4.2,'blue']]},
// 4
{bg:'bg.4',sk:[1310,985],FT:6,
 st:{meng:mz('oh','stand',965,{a:{p:['mz.stand','mz.oh'],sp:2,hop:[1,30]}}),mom:mm('wave','stand',1180),stall:stall(775),cat:cat(1275)},
 snd:[['hey',[.4],600],['hey',[1.2],420],['hey',[2],500],['wood',[2.6,3],300]],fx:[['word','好熱鬧！',965,520,.4,3.4,'gold'],['word','便宜賣！',775,620,1.8,5,'red']]},
// 5
{bg:'bg.5',sk:[1310,985],FT:6,
 st:{meng:mz('point','wave',955,{a:{p:['mz.wave','mz.point'],sp:3,hop:[2,26]},f:{p:['mz.wave','mz.point'],sp:3,w:[.3,5],hop:[5,20,.3,4.6]},snd:[['hey',[.3,1,1.7],640]]}),friend:tu('think','stand',1185),stall:stall(765),frog:frog(720,{y:995,s:.4})},
 snd:[['hey',[.5,1.5,2.5,3.5],600]],fx:[['word','賣魚喔！',955,500,.3,3,'red'],['word','便宜點嘛',1185,520,2.4,5,'blue'],['drops',765,760,1,4]]},
// 6
{bg:'bg.6',sk:[1310,985],FT:5.8,
 st:{mom:mm('sad2','sad',1185,{a:{p:['mm.sad','mm.sad2'],sp:1.2},snd:[['note',[.3],294]]}),meng:mz('think','stand',965),dog:dog(770,{a:{wig:[16],hop:[1,20]}}),cat:cat(1260,{y:990})},
 snd:[['note',[.8],330],['note',[1.8],294],['note',[2.8],262]],fx:[['word','還要再搬',1185,480,.5,4.2,'blue'],['word','咦？',965,540,2.4,5,'gold']]},
// 7
{bg:'bg.7',sk:[1310,975],FT:6,
 st:{meng:mz('ears','ears2',965,{y:948,a:{p:['mz.stand','mz.ears'],sp:1.4},f:{p:['mz.ears','mz.ears2'],sp:1.6,w:[.4,4.8]}}),mom:mm('clap','stand',1185),rack:rack(775),bird:bird(790,450)},
 snd:[['note',[.5,1,1.5],587],['note',[2.4,2.9,3.4],523]],fx:[['word','人之初…',760,520,.4,3,'gold'],['notes',1000,620,.5,4.4]]},
// 8
{bg:'bg.8',sk:[1310,985],FT:5.8,
 st:{meng:bow('mz',965),friend:bow('tu',1180,{f:{p:['tu.stand','tu.bow'],sp:1.4,w:[1,5]}}),rack:rack(765),dog:dog(1285,{y:998,s:.4})},
 snd:[['note',[.4],659],['note',[1.8],587],['note',[3.2],784]],fx:[['word','老師好！',965,520,.4,3,'gold'],['word','請進請進',1180,520,2,5,'blue'],['spark',765,860,1,4,80]]},
// 9
{bg:'bg.9',sk:[1310,985],FT:6,
 st:{meng:mz('read','read2',965),friend:tu('read2','read',1180,{f:{p:['tu.read2','tu.read'],sp:2,w:[.8,5]}}),bfly:bfly(800,430),cat:cat(745)},
 snd:[['note',[.4,.9,1.4,1.9,2.4,2.9,3.4],587]],fx:[['word','讀書好有趣',965,500,.5,4.4,'gold'],['notes',1180,600,.8,4.6]]},
// 10
{bg:'bg.10',sk:[1310,975],FT:5.8,
 st:{mom:mm('joy','clap',1185,{a:{p:['mm.clap','mm.joy'],sp:3}}),meng:jump('mz',965),dog:dog(770,{f:{hop:[7,30,.3,4.6],wig:[8,.3,4.8]}}),sun:sun(1190,{y:330})},
 snd:[['win',[.5]]],fx:[['word','不搬了！',965,500,.4,3.6,'red'],['confetti',.5,4.4]]},
// 11
{bg:'bg.11',sk:[1310,975],FT:6,
 st:{meng:mz('read2','read',965),mom:mm('stand','clap',1185),rack:rack(775),bird:bird(790,450)},
 snd:[['note',[.5],523],['note',[1.5],587],['note',[2.5],659]],fx:[['word','再讀一卷',965,500,.5,3.6,'gold'],['hearts',1180,760,2,5]]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{mom:mm('wave','wave2',1190),meng:mz('joy','clap',985,{a:{p:['mz.clap','mz.joy'],sp:4,hop:[2,40]},f:{p:['mz.clap','mz.joy'],sp:4,w:[.3,5],kf:[[0,0,0],[1.2,70,0],[3.6,70,0],[5,0,0]]}}),friend:tu('clap','wave',800),dog:dog(725,{y:995,s:.4})},
 snd:END,fx:[['confetti',.3,5.8],['word','謝謝媽媽！',1000,500,.6,4.8,'red'],['hearts',1120,650,1,5]]}]});
}

START();
