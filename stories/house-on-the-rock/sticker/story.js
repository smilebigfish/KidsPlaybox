{
const Q=(img,x,o={})=>({img,x,...o});
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:.53,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],{js:392,wm:494,fm:330}[w]]],...o});
const js=(k,b,x,o={})=>man('js',k,b,x,{s:.56,...o}),wm=(k,b,x,o={})=>man('wm',k,b,x,o),fm=(k,b,x,o={})=>man('fm',k,b,x,o);
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const sheep=(x,o={})=>Q('wf.sh.stand',x,{y:975,s:.5,ts:1.3,a:{p:['wf.sh.happy','wf.sh.stand'],sp:2,hop:[1,40]},f:{p:['wf.sh.happy','wf.sh.stand'],sp:2.4,w:[.3,5],hop:[4,24,.3,4.6]},snd:[['hey',[.3],330],['hey',[.7],360]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.44,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const sun=(x,o={})=>Q('sun',x,{y:320,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const frog=(x,o={})=>Q('frog',x,{y:992,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.66,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const rh=(x,o={})=>thing('rh',x,{snd:[['note',[.3,.7],784]],...o});
const sh=(x,o={})=>thing('sh',x,{a:{p:['sh.b','sh'],sp:2,wig:[2]},f:{p:['sh.b','sh'],sp:5,w:[.3,5],wig:[5,.3,4.8]},...o});
const flood=(x,o={})=>thing('flood',x,{s:.68,y:992,a:{p:['flood.b','flood'],sp:2},f:{p:['flood.b','flood'],sp:5,w:[.3,5],kf:[[0,0,0],[1,30,-8],[2,-30,0],[3,26,-6],[4.4,0,0]]},snd:[['blip',[.3,.9,1.5,2.1]]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const WET=[['blip',[.4,.6,.9,1.2,1.5,1.9,2.3]],['wood',[.3],90]];
KIT({side:'#b8905a',tray:'#f4e2c0',seek:['key','key.w',.66],pages:[
// 1
{bg:'bg.1',sk:[1315,985],FT:5.6,air:[['cloud',900,170,.55]],
 st:{jesus:js('point','wave',1000,{a:{p:['js.stand','js.wave'],sp:1.4},f:{p:['js.wave','js.point'],sp:1.4,w:[.4,4.8]}}),sheep:sheep(780),bird:bird(1210,440),cat:cat(1225)},
 snd:END.slice(0,3),fx:[['word','聽我說個故事',1000,480,.4,4,'gold']]},
// 2
{bg:'bg.2',sk:[1315,985],FT:5.8,
 st:{wise:wm('wave','stand',800),foolish:jump('fm',1195),dog:dog(1000),sun:sun(790)},
 snd:[['note',[.5],494],['note',[1.2],330]],fx:[['word','蓋房子囉！',1000,500,.5,4,'gold']]},
// 3
{bg:'bg.3',sk:[700,985],FT:6,
 st:{wise:wm('sad','hold',950,{a:{p:['wm.hold','wm.sad'],sp:2},f:{p:['wm.sad','wm.hold'],sp:5,w:[.3,4.4]},snd:[['wood',[.3,.7,1.1,1.5,1.9,2.3],200]]}),stones:thing('stones',775,{s:.7}),cat:cat(1220,{y:975,s:.5}),bird:bird(790,440)},
 snd:[['wood',[.3,.7,1.1,1.5,1.9,2.3],200],['note',[3.6],784]],fx:[['dust',950,940,.3,3.4],['word','挖到大石頭！',950,520,3.2,5.4,'red'],['spark',950,920,3.2,5.2,100]]},
// 4
{bg:'bg.4',sk:[1315,985],FT:6,
 st:{foolish:fm('clap','stand',955),sandh:thing('sandh',775,{s:.72}),crab:Q('crab',1220,{y:978,s:.5,ts:1.4,a:{p:['crab.w','crab'],sp:4,wig:[8]},f:{p:['crab.w','crab'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-60,0],[3.2,30,0],[4.6,0,0]]},snd:[['wood',[.3,.6,.9],520]]}),frog:frog(725,{y:985,s:.46})},
 snd:[['note',[.5],330],['note',[1],392],['note',[1.5],330]],fx:[['word','省力氣！',955,500,.4,3.4,'gold'],['dust',775,940,.4,3]]},
// 5
{bg:'bg.5',sk:[700,985],FT:6,
 st:{wise:wm('hold2','hold',1185,{a:{p:['wm.hold','wm.hold2'],sp:2,hop:[2,20]},snd:[['wood',[.3,.8,1.3],300]]}),rhalf:thing('rh1',930,{a:{wig:[2]},f:{w:[.3,3],hop:[5,14,.3,3.4]},s:.72}),dog:dog(755),bird:bird(790,440)},
 snd:[['wood',[.3,.8,1.3,1.8,2.3,2.8],300]],fx:[['word','一塊、兩塊…',1100,500,.4,4.4,'gold'],['dust',930,940,.4,3]]},
// 6
{bg:'bg.6',sk:[700,985],FT:6,
 st:{foolish:jump('fm',1190),shouse:sh(920),bfly:Q('bfly',800,{y:420,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]]}),cat:cat(745)},
 snd:[['win',[.6]]],fx:[['word','蓋好啦！',1190,490,.4,3.6,'red'],['confetti',.6,3.6]]},
// 7
{bg:'bg.7',sk:[700,985],FT:6,
 st:{rain:thing('rain',1000,{y:560,s:.75,a:{p:['rain.b','rain'],sp:5},f:{p:['rain.b','rain'],sp:8,w:[.3,5],kf:[[0,0,0],[1.6,60,0],[3.4,-60,0],[5,0,0]]},snd:WET}),wise:wm('wave','stand',785),foolish:fm('oh','sad',1200,{a:{p:['fm.sad','fm.oh'],sp:3,wig:[4]}}),frog:frog(995,{y:980,s:.55})},
 snd:WET,fx:[['drops',1000,640,.3,5.4],['drops',850,700,.8,5.4],['drops',1180,700,1.2,5.4],['word','嘩啦啦！',1000,330,.3,3.4,'blue']]},
// 8
{bg:'bg.8',sk:[1000,985],FT:6,
 st:{flood:flood(1000),rhouse:rh(790,{y:935,s:.58}),shouse:sh(1205,{y:935,s:.58}),duck:Q('duck',740,{y:988,s:.46,ts:1.5,a:{p:['duck.f','duck'],hop:[2,20]},f:{p:['duck.f','duck'],w:[.5,4.6],kf:[[0,0,0],[1.6,60,-6],[3.2,-10,4],[4.8,0,0]]},snd:[['blip',[.3,.7]]]})},
 snd:WET,fx:[['word','大水來了！',1000,480,.4,4,'blue'],['drops',1000,800,.5,4.8]]},
// 9
{bg:'bg.9',sk:[1315,985],FT:6,
 st:{wind:thing('wind',1000,{y:540,s:.75,a:{p:['wind.b','wind'],sp:4},f:{p:['wind.b','wind'],sp:8,w:[.3,5],kf:[[0,0,0],[1.2,80,0],[2.4,-60,0],[3.6,60,0],[5,0,0]]},snd:[['note',[.3,1,1.7,2.4],196]]}),rhouse:rh(830,{s:.62}),shouse:sh(1175,{s:.62,a:{p:['sh.b','sh'],sp:5,wig:[6]},f:{p:['sh.b','sh'],sp:9,w:[.3,5],wig:[12,.3,4.8]}}),bird:bird(770,400)},
 snd:[['note',[.3,1,1.7,2.4,3.1],196],['wood',[1.2,2.2,3.2],120]],fx:[['word','呼呼呼！',1000,400,.3,3.4,'blue'],['dust',1175,940,1,4.8]]},
// 10
{bg:'bg.10',sk:[700,985],FT:6,
 st:{fall:thing('fall',1190,{s:.62,a:{p:['fall.b','fall'],sp:1.2},f:{seq:[[0,'sh'],[1,'sh.b'],[1.4,'sh'],[1.8,'sh.b'],[2.2,'fall.b'],[2.8,'fall']],end:5.4},snd:[['wood',[2.2,2.4,2.7],90]]}),
  foolish:fm('sad','sad2',950,{a:{p:['fm.sad2','fm.sad'],sp:1},f:{p:['fm.oh','fm.sad','fm.sad2'],sp:1,w:[2.4,5.2]},snd:[['note',[3],262]]}),flood:flood(765,{s:.5}),cat:cat(740,{y:985,s:.44})},
 snd:[['wood',[2.2,2.4,2.7],90],['note',[3.2],330],['note',[3.8],262]],fx:[['word','轟隆！',1180,520,2.2,4.6,'red'],['dust',1190,920,2.2,4.4]]},
// 11
{bg:'bg.11',sk:[1315,985],FT:6,
 st:{rhouse:rh(810,{s:.7}),wise:jump('wm',1030),dog:dog(1225),sun:sun(1190)},
 snd:[['win',[.5]]],fx:[['word','穩穩的！',810,480,.4,3.6,'red'],['spark',810,760,.5,5,110],['confetti',.6,4]]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{jesus:js('wave','point',1000,{a:{p:['js.point','js.wave'],sp:1.4}}),wise:wm('clap','wave',795),foolish:fm('joy','clap',1200,{a:{p:['fm.clap','fm.joy'],sp:2}}),sheep:sheep(720,{y:1000,s:.38})},
 snd:END,fx:[['confetti',.3,5.8],['word','聽了就去做',1000,470,.6,4.8,'red'],['hearts',1000,620,1,5]]}]});
}

START();
