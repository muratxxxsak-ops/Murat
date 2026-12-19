/* ===== Başkanlık Yolu 8 — harita, konvoylar, hafta oynatma ===== */
const SVGNS='http://www.w3.org/2000/svg';
const MW=1000,MH=424;
const VB={x:-20,y:-30,w:1040,h:490};
let MAPZ=1,mapBuilt=false;
const mapEl=()=>document.getElementById('map');
function sv(tag,attrs,parent){const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
function hex2rgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16,n>>8&255,n&255]}
function mixC(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
const CPOS=PROV.map(p=>[p.x,p.y]);
const BIGC=new Set(PROV.map((p,i)=>i).sort((a,b)=>PROV[b].pop-PROV[a].pop).slice(0,16));

function buildMap(){const m=mapEl();m.innerHTML='';m.setAttribute('preserveAspectRatio','xMidYMid meet');
 const defs=sv('defs',{},m);
 defs.innerHTML=`<radialGradient id="seaG" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#0f3358"/><stop offset=".55" stop-color="#0a2140"/><stop offset="1" stop-color="#040b19"/></radialGradient>
 <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="sglow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
 <filter id="shd" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="3"/></filter>
 <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="rgba(120,170,255,.07)" stroke-width=".5"/></pattern>
 <linearGradient id="landHi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>`;
 sv('rect',{x:-600,y:-600,width:2200,height:1600,class:'sea'},m);
 sv('rect',{x:-600,y:-600,width:2200,height:1600,fill:'url(#grid)'},m);
 const all=PROV.map(p=>p.p).join(' ');
 sv('path',{d:all,fill:'#010308',transform:'translate(2.5,6)',filter:'url(#shd)',opacity:.9},m);
 sv('path',{d:all,fill:'#0c1530',transform:'translate(0,3.2)'},m);
 const gp=sv('g',{id:'gProv'},m);
 PROV.forEach((p,i)=>{sv('path',{d:p.p,class:'prov','data-i':i,id:'pv'+i,fill:'#1c2645'},gp)});
 sv('path',{d:all,fill:'url(#landHi)',style:'pointer-events:none'},m);
 const gr=sv('g',{id:'gRoad'},m);
 EDG.forEach(e=>{let d='M'+e.g[0]+','+e.g[1];for(let i=2;i<e.g.length;i+=2)d+='L'+e.g[i]+','+e.g[i+1];sv('path',{d,class:'road'},gr)});
 sv('g',{id:'gBur'},m);
 const gl=sv('g',{id:'gLab'},m);
 PROV.forEach((p,i)=>{const big=BIGC.has(i);sv('circle',{cx:p.x,cy:p.y,r:big?1.6:1.05,class:'cdot',opacity:big?.95:.6},gl);const t=sv('text',{x:p.x,y:p.y-3.2,class:'clab'+(big?' big':' sm2'),'data-y':p.y},gl);t.textContent=p.ad});
 sv('g',{id:'gRoute'},m);sv('g',{id:'gTrail'},m);sv('g',{id:'gCar'},m);sv('g',{id:'gFx'},m);
 mapBuilt=true;applyVB();setupPan()}
function applyVB(){const m=mapEl();const r=m.getBoundingClientRect();const asp=r.width/Math.max(1,r.height);
 VB.w=clamp(VB.w,90,1500);VB.h=VB.w/asp;
 const cx=VB.x+VB.w/2,cy=VB.y+VB.h/2,ncx=clamp(cx,0,MW),ncy=clamp(cy,-40,MH+60);VB.x+=ncx-cx;VB.y+=ncy-cy;
 m.setAttribute('viewBox',`${VB.x} ${VB.y} ${VB.w} ${VB.h}`);
 m.style.setProperty('--z',(r.width/VB.w).toFixed(4));
 const show=VB.w<430,u=pxU();m.querySelectorAll('.clab').forEach(t=>{if(t.classList.contains('sm2'))t.style.display=show?'':'none';t.setAttribute('y',(+t.dataset.y-9*u).toFixed(1))});m.querySelectorAll('.cdot').forEach(c=>c.setAttribute('r',(2.2*u).toFixed(2)));if(typeof G!=='undefined'&&G&&!RP)rescaleCars()}
function fitMap(){const m=mapEl();const r=m.getBoundingClientRect();const asp=r.width/Math.max(1,r.height);
 const top=74,bot=140;const useH=Math.max(100,r.height-top-bot);const wNeed=1040,hNeed=wNeed*useH/r.width;
 VB.w=asp<1?1040:Math.max(1040,MH*1.15*asp);VB.h=VB.w/asp;VB.x=MW/2-VB.w/2;VB.y=MH/2-VB.h/2+((bot-top)/r.height)*VB.h*.5;
 if(asp<1){VB.w=640;VB.h=VB.w/asp;VB.x=PROV[G?G.C[ME].at:5].x-VB.w/2;VB.y=MH/2-VB.h/2+VB.h*.06}
 applyVB()}
function centerOn(i,w){const p=PROV[i];if(w)VB.w=w;const r=mapEl().getBoundingClientRect();VB.h=VB.w*r.height/r.width;VB.x=p.x-VB.w/2;VB.y=p.y-VB.h/2+VB.h*.04;applyVB()}
function toMap(cx,cy){const r=mapEl().getBoundingClientRect();return[VB.x+(cx-r.left)/r.width*VB.w,VB.y+(cy-r.top)/r.height*VB.h]}
let panLock=false;
function setupPan(){const m=mapEl();const pts=new Map();let st=null,moved=false;
 m.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);m.setPointerCapture(e.pointerId);moved=false;st=snap()});
 m.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);const c=snap();if(!st||c.n!==st.n){st=c;return}
  if(c.n===1){const dx=c.x-st.x,dy=c.y-st.y;if(Math.hypot(dx,dy)>6)moved=true;if(!moved)return;const r=m.getBoundingClientRect();VB.x=st.vx-dx/r.width*VB.w;VB.y=st.vy-dy/r.height*VB.h;applyVB()}
  else if(c.n===2){moved=true;const k=st.d/Math.max(10,c.d);const[mx,my]=toMapAt(st,c);VB.w=clamp(st.vw*k,90,1500);const r=m.getBoundingClientRect();VB.h=VB.w*r.height/r.width;VB.x=mx-(c.x-r.left)/r.width*VB.w;VB.y=my-(c.y-r.top)/r.height*VB.h;applyVB()}});
 const up=e=>{const was=pts.size;pts.delete(e.pointerId);if(was===1&&!moved&&!panLock){const t=document.elementFromPoint(e.clientX,e.clientY);const i=t&&t.getAttribute&&t.getAttribute('data-i');if(i!=null)onProvTap(+i);else onProvTap(null)}st=snap()};
 m.addEventListener('pointerup',up);m.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);st=snap()});
 m.addEventListener('wheel',e=>{e.preventDefault();const[mx,my]=toMap(e.clientX,e.clientY);const k=e.deltaY>0?1.15:.87;const r=m.getBoundingClientRect();VB.w=clamp(VB.w*k,90,1500);VB.h=VB.w*r.height/r.width;VB.x=mx-(e.clientX-r.left)/r.width*VB.w;VB.y=my-(e.clientY-r.top)/r.height*VB.h;applyVB()},{passive:false});
 function snap(){const a=[...pts.values()];if(!a.length)return null;const x=a.reduce((s,p)=>s+p[0],0)/a.length,y=a.reduce((s,p)=>s+p[1],0)/a.length;const d=a.length>1?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0;return{n:a.length,x,y,d,vx:VB.x,vy:VB.y,vw:VB.w}}
 function toMapAt(s,c){const r=m.getBoundingClientRect();return[s.vx+(s.x-r.left)/r.width*s.vw,s.vy+(s.y-r.top)/r.height*(s.vw*r.height/r.width)]}
 addEventListener('resize',()=>applyVB())}

