/* ===== Başkanlık Yolu 8 — ekranlar ===== */
let G=null,ME=0,DR=null,SEL=null,BUSY=false,SEEN_WK=0;
const $=s=>document.querySelector(s);
const SAVE='bsk8_solo';
const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
function saveSolo(){if(G&&G.mode==='solo')LS.set(SAVE,JSON.stringify(G))}
function loadSolo(){try{const g=JSON.parse(localStorage.getItem(SAVE));if(g&&g.v2&&g.C)return g}catch(e){}return null}
const meC=()=>G.C[ME];
const col=k=>PI[G.C[k].p].col;
const emb=k=>`<span class="emb" style="--c:${col(k)}">${PI[G.C[k].p].e}</span>`;

/* ---------- bildirim ---------- */
function toast(m,k){const d=document.createElement('div');d.className='toast '+(k||'');d.textContent=m;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),2800);while($('#toasts').children.length>3)$('#toasts').firstChild.remove()}
function confetti(n=70){const C=['#ffd977','#ff4d5e','#48d6ff','#3fe08a','#c18cff','#fff'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='cf';d.style.left=Math.random()*100+'vw';d.style.background=C[i%C.length];d.style.animationDuration=(1.6+Math.random()*1.8)+'s';d.style.animationDelay=Math.random()*.6+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),4200)}}

/* ---------- açılır pencere ---------- */
let ovCb=null;
function modal(html,opts={}){const o=$('#ov');o.innerHTML=`<div class="md pn">${opts.x===false?'':'<button class="x" data-a="mclose" style="position:absolute;right:12px;top:12px">✕</button>'}${html}</div>`;o.classList.add('on');o.scrollTop=0;ovCb=opts.onClose||null}
function mclose(){const o=$('#ov');o.classList.remove('on');o.innerHTML='';const cb=ovCb;ovCb=null;if(cb)cb()}

/* ---------- başlık ekranı ---------- */
function titleScreen(){const t=$('#title');t.classList.add('on');['#hud','#board','#plan','#city'].forEach(s=>$(s).classList.remove('on'));
 const paths=PROV.map((p,i)=>`<path d="${p.p}" fill="${mixC('#141c38',PARTIES[(hsh(p.id)>>>3)%PARTIES.length].col,.35+((hsh(p.id)>>>7)%50)/100)}"/>`).join('');
 const trails=[[33,5],[34,40],[5,57],[33,24],[20,60],[6,1],[37,62],[25,59]].map(([a,b],j)=>{const r=route(a,b);if(!r)return '';return `<path class="tr" style="color:${PARTIES[j].col};stroke:${PARTIES[j].col};animation-delay:${-j*.7}s" d="M${r.pts.map(p=>p.join(',')).join('L')}"/>`}).join('');
 const sv=loadSolo();
 t.innerHTML=`<div class="tbg"><svg class="tmap" viewBox="0 0 1000 424">${paths}${trails}</svg><div class="tglow"></div></div>
 <div class="tfg"><div class="logo"><div class="k">Türkiye Seçimleri</div><h1>Başkanlık<br>Yolu</h1><div class="s">81 il · gerçek yollar · tek bir koltuk</div></div>
 <div class="menu">${sv&&sv.phase!=='final'?`<button class="bt gold big" data-a="cont">▶ Devam et<small class="xs" style="display:block;font-family:var(--bf);letter-spacing:0;text-transform:none;opacity:.8">&nbsp;· Hafta ${Math.min(sv.wk,sv.W)}/${sv.W}</small></button>`:''}
 <button class="bt ${sv&&sv.phase!=='final'?'':'gold'} big" data-a="newSolo">🗳️ Yeni kampanya</button>
 <button class="bt big" data-a="mpMenu">👥 Arkadaşınla oyna</button>
 <div class="row"><button class="bt ghost grow" data-a="help">❔ Nasıl oynanır</button><button class="bt ghost" data-a="sndT" style="width:58px">${SND.on?'🔊':'🔇'}</button></div></div>
 <div class="ver">SÜRÜM ${VER} · PARTİLER VE ADAYLAR KURGUSALDIR · <a href="eski/" style="color:inherit">ESKİ SÜRÜM</a></div></div>`}

/* ---------- kurulum ---------- */
const SU={p:null,city:PIX.ankara,diff:'normal',W:10,nm:''};
function setupScreen(mp){const t=$('#title');let el=t.querySelector('.setup');if(!el){el=document.createElement('div');el.className='setup';t.appendChild(el)}
 SU.nm=SU.nm||LS.get('bsk8_nm','');const taken=mp&&mp.taken||[];
 el.innerHTML=`<div class="in"><div class="row sp"><button class="bt ghost" data-a="${mp?'mpMenu':'toTitle'}">‹ Geri</button><span class="cap">${mp?(mp.join?'Odaya katıl · '+mp.code:'Oda kur'):'Tek oyunculu kampanya'}</span></div>
 <h2>Adayını hazırla</h2>
 <label class="fld cap">Adayın adı</label><input id="nmI" class="inp" maxlength="22" placeholder="Örn. Murat Yılmaz" value="${esc(SU.nm)}">
 <label class="fld cap">Partin <span class="mut" style="letter-spacing:0;text-transform:none;font-family:var(--bf)">(kaydırarak seç)</span></label>
 <div class="parties" id="ptys">${PARTIES.map(p=>`<button class="pty ${SU.p===p.id?'on':''} ${taken.includes(p.id)?'tk':''}" data-a="pickP" data-v="${p.id}" style="--c:${p.col}" ${taken.includes(p.id)?'disabled':''}><span class="pe">${p.e}</span><b>${p.ad}</b><div class="pp">✅ ${p.art}</div><div class="pm">⚠️ ${p.eks}</div>${taken.includes(p.id)?'<div class="pm">Odada başka biri seçti</div>':''}</button>`).join('')}</div>
 <label class="fld cap">Başlangıç ili</label><select id="ctI" class="inp">${PROV.map((p,i)=>[p.ad,i]).sort((a,b)=>a[0].localeCompare(b[0],'tr')).map(([a,i])=>`<option value="${i}" ${i===SU.city?'selected':''}>${a}</option>`).join('')}</select>
 ${mp&&mp.join?'':`<label class="fld cap">Rakip zorluğu</label><div class="seg" id="dfS">${Object.entries(DIFF).map(([k,d])=>`<button class="${SU.diff===k?'on':''}" data-a="pickD" data-v="${k}">${d.ad}</button>`).join('')}</div>
 <label class="fld cap">Kampanya uzunluğu</label><div class="seg" id="wS">${[[6,'Kısa','~15 dk'],[10,'Normal','~25 dk'],[14,'Uzun','~40 dk']].map(([w,a,b])=>`<button class="${SU.W===w?'on':''}" data-a="pickW" data-v="${w}">${a}<small>${w} hafta · ${b}</small></button>`).join('')}</div>`}
 <button class="bt gold big w" style="margin-top:20px" data-a="${mp?(mp.join?'mpJoinGo':'mpCreateGo'):'startSolo'}" id="goB" ${SU.p?'':'disabled'}>${mp?(mp.join?'Odaya katıl':'Odayı kur'):'Kampanyayı başlat'} ▶</button>
 <p class="xs mut" style="text-align:center;margin-top:10px">${mp?'Boş kalan yerlere botlar girer (toplam 4 aday).':'3 bot rakiple yarışırsın.'}</p></div>`;
 el._mp=mp||null;
 setTimeout(()=>{const on=el.querySelector('.pty.on');if(on)on.scrollIntoView({inline:'center',block:'nearest'})},30)}
