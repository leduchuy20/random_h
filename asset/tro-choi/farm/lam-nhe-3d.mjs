/* Làm bản nhẹ các mô hình trong farm/3d/*.glb cho trò Bắt gà 3D → farm/3d-nhe.json (asset/nhung-hinh.py nhúng file này vào index.html).
   Chỉ chạy lại khi sửa mô hình gốc hoặc muốn đổi độ chi tiết:
     npm i meshoptimizer        (trong thư mục này hoặc thư mục cha; nhớ đừng commit node_modules)
     node asset/tro-choi/farm/lam-nhe-3d.mjs
   Mỗi mảnh rời (một chiếc lông, một ngón chân…) được giảm riêng nên hình dáng không bị dính vào nhau. */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { MeshoptSimplifier as S } from 'meshoptimizer';
const DIR=path.dirname(fileURLToPath(import.meta.url));
/* tl: tỉ lệ tam giác giữ lại · it: số tam giác ít nhất của một mảnh · bo: bỏ mảnh có đường chéo nhỏ hơn (mét) · sai: sai lệch hình dáng tối đa cho phép (mét), chạm mức này thì ngừng giảm · tho: vượt đích quá chừng này lần thì dùng cách giảm thô (nhanh, dễ thủng) · mau: coi trọng ranh giới màu tới mức nào (mặc định 0,4) · lon: tỉ lệ cho các mảng lớn (đường chéo > moc, mặc định 0,4, so với cả bộ phận)
   rieng: chỉnh riêng từng bộ phận */
