/* 3D 미주신경 모형: 드래그·터치·스크롤로 회전, 부위를 누르면 설명 */
window.Nerve3D=function(root,cb){
const T=THREE,el=s=>root.querySelector(s),cv=el('canvas'),lay=el('.lb'),ln=el('.ll');
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.localClippingEnabled=true;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1.6,.1,100);sc.add(cam);
/* 반사용 간단한 조명 환경 */
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:0x1a1740,side:T.BackSide})));
const b=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
b(0xffffff,5,0,12,4,14,6);b(0x8f7bff,3,-12,2,-6,8,10);b(0xff8a70,2.5,12,-4,-4,6,10);b(0xffffff,2,4,2,14,8,5);
const g=new T.PMREMGenerator(R);sc.environment=g.fromScene(e,.03).texture;g.dispose()}
const key=new T.DirectionalLight(0xfff2e6,1.9);key.position.set(-3,5,4);cam.add(key);
const rim=new T.DirectionalLight(0x8f7bff,1.6);rim.position.set(6,-2,-8);cam.add(rim);

/* ---- 도형 만들기 (신경은 x축을 따라 놓임) ---- */
const geo=()=>({p:[],n:[],u:[],i:[]});
function tube(g,c,x0,x1,nx,nr,rf){const b=g.p.length/3;for(let a=0;a<=nx;a++){const x=x0+(x1-x0)*a/nx,[y,z]=c(x);for(let k=0;k<=nr;k++){const th=k/nr*Math.PI*2,r=rf(x,th),d=(rf(x+.01,th)-rf(x-.01,th))/.02,C=Math.cos(th),Sn=Math.sin(th),l=Math.hypot(1,d);
g.p.push(x,y+r*C,z+r*Sn);g.n.push(-d/l,C/l,Sn/l);g.u.push(k/nr,x*.25)}}
const w=nr+1;for(let a=0;a<nx;a++)for(let k=0;k<nr;k++){const q=b+a*w+k;g.i.push(q,q+1,q+w,q+1,q+w+1,q+w)}}
function cap(g,c,x,nr,rf,dir){const b=g.p.length/3,[y,z]=c(x);g.p.push(x+dir*.03,y,z);g.n.push(dir,0,0);g.u.push(.5,.5);
for(let k=0;k<=nr;k++){const th=k/nr*Math.PI*2,r=rf(x,th);g.p.push(x,y+r*Math.cos(th),z+r*Math.sin(th));g.n.push(dir,0,0);g.u.push(.5+.5*Math.cos(th),.5+.5*Math.sin(th))}
for(let k=1;k<=nr;k++)dir>0?g.i.push(b,b+k,b+k+1):g.i.push(b,b+k+1,b+k)}
const pA=new T.Plane(new T.Vector3(-1,0,0),100),pB=new T.Plane(new T.Vector3(1,0,0),-99),CUT=[2.35,2.95];
const mat=o=>new T.MeshPhysicalMaterial(Object.assign({roughness:.5,clearcoat:.35,clearcoatRoughness:.4,envMapIntensity:.8,side:T.DoubleSide,clippingPlanes:[pA,pB],clipIntersection:true},o));
const pick=[],M={};
function add(k,g,m){const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(g.p,3));G.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));G.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));G.setIndex(g.i);
const o=new T.Mesh(G,m);o.userData.k=k;sc.add(o);pick.push(o);return M[k]=o}
/* 섬유질 결 무늬 */
function streak(a,b){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,512,512);
for(let i=0;i<900;i++){x.strokeStyle=b;x.globalAlpha=.05+rnd()*.16;x.lineWidth=.6+rnd()*2.4;const X=rnd()*512,Y=rnd()*512,l=80+rnd()*260;for(const o of[0,-512]){x.beginPath();x.moveTo(X,Y+o);x.bezierCurveTo(X+rnd()*16-8,Y+o+l*.3,X+rnd()*16-8,Y+o+l*.7,X+rnd()*12-6,Y+o+l);x.stroke()}}
const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const bmp=streak('#808080','#ffffff'),col=streak('#e79a86','#ffe0d2');col.colorSpace=T.SRGBColorSpace;

