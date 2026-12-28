// audio.js
// Native, local en-US speech takes priority. The small, locally synthesized
// phrase bank keeps the alphabet audible on devices without offline voices.
const sounds=(()=>{
 const bank={"Play to unlock!": "assets/audio/00-play-to-unlock.mp3", "Look at all your treasures!": "assets/audio/01-look-at-all-your-treasures.mp3", "Great job!": "assets/audio/02-great-job.mp3", "A": "assets/audio/03-a.mp3", "A! Which one starts with A?": "assets/audio/04-a-which-one-starts-with-a.mp3", "A is for Apple!": "assets/audio/05-a-is-for-apple.mp3", "B": "assets/audio/06-b.mp3", "B! Which one starts with B?": "assets/audio/07-b-which-one-starts-with-b.mp3", "B is for Ball!": "assets/audio/08-b-is-for-ball.mp3", "C": "assets/audio/09-c.mp3", "C! Which one starts with C?": "assets/audio/10-c-which-one-starts-with-c.mp3", "C is for Cat!": "assets/audio/11-c-is-for-cat.mp3", "D": "assets/audio/12-d.mp3", "D! Which one starts with D?": "assets/audio/13-d-which-one-starts-with-d.mp3", "D is for Dog!": "assets/audio/14-d-is-for-dog.mp3", "E": "assets/audio/15-e.mp3", "E! Which one starts with E?": "assets/audio/16-e-which-one-starts-with-e.mp3", "E is for Egg!": "assets/audio/17-e-is-for-egg.mp3", "F": "assets/audio/18-f.mp3", "F! Which one starts with F?": "assets/audio/19-f-which-one-starts-with-f.mp3", "F is for Fish!": "assets/audio/20-f-is-for-fish.mp3", "G": "assets/audio/21-g.mp3", "G! Which one starts with G?": "assets/audio/22-g-which-one-starts-with-g.mp3", "G is for Grapes!": "assets/audio/23-g-is-for-grapes.mp3", "H": "assets/audio/24-h.mp3", "H! Which one starts with H?": "assets/audio/25-h-which-one-starts-with-h.mp3", "H is for Hat!": "assets/audio/26-h-is-for-hat.mp3", "I": "assets/audio/27-i.mp3", "I! Which one starts with I?": "assets/audio/28-i-which-one-starts-with-i.mp3", "I is for Igloo!": "assets/audio/29-i-is-for-igloo.mp3", "J": "assets/audio/30-j.mp3", "J! Which one starts with J?": "assets/audio/31-j-which-one-starts-with-j.mp3", "J is for Jam!": "assets/audio/32-j-is-for-jam.mp3", "K": "assets/audio/33-k.mp3", "K! Which one starts with K?": "assets/audio/34-k-which-one-starts-with-k.mp3", "K is for Kite!": "assets/audio/35-k-is-for-kite.mp3", "L": "assets/audio/36-l.mp3", "L! Which one starts with L?": "assets/audio/37-l-which-one-starts-with-l.mp3", "L is for Lion!": "assets/audio/38-l-is-for-lion.mp3", "M": "assets/audio/39-m.mp3", "M! Which one starts with M?": "assets/audio/40-m-which-one-starts-with-m.mp3", "M is for Milk!": "assets/audio/41-m-is-for-milk.mp3", "N": "assets/audio/42-n.mp3", "N! Which one starts with N?": "assets/audio/43-n-which-one-starts-with-n.mp3", "N is for Nut!": "assets/audio/44-n-is-for-nut.mp3", "O": "assets/audio/45-o.mp3", "O! Which one starts with O?": "assets/audio/46-o-which-one-starts-with-o.mp3", "O is for Owl!": "assets/audio/47-o-is-for-owl.mp3", "P": "assets/audio/48-p.mp3", "P! Which one starts with P?": "assets/audio/49-p-which-one-starts-with-p.mp3", "P is for Pig!": "assets/audio/50-p-is-for-pig.mp3", "Q": "assets/audio/51-q.mp3", "Q! Which one starts with Q?": "assets/audio/52-q-which-one-starts-with-q.mp3", "Q is for Queen!": "assets/audio/53-q-is-for-queen.mp3", "R": "assets/audio/54-r.mp3", "R! Which one starts with R?": "assets/audio/55-r-which-one-starts-with-r.mp3", "R is for Robot!": "assets/audio/56-r-is-for-robot.mp3", "S": "assets/audio/57-s.mp3", "S! Which one starts with S?": "assets/audio/58-s-which-one-starts-with-s.mp3", "S is for Sun!": "assets/audio/59-s-is-for-sun.mp3", "T": "assets/audio/60-t.mp3", "T! Which one starts with T?": "assets/audio/61-t-which-one-starts-with-t.mp3", "T is for Train!": "assets/audio/62-t-is-for-train.mp3", "U": "assets/audio/63-u.mp3", "U! Which one starts with U?": "assets/audio/64-u-which-one-starts-with-u.mp3", "U is for Umbrella!": "assets/audio/65-u-is-for-umbrella.mp3", "V": "assets/audio/66-v.mp3", "V! Which one starts with V?": "assets/audio/67-v-which-one-starts-with-v.mp3", "V is for Van!": "assets/audio/68-v-is-for-van.mp3", "W": "assets/audio/69-w.mp3", "W! Which one starts with W?": "assets/audio/70-w-which-one-starts-with-w.mp3", "W is for Whale!": "assets/audio/71-w-is-for-whale.mp3", "X": "assets/audio/72-x.mp3", "X! Which one starts with X?": "assets/audio/73-x-which-one-starts-with-x.mp3", "X is for Xylophone!": "assets/audio/74-x-is-for-xylophone.mp3", "Y": "assets/audio/75-y.mp3", "Y! Which one starts with Y?": "assets/audio/76-y-which-one-starts-with-y.mp3", "Y is for Yo-yo!": "assets/audio/77-y-is-for-yo-yo.mp3", "Z": "assets/audio/78-z.mp3", "Z! Which one starts with Z?": "assets/audio/79-z-which-one-starts-with-z.mp3", "Z is for Zebra!": "assets/audio/80-z-is-for-zebra.mp3"};
 let ctx,active=null,serial=0,finish=null,guard,pending=false;
 const synth=window.speechSynthesis;
 function unlock(){
  try{
   if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{}
 }
 function stop(){
  ++serial; clearTimeout(guard);
  if(active){try{active.stop()}catch{} active=null}
  try{synth?.cancel()}catch{}
  if(finish) finish();
  pending=false;
 }
 const cache=new Map();
 function decode(key){
  if(!cache.has(key)){
   cache.set(key,fetch(bank[key]).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})
    .then(b=>new Promise((resolve,reject)=>ctx.decodeAudioData(b,resolve,reject)))
    .catch(e=>{cache.delete(key);throw e}));
  }
  return cache.get(key);
 }
 function speakEn(text){
  stop();unlock();
  const id=serial;
  pending=true;
  return new Promise(resolve=>{
   let done=false,fallback=false;
   function end(){
    if(done)return;
    done=true;
    if(id===serial){clearTimeout(guard);pending=false;active=null;finish=null}
    resolve();
   }
   finish=end;
   async function local(){
    if(fallback||done||id!==serial)return;
    fallback=true;
    clearTimeout(guard);
    try{
     synth?.cancel();
     const keys=text.startsWith('Great job! ')?['Great job!',text.slice(11)]:[text];
     if(!ctx||!keys.every(k=>bank[k]))return end();
     const clips=await Promise.all(keys.map(decode));
     let i=0;
     function next(){
      if(done||id!==serial||i===clips.length)return end();
      const src=ctx.createBufferSource();
      src.buffer=clips[i++];src.connect(ctx.destination);src.onended=next;active=src;src.start();
     }
     if(id!==serial||done)return end();
     guard=setTimeout(end,6500);next();
    }catch{end()}
   }
   try{
    const voice=synth?.getVoices().filter(v=>v.localService&&/^en[_-]US$/i.test(v.lang))
      .sort((a,b)=>Number(/Samantha|Zira|Ava|Aria/i.test(b.name))-Number(/Samantha|Zira|Ava|Aria/i.test(a.name)))[0];
    // TTS reads a lone uppercase letter as "capital B"; use the recorded clip.
    if(text.length===1||!voice||!window.SpeechSynthesisUtterance)return local();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='en-US';u.voice=voice;u.rate=.9;u.pitch=1.05;
    u.onstart=()=>{if(id===serial&&!fallback&&!done){clearTimeout(guard);guard=setTimeout(end,6800)}};
    u.onend=()=>{if(!fallback)end()};
    u.onerror=local;guard=setTimeout(local,1350);
    synth.cancel();synth.speak(u);
   }catch{local()}
  });
 }
 function sfx(type){
  unlock(); if(!ctx)return;
  function tone(hz,delay,duration,level,to=hz){
   const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay;
   osc.type='sine';osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(to,t+duration);
   amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(level,t+.008);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
   osc.connect(amp);amp.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01);
  }
  if(type==='win')[523.25,659.25,784,1046.5].forEach((f,i)=>{tone(f,i*.085,.195,.14);tone(f*2,i*.085,.09,.032)});
  else if(type==='try'){tone(329.63,0,.11,.14);tone(261.63,.11,.11,.14)}
  else if(type==='hint')tone(880,0,.25,.13);
  else tone(520,0,.06,.15,620);
 }
 try{synth?.getVoices()}catch{}
 return{unlock,stop,speakEn,sfx,get busy(){return pending}};
})();
