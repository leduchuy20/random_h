// Merge the fixed track by material, keeping joints and labels separate.
function batch(){
 const keep=new Set([gate,rig,...tiles.map(v=>v.f),...pads,...confetti,...swings.flatMap(v=>[v.o,v.shade])]);
 const byMaterial=new Map();
 sc.updateMatrixWorld();
 function walk(node){
  if(keep.has(node))return;
  if(node.isMesh){
   if(!byMaterial.has(node.material))byMaterial.set(node.material,[]);
   byMaterial.get(node.material).push(node);
  }
  node.children.forEach(walk)
 }
 walk(sc);
 for(const [m,all] of byMaterial){
  if(all.length<3)continue;
  const verts=all.reduce((n,o)=>n+o.geometry.attributes.position.count,0);
  let pos=new Float32Array(3*verts),norm=new Float32Array(3*verts),idx=[],off=0;
  for(const obj of all){
   let g=obj.geometry.clone().applyMatrix4(obj.matrixWorld);
   pos.set(g.attributes.position.array,off*3);norm.set(g.attributes.normal.array,off*3);
   if(g.index)for(let i of g.index.array)idx.push(i+off);
   else for(let v=0;v<g.attributes.position.count;v++)idx.push(v+off);
   off+=g.attributes.position.count;
   obj.removeFromParent();g.dispose()
  }
  let g=new T.BufferGeometry();
  g.setIndex(idx);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(norm,3));
  mesh(sc,g,m,0,0,0)
 }
}
batch();
const defaults='An Bình Chi Duy Hà Huy Lan Minh Ngọc Phúc Thảo Vy'.split(' ');
let pool=[],runners=[],winners=[],mode='ready',startAt=0,duration=16,count=1,raf=0,pausedAt=0,elapsed=0;
function shuffle(v){
 const data=new Uint32Array(1);
 for(let i=v.length;i>1;i--){
  const lim=4294967296-4294967296%i;
  do{crypto.getRandomValues(data)}while(data[0]>=lim);
  const n=data[0]%i;
  [v[i-1],v[n]]=[v[n],v[i-1]]
 }
 return v
}
function setup(list){
 pool=list;
 while(runners.length<list.length){
  const i=runners.length,r=mascot(i);
  r.num=tag(r.root,String(i+1),0,r.type===0?2.58:2.27,0,.62,.52,foam,ink,ink);
  runners.push(r);
 }
 runners.forEach((r,i)=>{
  r.root.visible=r.shadow.visible=i<list.length;
  r.rank=i;r.lastLane=r.lane=i%6+max(0,6-list.length)/2;r.row=Math.floor(i/6);r.no=i+1;r.name=list[i];r.phase=i*1.99;
  r.num.material.opacity=1;
 });
 count=Math.min(Number($('count').value),pool.length)
}
function track(t){
 swings.forEach(({o,shade,x,j})=>{
  o.rotation.z=.332*sin(t*2.87+j*1.78);
  shade.position.x=x+sin(o.rotation.z)*5.26;
 });
 for(const {f,k,j} of tiles)f.position.y=-1.46*Math.pow(max(0,sin(t*2.23+k*2.6+j)),4);
 pads.forEach((o,i)=>o.scale.y=.8+.2*cos(t*4.5+i));
 confetti.forEach((o,i)=>{o.rotation.z=i*.45+t*2;o.position.y=9-((t*2+i*2.51)%9)})
}
function runPose(r,x,z,step,y,s=1,flying=false,face=0){
 r.root.position.set(x,y,z);r.root.rotation.y=face;r.root.scale.setScalar(s);
 r.shadow.position.set(x,.041,z);r.shadow.scale.setScalar(1.94*s);
 r.shadow.visible=!(z>37.88&&z<41);
 let lift=abs(sin(step))*.152;
 r.body.position.y=lift;r.body.rotation.x=.08;r.body.rotation.z=sin(step)*.076;
 for(let i=0;i<2;i++){
  const a=i?1:-1;
  r.arms[i].rotation.x=a*.97*sin(step);
  r.arms[i].rotation.z=a*(flying?2.4:.61+cos(step)*.31);
  r.legs[i].rotation.x=-a*.83*sin(step);
 }
 r.num.visible=pool.length<19||z>cam.position.z-21;
 if(pool.length>18 && z>42)r.num.visible=r.rank<6;
}
function cubic(s){s=clamp(s);return s*s*(3-2*s)}
function drawRace(sec){
 const t=sec/duration;track(sec);
 // Only the first three places can be called. Space the later rows behind them.
 let top=-100;
 for(let i=0;i<pool.length;i++){
  let r=runners[i];
  const span=46+r.row*2.28;
  const finish=.88+.108*r.rank/Math.max(1,pool.length-1);
  const pct=t/finish,offset=sin(pi*clamp(pct))**2;
  let z=46+(pct-1)*(pct<1?span:32)+2.83*sin(4*pi*pct+r.phase)*offset;
  const lane=r.lane+(r.lastLane-r.lane)*cubic((pct-.73)/.24);
  z-=Math.floor(r.rank/6)*2.08*cubic((pct-.04)/.94);
  const x=(lane-2.5)*2.17+sin(z*.57+r.phase)*.32;
  let y=0;
  if(z>=6.4&&z<=11.4)y=3.64*sin(pi*(z-6.4)/5);
  if(z>=18&&z<30)y=.67*abs(sin((z-18)*pi/2));
  if(z>=34.1&&z<=36.2)y=.97*cubic((z-34.1)/2.1);
  if(z>36.2&&z<42.2){let u=(z-36.2)/6;y=(1-u)*.97+10*u*(1-u)}
  top=max(top,z);
  runPose(r,x,z,sec*10.5+r.phase,y,pool.length>30?.79:.91,y>.56,sin(z*.54+r.phase)*.19);
 }
 visibility(top);
 const back=pool.length>18?17.5:14;
 cameraAt(2.7*sin(sec*.68),6.85+1.6*sin(t*pi),top+back,0,1.3+2.2*cubic((top-38)/4),top-2.35);
 $('phase').textContent=top<4?'Xuất phát':top<16?'01 · Quả lắc sao':top<32?'02 · Sàn tổ ong':top<42?'03 · Trống bật nhảy':'Về đích';
 $('line').style.width=clamp(top/46)*100+'%';
}
function cameraAt(x,y,z,a,b,c){
 cam.position.set(x,y,z);cam.lookAt(a,b,c)
}
function visibility(z){
 gate.visible=z>=41.5;
 for(let c of confetti)c.visible=gate.visible;
 rig.visible=z>4.1;
}
function still(i){
 visibility([0,10,24,37,47][i]);
 track([.7,1.17,.21,2.22,3][i]);
 runners.forEach((r,n)=>{
  const active=n<pool.length&&n<([1,3].includes(i)?6:12);
  r.root.visible=r.shadow.visible=active;
  if(!active)return;
  let row=Math.floor(n/6),j=n%6,x=(r.lane-2.5)*2.17,z=(row?-3.98:.15)+.28*cos(n*1.5),y=0;
  if(i===0&&row){z-=1.7;x+=.38}
  if(i===1){
   z=11.55-row*5.74+cos(n)*.49;
   if(n===3){z=9.64;y=3.25}
  }
  if(i===2){
   z=row?20.84:25.11;
   x=(j-2.5)*2.42+(row?-.12:.6);
   y=.12+.98*abs(sin(n*1.21));
  }
  if(i===3){
   z=(row?33.51:38.85)+.71*sin(n*2.5);y=row?0:1.64+1.48*abs(sin(n*1.21))
  }
  if(i===4){z=44.5-2.76*row+1.46*cos(n*2.4);if(n===2||n===4){z=47.65;y=.52}}
  runPose(r,x,z,.77+n*1.47,y,1,y>.47,-.12*sin(n));
  r.num.visible=true
 });
 const views=[[2.25,5.15,12.38,0,3.02,-1.34],[4.35,5.75,24,0,2.83,9],[4.52,10.05,35.5,0,.78,23],[3.72,6.4,51.23,0,2.36,36.9],[1.38,5.62,60.55,0,3.38,46]];
 cameraAt(...views[i]);paint()
}
function resize(){
 let w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 render.setPixelRatio(Math.min(devicePixelRatio,1.6));render.setSize(w,h,false);
 cam.aspect=w/h;cam.fov=2*Math.atan(Math.tan(39*pi/360)*Math.max(1,1.78/cam.aspect))*180/pi;cam.updateProjectionMatrix();
}
function paint(){render.render(sc,cam)}

