/* 장면 속 신경 전체(뇌간-미주신경-비장·이자 가지)의 3D 모형. 좌표는 배경 SVG와 같고 y만 뒤집는다 */
window.NerveTree=function(cv,hit,svg,cb){
const T=THREE,V3=T.Vector3,R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.localClippingEnabled=true;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const sc=new T.Scene(),FOV=22,TAN=Math.tan(FOV*Math.PI/360),cam=new T.PerspectiveCamera(FOV,1.6,10,9000),root=new T.Group();sc.add(root);
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:0x1a1740,side:T.BackSide})));
const b=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
b(0xffffff,5,-6,10,6,12,6);b(0x8f7bff,3.5,12,2,-5,8,14);b(0xff8a70,2.2,-12,-4,-4,6,12);b(0xffffff,1.6,2,2,14,5,8);
const g=new T.PMREMGenerator(R);sc.environment=g.fromScene(e,.03).texture;g.dispose()}
const L1=new T.DirectionalLight(0xfff2e6,2.1);L1.position.set(-4,5,5);sc.add(L1);const L2=new T.DirectionalLight(0x8f7bff,2.2);L2.position.set(6,1,-4);sc.add(L2);
let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---- 중심선 ---- */
const len={};for(const k in svg)len[k]=svg[k].getTotalLength();
const sp=(k,s)=>{const p=svg[k].getPointAtLength(s);return new V3(p.x,-p.y,0)};
const near=(k,x,y)=>{let b=0,d=1e9;for(let s=0;s<=len[k];s+=2){const p=sp(k,s),q=Math.hypot(p.x-x,p.y+y);if(q<d)d=q,b=s}return b};
const J=near('pan',985,782);
function line(parts){const p=[];parts.forEach(([k,a,b],i)=>{const n=Math.max(3,Math.round((b-a)/22));for(let j=0;j<=n;j++)p.push(sp(k,a+(b-a)*j/n))});
const c=new T.CatmullRomCurve3(p,false,'centripetal');c.arcLengthDivisions=900;const n=500,t=c.getSpacedPoints(n),L=c.getLength();
return{L,at(u,o){u=Math.min(1,Math.max(0,u/L))*n;const i=Math.min(n-1,Math.floor(u));return o.copy(t[i]).lerp(t[i+1],u-i)}}}
const M=len.main,G={spl:line([['main',0,M-34],['spl',34,len.spl]]),pan:line([['main',0,M-26],['pan',26,len.pan]]),pan2:line([['main',0,M-26],['pan',26,J-22],['pan2',26,len.pan2]])};
const a0=new V3(),a1=new V3(),a2=new V3(),Z=new V3(0,0,1);
const nearU=(g,p)=>{let b=0,d=1e9;for(let u=0;u<=g.L;u+=1){const q=g.at(u,a0).distanceTo(p);if(q<d)d=q,b=u}return b};
for(const k in G)G[k].s=nearU(G[k],sp('main',M));
G.pan2.j=nearU(G.pan2,sp('pan',J));const GAN=new V3(886,-376,0);G.spl.g=nearU(G.spl,GAN);
/* ---- 섬유 7가닥: 0-2 비장, 3-4·5-6 이자 ---- */
const fib=[0,1,2,3,4,5,6].map(i=>{const k=i<3?'spl':i<5?'pan':'pan2',g=G[k],n=i<3?3:2,m=i<3?i:(i-3)%2,ph=i/6*Math.PI*2;
const off=(u,o)=>{const w=u*.011,a=ph+w,b=m/n*Math.PI*2+u*.02,r=i===6?0:11.6,q=n===3?6.4:5.4,f=sm(g.s-60,g.s+45,u);
g.at(u-1,a1);g.at(u+1,a2);const tx=a2.x-a1.x,ty=a2.y-a1.y,l=Math.hypot(tx,ty)||1,nx=-ty/l,ny=tx/l;
const c=r*Math.cos(a)*(1-f)+q*Math.cos(b)*f,z=r*Math.sin(a)*(1-f)+q*Math.sin(b)*f;g.at(u,o);o.x+=nx*c;o.y+=ny*c;o.z+=z;return o};
return{i,k,g,at:off,nd:[],my:k==='spl'?g.g-14:g.L-16}});

