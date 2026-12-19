/* ===== Başkanlık Yolu 8 — oyun kuralları (arayüzden bağımsız) ===== */
'use strict';
const VER='8.1.0';
const NP=PROV.length;
const VOT=PROV.map(p=>Math.round(p.pop*1e6*.72)),TOTV=VOT.reduce((a,b)=>a+b,0);
const PIX=Object.fromEntries(PROV.map((p,i)=>[p.id,i]));
const SET=s=>new Set(s.split(' '));
const COAST=SET('istanbul izmir antalya mersin adana hatay mugla aydin balikesir canakkale tekirdag kocaeli yalova sakarya duzce zonguldak bartin kastamonu sinop samsun ordu giresun trabzon rize artvin edirne');
const UNI=SET('ankara istanbul izmir eskisehir konya erzurum trabzon kayseri bursa isparta sakarya malatya elazig samsun');
const IND=SET('istanbul kocaeli bursa izmir gaziantep kayseri konya manisa tekirdag sakarya denizli eskisehir ankara');
const AGRI=SET('konya sanliurfa adana tokat corum yozgat kirsehir edirne aksaray nigde karaman afyonkarahisar mardin diyarbakir sivas kahramanmaras');
const TOUR=SET('antalya mugla izmir aydin nevsehir canakkale trabzon rize mardin');
const REGS=[
 {id:'mar',ad:'Marmara',l:'istanbul edirne kirklareli tekirdag canakkale balikesir bursa bilecik kocaeli sakarya yalova'},
 {id:'ege',ad:'Ege',l:'izmir manisa aydin denizli mugla usak afyonkarahisar kutahya'},
 {id:'akd',ad:'Akdeniz',l:'antalya isparta burdur mersin adana hatay osmaniye kahramanmaras'},
 {id:'ica',ad:'İç Anadolu',l:'ankara konya kayseri eskisehir sivas yozgat kirsehir nevsehir nigde aksaray karaman kirikkale cankiri'},
 {id:'kar',ad:'Karadeniz',l:'zonguldak bartin karabuk kastamonu sinop samsun ordu giresun trabzon rize artvin gumushane bayburt amasya tokat corum bolu duzce'},
 {id:'dog',ad:'Doğu Anadolu',l:'erzurum erzincan kars ardahan igdir agri van mus bitlis bingol tunceli elazig malatya hakkari'},
 {id:'gdo',ad:'Güneydoğu',l:'gaziantep kilis adiyaman sanliurfa diyarbakir mardin batman siirt sirnak'}];