const GA={mau:.15, tl:.13, it:4, bo:.012, rieng:{head:{tl:.12,it:6}, legL:{tl:.14,it:6,bo:.024}, legR:{tl:.14,it:6,bo:.024}, wingL:{tl:.15}, wingR:{tl:.15}}};
const MO_HINH={
  'ga-trong':GA, 'ga-mai-nau':GA, 'ga-mai-trang':GA,
  'nong-dan':{tl:.3, it:8, bo:.02, rieng:{head:{tl:.09,it:6,bo:.012,lon:.42}}},
  'chuong':{tl:.55, it:10, bo:.02}, 'hang-rao':{tl:.09, it:10, bo:.03}, 'kien-rom':{tl:.05, it:2, bo:.09, lon:1}, 'chuoi':{tl:.2, it:8, bo:.12, mau:0, sai:.016},
  'chum':{tl:.2, it:24, bo:.02, mau:.02, sai:.006}, 'mang-an':{tl:.02, it:2, bo:.09, lon:1}, 'xe-cut-kit':{tl:.45, it:8, bo:.03}, 'xo':{tl:.15, it:12, bo:.03, sai:.006}, 'xeng':{tl:.8, it:8, bo:0},
};
const srgb=v=>Math.round(255*(v<=.0031308 ? v*12.92 : 1.055*Math.pow(v,1/2.4)-.055));    // màu đỉnh trong GLB là linear, game hiển thị thẳng sRGB
function doc(f){
  const b=fs.readFileSync(f), n=b.readUInt32LE(12), j=JSON.parse(b.subarray(20,20+n)), off=28+n;
  const acc=i=>{ const a=j.accessors[i], v=j.bufferViews[a.bufferView], C={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType], k={SCALAR:1,VEC3:3,VEC4:4}[a.type], o=off+(v.byteOffset||0)+(a.byteOffset||0);
    return new C(b.buffer.slice(b.byteOffset+o, b.byteOffset+o+a.count*k*C.BYTES_PER_ELEMENT)); };
  return j.nodes.map((nd,i)=>{ const o={ten:nd.name, t:nd.translation||[0,0,0], con:nd.children||[]}; if(nd.mesh!=null){ const p=j.meshes[nd.mesh].primitives[0]; o.P=acc(p.attributes.POSITION); o.N=acc(p.attributes.NORMAL); o.C=acc(p.attributes.COLOR_0); o.I=Uint32Array.from(acc(p.indices)); } return o; });
}
function manh(P,I){                               // tách các mảnh rời (nối đỉnh trùng vị trí)
  const id=new Map(), g=new Int32Array(P.length/3), par=[]; const f=x=>{ while(par[x]!==x) x=par[x]=par[par[x]]; return x; };
  for(let i=0;i<g.length;i++){ const k=[0,1,2].map(q=>Math.round(P[i*3+q]*1e5)).join(); if(!id.has(k)){ id.set(k,par.length); par.push(par.length); } g[i]=id.get(k); }
  for(let i=0;i<I.length;i+=3){ const a=f(g[I[i]]); par[f(g[I[i+1]])]=a; par[f(g[I[i+2]])]=a; }
  const m=new Map(); for(let i=0;i<I.length;i+=3){ const r=f(g[I[i]]); if(!m.has(r)) m.set(r,[]); m.get(r).push(I[i],I[i+1],I[i+2]); } return [...m.values()];
}
const hop=(P,I)=>{ const a=[1e9,1e9,1e9], b=[-1e9,-1e9,-1e9]; for(const i of I) for(let q=0;q<3;q++){ a[q]=Math.min(a[q],P[i*3+q]); b[q]=Math.max(b[q],P[i*3+q]); } return [a,b]; };
await S.ready;
const ra={}; let tong=0;
for(const [k,cf] of Object.entries(MO_HINH)){
  const nut=doc(path.join(DIR,'3d',k+'.glb')), out=[]; let cu=0, moi=0;
  const chuyen=[];                                // lông lưng bị gắn nhầm vào chân trái của gà → trả về thân
  for(const nd of nut){ if(!nd.P) continue; nd.M=manh(nd.P,nd.I); cu+=nd.I.length/3;
    if(k.startsWith('ga-') && nd.ten==='legL') nd.M=nd.M.filter(I=>{ const [a]=hop(nd.P,I); if(a[1]>.02){ chuyen.push({I,nd}); return false; } return true; }); }
  for(const nd of nut){
    const o={ten:nd.ten, t:nd.t.map(v=>+v.toFixed(4)), con:nd.con}; out.push(o); if(!nd.P) continue;
    const c={...cf,...(cf.rieng?.[nd.ten]||{})}, V=[], T=[], map=new Map(), [ha,hb]=hop(nd.P,nd.I), cheo=Math.hypot(hb[0]-ha[0],hb[1]-ha[1],hb[2]-ha[2]);
    const nhan=(src,I,d)=>{ const [a,b]=hop(src.P,I), dc=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]); if(dc<c.bo) return;
      const att=new Float32Array(src.P.length); for(let i=0;i<src.P.length/3;i++) for(let q=0;q<3;q++) att[i*3+q]=src.C[i*4+q]/255;
      const muc=Math.max(c.it, Math.round(I.length/3*(c.lon && dc>cheo*(c.moc||.4) ? c.lon : c.tl)))*3, idx=Uint32Array.from(I); let r=idx;
      if(muc<idx.length){ [r]=S.simplifyWithAttributes(idx,src.P,3,att,3,Array(3).fill(c.mau??.4),null,muc,c.sai||1,['ErrorAbsolute']); if(r.length>muc*1.3){ const [r1]=S.simplify(idx,src.P,3,muc,c.sai||1,['ErrorAbsolute']); if(r1.length<r.length) r=r1; } if(process.env.XEM && dc>cheo*.3) console.log('   ',k,nd.ten,'mảnh',I.length/3,'→',r.length/3,'đích',muc/3,'chéo',(dc/cheo).toFixed(2));
        if(r.length>muc*(c.tho||1e9)){ const [r2]=S.simplifySloppy(idx,src.P,3,null,muc,1); if(r2.length>=12) r=r2; } }
      for(const i of r){ const key=(d?'x':'')+i; if(!map.has(key)){ map.set(key,V.length); V.push([0,1,2].map(q=>src.P[i*3+q]+(d?d[q]:0)).concat([0,1,2].map(q=>src.N[i*3+q]),[0,1,2].map(q=>srgb(src.C[i*4+q]/255)))); } T.push(map.get(key)); } };
    for(const I of nd.M) nhan(nd,I);
    if(nd.ten==='body') for(const x of chuyen) nhan(x.nd,x.I,[0,1,2].map(q=>x.nd.t[q]-nd.t[q]));
    const mn=[0,1,2].map(q=>Math.min(...V.map(v=>v[q]))), sz=[0,1,2].map(q=>(Math.max(...V.map(v=>v[q]))-mn[q])||1e-6);
    const p=new Uint16Array(V.length*3), nn=new Int8Array(V.length*3), cc=new Uint8Array(V.length*3);
    V.forEach((v,i)=>{ for(let q=0;q<3;q++){ p[i*3+q]=Math.round((v[q]-mn[q])/sz[q]*65535); nn[i*3+q]=Math.round(v[3+q]*127); cc[i*3+q]=v[6+q]; } });
    const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
    Object.assign(o,{h:[...mn,...sz].map(v=>+v.toFixed(5)), p:b64(p), n:b64(nn), c:b64(cc), i:b64(Uint16Array.from(T))}); moi+=T.length/3; }
  ra[k]=out; const kb=JSON.stringify(out).length/1024; tong+=kb; console.log(k.padEnd(14), String(cu).padStart(6),'→',String(moi).padStart(5),'tam giác', kb.toFixed(0)+' KB', out.filter(o=>o.i).map(o=>o.ten+':'+Buffer.from(o.i,'base64').length/6).join(' '));
}
fs.writeFileSync(path.join(DIR,'3d-nhe.json'), JSON.stringify(ra)); console.log('Tổng', tong.toFixed(0),'KB → 3d-nhe.json');
