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
const kid=(w,k,b,x,o={})=>man(w,k,b,x,{y:958,s:.42,snd:[['laugh',[.3]]],...o});
const kj=(w,x,o={})=>jump(w,x,{y:958,s:.42,...o});
const kw=(w,x,o={})=>walk(w,x,{y:958,s:.42,...o});
const J=(k,b,x,o={})=>man('j',k,b,x,{snd:[['note',[.3,.8],523],['note',[1.3],659]],...o});
const sheep=(x,o={})=>Q('wf.sh.stand',x,{y:988,s:.42,ts:1.4,a:{p:['wf.sh.happy','wf.sh.stand'],sp:1.6,hop:[1,40]},f:{p:['wf.sh.happy','wf.sh.stand'],sp:3,w:[.3,5],hop:[4,26,.4,4.4]},snd:[['note',[.3,.9],392]],...o});
const hug=(x,who='',o={})=>Q('hug'+who,x,{y:948,s:.55,a:{p:['hug'+who+'.b','hug'+who],sp:2,hop:[1,18]},f:{p:['hug'+who+'.b','hug'+who],sp:3,w:[.4,5],hop:[3,14,.4,4]},snd:[['laugh',[.5]],['win',[1.8]]],...o});
KIT({side:'#a8804a',tray:'#f4e8c8',seek:['ball','ball.w',.66],pages:[
{bg:'bg.1',sk:[1315,985],FT:5.6,st:{jesus:J('wave','stand',975),dis:man('da','clap','stand',1185),bird:bird(790,440),sheep:sheep(765)},
 snd:END.slice(0,3),fx:[['word','來聽故事',975,500,.4,3.6,'gold'],['notes',985,640,1,4.5]]},
{bg:'bg.2',sk:[700,985],FT:5.8,st:{mom:walk('mom',975),boy:kw('boy',1160),girl:kw('girl',820),dog:dog(1280,{y:1000,s:.38})},
 snd:[['wood',[.3,.8,1.3,1.8,2.3],220]],fx:[['word','走吧！',975,500,.4,3,'gold'],['dust',975,945,.4,4]]},
{bg:'bg.3',sk:[700,985],FT:5.8,st:{mom:man('mom','point','point2',975),girl:kid('girl','point','point2',1160),boy:kid('boy','wave','wave2',815,{a:{p:['boy.wave2','boy.wave'],sp:3,hop:[2,30]}}),bfly:bfly(1190,430)},
 snd:[['note',[.4],523],['note',[1],659]],fx:[['word','快到了！',1160,640,.6,3.6,'red'],['spark',985,620,1,5,120]]},
{bg:'bg.4',sk:[1315,985],FT:5.8,st:{dis:man('da','wave','wave2',990,{f:{p:['da.wave2','da.wave'],sp:2,w:[.3,4.8]},snd:[['wood',[.3,.8],160]]}),mom:man('mom','sad','sad2',1195),boy:kid('boy','think','stand',805,{snd:[['note',[.3],330]]}),cat:cat(1300,{y:1000,s:.34})},
 snd:[['wood',[.3,.8],150],['note',[2],294]],fx:[['word','停！',990,500,.3,3,'red'],['dust',990,945,.3,2.4]]},
{bg:'bg.5',sk:[700,985],FT:5.8,st:{dis:man('da','wave','wave2',1190),dis2:man('db','wave2','wave',815),mom:man('mom','sad2','sad',1000,{y:955}),bird:bird(790,440)},
 snd:[['wood',[.4,.7,1.6,1.9],170],['note',[3],294]],fx:[['word','老師很忙',1150,500,.4,3,'blue'],['word','唉…',1000,600,2.6,5.2,'gold']]},
{bg:'bg.6',sk:[1315,985],FT:6,st:{boy:kid('boy','sad','sad2',975,{s:.46,snd:[['note',[.4],330],['note',[1.2],262]]}),girl:kid('girl','sad2','sad',1160,{s:.46,snd:[['note',[.8],294]]}),dog:dog(775),frog:frog(1290)},
 snd:[['note',[.4],330],['note',[1.2],294],['note',[2],262]],fx:[['drops',975,800,.6,4.4],['drops',1160,800,1.2,4.6],['word','嗚…',1060,640,.5,4,'blue']]},
{bg:'bg.7',sk:[700,985],FT:5.8,st:{jesus:J('oh','point',1185,{f:{seq:[[0,'j.think'],[1.2,'j.oh'],[2.6,'j.point'],[3.4,'j.point2'],[4.2,'j.point']],end:5.4,hop:[1,30,2.5,3.2]}}),dis:man('da','oh','think',990,{f:{p:['da.oh','da.think'],sp:2,w:[2,5]},snd:[['note',[2.4],740]]}),boy:kid('boy','joy','wave',805,{y:965}),bird:bird(790,440)},
 snd:[['note',[1.2],659],['note',[2.4],784]],fx:[['word','等一下！',1150,500,1.2,4.6,'red']]},
{bg:'bg.8',sk:[1315,975],FT:6.4,st:{jesus:J('joy','wave',985,{y:915,a:{p:['j.wave','j.joy'],sp:2},f:{p:['j.wave','j.joy'],sp:1.6,w:[.3,5.4]}}),dis:man('da','bow','stand',1205),boy:kw('boy',790,{f:{p:['boy.walk2','boy.walk'],sp:5,w:[.3,3],kf:[[0,0,0],[3,110,0],[5,110,0],[6.2,0,0]]}}),girl:kw('girl',880,{y:990,s:.38,f:{p:['girl.walk2','girl.walk'],sp:5,w:[.8,3.6],kf:[[0,0,0],[.8,0,0],[3.6,90,0],[5,90,0],[6.2,0,0]]}})},
 snd:[['wood',[.4,.8,1.2,1.6,2,2.4],240],['win',[3.2]]],fx:[['word','到我這裡來',985,470,.4,5.4,'gold'],['hearts',985,640,3,6],['dust',850,970,.6,3]]},
{bg:'bg.9',sk:[1315,975],FT:5.8,st:{jesus:J('clap','stand',985,{y:925}),boy:kj('boy',1170),girl:kj('girl',805),bfly:bfly(1200,430)},
 snd:[['note',[.3,.9,1.5,2.1],523],['note',[.6,1.2,1.8],659]],fx:[['word','天國是你們的',985,480,.4,4.6,'gold'],['spark',985,700,.6,5,150],['notes',800,700,.6,4]]},
{bg:'bg.10',sk:[1315,975],FT:6,st:{hug:hug(985,'',{y:920,s:.6}),girl:kj('girl',1185,{y:965}),mom:man('mom','clap','stand',790),dog:dog(725,{y:1002,s:.34})},
 snd:[['win',[.5]],['laugh',[1.6]]],fx:[['hearts',1000,640,.6,5.4],['word','抱高高！',985,450,.5,4,'red']]},
{bg:'bg.11',sk:[700,985],FT:6.2,st:{hug:hug(985,'g',{y:920,s:.6,snd:[['note',[.5],523],['note',[1.2],659],['note',[1.9],784]]}),boy:kid('boy','bow','stand',1195,{y:962}),mom:man('mom','clap','bow',790),bird:bird(790,440)},
 snd:[['note',[.5],523],['note',[1.2],659],['note',[1.9],784],['note',[2.6],1046]],fx:[['word','祝福你',985,450,.6,4.8,'gold'],['spark',985,600,.4,5.4,190],['spark',1195,820,1.6,5,90]]},
{bg:'bg.12',sk:[1315,985],FT:6.2,st:{jesus:J('wave','wave2',985),mom:man('mom','wave','wave2',1190),boy:kj('boy',810),sheep:sheep(725,{y:1000,s:.34})},
 snd:END,fx:[['confetti',.3,5.8],['word','耶穌愛你',985,460,.6,5,'red'],['hearts',985,640,1,5]]}]});
}

START();