const L0=-6,EP=-.7,mid=x=>[.05*Math.sin(x*.7),.05*Math.cos(x*.5)],rE=(x,t)=>1.5+.045*Math.sin(3*t+x*.4)+.03*Math.sin(7*t-x*.9);
const F=[[.5,.42,.55,1.1,2,4,16],[-.62,.42,.5,1.6,2,3,12],[-.25,-.6,.54,1.35,2,4,14],[.72,-.55,.34,.8,1,2,7]];
let g=geo();tube(g,mid,L0,EP,60,56,rE);add('epi',g,mat({map:col,bumpMap:bmp,bumpScale:3,roughness:.42}));
g=geo();cap(g,mid,EP,56,rE,1);cap(g,mid,L0,56,rE,-1);add('epiCap',g,mat({color:0xf3c0a8,roughness:.7,clearcoat:.1}));
/* 혈관 */
g=geo();[[.6,0xd],[2.5,1],[4.4,2]].forEach(([a0],j)=>tube(g,x=>{const a=a0+.35*Math.sin(x*.8+j*2),r=rE(x,a)+.02,m=mid(x);return[m[0]+r*Math.cos(a),m[1]+r*Math.sin(a)]},L0,EP+.35,70,10,()=>j===1?.05:.075));add('ves',g,mat({color:0xc4203a,roughness:.3,clearcoat:.8}));
/* 신경다발막 */
const gp=geo(),gc=geo(),fc=f=>x=>{const m=mid(x),s=sm(-.7,3,x)*.25;return[m[0]+f[0]*(1+s),m[1]+f[1]*(1+s)]};
F.forEach((f,j)=>{const r=(x,t)=>f[2]*(1+.03*Math.sin(3*t+j+x));tube(gp,fc(f),L0,f[3],50,36,r);cap(gc,fc(f),f[3],36,r,1)});
add('peri',gp,mat({color:0xdfe3ff,bumpMap:bmp,bumpScale:1.5,roughness:.3,clearcoat:.7}));add('periCap',gc,mat({color:0x8d86c9,roughness:.8,clearcoat:0}));
/* 신경섬유 */
const K={A:{r:.13,len:1.15,c:0xffa928,my:0xfff1d6,v:3.4,s:1.15},B:{r:.08,len:.82,c:0x2fd3c4,my:0xdff5ee,v:2.1,s:.78},C:{r:.03,c:0xa596ff,v:.8,s:.42}},fib=[];
F.forEach((f,j)=>{const got=[];['A','B','C'].forEach((k,ki)=>{const need=f[4+ki];for(let n=0,t=0;n<need&&t<4000;t++){const a=rnd()*6.283,d=Math.sqrt(rnd())*(f[2]-K[k].r-.05),y=d*Math.cos(a),z=d*Math.sin(a);
if(got.every(o=>Math.hypot(o[0]-y,o[1]-z)>o[2]+K[k].r+.012)){got.push([y,z,K[k].r]);n++;const ph=rnd()*6.28,b=fc(f),e=f[3];
fib.push({k,end:4.9+rnd()*1.1,th:rnd(),ph,c:x=>{const m=b(x),s=sm(e-.4,6,x),w=s*.1;return[m[0]+y*(1+s*1.25)+f[0]*s*.5+w*Math.sin(x*1.6+ph),m[1]+z*(1+s*1.25)+f[1]*s*.5+w*Math.cos(x*1.3+ph)]}})}}})});
['A','B','C'].forEach(k=>{const ax=geo(),my=geo(),q=K[k];fib.filter(o=>o.k===k).forEach(o=>{const r=k==='C'?q.r:q.r*.58;tube(ax,o.c,L0,o.end,90,k==='C'?7:12,(x)=>r*Math.sqrt(Math.max(.02,1-sm(o.end-.08,o.end,x))));
if(q.my){o.nd=[];const gap=q.r*.95;for(let x=L0+rnd()*q.len*.6;x+q.len<o.end-.25;x+=q.len+gap){const a=x,b=x+q.len;tube(my,o.c,a,b,18,16,X=>{const u=Math.min(X-a,b-X)/(q.r*1.1);return r+(q.r-r)*Math.sqrt(Math.max(0,1-(1-Math.min(1,Math.max(0,u)))**2))+.002});o.nd.push(b+gap/2)}}});
add('ax'+k,ax,mat({color:q.c,roughness:.35,emissive:q.c,emissiveIntensity:.12}));if(q.my)add('my'+k,my,mat({color:q.my,roughness:.28,clearcoat:.8}))});
/* 전극 커프 */
const cuff=new T.Group();sc.add(cuff);
const ring=(x,w,ri,ro,m)=>{const o=new T.Mesh(new T.LatheGeometry([[ri,-w/2],[ro-.03,-w/2],[ro,-w/2+.03],[ro,w/2-.03],[ro-.03,w/2],[ri,w/2],[ri,-w/2]].map(p=>new T.Vector2(...p)),72),m);o.rotation.z=Math.PI/2;o.position.x=x;o.userData.k='cuff';cuff.add(o);pick.push(o);return o};
const sil=new T.MeshPhysicalMaterial({color:0xcfd6ff,roughness:.25,clearcoat:1,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}),met=new T.MeshStandardMaterial({color:0xff6a52,metalness:.75,roughness:.28,emissive:0xff3a20,emissiveIntensity:0});
ring(-3.55,1.9,1.59,1.8,sil);[-4.1,-3].forEach(x=>ring(x,.26,1.58,1.84,met));
{const c=new T.CatmullRomCurve3([[-3.55,1.78,0],[-3.6,2.3,.1],[-4.4,2.7,.2],[-6.2,2.65,-.2]].map(p=>new T.Vector3(...p))),o=new T.Mesh(new T.TubeGeometry(c,40,.075,12),new T.MeshPhysicalMaterial({color:0xeceeff,roughness:.4,clearcoat:.6}));o.userData.k='cuff';cuff.add(o);pick.push(o)}
/* 신호 */
const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,225,205,.95)');r.addColorStop(.45,'rgba(255,90,60,.45)');r.addColorStop(1,'rgba(255,60,40,0)');x.fillStyle=r;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const PT={};for(const k in K){const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(1500),3));const o=new T.Points(G,new T.PointsMaterial({size:K[k].s,map:gt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));o.frustumCulled=false;sc.add(o);PT[k]=o}
let pul=[];

