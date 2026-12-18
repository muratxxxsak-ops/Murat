/* ===== Başkanlık Yolu 8 — ses ve çevrimiçi oyun ===== */
/* ---------- ses: dosyasız, tarayıcıda üretilir ---------- */
const SND={on:(()=>{try{return localStorage.getItem('bsk8_snd')!=='0'}catch(e){return true}})(),ctx:null};
function AC(){if(!SND.on)return null;try{if(!SND.ctx)SND.ctx=new (window.AudioContext||window.webkitAudioContext)();if(SND.ctx.state==='suspended')SND.ctx.resume();return SND.ctx}catch(e){return null}}
function tone(f,d,type,v,delay,slide){const c=AC();if(!c)return;try{const t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.12,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
function noise(d,v,fq,delay,q){const c=AC();if(!c)return;try{const t=c.currentTime+(delay||0),n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fq||1200;f.Q.value=q||.7;const g=c.createGain();g.gain.value=v||.15;s.connect(f);f.connect(g);g.connect(c.destination);s.start(t)}catch(e){}}
const SFX={
 click:()=>tone(880,.05,'triangle',.05),
 tick:()=>tone(1400,.03,'square',.02),
 pop:()=>{tone(520,.09,'sine',.09);tone(780,.08,'sine',.06,.05)},
 coin:()=>{tone(988,.08,'square',.05);tone(1319,.18,'square',.05,.07)},
 whoosh:()=>{noise(.35,.1,700,0,.5);tone(220,.3,'sine',.04,0,90)},
 err:()=>tone(160,.18,'sawtooth',.06),
 alert:()=>{tone(740,.12,'square',.06);tone(740,.12,'square',.06,.18)},
 go:()=>{[392,523,659,784].forEach((f,i)=>tone(f,.16,'triangle',.07,i*.08))},
 cheer:()=>{noise(1.1,.16,1800,0,.4);noise(.9,.1,900,.1,.5);[0,.15,.3].forEach(d=>noise(.05,.12,3000,d+.2,2))},
 boo:()=>{tone(150,.7,'sawtooth',.05,0,110);noise(.7,.08,400,0,.6)},
 clash:()=>{noise(.25,.2,500,0,1);tone(110,.3,'square',.07)},
 fanfare:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.08,i*.11))},
 drum:()=>{for(let i=0;i<10;i++)tone(80,.12,'sine',.18,i*.12,50)},
 win:()=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.3,'triangle',.09,i*.14));setTimeout(()=>SFX.cheer(),300)},
 lose:()=>{[392,349,311,262].forEach((f,i)=>tone(f,.35,'sine',.08,i*.22))}};
document.addEventListener('pointerdown',()=>{if(SND.on)AC()},{once:true});

/* ---------- çevrimiçi ---------- */
const FBC={"apiKey":"AIzaSyBEaB74Iv2Lm7Krw1iKvPl5FYR3UMVN2Gg","authDomain":"paket-yolu.firebaseapp.com","projectId":"paket-yolu","storageBucket":"paket-yolu.firebasestorage.app","messagingSenderId":"1061081337571","appId":"1:1061081337571:web:4f3accbef7c525b8d5bfd6"};
const FBSDK='https://www.gstatic.com/firebasejs/10.12.2/';
const MOCK=/[?&]mock/.test(location.search);
let FDB=null,FU=null,FBL=null,MP=null,roomUnsub=null,chatUnsub=null,presIv=null,CHAT=[],chatSeen=0,waitT0=0;
function loadFB(){if(FBL)return FBL;if(MOCK){FBL=Promise.resolve(mockFB());return FBL}
 FBL=new Promise((ok,no)=>{const L=['firebase-app','firebase-auth','firebase-firestore'];let i=0;const nx=()=>{if(i>=L.length){try{if(!firebase.apps.length)firebase.initializeApp(FBC);FDB=firebase.firestore();ok()}catch(e){no(e)}return}const s=document.createElement('script');s.src=FBSDK+L[i++]+'-compat.js';s.onload=nx;s.onerror=()=>{FBL=null;no(new Error('Sunucuya bağlanılamadı. İnternetini kontrol et.'))};document.head.appendChild(s)};nx()});return FBL}
