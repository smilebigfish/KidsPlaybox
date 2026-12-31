{
const Q=(img,x,o={})=>({img,x,...o});
// 人物：w=誰、k=姿勢、b=另一格
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:916,s:.53,a:{p:[w+'.'+b,w+'.'+k],sp:2.4},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],523]],...o});
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const draw=(w,x,sp,o={})=>man(w,'draw','draw2',x,{a:{p:[w+'.draw2',w+'.draw'],sp,wig:[3]},f:{p:[w+'.draw2',w+'.draw'],sp:sp+1,w:[.3,5],wig:[3,.3,5]},snd:[['wood',[.3,.8,1.3,1.8],420]],...o});
const art=(k,b,x,o={})=>Q('art.'+k,x,{y:990,s:.74,ts:1.15,a:{p:['art.'+b,'art.'+k],sp:4},f:{p:['art.'+b,'art.'+k],sp:4,w:[.3,5],wig:[3,.3,4]},snd:[['note',[.3,.7],1318]],...o});
const pot=(x,o={})=>Q('pot',x,{y:972,s:.6,ts:1.3,a:{p:['pot.w','pot'],sp:3,hop:[2,24]},f:{p:['pot.w','pot'],sp:2,w:[.3,5],hop:[3,30,.3,3]},snd:[['blip',[.3,.6,.9]]],...o});
const sn=(x,o={})=>Q('sn',x,{y:972,s:.6,ts:1.3,a:{p:['sn.h','sn'],sp:3,wig:[9]},f:{p:['sn.h','sn'],sp:3,w:[.3,5],wig:[10,.3,4.8]},snd:[['blip',[.3],300],['blip',[.7],360]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:970,s:.5,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:970,s:.5,ts:1.3,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const SCRATCH=[['wood',[.4,.9,1.4,1.9,2.4,2.9],420]];
KIT({side:'#c0563a',tray:'#f2dcc0',seek:['brush','brush.w',.62],pages:[
// 1 祠堂前
{bg:'bg.1',sk:[1300,975],FT:5.6,air:[['cloud',800,170,.55]],
 st:{host:man('hs','stand','clap',1000,{y:930,a:{p:['hs.clap','hs.hold'],sp:2}}),pot:pot(820),dog:dog(1195),bird:bird(1210,500)},
 snd:[['note',[.5],523],['note',[1],659]],fx:[['word','好香呀！',830,640,.6,4,'gold'],['notes',830,740,.4,4]]},
// 2 只有一壺
{bg:'bg.2',sk:[700,975],FT:5.8,
 st:{dou:man('dd','stand','think',790),kuai:jump('kk',1000),wen:man('ww','think','stand',1205),pot:pot(1000,{y:990})},
 snd:[['hey',[.4],500],['note',[2],392]],fx:[['word','我想喝！',1000,500,.4,2.8,'red'],['word','不夠分耶…',1190,500,2.6,5.2,'blue']]},
// 3 想個辦法
{bg:'bg.3',sk:[1300,975],FT:6,
 st:{wen:man('ww','clap','point',940,{f:{seq:[[0,'ww.think'],[1.2,'ww.joy'],[2.6,'ww.point'],[3.4,'ww.point2'],[4.2,'ww.point']],end:5.4,hop:[2,30,1.2,2.6]}}),
  kuai:jump('kk',1140),dou:man('dd','clap','stand',790),sn:sn(730,{s:.55})},
 snd:[['note',[1.2],784],['note',[1.6],1046]],fx:[['word','來比賽畫蛇！',940,470,1.2,4.8,'gold']]},
// 4 開始畫
{bg:'bg.4',sk:[700,975],FT:6,
 st:{dou:draw('dd',785,2),kuai:draw('kk',990,6),wen:draw('ww',1200,1.4),art:art('half2','half',995)},
 snd:SCRATCH,fx:[['word','刷刷刷',990,480,.4,4.6,'blue'],['dust',990,930,.4,4.4]]},
// 5 阿快畫好了
{bg:'bg.5',sk:[1300,975],FT:5.8,
 st:{kuai:jump('kk',935),art:art('snake2','snake',940),wen:draw('ww',1170,2),cat:cat(725)},
 snd:[['win',[.6]],['wood',[2,2.6,3.2],420]],fx:[['word','畫好啦！',935,460,.4,3.6,'red'],['confetti',.6,4],['spark',940,940,1,4,90]]},
// 6 拿起壺
{bg:'bg.6',sk:[700,975],FT:5.8,
 st:{kuai:man('kk','clap','think',930,{a:{p:['kk.hold2','kk.hold'],sp:2}}),pot:pot(1140),art:art('snake','snake2',935),bird:bird(780,480)},
 snd:[['note',[.5],440],['note',[1],392],['note',[2.4],523]],fx:[['word','你們好慢喔～',930,480,.5,4.6,'blue'],['hearts',1140,780,1,4]]},
// 7 添上腳
{bg:'bg.7',sk:[700,975],FT:6,
 st:{kuai:draw('kk',955,5),art:art('feet','feet2',960,{f:{p:['art.feet2','art.feet'],sp:6,w:[.3,5],wig:[5,.3,4.8]}}),pot:pot(765),dog:dog(1215)},
 snd:SCRATCH.concat([['note',[3.6],330],['note',[4],262]]),fx:[['word','再添幾隻腳！',960,470,.3,3.4,'gold'],['word','汪？',1215,720,3.2,5.2,'blue'],['dust',960,930,.4,3]]},
// 8 阿穩畫好了
{bg:'bg.8',sk:[1300,975],FT:6,
 st:{wen:jump('ww',890),art:art('snake2','snake',895),kuai:draw('kk',1170,6),cat:cat(715,{s:.46})},
 snd:[['win',[.5]],['wood',[1.5,2,2.5,3],420]],fx:[['word','我也好了！',890,460,.4,3.6,'red'],['word','等一下嘛',1170,520,2,5,'blue'],['spark',895,940,.6,4,90]]},
// 9 蛇沒有腳
{bg:'bg.9',sk:[1300,975],FT:6.2,
 st:{wen:man('ww','point','point2',920,{y:910}),
  kuai:man('kk','oh','stand',1160,{y:910,a:{p:['kk.oh','kk.think'],sp:2,hop:[2,30]},f:{seq:[[0,'kk.stand'],[1.8,'kk.oh'],[3.6,'kk.think']],end:5.4,hop:[1,50,1.8,2.4]},snd:[['hey',[1.8],500]]}),
  sn:sn(745,{s:.68}),art:art('feet','feet2',1010,{y:982,s:.66})},
 snd:[['note',[.4],659],['hey',[1.9],520]],fx:[['word','蛇沒有腳呀！',920,450,.4,4,'gold'],['word','啊！',1160,500,1.8,4.6,'red']]},
// 10 甜湯給誰
{bg:'bg.10',sk:[700,975],FT:6,
 st:{wen:man('ww','drink','drink2',920,{a:{p:['ww.drink2','ww.drink'],sp:1.6},f:{p:['ww.drink','ww.drink2'],sp:1.4,w:[.3,5]},snd:[['blip',[.6,1.2,1.8]]]}),
  kuai:man('kk','sad','sad2',1160,{a:{p:['kk.sad2','kk.sad'],sp:1.2},snd:[['note',[.3],262]]}),pot:pot(765),dog:dog(1000,{y:985,s:.46})},
 snd:[['blip',[.6,1.2,1.8]],['note',[2.6],330],['note',[3.2],262]],fx:[['word','咕嚕咕嚕',920,470,.6,3.4,'gold'],['word','我的甜湯…',1160,500,2.8,5.4,'blue']]},
// 11 阿快懂了
{bg:'bg.11',sk:[1300,975],FT:6,
 st:{kuai:man('kk','think','sad',930,{f:{seq:[[0,'kk.sad'],[1.4,'kk.think'],[3,'kk.oh'],[3.8,'kk.joy']],end:5.4,hop:[2,28,3.6,5]}}),
  host:man('hs','stand','hold',1170,{a:{p:['hs.hold2','hs.stand'],sp:1.4}}),sn:sn(755),art:art('feet','feet2',985,{y:995,s:.62})},
 snd:[['note',[1.4],523],['note',[3],659],['note',[3.8],784]],fx:[['word','做好就可以停',1170,490,.6,3.4,'gold'],['word','我懂了！',930,460,3.4,5.6,'red']]},
// 12 一起喝
{bg:'bg.12',sk:[1300,975],FT:6.2,
 st:{wen:man('ww','drink','point',940,{a:{p:['ww.point2','ww.drink'],sp:1.6}}),kuai:jump('kk',1135),host:man('hs','clap','hold2',770,{a:{p:['hs.hold','hs.clap'],sp:5}}),sn:sn(800,{y:990,s:.52})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.3,5.8],['word','乾杯！',950,450,.6,4.8,'red'],['hearts',1040,640,1,5]]}]});
}

START();