REGS.forEach(r=>{r.i=r.l.split(' ').map(id=>PIX[id]);r.pop=r.i.reduce((a,i)=>a+PROV[i].pop,0)});
const REGOF=new Array(NP);REGS.forEach((r,ri)=>r.i.forEach(i=>REGOF[i]=ri));
const META=PROV.map(p=>({big:p.pop>=2.4,rural:p.pop<.6,coast:COAST.has(p.id),uni:UNI.has(p.id),ind:IND.has(p.id),agri:AGRI.has(p.id),tour:TOUR.has(p.id)}));
const ISS=['İş','Ulaşım','Sağlık','Eğitim','Tarım','Turizm','Sanayi','Konut','Su','Çevre','Spor','Gençlik'];
const ISSE={'İş':'💼','Ulaşım':'🚇','Sağlık':'🏥','Eğitim':'🎓','Tarım':'🌾','Turizm':'🏖️','Sanayi':'🏭','Konut':'🏘️','Su':'💧','Çevre':'🌳','Spor':'⚽','Gençlik':'🎸'};
function hsh(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const PISS=PROV.map((p,i)=>{const m=META[i],pref=[];if(m.agri)pref.push('Tarım');if(m.ind)pref.push('Sanayi');if(m.tour)pref.push('Turizm');if(m.big)pref.push('Ulaşım','Konut');if(m.uni)pref.push('Eğitim','Gençlik');
 const h=hsh(p.id),all=pref.concat(ISS.filter(x=>!pref.includes(x)));const a=pref.length?pref[h%pref.length]:ISS[h%ISS.length];let b=all[(h>>>4)%all.length];if(b===a)b=all[((h>>>4)+1)%all.length];return [a,b]});

const PARTIES=[
 {id:'cinar',ad:'Çınar Partisi',e:'🌳',col:'#2fa866',art:'Kırsal illerde her şey %20 daha etkili',eks:'Büyükşehirlerde %10 az etki',m:{rural:1.2,big:.9}},
 {id:'isik',ad:'Işık Hareketi',e:'💡',col:'#f2b705',art:'Eğitim ve gençlik mitingleri %35 daha etkili',eks:'Kampanya kasası %15 az başlar',m:{genc:1.35,budget:.85}},
 {id:'toprak',ad:'Toprak Birliği',e:'🌾',col:'#c0703a',art:'Tarım illerinde %20, tarım mitinginde ek %20',eks:'Sanayi şehirlerinde %10 az etki',m:{agri:1.2,ind:.9,tarim:1.2}},
 {id:'dalga',ad:'Dalga Partisi',e:'🌊',col:'#2b8ef0',art:'Kıyı illerinde %15 daha etkili',eks:'İç bölgelerde %8 az etki',m:{coast:1.15,inland:.92}},
 {id:'cark',ad:'Çark Partisi',e:'⚙️',col:'#7f97a8',art:'Sanayi illerinde %20, bağış yemekleri %25 fazla',eks:'Halkla sohbet %30 az etkili',m:{ind:1.2,donate:1.25,chat:.7}},
 {id:'kanat',ad:'Kanat Hareketi',e:'🕊️',col:'#8f63e0',art:'Her hafta 2 ek zaman dilimi (yorulmaz)',eks:'Mitingler %20 daha pahalı',m:{slots:2,rallyCost:1.2}},
 {id:'yildiz',ad:'Yıldız Partisi',e:'⭐',col:'#e8404a',art:'Büyükşehirde %20, reklamlar %40 daha etkili',eks:'Kırsalda %10 az etki',m:{big:1.2,media:1.4,rural:.9}},
 {id:'kopru',ad:'Köprü Partisi',e:'🌉',col:'#14a89a',art:'Geride olduğun illerde %25 daha etkili',eks:'Oyların %30 daha hızlı soğur',m:{behind:1.25,decay:1.3}},
 {id:'rota',ad:'Rota Partisi',e:'🧭',col:'#fb8c2a',art:'Konvoy %30 daha hızlı',eks:'Mitingler %8 daha az etkili',m:{speed:.7,rally:.92}},
 {id:'ocak',ad:'Halk Ocağı',e:'🏠',col:'#e0457f',art:'Halkla sohbet 2 kat etkili',eks:'Bağış yemeklerinden %20 az para',m:{chat:2,donate:.8}}];
const PI=Object.fromEntries(PARTIES.map(p=>[p.id,p]));
const BOTN=['Hasan Yolcu','Ayten Meydan','Kemal Kürsü','Sevim Sandık','Rıza Pankart','Nermin Mikrofon','Cevdet Konvoy','Leyla Anket','Fikret Hoparlör','Gülay Pusula'];
const BOTP=[{id:'saldirgan',ad:'saldırgan',card:.8,bur:.1},{id:'kurucu',ad:'kurucu',card:.4,bur:.4},{id:'gezgin',ad:'gezgin',card:.5,bur:.15}];
const DIFF={kolay:{ad:'Kolay',m:.8,smart:.35},normal:{ad:'Normal',m:1,smart:.6},zor:{ad:'Zor',m:1.18,smart:.85}};
const DAYS=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const SLOTS=14;

/* ---------- yardımcılar ---------- */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const fmt=n=>Math.round(n).toLocaleString('tr-TR');
const TLs=n=>{const a=Math.abs(n),s=n<0?'−':'';return s+(a>=1e6?(a/1e6).toLocaleString('tr-TR',{maximumFractionDigits:a>=1e7?1:2})+' mn':a>=1e3?Math.round(a/1e3)+' bin':fmt(a))+' ₺'};
const pc=(x,d=1)=>'%'+(x*100).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pp=(x)=>(x>=0?'+':'−')+Math.abs(x*100).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1});
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const _lv=w=>{const m=w.toLowerCase().match(/[aıoueiöü](?=[^aıoueiöü]*$)/);return m?m[0]:'a'};const _bk=w=>'aıou'.includes(_lv(w));const _vw=w=>/[aıoueiöü]$/i.test(w);const _hd=w=>/[fstkçşhp]$/i.test(w);
const dat=w=>w+"'"+(_vw(w)?'y':'')+(_bk(w)?'a':'e');
const loc=w=>w+"'"+(_hd(w)?'t':'d')+(_bk(w)?'a':'e');
const abl=w=>loc(w)+'n';
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rpick=(R,a)=>a[Math.floor(R()*a.length)];
function rshuf(R,a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- yollar ---------- */
const NB=PROV.map(()=>[]);EDG.forEach((e,k)=>{NB[e.a].push([e.b,k]);NB[e.b].push([e.a,k])});
const TT=[],PREV=[];
(function(){for(let a=0;a<NP;a++){const D=new Array(NP).fill(1e18),pr=new Array(NP).fill(-1),pe=new Array(NP).fill(-1),done=new Array(NP).fill(false);D[a]=0;
 for(;;){let u=-1,m=1e18;for(let i=0;i<NP;i++)if(!done[i]&&D[i]<m){m=D[i];u=i}if(u<0)break;done[u]=true;for(const[v,k]of NB[u]){const w=D[u]+EDG[k].t;if(w<D[v]){D[v]=w;pr[v]=u;pe[v]=k}}}
 TT.push(D);PREV.push([pr,pe])}})();
const ROUTEC={};
function route(a,b){if(a===b)return null;const key=a+'-'+b;if(ROUTEC[key])return ROUTEC[key];const[pr,pe]=PREV[a];if(pr[b]<0)return null;const seq=[];let v=b;while(v!==a){seq.unshift([pr[v],v,pe[v]]);v=pr[v]}
 const pts=[];let km=0;const via=[a];for(const[u,w,k]of seq){const e=EDG[k];let g=[];for(let i=0;i<e.g.length;i+=2)g.push([e.g[i],e.g[i+1]]);if(e.a!==u)g.reverse();if(pts.length)g.shift();pts.push(...g);km+=e.k;via.push(w)}
 const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 return ROUTEC[key]={pts,cum,L:cum[cum.length-1],km,via,h:TT[a][b]/3600}}
function along(r,f){const d=clamp(f,0,1)*r.L;let lo=0,hi=r.cum.length-1;while(lo<hi-1){const m=(lo+hi)>>1;if(r.cum[m]<=d)lo=m;else hi=m}
 const seg=r.cum[hi]-r.cum[lo]||1,k=(d-r.cum[lo])/seg,a=r.pts[lo],b=r.pts[hi];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}

/* ---------- kurallar ---------- */
const UPG=[
 {id:'otobus',e:'🚌',ad:'Seçim otobüsü',p:800e3,d:'Yolculuklar %15 kısalır'},
 {id:'ses',e:'🔊',ad:'Ses tırı',p:600e3,d:'Mitingler %12 daha etkili'},
 {id:'medya',e:'📸',ad:'Basın aracı',p:1e6,d:'Reklam %30, sohbet %20 daha etkili'},
 {id:'guvenlik',e:'🛡️',ad:'Koruma aracı',p:700e3,d:'Sabotajlara karşı %45 koruma'},
 {id:'jammer',e:'📡',ad:'Sinyal kesici',p:450e3,d:'Yol kesme ve yol kontrolü gecikmeleri yarıya iner'},
 {id:'polis',e:'🚓',ad:'Polis eskortu',p:1.5e6,d:'Sabotajlara karşı +%30 koruma, yolculuklar %10 kısalır'},
 {id:'heli',e:'🚁',ad:'Helikopter',p:1.8e6,d:'2 dilim ve üzeri yolculuklar 1 dilim kısalır (uçuş başı 60 bin ₺)'},
 {id:'ucak',e:'✈️',ad:'Özel jet',p:2.5e6,d:'Uzun yolculuklar en fazla 2 dilim sürer (uçuş başı 150 bin ₺)'}];
UPG.forEach(u=>u.bk=Math.round(u.p*.03/1e3)*1e3);
const vUpkeep=c=>UPG.reduce((a,u)=>a+(hasU(c,u.id)?u.bk:0),0);
const secOf=c=>Math.min(.75,(hasU(c,'guvenlik')?.45:0)+(hasU(c,'polis')?.3:0));
/* ---------- sabotaj ---------- */
const SAB=[
 {id:'yol',e:'🚧',ad:'Yol kesme ekibi',p:250e3,d:'Rakibin bu haftaki ilk yolculuğunda konvoyu durdurulur: +2 dilim gecikme. Sonraki işleri sarkabilir.'},
 {id:'ihbar',e:'🚨',ad:'Sahte ihbar: yol kontrolleri',p:200e3,d:'Rakip bu hafta her yolculukta çevirmeye takılır: yolculuk başına +1 dilim (en çok 3).'},
 {id:'baskin',e:'📢',ad:'Miting baskını',p:220e3,d:'Rakibin bu haftaki ilk mitingi yuhalanır, etkisi yarıya iner.'},
 {id:'kara',e:'📰',ad:'Karalama kampanyası',p:300e3,d:'Rakip en güçlü 6 ilinde %2 kaybeder. %25 ihtimalle yakalanırsın ve sana geri teper.'}];
const SBI=Object.fromEntries(SAB.map(x=>[x.id,x]));
const UPI=Object.fromEntries(UPG.map(u=>[u.id,u]));
const hasU=(c,id)=>!!(c.up&&c.up[id]);
function pm(c){return PI[c.p].m}
function regionMul(c,i){const p=pm(c),m=META[i];let k=1;if(m.rural&&p.rural)k*=p.rural;if(m.big&&p.big)k*=p.big;if(m.uni&&p.uni)k*=p.uni;if(m.agri&&p.agri)k*=p.agri;if(m.ind&&p.ind)k*=p.ind;if(m.coast&&p.coast)k*=p.coast;if(!m.coast&&p.inland)k*=p.inland;return k}
function weekSlots(G,k,plan){const c=G.C[k];let s=SLOTS+(pm(c).slots||0)-(c.lost||0);if(plan&&plan.card&&plan.card.id==='seferber')s+=3;if(plan&&plan.ev!=null){const o=evOpt(G,k,plan.ev);if(o&&o.sl)s-=o.sl}return Math.max(4,s)}
function tripInfo(c,a,b){if(a===b)return {s:0,md:'',cost:0};let h=TT[a][b]/3600;if(pm(c).speed)h*=pm(c).speed;if(hasU(c,'otobus'))h*=.85;if(hasU(c,'polis'))h*=.9;let s=Math.max(1,Math.round(h/3.5)),md='',cost=0;
 if(hasU(c,'ucak')&&s>2){s=2;md='jet';cost=150e3}else if(hasU(c,'heli')&&s>=2){s-=1;md='heli';cost=60e3}return {s,md,cost}}
const travelSlots=(c,a,b)=>tripInfo(c,a,b).s;
const flyCost=(c,a,b)=>tripInfo(c,a,b).cost;
const rallyCost=(c,i)=>Math.round((90e3+55e3*PROV[i].pop)*(pm(c).rallyCost||1)/1e3)*1e3;
const BURO=350e3;
const adCost=r=>Math.round((180e3+32e3*REGS[r].pop)/1e3)*1e3;
const ACTS={
 miting:{e:'📣',ad:'Miting',sl:2,d:'Büyük oy kazancı. Doğru konuyu seçersen çok daha etkili.'},
 sohbet:{e:'☕',ad:'Halkla sohbet',sl:1,d:'Az oy, bedava. İlin bu haftaki sıcak gündemini öğrenirsin.'},
 bagis:{e:'🍽️',ad:'Bağış yemeği',sl:1,d:'Kasaya para. O ilde oyun ne kadar yüksekse o kadar çok.'},
 buro:{e:'🏢',ad:'Seçim bürosu',sl:2,d:'Kalıcı: il her hafta biraz oy verir, oyların daha yavaş soğur.'}};
function natShares(G){const n=G.C.map(()=>0);for(let i=0;i<NP;i++){const s=G.sh[i];for(let k=0;k<s.length;k++)n[k]+=s[k]*VOT[i]}return n.map(x=>x/TOTV)}
function finalShares(G,only){const n=G.C.map(()=>0);let tot=0;for(let i=0;i<NP;i++){const s=G.sh[i];let sum=0;for(let k=0;k<s.length;k++)if(!only||only.includes(k))sum+=s[k];if(sum<=0)continue;for(let k=0;k<s.length;k++)if(!only||only.includes(k))n[k]+=s[k]/sum*VOT[i];tot+=VOT[i]}return n.map(x=>x/tot)}
function leaderOf(G,i){const s=G.sh[i];let b=0;for(let k=1;k<s.length;k++)if(s[k]>s[b])b=k;return b}
function marginOf(G,i){const s=[...G.sh[i]].sort((a,b)=>b-a);return s[0]-(s[1]||0)}
function undec(G,i){return Math.max(0,1-G.sh[i].reduce((a,b)=>a+b,0))}
function addShare(G,i,k,g){if(!(g>0))return 0;const s=G.sh[i];g=Math.min(g,.97-s[k]);if(g<=0)return 0;const u=undec(G,i);const fromU=Math.min(u,g*.7);let rest=g-fromU;const oth=s.reduce((a,v,j)=>j===k?a:a+v,0);
 if(rest>oth*.5)rest=oth*.5;if(oth>0)for(let j=0;j<s.length;j++)if(j!==k)s[j]-=rest*s[j]/oth;const tot=fromU+rest;s[k]+=tot;return tot}
function subShare(G,i,k,g){const s=G.sh[i];g=Math.min(g,Math.max(0,s[k]-.01));s[k]-=g;return g}
function actMul(G,k,i){const c=G.C[k],p=pm(c);let m=regionMul(c,i)*c.mom;if(p.behind&&leaderOf(G,i)!==k)m*=p.behind;if(!c.h)m*=DIFF[G.diff].m;return m}

/* ---------- plan simülasyonu: zaman ve para ---------- */
function simPlan(G,k,plan,mod){const c=G.C[k];mod=mod||{};let nTrip=0,extra=0;let at=c.at,used=0,money=c.money;const cap=weekSlots(G,k,plan),tl=[],bag={},soh={};let ok=true;
 if(plan.ev!=null){const o=evOpt(G,k,plan.ev);if(o&&o.c)money-=o.c}
 if(plan.card&&plan.card.id==='bagisci')money+=1.2e6;
 for(const u of plan.ups||[])if(UPI[u]&&!hasU(c,u))money-=UPI[u].p;
 for(const r of plan.ads||[])money-=adCost(r);
 if(plan.sab&&SBI[plan.sab.id])money-=SBI[plan.sab.id].p;
 const fake={...c,up:{...c.up}};for(const u of plan.ups||[])fake.up[u]=1;
 for(const s of plan.steps||[]){let sl,cost=0;
  let blk=0,md='';if(s.t==='go'){const ti=tripInfo(fake,at,s.to);sl=ti.s;cost=ti.cost;md=ti.md;if(nTrip===0&&mod.first)blk+=mod.first;if(mod.each&&extra<mod.each){blk+=1;extra++}nTrip++;sl+=blk}
  else{const A=ACTS[s.a];if(!A){ok=false;break}sl=A.sl;if(s.a==='miting')cost=rallyCost(c,at);if(s.a==='buro'){cost=BURO;if((G.bur[at]||[]).includes(k)){ok=false;break}}if(s.a==='bagis'){if(bag[at]){ok=false;break}bag[at]=1}if(s.a==='sohbet')soh[at]=1}
  if(used+sl>cap||money-cost<0){ok=false;break}
  tl.push({...s,from:at,s0:used,s1:used+sl,at:s.t==='go'?s.to:at,cost,blk,md});used+=sl;money-=cost;if(s.t==='go')at=s.to}
 return {ok,used,cap,money,at,tl,soh,bag}}

/* ---------- olaylar (her hafta başında bir karar) ---------- */
const EVT=[
 {id:'sel',e:'🌊',t:'Sel felaketi',mk:(G,R)=>({i:rpick(R,[...Array(NP).keys()])}),d:x=>`${PROV[x.i].ad} selle boğuşuyor. Bütün gözler adaylarda.`,o:[
  {l:'Yardım tırları gönder',s:'−400 bin ₺ · ilde büyük takdir',c:400e3,f:(G,k,x)=>{addShare(G,x.i,k,.05);return 'Yardımı ilk ulaştıran sen oldun!'}},
  {l:'Bağış kampanyası başlat',s:'−100 bin ₺ · ilde iyi etki',c:100e3,f:(G,k,x)=>{addShare(G,x.i,k,.018);return 'Kampanyan iyi karşılandı.'}},
  {l:'Taziye mesajı yayınla',s:'Bedava · riskli',f:(G,k,x,R)=>{if(R()<.45){subShare(G,x.i,k,.012);return '"Sadece laf" diye eleştirildin.'}return 'Mesajın sessizce geçti.'}}]},
 {id:'fabrika',e:'🏭',t:'Fabrika kapanıyor',mk:(G,R)=>({i:PIX[rpick(R,[...IND])]}),d:x=>`${PROV[x.i].ad}'deki dev fabrika kapanıyor, 2.000 işçi kapıda.`,o:[
  {l:'Kurtarma planı açıkla',s:'−300 bin ₺ · işçiler yanında',c:300e3,f:(G,k,x)=>{addShare(G,x.i,k,.035);return 'İşçiler planını alkışladı.'}},
  {l:'Fabrikaya git, konuş',s:'2 zaman dilimi · ilde güçlü etki',sl:2,f:(G,k,x)=>{addShare(G,x.i,k,.045);return 'Fabrika önündeki konuşman manşet oldu.'}},
  {l:'Görmezden gel',s:'Bedava · ilde kayıp',f:(G,k,x)=>{subShare(G,x.i,k,.015);return 'Sessizliğin tepki çekti.'}}]},
 {id:'viral',e:'📱',t:'Videon viral oldu',mk:()=>({}),d:()=>'Kahvehanede tavla oynadığın video milyonlarca izlendi.',o:[
  {l:'Paylaş, üstüne git',s:'Büyükşehirlerde artış',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].big)addShare(G,i,k,.012)});return 'Gençler seni konuşuyor.'}},
  {l:'Ağırbaşlı ol, kaldırt',s:'Kırsalda küçük artış',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].rural)addShare(G,i,k,.006)});return 'Ciddiyetin takdir edildi.'}}]},
 {id:'gaf',e:'🤦',t:'Canlı yayında gaf!',mk:()=>({}),d:()=>'Haber kanalında Erzurum\'u "sahil kenti" dedin. Sosyal medya çalkalanıyor.',o:[
  {l:'Özür dile',s:'Küçük ama kesin kayıp',f:(G,k)=>{natSwing(G,k,-.003);return 'Özrün kabul edildi, konu kapandı.'}},
  {l:'Esprili cevap ver',s:'Yüzde 50 şans: kazanç ya da büyük kayıp',f:(G,k,x,R)=>{if(R()<.5){natSwing(G,k,.006);return '"Erzurum\'a deniz getireceğiz!" esprin tuttu!'}natSwing(G,k,-.008);return 'Espri ters tepti, alay konusu oldun.'}}]},
 {id:'mac',e:'⚽',t:'Derbi günü',mk:(G,R)=>({i:PIX[rpick(R,['istanbul','izmir','ankara','trabzon','bursa','konya'])]}),d:x=>`${loc(PROV[x.i].ad)} büyük derbi var. Stat tıklım tıklım.`,o:[
  {l:'Tribünde ol',s:'2 zaman dilimi · ilde büyük etki',sl:2,f:(G,k,x)=>{addShare(G,x.i,k,.04);return 'Atkıyla tribünde göründün, stat seni alkışladı.'}},
  {l:'Tebrik mesajı at',s:'Bedava · küçük etki',f:(G,k,x)=>{addShare(G,x.i,k,.006);return 'Mesajın beğenildi.'}}]},
 {id:'kar',e:'❄️',t:'Kar fırtınası',mk:()=>({r:5}),d:()=>'Doğu Anadolu\'da köy yolları kapandı.',o:[
  {l:'İş makineleri gönder',s:'−500 bin ₺ · bölgede artış',c:500e3,f:(G,k)=>{REGS[5].i.forEach(i=>addShare(G,i,k,.016));return 'Yolları sen açtırdın, bölge minnettar.'}},
  {l:'Valiliklere çağrı yap',s:'Bedava · küçük artış',f:(G,k)=>{REGS[5].i.forEach(i=>addShare(G,i,k,.004));return 'Çağrın duyuldu.'}}]},
 {id:'unlu',e:'🎤',t:'Ünlü şarkıcı destek teklifi',mk:()=>({}),d:()=>'Ünlü pop yıldızı "Selin Yıldırım" kampanya şarkını söylemek istiyor.',o:[
  {l:'Teklifi kabul et',s:'−600 bin ₺ · tüm Türkiye\'de artış',c:600e3,f:(G,k)=>{natSwing(G,k,.008);G.C[k].mom=clamp(G.C[k].mom+.06,.75,1.45);return 'Şarkı listelerde bir numara!'}},
  {l:'Kibarca reddet',s:'Üniversitelerde küçük artış',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].uni)addShare(G,i,k,.006)});return 'Sadeliğin gençlere iyi geldi.'}}]},
 {id:'grev',e:'✊',t:'Büyük grev',mk:()=>({}),d:()=>'Sanayi şehirlerinde işçiler iş bıraktı.',o:[
  {l:'İşçilerin yanında dur',s:'Sanayi illerinde artış, büyükşehirde az kayıp',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].ind)addShare(G,i,k,.016);else if(META[i].big)subShare(G,i,k,.004)});return 'Grev çadırında çay içtin.'}},
  {l:'Uzlaşma çağrısı yap',s:'Her yerde çok küçük artış',f:(G,k)=>{natSwing(G,k,.002);return 'Ilımlı tavrın not edildi.'}}]},
 {id:'bagisci',e:'💼',t:'Şartlı bağış',mk:()=>({}),d:()=>'Bir iş insanı 1 milyon ₺ bağış teklif ediyor ama adı gazetelerde geçiyor.',o:[
  {l:'Bağışı al',s:'+1 milyon ₺ · her yerde küçük kayıp',f:(G,k)=>{G.C[k].money+=1e6;natSwing(G,k,-.003);return 'Kasa doldu ama dedikodu çıktı.'}},
  {l:'Reddet',s:'Her yerde küçük artış',f:(G,k)=>{natSwing(G,k,.003);return '"Temiz siyaset" manşetlerdeydin.'}}]},
 {id:'festival',e:'🎉',t:'Festival daveti',mk:(G,R)=>({i:PIX[rpick(R,[...TOUR])]}),d:x=>`${PROV[x.i].ad} festivaline onur konuğu olarak davetlisin.`,o:[
  {l:'Festivale git',s:'1 zaman dilimi · ilde artış',sl:1,f:(G,k,x)=>{addShare(G,x.i,k,.03);return 'Halay başı oldun!'}},
  {l:'Video mesaj gönder',s:'Bedava · küçük artış',f:(G,k,x)=>{addShare(G,x.i,k,.005);return 'Mesajın dev ekranda yayınlandı.'}}]},
 {id:'anket',e:'📋',t:'Anket şirketi teklifi',mk:()=>({}),d:()=>'Bir anket şirketi büyük illerin bu haftaki sıcak gündemini ölçmeyi öneriyor.',o:[
  {l:'Anketi yaptır',s:'−200 bin ₺ · en büyük 12 ilin sıcak gündemini hemen öğren',c:200e3,rv:1,f:()=>'Anket sonuçları masanda.'},
  {l:'Gerek yok',s:'Bedava',f:()=>'Kendi sezgine güveniyorsun.'}]},
 {id:'saglik',e:'🏥',t:'Hastanede uzun kuyruklar',mk:(G,R)=>({i:PIX[rpick(R,['istanbul','ankara','izmir','bursa','antalya','adana','gaziantep','konya'])]}),d:x=>`${loc(PROV[x.i].ad)} hastaneler doldu taştı.`,o:[
  {l:'Hastaneyi ziyaret et',s:'1 zaman dilimi · ilde artış',sl:1,f:(G,k,x)=>{addShare(G,x.i,k,.025);return 'Sağlıkçılarla konuşman çok sevildi.'}},
  {l:'Sağlık planını açıkla',s:'Her yerde küçük artış',f:(G,k)=>{natSwing(G,k,.002);return 'Planın konuşuldu.'}}]},
 {id:'zam',e:'⛽',t:'Akaryakıta zam',mk:()=>({}),d:()=>'Benzine gece yarısı zam geldi.',o:[
  {l:'Zammı sert eleştir',s:'Kırsalda ve tarım illerinde artış',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].rural||META[i].agri)addShare(G,i,k,.008)});return 'Çiftçiler ve şoförler arkanda.'}},
  {l:'Çözüm önerisi sun',s:'Büyükşehirlerde artış',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].big)addShare(G,i,k,.006)});return 'Toplu taşıma önerin ilgi gördü.'}}]},
 {id:'elestiri',e:'🗯️',t:'Rakip seni hedef aldı',mk:(G,R,k)=>({r:rpick(R,G.C.map((c,j)=>j).filter(j=>j!==k&&!G.C[j].out))}),d:(x,G)=>`${G.C[x.r].n} canlı yayında seni "boş vaatler" ile suçladı.`,o:[
  {l:'Sert cevap ver',s:'Yüzde 55 şans: o kaybeder sen kazanırsın',f:(G,k,x,R)=>{if(R()<.55){natSwing(G,k,.005);natSwing(G,x.r,-.005);return 'Cevabın tokat gibi oldu!'}natSwing(G,k,-.005);return 'Kavga seni yıprattı.'}},
  {l:'Sakin kal',s:'Küçük ama kesin artış',f:(G,k)=>{natSwing(G,k,.002);return 'Olgunluğun takdir edildi.'}}]}];