/* ---- 도형 ---- */
const geo=()=>({p:[],n:[],u:[],i:[]});
function sweep(g,at,u0,u1,nu,nr,rf){const b=g.p.length/3,p=new V3(),q=new V3(),t=new V3(),s=new V3(),v=new V3();
for(let a=0;a<=nu;a++){const u=u0+(u1-u0)*a/nu;at(u-.6,q);at(u+.6,t);t.sub(q).normalize();s.crossVectors(t,Z).normalize();v.crossVectors(s,t);at(u,p);
for(let k=0;k<=nr;k++){const th=k/nr*Math.PI*2,r=rf(u,th),d=Math.max(-3,Math.min(3,(rf(u+.2,th)-rf(u-.2,th))/.4)),C=Math.cos(th),S=Math.sin(th),l=Math.hypot(1,d);
const x=s.x*C+v.x*S,y=s.y*C+v.y*S,z=s.z*C+v.z*S;g.p.push(p.x+x*r,p.y+y*r,p.z+z*r);g.n.push((x-t.x*d)/l,(y-t.y*d)/l,(z-t.z*d)/l);g.u.push(k/nr,u/70)}}
const w=nr+1;for(let a=0;a<nu;a++)for(let k=0;k<nr;k++){const c=b+a*w+k;g.i.push(c,c+w,c+1,c+1,c+w,c+w+1)}}
const P0=new T.Plane(),P1=new T.Plane(),l0=new T.Plane(),l1=new T.Plane();
const mat=(o,cut)=>new T.MeshPhysicalMaterial(Object.assign({roughness:.4,clearcoat:.5,clearcoatRoughness:.35,envMapIntensity:.9,side:T.DoubleSide},cut?{clippingPlanes:[P0,P1],clipIntersection:true}:{},o));
const mesh=(g,m,par)=>{const B=new T.BufferGeometry();B.setAttribute('position',new T.Float32BufferAttribute(g.p,3));B.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));B.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));B.setIndex(g.i);const o=new T.Mesh(B,m);(par||root).add(o);return o};
function streak(a,b){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,256,256);for(let i=0;i<420;i++){x.strokeStyle=b;x.globalAlpha=.06+rnd()*.2;x.lineWidth=.6+rnd()*2;const X=rnd()*256,Y=rnd()*256,l=50+rnd()*150;for(const o of[0,-256]){x.beginPath();x.moveTo(X,Y+o);x.lineTo(X+rnd()*6-3,Y+o+l);x.stroke()}}
const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const bm=streak('#808080','#fff'),cl=streak('#e59683','#ffe0d2');cl.colorSpace=T.SRGBColorSpace;
const mainAt=(u,o)=>G.spl.at(u,o),US=G.spl.s,uM=s=>s/M*US,EP=US*.47;
/* 겉막은 전극 아래에서 벗겨져 속의 섬유가 드러난다 */
let g=geo();sweep(g,mainAt,-2,EP,90,40,(u,t)=>(20.5+.7*Math.sin(3*t+u*.03)+.4*Math.sin(7*t-u*.05))*Math.sqrt(Math.max(.0,1-sm(EP-5,EP+1.5,u)*.35)));mesh(g,mat({map:cl,bumpMap:bm,bumpScale:2.5},1));
g=geo();[[.5,1.5],[2.7,1],[4.3,1.3]].forEach(([a,r],j)=>sweep(g,(u,o)=>{G.spl.at(u-1,a1);G.spl.at(u+1,a2);const x=a2.x-a1.x,y=a2.y-a1.y,l=Math.hypot(x,y)||1,w=a+.4*Math.sin(u*.03+j*2),c=20.6*Math.cos(w);G.spl.at(u,o);o.x-=y/l*c;o.y+=x/l*c;o.z+=20.6*Math.sin(w);return o},0,EP-2,80,8,()=>r));mesh(g,mat({color:0xc4203a,roughness:.3},1));
g=geo();sweep(g,mainAt,0,EP+16,70,36,(u)=>18*Math.sqrt(Math.max(.0,1-sm(EP+12,EP+17,u)*.3)));mesh(g,mat({color:0xdfe3ff,bumpMap:bm,bumpScale:1.2,roughness:.3,clearcoat:.8},1));
const tint={spl:0xffa928,pan:0x2fd3c4,pan2:0x2fd3c4},myl=[],glow=[];
['spl','pan','pan2'].forEach(k=>{const A=[geo(),geo()],Y=[geo(),geo()],F=fib.filter(f=>f.k===k),cut=G[k].s-70,gg=G[k].g||1e9;
F.forEach(f=>{const r=u=>(u>gg-6?2.7:3.1),e=f.g.L;sweep(A[0],f.at,EP-6,cut,60,10,r);sweep(A[1],f.at,cut,e,150,10,r);
let x=EP-10+rnd()*16;while(x+27<f.my){const a=x,b=x+27;sweep(Y[a<cut?0:1],f.at,a,b,16,14,u=>{const q=Math.min(u-a,b-u)/6;return 3.1+2.2*Math.sqrt(Math.max(0,1-(1-Math.min(1,Math.max(0,q)))**2))+.05});f.nd.push(b+2.5);x+=32}
const b=new T.Mesh(new T.SphereGeometry(5.4,20,14),mat({color:tint[k],emissive:0xff5a45,emissiveIntensity:0}));f.at(e,b.position);root.add(b);glow.push([k,b.material])});
[1,0].forEach((c,i)=>{mesh(A[i],mat({color:tint[k],emissive:tint[k],emissiveIntensity:.14},c));if(Y[i].p.length)myl.push(mesh(Y[i],mat({color:k==='spl'?0xfff1d6:0xe2f6f0,roughness:.28,clearcoat:.8},c)))})});
/* 뇌간·신경절 */
g=geo();sweep(g,(u,o)=>o.set(738,-34-u,0),0,100,60,48,(u,t)=>{const b=44*Math.exp(-(((u-40)/27)**2))+23*sm(58,76,u)*(1-sm(92,101,u)*.75)+16*(1-sm(14,34,u))*sm(-2,8,u);return Math.max(.5,b)*(1+.06*Math.cos(2*t)+.012*Math.sin(3*t+u*.05))});mesh(g,mat({color:0x7788e6,bumpMap:bm,bumpScale:.8,roughness:.42,envMapIntensity:.7}));
{const S=new T.SphereGeometry(17,48,36),p=S.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const r=17+1.4*Math.sin(v.x*6+1)*Math.cos(v.y*5)+.8*Math.sin(v.z*9);p.setXYZ(i,v.x*r*1.05,v.y*r*1.2,v.z*r)}S.computeVertexNormals();
const o=new T.Mesh(S,mat({color:0x6577d8,roughness:.35,transparent:true,opacity:.62,depthWrite:false}));o.position.copy(GAN);root.add(o);for(let i=0;i<14;i++){v.set(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(6+rnd()*6);const c=new T.Mesh(new T.SphereGeometry(3+rnd()*1.4,14,10),mat({color:0xffc27a,roughness:.4}));c.position.copy(GAN).add(v);root.add(c)}}
/* 커프 전극 */
const cuff=new T.Group(),met=new T.MeshStandardMaterial({color:0xff6a52,metalness:.7,roughness:.28,emissive:0xff3a20,emissiveIntensity:0});root.add(cuff);
{const u=uM(M*.25),d=new V3(),p=new V3();mainAt(u-2,a1);mainAt(u+2,d);d.sub(a1).normalize();mainAt(u,p);cuff.position.copy(p);cuff.quaternion.setFromUnitVectors(new V3(0,1,0),d);
const ring=(y,w,a,b,m)=>{const o=new T.Mesh(new T.LatheGeometry([[a,-w/2],[b-.6,-w/2],[b,-w/2+.6],[b,w/2-.6],[b-.6,w/2],[a,w/2],[a,-w/2]].map(q=>new T.Vector2(...q)),64),m);o.position.y=y;cuff.add(o)};
ring(0,42,22.4,26,new T.MeshPhysicalMaterial({color:0xd6dcff,roughness:.25,clearcoat:1,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));ring(-12,6,22.2,27,met);ring(12,6,22.2,27,met);
const c=new T.CatmullRomCurve3([[-26,0,0],[-34,-1,2],[-46,-14,4],[-52,-36,0],[-50,-62,-6]].map(q=>new V3(...q)));cuff.add(new T.Mesh(new T.TubeGeometry(c,40,1.7,10),new T.MeshPhysicalMaterial({color:0xeceeff,roughness:.4,clearcoat:.6})))}
/* 절단면 */
{const u=uM(M*.25+(M*.75)*.5),d=new V3(),p=new V3();mainAt(u-2,a1);mainAt(u+2,d);d.sub(a1).normalize();mainAt(u,p);l0.setFromNormalAndCoplanarPoint(d.clone().negate(),p.clone().addScaledVector(d,-9));l1.setFromNormalAndCoplanarPoint(d,p.clone().addScaledVector(d,9))}
/* 신호 */
const tx=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,225,205,.95)');r.addColorStop(.45,'rgba(255,90,60,.45)');r.addColorStop(1,'rgba(255,60,40,0)');x.fillStyle=r;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const MX=600,pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(MX*3),3));const pts=new T.Points(pg,new T.PointsMaterial({size:26/TAN,map:tx,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));pts.frustumCulled=false;sc.add(pts);

