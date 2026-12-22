// Furniture maker: change type, size and finish on a live 3D model
import {T,still,lerp,stage,wood,mat,box,rod,group,mesh} from './kit.js';
{
const cv=document.querySelector('#piece'),el=document.querySelector('.maker');
const start=()=>{try{
 const {r,s}=stage(cv),cam=new T.PerspectiveCamera(28,1,.1,60),hold=new T.Group();s.add(hold);r.toneMappingExposure=1.05;
 const sun=new T.DirectionalLight('#fff2dc',3);sun.position.set(3,6,5);sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});
 s.add(sun,new T.HemisphereLight('#fff','#c9b9a8',.7));
 const fl=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.22}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;s.add(fl);
 const FIN={Oak:wood('#c89350'),Walnut:wood('#6f4527'),White:mat('#f2f2ee',.35),Navy:mat('#14146e',.4),Brick:mat('#b9472a',.45),Sage:mat('#8fa098',.5)};
 const FINV={Oak:wood('#c89350',true),Walnut:wood('#6f4527',true)};
 const black=mat('#1b1c22',.45,.5),brass=mat('#c79a4b',.28,.95),inside=mat('#d9c7a8',.7),screen=mat('#c9d2ce',.95);
 const st={type:'Storage unit',w:2100,h:750,body:'Walnut',front:'White'};let doors=[],open=0,want=0,az=.55,tz=.55,drag=null,seen=false,pop=1;
 const H={'Storage unit':[450,1200],'Meeting table':[720,760],Workstation:[720,760]},$=q=>el.querySelector(q);
 function make(){
  hold.traverse(o=>o.geometry?.dispose());hold.clear();doors=[];const w=st.w/1000,h=st.h/1000,b=FIN[st.body],bv=FINV[st.body]||b,f=FIN[st.front];
  if(st.type==='Storage unit'){const d=.45,t=.03,y=.14,H=h-y;
   hold.add(box(w,t,d,b,0,h-t/2,0),box(w,t,d,b,0,y+t/2,0),box(t,H,d,bv,-w/2+t/2,y+H/2,0),box(t,H,d,bv,w/2-t/2,y+H/2,0),box(w-t,H,.012,inside,0,y+H/2,-d/2+.01));
   const n=Math.max(2,Math.round(w/.55)),dw=(w-2*t)/n;
   for(let i=0;i<n;i++){const x=-w/2+t+i*dw;if(i)hold.add(box(.018,H-2*t,d-.04,inside,x,y+H/2,-.01));if(H>.45)hold.add(box(dw-.02,.018,d-.06,inside,x+dw/2,y+H/2,-.02));
    const left=i%2===0,g=group(box(dw-.008,H-2*t-.008,.02,f,(left?1:-1)*dw/2,0,0,.004),box(.014,.16,.022,brass,(left?1:-1)*(dw-.05),H*.18,.02));
    g.position.set(left?x:x+dw,y+H/2,d/2-.008);g.dir=left?-1:1;g.i=i;hold.add(g);doors.push(g)}
   for(const x of[-w/2+.14,w/2-.14])for(const z of[-.15,.15])hold.add(rod(.016,y,black,x,y/2,z));
  }else{const D=st.type==='Workstation'?1.2:1.1;
   hold.add(box(w,.04,D,b,0,h-.02,0,.008),box(.5,.006,.14,black,0,h+.001,0));
   for(const x of[-w/2+.2,w/2-.2]){hold.add(box(.06,h-.04,.06,black,x,(h-.04)/2,-D/2+.12),box(.06,h-.04,.06,black,x,(h-.04)/2,D/2-.12),box(.06,.05,D-.2,black,x,h-.065,0))}
   if(st.type==='Workstation'){const n=Math.max(1,Math.floor(w/1.1));hold.add(box(w-.1,.42,.03,f,0,h+.2,0,.012));for(let i=0;i<n;i++)for(const q of[-1,1]){const x=(i-(n-1)/2)*(w/n);hold.add(box(.52,.32,.02,black,x,h+.3,q*.2,.008),box(.03,.16,.03,black,x,h+.08,q*.2),box(.2,.012,.14,black,x,h+.006,q*.2),box(.4,.5,.45,f,x+w/n/2-.32,.28,q*.33,.01))}}
   else{const n=Math.max(2,Math.floor((w-.3)/.65));for(let i=0;i<n;i++)for(const q of[-1,1]){const x=(i-(n-1)/2)*((w-.35)/n),c=group(box(.46,.06,.46,f,0,.45,0,.025),box(.44,.42,.04,f,0,.76,.23,.018));for(const a of[-.18,.18])for(const z of[-.18,.18])c.add(rod(.012,.43,black,a,.215,z));c.position.set(x,0,q*(D/2+.22));if(q<0)c.rotation.y=Math.PI;hold.add(c)}}
  }
  $('#m-size').textContent=`${st.w} × ${st.type==='Storage unit'?450:st.type==='Workstation'?1200:1100} × ${st.h} mm`;
  $('#m-open').hidden=st.type!=='Storage unit';
 }
 const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 let dist=8;
 const loop=()=>{open=lerp(open,want,.08);pop=lerp(pop,1,.14);hold.scale.set(1,pop,1);
  doors.forEach(d=>d.rotation.y=d.dir*open*1.75);
  if(!drag&&!still)tz+=.0011;az=lerp(az,tz,.1);const D=Math.max(3.4,(st.w/1000)*1.45+1.5)*Math.max(1,1.5/cam.aspect);dist=lerp(dist,D,.08);
  cam.position.set(Math.sin(Math.sin(az)*.9)*dist,dist*.3+.4,Math.cos(Math.sin(az)*.9)*dist);cam.lookAt(0,st.type==='Storage unit'?st.h/2200:.45,0);r.render(s,cam);if(seen)requestAnimationFrame(loop)};
 el.addEventListener('input',e=>{const t=e.target;if(t.name==='type'){st.type=t.value;const[a,b]=H[st.type],hi=$('#m-h');hi.min=a;hi.max=b;hi.disabled=st.type!=='Storage unit';st.h=st.type==='Storage unit'?750:750;hi.value=st.h;want=0}
  if(t.id==='m-w')st.w=+t.value;if(t.id==='m-h')st.h=+t.value;if(t.name==='body')st.body=t.value;if(t.name==='front')st.front=t.value;if(t.type==='radio')pop=.93;make()});
 $('#m-open').onclick=e=>{want=want?0:1;e.target.textContent=want?'Close doors':'Open doors'};
 $('#m-add').onclick=()=>{dispatchEvent(new CustomEvent('bc-add',{detail:`${st.type}, ${$('#m-size').textContent}, ${st.body.toLowerCase()} with ${st.front.toLowerCase()}`}));$('#m-add').textContent='Added to enquiry';setTimeout(()=>$('#m-add').textContent='Add this to enquiry',1800)};
 cv.addEventListener('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(drag){tz-=(e.clientX-drag)*.006;drag=e.clientX}});for(const e of['pointerup','pointercancel'])cv.addEventListener(e,()=>drag=null);
 addEventListener('resize',size);size();make();
 new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;if(seen&&!was)loop()}).observe(cv);
}catch(err){console.warn(err);el.classList.add('flat')}};
const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();start()}},{rootMargin:'600px'});io.observe(el);
}