function readSetup(){SU.nm=($('#nmI').value||'').trim()||'Aday';LS.set('bsk8_nm',SU.nm);SU.city=+$('#ctI').value}

/* ---------- oyuna giriş ---------- */
function enterGame(){$('#title').classList.remove('on');$('#title').innerHTML='';['#hud','#board','#plan'].forEach(s=>$(s).classList.add('on'));
 if(!mapBuilt)buildMap();document.querySelectorAll('#gCar>*').forEach(n=>n.remove());colorMap();drawBureaus();drawCars();centerOn(meC().at,480);
 SEEN_WK=G.wk;beginWeek()}
let R2SEEN=null;
function beginWeek(){SEL=null;closeCity();
 if(G.phase==='night1'||G.phase==='final'){electionNight();return}
 const pend=G.plans&&G.plans[ME]&&G.plans[ME].ok;
 DR=pend?G.plans[ME]:{steps:[],ups:[],ads:[],card:null,ev:null,deb:null,rv:0,sab:null};
 colorMap();drawBureaus();drawCars();refresh();
 if(G.phase==='tur2'&&G.r2&&G.r2.end&&R2SEEN!==G.seed){R2SEEN=G.seed;G.r2.end.forEach((e,j)=>setTimeout(()=>toast(e.to<0?`🤝 ${G.C[e.k].n} 2. turda tarafsız kaldı`:`🤝 ${G.C[e.k].n} 2. turda ${G.C[e.to].n} adayını destekliyor`,e.to===ME?'good':''),600+j*900))}
 if(pend){waitBanner();return}
 const ev=G.ev[ME];
 const go=()=>{if(isDebate(G))toast(G.phase==='tur2'?'📺 2. tur: hafta sonunda büyük canlı yayın düellosu!':'📺 Bu hafta canlı yayın tartışması var!');if(G.wk===1&&!LS.get('bsk8_help'))setTimeout(()=>helpModal(true),300)};
 if(ev&&DR.ev==null)setTimeout(()=>eventModal(ev,go),400);else go()}

/* ---------- üst bilgi ---------- */
function curSim(){return simPlan(G,ME,DR||{steps:[]})}
function refresh(){if(!G)return;const sp=curSim();renderHUD(sp);renderBoard();renderPlan(sp);drawPlanRoute(sp.tl);if(SEL!=null)renderCity(SEL,sp)}
function renderHUD(sp){const c=meC(),n=natShares(G),rk=natRank(G,ME);const cap=sp.cap;
 const pips=Array.from({length:cap},(_,j)=>`<i class="${j<sp.used?'on':''}"></i>`).join('');
 $('#hud').innerHTML=`<button class="pn hb hbm" data-a="menu">☰</button><div class="pn hb hme">${emb(ME)}<div class="grow"><span class="v" style="font-size:15px">${G.phase==='tur2'?'2. TUR':'HAFTA '+G.wk+'<span class="mut" style="font-size:12px">/'+G.W+'</span>'}</span><div class="row" style="gap:6px"><div class="pips grow">${pips}</div><span class="l" style="color:var(--gold2);margin-top:3px">${cap-sp.used}</span></div></div></div>
 <div class="pn hb" data-a="money" style="min-width:86px"><span class="l">Kasa</span><span class="v" style="color:${sp.money<3e5?'var(--red)':'var(--gold2)'}">${TLs(sp.money)}</span></div>
 <div class="pn hb" style="min-width:64px;align-items:center"><span class="l">${rk}. sıra</span><span class="v">${pc(n[ME])}</span></div>`}
function renderBoard(){const n=natShares(G);const ord=G.C.map((c,k)=>k).filter(k=>!G.C[k].out).sort((a,b)=>n[b]-n[a]);
 $('#board').innerHTML=`<div class="cap" style="margin-bottom:4px">Genel anket</div>${ord.map((k,j)=>`<div class="bd ${k===ME?'me':''}"><span class="e" style="--c:${col(k)}">${PI[G.C[k].p].e}</span><span class="n">${esc(G.C[k].n.split(' ')[0])}</span><span class="p">${pc(n[k])}</span></div>`).join('')}
 <div class="mom"><span class="mut">🔥 Rüzgâr</span><b style="color:${meC().mom>=1?'var(--grn)':'var(--red)'}">×${meC().mom.toFixed(2).replace('.',',')}</b></div>${G.mode==='mp'?mpBoardExtra():''}`}
function renderPlan(sp){const st=DR.steps.length?sp.tl.map((s,j)=>s.t==='go'?`<span class="st go ${j===DR.steps.length-1?'new':''}">🚌 ${esc(PROV[s.to].ad)} <i>${s.s1-s.s0}d</i></span>`:`<span class="st ${j===DR.steps.length-1?'new':''}">${ACTS[s.a].e} ${s.a==='miting'?esc(PISS[s.from][s.iss]):ACTS[s.a].ad} <i>${s.s1-s.s0}d</i></span>`).join(''):'<span class="empty">Haritada bir ile dokun: yola çık, miting yap, oy topla.</span>';
 const extra=[DR.card?`<span class="st" style="border-color:${CI[DR.card.id].c}">${CI[DR.card.id].e} ${CI[DR.card.id].ad}</span>`:'',...(DR.ads||[]).map(r=>`<span class="st">📺 ${REGS[r].ad}</span>`),...(DR.ups||[]).map(u=>`<span class="st">${UPI[u].e} ${UPI[u].ad}</span>`),DR.sab?`<span class="st" style="border-color:#ff4d5e">${SBI[DR.sab.id].e} → ${esc(G.C[DR.sab.tgt].n.split(' ')[0])}</span>`:''].join('');
 const nc=meC().hand.length;
 $('#plan').innerHTML=`<div class="tl" id="tlS">${extra}${st}</div>
 <div class="pbar"><button class="bt sq" data-a="cards">🃏${nc?`<span class="bdg">${nc}</span>`:''}</button><button class="bt sq" data-a="hq">🚌</button><button class="bt sq" data-a="sab">🕵️${DR.sab?'<span class="bdg">1</span>':''}</button><button class="bt sq" data-a="undo" ${DR.steps.length||DR.card||DR.ads.length||DR.ups.length||DR.sab?'':'disabled'}>↶</button>
 <button class="bt gold grow" data-a="endWeek">${G.mode==='mp'&&G.plans[ME]&&G.plans[ME].ok?'Bekleniyor…':'HAFTAYI BİTİR ▶'}</button></div>`;
 const tl=$('#tlS');if(tl)tl.scrollLeft=tl.scrollWidth}

