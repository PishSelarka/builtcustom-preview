// Home page: a room that is taken apart, then built trade by trade as you scroll
import {T,still,clamp,lerp,ease,smooth,rnd,stage,wood,mat,mesh,box,rod,group} from './kit.js';
{
const wrap=document.querySelector('.build'),cv=document.querySelector('#room'),root=document.documentElement;
try{
const {r,s}=stage(cv),cam=new T.PerspectiveCamera(32,1,.1,100),room=new T.Group();s.add(room);
const small=innerWidth<800;

/* materials */
const oak=wood('#c08a45'),oakV=wood('#c08a45',true),walnut=wood('#6f4527'),black=mat('#1b1c22',.45,.5),steel=mat('#b9bec4',.3,.9),
 brass=mat('#c79a4b',.28,.95),concrete=mat('#8f9598',.95),plaster=mat('#e9e7e1',.95),plum=mat('#74304f',.85),white=mat('#f3f3ef',.4);
const glow=mat('#ffd9a0',.4,0,{emissive:'#ffb45a',emissiveIntensity:0});

/* every part belongs to a stage and knows where it flies in from */
const parts=[];
const add=(st,o,from=[0,3,0],delay=0,grow='')=>{room.add(o);parts.push({o,st,from,delay:Math.min(delay,.6),grow,p:o.position.clone(),ry:o.rotation.y});return o};

/* 0 slab: always there */
room.add(box(10.6,.42,8.6,concrete,0,-.33,0));
for(const x of[-4.6,0,4.6])for(const z of[-3.6,3.6])room.add(box(.5,.5,.5,concrete,x,-.75,z));

/* 1 walls */
const L=(w,h,x,y)=>box(w,h,.24,plaster,x,y,-4.12);
add(1,group(L(5.2,4.2,-2.6,2.1),L(5,.8,2.5,.4),L(5,.7,2.5,3.85),L(.4,2.7,4.8,2.15),L(.4,2.7,.2,2.15)),[0,0,0],0,'y');
const win=group();for(let i=0;i<=5;i++)win.add(box(.06,2.7,.08,black,.4+i*.84,2.15,-4.1));for(let i=0;i<=3;i++)win.add(box(4.24,.06,.08,black,2.5,.82+i*.89,-4.1));
const pane=new T.MeshStandardMaterial({color:'#bcd7e6',transparent:true,opacity:.35,roughness:.05,emissive:'#2430a8',emissiveIntensity:0});
const gl=mesh(new T.PlaneGeometry(4.2,2.66),pane,2.5,2.15,-4.12);gl.castShadow=false;win.add(gl);
add(1,win,[0,4,-2],.45);
add(1,box(.16,4.2,8.24,mat('#8e857d',1),-5.12,2.1,0),[0,0,0],.05,'y');
/* bricks and floor planks are instanced: each one lands on its own */
const flock=(n,geo,m)=>{const i=new T.InstancedMesh(geo,m,n);i.castShadow=i.receiveShadow=true;i.frustumCulled=false;room.add(i);return{i,d:[],last:-1}};
const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,S=new T.Vector3,C=new T.Color;
const bricks=[];for(let row=0;row<21;row++)for(let c=0;c<=16;c++){const odd=row%2;let z=-4+c*.5+(odd?0:.25),l=.475;if(odd&&(c===0||c===16)){z=c?3.875:-3.875;l=.225}else if(!odd&&c===16)continue;
  bricks.push({x:-4.99,y:.1+row*.2,z,sx:1,sz:l/.475,t:(row/21)*.62+rnd()*.12,f:[2+rnd()*3,1+rnd()*2.5,(rnd()-.5)*4]})}
const B=flock(bricks.length,new T.BoxGeometry(.12,.178,.475),mat('#ffffff',.92));B.d=bricks;B.st=1;
bricks.forEach((_,k)=>B.i.setColorAt(k,C.set(['#a94a2c','#b9573a','#8f3d26','#c1694a','#9d4830'][rnd()*5|0])));
const planks=[];for(let row=0;row<20;row++){let x=-5;for(const w of row%2?[1,2,2,2,2,1]:[2,2,2,2,2]){planks.push({x:x+w/2,y:-.07,z:-3.8+row*.4,sx:w/2,sz:1,t:(x+5)/10*.35+row/20*.35,f:[0,2.5+rnd()*2,1.5]});x+=w}}
const F=flock(planks.length,new T.BoxGeometry(1.985,.09,.386),mat('#ffffff',.55));F.d=planks;F.st=2;
planks.forEach((_,k)=>F.i.setColorAt(k,C.set(['#73797d','#666c70','#80868a','#6c7174'][rnd()*4|0])));
const place=(f,v)=>{if(Math.abs(v-f.last)<.0004)return;f.last=v;f.i.visible=v>.001;
  f.d.forEach((b,k)=>{const e=ease((v-b.t)/.26),q=1-e;V.set(b.x+b.f[0]*q,b.y+b.f[1]*q,b.z+b.f[2]*q);E.set(q*2.2,q*1.6,q*1.1);Q.setFromEuler(E);const z=e<=0?0:Math.min(1,e*2.5);S.set(b.sx*z,z,b.sz*z);f.i.setMatrixAt(k,M.compose(V,Q,S))});f.i.instanceMatrix.needsUpdate=true};

/* 3 ceiling: timber grid with a curved edge, like the salon */
const cx=-.6,cz=-1,rx=3.9,rz=2.6;let n=0;
for(let z=-rz+.2;z<rz;z+=.46){const w=2*rx*Math.sqrt(1-(z/rz)**2);if(w>.5)add(3,box(w,.3,.045,oak,cx,3.72,cz+z),[0,3.4,0],.08+n++*.035)}
n=0;for(let x=-rx+.25;x<rx;x+=.46){const d=2*rz*Math.sqrt(1-(x/rx)**2);if(d>.5)add(3,box(.045,.3,d,oak,cx+x,3.72,cz),[0,4.6,0],.2+n++*.026)}
const duct=rod(.2,9,steel,0,4.25,-3.3);duct.rotation.z=Math.PI/2;add(3,duct,[7,0,0],0);
for(const x of[-3.1,1.9])add(3,group(box(.09,.12,6,black,x,4.45,-1.1),rod(.012,.7,black,x,4.1,-2.2),rod(.012,.7,black,x,4.1,.4)),[0,3,0],.02);

/* 4 furniture */
const sofa=group(box(1,.36,3.5,plum,0,.36,0,.09),box(.3,.62,3.5,plum,-.42,.74,0,.1),box(1,.6,.24,plum,0,.5,1.72,.09),box(1,.6,.24,plum,0,.5,-1.72,.09));
for(const z of[-1.1,0,1.1])sofa.add(box(.72,.16,1.06,plum,.1,.6,z,.07));
for(const[z,c]of[[-1.2,'#b5622f'],[1.15,'#b5622f'],[.75,'#d9d2c4']]){const p=box(.16,.42,.46,mat(c,.9),-.16,.86,z,.07);p.rotation.z=.3;sofa.add(p)}
sofa.position.set(-4.2,0,.6);add(4,sofa,[0,4,2],.05);
const rug=box(3.6,.03,4.1,mat('#d8d9cf',1),-2.3,-.005,.7);add(4,rug,[0,2.5,0],0);
const table=(R,h,x,z,m)=>{const g=group(mesh(new T.CylinderGeometry(R,R,.045,48),m,0,h,0));for(let i=0;i<3;i++){const a=i*2.094;g.add(rod(.016,h,black,Math.cos(a)*R*.72,h/2,Math.sin(a)*R*.72))}g.position.set(x,0,z);return g};
add(4,table(.56,.46,-2.5,.1,walnut),[0,4,0],.16);add(4,table(.4,.36,-1.85,.75,oak),[0,4.4,0],.22);
const pouf=(R,h,c,x,z)=>{const p=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI;p.push(new T.Vector2(Math.max(.001,R*(.86+.14*Math.sin(a))*(i===0||i===20?0:i===1||i===19?.86:1)),h*(1-Math.cos(a))/2))}const m=mesh(new T.LatheGeometry(p,48),mat(c,.9,0,{side:T.DoubleSide}),x,0,z);return m};
add(4,pouf(.52,.5,'#d2402a',-2.2,2.35),[0,5,0],.28);add(4,pouf(.44,.44,'#935e78',-1.15,2.7),[0,5.4,0],.34);
/* shelf with stock on the back wall */
const shelf=group();for(const x of[-1.9,-.63,.63,1.9])shelf.add(box(.06,2.7,.36,black,x,1.45,0));
for(let y=0;y<5;y++)shelf.add(box(3.86,.055,.38,oak,0,.14+y*.65,0));
const cols=['#b9472a','#e4eae7','#0b0b7e','#d59b4c','#6f807a','#74304f','#f3f3ef'];
for(let y=0;y<4;y++)for(let b=0;b<3;b++){let x=-1.8+b*1.27;const end=x+1.1;while(x<end-.1){const w=.08+rnd()*.16,h=.2+rnd()*.3;if(rnd()>.2)shelf.add(box(w,h,.2,mat(cols[rnd()*7|0],.55),x+w/2,.17+y*.65+h/2,0));x+=w+.025}}
shelf.position.set(-2.4,0,-3.78);add(4,shelf,[0,0,5],.1);
/* reception counter */
const ctr=group(box(3.1,1.02,.7,oak,0,.53,0),box(3.2,.06,.8,white,0,1.07,0),box(3.12,.1,.72,black,0,.05,0));for(const x of[-1.1,1.1])ctr.add(box(.1,1.04,.72,black,x,.54,0));
ctr.position.set(2.7,0,-2.35);add(4,ctr,[5,0,0],.24);
/* desk and chair */
const desk=group(box(2.3,.06,1,walnut,0,.75,0),box(.55,.5,.8,mat('#f3f3ef',.5),.78,.47,0,.02),box(.95,.56,.035,black,-.1,1.22,-.25,.012),box(.06,.3,.06,black,-.1,.9,-.27),box(.3,.02,.2,black,-.1,.79,-.25),box(.5,.02,.16,white,-.1,.79,.16));
for(const z of[-.42,.42])desk.add(box(.05,.74,.05,black,-1.08,.37,z));
desk.position.set(3,0,1.1);add(4,desk,[4,3,0],.36);
const chair=group(box(.6,.12,.58,mat('#3b2c2a',.7),0,.48,0,.05),box(.58,.62,.1,mat('#3b2c2a',.7),0,.86,.28,.05),rod(.035,.34,steel,0,.26,0));
for(let i=0;i<5;i++){const a=i*1.2566,l=box(.32,.035,.05,steel,Math.cos(a)*.15,.07,Math.sin(a)*.15);l.rotation.y=-a;chair.add(l)}
chair.position.set(2.8,0,2.25);chair.rotation.y=-.35;add(4,chair,[0,4,3],.44);
/* plants */
const leaf=mat('#4c7a45',.7);for(const[x,z,k]of[[4.45,-.6,1],[-4.35,3.35,.9]]){const g=group(mesh(new T.CylinderGeometry(.27,.2,.48,28),white,0,.24,0));
 for(let i=0;i<17;i++){const a=i*2.4,t=.28+(i/17)*.75,l=mesh(new T.SphereGeometry(1,10,8),leaf);l.scale.set(.085,.52,.018);const h=new T.Group();l.position.y=.5;h.add(l);h.position.y=.42;h.rotation.set(0,a,0);l.rotation.z=0;const tilt=new T.Group();tilt.rotation.x=1.15-t;tilt.add(l);h.add(tilt);g.add(h)}
 g.scale.setScalar(k*1.25);g.position.set(x,0,z);add(4,g,[0,3,0],.42)}

/* 5 lights */
const lamps=[],lamp=(x,y,z,k,d=7)=>{const l=new T.PointLight('#ffb870',0,d,1.7);l.position.set(x,y,z);room.add(l);lamps.push([l,k])};
for(const[i,x]of[1.7,2.7,3.7].entries())add(5,group(rod(.01,1.9,black,x,3.35,-2.35),mesh(new T.ConeGeometry(.25,.3,40,1,true),mat('#c79a4b',.3,.9,{side:T.DoubleSide}),x,2.35,-2.35),mesh(new T.SphereGeometry(.09,20,14),glow,x,2.24,-2.35)),[0,3,0],i*.08);
add(5,group(rod(.2,.03,brass,0,.02,0),rod(.018,1.7,brass,0,.86,0),box(.5,.025,.025,brass,-.24,1.7,0),mesh(new T.ConeGeometry(.17,.22,36,1,true),mat('#c79a4b',.3,.9,{side:T.DoubleSide}),-.48,1.6,0),mesh(new T.SphereGeometry(.07,18,12),glow,-.48,1.53,0)),[0,3,0],.2);
parts.at(-1).o.position.set(-3.6,0,-1.75);parts.at(-1).p.set(-3.6,0,-1.75);
for(const[x,z]of[[-2.9,-1.6],[-.6,-2.2],[1.4,-1.4],[-2.2,.1],[.2,-.2]])add(5,mesh(new T.CylinderGeometry(.09,.09,.06,24),glow,x,3.56,z),[0,2,0],.25);
const strip=add(5,box(3.7,.03,.03,glow,-2.4,2.72,-3.56),[0,1,0],.3),strip2=add(5,box(3,.03,.03,glow,2.7,.98,-1.97),[0,1,0],.32);strip.castShadow=strip2.castShadow=false;
lamp(2.7,2.05,-2.2,14);lamp(-2.2,2.9,.4,20);lamp(-2.4,2.4,-3.1,8,5);lamp(3,2.4,1.6,9);if(!small)lamp(-4.2,1.6,-1.6,5,4);
const spot=new T.SpotLight('#ffc88a',0,14,.95,.8,1.4);spot.position.set(-.4,5.2,.8);spot.target.position.set(-.6,0,.2);room.add(spot,spot.target);

/* daylight */
const hemi=new T.HemisphereLight('#ffffff','#b7c0c4',1),sun=new T.DirectionalLight('#fff3df',3);
sun.position.set(8,11,9);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:32});s.add(hemi,sun);
const catcher=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.16}));catcher.rotation.x=-Math.PI/2;catcher.position.y=-1.02;catcher.receiveShadow=true;s.add(catcher);