const roomRef=c=>FDB.collection('bskRooms').doc(c);
function authReady(){return new Promise(ok=>{const u=firebase.auth().onAuthStateChanged(x=>{u();FU=x;ok(x)})})}
async function gSignIn(){const pv=new firebase.auth.GoogleAuthProvider();pv.setCustomParameters({prompt:'select_account'});try{const r=await firebase.auth().signInWithPopup(pv);FU=r.user;return FU}catch(e){if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')){localStorage.setItem('bsk8_mp_pending','1');await firebase.auth().signInWithRedirect(pv);return null}if(e&&e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')toast('Giriş olmadı: '+(e.code||e.message),'bad');return null}}
const errTxt=e=>e&&e.code==='permission-denied'?'Sunucu izin vermedi.':(e&&(e.message||e.code))||'Bağlantı hatası';

function mpScreen(html){const t=$('#title');t.classList.add('on');let el=t.querySelector('.setup');if(!el){el=document.createElement('div');el.className='setup';t.appendChild(el)}el.innerHTML=`<div class="in">${html}</div>`}
async function mpMenu(){SFX.click();mpScreen(`<div class="row sp"><button class="bt ghost" data-a="toTitle">‹ Geri</button><span class="cap">Arkadaşınla oyna</span></div><h2>👥 Çevrimiçi kampanya</h2><p class="mut">Bağlanıyor…</p>`);
 try{await loadFB();if(!FU)await authReady()}catch(e){mpScreen(`<div class="row sp"><button class="bt ghost" data-a="toTitle">‹ Geri</button></div><h2>👥 Çevrimiçi</h2><p>${esc(errTxt(e))}</p>`);return}
 const rooms=JSON.parse(LS.get('bsk8_rooms','[]'));
 mpScreen(`<div class="row sp"><button class="bt ghost" data-a="toTitle">‹ Geri</button><span class="cap">Arkadaşınla oyna</span></div><h2>👥 Çevrimiçi kampanya</h2>
 <p class="sm mut">Aynı haritada, aynı anda planlarsınız. Herkes haftayı bitirince hafta birlikte oynanır. Boş yerlere botlar girer.</p>
 ${FU?`<p class="xs mut">Giriş: <b>${esc(FU.displayName||FU.email||'oyuncu')}</b></p>
 <button class="bt gold big w" data-a="mpNew">🏠 Oda kur</button>
 <label class="fld cap">Odaya katıl</label><div class="row"><input id="mpc" class="inp" inputmode="numeric" maxlength="4" placeholder="4 haneli kod"><button class="bt" data-a="mpJoin" style="width:110px">Katıl</button></div>
 ${rooms.length?`<label class="fld cap">Son odaların</label>${rooms.slice(0,4).map(r=>`<button class="opt" data-a="mpRe" data-v="${esc(r)}"><b>🔑 Oda ${esc(r)}</b><small>Kaldığın yerden dön</small></button>`).join('')}`:''}`
 :`<button class="bt gold big w" data-a="mpLogin">🔐 Google ile giriş yap</button><p class="xs mut">Arkadaşın da kendi telefonunda giriş yapacak.</p>`}`)}
function rememberRoom(c){let r=JSON.parse(LS.get('bsk8_rooms','[]')).filter(x=>x!==c);r.unshift(c);LS.set('bsk8_rooms',JSON.stringify(r.slice(0,6)))}
async function mpJoinStart(code){if(!/^\d{4}$/.test(code)){toast('4 haneli kodu yaz','bad');return}
 try{const d=await roomRef(code).get();if(!d.exists){toast('Bu kodla oda yok','bad');return}const R=d.data();let s=null;try{s=JSON.parse(R.s)}catch(e){}
  if(!s||!s.v2){toast('Bu oda oyunun eski sürümüne ait. Yeni bir oda kurun.','bad');return}
  if((R.players||[]).includes(FU.uid)){mpEnter(code);return}
  if(!s.lobby){toast('Bu odada kampanya başladı, katılınamaz','bad');return}
  if(!s.C.some(c=>!c.h)){toast('Oda dolu','bad');return}
  setupScreen({join:true,code,taken:s.C.filter(c=>c.h).map(c=>c.p)})}catch(e){toast(errTxt(e),'bad')}}