/* ---------- il paneli ---------- */
function knowsHot(i,sp){return !!(sp.soh[i]||DR.rv&&TOPC.includes(i))}
const TOPC=PROV.map((p,i)=>i).sort((a,b)=>VOT[b]-VOT[a]).slice(0,12);
function onProvTap(i){if(!G||BUSY||RP||$('#ov').classList.contains('on'))return;if(i==null){closeCity();return}SFX.click();SEL=i;highlight(i,'sel');const sp=curSim();renderCity(i,sp);previewRoute(i,sp)}
function closeCity(){SEL=null;$('#city').classList.remove('on');highlight(null,'sel');const g=document.getElementById('gRoute');if(g&&G&&DR)drawPlanRoute(curSim().tl)}
function previewRoute(i,sp){drawPlanRoute(sp.tl);if(i===sp.at)return;const r=route(sp.at,i);if(!r)return;const g=document.getElementById('gRoute');sv('path',{d:'M'+r.pts.map(p=>p.join(',')).join('L'),class:'route',style:'stroke:#fff;opacity:.55'},g)}
function renderCity(i,sp){const p=PROV[i],m=META[i],c=meC();const here=sp.at===i;const left=sp.cap-sp.used;
 const tags=[REGS[REGOF[i]].ad,m.big?'Büyükşehir':m.rural?'Kırsal':null,m.coast?'Kıyı':null,m.uni?'Üniversite':null,m.ind?'Sanayi':null,m.agri?'Tarım':null,m.tour?'Turizm':null].filter(Boolean);
 const kh=knowsHot(i,sp);const iss=PISS[i].map((s,j)=>`<span class="tag iss ${kh&&G.hot[i]===j?'hot':''}">${ISSE[s]} ${s}${kh&&G.hot[i]===j?' 🔥':''}</span>`).join('');
 const s=G.sh[i];const ord=G.C.map((x,k)=>k).filter(k=>!G.C[k].out).sort((a,b)=>s[b]-s[a]);
 const polls=ord.map(k=>`<div class="pl ${k===ME?'me':''}"><span class="n">${PI[G.C[k].p].e} ${esc(G.C[k].n)}${(G.bur[i]||[]).includes(k)?' 🏢':''}</span><span class="br"><i style="width:${s[k]*100/0.6}%;background:${col(k)}"></i></span><span class="v">${pc(s[k])}</span></div>`).join('')+`<div class="pl"><span class="n mut">Kararsız</span><span class="br"><i style="width:${undec(G,i)*100/.6}%;background:#5b6684"></i></span><span class="v mut">${pc(undec(G,i))}</span></div>`;
 let body='';
 if(here){const rc=rallyCost(c,i),hasB=(G.bur[i]||[]).includes(ME);
  body=`<div class="acts"><button class="act main" data-a="doMit" ${left<2||sp.money<rc?'disabled':''}><span class="ic">📣</span><div><b>Miting yap</b><span style="display:block">2 dilim · ${TLs(rc)}${kh?'':' · gündemi bilmiyorsun'}</span></div></button>
  <button class="act" data-a="doAct" data-v="sohbet" ${left<1||sp.soh[i]?'disabled':''}><span class="ic">☕</span><b>Sohbet</b><span>1 dilim · bedava${sp.soh[i]?' · yapıldı':''}</span></button>
  <button class="act" data-a="doAct" data-v="bagis" ${left<1||sp.bag[i]?'disabled':''}><span class="ic">🍽️</span><b>Bağış yemeği</b><span>1 dilim · ~${TLs(140e3*Math.sqrt(p.pop)*(.6+s[ME]*3)*(pm(c).donate||1))}</span></button>
  <button class="act" data-a="doAct" data-v="buro" ${left<2||sp.money<BURO||hasB?'disabled':''} style="grid-column:1/-1"><span class="ic">🏢</span><b>Seçim bürosu aç</b><span>2 dilim · ${TLs(BURO)} · ${hasB?'burada büron var':'kalıcı destek, oylar yavaş soğur'}</span></button></div>
  ${kh?'':'<div class="note">💡 Önce <b>sohbet</b> edersen ilin bu haftaki sıcak gündemini (🔥) öğrenirsin. Doğru konuda miting çok daha etkili.</div>'}`}
 else{const ts=travelSlots(c,sp.at,i),r=route(sp.at,i),fc=flyCost(c,sp.at,i);const ok=ts<=left&&sp.money>=fc;
  body=`<div class="acts"><button class="act main" data-a="goTo" data-v="${i}" ${ok?'':'disabled'}><span class="ic">${fc?'✈️':'🚌'}</span><div><b>${dat(p.ad)} git</b><span style="display:block">${ts} dilim · ${r?Math.round(r.km)+' km':''}${fc?' · uçuş '+TLs(fc):''}${ok?'':' · zaman yetmiyor'}</span></div></button></div>`}
 $('#city').innerHTML=`<div class="ch"><div class="grow"><div class="cap">${here?'Konvoyun burada':'Hedef il'} · ${fmt(VOT[i]/1e3)} bin seçmen</div><h2>${esc(p.ad)}</h2><div class="tags">${tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div><div class="tags" style="margin-top:5px">${iss}</div></div><button class="x" data-a="closeCity">✕</button></div>
 <div class="polls">${polls}</div>${body}`;$('#city').classList.add('on')}

/* ---------- plan adımları ---------- */
function addStep(s){const t={...DR,steps:[...DR.steps,s]};const r=simPlan(G,ME,t);if(!r.ok){toast('Bu hafta buna zaman ya da para yetmiyor','bad');SFX.err();return false}DR.steps.push(s);refresh();return true}
function goTo(i){if(addStep({t:'go',to:i})){SFX.whoosh();const p=PROV[i];setTimeout(()=>{if(SEL===i){const sp=curSim();renderCity(i,sp);highlight(i,'sel')}},10)}}
function doAct(a){if(addStep({t:'act',a})){if(a==='sohbet'){SFX.pop();const sp=curSim();const i=sp.at;toast(`☕ ${PROV[i].ad} halkı en çok "${PISS[i][G.hot[i]]}" konusunu konuşuyor 🔥`,'good')}else if(a==='bagis')SFX.coin();else SFX.pop()}}
function doMit(){const sp=curSim(),i=sp.at,kh=knowsHot(i,sp);
 modal(`<div class="hero" style="--c:${col(ME)}">📣</div><h2>${loc(PROV[i].ad)} miting</h2><p>Hangi konuda konuşacaksın?${kh?'':' Sıcak gündemi bilmiyorsun, tahmin et.'}</p>
 ${PISS[i].map((s,j)=>`<button class="opt" data-a="mitIss" data-v="${j}"><b>${ISSE[s]} ${s}${kh&&G.hot[i]===j?' 🔥 sıcak gündem':''}</b><small>${kh?(G.hot[i]===j?'Halkın şu an en çok konuştuğu konu: etki ×1,6':'İlin önemli konusu: etki ×1,2'):'İlin iki önemli konusundan biri'}</small></button>`).join('')}`)}
const QSEEN=new Set(JSON.parse(LS.get('bsk8_qs','[]')));
function pickQ(iss){const pool=(SORU[iss]||[]).map((q,j)=>[iss+j,q]).concat(SORUG.map((q,j)=>['g'+j,q]));let av=pool.filter(([id])=>!QSEEN.has(id));if(av.length<3){QSEEN.clear();av=pool}
 const sp=av.filter(([id])=>!id.startsWith('g'));const [id,q]=Math.random()<.8&&sp.length?sp[Math.floor(Math.random()*sp.length)]:av[Math.floor(Math.random()*av.length)];QSEEN.add(id);LS.set('bsk8_qs',JSON.stringify([...QSEEN].slice(-80)));return q}
