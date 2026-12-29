const swings=[],tiles=[],pads=[],animators=[];
function candy(x,y,z,s,c){
 const a=group(sc,x,y,z);a.scale.setScalar(s);
 cyl(a,foam,0,-2,0,.12,4);cyl(a,c,0,0,0,1.22,.42).rotation.x=pi/2;
 hoop(a,foam,0,0,.04,1.15,.12);
 const points=[];
 for(let j=0;j<86;j++){let t=j/85*4.5*pi,r=.033+j/85;points.push(new T.Vector3(r*cos(t),r*sin(t),.213))}
 mesh(a,geo('candy',()=>new T.TubeGeometry(new T.CatmullRomCurve3(points),90,.113,7,false)),foam,0,0,0);
 a.rotation.z=(rand()-.5)*.65;a.rotation.y=(rand()-.5)*.87;
}
const gate=group(sc),rig=group(sc);
function arch(z,name){
 const parent=z>0?gate:sc;
 for(let a of [-1,1]){
  for(let i=0;i<12;i++)cyl(parent,i%2?foam:berry,7*a,.3+i*.57,z,.34,.575);
  cyl(parent,grape,7*a,.51,z,.65,1);oval(parent,honey,7*a,6.94,z,.65);
  star(parent,lemon,7*a,7.92,z,.68).rotation.z=-a*.24;
 }
 block(parent,grape,0,6.23,z,14.4,1.6,.88,.39);
 block(parent,berry,0,6.39,z+.22,13.6,1.45,.72,.32);
 for(let i of [-1,1]){
  for(let j=0;j<4;j++)oval(parent,j%2?lemon:foam,i*(4.48+j*.64),6.4,z+.58,.177)
 }
 tag(parent,name,0,6.52,z+.85,8.36,1.81,foam,ink,grape);
}
function checker(z){
 for(let j=0;j<2;j++)for(let i=0;i<24;i++)block(sc,(i+j)%2?foam:ink,-6.9+i*.60,.014,z+j*.59,.601,.024,.60)
}
function deck(z1,z2,c,base=grape){
 let z=(z1+z2)*.5,d=z2-z1;
 block(sc,base,0,-.89,z,15.4,1.18,d,.48);
 block(sc,foam,0,-.41,z,15.35,.5,d,.24);
 block(sc,c,0,-.22,z,15.4,.44,d,.19);
 for(const a of [-1,1]){
  const x=7.36*a;
  block(sc,foam,6.75*a,.007,z,.11,.013,d-.3);
  block(sc,base,x,.25,z,.58,.57,d-.26,.21);
  let n=Math.floor(d/1.85);
  for(let i=0;i<n;i++)block(sc,i%2?foam:berry,x,.63,z1+(i+.5)*d/n,.69,.52,d/n,.17);
 }
}
function arrow(x,z){
 for(const d of [-1,1])block(sc,foam,x+d*.365,.02,z,.98,.035,.28,.01).rotation.y=d*.59
}
deck(-21,16,'#12bedb');deck(16,18,lemon);deck(30,32,lemon);deck(32,37.9,'#ed62ab');deck(41,55,'#39d8b6');
arch(-3,'XUẤT PHÁT');checker(.5);arch(47,'VỀ ĐÍCH');checker(46);
for(const x of [-4.52,0,4.52])for(let z of [3.4,4.25,13.9,14.7,32.6,33.46,42.2,43])arrow(x,z);
for(const z of [8.9]){
 for(const a of [-1,1]){
  cyl(rig,grape,7.23*a,3.6,z,.35,7.2);
  star(rig,lemon,7.23*a,7.45,z,.9)
 }
 block(rig,grape,0,7.02,z,15.4,.64,.65,.24);
 for(let i=-4;i<5;i++)block(rig,lemon,i*1.69,7.02,z+.31,.73,.26,.078,.038);
 for(let j=-1;j<=1;j++){
  let x=j*4.55;
  const o=group(rig,x,6.99,z);
  cyl(o,ink,0,-2,0,.12,4.14);
  for(let p=0;p<5;p++)cyl(o,mint,0,-.6-p*.74,0,.134,.39);
  oval(o,honey,0,0,0,.48);
  cyl(o,grape,0,-3.9,0,.46,.57);
  let drop=group(o,0,-5.26,0);
  oval(drop,j===0?grape:berry,0,0,0,1.39);
  for(let d of [-1,1])hoop(drop,foam,0,d*.74,0,1.12,.104).rotation.x=pi/2;
  star(drop,lemon,0,0,1.355,.75);
  swings.push({o,shade:shade(rig,x,.042,z,3.65),x,j});
 }
}
for(let j=0;j<6;j++)for(let k=0;k<6;k++){
 let x=(k-2.5)*2.42+(j%2?.6:-.6),z=19+2.01*j,c=[honey,berry,sea,grape][(j+2*k)%4];
 let f=group(sc,x,0,z);
 cyl(f,grape,0,-.52,0,1.36,.82,1.36,6);cyl(f,foam,0,-.198,0,1.355,.14,1.355,6);
 cyl(f,c,0,-.075,0,1.372,.15,1.372,6);
 cyl(f,c===berry?rose:c===sea?'#3cead6':c===grape?'#a986fe':lemon,0,.01,0,1.13,.018,1.13,6);
 tiles.push({f,x,z,j,k});
}
for(let i=-2;i<=2;i++){
 let x=2.69*i;
 const drum=group(sc,x,0,36.2);
 cyl(drum,grape,0,.12,0,1.28,.47);
 cyl(drum,i%2?berry:sea,0,.52,0,1.22,.54);
 cyl(drum,denim,0,.86,0,1.27,.18);
 hoop(drum,lemon,0,.97,0,1.11,.16).rotation.x=pi/2;
 star(drum,foam,0,.98,0,.72).rotation.x=-pi/2;
 for(let j=0;j<14;j++){
  let a=j*pi/7;
  oval(drum,lemon,1.207*sin(a),.51,1.207*cos(a),.096)
 }
 pads.push(drum);
}
for(let a of [-1,1]){
 for(let i=0;i<12;i++){
  let z=-15+6.7*i;
  candy(a*(9.3+rand()*2),1+rand()*4,z,.93+rand()*.64,colors[(i+1)%7]);
  const island=group(sc,a*(13+rand()*8),-4.4-rand()*2,z);
  cyl(island,grape,0,0,0,3.35,3.6,2.6);oval(island,colors[i%7],0,1.62,0,3.39,.84,3.35);
  oval(island,foam,0,2,0,3.41,.69,3.38);
  for(let l=0;l<4;l++)oval(island,colors[(l+i)%7],rand()*3-1,2.9,rand()*3-1,.74,rand()*3+1.5,.74);
 }
 for(let i=0;i<17;i++){
  const g=group(sc,a*(21+rand()*27),rand()*15-6,-46+rand()*110);
  const sz=rand()*2.4+1;
  for(let j=0;j<4;j++)oval(g,foam,(j-1.5)*sz*1.5,0,0,sz*1.74,sz*(j===2?1.65:.9),sz*1.1);
 }
 for(let i=0;i<6;i++){
  const g=group(sc,a*(9.5+rand()*6),5+rand()*6,-17+i*12);
  oval(g,colors[(i+2)%7],0,0,0,1,1.23,1);
  cyl(g,honey,0,-1.27,0,.08,.2,.18);
  cyl(g,foam,0,-2.19,0,.028,1.67);
  star(g,foam,0,0,.987,.42)
 }
}
for(let i=0;i<5;i++){
 mesh(sc,geo('rainbow'+i,()=>new T.TorusGeometry(17-i*.68,.37,12,60,pi)),[berry,honey,lemon,sea,grape][i],1,-3,-18)
}
for(let j=0;j<12;j++)oval(sc,foam,(rand()-.5)*47,-7,rand()*81-17,9,3.7,8);
const confetti=[];
for(let i=0;i<128;i++){
 let a=block(sc,colors[i%8],(rand()-.5)*17,rand()*9,44+rand()*6,.16,.37,.035);
 a.rotation.set(rand()*3,rand()*3,rand()*3);confetti.push(a)
}