/* ---------- renkler ---------- */
function provFill(i,sh){const s=sh||G.sh[i];let b=0;for(let k=1;k<s.length;k++)if(s[k]>s[b])b=k;const ss=[...s].sort((a,b)=>b-a);const mg=ss[0]-(ss[1]||0);const t=clamp(.28+mg/.1*.72,.28,1);return mixC('#1c2645',PI[G.C[b].p].col,t*.9)}
function colorMap(sh){for(let i=0;i<NP;i++){const el=document.getElementById('pv'+i);if(el)el.setAttribute('fill',provFill(i,sh&&sh[i]))}}
function drawBureaus(){const g=document.getElementById('gBur');if(!g)return;g.innerHTML='';for(let i=0;i<NP;i++){const b=G.bur[i]||[];const u=pxU()*2.2;b.forEach((k,j)=>{const p=PROV[i];const c=sv('circle',{cx:p.x+(4+j*3.2)*u,cy:p.y+3*u,r:1.5*u,fill:PI[G.C[k].p].col,stroke:'#fff','stroke-width':.4},g)})}}
function highlight(i,cls){document.querySelectorAll('#gProv .'+cls).forEach(e=>e.classList.remove(cls));if(i!=null){const el=document.getElementById('pv'+i);if(el){el.classList.add(cls);el.parentNode.appendChild(el)}}}