const EVI=Object.fromEntries(EVT.map(e=>[e.id,e]));
function evOpt(G,k,ch){const ev=G.ev&&G.ev[k];if(!ev)return null;const E=EVI[ev.id];return E&&E.o[ch]}
function natSwing(G,k,g){for(let i=0;i<NP;i++){if(g>0)addShare(G,i,k,g*(1-G.sh[i][k]));else subShare(G,i,k,-g)}}

/* ---------- kartlar ---------- */
const CARDS=[
 {id:'genc',e:'🎸',ad:'Gençlik konseri',d:'Üniversite illerinde +%1,5',c:'#48d6ff',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].uni)addShare(G,i,k,.015)})}},
 {id:'ciftci',e:'🚜',ad:'Çiftçi şöleni',d:'Tarım illerinde +%1,5',c:'#9ccf4a',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].agri)addShare(G,i,k,.015)})}},
 {id:'sanayi',e:'🏭',ad:'Fabrika turu',d:'Sanayi illerinde +%1,5',c:'#9fb0c2',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].ind)addShare(G,i,k,.015)})}},
 {id:'sahil',e:'⛵',ad:'Sahil turu',d:'Kıyı illerinde +%1,2',c:'#2b8ef0',f:(G,k)=>{PROV.forEach((p,i)=>{if(META[i].coast)addShare(G,i,k,.012)})}},
 {id:'sehir',e:'🏙️',ad:'Büyükşehir buluşması',d:'En büyük 8 ilde +%1,4',c:'#e8b94a',f:(G,k)=>{PROV.map((p,i)=>i).sort((a,b)=>VOT[b]-VOT[a]).slice(0,8).forEach(i=>addShare(G,i,k,.014))}},
 {id:'unlu',e:'🌟',ad:'Ünlü desteği',d:'Tüm Türkiye\'de oy artışı',c:'#ffd977',f:(G,k)=>{natSwing(G,k,.006)}},
 {id:'pro',e:'🕶️',ad:'Profesyonel ekip',d:'Bu haftaki sabotajın korumalara takılmaz, karalamada yakalanmazsın',c:'#ff8a3d',now:1,f:()=>{}},
 {id:'siki',e:'🛡️',ad:'Sıkı güvenlik',d:'Bu hafta sana yapılan bütün sabotajlar boşa çıkar',c:'#3fe08a',now:1,f:()=>{}},
 {id:'seferber',e:'🙋',ad:'Gönüllü seferberliği',d:'Bu hafta +3 zaman dilimi',c:'#3fe08a',now:1,f:()=>{}},
 {id:'bagisci',e:'💰',ad:'Büyük bağışçı',d:'Hemen +1,2 milyon ₺',c:'#ffd977',now:1,f:()=>{}},
 {id:'sarki',e:'🎶',ad:'Kampanya şarkısı',d:'Rüzgâr +0,15 (bütün etkilerin artar)',c:'#c18cff',f:(G,k)=>{G.C[k].mom=clamp(G.C[k].mom+.15,.75,1.45)}},
 {id:'kilpayi',e:'⚖️',ad:'Kıl payı hamlesi',d:'Çekişmeli 6 ilde +%2',c:'#ff9ad0',f:(G,k)=>{PROV.map((p,i)=>i).filter(i=>{const s=G.sh[i],l=leaderOf(G,i);return Math.abs(s[l]-s[k])<.05}).sort((a,b)=>VOT[b]-VOT[a]).slice(0,6).forEach(i=>addShare(G,i,k,.02))}},
 {id:'kapi',e:'🚪',ad:'Kapı kapı gönüllüler',d:'Büro açtığın her ilde +%2',c:'#3fe08a',f:(G,k)=>{for(let i=0;i<NP;i++)if((G.bur[i]||[]).includes(k))addShare(G,i,k,.02)}},
 {id:'sosyal',e:'📲',ad:'Sosyal medya bombardımanı',d:'Her ilde küçük artış (Yıldız Partisi 2 kat)',c:'#48d6ff',f:(G,k)=>{natSwing(G,k,G.C[k].p==='yildiz'?.008:.004)}},
 {id:'afis',e:'🪧',ad:'Afiş savaşı',d:'Rakibin önde olduğu 10 ilde o −%0,8, sen +%0,4',c:'#ff8a3d',tg:1,f:(G,k,t)=>{PROV.map((p,i)=>i).filter(i=>leaderOf(G,i)===t).sort((a,b)=>VOT[b]-VOT[a]).slice(0,10).forEach(i=>{subShare(G,i,t,.008);addShare(G,i,k,.004)})}},
 {id:'yayin',e:'📺',ad:'Canlı yayın maratonu',d:'Her yerde artış ve rüzgâr +0,05',c:'#e8404a',f:(G,k)=>{natSwing(G,k,.004);G.C[k].mom=clamp(G.C[k].mom+.05,.75,1.45)}}];