function lobbyGame(humans,o){const g=newGame({mode:'mp',humans,diff:o.diff,W:o.W,seed:Math.floor(Math.random()*1e9)});g.lobby=1;return g}
async function mpCreate(){readSetup();let code;for(let i=0;i<8;i++){code=String(1000+Math.floor(Math.random()*9000));const d=await roomRef(code).get();if(!d.exists)break;code=null}
 if(!code){toast('Oda kurulamadı, tekrar dene','bad');return}
 const g=lobbyGame([{n:SU.nm,p:SU.p,city:SU.city,uid:FU.uid}],{diff:SU.diff,W:SU.W});
 try{await roomRef(code).set({host:FU.uid,players:[FU.uid],names:{[FU.uid]:SU.nm},s:JSON.stringify(g),v:1,t:Date.now(),lease:{uid:FU.uid,until:Date.now()+30e3}})}catch(e){toast(errTxt(e),'bad');return}
 await mpEnter(code)}
async function mpJoin(){readSetup();const code=$('#title .setup')._mp.code;
 try{await FDB.runTransaction(async tx=>{const d=await tx.get(roomRef(code));if(!d.exists)throw{message:'Oda yok'};const R=d.data();if(R.players.includes(FU.uid))return;if(R.players.length>=4)throw{message:'Oda dolu'};tx.update(roomRef(code),{players:[...R.players,FU.uid],['names.'+FU.uid]:SU.nm})});
  await FDB.runTransaction(async tx=>{const d=await tx.get(roomRef(code));const R=d.data();const s=JSON.parse(R.s);if(s.C.some(c=>c.uid===FU.uid))return;if(!s.lobby)throw{message:'Kampanya başlamış'};if(s.C.some(c=>c.h&&c.p===SU.p))throw{message:'Bu partiyi başka biri seçti, başka parti seç'};
   const k=s.C.findIndex(c=>!c.h);if(k<0)throw{message:'Oda dolu'};const humans=s.C.filter(c=>c.h).map(c=>({n:c.n,p:c.p,city:c.at,uid:c.uid}));humans.push({n:SU.nm,p:SU.p,city:SU.city,uid:FU.uid});
   const g=lobbyGame(humans,{diff:s.diff,W:s.W});tx.update(roomRef(code),{s:JSON.stringify(g),t:Date.now(),v:(R.v||0)+1})})}
 catch(e){toast(e.code?errTxt(e):e.message||'Katılamadın','bad');return}
 await mpEnter(code)}
async function mpEnter(code){MP={code,uid:FU.uid};rememberRoom(code);LS.set('bsk8_mp',code);
 if(roomUnsub)roomUnsub();roomUnsub=roomRef(code).onSnapshot(sn=>{if(!sn.exists){toast('Oda kapandı','bad');return}const R=sn.data();MP.names=R.names;MP.on=R.on||{};MP.players=R.players;let s;try{s=JSON.parse(R.s)}catch(e){return}if(!s.v2)return;onRoom(s)},e=>toast(errTxt(e),'bad'));
 if(chatUnsub)chatUnsub();chatUnsub=roomRef(code).collection('chat').orderBy('t','desc').limit(40).onSnapshot(sn=>{CHAT=sn.docs.map(x=>x.data()).reverse();const nw=CHAT.filter(m=>m.t>chatSeen&&m.uid!==FU.uid);if(chatSeen&&nw.length){SFX.pop();if(!$('#chatBox'))toast(`💬 ${nw[nw.length-1].n}: ${nw[nw.length-1].m}`)}chatSeen=CHAT.length?CHAT[CHAT.length-1].t:Date.now();if($('#chatBox'))renderChat()});
 if(presIv)clearInterval(presIv);const pres=()=>{if(MP)roomRef(MP.code).update({['on.'+FU.uid]:Date.now()}).catch(()=>{})};pres();presIv=setInterval(pres,30e3)}
