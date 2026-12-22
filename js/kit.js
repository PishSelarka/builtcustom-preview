// Shared 3D helpers: renderer, procedural wood, materials
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {T};
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>1-(1-clamp(t))**3;
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
let seed=7;export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

export function stage(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.5:2));
  r.toneMapping=T.ACESFilmicToneMapping;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  const s=new T.Scene(),pm=new T.PMREMGenerator(r);
  s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
  return{r,s};
}
function grain(hex,vertical){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  g.fillStyle=hex;g.fillRect(0,0,512,512);
  if(vertical){g.translate(512,0);g.rotate(Math.PI/2)}
  for(let i=0;i<260;i++){
    const y=rnd()*512,a=rnd()*6;g.strokeStyle=rnd()>.42?`rgba(50,22,4,${.04+rnd()*.13})`:`rgba(255,232,190,${.03+rnd()*.1})`;
    g.lineWidth=.5+rnd()*2.4;g.beginPath();g.moveTo(0,y);
    g.bezierCurveTo(170,y+a,340,y-a,512,y+a*.4);g.stroke();
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
}
export const wood=(hex,vertical=false,rough=.52)=>new T.MeshStandardMaterial({map:grain(hex,vertical),roughness:rough,envMapIntensity:.42});
export const mat=(color,roughness=.6,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.42,...o});
export const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
export const box=(w,h,d,m,x,y,z,r=0)=>mesh(r?new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d),m,x,y,z);
export const rod=(r,h,m,x,y,z)=>mesh(new T.CylinderGeometry(r,r,h,20),m,x,y,z);
export const group=(...a)=>{const g=new T.Group();if(a.length)g.add(...a);return g};