const CI=Object.fromEntries(CARDS.map(c=>[c.id,c]));
function drawCard(G,k,R){const c=G.C[k];if(c.hand.length>=5)return;const pool=CARDS.filter(x=>!c.hand.includes(x.id));c.hand.push(rpick(R,pool).id)}

/* ---------- yeni oyun ---------- */
function newGame(o){const R=rng(o.seed||Date.now());
 const G={v2:1,ver:VER,seed:o.seed||Math.floor(Math.random()*1e9),wk:1,W:o.W||10,diff:o.diff||'normal',phase:'plan',mode:o.mode||'solo',t0:Date.now(),
  C:[],sh:[],base:[],bur:PROV.map(()=>[]),hot:[],plans:{},ev:{},rep:null,log:null,hist:[],feed:[],fin:null,r2:null};
 const humans=o.humans||[];const used=new Set(humans.map(h=>h.p));
 const nBots=Math.max(0,(o.total||4)-humans.length);const botParties=rshuf(R,PARTIES.filter(p=>!used.has(p.id)).map(p=>p.id)).slice(0,nBots);const bn=rshuf(R,BOTN);
 humans.forEach(h=>G.C.push(mkCand(G,h.n,h.p,1,h.uid||null,h.city)));
 botParties.forEach((p,j)=>{const c=mkCand(G,bn[j],p,0,null,rpick(R,[...Array(NP).keys()].filter(i=>PROV[i].pop>1)));c.bp=BOTP[j%BOTP.length].id;G.C.push(c)});
 for(let i=0;i<NP;i++){G.sh.push(G.C.map(c=>.12*regionMul(c,i)*(.85+R()*.3)));G.base.push(G.sh[i].map(v=>v*.7))}
 G.C.forEach((c,k)=>{for(let j=0;j<3;j++)drawCard(G,k,R)});
 weekStart(G);return G}
