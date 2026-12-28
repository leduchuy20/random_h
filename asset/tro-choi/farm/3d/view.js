const T=THREE, $=id=>document.getElementById(id),canvas=$('view');
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
renderer.outputEncoding=T.sRGBEncoding;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.01,100),clock=new T.Clock();
const base=new T.Group();scene.add(base);
scene.background=new T.Color('#d2d2c2');scene.fog=new T.Fog(scene.background,9,17);
const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:new T.Color('#bab9a8').convertSRGBToLinear(),roughness:1}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
scene.add(new T.HemisphereLight(0xfffaff,0xe5d7c5,.70));
const sun=new T.DirectionalLight(0xfff3e2,1.10);
sun.position.set(4,8,4.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:1,far:20});
sun.shadow.normalBias=.0024;sun.shadow.bias=-.00015;scene.add(sun);
const rim=new T.DirectionalLight(0xfff9ea,.55);rim.position.set(-3,3,-4);scene.add(rim);
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide});
async function decode(key){
 const bytes=Uint8Array.from(atob(packed[key]),v=>v.charCodeAt(0));
 const ab=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const size=new DataView(ab).getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,20,size)));
 function field(i){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],C={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
  return new T.BufferAttribute(new C(ab,28+size+v.byteOffset,v.byteLength/C.BYTES_PER_ELEMENT),{SCALAR:1,VEC3:3,VEC4:4}[a.type],a.normalized||false)
 }
 const ns=doc.nodes.map(n=>{
  let o;
  if(n.mesh!=null){
   const p=doc.meshes[n.mesh].primitives[0],g=new T.BufferGeometry();
   g.setAttribute('position',field(p.attributes.POSITION));
   g.setAttribute('normal',field(p.attributes.NORMAL));
   g.setAttribute('color',field(p.attributes.COLOR_0));
   g.setIndex(field(p.indices));
   o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;
  }else o=new T.Group();
  o.name=n.name;o.position.fromArray(n.translation);return o
 });
 doc.nodes.forEach((n,i)=>(n.children||[]).forEach(j=>ns[i].add(ns[j])));
 const obj=ns[0];
 obj.animations=(doc.animations||[]).map(anim=>new T.AnimationClip(anim.name,-1,anim.channels.map(c=>{
  const s=anim.samplers[c.sampler],k=ns[c.target.node].name;
  const q=c.target.path==='rotation';
  return new (q?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(k+(q?'.quaternion':'.position'),field(s.input).array,field(s.output).array)
 })));
 return obj;
}
let yaw=1,pitch=.17,auto=false,zoom=1,focus=1,dist=5,wide=1,mixer,model,token=0,current;
function fit(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
function paint(){
 const r=dist*zoom*Math.max(1,wide/camera.aspect);
 camera.position.set(r*Math.cos(pitch)*Math.sin(yaw),focus+r*Math.sin(pitch),r*Math.cos(pitch)*Math.cos(yaw));
 camera.lookAt(0,focus,0);renderer.render(scene,camera);
}
function animate(clip){
 if(mixer)mixer.timeScale=1;
 if(!mixer)return;
 mixer.stopAllAction();
 const c=model.animations.find(a=>a.name===clip);if(c)mixer.clipAction(c).play();
 mixer.update(0);paint()
}
async function show(key){
 const turn=++token;
 const o=key==='san'?await yard():await decode(key);if(turn!==token){o.traverse(n=>n.geometry?.dispose());return;}
 if(model){mixer.stopAllAction();mixer.uncacheRoot(model);base.clear();model.traverse(n=>{if(n.geometry)n.geometry.dispose()})}
 current=catalog.find(m=>m.key===key);model=o;
 const bounds=new T.Box3().setFromObject(o),s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3());
 const k=2.55/Math.max(s.x,s.y,s.z);
 base.add(o);base.scale.setScalar(k);base.position.set(-c.x*k,-bounds.min.y*k,-c.z*k);
 focus=.5*s.y*k; if(key==='san')focus=.338;
 pitch=current.el;yaw=current.angle;zoom=1;
 wide=Math.min(1.3,Math.max(.6,Math.hypot(s.x,s.z)*k/2.75));
 dist=key==='san'?3.52:5.8;
 mixer=new T.AnimationMixer(o);
 fit();paint();
 if(typeof updatePanel==='function')updatePanel(current);
 canvas.dataset.ready=key;
}
new ResizeObserver(()=>{fit();paint()}).observe(canvas);
function frame(){
 const dt=Math.min(.1,clock.getDelta());
 if(model&&(auto||mixer.stats.actions.inUse)){if(auto)yaw+=dt*.38;mixer.update(dt);paint()}
 requestAnimationFrame(frame)
}
frame();