/* ---------- konvoylar ---------- */
function carNode(k){let n=document.getElementById('car'+k);if(n)return n;const c=G.C[k],col=PI[c.p].col;n=sv('g',{id:'car'+k,class:'car'},document.getElementById('gCar'));
 sv('circle',{r:9,fill:col,opacity:.35,filter:'url(#sglow)'},n);
 sv('circle',{r:5.4,fill:col,stroke:k===ME?'#ffd977':'#fff','stroke-width':k===ME?1.4:.8},n);
 const t=sv('text',{y:2.2,'text-anchor':'middle','font-size':6},n);t.textContent=PI[c.p].e;return n}
const pxU=()=>VB.w/Math.max(300,mapEl().clientWidth);
function placeCar(k,x,y,s){const n=carNode(k);const sc=pxU()*2.5*(s||1);n.setAttribute('transform',`translate(${x},${y}) scale(${sc.toFixed(3)})`)}
function drawCars(){const g=document.getElementById('gCar');if(!g)return;G.C.forEach((c,k)=>{const n=carNode(k);n.style.display=c.out?'none':'';const off=offsetFor(k);placeCar(k,PROV[c.at].x+off[0],PROV[c.at].y+off[1])})}
function offsetFor(k){const here=G.C.map((c,j)=>j).filter(j=>G.C[j].at===G.C[k].at&&!G.C[j].out);if(here.length<2)return[0,0];const idx=here.indexOf(k);const a=idx/here.length*Math.PI*2;const r=pxU()*14;return[Math.cos(a)*r,Math.sin(a)*r]}
let carScaleT=0;
function rescaleCars(){if(!G||!document.getElementById('gCar'))return;drawCars()}

/* ---------- plan rotası ---------- */
function drawPlanRoute(tl){const g=document.getElementById('gRoute');if(!g)return;g.innerHTML='';
 for(const s of tl){if(s.t!=='go')continue;const r=route(s.from,s.to);if(!r)continue;let d='M'+r.pts.map(p=>p.join(',')).join('L');sv('path',{d,class:'route'},g)}
 const stops=[];tl.forEach(s=>{if(s.t==='go')stops.push(s.to)});const u=pxU()*2.2;stops.forEach((i,j)=>{const p=PROV[i];const c=sv('g',{transform:`translate(${p.x},${p.y-9*u}) scale(${u.toFixed(3)})`},g);sv('circle',{r:4.2,fill:'#ffd977',stroke:'#2a1a00','stroke-width':.6},c);const t=sv('text',{y:1.7,'text-anchor':'middle','font-size':4.6,'font-weight':800,fill:'#2a1a00','font-family':'Oxanium'},c);t.textContent=j+1})}

/* ---------- uçan yazılar ---------- */
function floatText(x,y,txt,col,big){const g=document.getElementById('gFx');if(!g)return;const t=sv('text',{x,y:y-6,class:'ftx',fill:col},g);t.textContent=txt;if(big)t.style.fontSize=`calc(14px / var(--z,1))`;
 const t0=performance.now();const sc=pxU()*2.2;(function f(n){const k=(n-t0)/1600;if(k>=1){t.remove();return}t.setAttribute('y',y-6-k*14*sc);t.setAttribute('opacity',k<.7?1:1-(k-.7)/.3);requestAnimationFrame(f)})(t0)}