function mkCand(G,n,p,h,uid,city){return {n:String(n||'Aday').slice(0,22),p,h,uid,at:city==null?PIX.ankara:city,money:Math.round(3e6*(PI[p].m.budget||1)),mom:1,hand:[],up:{},lost:0,st:{mit:0,soh:0,bag:0,bur:0,km:0,cards:0,good:0,bad:0,clash:0,flips:0}}}
function weekStart(G){const R=rng(G.seed+G.wk*7919);G.hot=PROV.map((p,i)=>R()<.5?0:1);G.plans={};G.ev={};
 if(G.wk>1||G.phase==='tur2')G.C.forEach((c,k)=>{if(c.h&&!c.out){const pool=EVT.filter(e=>e.id!=='kar'||G.wk>2);const E=rpick(R,pool);const x=E.mk(G,R,k);if(E.id==='elestiri'&&x.r==null)return;G.ev[k]={id:E.id,...x}}})}
const isDebate=G=>G.phase==='tur2'||(G.phase==='plan'&&(G.wk===Math.ceil(G.W/2)||G.wk===G.W));

/* ---------- botlar ---------- */
function botPlan(G,k,R){const c=G.C[k],bp=BOTP.find(b=>b.id===c.bp)||BOTP[0],sm=DIFF[G.diff].smart;const plan={steps:[],ups:[],ads:[]};
 if(c.hand.length&&R()<bp.card){const id=rpick(R,c.hand);const card=CI[id];let tgt=null;if(card.tg){const n=natShares(G);const t=n.map((v,j)=>[v,j]).filter(([v,j])=>j!==k&&!G.C[j].out).sort((a,b)=>b[0]-a[0])[0];tgt=t?t[1]:null}if(!card.tg||tgt!=null)plan.card={id,tgt}}
 {const ag=(bp.id==='saldirgan'?.3:.08)*(G.diff==='zor'?1.3:G.diff==='kolay'?.6:1);const n=natShares(G);const t=n.map((v,j)=>[v,j]).filter(([v,j])=>j!==k&&!G.C[j].out).sort((a,b)=>b[0]-a[0])[R()<.65?0:1]||null;
  if(t&&R()<ag){const x=rpick(R,SAB);if(c.money>x.p+1.5e6)plan.sab={id:x.id,tgt:t[1]}}}
 if(c.money>2.4e6&&R()<.4){const cand=UPG.filter(u=>!hasU(c,u.id)&&c.money-u.p>1.3e6);if(cand.length)plan.ups.push(rpick(R,cand).id)}
 if(c.money>5e6&&R()<.6)plan.ads.push(Math.floor(R()*REGS.length));
 const tryAdd=s=>{const t={...plan,steps:[...plan.steps,s]};if(simPlan(G,k,t).ok){plan.steps.push(s);return true}return false};
 const visited=new Set([c.at]);let actsHere=0;
 for(let guard=0;guard<16;guard++){const sp=simPlan(G,k,plan);const left=sp.cap-sp.used;if(left<=0)break;const at=sp.at;
  if(actsHere<2){let done=false;
   if(actsHere===0&&!sp.soh[at]&&R()<.3)done=tryAdd({t:'act',a:'sohbet'});
   if(!done&&R()<bp.bur*.4&&PROV[at].pop>1.2&&!(G.bur[at]||[]).includes(k)&&sp.money>BURO+6e5)done=tryAdd({t:'act',a:'buro'});
   if(!done&&sp.money>=rallyCost(c,at)*1.15){const know=sp.soh[at]||R()<sm;const iss=know?G.hot[at]:Math.floor(R()*2);done=tryAdd({t:'act',a:'miting',iss,q:+(0.85+R()*.45*(.6+sm*.6)).toFixed(2)})}
   if(!done&&!sp.bag[at])done=tryAdd({t:'act',a:'bagis'});
   if(done){actsHere++;continue}}
  let best=null,bv=-1;
  for(let i=0;i<NP;i++){if(visited.has(i))continue;const ts=travelSlots(c,at,i);if(ts+1>left)continue;const s=G.sh[i],l=leaderOf(G,i);
   const close=1+(l===k?Math.max(0,.06-marginOf(G,i))*8:Math.max(0,.08-(s[l]-s[k]))*10);
   const v=Math.pow(VOT[i],.72)*(1-s[k])*close*regionMul(c,i)/(1+ts*(bp.id==='gezgin'?.35:.6))*(.75+R()*.5);if(v>bv){bv=v;best=i}}
  if(best==null||!tryAdd({t:'go',to:best}))break;visited.add(best);actsHere=0}
 if(isDebate(G))plan.deb=clamp(Math.round((R()*4-1.5)*(.6+sm*.6)),-3,3);
 return plan}