/* ---- 회전 ---- */
const q=new T.Quaternion(),I=new T.Quaternion(),dq=new T.Quaternion(),sw=new T.Quaternion(),X=new V3(1,0,0),Y=new V3(0,1,0);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let vx=0,vy=0,idle=99,tot=0,down=null,mv=0,piv=new V3(737,-300,0),want=piv.clone(),fl=0,t=0,sway=1;
const rot=(a,b)=>{q.premultiply(dq.setFromAxisAngle(Y,a)).premultiply(dq.setFromAxisAngle(X,b)).normalize();tot+=Math.hypot(a,b);idle=0};
hit.addEventListener('pointerdown',e=>{if(down)return;hit.setPointerCapture(e.pointerId);down=[e.pointerId,e.clientX,e.clientY];mv=0;vx=vy=0;hit.classList.add('gr')});
hit.addEventListener('pointermove',e=>{if(!down||down[0]!==e.pointerId)return;const dx=e.clientX-down[1],dy=e.clientY-down[2];down[1]=e.clientX;down[2]=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);vx=dx*.0095;vy=dy*.0095;rot(vx,vy)});
const up=e=>{if(!down||down[0]!==e.pointerId)return;down=null;hit.classList.remove('gr');if(e.type==='pointerup'&&mv<7)cb.tap()};hit.addEventListener('pointerup',up);hit.addEventListener('pointercancel',up);
hit.addEventListener('wheel',e=>{e.preventDefault();const c=v=>Math.max(-60,Math.min(60,v*(e.deltaMode===1?16:1)));vx=vy=0;rot((c(e.deltaY)+c(e.deltaX))*.005,0)},{passive:false});
hit.addEventListener('keydown',e=>{const m={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if(m){e.preventDefault();e.stopPropagation();rot(...m)}else if(e.key==='Enter')cb.tap()});

let W=0,H=0;const w=new V3(),wm=new T.Matrix4();
return{total:()=>tot,flash(){fl=1},
pivot(x,y){want.set(x,-y,0)},
/* vb: SVG viewBox, s: {my,cut,cuff}, spk: 진행 중인 신호 */
frame(dt,vb,s,spk){const cw=cv.parentElement.clientWidth,ch=cv.parentElement.clientHeight-70;if(cw<2||ch<2)return;
if(cw!==W||ch!==H){W=cw;H=ch;R.setSize(W,H,false);cam.aspect=W/H}
t+=dt;const k=Math.min(W/vb[2],H/vb[3]),vh=H/k,cx=vb[0]+vb[2]/2,cy=vb[1]+vb[3]/2;cam.position.set(cx,-cy,vh/2/TAN);cam.near=cam.position.z*.08;cam.far=cam.position.z*3+2000;cam.updateProjectionMatrix();
if(!down){rot0(dt);idle+=dt}
const moving=want.distanceToSquared(piv)>1;if(moving||(idle>4&&!down)){q.slerp(I,1-Math.exp(-dt*(moving?9:2.6)));if(moving&&q.angleTo(I)<.03){q.identity();piv.copy(want)}}
sway+=((idle>5?1:0)-sway)*Math.min(1,dt*1.2);sw.setFromAxisAngle(Y,calm?0:Math.sin(t*.7)*.13*sway).multiply(q);
root.quaternion.copy(sw);root.position.copy(piv).sub(w.copy(piv).applyQuaternion(sw));root.updateMatrixWorld(true);wm.copy(root.matrixWorld);
if(s.cut){P0.copy(l0).applyMatrix4(wm);P1.copy(l1).applyMatrix4(wm)}else{P0.set(Y,1e6);P1.set(Y,1e6)}
myl.forEach(m=>m.visible=s.my);cuff.visible=s.cuff;fl*=Math.exp(-dt*9);met.emissiveIntensity=fl*2.4;glow.forEach(o=>o[1].emissiveIntensity*=Math.exp(-dt*5));
let n=0;const P=pg.attributes.position.array;spk.forEach(o=>{fib.forEach(f=>{if(o.k!=='main'&&o.k!==f.k)return;const g=f.g;let u;if(o.k==='main')u=o.s/M*g.s;else if(o.k==='pan2')u=o.s<0?g.j+(o.s/J)*(g.j-g.s):g.j+o.s/len.pan2*(g.L-g.j);else u=g.s+o.s/len[o.k]*(g.L-g.s);
if(u<EP+8||n>=MX)return;if(s.my&&u<f.my){for(let i=f.nd.length-1;i>0;i--)if(f.nd[i-1]<=u){const a=f.nd[i-1],b=f.nd[i];if(u<b)u=a+(b-a)*sm(.55,1,(u-a)/(b-a));break}}
if(u>g.L-14)glow.forEach(q=>{if(q[0]===f.k)q[1].emissiveIntensity=1.4});f.at(u,w).applyMatrix4(wm);P[n*3]=w.x;P[n*3+1]=w.y;P[n*3+2]=w.z+7;n++})});
pg.setDrawRange(0,n);pg.attributes.position.needsUpdate=true;
/* 잡아서 돌리는 영역을 신경 위에 맞춘다 */
const px=x=>W/2+(x-cx)*k,py=y=>H/2+(y-cy)*k,l=Math.max(0,px(652)),r=Math.min(W,px(1062)),a=Math.max(0,py(36)),b=Math.min(H,py(826));hit.style.cssText=`left:${l}px;top:${a}px;width:${Math.max(0,r-l)}px;height:${Math.max(0,b-a)}px`;
R.render(sc,cam)}};
function rot0(dt){if(Math.abs(vx)+Math.abs(vy)<1e-4){vx=vy=0;return}rot(vx,vy);const k=Math.exp(-dt*3);vx*=k;vy*=k}
};