/* ---- 설명 ---- */
const I={epi:['신경바깥막','신경 전체를 감싸 보호하는 결합 조직입니다. 혈관도 이 층을 지나갑니다.'],peri:['신경다발막','신경섬유를 다발로 묶어 감싸는 막입니다. 신경 하나 안에 이런 다발이 여러 개 들어 있습니다.'],ves:['혈관','신경에 산소와 영양을 공급합니다. 신경은 이온 펌프를 돌리느라 ATP를 계속 씁니다.'],cuff:['커프 전극','신경을 감싸 전기 펄스를 주는 부분입니다. 여기서 시작된 신호가 신경을 따라 퍼집니다.'],
axA:['A섬유','가장 굵고 말이집이 두꺼워 신호가 빠릅니다. 약한 자극에도 먼저 반응합니다.'],axB:['B섬유','A섬유보다 가늘고 말이집이 얇습니다. 부교감 신호를 장기로 내보내는 섬유가 여기에 속합니다.'],axC:['C섬유','말이집이 없어 느리고, 아주 센 자극에만 반응합니다. 미주신경에서 수가 가장 많은 섬유입니다.'],
my:['말이집(수초)','축삭을 감싸는 절연층입니다. 말이집 사이의 틈인 랑비에 결절에서만 활동전위가 생겨 신호가 건너뜁니다.']};
const kk=k=>({epiCap:'epi',periCap:'peri',myA:'my',myB:'my'})[k]||k;

const at=(o,x)=>{const[y,z]=o.c(x);return new T.Vector3(x,y,z)},tip=(k,y,z)=>fib.filter(o=>o.k===k).sort((a,b)=>{const p=a.c(4.6),r=b.c(4.6);return r[0]*y+r[1]*z-p[0]*y-p[1]*z})[0],Aa=tip('A',-.5,1),Ab=tip('B',1,.6),Ac=tip('C',1,-1),An=tip('A',1,.5);
const nd=An.nd.filter(x=>x>1.7&&x<4).pop(),LB=[['epi','신경바깥막',new T.Vector3(-1.5,1.5,0)],['peri','신경다발막',new T.Vector3(.35,-.62*1.15+0,.95)],['cuff','커프 전극',new T.Vector3(-3.55,1.82,0)],['my','말이집',at(Aa,Aa.nd.filter(x=>x>1.9)[0]+.6)],['node','랑비에 결절',at(An,nd)],['axA','A섬유',at(Aa,Aa.end-.06)],['axB','B섬유',at(Ab,Ab.end-.06)],['axC','C섬유',at(Ac,Ac.end-.1)]];
LB[1][2].set(.2,fc(F[1])(.2)[0]-.2,fc(F[1])(.2)[1]+.46);
I.node=['랑비에 결절','말이집이 끊긴 틈입니다. 활동전위가 결절에서 결절로 건너뛰는 것을 도약전도라고 합니다.'];
LB.forEach(l=>{const b=document.createElement('button');b.type='button';b.textContent=l[1];b.onclick=()=>info(l[0]);lay.append(b);l.b=b;const s=document.createElementNS('http://www.w3.org/2000/svg','line');ln.append(s);l.s=s;l.o=1});
function info(k){const d=I[kk(k)];el('.nm').textContent=d[0];el('.ds').textContent=d[1];LB.forEach(l=>l.b.classList.toggle('on',kk(l[0])===kk(k)));cb.pick&&cb.pick(k)}