async function yard(){
 const group=new T.Group();
 const layout=[
 ['chuong',-1.32,-.67,.38],['chuoi',-2.26,-1.36,.15,1.16],['chuoi',2.73,-1.25,.84,.95],
 ['hang-rao',-.1,-1.69,0],['hang-rao',1.78,-1.69,0],['hang-rao',-1.98,-1.69,0],
 ['kien-rom',1.27,-.96,-.15],['kien-rom',1.88,-.68,.88],['kien-rom',1.41,-.93,.19,1,.455],
 ['xeng',1.37,-.42,.57,1,0,-.17],['chum',-2.06,-.15,.38],['o-trung',-1.5,.38,.54],
 ['xe-cut-kit',1.81,.37,-.72],['xo',1.05,.36,1.4],['gio',.91,.81,-.3],
 ['nong-dan',.16,-.1,-.17],['mang-an',-.31,1.59,-.18],
 ['ga-trong',-.74,.99,1.35],['ga-mai-nau',.63,1.53,-.9],['ga-mai-trang',-1.29,1.43,1.17],
 ['ga-con',.12,1.21,.42],['ga-con',.4,1.39,-.95],['ga-con',-.23,.91,-.8]];
 const proto={};await Promise.all([...new Set(layout.map(a=>a[0]))].map(async k=>proto[k]=await decode(k)));
 for(const [k,x,z,a,s=1,y=0,lean=0] of layout){
  const o=proto[k].clone();if(k==="nong-dan")o.getObjectByName("head").rotation.x=.19;o.position.set(x,y,z);o.rotation.set(lean,a,0);o.scale.setScalar(s);group.add(o)
 }
 let seed=8042;
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
 const land=new T.CircleGeometry(3.47,96,0,Math.PI*2);
 const ground=new T.Mesh(land,new T.MeshStandardMaterial({color:new T.Color('#83944d').convertSRGBToLinear()}));
 ground.scale.y=.82;ground.rotation.x=-Math.PI/2;ground.position.y=-.011;ground.receiveShadow=true;group.add(ground);
 const dirt=new T.CircleGeometry(2.76,83);
 for(let i=1;i<dirt.attributes.position.count;i++){
  const pos=dirt.attributes.position;const j=1+.02*Math.sin(i*1.2)+rand()*.038;
  pos.setXYZ(i,pos.getX(i)*j,pos.getY(i)*j,0)
 }
 const path=new T.Mesh(dirt,new T.MeshStandardMaterial({color:new T.Color('#ba8f5d').convertSRGBToLinear()}));
 path.scale.y=.71;path.rotation.x=-Math.PI/2;path.position.set(0,-.005,.15);path.receiveShadow=true;group.add(path);
 let pts=[],cs=[];
 for(let i=0;i<1550;i++){
  const a=rand()*6.28,b=2.7+rand()*.62,x=b*Math.cos(a),z=.81*b*Math.sin(a);
  if(z>0&&z<2.36&&Math.abs(x)<.78)continue;
  for(let u=0;u<5;u++){
   const dx=rand()*.12-.06,dz=rand()*.12-.06,h=.03+rand()*.161;
   pts.push(x+dx,0,z+dz,x+dx+.024,0,z+dz,x+dx*2,h,z+dz*2);
   cs.push(.05,.13,.012,.082,.14,.014,.18+rand()*.18,.28+rand()*.21,.022)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals();
 const grass=new T.Mesh(geo,mat);grass.receiveShadow=true;group.add(grass);
 return group
}
catalog.unshift({key:'san',label:'Sân nuôi gà',category:'Toàn cảnh',angle:.26,el:.26,clips:[]});
const shelf=$('shelf'),pointers=new Map();
function updatePanel(item){
 $('title').textContent=item.label;
 $('count').textContent=item.key==='san'?'17 mô hình · 1 cảnh ghép':item.tri.toLocaleString('vi-VN')+' tam giác';
 $('get').hidden=item.key==='san';
 $('picture').href=item.key==='san'?'toan-canh.png':item.key+'.png';
 const row=$('motions');row.replaceChildren();
 for(const name of item.clips.length?['Đứng yên',...item.clips]:[]){
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>{animate(name);for(const x of row.children)x.setAttribute('aria-pressed',x===b)};
  row.append(b);
 }
 if(row.children.length)row.firstChild.click();
 row.hidden=!item.clips.length;
 for(const a of shelf.querySelectorAll('a'))a.setAttribute('aria-current',a.hash==='#'+item.key);
 $('status').hidden=true;
}
for(const cat of new Set(catalog.map(x=>x.category))){
 const group=document.createElement('section');
 group.innerHTML='<h3>'+cat+'</h3>';
 for(const item of catalog.filter(v=>v.category===cat)){
  const a=document.createElement('a');a.href='#'+item.key;
  a.innerHTML='<img alt="" src="'+item.key+'.png"><span>'+item.label+'</span>';
  group.append(a)
 }
 shelf.append(group)
}
function turn(on){auto=on;$('auto').setAttribute('aria-pressed',on);$('auto').textContent=on?'Dừng xoay':'Tự xoay'}
function home(){turn(false);yaw=current.angle;pitch=current.el;zoom=1;paint()}
function move(a,b){turn(false);yaw+=a;pitch=Math.min(1.46,Math.max(.01,pitch+b));paint()}
function mag(x){zoom=Math.max(.35,Math.min(1.8,zoom*x));paint()}
$('auto').onclick=()=>turn(!auto);$('home').onclick=home;
$('in').onclick=()=>mag(.85);$('out').onclick=()=>mag(1/.85);
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);turn(false)};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return;
 const x=e.clientX,y=e.clientY;
 if(pointers.size===1)move((prev[0]-x)*.012,(y-prev[1])*.008);
 else{
  const other=[...pointers.values()].find(p=>p!==prev);
  mag(Math.max(1,Math.hypot(other[0]-prev[0],other[1]-prev[1]))/Math.max(1,Math.hypot(other[0]-x,other[1]-y)))
 }
 pointers.set(e.pointerId,[x,y])
};
canvas.onwheel=e=>{e.preventDefault();mag(Math.exp(.001*e.deltaY))};
canvas.onkeydown=e=>{
 const actions={ArrowLeft:()=>move(-.18,0),ArrowRight:()=>move(.18,0),ArrowDown:()=>move(0,-.1),ArrowUp:()=>move(0,.1),'+':()=>mag(.88),'-':()=>mag(1.12),Home:home};
 if(actions[e.key]){e.preventDefault();actions[e.key]()}
};
$('get').onclick=async()=>{
 const k=current.key,bytes=Uint8Array.from(atob(packed[k]),v=>v.charCodeAt(0));
 const url=URL.createObjectURL(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).blob());
 const a=document.createElement('a');a.href=url;a.download=k+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
};
async function openItem(){
 const k=location.hash.slice(1);turn(false);$('status').hidden=false;
 try{await show(catalog.some(x=>x.key===k)?k:'san')}
 catch(e){$('status').textContent='Không mở được mô hình. Bạn có thể xem bản PNG hoặc mở tệp GLB trong thư mục 3d.';console.error(e)}
 if(innerWidth<851)window.scrollTo(0,0);
}
window.onhashchange=openItem;openItem();