function lobbyScreen(s){const me=s.C.findIndex(c=>c.uid===FU.uid);const isHost=s.C.findIndex(c=>c.h)===me;
 mpScreen(`<div class="row sp"><button class="bt ghost" data-a="mpLeave">‹ Çık</button><span class="cap">Lobi</span></div>
 <h2 style="text-align:center">Oda kodu</h2><div class="code">${esc(MP.code)}</div><p class="sm mut" style="text-align:center">Kardeşine bu kodu söyle: Ana menü → Arkadaşınla oyna → Katıl.</p>
 <div class="plist">${s.C.map((c,k)=>`<div class="pli"><span class="emb" style="--c:${PI[c.p].col};width:32px;height:32px;font-size:17px">${PI[c.p].e}</span><span class="grow"><b>${esc(c.n)}</b><div class="xs mut">${c.h?PI[c.p].ad:'Bot · yerine oyuncu gelebilir'}</div></span>${c.h?`<span class="dot" style="background:${online(c.uid)?'var(--grn)':'#5b6684'}"></span>`:'🤖'}</div>`).join('')}</div>
 <p class="xs mut">${DIFF[s.diff].ad} botlar · ${s.W} hafta</p>
 ${isHost?`<button class="bt gold big w" data-a="mpStart">🏁 Kampanyayı başlat</button>`:`<p class="wait" style="text-align:center;font-weight:800">Oda kurucusunun başlatması bekleniyor…</p>`}`)}
const online=uid=>uid===FU.uid||(MP&&MP.on&&Date.now()-(MP.on[uid]||0)<90e3);
function onRoom(s){const k=s.C.findIndex(c=>c.uid===FU.uid);if(k<0){mpScreen('<h2>Bu odada değilsin</h2><button class="bt w" data-a="mpLeave">Geri</button>');return}
 if(s.lobby){G=null;lobbyScreen(s);return}
 if(!G||G.seed!==s.seed){G=s;ME=k;enterGame();return}
 const old=G;ME=k;
 const advanced=s.wk!==old.wk||s.phase!==old.phase;
 if(!advanced){G=s;if(DR&&!(s.plans[ME]&&s.plans[ME].ok)){/* plan sürüyor */}else if(s.plans[ME]&&s.plans[ME].ok)DR=s.plans[ME];refresh();if(document.getElementById('waitB'))waitBanner();return}
 if(old.phase==='night1'&&s.phase==='tur2'){G=s;const n=document.getElementById('night');if(n)n.remove();BUSY=false;['#hud','#board','#plan'].forEach(x=>$(x).classList.add('on'));removeWait();if(G.C[ME].out){toast('Sen elendin. 2. turu izliyorsun.');}beginWeek();return}
 const before=old.sh.map(r=>[...r]);G=s;removeWait();if(RP)return;runReplay(before)}