function speech(iss,title,cb){const q=pickQ(iss);const who=SORAN[Math.floor(Math.random()*SORAN.length)];const ans=[[q[1],1.3,'good'],[q[2],1.0,'meh'],[q[3],.7,'bad']].sort(()=>Math.random()-.5);
 let done=false,tm=null;const T=12;
 modal(`<div class="studio" style="padding:10px"><div class="cap">${title}</div><div class="who">🙋 ${esc(who)} soruyor:</div><div class="q">${esc(q[0])}</div><div class="tm"><i id="tmI"></i></div></div>
 ${ans.map((a,j)=>`<button class="opt" data-a="ans" data-v="${j}"><b style="font-family:var(--bf);font-size:14px;font-weight:700">${esc(a[0])}</b></button>`).join('')}`,{x:false});
 const el=$('#tmI');if(el){el.style.transition=`width ${T}s linear`;requestAnimationFrame(()=>el.style.width='0%')}
 const fin=(j)=>{if(done)return;done=true;clearTimeout(tm);const a=j==null?[null,.8,'late']:ans[j];
  document.querySelectorAll('.opt').forEach((b,x)=>{b.disabled=true;if(x===j)b.classList.add(a[2]==='late'?'bad':a[2]);if(ans[x][2]==='good')b.classList.add('good')});
  const msg=a[2]==='good'?'👏 Meydan coştu! Etki ×1,3':a[2]==='meh'?'😐 Kalabalık kararsız kaldı. Etki ×1,0':a[2]==='bad'?'😠 Yuhalandın! Etki ×0,7':'⏰ Geç kaldın, kalabalık dağılıyor. Etki ×0,8';
  if(a[2]==='good')SFX.cheer();else if(a[2]==='bad'||a[2]==='late')SFX.boo();else SFX.pop();
  const p=document.createElement('p');p.style.cssText='text-align:center;font-weight:900;font-size:16px;margin-top:12px';p.textContent=msg;$('.md').appendChild(p);
  setTimeout(()=>{mclose();cb(a[1])},1300)};
 window._ans=fin;tm=setTimeout(()=>fin(null),T*1000)}

/* ---------- olay ---------- */
function eventModal(ev,after){const E=EVI[ev.id];if(!E){after&&after();return}SFX.alert();
 modal(`<div class="hero" style="--c:#ff4d5e">${E.e}</div><div class="cap">Son dakika · karar ver</div><h2>${esc(E.t)}</h2><p>${esc(E.d(ev,G))}</p>
 ${E.o.map((o,j)=>{const can=!o.c||meC().money>=o.c;return `<button class="opt" data-a="evPick" data-v="${j}" ${can?'':'disabled'}><b>${esc(o.l)}</b><small>${esc(o.s)}${can?'':' · paran yetmiyor'}</small></button>`}).join('')}`,{x:false,onClose:after})}

/* ---------- kartlar ---------- */
function cardsModal(){const c=meC();
 modal(`<h2>🃏 Kampanya kartların</h2><p class="sm">Her hafta 1 kart oynayabilirsin. Her hafta sonunda yeni kart gelir (en fazla 5).</p>
 <div class="cards">${c.hand.map(id=>{const d=CI[id];return `<button class="card ${DR.card&&DR.card.id===id?'on':''}" data-a="pickCard" data-v="${id}" style="--c:${d.c}"><span class="ct">${d.tg?'rakibe':d.now?'hemen':'hafta sonu'}</span><span class="ce">${d.e}</span><b>${d.ad}</b><span>${d.d}</span></button>`}).join('')||'<p class="mut">Elinde kart yok.</p>'}</div>
 ${DR.card?`<button class="bt ghost w" style="margin-top:10px" data-a="unCard">Kartı geri al</button>`:''}`)}
function pickTarget(id){const others=G.C.map((c,k)=>k).filter(k=>k!==ME&&!G.C[k].out);const n=natShares(G);
 modal(`<h2>${CI[id].e} ${CI[id].ad}</h2><p>Hangi rakibe?</p>${others.map(k=>`<button class="opt" data-a="cardTgt" data-v="${id}|${k}"><b>${PI[G.C[k].p].e} ${esc(G.C[k].n)}</b><small>${PI[G.C[k].p].ad} · ${pc(n[k])}${secOf(G.C[k])?` · 🛡️ koruma %${Math.round(secOf(G.C[k])*100)}`:''}</small></button>`).join('')}`)}

/* ---------- kampanya merkezi ---------- */
let HQT='g';
function garageSvg(c,ups){const f={...c,up:{...c.up}};(ups||[]).forEach(u=>f.up[u]=1);const cv=convoySide(f,385,124,1.05,false,300);
 return `<div class="garage"><svg viewBox="0 0 400 140"><defs><linearGradient id="gGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2440"/><stop offset="1" stop-color="#0d1222"/></linearGradient></defs><rect width="400" height="140" fill="url(#gGr)"/>${[0,1,2,3,4,5,6,7].map(j=>`<rect x="${j*52}" y="10" width="44" height="70" rx="3" fill="#ffffff08" stroke="#ffffff10"/>`).join('')}<rect y="118" width="400" height="22" fill="#2a3042"/><path d="M0 118 H400" stroke="#e8b94a55"/>${cv.svg}${hasU(f,'heli')?'<text x="40" y="52" font-size="26">🚁</text>':''}${hasU(f,'ucak')?'<text x="90" y="46" font-size="26">✈️</text>':''}<text x="10" y="134" font-size="9" fill="#cfd6e4">Konvoyun · ${fleet(f).length} araç${hasU(f,'heli')?' + helikopter':''}${hasU(f,'ucak')?' + jet':''}</text></svg></div>`}
function hqModal(tab){if(tab)HQT=tab;const c=meC(),sp=curSim();const bk=vUpkeep({...c,up:{...c.up,...Object.fromEntries(DR.ups.map(u=>[u,1]))}});
 const tabs=`<div class="seg2"><button class="bt ${HQT==='g'?'gold':'ghost'}" data-a="hqT" data-v="g">🚌 Garaj</button><button class="bt ${HQT==='r'?'gold':'ghost'}" data-a="hqT" data-v="r">📺 Reklam</button></div>`;
 if(HQT==='r'){modal(`<h2>🏛️ Kampanya merkezi</h2>${tabs}<p class="xs mut">Bir bölgedeki bütün illerde oy artırır, zaman harcamaz. Haftada en fazla 2.</p>
 ${REGS.map((r,ri)=>{const on=DR.ads.includes(ri);return `<button class="opt ${on?'good':''}" data-a="togAd" data-v="${ri}" ${!on&&(DR.ads.length>=2||sp.money<adCost(ri))?'disabled':''}><b>${on?'✓ ':''}${r.ad}</b><small>${r.i.length} il · ${TLs(adCost(ri))}</small></button>`}).join('')}`);return}
 modal(`<h2>🏛️ Kampanya merkezi</h2>${tabs}${garageSvg(c,DR.ups)}<p class="xs mut">Aldığın araçlar kalıcıdır, konvoyunda ve canlı kamerada görünür. Her aracın haftalık bakımı var${bk?` (şu an haftada ${TLs(bk)})`:''}.</p>
 ${UPG.map(u=>{const own=hasU(c,u.id),on=DR.ups.includes(u.id);return `<button class="opt ${on||own?'good':''}" data-a="togUp" data-v="${u.id}" ${own||(!on&&sp.money<u.p)?'disabled':''}><b>${u.e} ${u.ad}${own?' · <span class="own">garajda</span>':on?' · alınacak':''}</b><small>${u.d}<br>${TLs(u.p)} · bakım haftada ${TLs(u.bk)}</small></button>`}).join('')}`)}