/* ---------- haftayı oynat ---------- */
function resolveWeek(G){const R=rng(G.seed+G.wk*104729+13);const feed=[],T=[],flipsBefore=PROV.map((p,i)=>leaderOf(G,i));const n0=natShares(G);
 const log=(txt,k,t)=>feed.push({t:t==null?0:t,k:k==null?-1:k,txt});
 const act=G.C.map((c,k)=>!c.out);
 G.C.forEach((c,k)=>{if(!act[k])return;if(!c.h||!G.plans[k]){G.plans[k]=botPlan(G,k,R);if(c.h)G.plans[k].auto=1}});
 // 0) sabotajlar (planlar çözülmeden önce)
 const MOD=G.C.map(()=>({first:0,each:0,bask:0})),sabL=[];const cardNow=(k,id)=>{const pl=G.plans[k];return pl&&pl.card&&pl.card.id===id&&G.C[k].hand.includes(id)};
 G.C.forEach((c,k)=>{if(!act[k])return;const pl=G.plans[k];const sb=pl.sab;if(!sb||!SBI[sb.id])return;const t=sb.tgt;const x=SBI[sb.id];if(t==null||t===k||!G.C[t]||G.C[t].out||c.money<x.p)return;
  c.money-=x.p;const T2=G.C[t];const rec={k,t,id:x.id,ok:0};sabL.push(rec);
  if(cardNow(t,'siki')){rec.why='siki';log(`🛡️ ${T2.n} sıkı güvenlik aldı: ${c.n} ekibinin ${x.ad.toLowerCase()} planı boşa çıktı`,t,.4);return}
  if(!cardNow(k,'pro')&&R()<secOf(T2)){rec.why='sec';log(`🛡️ ${T2.n} korumaları ${c.n} ekibinin ${x.e} ${x.ad.toLowerCase()} planını bozdu`,t,.5);return}
  rec.ok=1;c.st.sab=(c.st.sab||0)+1;const jam=hasU(T2,'jammer');
  if(x.id==='yol')MOD[t].first+=jam?1:2;
  else if(x.id==='ihbar')MOD[t].each=Math.max(MOD[t].each,jam?1:3);
  else if(x.id==='baskin')MOD[t].bask=1;
  else if(x.id==='kara'){const top=PROV.map((p,i)=>i).sort((a,b)=>G.sh[b][t]-G.sh[a][t]).slice(0,6);if(!cardNow(k,'pro')&&R()<.25){rec.ok=0;rec.why='yakalandi';top.forEach(i=>subShare(G,i,k,.01));log(`💥 ${c.n}, ${T2.n} hakkında karalama yaparken yakalandı! Kendi oyu düştü.`,k,1)}else{top.forEach(i=>subShare(G,i,t,.02));log(`📰 ${T2.n} hakkında çıkan haberler gündemi sarstı (${c.n} ekibi)`,k,1)}}});
 const SP=G.C.map((c,k)=>act[k]?simPlan(G,k,G.plans[k],MOD[k]):null);
 G.C.forEach((c,k)=>{if(!act[k])return;const tl=SP[k].tl;const by=sabL.filter(r=>r.t===k&&r.ok);
  tl.filter(s=>s.t==='go'&&s.blk).forEach((s,j)=>{const src=by.find(r=>r.id==='yol'&&j===0)||by.find(r=>r.id==='ihbar')||by[0];log(src&&src.id==='yol'?`🚧 ${c.n} konvoyunun ${PROV[s.to].ad} yolu kesildi! ${s.blk} dilim gecikme`:`🚨 ${c.n} konvoyu ${PROV[s.to].ad} yolunda çevirmeye takıldı (+${s.blk} dilim)`,k,s.s0+.3)});
  by.filter(r=>(r.id==='yol'||r.id==='ihbar')&&!tl.some(s=>s.t==='go'&&s.blk)).forEach(r=>log(`🚧 ${G.C[r.k].n} ekibi yolda bekledi ama ${c.n} bu hafta yola çıkmadı`,r.k,1))});
 // 1) olay kararları
 G.C.forEach((c,k)=>{const pl=G.plans[k];if(!act[k]||!c.h||pl.ev==null)return;const ev=G.ev[k];const E=ev&&EVI[ev.id];const o=E&&E.o[pl.ev];if(!o)return;if(o.c)c.money-=o.c;const r=o.f(G,k,ev,R);log(`${E.e} ${c.n}: ${r}`,k,0)});
 // 2) yükseltmeler, reklamlar, şimdiki kartlar
 G.C.forEach((c,k)=>{if(!act[k])return;const pl=G.plans[k];for(const u of pl.ups||[])if(UPI[u]&&!hasU(c,u)&&c.money>=UPI[u].p){c.money-=UPI[u].p;c.up[u]=1;log(`${UPI[u].e} ${c.n} ${UPI[u].ad.toLowerCase()} aldı.`,k,0)}
  if(pl.card&&c.hand.includes(pl.card.id)){const cd=CI[pl.card.id];if(cd.id==='bagisci')c.money+=1.2e6}});
 const lostNext=G.C.map(()=>0);
 // 3) adımlar zaman çizelgesi
 const evs=[];
 G.C.forEach((c,k)=>{if(!act[k])return;const sp=SP[k];
  for(const s of sp.tl){if(s.t==='go'){evs.push({k,ty:'go',from:s.from,to:s.to,t0:s.s0,t1:s.s1,cost:s.cost,blk:s.blk||0,md:s.md||''});}
   else evs.push({k,ty:'act',a:s.a,i:s.from,t0:s.s0,t1:s.s1,iss:s.iss,q:s.q==null?1:s.q,cost:s.cost})}});
 // meydan kapışması
 const mits=evs.filter(e=>e.ty==='act'&&e.a==='miting');
 for(const a of mits)for(const b of mits){if(a===b||a.k>=b.k||a.i!==b.i)continue;if(a.t0<b.t1&&b.t0<a.t1){const pa=actMul(G,a.k,a.i)*a.q*(.8+R()*.4),pb=actMul(G,b.k,b.i)*b.q*(.8+R()*.4);const w=pa>=pb?a:b,l=w===a?b:a;w.clash=1.3;l.clash=.7;w.beat=l.k;l.lostTo=w.k;G.C[w.k].st.clash++}}
 evs.sort((x,y)=>x.t1-y.t1||x.k-y.k);
 const mitCount={},cards=[];
 for(const e of evs){const c=G.C[e.k];
  if(e.ty==='go'){c.at=e.to;c.money-=e.cost||0;c.st.km+=route(e.from,e.to).km;continue}
  const i=e.i,s=G.sh[i][e.k];let g=0,txt='';
  if(e.a==='miting'){c.money-=e.cost;const key=e.k+'-'+i;mitCount[key]=(mitCount[key]||0)+1;const rep=mitCount[key]>1?.55:1;
   const iss=PISS[i][e.iss==null?0:e.iss];let im=e.iss===G.hot[i]?1.6:1.2;if(iss==='Tarım'&&pm(c).tarim)im*=pm(c).tarim;if((iss==='Eğitim'||iss==='Gençlik')&&pm(c).genc)im*=pm(c).genc;
   let boo=1;if(MOD[e.k].bask===1){MOD[e.k].bask=2;boo=.5;e.boo=1}g=.085*(1-s)*actMul(G,e.k,i)*im*e.q*(e.clash||1)*rep*(pm(c).rally||1)*(hasU(c,'ses')?1.12:1)*boo;g=addShare(G,i,e.k,g);
   if(e.beat!=null){const st=subShare(G,i,e.beat,.006);addShare(G,i,e.k,st)}
   c.st.mit++;if(e.q>=1.2)c.st.good++;if(e.q<.9)c.st.bad++;
   c.mom=clamp(c.mom+(e.q-1)*.08,.75,1.45);
   txt=e.boo?`📢 ${c.n} ${loc(PROV[i].ad)} mitingi yuhalandı! Baskın ekibi meydanı karıştırdı`:e.clash?(e.clash>1?`⚔️ ${loc(PROV[i].ad)} meydan kapışması! ${c.n}, ${G.C[e.beat].n} adayını bastırdı`:`⚔️ ${loc(PROV[i].ad)} ${c.n} meydanı kaptırdı`):`📣 ${c.n} ${loc(PROV[i].ad)} ${iss.toLowerCase()} mitingi yaptı${e.iss===G.hot[i]?' 🔥':''}`}
  else if(e.a==='sohbet'){g=.02*(1-s)*actMul(G,e.k,i)*(pm(c).chat||1)*(hasU(c,'medya')?1.2:1);g=addShare(G,i,e.k,g);c.st.soh++;txt=`☕ ${c.n} ${loc(PROV[i].ad)} halkla sohbet etti`}
  else if(e.a==='bagis'){const m=Math.round(140e3*Math.sqrt(PROV[i].pop)*(.6+s*3)*(pm(c).donate||1)/1e3)*1e3;c.money+=m;e.money=m;c.st.bag++;txt=`🍽️ ${c.n} ${loc(PROV[i].ad)} bağış topladı: +${TLs(m)}`}
  else if(e.a==='buro'){c.money-=e.cost;if(!G.bur[i].includes(e.k)){G.bur[i].push(e.k);G.base[i][e.k]=Math.min(.5,G.base[i][e.k]+.01)}g=addShare(G,i,e.k,.006);c.st.bur++;txt=`🏢 ${c.n} ${loc(PROV[i].ad)} seçim bürosu açtı`}
  e.g=g;if(txt&&(e.a!=='sohbet'||c.h))log(txt,e.k,e.t1)}
 // 4) reklamlar
 G.C.forEach((c,k)=>{if(!act[k])return;for(const r of G.plans[k].ads||[]){const cost=adCost(r);if(c.money<cost)continue;c.money-=cost;const mm=(pm(c).media||1)*(hasU(c,'medya')?1.3:1);REGS[r].i.forEach(i=>addShare(G,i,k,.011*(1-G.sh[i][k])*actMul(G,k,i)*mm));log(`📺 ${c.n} ${REGS[r].ad}'da televizyon reklamı verdi`,k,SLOTS*.3)}});
 // 5) kartlar
 G.C.forEach((c,k)=>{if(!act[k])return;const pl=G.plans[k];if(!pl.card||!c.hand.includes(pl.card.id))return;const cd=CI[pl.card.id];c.hand=c.hand.filter(x=>x!==cd.id);c.st.cards++;
  if(cd.tg&&(pl.card.tgt==null||!G.C[pl.card.tgt]||G.C[pl.card.tgt].out))return;
  log(`${cd.e} ${c.n}: ${cd.ad}${cd.tg?' → '+G.C[pl.card.tgt].n:''}`,k,SLOTS*.5);
  const before=G.C.map(x=>x.lost||0);cd.f(G,k,pl.card.tgt,R,(t)=>log(t,k,SLOTS*.55));G.C.forEach((x,j)=>{if((x.lost||0)>before[j]){lostNext[j]+=(x.lost-before[j]);x.lost=before[j]}})});
 // 6) tartışma
 if(isDebate(G)){const sc=G.C.map((c,k)=>act[k]?(G.plans[k].deb||0):-9);G.C.forEach((c,k)=>{if(!act[k])return;const d=sc[k];if(d>0)natSwing(G,k,.0035*d);else if(d<0)natSwing(G,k,.0025*d)});
  const bi=sc.indexOf(Math.max(...sc));log(`📺 Canlı yayın tartışmasını ${G.C[bi].n} kazandı!`,bi,SLOTS*.6)}
 // 7) haftalık soğuma ve bürolar
 const visit=G.C.map(()=>new Set());evs.forEach(e=>{if(e.ty==='act')visit[e.k].add(e.i)});
 for(let i=0;i<NP;i++)G.C.forEach((c,k)=>{if(!act[k])return;const hasB=G.bur[i].includes(k);if(hasB)addShare(G,i,k,.003*(1-G.sh[i][k]));if(visit[k].has(i))return;const ex=G.sh[i][k]-G.base[i][k];if(ex>0)G.sh[i][k]-=ex*.08*(pm(c).decay||1)*(hasB?.35:1)});
 // 8) para, rüzgâr, kartlar
 const n1=natShares(G);
 G.C.forEach((c,k)=>{if(!act[k])return;const aid=Math.round((450e3+5e6*n1[k])/1e3)*1e3;const up=G.bur.reduce((a,b)=>a+(b.includes(k)?40e3:0),0);const vb=vUpkeep(c);c.money+=aid-up-vb;c.aid=aid;c.upk=up;c.vbk=vb;
  c.mom=clamp(c.mom+(n1[k]>n0[k]?.03:-.03),.75,1.45);c.lost=lostNext[k];drawCard(G,k,R)});
 // 9) il el değiştirdi
 const flips=[];for(let i=0;i<NP;i++){const l=leaderOf(G,i);if(l!==flipsBefore[i]){flips.push({i,from:flipsBefore[i],to:l});G.C[l].st.flips++}}
 flips.sort((a,b)=>VOT[b.i]-VOT[a.i]).slice(0,4).forEach(f=>log(`🔄 ${PROV[f.i].ad} el değiştirdi: artık ${G.C[f.to].n} önde`,f.to,SLOTS-.5));
 feed.sort((a,b)=>a.t-b.t);
 G.log={wk:G.wk,evs:evs.map(e=>({k:e.k,ty:e.ty,from:e.from,to:e.to,i:e.i,a:e.a,t0:e.t0,t1:e.t1,g:e.g||0,clash:e.clash||0,money:e.money||0,blk:e.blk||0,md:e.md||'',boo:e.boo||0,iss:e.iss})),feed,sab:sabL,cap:Math.max(...SP.map(x=>x?x.cap:0),SLOTS)};
 G.rep={wk:G.wk,n0,n1,flips:flips.map(f=>({i:f.i,from:f.from,to:f.to})),news:mkNews(G,n0,n1,flips,evs)};
 G.hist.push(n1);
 // 10) sıradaki hafta
 if(G.phase==='tur2'){G.phase='final';G.fin=finalResult(G,G.r2.fin)}
 else if(G.wk>=G.W){const f=finalResult(G,null);if(f.sh[f.order[0]]>.5){G.phase='final';G.fin=f}else{G.phase='night1';G.fin=f}}
 else{G.wk++;weekStart(G)}
 return G}