/* ---- 회전 ---- */
const q0=new T.Quaternion().setFromEuler(new T.Euler(-.3,.62,0,'YXZ')),q=q0.clone(),tg=new T.Vector3(.35,0,0),dq=new T.Quaternion(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0);
let zoom=1,vx=0,vy=0,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,tot=0,back=0;
function rot(ax,ay){q.multiply(dq.setFromAxisAngle(Y,ax)).multiply(dq.setFromAxisAngle(X,ay)).normalize();tot+=Math.hypot(ax,ay)}
const ps=new Map();let mv=0,pd=0;
const setZ=z=>zoom=Math.min(1.5,Math.max(.32,z));
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ps.set(e.pointerId,[e.clientX,e.clientY]);if(ps.size===1)mv=0;auto=false;el('.hp').style.opacity=0;vx=vy=0;back=0;pd=0;cv.classList.add('gr')});
cv.addEventListener('pointermove',e=>{const o=ps.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];ps.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);
if(ps.size===2){const[a,b]=[...ps.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)setZ(zoom*pd/d);pd=d;return}
const s=6.6/Math.max(320,cv.clientWidth);vx=-dx*s;vy=-dy*s;rot(vx,vy)});
const up=e=>{if(!ps.delete(e.pointerId))return;pd=0;if(!ps.size)cv.classList.remove('gr');if(e.type==='pointerup'&&mv<7&&!ps.size)tap(e)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
root.addEventListener('wheel',e=>{e.preventDefault();auto=false;back=0;const u=e.deltaMode===1?16:1;if(e.ctrlKey){setZ(zoom*Math.exp(e.deltaY*u*.01));return}
const c=v=>Math.max(-60,Math.min(60,v*u));vx=vy=0;rot((c(e.deltaY)+c(e.deltaX))*.0045,0)},{passive:false});
cv.addEventListener('keydown',e=>{const m={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(m){e.preventDefault();e.stopPropagation();auto=false;rot(...m)}else if(e.key==='+'||e.key==='=')setZ(zoom*.88);else if(e.key==='-')setZ(zoom*1.14)});
const rc=new T.Raycaster();rc.params.Points.threshold=0;
const seen=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
const cutHit=h=>st.cut&&h.point.x>CUT[0]&&h.point.x<CUT[1]&&h.object.parent!==cuff;
function tap(e){const b=cv.getBoundingClientRect();rc.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);
const h=rc.intersectObjects(pick.filter(o=>seen(o)&&o.material.opacity>.4),false).find(h=>!cutHit(h));if(h)info(h.object.userData.k)}
el('.zi').onclick=()=>setZ(zoom*.82);el('.zo').onclick=()=>setZ(zoom*1.22);el('.rs').onclick=()=>{back=1;auto=false;vx=vy=0;zoom=1};
const lyr={epi:true,peri:true,lab:true};
root.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const k=b.dataset.l;lyr[k]=!lyr[k];b.setAttribute('aria-pressed',lyr[k]);
if(k==='epi')M.epi.visible=M.epiCap.visible=M.ves.visible=lyr.epi;if(k==='peri')M.peri.visible=M.periCap.visible=lyr.peri;if(k==='lab')lay.hidden=!lyr.lab,ln.style.display=lyr.lab?'':'none';cb.layer&&cb.layer(k,lyr[k])});
let W=0,H=0;function size(){const w=root.clientWidth,h=root.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();ln.setAttribute('viewBox',`0 0 ${w} ${h}`)}
let st={},fl=0,fc2=0;
const v=new T.Vector3(),dir=new T.Vector3();
info('axA');
return{
total:()=>tot,layers:lyr,rot,
/* 자극 한 번: r = 섬유 종류별 반응 비율 */
fire(r){fl=1;fib.forEach(o=>{if(o.th<r[o.k]&&pul.length<900)pul.push({o,x:-3.05})})},
flash(){fl=Math.max(fl,.6)},
frame(dt,s){st=s;size();if(!W)return;
if(back){q.slerp(q0,1-Math.exp(-dt*7));if(q.angleTo(q0)<.01)back=0}else if(auto)rot2(dt*.16);else if(!ps.size){rot(vx,vy);const k=Math.exp(-dt*3.2);vx*=k;vy*=k;if(Math.abs(vx)+Math.abs(vy)<1e-5)vx=vy=0}
const hf=Math.tan(cam.fov*Math.PI/360),d=Math.max(3.5/hf,6.1/(hf*cam.aspect))*zoom;cam.quaternion.copy(q);cam.position.set(0,0,d).applyQuaternion(q).add(tg);cam.updateMatrixWorld();
M.myA.visible=M.myB.visible=s.my;cuff.visible=s.cuff;pA.constant=s.cut?CUT[0]:100;pB.constant=s.cut?-CUT[1]:-99;
fl*=Math.exp(-dt*9);met.emissiveIntensity=fl*2.2;
const cn={A:0,B:0,C:0};dir.set(0,0,1).applyQuaternion(q);
pul=pul.filter(p=>{const o=p.o,k=K[o.k];p.x+=k.v*(o.nd&&!s.my?.3:1)*dt;let x=p.x;if(o.nd&&s.my){const i=o.nd.findIndex(n=>n>x);if(i>0){const a=o.nd[i-1],b=o.nd[i],u=(x-a)/(b-a);x=a+(b-a)*sm(.62,1,u)}}
if(x>=o.end||(s.cut&&x>=CUT[0]))return false;const n=cn[o.k];if(n<500){const[y,z]=o.c(x),e=k.r*1.5,P=PT[o.k].geometry.attributes.position.array;P[n*3]=x+dir.x*e;P[n*3+1]=y+dir.y*e;P[n*3+2]=z+dir.z*e;cn[o.k]++}return true});
for(const k in PT){PT[k].geometry.setDrawRange(0,cn[k]);PT[k].geometry.attributes.position.needsUpdate=true}
if(lyr.lab)labels();R.render(sc,cam)}};
function rot2(a){q.premultiply(dq.setFromAxisAngle(Y,a)).normalize()}
function labels(){fc2++;const chk=fc2%8===1,vis=[];LB.forEach(l=>{const off=(l[0]==='epi'&&!lyr.epi)||(l[0]==='peri'&&!lyr.peri)||(l[0]==='cuff'&&!st.cuff)||((l[0]==='my'||l[0]==='node')&&!st.my);l.b.hidden=off;l.s.style.display=off?'none':'';if(off)return;
v.copy(l[2]).project(cam);l.x=(v.x+1)/2*W;l.y=(1-v.y)/2*H;
if(chk){const D=l[2].clone().sub(cam.position),n=D.length();rc.set(cam.position,D.normalize());const h=rc.intersectObjects([M.epi,M.peri,M.epiCap].filter(o=>o.visible),false)[0];l.o=h&&h.distance<n-.12?0:1}
l.w=l.w||l.b.offsetWidth||70;vis.push(l)});
/* 화면 가운데에서 바깥쪽으로 밀어 배치하고 겹치면 세로로 벌린다 */
const cx=W/2,cy=H*.5,top=W<640?150:64,bot=H-(W<640?120:84),V=vis.filter(l=>l.o);
const cl=l=>{l.lx=Math.min(W-l.w-8,Math.max(8,l.lx));l.ly=Math.min(l.lx<370&&W>=640?H-128:bot,Math.max(top,l.ly))};
vis.forEach(l=>{l.lx=l.x-l.w/2+(l.x<cx?-1:1)*W*.035;l.ly=l.y+(l.y<cy?-1:1)*H*.11-14;cl(l)});
V.sort((a,b)=>a.ly-b.ly||a.y-b.y);for(let n=0;n<12;n++){for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i],b=V[j];if(Math.abs(a.lx+a.w/2-b.lx-b.w/2)<(a.w+b.w)/2+6){const g=36-(b.ly-a.ly);if(g>0){a.ly-=g/2;b.ly+=g/2}}}V.forEach(cl)}
vis.forEach(l=>{const x=l.lx,y=l.ly;l.px=l.px===undefined?x:l.px+(x-l.px)*.25;l.py=l.py===undefined?y:l.py+(y-l.py)*.25;
l.b.style.transform=`translate(${l.px.toFixed(1)}px,${l.py.toFixed(1)}px)`;l.b.style.opacity=l.o;l.b.style.pointerEvents=l.o?'':'none';l.s.style.opacity=l.o*.7;l.s.setAttribute('x1',l.x);l.s.setAttribute('y1',l.y);l.s.setAttribute('x2',l.px+l.w/2);l.s.setAttribute('y2',l.py+(l.py<l.y?28:0))})}
};