let SABP=null;
function sabModal(){const c=meC(),sp=curSim();
 const cur=DR.sab?`<div class="note" style="border-color:#ff4d5e">${SBI[DR.sab.id].e} <b>${SBI[DR.sab.id].ad}</b> → ${esc(G.C[DR.sab.tgt].n)} bu hafta uygulanacak.</div><button class="bt ghost w" data-a="unSab" style="margin-bottom:10px">Sabotajı iptal et</button>`:'';
 modal(`<h2>🕵️ Sabotaj merkezi</h2><p class="sm">Haftada bir hamle. Rakibin planını bilmeden yaparsın; korumaları olan rakip ekibini dağıtabilir. Botlar da sana sabotaj yapar: koruma aracı, polis eskortu ve sinyal kesici seni korur.</p>${cur}
 <div class="sabt">${SAB.map(x=>`<button class="card" style="--c:#ff4d5e" data-a="sabPick" data-v="${x.id}" ${sp.money+(DR.sab?SBI[DR.sab.id].p:0)<x.p?'disabled':''}><span class="ct">${TLs(x.p)}</span><span class="ce">${x.e}</span><b>${x.ad}</b><span>${x.d}</span></button>`).join('')}</div>`)}
function sabTarget(id){const x=SBI[id];const others=G.C.map((c,k)=>k).filter(k=>k!==ME&&!G.C[k].out);const n=natShares(G);
 modal(`<h2>${x.e} ${x.ad}</h2><p class="sm">Hangi rakibe? Şu an nerede olduklarını ve korumalarını görebilirsin.</p>${others.map(k=>{const r=G.C[k],sc=secOf(r);return `<button class="opt" data-a="sabTgt" data-v="${id}|${k}"><b>${PI[r.p].e} ${esc(r.n)} · ${pc(n[k])}</b><small>📍 ${esc(PROV[r.at].ad)} · ${sc?`🛡️ koruma %${Math.round(sc*100)}`:'korumasız'}${hasU(r,'jammer')&&(id==='yol'||id==='ihbar')?' · 📡 sinyal kesici (gecikme yarıya)':''} · başarı şansı %${Math.round((1-sc)*(id==='kara'?.75:1)*100)}</small></button>`}).join('')}<button class="bt ghost w" data-a="sab">‹ Geri</button>`)}

/* ---------- haftayı bitir ---------- */
function endWeek(){if(BUSY)return;if(G.mode==='mp'&&G.plans[ME]&&G.plans[ME].ok){toast('Diğer oyuncular bekleniyor');return}
 const sp=curSim();if(sp.cap-sp.used>=2&&!DR._warned){DR._warned=1;modal(`<h2>Daha ${sp.cap-sp.used} dilimin var</h2><p>Bu haftanın zamanını bitirmedin. Kullanılmayan zaman boşa gider.</p><button class="bt gold w" data-a="endWeek2">Yine de bitir</button><button class="bt ghost w" style="margin-top:8px" data-a="mclose">Plana dön</button>`);return}
 endWeek2()}
function endWeek2(){mclose();if(isDebate(G)&&DR.deb==null){debate(sc=>{DR.deb=sc;submit()});return}submit()}
function submit(){closeCity();const plan={steps:DR.steps,ups:DR.ups,ads:DR.ads,card:DR.card,ev:DR.ev,deb:DR.deb,sab:DR.sab||null,ok:1};
 if(G.mode==='mp'){mpSubmit(plan);return}
 BUSY=true;const before=G.sh.map(r=>[...r]);G.plans[ME]=plan;resolveWeek(G);saveSolo();runReplay(before)}
function runReplay(before){BUSY=true;SFX.go();$('#plan').classList.remove('on');$('#board').classList.remove('on');$('#hud').classList.remove('on');closeCity();
 document.getElementById('gRoute').innerHTML='';
 G.C.forEach((c,k)=>{});const after=G.sh.map(r=>[...r]);
 const fitAll=()=>{const r=mapEl().getBoundingClientRect();VB.w=r.width<r.height?760:1060;VB.h=VB.w*r.height/r.width;VB.x=500-VB.w/2;VB.y=212-VB.h/2+VB.h*.05;applyVB()};fitAll();
 playReplay(G.log,before,after,()=>{BUSY=false;['#plan','#board','#hud'].forEach(s=>$(s).classList.add('on'));drawCars();drawBureaus();SEEN_WK=G.wk;reportModal(()=>{centerOn(meC().at,480);beginWeek()})})}

/* ---------- hafta raporu ---------- */
function sabLines(){const L=(G.log&&G.log.sab||[]).filter(r=>r.k===ME||r.t===ME);if(!L.length)return '';const why=r=>r.why==='siki'?'sıkı güvenlik boşa çıkardı':r.why==='sec'?'korumalar engelledi':r.why==='yakalandi'?'yakalandı, geri tepti':'';
 return `<div class="cap" style="margin-top:10px">🕵️ Sabotajlar</div>${L.map(r=>{const x=SBI[r.id];return r.t===ME?`<div class="note" style="border-color:${r.ok?'#ff4d5e':'#3fe08a'}">${x.e} <b>${esc(G.C[r.k].n)}</b> sana ${x.ad.toLowerCase()} yaptı: ${r.ok?'<b class="red">başarılı oldu</b>':`<b class="grn">${why(r)}</b>`}</div>`:`<div class="note">${x.e} Senin ${x.ad.toLowerCase()} → ${esc(G.C[r.t].n)}: ${r.ok?'<b class="grn">başarılı</b>':`<b class="red">${why(r)}</b>`}</div>`}).join('')}`}
function reportModal(after){const R=G.rep;if(!R){after();return}const n0=R.n0,n1=R.n1;const ord=G.C.map((c,k)=>k).filter(k=>!G.C[k].out||G.phase==='final').sort((a,b)=>n1[b]-n1[a]);const d=n1[ME]-n0[ME];const c=meC();
 const nw=R.news||[];const h=nw[0]||{h:'Kampanya kızışıyor',s:''};
 const myEv=G.log.evs.filter(e=>e.k===ME&&e.ty==='act');const myG=myEv.reduce((a,e)=>a+(e.g||0)*VOT[e.i],0)/TOTV;
 const flipsMe=R.flips.filter(f=>f.to===ME).length,lostMe=R.flips.filter(f=>f.from===ME).length;
 modal(`<div class="paper"><div class="mh">BAŞKANLIK POSTASI</div><div class="dt"><span>HAFTA ${R.wk}</span><span>${G.phase==='final'||G.phase==='night1'?'SANDIK GÜNÜ':'SEÇİME '+(G.W-R.wk)+' HAFTA'}</span></div>
 <div class="hl">${esc(h.h)}</div><div class="sb">${esc(h.s)}</div>${nw.slice(1,3).map(x=>`<div class="sb" style="margin-top:6px;border-top:1px solid #0003;padding-top:6px"><b>${esc(x.h)}</b> ${esc(x.s)}</div>`).join('')}</div>
 <div class="cap">Genel anket</div><div class="rk">${ord.map((k,j)=>{const dd=n1[k]-n0[k];return `<div class="rkr ${k===ME?'me':''}"><span class="o">${j+1}</span><span class="e" style="--c:${col(k)}">${PI[G.C[k].p].e}</span><span class="grow">${esc(G.C[k].n)}<div class="xs mut">${PI[G.C[k].p].ad}</div></span><span class="d ${dd>=0?'grn':'red'}">${pp(dd)}</span><span class="v">${pc(n1[k])}</span></div>`}).join('')}</div>
 <div class="kg"><div><b class="${d>=0?'grn':'red'}">${pp(d)}</b><span>bu hafta</span></div><div><b>${flipsMe}${lostMe?`<span class="red" style="font-size:13px"> −${lostMe}</span>`:''}</b><span>kazanılan il</span></div><div><b class="gold">+${TLs(c.aid||0)}</b><span>hazine yardımı</span></div></div>
 ${sabLines()}<button class="bt gold big w" data-a="mclose">${G.phase==='final'||G.phase==='night1'?'🗳️ Sandıklar açılıyor':G.phase==='tur2'?'2. tur haftasına geç ▶':'Hafta '+G.wk+' ▶'}</button>`,{x:false,onClose:after});
 if(d>0)SFX.fanfare();else SFX.pop()}