function finalResult(G,only){const sh=finalShares(G,only);const order=sh.map((v,k)=>k).filter(k=>!only||only.includes(k)).sort((a,b)=>sh[b]-sh[a]);const won=PROV.map((p,i)=>{let b=-1,bv=-1;G.sh[i].forEach((v,k)=>{if((!only||only.includes(k))&&v>bv){bv=v;b=k}});return b});return {sh,order,won}}
function startRound2(G,choice){const f=G.fin;const fin=f.order.slice(0,2);const R=rng(G.seed+777);const end=[];
 G.C.forEach((c,k)=>{if(fin.includes(k))return;let to;if(choice&&choice[k]!==undefined)to=choice[k];else{const a=f.sh[fin[0]],b=f.sh[fin[1]];to=R()<.15?-1:(R()<a/(a+b)?fin[0]:fin[1])}end.push({k,to})});
 G.r2={fin,end};
 for(let i=0;i<NP;i++){const s=G.sh[i];const a=fin[0],b=fin[1];let pa=0,pb=0;s.forEach((v,k)=>{if(fin.includes(k))return;const e=end.find(x=>x.k===k);const pool=v*.85;s[k]=v*.15;const sa=s[a],sb=s[b],t=sa+sb||1;let wa=sa/t;if(e&&e.to===a)wa=.5+wa*.4;else if(e&&e.to===b)wa=.1+wa*.4;pa+=pool*wa;pb+=pool*(1-wa)});s[a]+=pa;s[b]+=pb}
 G.C.forEach((c,k)=>{if(!fin.includes(k))c.out=1});G.phase='tur2';G.wk=G.W+1;weekStart(G);G.phase='tur2'}