function updateControls(){
 const busy=mode==='running'||mode==='paused';
 for(const id of ['edit','speed','count'])$(id).disabled=busy;
 $('play').textContent={ready:'▶  Bắt đầu',running:'Ⅱ  Tạm dừng',paused:'▶  Tiếp tục',done:'↻  Đua lại'}[mode];
}
function ready(list){
 setup(list);
 mode='ready';
 for(const option of $('count').options)option.disabled=Number(option.value)>pool.length;
 $('count').value=String(count);
 $('edit').textContent='Danh sách · '+pool.length+' bạn';
 $('line').style.width='0%';
 $('phase').textContent='Sẵn sàng';
 $('results').hidden=true;
 updateControls();still(0)
}
function finish(){
 mode='done';updateControls();
 $('names').replaceChildren();
 for(const r of winners){
  const item=document.createElement('div'),num=document.createElement('span');
  num.textContent='#'+r.no+' ';
  item.append(num,document.createTextNode(r.name));
  $('names').append(item)
 }
 $('results').hidden=false;
 $('results').scrollTop=0;
 $('phase').textContent='Đã về đích'
}
function frame(now){
 if(mode!=='running')return;
 elapsed=clamp((now-startAt)/1000,0,duration);
 drawRace(elapsed);paint();
 if(elapsed>=duration)finish();
 else raf=requestAnimationFrame(frame)
}
function play(){
 const now=performance.now();
 if(mode==='running'){
  mode='paused';pausedAt=now;cancelAnimationFrame(raf);updateControls();return
 }
 if(mode==='paused')startAt+=now-pausedAt;
 else{
  setup(pool);
  const order=shuffle(runners.slice(0,pool.length));
  for(let i=0;i<order.length;i+=6){
   const lanes=shuffle([0,1,2,3,4,5]);
   const size=Math.min(6,order.length-i);
   if(pool.length<6)lanes.splice(0,6,...shuffle(Array.from({length:size},(_,j)=>j+(6-size)/2)));
   order.slice(i,i+6).forEach((r,j)=>{r.rank=i+j;r.lastLane=lanes[j]})
  }
  winners=order.slice(0,count);
  duration=Number($('speed').value);
  $('results').hidden=true;
  startAt=performance.now()
 }
 mode='running';updateControls();raf=requestAnimationFrame(frame)
}
function edit(){
 $('students').setCustomValidity('');
 $('students').value=pool.join('\n');
 $('roster').showModal()
}
$('students').oninput=()=> $('students').setCustomValidity('');
$('edit').onclick=edit;
$('sample').onclick=()=>{
 $('students').value=defaults.join('\n');$('students').setCustomValidity('')
};
$('cancel').onclick=()=>$('roster').close();
$('form').onsubmit=e=>{
 e.preventDefault();
 const list=$('students').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 if(!list.length||list.length>60){
  $('students').setCustomValidity('Vui lòng nhập từ 1 đến 60 tên.');
  $('students').reportValidity();return
 }
 ready(list);$('roster').close()
};
$('play').onclick=play;
resize();ready(defaults);
$('play').disabled=false;$('fallback').hidden=true;
document.querySelector('.board').classList.add('live');
new ResizeObserver(()=>{resize();paint()}).observe(canvas);