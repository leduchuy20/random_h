'use strict';
const T=THREE, $=id=>document.getElementById(id),canvas=$('game');
const render=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,alpha:true});
render.outputEncoding=T.sRGBEncoding;
render.setClearColor(0x000000,0);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.09,155);
const pi=Math.PI,{sin,cos,abs,min,max,sqrt}=Math,clamp=(t,a=0,b=1)=>min(b,max(a,t));
const sky='#8cdffe',berry='#fa3677',honey='#ffb419',sea='#07c8cc',grape='#8846e7',denim='#2366f5',lemon='#ffdf46',foam='#fffbf2',rose='#ff83b3',ink='#321b52',mint='#24dc9e',lime='#90de3e';
const colors=[berry,honey,sea,grape,lime,denim,rose,'#ff7240'];
let seed=377;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
sc.fog=new T.FogExp2(new T.Color('#bdeaff').convertSRGBToLinear(),.023);
sc.add(new T.HemisphereLight(0xfffaff,0xffcefa,.58));
const sun=new T.DirectionalLight(0xfff5de,.71);sun.position.set(-6,12,8);sc.add(sun);
const fill=new T.DirectionalLight(0xd1f7ff,.34);fill.position.set(6,8,-9);sc.add(fill);
const mats=new Map(),shapes=new Map();
function material(c){
 if(c.isMaterial)return c;
 if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:new T.Color(c).convertSRGBToLinear(),shininess:40,specular:0x151321}));
 return mats.get(c)
}
function geo(k,create){if(!shapes.has(k))shapes.set(k,create());return shapes.get(k)}
function place(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(parent,x=0,y=0,z=0){return place(parent,new T.Group(),x,y,z)}
function mesh(par,shape,c,x,y,z){return place(par,new T.Mesh(shape,material(c)),x,y,z)}
function oval(par,c,x,y,z,w,h=w,d=w){
 const o=mesh(par,geo('sphere',()=>new T.SphereGeometry(1,18,12)),c,x,y,z);o.scale.set(w,h,d);return o
}
function block(par,c,x,y,z,w,h,d,r=0){
 if(!r){const o=mesh(par,geo('box',()=>new T.BoxGeometry()),c,x,y,z);o.scale.set(w,h,d);return o}
 const g=geo([w,h,d,r].join(),()=>{
  const g=new T.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position,u=g.attributes.normal;
  const v=new T.Vector3(),a=new T.Vector3(),s=new T.Vector3(w,h,d).multiplyScalar(.5);r=min(r,s.x*.98,s.y*.98,s.z*.98);
  const lo=s.clone().addScalar(-r).negate(),hi=lo.clone().negate();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);
   for(const k of ['x','y','z'])v[k]=Math.sign(v[k])*(s[k]-r*(1-abs(v[k])/s[k])*1.25);
   a.copy(v).clamp(lo,hi);v.sub(a).normalize();u.setXYZ(i,v.x,v.y,v.z);a.addScaledVector(v,r);p.setXYZ(i,a.x,a.y,a.z)
  }
  return g
 });return mesh(par,g,c,x,y,z)
}
function cyl(par,c,x,y,z,r,h,b=r,n=32){
 const o=mesh(par,geo('c'+n+':'+b/r,()=>new T.CylinderGeometry(1,b/r,1,n)),c,x,y,z);o.scale.set(r,h,r);return o
}
function hoop(par,c,x,y,z,r,t){
 return mesh(par,geo('h'+r+','+t,()=>new T.TorusGeometry(r,t,10,38)),c,x,y,z)
}
function star(par,c,x,y,z,s){
 const g=geo('star',()=>{
  let a=new T.Shape();for(let i=0;i<10;i++){let r=i%2?.54:1;a[i?'lineTo':'moveTo'](r*sin(i*pi/5),r*cos(i*pi/5))}
  a.closePath();return new T.ExtrudeGeometry(a,{depth:.13,bevelSegments:3,bevelSize:.075,bevelThickness:.08})
 });const o=mesh(par,g,c,x,y,z);o.scale.setScalar(s);return o
}
function stamp(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h);
 const map=new T.CanvasTexture(el);map.encoding=T.sRGBEncoding;map.anisotropy=4;return map
}
function tag(par,label,x,y,z,width,height,bg=foam,fg=ink,border=ink){
 const id=[label,bg,fg,border,width/height].join('|');
 if(!mats.has(id)){
  let map=stamp(Math.round(width/height*144),144,(c,w,h)=>{
   c.fillStyle=bg;c.strokeStyle=border;c.lineWidth=10;c.beginPath();c.roundRect(6,6,w-12,h-12,min(w/3,55));c.fill();c.stroke();
   c.font='900 '+(label.length>3?78:88)+'px "Segoe UI",Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(label,w/2,h/2+2,w-28)
  });
  mats.set(id,new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 }
 if(width>2)return mesh(par,new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:mats.get(id).map,transparent:true}),x,y,z);
 const t=place(par,new T.Sprite(mats.get(id)),x,y,z);t.scale.set(width,height,1);t.renderOrder=3;return t
}
const blob=new T.MeshBasicMaterial({map:stamp(128,128,c=>{
 const a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'rgba(42,12,67,.58)');a.addColorStop(.58,'rgba(42,12,67,.24)');a.addColorStop(1,'rgba(42,12,67,0)');c.fillStyle=a;c.fillRect(0,0,128,128)
}),transparent:true,depthWrite:false});
function shade(par,x,y,z,s){
 const o=mesh(par,geo('plane',()=>new T.PlaneGeometry()),blob,x,y,z);o.scale.set(s,s,1);o.rotation.x=-pi/2;return o
}
function eyes(par,x,y,z,w,blink=false){
 for(let a of [-1,1]){
  oval(par,ink,a*x,y,z,w,blink?w*.38:w*1.33,w*.66);
  if(!blink)oval(par,foam,a*x-w*.26,y+w*.55,z+w*.57,w*.36);
  oval(par,'#ff7b92',a*x*1.63,y-w*1.34,z-w*.67,w*1.02,w*.52,w*.4)
 }
 const smile=mesh(par,geo('smile',()=>new T.TorusGeometry(.056,.014,6,16,pi*.89)),ink,0,y-.068,z+.038);
 smile.rotation.z=pi*1.055;
}
function mascot(i){
 let root=group(sc),body=group(root),color=colors[i%8],type=i%6;
 const shell=[foam,honey,rose,sea,'#ffca36','#c69368'][type];
 oval(body,color,0,.62,0,.42,.48,.36);
 oval(body,foam,0,.56,.14,.318,.329,.24);
 oval(body,shell,0,1.23,0,.638,.56,.567);
 oval(body,'#fff1d7',0,1.155,.215,.57,.433,.418);
 eyes(body,.209,1.18,.602,.077);
 let arms=[],legs=[];
 for(const a of [-1,1]){
  let arm=group(body,a*.35,.81,0);arm.rotation.z=a*.48;
  oval(arm,color,0,-.134,0,.149,.235,.15);oval(arm,foam,0,-.32,0,.153,.159,.153);arms.push(arm);
  let leg=group(body,.212*a,.36,0);oval(leg,color,0,-.125,0,.15,.2,.164);
  oval(leg,ink,0,-.216,.06,.177,.13,.235);oval(leg,foam,0,-.26,.068,.179,.078,.237);legs.push(leg);
  let ear=group(body,a*.314,1.59,.018);ear.rotation.z=-a*.26;
  if(type===0){oval(ear,shell,0,.25,0,.146,.427,.163);oval(ear,rose,0,.278,.108,.086,.299,.064)}
  if(type===1){cyl(ear,shell,0,.104,0,.02,.47,.228,16);cyl(ear,'#ff8455',0,.11,.097,.008,.276,.122,14)}
  if(type===2||type===5){oval(ear,shell,a*.09,.034,0,.238);oval(ear,'#f28d85',a*.09,.049,.129,.146,.146,.09)}
  if(type===3){oval(ear,shell,0,.105,0,.21);oval(ear,foam,0,.143,.112,.154);oval(ear,ink,0,.148,.238,.073)}
  if(type===4){oval(ear,honey,-a*.229,.2,0,.085,.213,.087).rotation.z=-a*.26}
 }
 if(type===4){oval(body,'#ff8e26',0,1.088,.633,.138,.076,.077)}
 if(type===1||type===5)oval(body,ink,0,1.107,.65,.057,.039,.038);
 hoop(body,color,0,.88,0,.355,.085).rotation.x=pi/2;
 star(body,honey,.379,1.52,.384,.121).rotation.y=.48;
 return {root,body,arms,legs,shadow:shade(sc,0,.024,0,1.82),type}
}