function waitBanner(){let b=document.getElementById('waitB');if(!b){b=document.createElement('div');b.id='waitB';b.className='pn';b.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(var(--sab) + 118px);z-index:7;padding:12px';document.body.appendChild(b);waitT0=Date.now()}
 const miss=G.C.map((c,k)=>k).filter(k=>G.C[k].h&&!G.C[k].out&&!(G.plans[k]&&G.plans[k].ok));
 b.innerHTML=`<div class="row"><span style="font-size:26px" class="wait">⏳</span><div class="grow"><b>Planın gönderildi</b><div class="sm mut">${miss.map(k=>esc(G.C[k].n)).join(', ')||'Herkes'} planlıyor…</div></div></div>${Date.now()-waitT0>90e3?'<button class="bt ghost w" style="margin-top:8px" data-a="mpForce">Bekleme: eksik oyuncuyu bot oynasın</button>':''}`;
 if(!b._iv)b._iv=setInterval(()=>{if(!document.getElementById('waitB'))return;if(G&&Date.now()-waitT0>90e3&&!b.querySelector('[data-a=mpForce]'))waitBanner()},5e3)}
function removeWait(){const b=document.getElementById('waitB');if(b){clearInterval(b._iv);b.remove()}}
async function mpTx(fn){try{await FDB.runTransaction(async tx=>{const d=await tx.get(roomRef(MP.code));const R=d.data();const s=JSON.parse(R.s);const r=fn(s);if(r===false)return;tx.update(roomRef(MP.code),{s:JSON.stringify(s),t:Date.now(),v:(R.v||0)+1})});return true}catch(e){toast(errTxt(e),'bad');return false}}
async function mpSubmit(plan){DR=plan;const wk=G.wk,ph=G.phase;G.plans[ME]=plan;refresh();waitBanner();
 const ok=await mpTx(s=>{if(s.wk!==wk||s.phase!==ph)return false;const k=s.C.findIndex(c=>c.uid===FU.uid);s.plans[k]=plan;const all=s.C.every((c,j)=>!c.h||c.out||(s.plans[j]&&s.plans[j].ok));if(all)resolveWeek(s)});
 if(!ok){G.plans[ME]=null;DR.ok=0;removeWait();refresh()}}
async function mpForce(){const wk=G.wk,ph=G.phase;await mpTx(s=>{if(s.wk!==wk||s.phase!==ph)return false;resolveWeek(s)})}
async function mpRound2(){await mpTx(s=>{if(s.phase!=='night1')return false;startRound2(s)})}
function mpBoardExtra(){return `<div class="mom"><span class="mut">Oda ${esc(MP&&MP.code||'')}</span><span>${G.C.filter(c=>c.h).map(c=>`<span class="dot" style="display:inline-block;background:${online(c.uid)?'var(--grn)':'#5b6684'}"></span>`).join(' ')}</span></div>`}
function mpLeave(silent){if(roomUnsub)roomUnsub();if(chatUnsub)chatUnsub();if(presIv)clearInterval(presIv);roomUnsub=chatUnsub=null;LS.set('bsk8_mp','');MP=null;removeWait();if(!silent){mclose();G=null;titleScreen()}}
const TAUNT=['Meydan benim! 📣','Yolda kaldın mı? 🚌','Konya\'da görüşürüz 😎','Anketler bizi gösteriyor 📊','Bu hafta sana zor 😏','Tebrikler, iyi oynadın 👏','Hadi bitir haftayı ⏳'];
function chatModal(){modal(`<h2>💬 Sohbet</h2><div class="chat" id="chatBox"></div><div class="taunts">${TAUNT.map(t=>`<button data-a="say" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="row"><input id="chatI" class="inp" maxlength="200" placeholder="Mesaj yaz"><button class="bt gold" data-a="sayI" style="width:70px">Gönder</button></div>`);renderChat()}
function renderChat(){const b=$('#chatBox');if(!b)return;b.innerHTML=CHAT.map(m=>`<div class="msg ${m.uid===FU.uid?'me':''}"><i>${esc(m.n)}</i>${esc(m.m)}</div>`).join('')||'<p class="mut sm">Henüz mesaj yok. Bir laf at!</p>';b.scrollTop=b.scrollHeight}
function chatSend(m){m=String(m||'').trim();if(!m||!MP)return;roomRef(MP.code).collection('chat').add({uid:FU.uid,n:G?meC().n:'Oyuncu',m:m.slice(0,200),t:Date.now()}).catch(e=>toast(errTxt(e),'bad'));SFX.click()}
async function mpBoot(){const code=LS.get('bsk8_mp','');const pend=LS.get('bsk8_mp_pending','');if(!code&&!pend)return;
 try{await loadFB();await authReady();if(pend){LS.set('bsk8_mp_pending','');if(!code){mpMenu();return}}if(!FU){mpMenu();return}if(code)await mpEnter(code)}catch(e){toast(errTxt(e),'bad')}}
const MPA={
 mpMenu,mpLogin:async()=>{const u=await gSignIn();if(u)mpMenu()},
 mpNew:()=>{SFX.click();setupScreen({})},mpJoin:()=>mpJoinStart(($('#mpc').value||'').trim()),mpRe:v=>mpEnter(v),
 mpCreateGo:()=>{SFX.go();mpCreate()},mpJoinGo:()=>{SFX.go();mpJoin()},
 mpStart:()=>mpTx(s=>{if(!s.lobby)return false;delete s.lobby;s.t0=Date.now()}),
 mpLeave:()=>mpLeave(false),mpForce,
 mpAgain:()=>{const n=document.getElementById('night');if(n)n.remove();BUSY=false;mpTx(s=>{if(s.phase!=='final')return false;const humans=s.C.filter(c=>c.h).map(c=>({n:c.n,p:c.p,city:c.at,uid:c.uid}));const g=lobbyGame(humans,{diff:s.diff,W:s.W});Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,g)})},
 chat:()=>chatModal(),say:v=>{chatSend(v);setTimeout(renderChat,300)},sayI:()=>{const i=$('#chatI');chatSend(i.value);i.value=''}};

/* ---------- deneme için sahte sunucu (?mock) ---------- */
function mockFB(){const uid=sessionStorage.getItem('mockU')||('u'+Math.floor(Math.random()*1e6));sessionStorage.setItem('mockU',uid);
 const bc=new BroadcastChannel('mockfs');const subs=[];const key=p=>'mockfs:'+p;
 const read=p=>{const v=localStorage.getItem(key(p));return v?JSON.parse(v):null};const write=(p,v)=>{localStorage.setItem(key(p),JSON.stringify(v));bc.postMessage(p);subs.forEach(s=>s(p))};
 bc.onmessage=e=>subs.forEach(s=>s(e.data));
 const setPath=(o,path,v)=>{const ks=path.split('.');let x=o;for(let i=0;i<ks.length-1;i++){x[ks[i]]=x[ks[i]]||{};x=x[ks[i]]}x[ks[ks.length-1]]=v};
 const docRef=p=>({path:p,get:async()=>{const d=read(p);return{exists:!!d,data:()=>d}},set:async v=>write(p,v),update:async up=>{const d=read(p)||{};for(const k in up)setPath(d,k,up[k]);write(p,d)},
  onSnapshot:(cb)=>{const f=q=>{if(q===p){const d=read(p);cb({exists:!!d,data:()=>d})}};subs.push(f);setTimeout(()=>f(p),0);return()=>{const i=subs.indexOf(f);if(i>=0)subs.splice(i,1)}},
  collection:n=>colRef(p+'/'+n)});
 const colRef=p=>({doc:id=>docRef(p+'/'+id),add:async v=>{const l=read(p)||[];l.push(v);write(p,l)},orderBy:()=>({limit:()=>({onSnapshot:cb=>{const f=q=>{if(q===p){const l=read(p)||[];cb({docs:l.slice(-40).reverse().map(x=>({data:()=>x}))})}};subs.push(f);setTimeout(()=>f(p),0);return()=>{}}})})});
 FDB={collection:n=>colRef(n),runTransaction:async fn=>{const tx={get:r=>r.get(),update:(r,up)=>r.update(up),set:(r,v)=>r.set(v)};return fn(tx)}};
 window.firebase={auth:()=>({onAuthStateChanged:cb=>{setTimeout(()=>cb(FU),0);return()=>{}},signInWithPopup:async()=>({user:FU})}),firestore:()=>FDB};
 FU={uid,displayName:'Deneme '+uid};firebase.auth.GoogleAuthProvider=function(){this.setCustomParameters=()=>{}};return FDB}
