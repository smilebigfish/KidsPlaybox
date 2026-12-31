{
const Q=(img,x,o={})=>({img,x,...o});
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:.55,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],440]],...o});
const walk=(w,x,o={})=>man(w,'walk','walk2',x,{a:{p:[w+'.walk2',w+'.walk'],sp:3,hop:[2,20]},f:{p:[w+'.walk2',w+'.walk'],sp:5,w:[.3,4.8],kf:[[0,0,0],[1.6,90,0],[3.4,-60,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],220]],...o});
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.44,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:988,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.62,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const sw=(k,b,o={},x=985)=>man('sw',k,b,x,o);
const toss=(x,o={})=>man('sw','point','point2',x,{f:{p:['sw.point2','sw.point'],sp:3,w:[.3,4.8]},snd:[['wood',[.3,.9,1.5,2.1],520]],...o});
const bag=(x,o={})=>thing('bag',x,{s:.7,...o}),seeds=(x,o={})=>thing('seeds',x,{s:.7,a:{p:['seeds.b','seeds'],sp:3},f:{p:['seeds.b','seeds'],sp:5,w:[.3,5],hop:[3,20,.3,3]},snd:[['blip',[.3,.6,.9,1.2]]],...o});
const rock=(x,o={})=>thing('rock',x,{s:.8,snd:[['wood',[.3,.8],130]],...o}),thorn=(x,o={})=>thing('thorn',x,{s:.82,a:{p:['thorn.b','thorn'],sp:2,wig:[4]},f:{p:['thorn.b','thorn'],sp:4,w:[.3,5],wig:[8,.3,4.8]},snd:[['wood',[.3,.6,.9],260]],...o});
const sprout=(x,o={})=>thing('sprout',x,{s:.85,snd:[['note',[.3],523],['note',[.7],659],['note',[1.1],784]],...o});
const worm=(x,o={})=>thing('worm',x,{y:985,s:.6,ts:1.25,a:{p:['worm.b','worm'],sp:2.4,wig:[6]},f:{p:['worm.b','worm'],sp:5,w:[.3,5],hop:[3,22,.3,4]},snd:[['blip',[.3]],['tweet',[1],500]],...o});
const wh=(k,x,o={})=>thing(k,x,{s:.78,y:975,a:{p:[k+'.b',k],sp:2,wig:[5]},f:{p:[k+'.b',k],sp:3,w:[.3,5],wig:[8,.3,4.8]},snd:[['note',[.3,.6,.9],{w3:523,w6:659,w10:784}[k]]],...o});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.9,ts:1.15,a:{p:['sun.o','sun'],sp:2},f:{p:['sun.o','sun'],sp:3,w:[.3,5],wig:[8,.3,4.8]},snd:[['note',[.3,1],880]],...o});
const fly=(x,y,o={})=>bird(x,y,{s:.85,f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,30,420],[2,30,440],[2.6,30,420],[3.2,30,440],[4.4,0,0]]},snd:[['tweet',[.3,1.5,2.1,2.7]]],...o});
KIT({side:'#8a8a48',tray:'#f4e8c4',seek:['snail','snail.w',.66],pages:[
{bg:'bg.1',sk:[1315,985],FT:5.6,st:{sower:walk('sw',985),bag:bag(775),bird:bird(790,440),dog:dog(1225)},
 snd:END.slice(0,3),fx:[['word','撒種去！',985,500,.4,3.6,'gold'],['dust',985,940,.4,4]]},
{bg:'bg.2',sk:[1315,975],FT:5.8,st:{sower:toss(1040),seeds:seeds(780,{y:978}),cat:cat(1275,{y:1000,s:.36}),bfly:bfly(1200,430)},
 snd:[['wood',[.3,.9,1.5,2.1],520]],fx:[['word','撒！',1000,500,.3,2.6,'gold'],['dust',780,940,1,4]]},
{bg:'bg.3',sk:[1315,975],FT:5.8,st:{bird:fly(800,460),seeds:seeds(830,{y:978}),frog:frog(1275,{y:988}),sower:sw('sad','sad2',{a:{p:['sw.sad2','sw.sad'],sp:1.4}},1060)},
 snd:[['tweet',[.3,1.5,2.1]],['wood',[1.6,2.2,2.8],700]],fx:[['word','啄啄啄',830,520,1,3.8,'red'],['word','啊！種子',1060,500,2.6,5.4,'blue']]},
{bg:'bg.4',sk:[700,985],FT:5.6,st:{sower:toss(985),rock:rock(1200),seeds:seeds(775),frog:frog(1285,{y:988,s:.46})},
 snd:[['wood',[.3,.9,1.5],520],['wood',[2,2.6],130]],fx:[['word','叩叩',1200,700,1.6,4.4,'blue'],['dust',775,930,.6,3.4]]},
{bg:'bg.5',sk:[700,985],FT:6,st:{sprout:sprout(770,{a:{p:['sprout.b','sprout'],sp:2.4,hop:[1,20]},f:{p:['sprout.b','sprout'],sp:4,w:[.3,5],hop:[2,34,.3,2.4]}}),rock:rock(1225),worm:worm(1100),sower:jump('sw',945)},
 snd:[['note',[.3],523],['note',[.7],659],['note',[1.1],784],['win',[2]]],fx:[['word','啵！啵！',770,720,.3,3,'gold'],['spark',770,880,.4,4,110]]},
{bg:'bg.6',sk:[1315,975],FT:6,st:{sun:sun(800,430),dry:thing('dry',775,{s:.85,a:{p:['dry.b','dry'],sp:1.4},f:{p:['dry.b','dry'],sp:2,w:[.3,5]},snd:[['note',[.4],392],['note',[1],330],['note',[1.6],262]]}),rock:rock(1225),sower:sw('think','sad',{},1010)},
 snd:[['note',[.5],392],['note',[1.2],330],['note',[1.9],262]],fx:[['word','好曬！',1010,500,.6,3.4,'red'],['drops',1010,730,1,4.6],['dust',775,930,1,3]]},
{bg:'bg.7',sk:[700,985],FT:5.6,st:{sower:toss(985),thorn:thorn(1215),seeds:seeds(775),cat:cat(1300,{y:1000,s:.36,f:{hop:[3,44,.6,3],wig:[10,.3,4.8],kf:[[0,0,0],[1,26,0],[4,26,0],[5,0,0]]}})},
 snd:[['wood',[.3,.9,1.5],520],['wood',[2,2.4],260]],fx:[['word','刺刺的！',1200,700,1,4,'red'],['dust',775,930,.6,3.4]]},
{bg:'bg.8',sk:[1315,975],FT:6,st:{choke:thing('choke',815,{s:.82,y:975,a:{p:['choke.b','choke'],sp:2,wig:[5]},f:{p:['choke.b','choke'],sp:4,w:[.3,5],wig:[9,.3,4.8]},snd:[['note',[.4],440],['note',[1.2],392]]}),thorn:thorn(1190,{s:.95,f:{p:['thorn.b','thorn'],sp:3,w:[.3,5],hop:[2,22,.3,3]}}),bird:bird(790,440),sower:sw('sad2','think',{a:{p:['sw.think','sw.sad2'],sp:1}},1000)},
 snd:[['wood',[.4,.9,1.4],240],['note',[2.6],294]],fx:[['word','好擠！',790,560,.6,4,'blue'],['drops',790,780,1,4]]},
{bg:'bg.9',sk:[1315,985],FT:5.8,st:{sower:toss(990),soil:thing('soil',775,{s:.85,snd:[['note',[.3,.8],659]]}),worm:worm(1225),bfly:bfly(1200,430)},
 snd:[['wood',[.3,.9,1.5,2.1],520],['win',[2.6]]],fx:[['word','好土！',775,700,1,4,'gold'],['spark',775,900,1,5,110]]},
{bg:'bg.10',sk:[700,985],FT:6,st:{sprout:sprout(775,{f:{p:['sprout.b','sprout'],sp:3,w:[.3,5],hop:[2,40,.3,2.4]}}),rain:thing('rain',1195,{y:900,s:.9,a:{p:['rain.b','rain'],sp:3},f:{p:['rain.b','rain'],sp:6,w:[.3,5],kf:[[0,0,0],[2,-260,0],[3.6,-260,0],[5.2,0,0]]},snd:[['blip',[.3,.6,.9,1.2,1.5,1.8]]]}),worm:worm(1000,{y:990,s:.55}),bird:bird(790,440)},
 snd:[['blip',[.3,.6,.9,1.2,1.5]],['note',[2.4],523],['note',[2.9],784]],fx:[['word','滴答滴答',985,520,.4,3.6,'blue'],['notes',775,800,2,5]]},
{bg:'bg.11',sk:[1315,985],FT:6.2,st:{sower:man('sw','joy','joy2',1085,{y:890,s:.46,a:{p:['sw.joy2','sw.joy'],sp:3,hop:[2,34]},f:{p:['sw.joy2','sw.joy'],sp:4,w:[.3,5],hop:[5,24,.3,4.8]},snd:[['laugh',[.3]]]}),w30:wh('w3',775),w60:wh('w6',965),w100:wh('w10',1185,{s:.82})},
 snd:[['note',[.5],523],['note',[1.3],659],['note',[2.1],784],['win',[3]]],fx:[['word','三十倍',775,720,.5,5.6,'blue'],['word','六十倍',965,660,1.3,5.6,'red'],['word','一百倍！',1185,600,2.1,5.8,'gold'],['confetti',3,6]]},
{bg:'bg.12',sk:[1315,985],FT:6.2,st:{sower:sw('wave','stand',{a:{p:['sw.wave2','sw.wave'],sp:3}}),w100:wh('w10',1195,{s:.82}),dog:dog(745,{y:980,s:.42}),bird:bird(790,440)},
 snd:END,fx:[['confetti',.3,5.8],['word','用心聽',985,450,.6,4.8,'red'],['hearts',985,620,1,5]]}]});
}

START();
