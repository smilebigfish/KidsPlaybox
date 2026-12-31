{
const Q=(img,x,o={})=>({img,x,...o});
const man=(k,b,x,o={})=>Q('ms.d.'+k,x,{y:945,s:.5,a:{p:['ms.d.'+b,'ms.d.'+k],sp:2},f:{p:['ms.d.'+b,'ms.d.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],392]],...o});
const clam=(x,o={})=>Q('cl',x,{y:970,s:.7,ts:1.2,a:{p:['cl.o','cl'],sp:2,hop:[1,20]},f:{p:['cl.happy','cl.o','cl'],sp:2,w:[.3,5],hop:[3,26,.3,3]},snd:[['blip',[.3],440],['note',[.8],659]],...o});
const sp=(k,b,x,o={})=>Q('sp'+(k?'.'+k:''),x,{y:968,s:.64,ts:1.2,a:{p:['sp'+(b?'.'+b:''),'sp'+(k?'.'+k:'')],sp:3,hop:[1,30]},f:{p:['sp.fly','sp'+(k?'.'+k:'')],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['tweet',[.3,.7]]],...o});
const duo=(x,o={})=>Q('duo',x,{y:972,s:.62,ts:1.15,a:{p:['duo.w','duo'],sp:3,wig:[5]},f:{p:['duo.w','duo'],sp:5,w:[.3,5],wig:[6,.3,4.8]},snd:[['hey',[.3],480],['hey',[.8],300]],...o});
const crab=(x,o={})=>Q('crab',x,{y:975,s:.55,ts:1.4,a:{p:['crab.w','crab'],sp:4,wig:[8]},f:{p:['crab.w','crab'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,60,0],[3.2,-30,0],[4.6,0,0]]},snd:[['wood',[.3,.6,.9],520]],...o});
const fish=(x,o={})=>Q('fish',x,{y:870,s:.6,ts:1.4,a:{p:['fish.j'],w:[.2,1.6],kf:[[0,0,0],[.7,20,-120,1,-20],[1.4,40,-10,1,20],[2,0,0]]},f:{p:['fish.j','fish'],sp:2,w:[1,4.4],hop:[3,90,1,4.2]},snd:[['blip',[.3,1.3]]],...o});
const duck=(x,o={})=>Q('duck',x,{y:862,s:.62,ts:1.3,a:{p:['duck.f','duck'],hop:[2,20]},f:{p:['duck.f','duck'],w:[.5,4.6],kf:[[0,0,0],[1.6,60,-6],[3.2,-10,4],[4.8,0,0]]},snd:[['blip',[.3,.7]]],...o});
const turtle=(x,o={})=>Q('turtle',x,{y:972,s:.8,ts:1.3,a:{p:['turtle.w','turtle'],sp:2.4,hop:[2,14]},f:{p:['turtle.w','turtle'],sp:2,w:[.6,4.8]},snd:[['wood',[.3],300]],...o});
const frog=(x,o={})=>Q('frog',x,{y:966,s:.56,ts:1.4,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const creel=(x,o={})=>Q('creel',x,{y:970,s:.6,ts:1.2,a:{p:['creel.w','creel'],sp:2,wig:[4]},f:{p:['creel.w','creel'],sp:3,w:[.3,5],wig:[7,.3,4.5]},snd:[['wood',[.3,.8],240]],...o});
const TUG=[['hey',[.4,1.6,2.8],460],['hey',[1,2.2,3.4],300]];
KIT({side:'#c8a060',tray:'#f4e4c0',seek:['shell','shell.w',.62],pages:[
// 1
{bg:'bg.1',sk:[1310,985],FT:5.6,air:[['cloud',900,170,.55]],
 st:{clam:clam(1000),crab:crab(760),fish:fish(1215),sun:sun(790,320)},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784]],fx:[['word','好舒服～',1000,520,.6,4,'gold'],['notes',1000,760,.5,4]]},
// 2
{bg:'bg.2',sk:[1310,985],FT:5.8,
 st:{snipe:sp('','happy',810),clam:clam(1140),bird:bird(1210,490),frog:frog(1290,{y:985,s:.46})},
 snd:[['tweet',[.4,1]]],fx:[['word','咕嚕咕嚕～',820,520,.5,3.4,'blue'],['dust',810,950,.3,3]]},
// 3
{bg:'bg.3',sk:[1310,985],FT:5.8,
 st:{snipe:sp('peck','peck2',915,{a:{p:['sp.peck2','sp.peck'],sp:3},f:{p:['sp.peck2','sp.peck'],sp:4,w:[.3,4.6],kf:[[0,0,0],[.5,20,0],[1,0,0],[1.5,20,0],[2,0,0]]},snd:[['wood',[.4,.9,1.4],500]]}),
  clam:clam(1180,{a:{p:['cl.o','cl'],sp:3}}),turtle:turtle(745),fish:fish(1255)},
 snd:[['wood',[.4,.9,1.4],500],['hey',[1.6],520]],fx:[['word','啄！',1040,560,.3,2.6,'red'],['word','哎呀！',1180,500,1.6,4.8,'blue']]},
// 4
{bg:'bg.4',sk:[1310,985],FT:6,
 st:{duo:duo(995),crab:crab(735,{s:.46}),bird:bird(790,490),fish:fish(1250)},
 snd:TUG,fx:[['word','喀！',1060,600,.3,2.4,'red'],['spark',1070,900,.3,2.6,90],['dust',990,960,.4,4.6],['word','夾住了！',990,480,2.4,5.2,'blue']]},
// 5
{bg:'bg.5',sk:[700,985],FT:6,
 st:{duo:duo(1005),sun:sun(1200,320,{s:.85}),frog:frog(745),duck:duck(1245)},
 snd:TUG,fx:[['word','不下雨你就乾啦！',1000,500,.4,4.6,'gold'],['dust',960,960,.4,4]]},
// 6
{bg:'bg.6',sk:[1310,985],FT:6,
 st:{duo:duo(995,{a:{p:['duo.big','duo'],sp:2}}),turtle:turtle(735,{s:.66}),crab:crab(1250,{s:.46}),bird:bird(790,490)},
 snd:TUG,fx:[['word','不放你你就餓！',1000,500,.4,4.6,'red'],['dust',1020,960,.4,4]]},
// 7
{bg:'bg.7',sk:[1310,985],FT:6,
 st:{duo:duo(990,{a:{p:['duo.sad','duo'],sp:1.2,wig:[3]},f:{p:['duo.w','duo.sad','duo'],sp:3,w:[.3,5],wig:[6,.3,4.8]}}),duck:duck(750),frog:frog(1255),fish:fish(1210,{y:850})},
 snd:[['hey',[.4],440],['hey',[1.4],300],['note',[3],330],['note',[3.6],262]],fx:[['word','呼…呼…',990,500,.5,4.8,'blue'],['drops',990,880,.5,4]]},
// 8
{bg:'bg.8',sk:[700,985],FT:6,
 st:{man:man('look','look2',1215,{y:930,f:{p:['ms.d.look2','ms.d.look'],sp:1.6,w:[.3,5],kf:[[0,60,0],[1,40,0],[2,20,0],[3,0,0],[4.6,0,0],[5.4,0,0]]},snd:[['wood',[.3,1,1.7,2.4],160]]}),
  duo:duo(945,{s:.56}),fish:fish(765),bird:bird(790,490)},
 snd:[['wood',[.3,1,1.7,2.4],160],['hey',[3],500]],fx:[['word','咦？',1210,480,.6,3.4,'gold'],['word','快逃呀！',765,640,2.6,5.4,'red']]},
// 9
{bg:'bg.9',sk:[1315,985],FT:6,
 st:{man:man('aha','aha2',1210),duo:duo(985,{s:.54,a:{p:['duo.w','duo.big'],sp:6,wig:[4]}}),creel:creel(760,{s:.5,y:965}),crab:crab(860,{y:995,s:.4})},
 snd:[['win',[.6]],['hey',[2,2.4],500]],fx:[['word','兩個一起抓！',1180,480,.5,4,'gold'],['spark',985,880,.6,4,110]]},
// 10
{bg:'bg.10',sk:[700,985],FT:6,
 st:{man:man('proud','proud2',1190),creel:creel(975),duck:duck(750),frog:frog(760,{y:988,s:.46})},
 snd:[['win',[.5]],['laugh',[2.4]]],fx:[['word','漁翁得利',990,480,.5,4.8,'red'],['confetti',.5,4]]},
// 11
{bg:'bg.11',sk:[700,985],FT:6,
 st:{creel:creel(975,{a:{p:['creel.w','creel'],sp:1}}),man:man('think','think2',1195),turtle:turtle(755,{s:.68}),fish:fish(765,{y:855})},
 snd:[['note',[.6],392],['note',[1.4],330],['note',[2.6],523],['note',[3.2],659]],fx:[['word','對不起…',975,520,.6,3.4,'blue'],['hearts',975,760,3,5.4]]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{clam:clam(1010,{y:985,s:.62}),snipe:sp('happy','fly',800,{a:{p:['sp.fly','sp.happy'],sp:4,hop:[2,40]}}),man:man('wave','clap',1215),crab:crab(905,{y:982,s:.38})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.3,5.8],['word','讓一讓！',1000,490,.6,4.8,'red'],['hearts',900,720,1,5]]}]});
}

START();