/* scroll timeline. azimuth, elevation (degrees), distance, look-at height */
const cuts=[0,.11,.2,.37,.5,.65,.82,1.0001];
const shots=[[34,13,21,1.5],[22,34,20,.2],[52,15,20,1.6],[16,40,19,.4],[38,-1,17,2.3],[27,17,17.5,1.2],[40,11,19.5,1.6]];
const caps=[...document.querySelectorAll('.cap')],rail=[...document.querySelectorAll('.rail button')];
const day=new T.Color('#dfe8e4'),night=new T.Color('#0b0b5e'),bg=new T.Color;
let cur=-1,p=0,mx=0,my=0,ox=0,drag=null,spin=0,seen=true,shownDark=null;
const goal=()=>clamp(-wrap.getBoundingClientRect().top/(wrap.offsetHeight-innerHeight));
const built=(st)=>{if(p<.17)return 1-smooth((p-.035-(5-st)*.012)/.07);return clamp((p-cuts[st+1])/((cuts[st+2]-cuts[st+1])*.74))};
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;
  const wide=w/h>1.05;cam.setViewOffset(w,h,wide?-w*.185:0,wide?0:-h*.09,w,h);cam.updateProjectionMatrix();cam.k=1.17*(wide?Math.max(1,1.6/cam.aspect):1.02/Math.max(.42,cam.aspect)*1.02)};