function ring(x,y,col){const g=document.getElementById('gFx');if(!g)return;const c=sv('circle',{cx:x,cy:y,r:2,fill:'none',stroke:col,'stroke-width':1.5},g);const t0=performance.now();const sc=pxU()*2.2;(function f(n){const k=(n-t0)/900;if(k>=1){c.remove();return}c.setAttribute('r',2+k*22*sc);c.setAttribute('opacity',1-k);requestAnimationFrame(f)})(t0)}

/* ---------- haftayı canlı oynat ---------- */
let RP=null;
function playReplay(L,shBefore,shAfter,onDone){const evs=L.evs,cap=L.cap||SLOTS;const speed0=+(localStorage.getItem('bsk8_rps')||1);
 RP={t:0,speed:speed0,done:false,fi:0,ai:new Set(),bi:new Set(),last:performance.now(),onDone,cap};
 const trails=document.getElementById('gTrail');trails.innerHTML='';const tr={};
 G.C.forEach((c,k)=>{if(c.out)return;tr[k]=sv('path',{class:'trail',stroke:PI[c.p].col,d:''},trails);tr[k]._d=''});
 const startAt=G.C.map((c,k)=>{const f=evs.find(e=>e.k===k);return f?(f.ty==='go'?f.from:f.i):c.at});
 const sim=shBefore.map(r=>[...r]);colorMap(sim);
 document.getElementById('gRoute').innerHTML='';
 const rp=document.getElementById('rp');rp.innerHTML=`<div class="rpd pn"><div class="cap">${L.wk>G.W?'2. TUR':'HAFTA '+L.wk} · KAMPANYA SAHADA</div><div class="dn" id="rpday">Pazartesi</div><div class="bar"><i id="rpbar"></i></div></div>
 <div class="rpf"><button class="bt ghost" id="rpcam">🗺️ Tümü</button><button class="bt ghost" id="rpsp">${speed0===1?'⏩ 2×':speed0===2?'⏩ 4×':'▶ 1×'}</button><button class="bt ghost" id="rpsk">⏭ Atla</button></div>`;rp.classList.add('on');
 let feedBox=document.getElementById('rpfeed');if(!feedBox){feedBox=document.createElement('div');feedBox.id='rpfeed';document.body.appendChild(feedBox)}feedBox.innerHTML='';
 document.getElementById('rpsp').onclick=()=>{RP.speed=RP.speed===1?2:RP.speed===2?4:1;localStorage.setItem('bsk8_rps',RP.speed);document.getElementById('rpsp').textContent=RP.speed===1?'⏩ 2×':RP.speed===2?'⏩ 4×':'▶ 1×';SFX.click()};
 document.getElementById('rpsk').onclick=()=>{RP.t=cap+1;SFX.click()};
 RP.follow=!G.C[ME].out;document.getElementById('rpcam').onclick=()=>{RP.follow=!RP.follow;document.getElementById('rpcam').textContent=RP.follow?'🗺️ Tümü':'🎥 Takip';if(!RP.follow){const r=mapEl().getBoundingClientRect();VB.w=r.width<r.height?1000:1100;VB.h=VB.w*r.height/r.width;VB.x=500-VB.w/2;VB.y=212-VB.h/2;applyVB()}else VB.w=600;SFX.click()};
 if(RP.follow){VB.w=600}
 camOpen(L);
 const feed=L.feed.filter(f=>f.k===ME||f.txt.includes('⚔️')||f.txt.includes('🔄')||f.txt.includes('📰')||f.txt.includes('🚧')||f.txt.includes('🚨')||f.txt.includes('📢')||f.txt.includes('🛡️')||f.txt.includes('📺 Canlı')||G.C[f.k]&&G.C[f.k].h||Math.random()<.5);
 const posOf=(k,t)=>{let at=startAt[k];for(const e of evs){if(e.k!==k)continue;if(e.ty==='go'){if(t<e.t0)return PROV[at];if(t<e.t1){const r=route(e.from,e.to);const b=e.blk||0,D=e.t1-e.t0-b,s0=e.t0+D*.4;let f;if(!b||t<s0)f=(t-e.t0)/D;else if(t<s0+b)f=.4;else f=(t-e.t0-b)/D;return along(r,Math.min(1,f))}at=e.to}else if(t<e.t0)return PROV[at]}return PROV[at]};
 const pt=p=>Array.isArray(p)?p:[p.x,p.y];
 let lastDay=-1;
 function frame(now){if(!RP)return;const dt=Math.min(.1,(now-RP.last)/1000);RP.last=now;RP.t+=dt*RP.speed*1.25;const t=Math.min(RP.t,cap);
  const day=Math.min(6,Math.floor(t/cap*7));if(day!==lastDay){lastDay=day;const el=document.getElementById('rpday');if(el){el.textContent=DAYS[day];el.style.animation='none';void el.offsetWidth;el.style.animation='pop .3s'}SFX.tick()}
  document.getElementById('rpbar').style.width=(t/cap*100)+'%';
  G.C.forEach((c,k)=>{if(c.out)return;const p=pt(posOf(k,t));const atSame=G.C.filter((x,j)=>j!==k&&!x.out&&Math.hypot(pt(posOf(j,t))[0]-p[0],pt(posOf(j,t))[1]-p[1])<1).length;const a=k/G.C.length*Math.PI*2,rr=pxU()*13;placeCar(k,p[0]+(atSame?Math.cos(a)*rr:0),p[1]+(atSame?Math.sin(a)*rr:0));
   const d=tr[k];if(d){const s=p[0].toFixed(1)+','+p[1].toFixed(1);if(!d._last||Math.hypot(p[0]-d._lx,p[1]-d._ly)>.6){d._d+=(d._d?'L':'M')+s;d._lx=p[0];d._ly=p[1];d._last=1;d.setAttribute('d',d._d)}}});
  if(RP.follow){const p=pt(posOf(ME,t));const r=mapEl().getBoundingClientRect();VB.h=VB.w*r.height/r.width;const tx=p[0]-VB.w/2,ty=p[1]-VB.h/2;VB.x+=(tx-VB.x)*Math.min(1,dt*3);VB.y+=(ty-VB.y)*Math.min(1,dt*3);applyVB()}
  evs.forEach((e,j)=>{if(e.ty!=='act'||RP.ai.has(j)||t<e.t1)return;RP.ai.add(j);const p=PROV[e.i],col=PI[G.C[e.k].p].col;
   if(e.g>0){const s=sim[e.i];const tot=e.g;s[e.k]+=tot;const el=document.getElementById('pv'+e.i);if(el)el.setAttribute('fill',provFill(e.i,s));floatText(p.x,p.y,'+'+(tot*100).toFixed(1).replace('.',','),col,e.clash>1);ring(p.x,p.y,col)}
   if(e.a==='bagis'&&e.k===ME)floatText(p.x,p.y,'+'+TLs(e.money),'#ffd977');
   if(e.clash>1){ring(p.x,p.y,'#ff4d5e');SFX.clash()}else if(e.k===ME){e.a==='miting'?SFX.cheer():SFX.pop()}});
  while(RP.fi<feed.length&&feed[RP.fi].t<=t){const f=feed[RP.fi++];const d=document.createElement('div');d.className='fd';d.style.setProperty('--c',f.k>=0?PI[G.C[f.k].p].col:'#e8b94a');d.textContent=f.txt;feedBox.prepend(d);while(feedBox.children.length>4)feedBox.lastChild.remove()}
  evs.forEach((e,j)=>{if(e.ty!=='go'||!e.blk||RP.bi.has(j))return;const s0=e.t0+(e.t1-e.t0-e.blk)*.4;if(t<s0)return;RP.bi.add(j);const p=pt(posOf(e.k,t));floatText(p[0],p[1],'🚧','#ff8a3d',true);ring(p[0],p[1],'#ff8a3d');if(e.k===ME)SFX.alert()});
  camTick(t);
  if(RP.t>=cap+.6){finish();return}requestAnimationFrame(frame)}
 function finish(){if(!RP||RP.done)return;RP.done=true;camClose();rp.classList.remove('on');feedBox.innerHTML='';trails.innerHTML='';colorMap(shAfter);const cb=RP.onDone;RP=null;cb&&cb()}
 requestAnimationFrame(frame)}
