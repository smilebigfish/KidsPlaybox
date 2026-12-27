'use strict';
const T=THREE, PI=Math.PI,TAU=2*PI, sin=Math.sin,cos=Math.cos,abs=Math.abs, hypot=Math.hypot, min=Math.min,max=Math.max,sqrt=Math.sqrt;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(), X=V(1),Y=V(0,1),Z=V(0,0,1),ZERO=V();
const clamp=(x,a=0,b=1)=>min(max(x,a),b),mix=(a,b,p)=>a+(b-a)*p,sq=x=>x*x,rgba=(c,a=1)=>'rgba('+c.map(k=>clamp(Math.round(k),0,255)).join(',')+','+clamp(a)+')';
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)), yaw=a=>Q().setFromAxisAngle(Y,a),pitch=a=>Q().setFromAxisAngle(X,a),roll=a=>Q().setFromAxisAngle(Z,a);
const flat=pitch(-PI/2), side=yaw(PI/2);
const glass=[[14,155,227],[255,107,13],[255,201,12],[0,179,102],[151,63,200],[232,31,40]];
const blend=(a,b,x)=>a.map((k,i)=>mix(k,b[i],x)),lum=(c,t)=>c.map(x=>x*t);
const ice=[157,247,255],white=[255,251,240],black=[19,8,13];
const W0=-10, W1=9.6, D0=-4.65, D1=4.95;
let W,H,scale,focal,angle=.87,tilt=.345,distance=15.4,target=V(0,2.15,0),cam=new T.PerspectiveCamera(32.8,1,.04,150),right=V(),up=V(),forward=V(),eye=cam.position;
let day=0,lamp=1,beam=.65,warm=.62,muted=false,aim=0;
let preset=0,tiles=[],uid=0,selected=null,over=null,drag=null,ghost=null,playing=false,anim=0,shaking=0,fast=false,need=true,saveSoon=false,stopFast=0,homeTween=null,bounce=null;
let pickList=[],projection=[],playPivot=V();
const defaults=[0,1,3,2,5,4,0,4];
const LOW_LIGHT=.65, MODEL_LIGHT=2.83;
let lift=MODEL_LIGHT;
const canvas=()=>document.createElement('canvas');
const overlay=fx.getContext('2d'),room=canvas(),scene=canvas();
let ctx=scene.getContext('2d',{alpha:false}),out,webgl=null;
const mobile=()=> W/H<.9;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function outputSetup(){
 // Perspective geometry and optical shading are shared by the GPU and software display paths.
 try{
 const surface=canvas();const gl=surface.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
 if(gl){
 const renderer=new T.WebGLRenderer({canvas:surface,context:gl,alpha:false});
 const tex=new T.CanvasTexture(scene);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
 const pass=new T.ShaderMaterial({uniforms:{uImage:{value:tex},dx:{value:new T.Vector2()}},
 vertexShader:'varying vec2 t; void main(){t=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D uImage; uniform vec2 dx; varying vec2 t;
 vec3 tap(vec2 v){return texture2D(uImage,t+v*dx).rgb;}
 void main(){
 vec3 c=tap(vec2(0.)); vec2 v=t-.5;
 float d=smoothstep(.22,.57,length(v*vec2(1.,.86)));
 vec3 nearSum=vec3(0.);vec3 glow=vec3(0.);
 for(int i=0;i<6;i++){float a=float(i)*1.04719755;vec2 u=vec2(cos(a),sin(a));
 nearSum+=tap(u*(1.+.7*d));vec3 g=tap(u*3.8);glow+=max(g-.79,vec3(0.));}
 c=mix(c,nearSum/6.,.32*d)+.034*glow;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 gl_FragColor=vec4(c+grain*.011,1.);}`,depthTest:false,depthWrite:false});
 const s=new T.Scene(),eye2=new T.OrthographicCamera(-1,1,1,-1,0,2);s.add(new T.Mesh(new T.PlaneGeometry(2,2),pass));
 const opticalScene=new T.Scene(),meshGeometry=new T.BufferGeometry();
 const XYZ=new T.BufferAttribute(new Float32Array(124*12*3),3).setUsage(T.DynamicDrawUsage),normals=XYZ.clone(),tones=XYZ.clone();
 meshGeometry.setAttribute('position',XYZ);meshGeometry.setAttribute('normal',normals);meshGeometry.setAttribute('tint',tones);
 const coat=new T.ShaderMaterial({
 uniforms:{uImage:{value:tex},dx:pass.uniforms.dx,keyPos:{value:V()},lampOn:{value:1},density:{value:1}},
 vertexShader:`
 attribute vec3 tint;
 varying vec3 worldPos; varying vec3 lightTint; varying vec3 fNormal;
 void main(){
  worldPos=position;lightTint=tint;fNormal=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec3 worldPos; varying vec3 lightTint; varying vec3 fNormal;
 uniform sampler2D uImage;
 uniform vec3 keyPos;
 uniform float lampOn; uniform float density; uniform vec2 dx;
 void main(){
 vec3 e=normalize(cameraPosition-worldPos);
 vec3 n=faceforward(normalize(fNormal),-e,normalize(fNormal));
 vec3 l=normalize(keyPos-worldPos);
 vec3 r=reflect(-e,n);
 float incidence=max(.0,dot(n,e));
 float F=.044+.956*pow(max(0.,1.-incidence),5.);
 vec2 uv=gl_FragCoord.xy*dx;
 vec3 dir=refract(-e,n,1./1.49);
 vec2 offset=(mat3(viewMatrix)*dir).xy*dx*density*(2.4+F*1.6);
 vec3 pane=texture2D(uImage,uv).rgb;
 vec3 through=vec3(texture2D(uImage,uv+offset*1.06).r,texture2D(uImage,uv+offset).g,texture2D(uImage,uv+offset*.94).b);
 float hot=pow(max(0.,dot(r,l)),52.)*lampOn;
 float sheen=smoothstep(.55,.92,r.y)*.085;
 vec3 c=mix(pane,through,.145);
 c+=vec3(.78,.89,1.)*(.011+F*.065+sheen*.44)+vec3(1.,.91,.72)*hot*.24+lightTint*(.022*lampOn);
 gl_FragColor=vec4(c,1.);
 }`,side:T.DoubleSide});
 const plastic=new T.Mesh(meshGeometry,coat);plastic.frustumCulled=false;opticalScene.add(plastic);
 function surfaces(){
 let count=0;
 for(let f of projection){
 if(!f.poly||f.voids.length||f.d<.5)continue;
 let rim=inscribed(f.poly,.104*min(f.w,f.h,f.s));
 if(rim.length>6)continue;
 let verts=rim.map(pt=>space(f.p,f.q,pt[0],pt[1],.018*f.front));
 let tint=glass[f.c];
 for(let j=1;j+1<verts.length;j++)for(let p of [verts[0],verts[j],verts[j+1]]){
 XYZ.setXYZ(count,p.x,p.y,p.z);normals.setXYZ(count,f.n.x,f.n.y,f.n.z);
 tones.setXYZ(count,tint[0]/255,tint[1]/255,tint[2]/255);count++
 }
 }
 meshGeometry.setDrawRange(0,count);
 XYZ.needsUpdate=normals.needsUpdate=tones.needsUpdate=true;
 coat.uniforms.keyPos.value.copy(lampHead);coat.uniforms.lampOn.value=lamp;coat.uniforms.density.value=scale
 }
 renderer.autoClear=false;let gpuLost=false;renderer.debug.onShaderError=()=>{gpuLost=true};
 function useCanvas(){gpuLost=true;webgl=null;surface.remove();world.style.opacity='1';out.drawImage(scene,0,0)}
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();useCanvas()});
 webgl=()=>{
 try{
 tex.needsUpdate=true;pass.uniforms.dx.value.set(1/scene.width,1/scene.height);
 renderer.clear();renderer.render(s,eye2);surfaces();renderer.render(opticalScene,cam);
 if(gpuLost){useCanvas();return}
 if(!surface.isConnected){surface.id='glass-frame';surface.style.pointerEvents='none';world.before(surface);world.style.opacity='0'}
 }catch{useCanvas()}
 };
 webgl.resize=(w,h)=>renderer.setSize(w,h,false);
 }
 }catch(e){webgl=null}
 out=world.getContext('2d',{alpha:false});
}
function size(){
 W=innerWidth;H=innerHeight;scale=min(2.1,max(1,devicePixelRatio),sqrt(4200000/(W*H)));
 if(devicePixelRatio===1&&W*H<1850000)scale=1.27;
 let w=Math.round(W*scale),h=Math.round(H*scale);
 fx.width=scene.width=w;fx.height=scene.height=h;
 overlay.setTransform(scale,0,0,scale,0,0);ctx.setTransform(scale,0,0,scale,0,0);
 world.width=w;world.height=h;if(webgl)webgl.resize(w,h);
 dirtyRoom();need=true
}
function camera(){
 cam.aspect=W/H;cam.fov=32.8;cam.updateProjectionMatrix();
 focal=H*.5/Math.tan(cam.fov*PI/360)*min(1,(W/H)/1.57);
 if(mobile())focal*=preset<0?1.045:1.22;
 const elements=cam.projectionMatrix.elements;elements[0]=2*focal/W;elements[5]=2*focal/H;elements[8]=1-2*centerX()/W;elements[9]=2*centerY()/H-1;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 eye.set(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(distance).add(target);
 cam.lookAt(target);cam.updateMatrixWorld();
 right.set(cos(angle),0,-sin(angle));up.set(-sin(angle)*sin(tilt),cos(tilt),-cos(angle)*sin(tilt));forward.copy(target).sub(eye).normalize();
 updateCube(angle,tilt)
}
function centerX(){return W*(mobile()?.56:.5)}
function centerY(){return H*(mobile()?.46:.5)}
function screen(p){
 const x=p.x-eye.x,y=p.y-eye.y,z=p.z-eye.z,d=forward.x*x+forward.y*y+forward.z*z;
 const f=focal/max(.09,d);
 return [centerX()+(x*right.x+z*right.z)*f,centerY()-(x*up.x+y*up.y+z*up.z)*f,d]
}
const ray=(x,y)=>forward.clone().multiplyScalar(focal).addScaledVector(right,x-centerX()).addScaledVector(up,centerY()-y).normalize();
function onY(x,y,height){let v=ray(x,y);let t=v.y<-.001?(height-eye.y)/v.y:distance+9;return eye.clone().addScaledVector(v,t)}
function space(p,q,x,y,z=0){return V(x,y,z).applyQuaternion(q).add(p)}
const sqPts=(w=1,h=1)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
function shape(t){
 let w=t.w,h=t.h;
 if(t.kind==='triangle')return [[-w/2,-h/2],[w/2,-h/2],[0,h/2]];
 if(t.kind==='wind')return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-.06*w,h/2]];
 if(t.kind==='fin')return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2]];
 if(t.kind==='hex')return times(6,i=>[cos(i*PI/3)*w/2,sin(i*PI/3)*w/2]);
 return sqPts(w,h)
}
function holes(t){
 const w=t.w,h=t.h,b=.096*min(1,w,h);
 if(t.kind==='window')return times(4,i=>sqPts((w-3*b)/2,(h-3*b)/2).map(([x,y])=>[x+(i%2?1:-1)*(w-b)/4,y+(i>1?1:-1)*(h-b)/4]));
 if(t.kind==='door'){let r=w*.5-b*1.27,y=h/2-r-b*1.32;return [[[-r,-h/2+b],[r,-h/2+b],...times(21,i=>[r*cos(i*PI/20),y+r*sin(i*PI/20)])]]}
 return []
}
function create(kind,c,p,q=Q(),group='main',w=1,h=1,s=1){
 if(kind==='rect'&&w===1&&h===1){w=1.62;h=.68}
 if(kind==='large')w=h=1.75;
 if(kind==='triangle'&&h===1)h=.866;
 if(kind==='hex')w=h=1.4;
 if(kind==='wheels'){w=2;h=1.82}
 return {id:++uid,kind,c,p,q:q.clone(),group,w:w*s,h:h*s,s}
}
function makeModel(index){
 tiles=[];uid=0;
 function put(kind,c,x,y,z,q=Q(),w=1,h=1){let t=create(kind,c,V(x,y,z),q,'main',w,h);tiles.push(t);return t}
 function box(x,y,z,s,colors,kinds=['square'],twist=0){
 for(let i=0;i<4;i++){
 const a=i*PI/2+twist,q=yaw(a);put(kinds[i%kinds.length],colors[i%colors.length],x+s*sin(a)/2,y+s/2,z+s*cos(a)/2,q,s,s)
 }}
 function peak(x,y,z,s,h,colors,n=4,twist=0){
 const radius=s/(2*Math.tan(PI/n)),len=hypot(h,radius);
 for(let i=0;i<n;i++){const a=twist+i*TAU/n;put('triangle',colors[i%colors.length],x+sin(a)*radius/2,y+h/2,z+cos(a)*radius/2,yaw(a).multiply(pitch(-Math.atan2(radius,h))),s,len)}
 }
 if(index===0){
 const b=.87;
 for(let a of [-1,1])put('wheels',a>0?5:0,0,.44,a*1.005,Q());
 for(let j=0;j<4;j++)for(let a of [-1,1]){
 let z=1.5-j;
 put('square',a>0?[1,3,4,5][j]:[0,2,3,0][j],a,b+.5,z,side);
 put('square',a>0?[5,5,0,0][j]:[1,2,4,5][j],a*.5,b,z,flat);
 }
 for(let a of [-1,1]){
 put('door',a>0?2:4,a*.5,b+.5,2);
 put('square',a>0?2:0,a*.5,b+1,1.5,flat);
 put('square',a>0?4:2,a*.5,b+1.5,.78,pitch(-Math.atan(.44)),1,hypot(1,.44));
 put('wind',a>0?5:3,a,b+1.5,.5,side);
 put('window',a>0?2:1,a,b+1.5,-.5,side);
 put('square',a>0?2:0,a,b+1.5,-1.5,side);
 put('square',a>0?1:3,a*.5,b+.5,-2);
 put(a>0?'window':'square',a>0?4:5,a*.5,b+1.5,-2);
 for(let j=0;j<3;j++)put('square',a>0?[0,3,1][j]:[5,0,4][j],a*.5,b+2,.56-(j+.5)*2.56/3,flat,1,2.56/3);
 }
 const top=put('peak',0,-.11,3.645,-.64,Q(),1.13,.85);top.colors=[0,1,5,4];top.hover=true;
 }
 if(index===1){
 for(let a of [-1,1]){
 for(let j=0;j<3;j++)box(a*1.32,j*1.12,0,1.12,[[3,0,4,1],[2,1,5,3],[0,4,5,2]][j].map(c=>a>0?(c+2)%6:c),j===1?['door','window']:j===2?['window','door']:['square']);
 peak(a*1.32,3.36,0,1.12,1.28,a<0?[5,1,2,0]:[4,0,3,5]);
 }
 put('door',1,0,.76,.56,Q(),1.52,1.52);put('window',5,0,1.96,.56,Q(),1.52,.88);
 put('door',3,0,.76,-.56,Q(),1.52,1.52);put('square',0,0,1.96,-.56,Q(),1.52,.88);
 put('square',2,0,2.4,0,flat,1.52,1.12);
 for(let i=-1;i<2;i++)put('square',[0,5,2][i+1],i*.55,2.62,.56,Q(),.38,.44);
 }
 if(index===2){
 for(let j=0;j<4;j++){
 let s=[1.28,1.1,.97,1.09][j],r=.866*s;
 for(let i=0;i<6;i++){let a=PI/6+i*PI/3;put(j===3?'window':(i===0&&j===0)?'door':'square',[[0,4],[5,1],[2,5],[2,1]][j][i%2],r*sin(a),j+.5,r*cos(a),yaw(a),s,1)}
 let f=put('hex',[4,2,5,0][j],0,j+1,0,flat);f.w=s*2.03;f.h=f.w;
 }
 peak(0,4,0,1.09,1.12,[0,5,4,1,5,3],6,PI/6);
 }
 if(index===3){
 for(let j=0;j<3;j++)box(0,.43+j*1.07,0,1.07,[[0,4,3,0],[1,5,2,1],[0,3,0,4]][j],j===2?['window','door']:['square']);
 peak(0,3.64,0,1.07,1.51,[5,1,5,2]);
 for(let i=0;i<4;i++){
 let a=PI/4+i*PI/2;put('fin',i%2?5:1,1.174*sin(a),.82,1.174*cos(a),yaw(a+PI/2),.84,1.62)
 }
 put('square',2,0,.44,0,flat,1.07,1.07);
 }
 if(index===4){
 for(let i=0;i<5;i++){let z=2-i;
 for(let a of [-1,1]){
 put(i===0||i===4?'door':i%2?'window':'square',[5,1,2,3,0][i],a*1.14,.65,z,side,1,1.3);
 put('rect',[5,2,1,0,4][i],a*.57,1.83,z,roll(-a*Math.atan2(1.06,1.14)).multiply(flat),1.557,1);
 put('square',[4,0,3,2,1][i],a*.57,.054,z,flat,1.14,1);
 }
 }
 for(let i of [-1,1])put('triangle',i===1?2:0,0,1.83,i*2.5,Q(),2.28,1.06)
 }
 let begin=tiles.length;
 for(let a of [-1,1]){
 let x=-6.76,z=.08-a*.55;
 box(x,0,z,1,[a>0?5:0,a>0?5:3,0,4]);
 box(x,1,z,1,[1,a>0?0:1,3,5],a>0?['window','door','square','square']:['square','window','square','square']);
 peak(x,2,z,1,1.29,a>0?[5,3,2,0]:[2,4,3,1])
 }
 let rx=-5.72,rz=-2.02;
 for(let j=0;j<3;j++)box(rx,.32+j*.52,rz,.52,[[4,0],[1,1],[2,3]][j],['square'],.39);
 peak(rx,1.88,rz,.52,.62,[1,2,5,0],4,.39);
 for(let i=0;i<3;i++){let a=i*TAU/3+.96;put('fin',i===0?1:5,rx+.54*sin(a),.39,rz+.54*cos(a),yaw(a+PI/2),.49,.77)}
 tiles.slice(begin).forEach(t=>{t.group='back';t.w*=.89;t.h*=.89;t.s=.89;t.p.y*=.89;let x=t.p.x< -6.0?-6.76:-5.72;t.p.x=x+(t.p.x-x)*.89;if(x===-6.76)t.p.z=.08+(t.p.z-.08)*.89;else {t.p.z=-1.67+(t.p.z+2.02)*.89;t.p.x-=.25}});
 let loose=[
 ['large',0,-2.87,3.72,-.63,.86],['square',5,-4.47,2.36,-.63,.91],['square',2,-5.24,1.23,-.72,.8],
 ['window',4,-4.15,.94,-.84,.82],['square',3,-3.32,1.75,1.36,.78],['triangle',0,-5.51,-.34,.28,.69],
 ['window',1,-.75,3.83,-1.1,.97],['triangle',4,.44,3.51,.53,.94],['triangle',2,2.43,.31,.7,.92],
 ['square',3,2.23,-3.14,1.92,1.0],['rect',0,3.65,-1.41,.72,.89],['hex',4,3.82,-2.91,-.63,.92],
 ['hex',2,5.48,-1.6,.29,.96],['square',3,3.48,-.13,1.97,.77],['rect',5,4.71,-.42,.62,.9],
 ['door',3,3.42,1.29,-.2,1],['wheels',0,5.23,-3.45,.57,.59],['triangle',5,5.85,.5,.31,1],
 ['door',0,-2.98,-3.42,.5,1],['square',4,-3.7,-2.32,-.6,.82]
 ];
 for(let [k,c,x,z,a,s] of loose)tiles.push(create(k,c,V(x,k==='wheels'?.44*s:.054*s,z),yaw(a).multiply(k==='wheels'?Q():flat),'loose',1,1,s));
}
function frames(t,p=t.p,q=t.q){
 if(t.kind!=='peak')return [{t,p,q,c:t.c,kind:t.kind,w:t.w,h:t.h,s:t.s}];
 let l=hypot(t.h,t.w/2);
 return times(4,i=>{
 let a=i*PI/2;return {t,p:space(p,q,sin(a)*t.w*.25,t.h/2,cos(a)*t.w*.25),q:q.clone().multiply(yaw(a)).multiply(pitch(-Math.atan2(t.w*.5,t.h))),kind:'triangle',w:t.w,h:l,c:t.colors[i],s:t.s}
 })
}
function poseOf(t){
 let p=t.p.clone(),q=t.q.clone();
 if(playing&&preset===-1&&t.group==='custom'){
 const rot=yaw(anim*.55);q.premultiply(rot);p.sub(playPivot).applyQuaternion(rot).add(playPivot)
 }
 if(t.group==='main'&&playing){
 const a=anim;
 if(preset===0){
 if(t.hover)p.set(0,2.927,-.72);
 const r=.21*sin(1.2*a);p.applyQuaternion(yaw(r));q.premultiply(yaw(r));p.z+=.94*sin(a*1.72);p.y+=.017*abs(sin(8.6*a))
 }else if(preset===3){
 const d=.74-.71*cos(a*1.58);p.y+=d;p.x+=.17*sin(2*a);let rot=yaw(a*.38);p.applyQuaternion(rot);q.premultiply(rot)
 }else{
 const r=yaw(a*(preset===2?.64:.39));q.premultiply(r);p.applyQuaternion(r);
 if(preset===1&&t.kind==='triangle')p.y+=.15*(1-cos(2.5*a));
 if(preset===4)p.y+=.24*(1-cos(a*3+t.p.z))
 }
 }
 if(shaking>0){
 let s=shaking,x=1-s,y=s*(.75+.25*s),off=t.group==='loose'?t.id:0;
 p.x+=.12*sin(59*x+off)*y;p.z+=.067*sin(71*x+off)*y;p.y+=abs(sin(41*x+off))*y*(t.group==='loose'?.29:.085);
 let rot=roll(.043*sin(49*x+off)*y);if(!off)p.applyQuaternion(rot);q.premultiply(rot)
 }
 if(bounce&&t.id===bounce.id){let k=1-bounce.t;let v=k*k*(1+1.6*(k-1));p.lerp(bounce.from,v);q.slerp(bounce.rot,v)}
 return {p,q}
}
function rebuild(){
 projection=[];
 for(let t of tiles){
 let {p,q}=poseOf(t);
 for(let f of frames(t,p,q)){
 let a=screen(f.p),n=Z.clone().applyQuaternion(f.q);
 let face={...f,n,d:a[2],a};
 if(f.kind!=='wheels'){
 face.poly=shape(f);face.voids=holes(f);face.pts=face.poly.map(([x,y])=>space(f.p,f.q,x,y));
 face.scr=face.pts.map(screen);
 face.front=n.dot(eye.clone().sub(f.p))>0?1:-1;
 }
 projection.push(face)
 }
 }
}


// Periodic oak grain and raked plaster. The room is sampled by intersecting camera rays
// with the table slab and two walls. Reuse the result until the light or camera moves.
let seed=318908;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const noise=Float32Array.from({length:65536},()=>random()-.5);
function smoothNoise(x,y){
 let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
 const i=a&255,j=(a+1)&255,k=(b&255)<<8,l=((b+1)&255)<<8;
 return mix(mix(noise[k+i],noise[k+j],u),mix(noise[l+i],noise[l+j],u),v)
}
let oak,plaster;
function materials(){
 oak=new Int8Array(2048*2048);plaster=new Int8Array(1024*1024);
 for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){
 let m=smoothNoise(i/8,j/8)*.36+smoothNoise(i/18,j/24)*.25;
 let n=smoothNoise(i/2,j/2)*.59+smoothNoise(i/4,j/5)*.38+(random()-.5)*.33;
 plaster[j*1024+i]=clamp(n*(9+28*abs(m))+(m+n*.5>.28?8:0)+(m+n*.5<-.33?-8:0)+smoothNoise(i/85,j/90)*3,-28,28)
 }
 for(let j=0;j<2048;j++){
 let strip=Math.floor(j/237);
 let shade=smoothNoise(strip*18,3)*12;
 let pore=smoothNoise(j*.36,strip*10)*10;
 let y=j*1.01;
 for(let i=0;i<2048;i++){
 let t=i*2+strip*139;
 let bend=15*smoothNoise(t*.00171,j*.005)+5*smoothNoise(t*.00355,j*.0105)+1.2*smoothNoise(t*.009,j*.009);
 let v=y+bend,ring=.5+.5*sin(v*.36+4*smoothNoise(t*.0016,v*.023));
 let grain=15*smoothNoise(t/535,v/25)+12*smoothNoise(t/140,v/4)+18*smoothNoise(t/43,v/1.5)+11*smoothNoise(t/9,v/1.3)+(random()-.5)*9;
 let pores=smoothNoise(t*.19,v*1.3);
 let g=grain+(ring-.5)*10-22*sq(sq(ring*ring*ring))+shade+pore*.47+(pores>.24?-27*(pores-.24)*3.4:0);
 if(j%237===0)g-=17;
 oak[j*2048+i]=clamp(g,-70,52)
 }
 }
}
let roomKey='';
function dirtyRoom(){roomKey='';frozenFor=null}
function background(){
 let density=fast?min(1,(drag?.mode==='camera'||drag?.mode==='lamp'||homeTween||skyGoal?640:942)/W):min(scale,1900/W,1350/H);
 let sw=Math.round(W*density),sh=Math.round(H*density);let key=[sw,sh,angle,tilt,distance,target.toArray(),lamp,day,beam,warm,aim,lift].join(',');
 if(roomKey!==key){
 roomKey=key;room.width=sw;room.height=sh;
 let g=room.getContext('2d',{alpha:false}),img=g.createImageData(sw,sh),pixels=img.data;
 prepareRoom(sw,sh,g);
 let cx=centerX()*density,cy=centerY()*density,fl=focal*density;
 const {x:ex,y:ey,z:ez}=eye;
 const fr=lamp*(.79+.27*warm),fg=lamp*(.91+.062*warm),fb=lamp*(1.24-.68*warm);
 let index=0;
 for(let j=0;j<sh;j++){
 let u=(cy-j)/fl,dx=forward.x+up.x*u-right.x*cx/fl,dy=forward.y+up.y*u,dz=forward.z+up.z*u-right.z*cx/fl;
 let tableT=dy<-.0001?-ey/dy:1e5;
 let zfade=sq((j-sh*.48)/sh);
 for(let i=0;i<sw;i++,dx+=right.x/fl,dz+=right.z/fl){
 let xt=(ex>W0&&dx<-.0001)?(W0-ex)/dx:1e5,zt=(ez>D0&&dz<-.0001)?(D0-ez)/dz:1e5;
 let x=ex+tableT*dx,z=ez+tableT*dz,red,green,blue;
 let vignet=1-(.478-.25*day)*(sq((i-sw*.5)/sw)+zfade);
 if(tableT<min(xt,zt)&&x<W1&&z<D1&&x>W0&&z>D0){
 let xi=((x-W0)*104)|0,zj=((z-D0)*211)|0;
 let k=(zj<<11)+xi;let wood=oak[k];
 if(tableT>15)wood=(wood*.6+.2*(oak[k+1]||0)+.2*(oak[k+2048]||0));
 let rim=clamp(min(z-D0,x-W0)*12),edge=clamp(min(D1-z,W1-x)*22);
 let amb=(.345+.422*day+.04*smoothNoise(.31*x,.32*z))*(.83+.17*rim)*(.75+.25*edge);
 let hot=sq(x-lampHead.x)+sq(z-lampHead.z),amount=receiver(index,x,0,z,true);
 let fill=lamp*(.07+.31/(1+hot*.29));
 let strength=amount*.71;
 let gloss=.068*strength;
 amb+=fill;
 unlit[index]=vignet*(202+wood)*amb;
 unlit[index+1]=vignet*((145+wood)*amb+day*7);
 unlit[index+2]=vignet*((91+wood*.84)*amb+day*15);
 let a=amb+strength*fr,b=amb+strength*fg,c=amb+strength*fb;
 red=(202+wood)*a+gloss*fr*235;
 green=(145+wood)*b+gloss*fg*334+day*7;
 blue=(91+wood*.84)*c+gloss*fb*483+day*15;
 if(edge<.38){red+=24*edge;green+=22*edge;blue+=19*edge}
 }else if(min(xt,zt)<1000&&min(xt,zt)<tableT+.001){
 let left=xt<zt,d=left?xt:zt,coord=left?ez+d*dz:ex+d*dx,y=ey+dy*d;
 let rough=1.3*plaster[(((y*173+8192)&1023)<<10)+((coord*171+8192)&1023)];
 let corner=left?coord-D0:coord-W0;
 let ao=1-.105/(1+abs(corner)*1.9)-.19/(1+max(y,.001)*15);
 let fall=left?sq(coord-1)+sq(y-3):sq(coord+2)+sq(y-3.5);
 let power=y<0?0:.86*(left?receiver(index,W0,y,coord,false,true):receiver(index,coord,y,D0,false));
 let a=(left?.397:.327)+day*.376+lamp*(left?.125:.113)/(1+fall/22);
 let under=y<0?.43:1;
 unlit[index]=vignet*under*((235+rough)*ao*a+3);
 unlit[index+1]=vignet*under*((213+rough)*ao*a+day*9);
 unlit[index+2]=vignet*under*((192+rough)*ao*a+day*13);
 red=under*((235+rough)*ao*(a+power*fr)+3);
 green=under*((213+rough)*ao*(a+power*fg)+day*9);
 blue=under*((192+rough)*ao*(a+power*fb)+day*13);
 if(left){red+=8;green+=3}
 }else{
 let h0=(dz<0?(D1-ez)/dz:1e6),h1=(dx<0?(W1-ex)/dx:1e6),d=min(h0,h1), yy=ey+dy*d;
 let g=clamp(.28+zfade*.51+day*.28);
 red=g*111;green=g*92;blue=g*81;
 for(let sideD of [h0,h1]){
 let yy=ey+dy*sideD,xx=ex+dx*sideD,zz=ez+dz*sideD;
 if(sideD>0&&yy<.002&&yy>-.32&&xx<W1+.002&&xx>W0&&zz<D1+.002&&zz>D0){
 let r=.38+day*.31+smoothNoise(xx*2,yy*77)*.096;
 red=159*r;green=105*r;blue=66*r;
 }else if(sideD>0&&yy<0&&yy>-5.7&&min(abs(xx-W0-.7),abs(xx-W1+.7),abs(zz-D0-.7),abs(zz-D1+.7))<.25&&xx<W1&&zz<D1){red=20;green=17;blue=15}
 }
 }
 pixels[index++]=red*vignet;pixels[index++]=green*vignet;pixels[index++]=blue*vignet;pixels[index++]=255;
 }}
 litBuffer=img
 }
 illuminate(room.getContext('2d'));
 ctx.drawImage(room,0,0,W,H)
}
function line(pts,col,w=1,close=false,fill=null){
 if(!pts.length)return;
 ctx.beginPath();trace(pts,close);
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(col&&w>0){ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()}
}
function trace(pts,close=true){ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);if(close)ctx.closePath()}
function poly(pts,col,edge=null,width=1){line(pts,edge,width,true,col)}
function path(pts,holes=[],col,border=null,w=1){
 ctx.beginPath();trace(pts);for(let a of holes)trace(a);
 if(col){ctx.fillStyle=col;ctx.fill('evenodd')}
 if(border){ctx.lineWidth=w;ctx.strokeStyle=border;ctx.stroke()}
}
function ellipse(p,rx,ry,color,stroke,w=1,theta=0){
 if(rx<=0||ry<=0)return;
 ctx.beginPath();ctx.ellipse(p[0],p[1],rx,ry,theta,0,TAU);
 if(color){ctx.fillStyle=color;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
}
function dot(p,r,c,stroke,w){ellipse(p,r,r,c,stroke,w)}
function gradient(a,b,list){let g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);for(let k=0;k<list.length;k++){let st=list[k];if(typeof st==='string')g.addColorStop(k/(list.length-1),st);else g.addColorStop(...st)}return g}
function glow(p,r,col,alpha,ry=r,rot=0){
 if(r<=0||ry<=0)return;
 ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(rot);ctx.scale(r,ry);
 let g=ctx.createRadialGradient(0,0,0,0,0,1);
 for(let [v,a] of [[0,1],[.3,.72],[.64,.22],[1,0]])g.addColorStop(v,rgba(col,alpha*a));
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function onTable(p){return screen(V(p.x,0,p.z))}
function shadow(p,r,s,alpha,c=black){let a=onTable(p);let f=focal/a[2];if(f>0)glow(a,r*f,c,alpha,s*f)}
function lerp2(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
function dist(a,b){return hypot(a[0]-b[0],a[1]-b[1])}
function avg(pts){let x=0,y=0;for(let p of pts){x+=p[0];y+=p[1]}return [x/pts.length,y/pts.length]}
function inset(pts,t){const c=avg(pts);return pts.map(p=>lerp2(p,c,t))}

// Spot-light space is independent of the viewing camera. Each interior surface
// attenuates the ray through it. The first room surface terminates that ray.
const projector={axis:V(),u:V(),v:V(),focus:V(),socket:V(),radius:.64};
let lampHead=V(),captureLamp=null;
const LAMP_X=-1.82,LAMP_Z=3.67;
const lampBase=V(-6.37,0,3.05);
function lampPose(){
 const narrow=clamp((1.78-W/H)*3.2);
 lampBase.set(-6.35+.43*narrow,0,3.05-.66*narrow);
 lampHead.set(LAMP_X+aim,lift,LAMP_Z);
 let o=projector;
 o.focus.set((preset<0?.64:.92)+aim*.05,clamp(lift*.52+.34,.47,2.5),-.13);
 o.axis.copy(o.focus).sub(lampHead).normalize();
 o.u.copy(o.axis).cross(Y).normalize();
 o.v.copy(o.u).cross(o.axis).normalize();
 o.socket.copy(lampHead).addScaledVector(o.axis,-1.17);
 o.radius=clamp(.245+beam*.835,.22,1.08)
}
const fluxCanvas=canvas(),flux=fluxCanvas.getContext('2d',{alpha:false,willReadFrequently:true});
let atlasSize=0,factor=0,lookup=null,unlit=null,litBuffer=null,roomOut=null,totals=null;
const transmittance=Uint8Array.from({length:256},(_,k)=>Math.round(255*Math.exp(-k*.018)));
const attenuation=[[63,25,2],[2,38,69],[1,10,64],[65,3,40],[21,58,3],[3,62,55]];
const opaque='rgb(255,255,255)';
function prepareRoom(sw,sh,g){
 const n=sw*sh;
 if(!lookup||lookup.length!==3*n){
 lookup=new Float32Array(n*3);totals=new Uint16Array(n*3);unlit=new Uint8ClampedArray(n*4)
 }
 roomOut=g.createImageData(sw,sh);
 lookup.fill(0);
}
function receiver(i,x,y,z,isFloor,left=false){
 const {axis:az,u,v,radius:r}=projector;
 let a=x-lampHead.x,b=y-lampHead.y,c=z-lampHead.z;
 let depth=az.x*a+az.y*b+az.z*c;
 if(depth<=.03||lamp<.001)return 0;
 let inv=1/depth;
 let hor=(u.x*a+u.z*c)*inv,vert=-(v.x*a+v.y*b+v.z*c)*inv;
 let r2=(hor*hor+vert*vert)/(r*r);
 if(r2>=1)return 0;
 const k=(i>>2)*3;
 lookup[k]=hor;lookup[k+1]=vert;lookup[k+2]=inv;
 let taper=clamp((1-r2)/.49);taper*=taper*(3-2*taper);
 const len2=a*a+b*b+c*c,incidence=(isFloor?-b:left?-a:-c)/sqrt(len2);
 const power=taper*(1-.39*r2)*clamp(.9/(.47+.79*r),.71,1.23)*(1.22/(.62+len2*.007));
 return power*sqrt(clamp(incidence))*1.06
}
// Light-space coordinates are (u/z, -v/z, 1/z). Clipping here also keeps tiles
// crossing the near plane, floor, or wall from casting backwards.
function insideCut(ps,dist){
 let out=[],a=ps.at(-1);
 if(!a)return out;
 let da=dist(a);
 for(let b of ps){
 let db=dist(b);
 if((da<0)!==(db<0))out.push(a.clone().lerp(b,da/(da-db)));
 if(db>=0)out.push(b);
 a=b;da=db
 }
 return out
}
function toLamp(p){
 let v=p.clone().sub(lampHead);
 return V(v.dot(projector.u),-v.dot(projector.v),v.dot(projector.axis))
}
function lightPolygon(pts){
 if(!pts.length)return [];
 let worldPoly=pts;
 if(pts.some(p=>p.y<0))worldPoly=insideCut(worldPoly,p=>p.y);
 if(pts.some(p=>p.z<D0))worldPoly=insideCut(worldPoly,p=>p.z-D0);
 if(pts.some(p=>p.x<W0))worldPoly=insideCut(worldPoly,p=>p.x-W0);
 let poly=worldPoly.map(toLamp);
 if(poly.some(p=>p.z<.055))poly=insideCut(poly,p=>p.z-.055);
 return poly.map(p=>[p.x/p.z,p.y/p.z,1/p.z])
}
function opticalDrawList(){
 const draws=[];
 function push(c,outer,openings=[]){
 let p=lightPolygon(outer);
 if(p.length<3)return;
 const r=projector.radius;
 if(p.every(x=>x[0]>r+.04)||p.every(x=>x[0]<-r-.04)||p.every(x=>x[1]>r+.04)||p.every(x=>x[1]<-r-.04))return;
 const loops=[p];for(let h of openings){let hole=lightPolygon(h);if(hole.length>=3)loops.push(hole)}
 draws.push({c,loops})
 }
 function slab(c,lower,upper,closed=true){
 if(closed){push(c,lower);push(c,upper)}
 for(let i=0;i<lower.length;i++){
 let j=(i+1)%lower.length;
 push(c,[lower[i],lower[j],upper[j],upper[i]])
 }
 }
 for(let f of projection){
 const {p,q,s,w,h}=f;
 const at=(x,y,z=0)=>space(p,q,x,y,z);
 if(f.kind==='wheels'){
 const deck=h0=>sqPts(1.95*s,1.86*s).map(([x,z])=>at(x,h0*s,z));
 slab(opaque,deck(.178),deck(.367));
 const tyre=x=>times(20,i=>at(x*s,s*(-.02+.413*cos(i*TAU/20)),s*(.24+.413*sin(i*TAU/20))));
 for(let sign of [-1,1])slab(opaque,tyre(1.18*sign),tyre(.858*sign));
 continue
 }
 let local=toLamp(p),reach=hypot(w,h)*.55;
 if(local.z< -reach||abs(local.x)>max(0,local.z)*projector.radius+reach*1.7||abs(local.y)>max(0,local.z)*projector.radius+reach*1.7)continue;
 let b=min(.096*s,.117*min(w,h)),thick=min(.044*s,.054*min(w,h)),outer=inscribed(f.poly,.009*s),inner=inscribed(f.poly,b);
 const holes=f.voids.length?f.voids:[inner];
 const loop=(poly,z=0)=>poly.map(([x,y])=>at(x,y,z));
 const oblique=abs(f.n.dot(lampHead.clone().sub(p).normalize()));
 const color=attenuation[f.c],density=min(1.85,1/max(.16,oblique));
 const body=rgba(lum(color,.82*density)),rim=rgba(color.map(k=>k*.72+12)),sides=rgba(color.map(k=>k*.38+8));
 if(!f.voids.length)push(body,loop(inner));
 // Two separate skins, the bevel and all internal openings use the actual outline.
 for(let d of [-thick,thick])push(rim,loop(outer,d),holes.map(h=>loop(h,d)));
 slab(sides,loop(outer,-thick),loop(outer,thick),false);
 for(let hole of holes)slab(sides,loop(hole,-thick),loop(hole,thick),false);
 let mid=inscribed(f.poly,b*.52);
 function strip(a,b,width,c){
 let dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy);if(!d)return;
 let u=dy*width*.5/d,v=-dx*width*.5/d;
 push(c,[at(a[0]+u,a[1]+v),at(b[0]+u,b[1]+v),at(b[0]-u,b[1]-v),at(a[0]-u,a[1]-v)])
 }
 for(let j=0;j<mid.length;j++){
 let a=mid[j],b0=mid[(j+1)%mid.length],len=dist(a,b0),count=len>1.27?4:2;
 if(!fast||projection.length<16){
 for(let k=0;k<count;k++){
 let pos=(k+.5)/count,l=min(.123*s/len,.31/count);
 strip(lerp2(a,b0,pos-l),lerp2(a,b0,pos+l),b*.39,opaque)
 }
 push(opaque,times(6,i=>at(a[0]+.027*s*cos(i*PI/3),a[1]+.027*s*sin(i*PI/3))))
 }
 if(!f.voids.length){
 strip(inner[j],avg(inner),.022*s,'rgb(43,43,43)');
 if(inner.length===4&&f.kind!=='rect')strip(lerp2(inner[j],inner[(j+1)%inner.length],.5),avg(inner),.012*s,'rgb(19,19,19)')
 }
 }
 }
 return draws
}
function densityMap(draws,du,dv){
 const n=atlasSize,half=n*.5;
 flux.globalCompositeOperation='source-over';flux.fillStyle='#000';flux.fillRect(0,0,n,n);
 flux.globalCompositeOperation='lighter';
 for(let {c,loops} of draws){
 flux.beginPath();
 for(let loop of loops){
 for(let j=0;j<loop.length;j++){
 let p=loop[j],u=half+(p[0]-p[2]*du)*factor,v=half+(p[1]-p[2]*dv)*factor;
 if(!j)flux.moveTo(u,v);else flux.lineTo(u,v)
 }
 flux.closePath()
 }
 flux.fillStyle=c;flux.fill('evenodd')
 }
 return flux.getImageData(0,0,n,n).data
}
// Integrate transmittance at an array of real emitter positions. For a particular
// sample, a surface at z and receiver at Z shift by du/z and du/Z respectively.
// This is why the penumbra shrinks as the panel touches the wall.
const discSamples=[[0,0],...times(8,i=>{let a=i*2.399963,r=.047*sqrt((i+1)/8);return [r*cos(a),r*sin(a)]})];
function illuminate(g){
 if(lamp<.001||!projection.length){g.putImageData(litBuffer,0,0);return}
 const moving=fast||!!bounce||!!drag, samples=moving?1:9;
 const n=moving?768:1152;atlasSize=n;factor=(n-6)*.5/projector.radius;
 if(fluxCanvas.width!==n)fluxCanvas.width=fluxCanvas.height=n;
 const draws=opticalDrawList(),uv=lookup,tau=transmittance,sum=totals,half=n/2;
 if(!draws.length){g.putImageData(litBuffer,0,0);return}
 sum.fill(0);
 for(let s=0;s<samples;s++){
 const [du,dv]=discSamples[s],map=densityMap(draws,du,dv);
 for(let k=0;k<uv.length;k+=3){
 const inv=uv[k+2];if(inv===0)continue;
 const x=(half+(uv[k]-inv*du)*factor)|0,y=(half+(uv[k+1]-inv*dv)*factor)|0;
 if(x<0||y<0||x>=n||y>=n){sum[k]+=255;sum[k+1]+=255;sum[k+2]+=255;continue}
 const b=(x+n*y)*4;
 sum[k]+=tau[map[b]];sum[k+1]+=tau[map[b+1]];sum[k+2]+=tau[map[b+2]]
 }
 }
 const pixels=roomOut.data,lit=litBuffer.data,base=unlit,den=1/(255*samples);
 pixels.set(lit);
 for(let k=0,i=0;k<uv.length;k+=3,i+=4){
 if(!uv[k+2])continue;
 pixels[i]=base[i]+(lit[i]-base[i])*sum[k]*den;
 pixels[i+1]=base[i+1]+(lit[i+1]-base[i+1])*sum[k+1]*den;
 pixels[i+2]=base[i+2]+(lit[i+2]-base[i+2])*sum[k+2]*den
 }
 g.putImageData(roomOut,0,0)
}
function tableShadows(){
 shadow(lampBase,1.36,.49,.77);
 for(let f of projection){
 if(f.kind==='wheels'){
 for(let i of [-1,1]){
 let p=space(f.p,f.q,i*1.022*f.s,-.02*f.s,.24*f.s);if(p.y<.59*f.s){shadow(p,.78*f.s,.242*f.s,.81);shadow(p,.49*f.s,.108*f.s,.94)}
 }
 shadow(f.p,1.69*f.s,.51*f.s,.35);
 continue
 }
 if(f.d<.1)continue;
 if(f.pts.some(p=>p.y<.15)){
 let sc=focal/f.d;
 let shape=f.pts.map(onTable);
 ctx.save();ctx.shadowColor='rgba(23,7,1,.66)';ctx.shadowBlur=max(2,sc*.053);ctx.shadowOffsetY=sc*.012;
 let h=f.voids.map(v=>v.map(([x,y])=>onTable(space(f.p,f.q,x,y))));
 path(shape,h,rgba([39,14,5],.25),'#1b0e0b55',sc*.051);ctx.restore()
 }
 }
}

function wire(points,c,width){
 let p=points.map(screen);ctx.beginPath();ctx.moveTo(...p[0].slice(0,2));
 for(let i=1;i+2<p.length;i+=3)ctx.bezierCurveTo(...p[i].slice(0,2),...p[i+1].slice(0,2),...p[i+2].slice(0,2));
 ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()
}
function tube(p,q,r,colors,outline='#090809aa',endCaps=true){
 let a=screen(p),b=screen(q),dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||.1;
 let ux=-dy/d,uy=dx/d,width=focal/a[2]*r;
 const shift=(p,k)=>[p[0]+ux*k,p[1]+uy*k];
 let g=gradient(shift(a,-width),shift(a,width),colors);
 let pts=[shift(a,-width),shift(b,-width),shift(b,width),shift(a,width)];
 poly(pts,g,outline,.65);
 if(endCaps)ellipse(a,width,width*.41,colors[2],outline,.6,Math.atan2(dy,dx)+PI/2)
}
function revolve(center,axis,r,steps=44){
 let b1=axis.clone().cross(abs(axis.y)<.9?Y:Z).normalize(),b2=axis.clone().cross(b1);
 return times(steps,i=>center.clone().addScaledVector(b1,r*cos(i*TAU/steps)).addScaledVector(b2,r*sin(i*TAU/steps)))
}
function lathe(p,axis,ringList,colors,closed=false){
 let base=screen(p),dir=screen(p.clone().add(axis));
 let theta=Math.atan2(dir[1]-base[1],dir[0]-base[0]),dx=-sin(theta),dy=cos(theta);
 let prev=null,cap;
 for(let [t,r] of ringList){
 let center=p.clone().addScaledVector(axis,t);
 let circle=revolve(center,axis,r,48);
 let curr=circle.map(screen);
 if(prev){
 let points=prev.concat(curr);
 let c=screen(center),rr=max(...points.map(v=>abs(dx*(v[0]-c[0])+dy*(v[1]-c[1]))));
 let g=gradient([c[0]-dx*rr,c[1]-dy*rr],[c[0]+dx*rr,c[1]+dy*rr],colors);
 let hull=convex(points);poly(hull,g,g,.5)
 }
 prev=curr;cap=curr
 }
 if(closed)poly(cap,closed);
 return cap
}
function convex(ps){
 ps=ps.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let out=[];
 function add(p){let i=out.length;while(i>=2){let a=out[i-2],b=out[i-1];if((b[0]-a[0])*(p[1]-b[1])-(p[0]-b[0])*(b[1]-a[1])>0)break;out.pop();i--}out.push(p)}
 for(let p of ps)add(p);
 let first=out;out=[];for(let p of ps.reverse())add(p);return first.slice(0,-1).concat(out.slice(0,-1))
}
const steel=['#211d1b','#6a6562','#484440','#272728','#141415','#343230'],chrome=['#262324','#716a61','#f2e9d6','#827b6d','#363333','#b2aa9b'];
function drawLamp(){
 let p=lampBase;
 let l=(x,y,z)=>V(x+p.x,y,z+p.z);
 const a=l(.04,.51,0),socket=projector.socket,c=socket.clone().add(V(-.12,.39,.13));
 const b=l(-.54+.11*aim,2.68+lift*.52,.79);
 const sc=focal/screen(p)[2];captureLamp=null;if(sc<0)return;
 let dir=projector.axis,nose=lampHead,head=screen(nose),fh=focal/head[2];
 let barrel=screen(socket.clone().lerp(nose,.61));
 if(head[2]<.4||screen(socket)[2]<.4)return;
 captureLamp={a:barrel,r:fh*.83};
 ctx.save();if(angle>2.78&&angle<4.65||angle< -1.6&&angle>-3.1)ctx.globalAlpha=.52;
 wire([l(-.29,.13,0),l(-1.05,.22,.5),l(-1.15,.052,.76),l(-2.02,.053,.76),l(-3.1,.03,.68),l(-2.4,.08,.43),l(-3.64,.05,.31)],'#181514',sc*.056);
 wire([l(-.55,.14,.28),l(-.76,.21,.36),l(-.12,.32,.11),a,b.clone().add(V(-.05,.16,.37)),b.clone().add(V(-.36,.65,.08)),b.clone().add(V(.02,.02,.04))],'#131313',sc*.045);
 lathe(p,Y,[[.022,.86],[.064,.926],[.14,.923]],['#0e0b09','#1b1918','#322a24','#161412','#111'], '#1b1716');
 let top=lathe(p,Y,[[.11,.918],[.19,.92],[.24,.866],[.277,.65]],['#231f1a','#6d6353','#948774','#60564a','#383531','#4c4136']);
 poly(top,gradient(top[4],top[29],['#39332e','#6f6459','#9b8d76']));
 tube(l(0,.26,0),l(0,.7,0),.103,steel);
 for(let [m,n] of [[a,b],[b,c]]){
 let delta=n.clone().sub(m),perp=V(-delta.y,delta.x,0).normalize().multiplyScalar(.134);
 for(let i of [-1,1]){
 let x=m.clone().addScaledVector(perp,i),y=n.clone().addScaledVector(perp,i);
 tube(x,y,.057,steel);line([screen(x),screen(y)],'#d6c3a725',.8)
 }
 let start=m.clone().lerp(n,.1).addScaledVector(perp,-1.18),end=m.clone().lerp(n,.47).addScaledVector(perp,.53);
 tube(start,end,.038,['#110d0c','#302921','#3c342f','#191819']);
 let lineP=times(102,i=>screen(start.clone().lerp(end,i/101).addScaledVector(perp,.27*(i%2?1:-1))));
 line(lineP,'#88745f',.65)
 }
 for(let p of [a,b,c]){
 let u=screen(p),r=focal/u[2];
 let pts=[[-.18,-.15],[.16,-.21],[.2,.04],[.09,.2],[-.13,.19]].map(([x,y])=>[u[0]+x*r,u[1]+y*r]);
 poly(pts,gradient(pts[1],pts[3],['#524e47','#222224']),'#100e0c',1);
 for(let [x,y] of [[-.109,-.096],[.099,-.089],[.02,.127]]){
 let k=[u[0]+x*r,u[1]+y*r];dot(k,.04*r,'#131213','#726b61',.6);dot(k,.019*r,'#494540')
 }
 }
 wire([b,b.clone().lerp(c,.59).add(V(.13,.19,-.17)),c.clone().add(V(-.13,.66,-.17)),c.clone().add(V(-.36,.18,-.08)),socket.clone().addScaledVector(dir,-.14)],'#131212',sc*.057);
 tube(c,socket,.098,chrome);
 lathe(socket,dir,[[-.3,.14],[-.25,.26],[-.16,.31],[.45,.32],[.5,.34]],steel);
 for(let i=0;i<10;i++){
 let v=revolve(socket,dir,.32,10)[i];if(v.clone().sub(socket).dot(eye.clone().sub(socket))<0)continue;
 let x=v.clone().addScaledVector(dir,.006),y=v.clone().addScaledVector(dir,.32);
 line([screen(x),screen(y)],'#151210',.057*fh);line([screen(x),screen(y)],rgba([255,223,172],.64*lamp),.031*fh)
 }
 let metal=['#1b1919','#2c2928','#504b45','#343330','#4d4a45','#75716b','#303030','#19191c'];
 let rim=lathe(socket,dir,[[.38,.318],[.455,.382],[.57,.446],[.76,.498],[.98,.542],[1.15,.556],[1.17,.57]],metal);
 let facing=eye.clone().sub(nose).normalize().dot(dir),shown=facing>0;
 if(shown){
 let tone=blend([101,97,92],blend([215,240,255],[255,231,187],warm),lamp);
 let g=gradient(rim[1],rim[23],[rgba(tone),rgba(blend(tone,white,.81*lamp)),rgba(tone)]);
 poly(rim,g,'#7a7064',2.2);
 let inside=revolve(nose,dir,.554).map(screen);poly(inside,g,rgba([255,250,228],lamp),1.2);
 ctx.save();ctx.beginPath();trace(inside);ctx.clip();dot(screen(nose.clone().addScaledVector(dir,-.17)),fh*.31,rgba(blend([146,141,131],[255,255,253],lamp)));ctx.restore()
 }
 if(lamp>.01){
 let color=blend([193,227,255],[255,213,148],warm);
 if(facing<.15){
 const arc=revolve(nose,dir,.566).map(p=>({a:screen(p),near:p.clone().sub(nose).dot(eye.clone().sub(nose))}));
 for(let j=0;j<arc.length;j++){
 let a=arc[j],b=arc[(j+1)%arc.length];if(a.near<0)continue;
 line([a.a,b.a],rgba(blend(white,color,.28),lamp*clamp(1+facing*1.5)),.025*fh)
 }
 }
 ctx.globalCompositeOperation='screen';glow(head,fh*1.45,color,.38*lamp);glow(head,fh*2.2,color,.123*lamp);
 let lit=screen(projector.focus),delta=max(.05,dist(head,lit));
 let dx=-(lit[1]-head[1])/delta,dy=(lit[0]-head[0])/delta;
 for(let k=0;k<12;k++){
 let w=fh*(.30+.014*k),r=fh*(.71+.04*k+beam*1.9);
 let quad=[[head[0]+dx*w,head[1]+dy*w],[lit[0]+dx*r,lit[1]+dy*r],[lit[0]-dx*r,lit[1]-dy*r],[head[0]-dx*w,head[1]-dy*w]];
 poly(quad,gradient(head,lit,[rgba(color,.014*lamp),rgba(color,.005*lamp),rgba(color,0)]))
 }
 }
 ctx.restore()
}


function inscribed(poly,amount){
 // Offset a convex manufactured outline by a constant distance in tile space.
 let edges=poly.map((p,i)=>{let n=poly[(i+1)%poly.length],d=dist(p,n)||1;return [(p[1]-n[1])/d,(n[0]-p[0])/d]});
 return poly.map(([x,y],i)=>{let a=edges[(i+poly.length-1)%poly.length],b=edges[i],mul=amount/max(.18,1+a[0]*b[0]+a[1]*b[1]);return [x+mul*(a[0]+b[0]),y+mul*(a[1]+b[1])]})
}
function roundShape(p,r){
 let out=[];
 for(let i=0;i<p.length;i++){
 let v=p[i],a=p[(i+1)%p.length],b=p[(i+p.length-1)%p.length];
 let m=lerp2(v,b,min(.27,r/dist(v,b))),n=lerp2(v,a,min(.27,r/dist(v,a)));
 out.push(m,lerp2(v,lerp2(m,n,.5),.46),n)
 }
 return out
}
function shine(a,b,t,w,col){line([lerp2(a,b,t-.084),lerp2(a,b,t+.084)],col,w)}
function pane(f,bake=false){
 let {p,q,n,kind,c,t,s,d,w,h}=f;
 if(d<.2)return;
 const sc=bake?108:focal/d,unit=sc*min(s,h,w,1.1);
 const reducedDetail=unit<34||(fast&&unit<59);
 let front=f.front,normal=n.clone().multiplyScalar(front),viewDir=eye.clone().sub(p).normalize(),cosine=max(.02,normal.dot(viewDir));
 let ldir=lampHead.clone().sub(p).normalize(),direction=ldir.dot(normal);
 let spec=abs(ldir.add(viewDir).normalize().dot(normal));
 let incident=toLamp(p), cone=incident.z>0?(sq(incident.x)+sq(incident.y))/sq(incident.z*projector.radius):3;
 let key=.26+.74*clamp((1-cone)*2)*(1-.25*clamp(cone));
 let light=.64+day*.19+lamp*(key*.266+.161*key*max(0,direction)+.07*max(0,normal.y));
 if(t.group==='back')light-=.17*(1-day);
 if(t.group==='loose')light*=.77+day*.09;
 if(t.group==='main'&&p.y<1.65)light*=.79+day*.07;
 let base=lum(glass[c],light),dark=blend(base,[15,7,8],.69),deep=blend(base,[36,13,14],.47),lightColor=blend(base,white,.39);
 let trans=rgba(lum(base,1.05),.62);
 let bright=lum([255,246,215],clamp(.11+light*.81,.42,1));
 let b=min(.096*s,.117*min(w,h)),thick=min(.044*s,.054*min(w,h)),u=X.clone().applyQuaternion(q),v=Y.clone().applyQuaternion(q);
 function pt([x,y],z=thick){
 if(bake)return [sc*(w/2+x)+3,sc*(h/2-y)+3,0];
 const vv=V(p.x+x*u.x+y*v.x+n.x*front*z,p.y+x*u.y+y*v.y+n.y*front*z,p.z+x*u.z+y*v.z+n.z*front*z);
 return screen(vv)
 }
 let outer=inscribed(f.poly,.009*s),inner=inscribed(f.poly,b),bevel=inscribed(f.poly,.028*s),mid=inscribed(f.poly,b*.52);
 let rounded=roundShape(outer,b*.43),r0=rounded.map(x=>pt(x,-thick)),r1=rounded.map(x=>pt(x)),innerR=roundShape(inner,b*.21).map(x=>pt(x));
 let border=outer.map(x=>pt(x)),under=outer.map(x=>pt(x,-thick)),inXY=inner.map(x=>pt(x)),seat=mid.map(x=>pt(x));
 let openings=f.voids.map(a=>kind==='window'?roundShape(a,b*.29):a);
 let empty=!!openings.length,void0=openings.map(a=>a.map(x=>pt(x,-thick))),void1=openings.map(a=>a.map(x=>pt(x)));
 let reflect=pow8(spec)*lamp*key;
 function pow8(x){let y=x*x;return sq(y*y)}
 let g1=gradient(r1[0],r1[(r1.length/2)|0],[rgba(dark,.71),rgba(deep,.84),rgba(base,.67)]);
 path(r0,empty?void0:[inner.map(z=>pt(z,-thick))],g1,rgba(dark,.91),max(.56,.012*unit));
 // Clear polished sides and glass visible through each cutout.
 function wall(a,b,aa,bb,k){
 let edge=gradient(a,b,[rgba(dark,.74),rgba(base,.73),rgba(deep,.85),rgba(base,.7),rgba(dark,.76)]);
 poly([a,b,bb,aa],edge,rgba(deep,.54),max(.41,unit*.0054));
 if(!reducedDetail)line([lerp2(a,aa,.3),lerp2(b,bb,.3)],rgba(lightColor,.28),unit*.0085)
 }
 for(let i=0;i<border.length;i++){
 let j=(i+1)%border.length;wall(border[i],border[j],under[i],under[j],i)
 }
 for(let k=0;k<void1.length;k++){
 let aa=void1[k],bb=void0[k];
 for(let i=0;i<aa.length;i++){
 let j=(i+1)%aa.length;
 poly([aa[i],aa[j],bb[j],bb[i]],rgba(i%3===0?base:deep,.89),rgba(deep,.81),.41);
 }
 }
 if(!empty){
 let middle=inner.map(z=>pt(z,0)),hi=avg(middle);
 let iris=gradient(middle[0],middle[(middle.length/2)|0],[rgba(deep,.74),rgba(base,.53),rgba(lum(base,1.14),.64),rgba(blend(base,white,.26),.5)]);
 poly(middle,iris,rgba(dark,.56),unit*.012);
 let center=avg(inner);
 if(kind==='triangle')center[1]-=.025*h;
 let cp=pt(center,.015),flash=clamp(.18+reflect*.47+(1-cosine)*.42);
 let rib=(a,b,alpha)=>{
 let w=unit*.022;
 line([a,b],rgba(dark,.52*alpha),max(.45,w));
 line([[a[0]-.38*w,a[1]+.53*w],[b[0]-.38*w,b[1]+.53*w]],rgba(lightColor,.68*alpha),max(.45,w*.53));
 if(unit>59)line([[a[0]-.34*w,a[1]-.38*w],[b[0]-.34*w,b[1]-.38*w]],rgba(bright,.36*alpha),w*.31)
 };
 for(let i=0;i<inner.length;i++){
 let at=pt(inner[i],.014),next=pt(inner[(i+1)%inner.length],.014);
 rib(cp,at,.98);if(4===inner.length&&kind!=='rect')rib(cp,lerp2(at,next,.5),.38)
 }
 let centerRing=times(14,i=>pt([center[0]+.053*s*cos(i*TAU/14),center[1]+.053*s*sin(i*TAU/14)],.021));
 poly(centerRing,rgba(deep,.41),rgba(lightColor,.64),max(.46,.011*unit));
 dot(cp,.016*unit,rgba(dark,.76),rgba(bright,.5),.56);
 let g=gradient(r1[2],r1.at(-3),[rgba(bright,.031),rgba(base,.059),rgba(bright,.15*flash),rgba(bright,.35*flash)]);
 poly(innerR,g,rgba(dark,.84),.012*unit);
 if(reflect>.1||cosine<.42){
 ctx.save();ctx.beginPath();trace(innerR);ctx.clip();glow(lerp2(cp,inXY.at(-1),.54),unit*.83,white,.34*reflect+.052);ctx.restore()
 }
 }
 const faceGradient=gradient(border[0],border[2],[rgba(deep,.81),rgba(base,.58),rgba(lightColor,.62),rgba(base,.7)]);
 path(r1,empty?void1:[innerR],faceGradient,rgba(dark,.93),max(.6,.013*unit));
 line(roundShape(bevel,b*.36).map(z=>pt(z)),rgba(bright,.39),max(.49,.0075*unit),true);
 if(empty){
 for(let ch of void1){
 line(ch,rgba(lightColor,.85),.022*unit,true);line(ch,rgba(bright,.74),max(.45,.0065*unit),true)
 }
 if(kind==='window'&&unit>35){
 for(let a of [-.017,.017]){
 line([pt([a,-h/2+b]),pt([a,h/2-b])],rgba(bright,.29),.009*unit);
 line([pt([-w/2+b,a]),pt([w/2-b,a])],rgba(bright,.35),.009*unit)
 }
 }
 }else{
 line(innerR,rgba(bright,.48),max(.45,.008*unit),true);
 if(!reducedDetail)line(inner.map(z=>pt(z,-thick*.49)),rgba(deep,.61),unit*.014,true)
 }
 const highlight=clamp(.24+reflect*.57+light*.2+.18*max(normal.y,0));
 for(let i=0;i<outer.length;i++){
 let j=(i+1)%outer.length,a=mid[i],b2=mid[j];
 let start=seat[i],end=seat[j],len=dist(a,b2),length=dist(start,end),dx=(b2[0]-a[0])/len,dy=(b2[1]-a[1])/len;
 let gap=len>1.27?4:2;
 for(let k=0;k<gap;k++){
 let pos=(k+.5)/gap,half=min(.123*s/len,.31/gap);
 let left=lerp2(a,b2,pos-half),right=lerp2(a,b2,pos+half);
 let m=pt(left,thick*.56),m1=pt(right,thick*.56);
 if(length<4)continue;
 let t1=pt([left[0]-dy*b*.274,left[1]+dx*b*.274],thick*.56),t2=pt([left[0]+dy*b*.274,left[1]-dx*b*.274],thick*.56);
 let ww=max(.96,dist(t1,t2),unit*.033);
 line([m,m1],rgba(dark,.89),ww*1.25);
 if(!reducedDetail){
 let silver=gradient(t1,t2,[rgba(dark,.85),rgba(blend([113,107,98],base,.55),.98),rgba(blend(bright,base,.37),.96),rgba(dark,.87)]);
 line([m,m1],silver,ww*.84);
 line([m,lerp2(m,m1,.035)],rgba(white,.45),ww*.64)
 }else line([m,m1],rgba(lightColor,.7),ww*.62);
 }
 let norm=Math.atan2(end[1]-start[1],end[0]-start[0]);
 let power=(.6+.4*sin(norm*2+1.8))*highlight;
 line([lerp2(border[i],border[j],.034),lerp2(border[i],border[j],.967)],rgba(white,power+.1),max(.6,.012*unit));
 if(!reducedDetail){
 shine(border[i],border[j],.29,unit*.016,rgba(white,power*1.1));shine(border[i],border[j],.77,unit*.009,rgba(white,power));
 let ins=pt(lerp2(a,b2,.5));dot(ins,unit*.021,rgba(dark,.47),rgba(white,.41),.55);
 dot([ins[0]-.42,ins[1]-.49],unit*.009,rgba(bright,.66));
 }
 let r=clamp(.032*unit,.7,7.5);
 dot(start,r*1.35,rgba(deep,.86),rgba(bright,.36),max(.45,.006*unit));
 let rivet=gradient([start[0],start[1]-r],[start[0],start[1]+r],[rgba(bright,.99),'#8c7f6d','#453a30',rgba(bright,.97)]);
 dot(start,r*.78,rivet);dot(start,r*.41,rgba(dark,.92));dot([start[0]-.33*r,start[1]-.38*r],.3*r,rgba(bright,.97));
 }
 let flare=pow8(spec)*.60+(normal.y>0?.18:0);
 if(flare>.2&&!fast){
 ctx.save();ctx.globalCompositeOperation='screen';
 glow(seat.at(-1),unit*.21,bright,flare*.52);glow(seat[2],unit*.085,bright,flare);ctx.restore()
 }
 if(!bake)pickList.push({t,outline:r1,voids:void1,face:f})
}
function wheel(t,p,q,a){
 const sc=focal/screen(p)[2],s=t.s;
 let axis=X.clone().applyQuaternion(q).multiplyScalar(a),look=eye.clone().sub(p).normalize(),cosine=look.dot(axis);
 if(cosine<0)axis.negate();
 const r=(x,r,n=42)=>revolve(p.clone().addScaledVector(axis,x*s),axis,r*s,n).map(screen);
 let colors=['#0b0909','#171615','#26221f','#11100f','#0a0a0a','#201e1b','#0b0a09'];
 let rr=lathe(p,axis,[[-.164*s,.345*s],[-.132*s,.398*s],[.11*s,.407*s],[.166*s,.375*s]],colors,'#141312');
 let far=r(-.124,.409,34),near=r(.125,.409,34);
 let spinning=playing&&preset===0&&t.group==='main'?sin(anim*1.72)*2.7:0;
 let tangent=Y.clone().applyQuaternion(q),along=Z.clone().applyQuaternion(q);
 let spoke=(i,x,r,n=34)=>{let a=TAU*i/n+spinning;return screen(p.clone().addScaledVector(axis,x*s).addScaledVector(tangent,r*s*cos(a)).addScaledVector(along,r*s*sin(a)))};
 for(let k=0;k<34;k++){
 let arc=spoke(k,.0,.417);
 if(arc[2]>screen(p)[2]+.04)continue;
 let col=cos(k*TAU/34+spinning);
 for(let side of [-1,1]){
 let tile=[spoke(k-.15,0,.417),spoke(k+.06,side*.132,.409),spoke(k+.85,side*.132,.409),spoke(k+.6,0,.417)];
 let grey=17+max(0,col)*22+day*10;
 poly(tile,rgba([grey+2,grey,grey-2]),'#060605',max(.46,.006*sc));
 line([tile[0],tile[1]],'rgba(255,245,219,.24)',max(.26,.005*sc))
 }
 }
 let tire=r(.166,.378);
 poly(tire,gradient(tire[6],tire[28],['#1e1b19','#0d0c0c','#151412']),'#090708',.85);
 for(let k of [.326,.311,.264])line(r(.169,k),'#34312c',.007*sc,true);
 let rim=r(.173,.24),inset=r(.179,.197);
 poly(rim,gradient(rim[9],rim[32],['#251e18','#887868','#341f16','#ba9f7d']),'#050403',.91);
 poly(inset,gradient(inset[5],inset[26],['#726454','#372e26','#55483c']),'#241e17',.72);
 for(let k=0;k<6;k++){
 let center=spoke(k,.184,.148,6);dot(center,.036*s*sc,'#191613','#998b78',.6);
 let lug=spoke(k,.191,.082,6);dot(lug,.0118*s*sc,'#e4cf9f')
 }
 poly(r(.195,.071),'#6d5e4e','#302821',1);
 pickList.push({t,outline:convex(near.concat(far)),voids:[]})
}
function chassis(f,items){
 let {t,p,q,c,s}=f;
 for(let side of [1,-1]){
 let center=space(p,q,side*1.022*s,-.02*s,.24*s);
 items.push({d:screen(center)[2]-.044,draw:()=>wheel(t,center,q,side)})
 }
 items.push({d:f.d,draw:()=>{
 tube(space(p,q,-1.14*s,0,.18*s),space(p,q,1.14*s,0,.18*s),.105*s,steel);
 let points=sqPts(1.95*s,1.86*s),upp=points.map(([x,z])=>screen(space(p,q,x,.367*s,z))),low=points.map(([x,z])=>screen(space(p,q,x,.178*s,z)));
 let primary=glass[c];
 poly(convex(upp.concat(low)),rgba(lum(primary,.26),.98),'#211310',1);
 for(let i=0;i<4;i++){
 let j=(i+1)%4,a=upp[i],b=upp[j],k=low[j],l=low[i];if((a[2]+b[2])/2>f.d)continue;
 poly([a,b,k,l],gradient(l,a,[rgba(lum(primary,.33)),rgba(lum(primary,.66)),rgba(primary,.77)]),'#151113ab',.89);
 for(let v of [.14,.48,.81])line([lerp2(a,b,v),lerp2(l,k,v)],'#281417a1',.88)
 }
 poly(upp,rgba(lum(primary,.74)),rgba(blend(white,primary,.68)),.98);
 for(let i of [-1,1])for(let j of [-1,1]){
 let u=screen(space(p,q,.71*i*s,.375*s,.66*j*s)),r=.094*s*focal/f.d;ellipse(u,r,r*.48,rgba(lum(primary,.31)),'#dfd8c56c',1)
 }
 if(t.group==='main'&&t.p.z>.8)for(let a of [-1,1]){
 let cap=space(p,q,.64*a,.32,1.064);let ring=lathe(cap,Y,[[-.064,.142],[.01,.148],[.052,.13]],['#4a0b0a','#ce2819','#8c1a09','#ee5232','#510a09'],'#bc2b19');line(ring,'#f99b61',.66,true);
 }
 pickList.push({t,outline:convex(upp.concat(low)),voids:[]})
 }})
}
function geometry(append=false){
 if(!append)pickList=[];
 let tasks=[];
 for(let f of projection){
 if(f.d<.7)continue;
 if(f.kind==='wheels'){chassis(f,tasks);continue}
 if(f.scr.every(p=>p[0]<-10)||f.scr.every(p=>p[0]>W+10)||f.scr.every(p=>p[1]<-10)||f.scr.every(p=>p[1]>H+10))continue;
 tasks.push({d:f.d,draw:()=>fast&&f.t!==drag?.t&&bounce?.id!==f.t.id?quickPane(f):pane(f)})
 }
 tasks.sort((a,b)=>b.d-a.d);
 for(let item of tasks)item.draw()
}
let bakedFaces=new Map(),frozen=canvas(),frozenFor=null,stillPick=[];
function quickPane(f){
 let {p,q,t,w,h,d,c,kind}=f,idx=[kind,c,w,h,t.group,Math.round(day*2),Math.round(lamp*2)].join('/');
 let tex=bakedFaces.get(idx);
 if(!tex){
 let old=ctx;tex=canvas();tex.width=Math.ceil(108*w)+6;tex.height=Math.ceil(108*h)+6;
 ctx=tex.getContext('2d');ctx.lineCap=ctx.lineJoin='round';pane(f,true);ctx=old;
 if(bakedFaces.size>310)bakedFaces.clear();bakedFaces.set(idx,tex)
 }
 let a=f.a,px=screen(space(p,q,w/2,0)),py=screen(space(p,q,0,-h/2)),mx=screen(space(p,q,-w/2,0)),my=screen(space(p,q,0,h/2));
 let row=(px[0]-mx[0])/(w*108),col=(px[1]-mx[1])/(w*108),vx=(py[0]-my[0])/(h*108),vy=(py[1]-my[1])/(h*108);
 if(max(abs(row),abs(col),abs(vx),abs(vy))>20)return;
 let n=screen(space(p,q,0,0,.041*f.front*t.s)),shift=[n[0]-a[0],n[1]-a[1]];
 let pp=f.scr.map(x=>[x[0]+shift[0],x[1]+shift[1]]);
 if(abs(shift[0])+abs(shift[1])>.4){
 let base=lum(glass[c],.49);
 let bottom=pp.map(u=>[u[0]-shift[0]*2,u[1]-shift[1]*2]);
 for(let i=0;i<pp.length;i++){
 let j=(i+1)%pp.length;poly([pp[i],pp[j],bottom[j],bottom[i]],rgba(base,.78),rgba(base,.82),.65)
 }
 }
 ctx.save();ctx.transform(row,col,vx,vy,n[0],n[1]);ctx.drawImage(tex,-tex.width*.5,-tex.height*.5);ctx.restore();
 pickList.push({t,outline:pp,voids:f.voids.map(h=>h.map(pt=>screen(space(p,q,...pt)))),face:f})
}
function kineticLight(){
 if(!playing||preset<0)return;
 ctx.save();ctx.globalCompositeOperation='screen';
 const a=anim,u=projection.filter(x=>x.t.group==='main');
 if(preset===0){
 for(let f of u.filter(t=>t.kind==='door'&&t.t.p.z>1.9)){
 const start=space(f.p,f.q,0,-.22,.025),p=screen(start),fp=focal/p[2],tone=[255,207,115];
 const finish=space(start,f.q,0,-.9,1.75),q=screen(finish);
 let wedge=[[-.25,.0,0],[.25,.0,0],[.58,-.9,1.75],[-.58,-.9,1.75]].map(v=>screen(space(start,f.q,...v)));
 poly(wedge,gradient(p,q,[rgba(tone,.40),rgba(tone,.025)]));
 glow(q,fp*.93,tone,.34,fp*.22,.36);glow(p,.54*fp,tone,.69);glow(p,.2*fp,[255,233,183],.84)
 }
 }else if(preset===3){
 let foot=u.find(f=>f.t.p.y<.5&&f.n.y>.8);
 if(foot){
 let p=screen(foot.p),fp=focal/p[2],floor=onTable(foot.p),len=(floor[1]-p[1])*.95,heat=.74+.16*sin(47*a)+.1*cos(a*24);
 glow(floor,fp*1.43,[255,107,24],.72*heat,fp*.39);
 for(let j of [-1,0,1]){
 let from=[p[0]+j*.21*fp,p[1]-j*.032*fp],end=[from[0],p[1]+len*(j===0?.91:.74)*heat];
 let flame=gradient(from,end,['#fafff4f1','#ffd758dc','#ff682003']);
 poly([[from[0]-.154*fp,from[1]],[from[0]+.154*fp,from[1]],end],flame);
 glow(lerp2(from,end,.42),fp*.29,[255,104,26],.78,max(1,len*.55))
 }
 glow(p,.56*fp,[255,209,119],.89)
 }
 }else if(preset===2){
 const origin=V(0,3.48,0);let p=screen(origin),d=V(sin(a*2),.03,cos(a*2));
 let q=screen(origin.clone().addScaledVector(d,4)),r=d.clone().cross(Y),fp=focal/p[2];
 let wedge=times(4,i=>screen(origin.clone().addScaledVector(d,i<2?.2:4).addScaledVector(r,(i%3===0?1:-1)*(i<2?.24:1.33))));
 poly(wedge,gradient(p,q,['#fff3b0aa','#ffdc730c']));glow(p,fp*.99,[255,207,120],.89);
 }else{
 for(let f of u){
 if(preset===1&&f.kind!=='window'&&f.kind!=='door')continue;
 if(preset===4&&f.p.y<.42)continue;
 let k=max(0,sin(3.4*a+(preset===4?f.t.p.z:f.t.p.y)))**3;
 if(k>.025)glow(f.a,.86*focal/f.d,preset===4?glass[f.c]:[255,165,56],k*(preset===1?.59:.45))
 }
 }
 ctx.restore()
}
function renderRest(){
 tableShadows();
 let overlap=forward.dot(lampHead.clone().sub(target))<-.36;
 if(!overlap)drawLamp();kineticLight();geometry();if(overlap)drawLamp()
}
function render(){
 camera();rebuild();
 lampPose();
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 background();
 let active=drag?.t&&drag.started?drag.t.id:bounce?.id;
 if(active&&!homeTween&&!playing&&!shaking&&!skyGoal){
 let backup=projection;
 if(frozenFor!==active){
 projection=backup.filter(f=>f.t.id!==active);
 let prev=ctx;frozen.width=scene.width;frozen.height=scene.height;ctx=frozen.getContext('2d',{alpha:true});
 ctx.setTransform(scale,0,0,scale,0,0);ctx.lineJoin='round';ctx.lineCap='round';
 let temp=fast;fast=false;renderRest();fast=temp;stillPick=pickList.slice();ctx=prev;frozenFor=active
 }
 ctx.drawImage(frozen,0,0,W,H);projection=backup.filter(f=>f.t.id===active);
 pickList=stillPick.slice();
 if(projection.length){
 let p=projection[0].p;
 if(p.y<2)shadow(p,.76,.31,.39/(1+p.y));
 geometry(true)
 }
 projection=backup
 }else{frozenFor=null;renderRest()}
 ctx.restore();
 if(webgl)webgl();else out.drawImage(scene,0,0);
 need=false
}



// A build stores real 3D poses. A four-sided cap occupies four slots.
const CAPACITY=124,undoStack=[],redoStack=[],storageKey='prism.workshop.v2';
const count=()=>tiles.reduce((n,t)=>n+(t.kind==='peak'?4:1),0);
let soundEngine=null,activeSlot=-1,selectedId=0;
function audioReady(){
 if(muted)return;
 try{if(!soundEngine){let AC=window.AudioContext||window.webkitAudioContext;if(AC)soundEngine=new AC()}
 if(soundEngine&&soundEngine.state==='suspended')soundEngine.resume().catch(()=>{})}catch{}
}
function note(hz,duration=.12,volume=.055,delay=0,type='sine',bend=.81){
 if(muted||!soundEngine)return;
 let ctx=soundEngine,t=ctx.currentTime+delay;
 let osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*bend,t+duration);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.003);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01)
}
function snapSound(magnetic=true){
 note(285,.086,.104,0,'triangle',.48);note(1507,.045,.05,.002);note(735,.092,.045,.014,'triangle',.56);
 if(magnetic){note(1640,.135,.025,.023,'sine',.99);note(2220,.085,.018,.024)}
}
function melody(){[523,659,784,1046].forEach((a,i)=>note(a,.23,.033,.054*i,'sine',.995))}
function noSpace(){parts.animate([{filter:'none'},{filter:'sepia(1) saturate(4)'},{filter:'none'}],{duration:520});note(123,.25,.085)}
function snapshot(){return JSON.stringify({preset,aim,lift,tiles:tiles.map(t=>({...t,p:t.p.toArray(),q:t.q.toArray()}))})}
function restore(s){
 let raw=JSON.parse(s);if(!Array.isArray(raw.tiles)||raw.tiles.length>124)throw Error();
 let next=raw.tiles.map(t=>({...t,p:V().fromArray(t.p),q:Q().fromArray(t.q).normalize()}));
 tiles=next;preset=raw.preset;lift=raw.lift??(preset<0?LOW_LIGHT:MODEL_LIGHT);aim=raw.aim??0;uid=max(0,...tiles.map(t=>t.id));
 select(null);drag=ghost=bounce=null;playing=false;anim=0;shaking=0;over=null;
 refresh();invalidate()
}
function scheduleSave(){saveSoon=performance.now()+330}
function save(){
 saveSoon=false;
 try{KPBStorage('prism-tiles').set(storageKey,JSON.stringify({model:snapshot(),lamp,day,beam,warm,aim,muted,defaults}))}catch{}
}
function load(){
 makeModel(0);
 try{
 let r=JSON.parse(KPBStorage('prism-tiles').get(storageKey));if(!r)return;
 restore(r.model);lamp=r.lamp;day=r.day;beam=r.beam;warm=r.warm;aim=r.aim||0;muted=r.muted;r.defaults?.forEach((c,i)=>defaults[i]=c);
 $('beam').value=100*beam;$('warm').value=100*warm
 }catch{preset=0;makeModel(0)}
}
function refresh(){
 $('undo').disabled=!undoStack.length;$('redo').disabled=!redoStack.length;
 $('blank').classList.toggle('on',preset<0);$('blank').setAttribute('aria-pressed',String(preset<0));
 $('play').disabled=tiles.length===0;$('shake').disabled=tiles.length===0;
 for(let i=0;i<presets.length;i++)$(presets[i]).classList.toggle('on',preset===i);
 for(let [id,on,ic] of [['play',playing,playing?'pause':'play'],['shake',shaking>0,'shake'],['light',lamp>.5,'light'],['sun',day<.5,day>.5?'moon':'sun'],['speaker',muted,muted?'mute':'speaker']]){
 let button=$(id);button.classList.toggle('on',!!on);button.setAttribute('aria-pressed',String(!!on));
 if(button.dataset.ic!==ic){button.innerHTML=icon(ic);button.dataset.ic=ic}
 }
 for(let i=0;i<types.length;i++){
 let active=activeSlot===i;$('slot'+i).classList.toggle('active',active);
 for(let dot of $('dots'+i).children)dot.classList.toggle('chosen',active&&+dot.dataset.color===defaults[i])
 }
 if(selected)for(let dot of edit.querySelectorAll('.gem'))dot.classList.toggle('chosen',+dot.dataset.color===selected.c);
}
function commit(prev){
 if(prev&&prev!==snapshot()){undoStack.push(prev);if(undoStack.length>72)undoStack.shift();redoStack.length=0;scheduleSave()}
 need=true;refresh()
}
function historyStep(dir){
 if(drag)return;
 let from=dir?redoStack:undoStack,to=dir?undoStack:redoStack;
 if(from.length){to.push(snapshot());restore(from.pop());scheduleSave();note(dir?610:450,.13,.05,0,'sine',dir?1.36:.72);refresh()}
}
function invalidate(motion=false){need=true;if(motion){stopFast=performance.now()+125;fast=true}}
function stopMotion(){
 if(playing){playing=false;anim=0;refresh();need=true}
 shaking=0;bounce=null
}
function select(t,quiet=false){
 selected=t;activeSlot=t?types.indexOf(t.kind):-1;over=null;edit.hidden=!t||quiet;
 if(t){if(activeSlot!==-1)defaults[activeSlot]=t.c;$('flip').hidden=t.kind==='wheels'||t.kind==='peak';$('flip').style.display=$('flip').hidden?'none':''}
 refresh()
}
let sparks=[],pulse=null,snapHint=null;
function spark(p,amount=14,c=ice){
 let tp=screen(p);
 for(let i=0;i<amount;i++){
 let a=TAU*random(),r=focal/tp[2]*(.36+.65*random());
 sparks.push({x:tp[0],y:tp[1],vx:r*cos(a),vy:r*sin(a)*.59,life:1,duration:.31+.26*random(),c})
 }
 pulse={p:p.clone(),life:1}
}
function minY(t,q=t.q){
 if(t.kind==='wheels')return -.445*t.s;
 if(t.kind==='peak')return 0;
 let n=Z.clone().applyQuaternion(q),y=min(...shape(t).map(([x,y])=>V(x,y,0).applyQuaternion(q).y));
 return y-.047*t.s*abs(n.y)
}
function keepOnDesk(t,p,q=t.q){
 let b=min(.95,.43*max(t.w,t.h));
 p.x=clamp(p.x,W0+b,W1-b);p.z=clamp(p.z,D0+b,D1-b);
 p.y=clamp(p.y,max(-minY(t,q),0),7);
 return p
}
function floor(t,x,z){return keepOnDesk(t,V(x,.001,z))}
function spawnAt(t){
 let spots=[[2.1,1.85],[2.3,1.1],[1.5,2.64],[-1.94,1.92],[2.18,-.92],[-2,2.9],[-2.14,.65],[2.58,2.32],[3.45,1.75]];
 if(preset===-1)spots.unshift([0,0],[-1,0],[1,0],[0,1],[0,-1],[1,1],[-1,1]);
 let center=target.clone();if(distance<10)spots.unshift([center.x+.75,center.z+.65]);
 for(let a=0;a<40;a++)spots.push([random()*6.86-3.45,random()*6.42-3.4]);
 for(let [x,z] of spots){
 let p=floor(t,x,z),a=screen(p);
 if(a[0]<.16*W||a[0]>.92*W||a[1]>.86*H||a[1]<.17*H)continue;
 if(!tiles.some(u=>u!==t&&u.p.y<1.3&&hypot(u.p.x-p.x,u.p.z-p.z)<.44*(max(u.w,u.h)+max(t.w,t.h))))return p
 }
 let p=onY(W*.6,H*.68,.56);return floor(t,p.x,p.z)
}
function createPart(i,c=defaults[i],commitNow=true){
 if(count()>=CAPACITY){noSpace();return null}
 let before=snapshot();stopMotion();
 let k=types[i],t=create(k,c,V(),k==='wheels'?Q():flat,'custom');
 if(preset===-1&&k!=='wheels'&&k!=='large')t.q=Q();
 if(i===3)t.w=t.h=2;
 if(i===5){t.w=2;t.h=1}
 if(i===7)t.w=t.h=2;
 t.p=spawnAt(t);tiles.push(t);select(t,!commitNow);
 if(commitNow){commit(before);spring(t,t.p.clone().add(V(0,1.1)),t.q);snapSound(false);spark(t.p,9,glass[c])}
 need=true;return t
}
function uiColor(i,k){
 if(drag)return;
 defaults[i]=k;
 if(selected&&selected.kind===types[i])recolor(k);
 else createPart(i,k)
}
function recolor(k){
 if(!selected)return;
 let before=snapshot();selected.c=k;
 if(selected.kind==='peak')selected.colors=[k,(k+1)%6,(k+3)%6,(k+4)%6];
 if(activeSlot>=0)defaults[activeSlot]=k;
 spark(selected.p,8,glass[k]);note(570+k*110,.14,.046,0,'sine',1.12);
 commit(before)
}
function spring(t,p,q){if(!reduced)bounce={id:t.id,from:p.clone(),rot:q.clone(),t:0};need=true}
function anchorTop(t){
 if(t.kind==='wheels')return t.p.clone().add(V(0,.43*t.s,0));
 return t.p.clone().add(V(0,.089*t.s,0))
}
function seatCap(t){
 let before=snapshot(),from=t.p.clone();
 t.p=V(0,2.927,-.72);t.hover=false;select(null);commit(before);spring(t,from,t.q);
 spark(t.p,25);snapSound()
}
function transformPiece(action){
 let t=selected;if(!t||drag)return;
 if(action==='ok'){if(t.hover)seatCap(t);else{select(null);snapSound(false)}return}
 stopMotion();
 let before=snapshot(),from=t.p.clone(),q0=t.q.clone();
 if(action==='trash'){
 spark(t.p,14,glass[t.c]);tiles=tiles.filter(p=>p!==t);select(null);note(674,.22,.043,0,'sine',.24)
 }else if(action==='copy'){
 if(count()+(t.kind==='peak'?4:1)>CAPACITY){noSpace();return}
 let u={...t,p:t.p.clone(),q:t.q.clone(),group:'custom',id:++uid,hover:false};
 u.p=spawnAt(u);tiles.push(u);select(u);spring(u,t.p,t.q);note(785,.145)
 }else{
 let y0=t.p.y+minY(t);
 if(action==='spin'){
 const a=t.kind==='triangle'?PI*2/3:t.kind==='hex'?PI/3:PI/2;
 if(t.kind==='wheels'||t.kind==='peak')t.q.premultiply(yaw(a));else t.q.multiply(roll(-a));
 }else if(action==='turn')t.q.premultiply(yaw(PI/4));
 else if(t.kind!=='wheels'&&t.kind!=='peak')t.q.multiply(pitch(PI/2));else return;
 t.q.normalize();t.hover=false;
 t.p.y=max(-minY(t)+y0,t.p.y+minY(t)<0?-minY(t):0);
 keepOnDesk(t,t.p);
 spring(t,from,q0);snapSound(false)
 }
 commit(before)
}
function home(focus=null){
 let a=angle+.0,da=(((.87-a+PI)%TAU)+TAU)%TAU-PI;
 homeTween={p:target.clone(),to:focus?focus.clone():V(0,preset===2||preset===3?2.4:2.15,0),a,da:focus?0:da,e:tilt,de:(focus?.44:.345)-tilt,d:distance,end:focus?7.75:15.4,t:0}
}
function changePreset(i){
 if(drag)return;
 let previous=snapshot();stopMotion();select(null);preset=i;aim=0;lift=MODEL_LIGHT;makeModel(i);home();commit(previous);melody();
 spark(V(0,2.4,0),20)
}
function clearMain(){
 if(drag)return;
 let prev=snapshot();stopMotion();select(null);
 tiles=[];preset=-1;uid=0;aim=0;lift=LOW_LIGHT;
 ghost=snapHint=pulse=null;ring=null;sparks.length=0;over=null;frozenFor=null;pickList=[];projection=[];
 home();commit(prev);note(380,.31,.08,0,'triangle',.54)
}
function playToggle(){if(drag)return;select(null);anim=0;
 if(preset<0&&!playing){let set=tiles.filter(t=>t.group==='custom');if(!set.length){home();return}playPivot.setScalar(0);for(let t of set)playPivot.add(t.p);playPivot.multiplyScalar(1/set.length)}
 playing=!playing;shaking=0;over=null;refresh();note(playing?650:380,.22,.05);need=true}
function shake(){if(drag||!tiles.length)return;shaking=1;select(null);refresh();for(let i=0;i<8;i++)note(94+random()*147,.138,.055,.088*i,'triangle',.33);need=true}
let skyGoal=null;
function toggleLighting(which){
 let night=skyGoal?skyGoal.day:day,power=skyGoal?skyGoal.lamp:lamp;
 if(which==='sun')night=night<.5?1:0;else power=power>.5?0:1;
 skyGoal={day:night,lamp:power,a:day,b:lamp,t:0};note(425,.06,.038,0,'triangle');note(power?957:315,.1,.03,.035)
}
function soundToggle(){muted=!muted;audioReady();refresh();scheduleSave();note(780,.19,.04)}
function slideLight(e){
 beam=+$('beam').value*.01;warm=+$('warm').value*.01;
 if(lamp<.01){lamp=1;skyGoal=null}
 invalidate(true);scheduleSave();refresh()
}
function hitPolygon(x,y,p){
 let inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<((b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))inside=!inside
 }
 return inside
}
function pickAt(x,y){
 let underneath=null;
 for(let i=pickList.length-1;i>=0;i--){
 let p=pickList[i];
 if(hitPolygon(x,y,p.outline)){
 if(!p.voids.some(h=>hitPolygon(x,y,h)))return p.t;
 if(!underneath)underneath=p.t
 }
 }
 return underneath
}
// Matching edge midpoints and a local basis handles roofs, walls, angled faces
// and face-to-face stacks without a fixed tabletop grid.
function snapTargets(moving){
 let out=[],n0=Z.clone().applyQuaternion(moving.q);
 let compound=moving.kind==='peak'||moving.kind==='wheels';
 let self=compound?[]:shape(moving);
 function add(p,q,a,b,score=0,other=null){
 if(p.y<-.03||p.y>7||p.x<W0||p.x>W1||p.z<D0||p.z>D1||p.y+minY(moving,q)<-.05)return;
 let at=screen(p);if(at[2]<.4||at[0]<0||at[0]>W||at[1]<0||at[1]>H)return;
 let normal=Z.clone().applyQuaternion(q);
 if(other&&other.group==='main'&&preset===0){
 if(p.x>-.96&&p.x<.96&&p.z<1.95&&p.z>-1.95&&p.y>.88&&p.y<(p.z>1?1.82:2.82))return;
 }
 let front=pickList.findLast(o=>o.t!==moving&&o.face&&hitPolygon(at[0],at[1],o.outline)&&!o.voids.some(h=>hitPolygon(at[0],at[1],h)));
 if(front&&front.face.d<at[2]-.37)score+=min(70,(at[2]-front.face.d)*27);
 if(other?.group==='main')score+=clamp((at[2]-distance)*5,-10,12);
 out.push({p,q,a,b,at,other,penalty:score+6*(1-abs(normal.dot(n0)))+min(15,moving.q.angleTo(q)*3)})
 }
 if(moving.kind==='wheels')return [];
 for(let f of projection){
 if(f.t===moving||f.t.hover)continue;
 let wheel=f.kind==='wheels';
 if((wheel||abs(f.n.y)>.9)&&f.p.y<6){
 let loc=anchorTop(f.t);
 if(moving.kind==='peak'){
 loc.y-=.028;add(loc,yaw(0),null,null,0,f.t);if(preset===0&&f.t.group==='main')add(V(0,2.937,-.72),yaw(0),null,null,-9,f.t)
 }else{
 if(wheel){
 for(let i of [-1,1])for(let j of [-1,1])add(space(loc,f.q,.498*i,0,.49*j),f.q.clone().multiply(flat),null,null,2,f.t)
 }else{
 let q=f.q.clone();add(loc,q,null,null,15,f.t);
 }
 }
 }
 if(compound||wheel)continue;
 let poly=f.pts;
 for(let i=0;i<poly.length;i++){
 let a=poly[i],b=poly[(i+1)%poly.length],e=b.clone().sub(a),len=e.length();e.normalize();
 let mid=a.clone().lerp(b,.5),outward=mid.clone().sub(f.p);outward.addScaledVector(e,-outward.dot(e)).normalize();
 let variants=[outward,f.n.clone(),f.n.clone().negate()];
 if(moving.kind==='triangle'&&abs(f.n.y)<.42&&abs(e.y)<.03&&outward.y>.55){
 variants.push(outward.clone().addScaledVector(f.n,.59).normalize(),outward.clone().addScaledVector(f.n,-.59).normalize())
 }
 let edges=[];
 for(let j=0;j<self.length;j++){
 let l=self[j],r=self[(j+1)%self.length],dl=abs(dist(l,r)-len);
 if(dl>.22*max(1,len)&&abs(dist(l,r)-len*2)>.1&&abs(dist(l,r)*2-len)>.1)continue;
 let s=V((l[0]+r[0])/2,(l[1]+r[1])/2),angle=Math.atan2(r[1]-l[1],r[0]-l[0]);
 edges.push({s,rot:roll(-angle),dl});
 if(moving.kind==='triangle')break
 }
 if(!edges.length)continue;
 for(let v of variants){
 let best=null;
 for(let sign of [1,-1]){
 let ex=e.clone().multiplyScalar(sign),normal=ex.clone().cross(v).normalize();
 let basis=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(ex,v,normal)).normalize();
 for(let edge of edges){
 let rot=basis.clone().multiply(edge.rot),cost=rot.angleTo(moving.q)+edge.dl*.52;
 if(!best||cost<best.cost)best={rot,cost,edge}
 }}
 let p=mid.clone().sub(best.edge.s.clone().applyQuaternion(best.rot));
 let occupying=tiles.some(t=>t!==moving&&t.p.distanceToSquared(p)<.113&&abs(Z.clone().applyQuaternion(t.q).dot(Z.clone().applyQuaternion(best.rot)))>.925);
 if(!occupying)add(p,best.rot,a,b,best.edge.dl*7,f.t)
 }
 }
 }
 return out
}
function closestMagnet(x,y,list){
 let best=null,error=Infinity;
 for(let snap of list){
 let radius=clamp(.54*focal/snap.at[2],24,84),off=hypot(snap.at[0]-x,snap.at[1]-y);
 let score=off+snap.penalty-(snap===snapHint?11:0);
 if(off<radius+(snap===snapHint?9:0)&&score<radius+13&&score<error){error=score;best=snap}
 }
 return best
}


const dust=times(48,()=>[random(),random(),random(),random()]);
let ring=null;
function neon(pts,width=1,closed=false,alpha=.86){
 line(pts,rgba([11,220,245],.26*alpha),width*5,closed);
 line(pts,rgba([133,247,255],alpha),width,closed)
}
function mark(pos,r,a=1){
 glow(pos,r*2.9,[78,228,255],a*.58);
 dot(pos,r,rgba([122,246,255],a),'#e5ffffb0',.76)
}
function highlight(t,strength,thick){
 const edges=pickList.filter(s=>s.t===t);
 for(let p of edges){
 if(t.kind==='wheels'&&p.outline.length>35)continue;
 neon(p.outline,thick,true,strength)
 }
}
function overlayFrame(now,dt){
 let old=ctx;ctx=overlay;ctx.clearRect(0,0,W,H);ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 let tm=now*.001;
 if(!reduced&&lamp>.01){
 let h=screen(lampHead),d=screen(projector.focus);
 if(h[2]>0)for(let a of dust){
 let k=(a[0]+tm*.027)%1,dist=focal/h[2]*(.46+k*1.4)*(.5+beam);
 let p=lerp2(h,d,k);p[0]+=dist*(a[1]-.5)*1.6+sin(tm*.35+a[3]*TAU)*8;p[1]+=dist*(a[2]-.5)*1.4;
 dot(p,.35+a[3]*.63,rgba([255,241,209],.56*lamp*(.56+.44*sin(tm*1.3+7.14*a[2]))*sin(PI*k)))
 }
 }
 ring=null;
 if(over&&over!==selected&&!drag&&!playing&&!shaking)highlight(over,.52,1.1);
 let cap=tiles.find(t=>t.hover);
 const current=selected||(!drag&&!playing&&shaking<=0?cap:null);
 if(current&&tiles.includes(current)){
 let t=current,p=t.p,hover=t.hover,peak=t.kind==='peak';
 let a=screen(p),fp=focal/max(a[2],1),sz=clamp(fp/109,.69,1.54);
 if(a[2]>.35){
 let radius=peak?1.02:max(t.w,t.h)*.72+.12;
 let y=peak?.115:.022,mid=screen(p.clone().add(V(0,y,0)));
 let circle=times(100,i=>screen(p.clone().add(V(cos(TAU*i/100)*radius,y,sin(TAU*i/100)*radius))));
 let main=screen(p.clone().add(V(0,peak?.219:0,0)));
 let top=peak?t.h:max(...shape(t).map(([x,y])=>V(x,y,0).applyQuaternion(t.q).y),t.kind==='wheels'?.45:0);
 let knob=screen(p.clone().add(V(0,top+.35*sz,0)));
 let bound=pickList.filter(s=>s.t===t).flatMap(s=>s.outline);
 let center=avg(bound.length?bound:[main]);
 ring={t,mid,circle,knob,main,center,radius,fp};
 ctx.save();
 if(hover||ghost){
 let loc=hover?V(0,2.93,-.72):ghost.p;
 let coords=peak?sqPts(t.w,t.w):shape(t);
 let to=coords.map(([x,y])=>screen(peak?space(loc,hover?Q():ghost.q,x,0,y):space(loc,ghost.q,x,y)));
 ctx.setLineDash([3*sz,5*sz]);ctx.lineDashOffset=-tm*11;
 for(let i=0;i<coords.length;i++){
 let [x,y]=coords[i],from=screen(peak?space(p,t.q,x,0,y):space(p,t.q,x,y));
 line([from,to[i]],'#b0faffce',1.08*sz)
 }
 ctx.setLineDash([]);poly(to,'#92fdff26','#b5fdffbb',1.08*sz);
 for(let k of to)mark(k,1.85*sz,.94);
 if(!hover&&snapHint?.a){
 line([screen(snapHint.a),screen(snapHint.b)],'#8dfaff',3*sz);
 mark(screen(snapHint.a),3.2*sz);mark(screen(snapHint.b),3.2*sz)
 }
 }
 ctx.restore();
 if(hover||selected){
 const u=hover?1.12:1;
 let edges=convex(bound.length?bound:[main,knob,center]);
 if(edges.length>=3){
 ctx.save();ctx.shadowColor='#00e6ff';ctx.shadowBlur=16*sz;
 line(inset(edges,-.031),rgba([92,252,255],.57),sz*4,true);ctx.restore();
 }
 highlight(t,.94,sz*1.42);
 neon(circle,1.23*sz,true,.9);
 let arc=times(25,i=>circle[(i+Math.floor(tm*13))%100]);
 line(arc,'#d7ffffdd',sz*1.97);
 if(hover)line(inset(circle,-.06),'#a2ffff4c',.88,true);
 for(let i=0;i<8;i++){
 let at=circle[Math.round(12.5*i)];
 let o=lerp2(mid,at,1.078);
 if(i%2===0&&!hover)mark(o,3.6*sz);else dot(o,sz*(i%2?1.66:2.18),'#92f6ffea')
 }
 neon([main,knob],1.45*sz,false,.87);
 mark(knob,5.5*sz);mark(main,(hover?6.95:5.14)*sz);
 if(hover){
 for(let k of [10,40,63,90])neon([main,lerp2(mid,circle[k],.65)],.83*sz,false,.71);
 }
 if(selected&&!edit.hidden){
 const er=edit.getBoundingClientRect(),dockBox=dock.getBoundingClientRect(),sb=parts.getBoundingClientRect();
 let tx=clamp(center[0],er.width/2+7,W-er.width/2-7);
 let ty=knob[1]-er.height*.5-21;
 if(ty<er.height/2+9)ty=max(...circle.map(x=>x[1]),...bound.map(x=>x[1]))+er.height*.5+20;
 ty=clamp(ty,er.height/2+6,dockBox.top-er.height/2-9);
 if(tx-er.width/2<sb.right+4&&ty>sb.top-10)tx=min(W-er.width/2-3,sb.right+er.width/2+6);
 edit.style.left=tx+'px';edit.style.top=ty+'px';
 }
 }
 }
 }
 if(pulse){let spot=screen(pulse.p);ellipse(spot,(1-pulse.life)*92,(1-pulse.life)*26,null,rgba(ice,pulse.life*.79),1.7*pulse.life);pulse.life-=dt*2.8;if(pulse.life<=0)pulse=null}
 for(let s of sparks){
 let t=1-s.life;
 let pt=[s.x+s.vx*(1-sq(1-t)),s.y+s.vy*t+66*t*t];
 glow(pt,6*s.life+.21,s.c,.72*s.life);
 dot(pt,2.4*s.life,rgba(blend(s.c,white,.5),s.life));
 s.life-=dt/s.duration
 }
 sparks=sparks.filter(s=>s.life>0);ctx.restore();ctx=old
}
function ringHit(x,y){
 if(!ring)return null;
 if(dist(ring.knob,[x,y])<16)return 'elevate';
 if(dist(ring.main,[x,y])<14)return 'move';
 if(ring.circle.some(p=>dist(p,[x,y])<8)&&!pickList.some(o=>o.t===ring.t&&hitPolygon(x,y,o.outline)))return 'rotate';
 return null
}
function startMotion(t,x,y,mode,e,before=null){
 stopMotion();select(t,true);homeTween=null;
 let a=screen(t.p),dx=x-a[0],dy=y-a[1];
 drag={mode,id:e.pointerId,t,x,y,started:!!before,before:before||snapshot(),orig:t.p.clone(),base:t.q.clone(),dx:before?0:dx,dy:before?0:dy,
 hover:!!t.hover,new:!!before,wasSelected:selectedId===t.id,screen:a,baseAngle:Math.atan2(dy*2.44,dx),level:0};
 if(mode==='move')drag.targets=snapTargets(t);
 selectedId=t.id;ghost=snapHint=null
}
let pointers=new Map(),pinch=null;
function pointerDown(e){
 frozenFor=null;audioReady();let x=e.clientX,y=e.clientY;
 world.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,[x,y]);e.preventDefault();
 if(pointers.size===2){
 if(drag?.t)restore(drag.before);
 let v=[...pointers.values()];
 pinch={d:dist(...v),distance,c:avg(v),p:target.clone()};drag=null;over=null;homeTween=null;return
 }
 if(pointers.size>1)return;
 homeTween=null;
 let r=ringHit(x,y),tile=r?ring.t:pickAt(x,y);
 let orbit=e.button===2||e.button===1||e.shiftKey||e.altKey;
 if(!orbit&&tile){
 let wasPlaying=playing;
 if(wasPlaying){stopMotion();rebuild()}
 startMotion(tile,x,y,r||'move',e);
 }else{
 let mode=e.shiftKey||e.button===1?'pan':!orbit&&captureLamp&&dist([x,y],captureLamp.a)<captureLamp.r?'lamp':'camera';
 drag={mode,x,y,id:e.pointerId,a:angle,e:tilt,p:target.clone(),aim,lift,started:false,before:mode==='lamp'?snapshot():null};over=null
 }
}
function pointerMove(e){
 let x=e.clientX,y=e.clientY;
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,[x,y]);
 if(pinch&&pointers.size>1){
 let v=[...pointers.values()].slice(0,2),c=avg(v),k=distance/focal;
 distance=clamp(pinch.distance*pinch.d/max(1,dist(...v)),5,24);
 target.copy(pinch.p).addScaledVector(right,(pinch.c[0]-c[0])*k);target.y=clamp(pinch.p.y+(c[1]-pinch.c[1])*k,0,5);invalidate(true);return
 }
 if(!drag){
 if(e.pointerType==='touch'||playing||shaking)return;
 let r=ringHit(x,y);over=pickAt(x,y);
 world.style.cursor=r==='elevate'?'ns-resize':r==='rotate'?'ew-resize':over?'grab':captureLamp&&dist([x,y],captureLamp.a)<captureLamp.r?'pointer':'grab';
 return
 }
 if(drag.id!==e.pointerId)return;
 const d=drag,dx=x-d.x,dy=y-d.y;
 if(!d.started&&hypot(dx,dy)<4)return;
 d.started=true;world.style.cursor='grabbing';
 if(d.mode==='camera'||d.mode==='cube'){
 angle=d.a-dx*.0065;tilt=clamp(d.e+dy*.0054,.085,1.528)
 }else if(d.mode==='lamp'){
 moveLamp(d.aim,d.lift,dx,dy,true);
 }else if(d.mode==='pan'){
 let k=distance/focal;
 target.copy(d.p).addScaledVector(right,-dx*k).addScaledVector(up,dy*k);
 target.x=clamp(target.x,-6,6);target.y=clamp(target.y,0,5);target.z=clamp(target.z,-3,3)
 }else{
 let t=d.t;
 t.hover=false;
 if(d.mode==='elevate'){
 t.p.copy(d.orig);t.p.y-=dy*d.screen[2]/focal/max(.23,cos(tilt));
 if(!e.altKey)t.p.y=Math.round(t.p.y*20)/20;keepOnDesk(t,t.p);
 }else if(d.mode==='rotate'){
 let r=Math.atan2((y-d.screen[1])*2.44,x-d.screen[0]),rotation=d.baseAngle-r;
 if(!e.altKey)rotation=Math.round(rotation*12/PI)*PI/12;
 t.q.copy(d.base).premultiply(yaw(rotation));keepOnDesk(t,t.p)
 }else{
 let px=x-d.dx,py=y-d.dy;
 let snap=e.altKey?null:closestMagnet(px,py,d.targets);
 if(snap!==snapHint&&snap){note(1170,.047,.018);if(!reduced&&navigator.vibrate&&e.pointerType==='touch')navigator.vibrate(9)}
 snapHint=snap;
 if(snap){
 ghost={p:snap.p.clone(),q:snap.q.clone()};
 t.p.copy(snap.p);t.p.y+=.13;t.q.copy(snap.q);
 }else{
 t.q.copy(d.base);let h=-minY(t)+d.level;
 let p=onY(px,py,h);
 const v=ray(px,py),toGround=p.clone().sub(eye).dot(forward);
 if((toGround>distance+1.25&&(p.x<W0||p.z<D0||p.x>W1||p.z>D1)||v.y>=-.001)&&tilt<1.26){
 let focus=clamp(d.screen[2],distance-1.0,distance+1.5),z=eye.clone().addScaledVector(v,focus/max(.15,v.dot(forward)));
 p.x=z.x;p.z=z.z;p.y=h;keepOnDesk(t,p);
 ghost={p:p.clone(),q:t.q.clone()};t.p.copy(p);t.p.y=clamp(max(z.y,h+.12),h+.12,7.5)
 }else{p.y=h;keepOnDesk(t,p);ghost={p:p.clone(),q:t.q.clone()};t.p.copy(p);t.p.y+=.1}
 }
 }
 }
 invalidate(true)
}
function pointerUp(e){
 let d=drag;
 pointers.delete(e.pointerId);
 if(pinch){if(pointers.size<2)pinch=null;return}
 if(!d||d.id!==e.pointerId)return;
 drag=null;world.style.cursor='grab';
 if(d.t){
 let t=d.t;
 if(!d.started){
 if(t.hover){seatCap(t)}
 else if(d.mode==='rotate'){select(t);transformPiece('turn')}
 else{select(t);note(885,.076,.024)}
 }else{
 if(d.mode==='move'){
 if(!ghost&&d.new){let p=spawnAt(t);t.p.copy(p)}
 let from=t.p.clone();
 if(ghost){t.p.copy(ghost.p);t.q.copy(ghost.q)}
 if(snapHint){let linked=snapHint.other;t.group=linked?.group==='main'?'main':'custom'}
 else t.group='custom';t.addition=true;
 spring(t,from,t.q);spark(t.p,snapHint?18:7,snapHint?ice:glass[t.c]);
 }
 if(d.mode==='elevate'&&t.group==='loose')t.group='custom';
 snapSound(!!snapHint);select(t);commit(d.before)
 }
 }else if(!d.started){
 if(d.mode==='lamp')toggleLighting('light');
 else if(d.mode==='cube')cycleView(d.face);
 else {select(null);selectedId=0}
 }else if(d.mode==='lamp'){commit(d.before);scheduleSave()}
 ghost=snapHint=null;invalidate(false)
}
function cancelDrag(e){
 if(e)pointers.delete(e.pointerId);
 if(drag?.t)restore(drag.before);else if(drag?.mode==='lamp'){aim=drag.aim;lift=drag.lift}drag=ghost=snapHint=pinch=null;over=null;invalidate()
}
function cycleView(face){
 let da=(((.87-angle+PI)%TAU)+TAU)%TAU-PI;
 if(abs(da)>.014||abs(tilt-.345)>.012||abs(distance-15.4)>.03||target.distanceTo(V(0,preset===2||preset===3?2.4:2.15,0))>.01){home();return}
 home();
 if(face==='1'||face==='5'){homeTween.de=.16-tilt;homeTween.da=(face==='1'?PI/2:0)-angle;homeTween.to.y=1.87}
 else{homeTween.de=1.49-tilt;homeTween.da=-angle;homeTween.to.y=.62}
}
function beginSlot(i,e){
 if(e.button!==0||drag)return;
 e.preventDefault();audioReady();let b=e.currentTarget;
 b.setPointerCapture(e.pointerId);
 const x=e.clientX,y=e.clientY;
 let started=false;
 const onmove=ev=>{
 if(ev.pointerId!==e.pointerId)return;
 if(!started&&hypot(ev.clientX-x,ev.clientY-y)>6){
 let prev=snapshot(),t=createPart(i,defaults[i],false);if(!t){cleanup();return}
 started=true;startMotion(t,x,y,'move',ev,prev)
 }
 if(started)pointerMove(ev)
 };
 function cleanup(){b.removeEventListener('pointermove',onmove);b.removeEventListener('pointerup',onup);b.removeEventListener('pointercancel',oncancel)}
 function onup(ev){cleanup();if(started){if(ev.clientX<=parts.getBoundingClientRect().right)cancelDrag(ev);else pointerUp(ev)}else createPart(i)}
 function oncancel(ev){cleanup();cancelDrag(ev)}
 b.addEventListener('pointermove',onmove);b.addEventListener('pointerup',onup);b.addEventListener('pointercancel',oncancel)
}


function moveLamp(x,y,dx,dy,direct=false){
 const speed=clamp(distance/focal,.003,.06);
 let changeX=dx*speed*1.17,changeY=-dy*speed;
 if(direct){
 const start=V(LAMP_X+x,y,LAMP_Z),a=screen(start);
 const bias=ray(a[0]+dx,a[1]+dy);
 // Work in the lamp arm's plane. Preserve the independent height adjustment
 // when the camera is too close to viewing the mechanism edge-on.
 const t=(LAMP_Z-eye.z)/bias.z;
 if(abs(bias.z)>.18&&t>0&&t<distance+13){
 const end=eye.clone().addScaledVector(bias,t);
 changeX=end.x-start.x;changeY=end.y-start.y
 }
 }
 aim=clamp(x+changeX,-1.78,3.65);
 lift=clamp(y+changeY,.57,5.15);
 if(lamp<.5){skyGoal=null;lamp=1}
 invalidate(true)
}
function attachLampControl(){
 let b=$('light'),start=null,moved=false;
 b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,aim,lift,snapshot()];moved=false});
 b.addEventListener('pointermove',e=>{
 if(!start)return;
 let [x,y,a,l]=start,dx=e.clientX-x,dy=e.clientY-y;
 if(hypot(dx,dy)<5&&!moved)return;
 moved=true;moveLamp(a,l,dx,dy)
 });
 b.onpointerup=b.onpointercancel=()=>{if(moved&&start){commit(start[4]);scheduleSave()}start=null};
 b.onclick=e=>{if(!moved||!e.detail)toggleLighting('light');moved=false}
}
function connect(){
 window.addEventListener('resize',size);
 document.addEventListener('pointerdown',audioReady,{passive:true,capture:true});
 world.addEventListener('pointerdown',pointerDown);
 world.addEventListener('pointermove',pointerMove);
 world.addEventListener('pointerup',pointerUp);world.addEventListener('pointercancel',cancelDrag);
 world.oncontextmenu=e=>e.preventDefault();
 world.ondblclick=e=>{
 let t=pickAt(e.clientX,e.clientY);if(t)home(t.p);else home()
 };
 world.addEventListener('wheel',e=>{
 e.preventDefault();homeTween=null;
 if(drag?.mode==='move'){
 drag.level=clamp(drag.level-Math.sign(e.deltaY)*.25,0,6);
 pointerMove({clientX:e.clientX,clientY:e.clientY,pointerId:drag.id,altKey:true})
 }else if(!drag){distance=clamp(distance*Math.exp(clamp(e.deltaY,-125,125)*.0015),5,25);invalidate(true)}
 },{passive:false});
 view.onpointerdown=e=>{if(drag)return;view.setPointerCapture(e.pointerId);homeTween=null;drag={id:e.pointerId,x:e.clientX,y:e.clientY,mode:'cube',face:e.target.closest('[data-wall]')?.dataset.wall,a:angle,e:tilt,started:false}};
 view.onpointermove=e=>{if(drag?.mode==='cube')pointerMove(e)};
 view.onpointerup=pointerUp;view.onpointercancel=cancelDrag;view.onclick=e=>{if(e.detail===0)cycleView()};
 $('blank').onclick=clearMain;
 $('undo').onclick=()=>historyStep(false);$('redo').onclick=()=>historyStep(true);
 $('play').onclick=playToggle;$('shake').onclick=shake;$('sun').onclick=()=>toggleLighting('sun');attachLampControl();$('speaker').onclick=soundToggle;
 $('beam').oninput=$('warm').oninput=slideLight;
 for(let key of ['spin','flip','copy','trash','ok'])$(key).onclick=()=>transformPiece(key);
 types.forEach((k,i)=>{let b=$(k);b.onpointerdown=e=>beginSlot(i,e);b.onclick=e=>{if(e.detail===0)createPart(i)}});
 presets.forEach((k,i)=>{
 let b=$(k);b.onclick=()=>changePreset(i)
 });
 window.addEventListener('keydown',e=>{
 let k=e.key.toLowerCase(),cmd=e.metaKey||e.ctrlKey;
 if(e.key==='Escape'){cancelDrag();select(null);return}
 if(drag||e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return;
 if(cmd&&k==='z'){e.preventDefault();historyStep(e.shiftKey);return}
 if(cmd&&k==='y'){e.preventDefault();historyStep(true);return}
 if(cmd)return;
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();playToggle();return}
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){if(selected)transformPiece('ok');else{let cap=tiles.find(t=>t.hover);if(cap)seatCap(cap)}return}
 if(e.repeat&&!e.key.startsWith('Arrow'))return;
 if('12345'.includes(k)&&k.length===1){changePreset(+k-1);return}
 if(k==='n')clearMain();
 if(k==='home'||k==='0')home();
 if(k==='l')toggleLighting('light');
 if(k==='j'){let before=snapshot();aim=0;lift=preset<0?LOW_LIGHT:MODEL_LIGHT;commit(before);invalidate(true)}
 if(k==='m')soundToggle();
 if(k==='v')shake();
 if(k==='b')toggleLighting('sun');
 if(selected){
 let op={r:'spin',f:'flip',d:'copy',q:'turn',delete:'trash',backspace:'trash'}[k];
 if(op){e.preventDefault();transformPiece(op)}
 if(e.key.startsWith('Arrow')){
 e.preventDefault();let prev=snapshot(),t=selected,dir=e.key==='ArrowUp'||e.key==='ArrowRight'?1:-1;
 if(e.shiftKey)t.p.y+=dir*.125;
 else if(k.includes('up')||k.includes('down'))t.p.z-=dir*.25;else t.p.x+=dir*.25;
 t.hover=false;keepOnDesk(t,t.p);commit(prev)
 }
 }
 });
 window.addEventListener('pagehide',()=>{if(!drag)save()});
 window.addEventListener('blur',()=>{if(drag)cancelDrag();pointers.clear()});
}
let previousTime=0,lastOverlay=0;
function tick(time){
 const step=max(.001,(time-previousTime)/1000),dt=min(.10,step);previousTime=time;
 if(saveSoon&&time>saveSoon&&!drag)save();
 if(homeTween){
 let c=homeTween;c.t=min(1,c.t+dt*(reduced?50:2.1));
 let k=c.t*c.t*(3-2*c.t);angle=c.a+c.da*k;tilt=c.e+c.de*k;target.copy(c.p).lerp(c.to,k);distance=mix(c.d,c.end,k);
 invalidate(true);if(c.t===1)homeTween=null
 }
 if(skyGoal){
 let n=skyGoal;n.t=min(1,n.t+dt*4.9);day=mix(n.a,n.day,n.t);lamp=mix(n.b,n.lamp,n.t);
 if(n.t===1){skyGoal=null;refresh();scheduleSave()}
 invalidate(true)
 }
 if(playing){anim+=dt;invalidate(true)}
 if(shaking>0){shaking=max(0,shaking-dt*1.13);if(shaking===0)refresh();invalidate(true)}
 if(bounce){bounce.t=min(1,bounce.t+dt*4.3);if(bounce.t>=1)bounce=null;invalidate()}
 if(fast&&time>stopFast&&!drag){fast=false;need=true}
 if(need||time-lastOverlay>30||drag||sparks.length){
 if(need)render();
 overlayFrame(time,min(.125,(time-lastOverlay)/1000));lastOverlay=time
 }
 requestAnimationFrame(tick)
}
outputSetup();size();camera();load();refresh();connect();materials();render();requestAnimationFrame(tick);