/* ---------- tartışma ---------- */
function debate(cb){const act=G.C.map((c,k)=>k).filter(k=>!G.C[k].out);const qs=[pickQ(PISS[meC().at][0]),SORUG[Math.floor(Math.random()*SORUG.length)],pickQ(ISS[Math.floor(Math.random()*ISS.length)])];let qi=0,score=0;
 const pods=()=>`<div class="pods">${act.map(k=>`<div class="pod ${k===ME?'me':''}"><em style="--c:${col(k)}">${PI[G.C[k].p].e}</em><span>${esc(G.C[k].n.split(' ')[0])}</span></div>`).join('')}</div>`;
 const intro=()=>{SFX.alert();modal(`<div class="studio"><span class="lt">● CANLI</span><div style="text-align:center;margin-top:10px" class="cap">Büyük seçim tartışması</div>${pods()}</div><h2>📺 Stüdyo hazır!</h2><p>Sunucu sana 3 soru soracak. Her soruya 10 saniyede cevap ver. İyi cevaplar bütün Türkiye'de oy getirir, kötü cevaplar oy kaybettirir.</p><button class="bt gold big w" data-a="debGo">Yayına çık 🎙️</button>`,{x:false});window._debGo=ask};
 const ask=()=>{if(qi>=3){result();return}const q=qs[qi];const ans=[[q[1],1],[q[2],0],[q[3],-1]].sort(()=>Math.random()-.5);let done=false;
  modal(`<div class="studio"><span class="lt">● CANLI</span><div style="text-align:center;margin-top:8px" class="cap">Soru ${qi+1}/3</div>${pods()}</div><div class="who">🎙️ Sunucu soruyor:</div><div class="q">${esc(q[0])}</div><div class="tm"><i id="tmI"></i></div>
  ${ans.map((a,j)=>`<button class="opt" data-a="dans" data-v="${j}"><b style="font-family:var(--bf);font-size:14px;font-weight:700">${esc(a[0])}</b></button>`).join('')}`,{x:false});
  const el=$('#tmI');if(el){el.style.transition='width 10s linear';requestAnimationFrame(()=>el.style.width='0%')}
  const tm=setTimeout(()=>fin(null),10000);
  const fin=j=>{if(done)return;done=true;clearTimeout(tm);const v=j==null?-1:ans[j][1];score+=v;document.querySelectorAll('.opt').forEach((b,x)=>{b.disabled=true;if(ans[x][1]===1)b.classList.add('good');else if(x===j)b.classList.add(v<0?'bad':'meh')});if(v>0)SFX.cheer();else if(v<0)SFX.boo();else SFX.pop();setTimeout(()=>{qi++;ask()},1200)};window._dans=fin};
 const result=()=>{const t=score>=2?'Tartışmanın yıldızı sendin!':score>=1?'İyi bir performanstı.':score===0?'Ne iyi ne kötü.':'Zor bir geceydi…';
  modal(`<div class="hero" style="--c:${score>0?'#3fe08a':'#ff4d5e'}">${score>=2?'🏆':score>0?'👍':score===0?'😐':'😬'}</div><h2>${t}</h2><p>Puanın: <b>${score>0?'+':''}${score}</b>. Etkisi hafta sonunda bütün illere yansıyacak.</p><button class="bt gold big w" data-a="mclose">Devam</button>`,{x:false,onClose:()=>cb(score)})};
 intro()}

/* ---------- seçim gecesi ---------- */
function electionNight(){BUSY=true;{const o=$('#ov');o.classList.remove('on');o.innerHTML='';ovCb=null}['#hud','#board','#plan','#city'].forEach(s=>$(s).classList.remove('on'));const f=G.fin;const only=G.r2?G.r2.fin:null;
 const cand=G.C.map((c,k)=>k).filter(k=>!only||only.includes(k));
 let el=document.getElementById('night');if(!el){el=document.createElement('div');el.id='night';document.body.appendChild(el)}
 el.innerHTML=`<div class="nhead"><div class="k">● CANLI · SEÇİM GECESİ</div><h2>${G.r2?'2. tur sonuçları':'Sandıklar açılıyor'}</h2><div class="ncount" id="ncnt">Açılan sandık: %0</div></div>
 <svg class="nmap" viewBox="0 0 1000 424">${PROV.map((p,i)=>`<path id="np${i}" d="${p.p}"/>`).join('')}</svg>
 <div class="nbars">${cand.map(k=>`<div class="nb ${k===ME?'me':''}" id="nb${k}"><span class="e" style="--c:${col(k)}">${PI[G.C[k].p].e}</span><span class="n">${esc(G.C[k].n)}</span><span class="br"><i style="width:0%;background:${col(k)}"></i></span><span class="v">%0</span></div>`).join('')}</div><div id="nres"></div>`;
 const ord=PROV.map((p,i)=>i).sort((a,b)=>PROV[b].x-PROV[a].x+(Math.random()-.5)*120);const acc=G.C.map(()=>0);let tot=0,j=0;SFX.drum();
 const step=()=>{for(let n=0;n<3&&j<ord.length;n++,j++){const i=ord[j];const s=G.sh[i];let sum=0;cand.forEach(k=>sum+=s[k]);cand.forEach(k=>acc[k]+=s[k]/sum*VOT[i]);tot+=VOT[i];const w=f.won[i];const pe=document.getElementById('np'+i);if(pe){pe.style.fill=col(w);pe.classList.add('pop')}}
  cand.forEach(k=>{const r=document.getElementById('nb'+k);const v=acc[k]/tot;r.querySelector('i').style.width=(v*100)+'%';r.querySelector('.v').textContent=pc(v)});
  document.getElementById('ncnt').textContent=`Açılan sandık: %${Math.round(tot/TOTV*100)}`;SFX.tick();
  if(j<ord.length)setTimeout(step,170);else done()};
 const done=()=>{const w=f.order[0],ws=f.sh[w];const box=document.getElementById('nres');
  if(G.phase==='night1'){const a=f.order[0],b=f.order[1];SFX.alert();box.innerHTML=`<div class="winner pn"><div class="crown">⚖️</div><h2>Kimse %50'yi geçemedi!</h2><p>Seçim <b>2. tura</b> kaldı: <b style="color:${col(a)}">${esc(G.C[a].n)}</b> ile <b style="color:${col(b)}">${esc(G.C[b].n)}</b> son bir hafta kapışacak.${!f.order.slice(0,2).includes(ME)?' Sen elendin ama yarışı izleyebilirsin.':''}</p><button class="bt gold big w" data-a="toR2">2. tur başlasın ▶</button></div>`}
  else{const me=w===ME;if(me){SFX.win();confetti(140)}else SFX.lose();const rank=f.order.indexOf(ME)+1;const ms=f.sh[ME]||natShares(G)[ME];const grade=me?'A+':rank===2?(ms>.4?'A':'B'):rank===3?'C':'D';const st=meC().st;
   box.innerHTML=`<div class="winner pn"><div class="crown">${me?'👑':'🏛️'}</div><div class="cap">Yeni cumhurbaşkanı</div><h2>${esc(G.C[w].n)}</h2><p>${PI[G.C[w].p].e} ${PI[G.C[w].p].ad} · ${pc(ws)} oy</p>
   <div class="cap" style="margin-top:12px">Senin karnen</div><div class="grade">${grade}</div><p>${me?'Tebrikler Sayın Cumhurbaşkanı! Ülkenin yeni lideri sensin.':rank===2?'Kıl payı kaçtı. Bir dahaki sefere!':'Halk bu sefer başka dedi.'}</p>
   <div class="kg"><div><b>${st.mit}</b><span>miting</span></div><div><b>${fmt(st.km)}</b><span>km yol</span></div><div><b>${f.won.filter(x=>x===ME).length}</b><span>kazanılan il</span></div><div><b>${st.clash}</b><span>kapışma zaferi</span></div><div><b>${st.good}</b><span>alkışlı konuşma</span></div><div><b>${st.cards}</b><span>oynanan kart</span></div></div>
   <button class="bt gold big w" data-a="${G.mode==='mp'?'mpAgain':'again'}">Yeni kampanya</button><button class="bt ghost w" style="margin-top:8px" data-a="toTitleN">Ana menü</button></div>`}
  box.scrollIntoView({behavior:'smooth',block:'end'})};
 setTimeout(step,900)}