function frame(t){
  const g=goal();p=still?g:Math.abs(g-p)<.0002?g:lerp(p,g,.085);
  for(const q of parts){const v=built(q.st),e=ease((v-q.delay)/.4),i=1-e;q.o.visible=e>.002;if(!q.o.visible)continue;
    if(q.grow){q.o.scale.y=Math.max(.001,e);if(q.o.geometry)q.o.position.y=q.p.y*e}
    else{q.o.position.set(q.p.x+q.from[0]*i,q.p.y+q.from[1]*i,q.p.z+q.from[2]*i);q.o.rotation.y=q.ry+i*.5*(q.st===4);}}
  place(B,built(1));place(F,built(2));
  const nt=p<.17?1-smooth((p-.03)/.08):smooth((p-.87)/.07);
  bg.lerpColors(day,night,nt);root.style.setProperty('--scene',`rgb(${[bg.r,bg.g,bg.b].map(c=>Math.round(255*(c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055)))})`);
  const dark=nt>.5;if(dark!==shownDark){shownDark=dark;document.body.classList.toggle('dark',dark)}
  hemi.intensity=lerp(.8,.3,nt);sun.intensity=lerp(2.9,.7,nt);sun.color.set(dark?'#8c9dff':'#fff3df');
  glow.emissiveIntensity=nt*5;pane.emissiveIntensity=nt*.5;lamps.forEach(([l,k])=>l.intensity=k*1.7*nt);spot.intensity=110*nt;
  r.toneMappingExposure=lerp(1,1.12,nt);catcher.material.opacity=lerp(.16,.4,nt);
  let k=0;while(p>=cuts[k+1])k++;
  if(k!==cur){cur=k;caps.forEach((c,i)=>{c.classList.toggle('on',i===k);c.inert=i!==k});rail.forEach((b,i)=>b.setAttribute('aria-current',i===k-1))}
  const m=(p-cuts[k])/(cuts[k+1]-cuts[k]),a=shots[k],b=shots[Math.min(k+1,6)],u=smooth((m-.62)/.38),A=a.map((v,i)=>lerp(v,b[i],u));
  if(!drag)spin*=.985;ox=lerp(ox,mx,.05);
  const az=(A[0]+spin+ox*5+(still?0:Math.sin(t/3200)*2.2))*Math.PI/180,el=(A[1]+my*2)*Math.PI/180,d=A[2]*cam.k;
  cam.position.set(Math.sin(az)*Math.cos(el)*d,A[3]+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(0,A[3],0);
  r.render(s,cam);
}
const loop=t=>{frame(t);if(seen)requestAnimationFrame(loop)};
addEventListener('resize',size);size();
new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;if(seen&&!was)requestAnimationFrame(loop);if(!seen)document.body.classList.remove('dark'),shownDark=null}).observe(wrap);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}if(drag!==null){spin=clamp(spin-(e.clientX-drag)*.18,-60,60);drag=e.clientX}});
cv.addEventListener('pointerdown',e=>drag=e.clientX);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>drag=null);
rail.forEach((b,i)=>b.onclick=()=>scrollTo({top:wrap.offsetTop+(lerp(cuts[i+1],cuts[i+2],.8))*(wrap.offsetHeight-innerHeight),behavior:still?'auto':'smooth'}));
p=goal();requestAnimationFrame(loop);wrap.classList.add('ready');
}catch(err){console.warn('3D unavailable, showing the photo instead',err);wrap.classList.add('flat')}
}