function mkNews(G,n0,n1,flips,evs){const out=[];const d=n1.map((v,k)=>v-n0[k]);const up=d.indexOf(Math.max(...d)),dn=d.indexOf(Math.min(...d));
 out.push({k:up,h:`${G.C[up].n} rüzgârı arkasına aldı`,s:`Bu hafta ${pp(d[up])} puanla en çok yükselen aday oldu.`});
 if(d[dn]<0)out.push({k:dn,h:`${G.C[dn].n} kan kaybediyor`,s:`Anketlerde ${pp(d[dn])} puan geriledi.`});
 const big=flips.sort((a,b)=>VOT[b.i]-VOT[a.i])[0];if(big)out.push({k:big.to,h:`${PROV[big.i].ad} el değiştirdi!`,s:`${G.C[big.to].n}, ${PROV[big.i].ad}'da ${G.C[big.from].n} adayını geçti.`});
 const cl=evs.find(e=>e.clash>1);if(cl)out.push({k:cl.k,h:`${loc(PROV[cl.i].ad)} meydan savaşı`,s:`${G.C[cl.k].n} aynı gün miting yapan ${G.C[cl.beat]?G.C[cl.beat].n:'rakibini'} gölgede bıraktı.`});
 return out}
function natRank(G,k){const n=natShares(G);return n.map((v,j)=>[v,j]).filter(([v,j])=>!G.C[j].out).sort((a,b)=>b[0]-a[0]).findIndex(x=>x[1]===k)+1}