/* ---------- yardım ---------- */
const HELP=[['🗺️','Türkiye senin sahan','Her tur bir kampanya haftası. Haftada 14 zaman dilimin var. Haritada bir ile dokun, konvoyunla gerçek yollardan oraya git.'],
 ['📣','Miting, sohbet, bağış','İle varınca miting yap (2 dilim). Önce sohbet edersen ilin sıcak gündemini (🔥) öğrenirsin, o konuda miting çok daha etkili. Para azalınca bağış yemeği ver.'],
 ['🎤','Kalabalığa cevap ver','Her mitingde halktan biri soru sorar. İyi cevap mitingi güçlendirir, kötü cevap yuhalatır. Rüzgârın (🔥) iyi konuşmalarla artar.'],
 ['🃏','Kartlar, garaj, reklam','Her hafta 1 kart oynayabilirsin. 🚌 düğmesi kampanya merkezini açar: garajdan otobüs, ses tırı, basın aracı, koruma, polis eskortu, helikopter, özel jet al; bölgesel TV reklamı ver.'],
 ['🕵️','Sabotaj','🕵️ düğmesinden haftada bir hamle yap: rakibin yolunu kes, sahte ihbarla çevirmeye takılsın, mitingini baskınla yuhalat ya da karalama yap. Botlar da sana yapar, korumaların seni korur.'],
 ['▶','Hafta canlı oynanır','"Haftayı bitir" deyince bütün adayların konvoyu aynı anda yola çıkar. Alttaki canlı kamerada konvoyunu izlersin, dokunursan rakiplere geçer. Aynı gün aynı ilde miting yapan adaylar meydan kapışmasına girer!'],
 ['🗳️','Sandık günü','Kampanyanın ortasında ve sonunda canlı yayın tartışması var. Son haftadan sonra sandıklar açılır. %50\'yi geçen yoksa en güçlü iki aday 2. tura kalır.']];
function helpModal(first){let i=0;const show=()=>{const h=HELP[i];modal(`<div class="hero">${h[0]}</div><div class="cap">Nasıl oynanır · ${i+1}/${HELP.length}</div><h2>${h[1]}</h2><p>${h[2]}</p><div class="row" style="margin-top:14px"><button class="bt ghost grow" data-a="mclose">${first?'Atla':'Kapat'}</button><button class="bt gold grow" data-a="helpN">${i<HELP.length-1?'İleri ›':'Başla!'}</button></div>`,{x:false,onClose:()=>LS.set('bsk8_help','1')})};window._helpN=()=>{i++;if(i>=HELP.length){mclose();return}show()};show()}

/* ---------- menü ---------- */
function menuModal(){modal(`<h2>☰ Menü</h2>
 <button class="opt" data-a="sndT"><b>${SND.on?'🔊 Ses açık':'🔇 Ses kapalı'}</b><small>Dokun: değiştir</small></button>
 <button class="opt" data-a="fxT"><b>${document.body.classList.contains('lowfx')?'🐢 Düşük grafik':'✨ Yüksek grafik'}</b><small>Telefon ısınıyorsa düşük grafiğe al</small></button>
 <button class="opt" data-a="help"><b>❔ Nasıl oynanır</b></button>
 ${G.mode==='mp'?`<button class="opt" data-a="chat"><b>💬 Sohbet</b><small>Oda ${esc(MP&&MP.code)}</small></button><button class="opt" data-a="mpLeave"><b>🚪 Odadan çık</b><small>Oda silinmez, sonra kodla dönebilirsin</small></button>`:`<button class="opt" data-a="toTitleS"><b>💾 Kaydet ve ana menüye dön</b><small>Kampanya kaldığı yerden devam eder</small></button>`}`)}

/* ---------- tıklamalar ---------- */
const A={
 mclose,closeCity,
 cont:()=>{SFX.click();const g=loadSolo();if(!g){toast('Kayıt bulunamadı');return}G=g;ME=G.C.findIndex(c=>c.h);enterGame()},
 newSolo:()=>{SFX.click();setupScreen(null)},
 toTitle:()=>{SFX.click();titleScreen()},
 toTitleS:()=>{saveSolo();mclose();titleScreen()},
 toTitleN:()=>{const n=document.getElementById('night');if(n)n.remove();BUSY=false;if(G.mode==='mp')mpLeave(true);G=null;titleScreen()},
 help:()=>{SFX.click();helpModal(false)},
 helpN:()=>window._helpN&&window._helpN(),
 sndT:()=>{SND.on=!SND.on;LS.set('bsk8_snd',SND.on?'1':'0');if(SND.on)SFX.click();if($('#title').classList.contains('on')&&!$('#title .setup'))titleScreen();else if($('#ov').classList.contains('on'))menuModal()},
 fxT:()=>{document.body.classList.toggle('lowfx');LS.set('bsk8_low',document.body.classList.contains('lowfx')?'1':'0');menuModal()},
 pickP:(v)=>{SU.p=v;SFX.click();document.querySelectorAll('.pty').forEach(b=>b.classList.toggle('on',b.dataset.v===v));const g=$('#goB');if(g)g.disabled=false},
 pickD:(v)=>{SU.diff=v;document.querySelectorAll('#dfS button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));SFX.click()},
 pickW:(v)=>{SU.W=+v;document.querySelectorAll('#wS button').forEach(b=>b.classList.toggle('on',+b.dataset.v===+v));SFX.click()},
 startSolo:()=>{readSetup();SFX.go();G=newGame({humans:[{n:SU.nm,p:SU.p,city:SU.city}],diff:SU.diff,W:SU.W,seed:Math.floor(Math.random()*1e9)});ME=0;saveSolo();enterGame()},
 again:()=>{const n=document.getElementById('night');if(n)n.remove();BUSY=false;G=null;LS.set(SAVE,'');setupScreen(null);$('#title').classList.add('on')},
 menu:()=>{SFX.click();menuModal()},
 cards:()=>{SFX.click();cardsModal()},
 hq:()=>{SFX.click();hqModal()},
 hqT:(v)=>{SFX.click();hqModal(v)},
 sab:()=>{SFX.click();sabModal()},
 sabPick:(v)=>{SFX.click();sabTarget(v)},
 sabTgt:(v)=>{const[id,k]=v.split('|');const t={...DR,sab:{id,tgt:+k}};if(!simPlan(G,ME,t).ok){toast('Para yetmiyor','bad');return}DR.sab={id,tgt:+k};SFX.coin();mclose();refresh();toast(`${SBI[id].e} ${SBI[id].ad} → ${G.C[+k].n}`,'good')},
 unSab:()=>{DR.sab=null;SFX.click();sabModal();refresh()},
 pickCard:(id)=>{if(DR.card&&DR.card.id===id){DR.card=null;cardsModal();refresh();return}const d=CI[id];if(d.tg){pickTarget(id);return}const t={...DR,card:{id,tgt:null}};if(id==='seferber'||id==='bagisci'||simPlan(G,ME,t).ok){DR.card={id,tgt:null};SFX.coin();mclose();refresh();toast(`${d.e} ${d.ad} oynanacak`,'good')}},
 cardTgt:(v)=>{const[id,k]=v.split('|');DR.card={id,tgt:+k};SFX.coin();mclose();refresh();toast(`${CI[id].e} ${CI[id].ad} → ${G.C[+k].n}`,'good')},
 unCard:()=>{const t={...DR,card:null};if(!simPlan(G,ME,t).ok){toast('Önce bu kartla eklediğin adımları geri al','bad');return}DR.card=null;mclose();refresh()},
 togAd:(v)=>{v=+v;const i=DR.ads.indexOf(v);if(i>=0)DR.ads.splice(i,1);else{const t={...DR,ads:[...DR.ads,v]};if(!simPlan(G,ME,t).ok){toast('Para yetmiyor','bad');return}DR.ads.push(v);SFX.coin()}hqModal('r');refresh()},
 togUp:(v)=>{const i=DR.ups.indexOf(v);if(i>=0){const t={...DR,ups:DR.ups.filter(x=>x!==v)};if(!simPlan(G,ME,t).ok){toast('Önce bu yükseltmeyle eklenen adımları geri al','bad');return}DR.ups.splice(i,1)}else{const t={...DR,ups:[...DR.ups,v]};if(!simPlan(G,ME,t).ok){toast('Para yetmiyor','bad');return}DR.ups.push(v);SFX.coin()}hqModal();refresh()},
 undo:()=>{SFX.click();if(DR.steps.length)DR.steps.pop();else if(DR.card)DR.card=null;else if(DR.ads.length)DR.ads.pop();else if(DR.ups.length)DR.ups.pop();else if(DR.sab)DR.sab=null;refresh();if(SEL!=null)renderCity(SEL,curSim())},
 goTo:(v)=>goTo(+v),
 doAct:(v)=>doAct(v),
 doMit:()=>{SFX.click();doMit()},
 mitIss:(v)=>{const sp=curSim();const iss=PISS[sp.at][+v];mclose();speech(iss,`${loc(PROV[sp.at].ad)} miting · ${ISSE[iss]} ${iss}`,q=>{if(addStep({t:'act',a:'miting',iss:+v,q})){const p=PROV[sp.at];floatText(p.x,p.y,'📣','#ffd977')}})},
 ans:(v)=>window._ans&&window._ans(+v),
 dans:(v)=>window._dans&&window._dans(+v),
 debGo:()=>window._debGo&&window._debGo(),
 evPick:(v)=>{DR.ev=+v;const o=evOpt(G,ME,+v);if(o&&o.rv)DR.rv=1;SFX.click();mclose();refresh();if(o&&o.rv)toast('📋 En büyük 12 ilin sıcak gündemi artık görünüyor','good')},
 endWeek:()=>{SFX.click();endWeek()},
 endWeek2:()=>endWeek2(),
 money:()=>{const c=meC(),sp=curSim();modal(`<h2>💰 Kasa</h2><p>Şu an: <b class="gold">${TLs(c.money)}</b>. Bu haftanın planından sonra: <b>${TLs(sp.money)}</b>.</p><p class="sm">Her hafta sonunda hazine yardımı gelir: genel oyun ne kadar yüksekse o kadar çok (geçen hafta ${TLs(c.aid||0)}). Her seçim bürosu haftada 40 bin ₺ gider. Garajdaki araçların bakımı haftada ${TLs(vUpkeep(c))}. Bağış yemekleriyle de para toplarsın.</p>`)},
 toR2:()=>{if(G.mode==='mp'){mpRound2();return}const fin=G.fin.order.slice(0,2);if(!fin.includes(ME)){modal(`<h2>🤝 2. turda kimi destekliyorsun?</h2><p class="sm">Elendin ama sözün geçiyor. Seçmenlerinin çoğu desteklediğin adaya gider.</p>${fin.map(k=>`<button class="opt" data-a="r2End" data-v="${k}"><b>${PI[G.C[k].p].e} ${esc(G.C[k].n)}</b><small>${PI[G.C[k].p].ad} · ilk turda ${pc(G.fin.sh[k])}</small></button>`).join('')}<button class="opt" data-a="r2End" data-v="-1"><b>😶 Tarafsız kal</b><small>Seçmenlerin kendi bildiğini yapar</small></button>`,{x:false});return}A.r2End(null)},
 r2End:(v)=>{mclose();const n=document.getElementById('night');const ch=v==null?null:{[ME]:+v};startRound2(G,ch);saveSolo();if(n)n.remove();BUSY=false;['#hud','#board','#plan'].forEach(s=>$(s).classList.add('on'));SEEN_WK=G.wk;if(G.C[ME].out){spectate();return}beginWeek()},
 ...(typeof MPA!=='undefined'?MPA:{})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(f){e.preventDefault();f(b.dataset.v,b)}});
function spectate(){/* elenen oyuncu: botlar gibi otomatik geçer */const before=G.sh.map(r=>[...r]);resolveWeek(G);saveSolo();runReplay(before)}

/* ---------- başlat ---------- */
function boot(){if(LS.get('bsk8_low')==='1')document.body.classList.add('lowfx');buildMap();colorMapIdle();titleScreen();if(typeof mpBoot==='function')mpBoot()}
function colorMapIdle(){PROV.forEach((p,i)=>{const el=document.getElementById('pv'+i);if(el)el.setAttribute('fill',mixC('#1c2645',PARTIES[(hsh(p.id)>>>3)%PARTIES.length].col,.3))})}
addEventListener('load',boot);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSolo()});
