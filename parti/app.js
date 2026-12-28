'use strict';
// Parti Odası: ekran (host) + telefon (kumanda) + 3 motor (kart, blof, quiz). İçerik: content/*.js
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rast=a=>a[Math.floor(Math.random()*a.length)];
const norm=s=>String(s).toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Play Store build (TWA) never shows adult (18) packs: Play policy bans sexual content.
const UYG=(()=>{try{if(/[?&]kaynak=app/.test(location.search)||document.referrer.startsWith('android-app://'))localStorage.setItem('tparti-uyg','1');return localStorage.getItem('tparti-uyg')==='1'}catch(e){return /kaynak=app/.test(location.search)}})();
const app=$('#app'),PAK=(window.PAKETLER||[]).filter(x=>!(UYG&&x.kategori==='18')),ON='tparti-';
const ICKI_NOT='Su ya da meyve suyu da olur. Sorumlu iç.';
const PAS_NOT='Herkes istediği zaman Pas diyebilir. Ceza yok.';
const KATLAR={genel:'Genel',icki:'İçki Oyunları',18:'+18 Çiftler/Arkadaşlar',ozel:'Senin paketlerin'};
const MOTOR={kart:'Kart',blof:'Blöf',quiz:'Bilgi yarışı',cark:'Çark',anlat:'Anlat',cizim:'Çizim',casus:'Casus',bomba:'Bomba',hizli:'Hızlı Buton',ikimiz:'Aynı Kafa',siralama:'Sırala'};
const MOTOR_IKON={kart:'🃏',blof:'🤥',quiz:'🧠',cark:'🎡',anlat:'🗣️',cizim:'🎨',casus:'🕵️',bomba:'💣',hizli:'⚡',ikimiz:'🤝',siralama:'🔢'};
const ZT=new Set(); // tek telefon zamanlayıcıları: oyun bitince/çıkınca topluca iptal
const zm=(f,ms,iv)=>{const t=(iv?setInterval:setTimeout)(()=>{if(!iv)ZT.delete(t);f()},ms);ZT.add(t);return t};
const zTemiz=()=>{ZT.forEach(t=>{clearTimeout(t);clearInterval(t)});ZT.clear()};
let G=null,T=null,L=null; // G: ev sahibi durumu, T: telefon durumu, L: tek telefon durumu
/* ---------- GÖRSEL EFEKTLER (oyun mantığına dokunmaz) ---------- */
const RM=matchMedia('(prefers-reduced-motion:reduce)');
const ORENK=['#c8146b','#b8251e','#b34400','#8f5400','#1e6f2d','#0a7352','#0b6b7a','#1d52c9','#4b39c6','#7a2bc2','#a31b94','#9e1946'];
const AVATAR=['🦊','🐼','🐸','🦁','🐙','🦄','🐝','🐧','🦋','🦖','🤖','👾','🎃','🌟','🔥','🍕'];
const avTemiz=v=>typeof v==='string'&&AVATAR.includes(v)?v:'';
const rcTemiz=v=>typeof v==='string'&&ORENK.includes(v)?v:'';
const renk=s=>ORENK[Math.abs([...s].reduce((a,c)=>a*31+c.codePointAt(0)|0,7))%ORENK.length];
const duyur=m=>{const e=$('#sr');if(!e||!m)return;e.textContent='';setTimeout(()=>{e.textContent=m},30)};
const bas=s=>esc([...(s||'?')][0].toLocaleUpperCase('tr'));
const oyAv=p=>p&&p.av?esc(p.av):bas(p?p.ad:'?');
const oyRenk=p=>p&&p.rc?p.rc:renk(p?p.ad:'');
function kopyala(metin,tamam){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(metin).then(()=>tamam&&tamam()).catch(()=>kopyaYedek(metin,tamam));
  kopyaYedek(metin,tamam);
}
function kopyaYedek(metin,tamam){
  try{const a=document.createElement('textarea');a.value=metin;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();document.execCommand('copy');a.remove();if(tamam)tamam()}catch(e){}
}
function lev(a,b){
  if(a===b)return 0;
  const m=a.length,n=b.length;
  if(!m)return n;if(!n)return m;
  if(Math.abs(m-n)>2)return 3;
  let p=Array.from({length:n+1},(_,i)=>i);
  for(let i=1;i<=m;i++){
    const c=[i];
    for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
    p=c;
  }
  return p[n];
}
function avSecHtml(av,rc){
  return `<div class="av-sec"><div class="av-ust"><span class="av-on" id="avon" style="--pc:${rc||ORENK[0]}">${av?esc(av):'?'}</span><span class="av-bil">Avatar & renk (isteğe bağlı)</span><button type="button" class="chip av-rst" id="avrst">🎲 Rastgele</button></div><div class="av-grid" role="group" aria-label="Avatar seçimi"><button type="button" class="av-b" data-av="" aria-pressed="${!av}" title="Baş harf">Aa</button>${AVATAR.map(e=>`<button type="button" class="av-b" data-av="${e}" aria-pressed="${av===e}" aria-label="Avatar ${e}">${e}</button>`).join('')}</div><div class="rc-grid" role="group" aria-label="Renk seçimi"><button type="button" class="rc-b rc-oto" data-rc="" aria-pressed="${!rc}" title="Otomatik renk">Oto</button>${ORENK.map((c,i)=>`<button type="button" class="rc-b" data-rc="${c}" aria-pressed="${rc===c}" aria-label="Renk ${i+1}" style="--c:${c}"></button>`).join('')}</div></div>`;
}
function avSecKur(root,st,adInp){
  const gunc=()=>{
    const on=$('#avon',root);if(!on)return;
    const ad=adInp?adInp.value.trim():'';
    on.style.setProperty('--pc',st.rc||(ad?renk(ad):ORENK[0]));
    on.innerHTML=st.av?esc(st.av):(ad?bas(ad):'?');
    root.querySelectorAll('.av-b').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.av===st.av)));
    root.querySelectorAll('.rc-b').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rc===st.rc)));
  };
  root.querySelectorAll('.av-b').forEach(b=>b.onclick=()=>{st.av=avTemiz(b.dataset.av);gunc();tit(15)});
  root.querySelectorAll('.rc-b').forEach(b=>b.onclick=()=>{st.rc=rcTemiz(b.dataset.rc);gunc();tit(15)});
  const rst=$('#avrst',root);
  if(rst)rst.onclick=()=>{st.av=rast(AVATAR);st.rc=rast(ORENK);gunc();tit(20)};
  if(adInp)adInp.addEventListener('input',gunc);
  gunc();
  return gunc;
}
const tit=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
document.addEventListener('click',e=>{if(e.target.closest('.tel .btn'))tit(30)});
const SAKA=['Telefonu bırakma, sıra sana gelebilir.','Ekrana bak, yüzlere bak, ipuçları orada.','Su iç. Oyun uzun sürebilir.','Bir sonraki turda herkes hazır olsun.','Kimin yalan söylediğini yüzünden anlarsın.','Boş vakit yok: arkadaşını izle.'];
const FOK=`<svg class="tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"/></svg>`;
const NOKTA='<div class="nokta" aria-hidden="true"><i></i><i></i><i></i></div>';
function konfeti(){
  const c=document.createElement('canvas'),x=c.getContext('2d'),w=c.width=innerWidth,h=c.height=innerHeight,R=['#ffc800','#ffffff','#ff4fa3','#4f86ff','#2fd58c','#ff8a3d','#a77bff'];
  c.className='konfeti';document.body.appendChild(c);
  const P=Array.from({length:90},(_,i)=>({x:i%2?w*.08:w*.92,y:h*.7,vx:(i%2?1:-1)*(4+Math.random()*10),vy:-Math.random()*19-6,s:7+Math.random()*8,r:Math.random()*6,vr:Math.random()-.5,c:R[i%7]}));
  let f=0;
  (function ciz(){
    x.clearRect(0,0,w,h);
    P.forEach(p=>{p.vy+=.45;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});
    if(++f<130)requestAnimationFrame(ciz);else c.remove();
  })();
}
// Sayıları 0'dan say, kazanan/doğru cevap/bitiş ekranında konfeti patlat.
function efekt(){
  const bit=$('.bitis'),pod=bit&&$('.pod',bit);
  if(bit){
    if(RM.matches||!pod)ses('fanfar');
    else{
      if($('.pd.p3',pod))zm(()=>ses('pod3'),180);
      if($('.pd.p2',pod))zm(()=>ses('pod2'),880);
      zm(()=>{ses('fanfar');konfeti()},1680);
    }
  }else if($('.patla'))ses('patla');else if($('.sik.son'))ses($('.sik.son~.sira b')?'dogru':'yanlis');else if($('.sec-l.son,.bar.w'))ses('ac');
  if(RM.matches)return;
  app.querySelectorAll('[data-c]').forEach(e=>{
    const n=+e.dataset.c,s=e.dataset.s||'',t0=performance.now();
    const f=t=>{const k=Math.min(1,(t-t0)/700);e.textContent=Math.round(n*(1-(1-k)**3))+s;if(k<1)requestAnimationFrame(f)};
    f(t0);
  });
  if($('.sik.son~.sira b,.sec-l.son,.bar.w')||(bit&&!pod))konfeti();
}

function temizle(){
  zTemiz();L=null;yansit('');const kum=$('#kum');if(kum){kum.remove();window.kumanda=null}
  if(G){clearInterval(G.zt);const p=G.peer;Object.values(G.oy).forEach(o=>{try{o.conn.send({t:'kapat'})}catch(e){}});setTimeout(()=>{try{p.destroy()}catch(e){}},400);G=null}
  if(T){T.dur=true;clearTimeout(T.rt);clearTimeout(T.ct);try{T.peer.destroy()}catch(e){}T=null}
}
function hataGoster(m){
  app.innerHTML=`<section class="orta"><p class="hata" role="alert">${esc(m)}</p><button class="btn b" id="g">Ana menü</button></section>`;
  $('#g').onclick=ana;
}
const harf=(s,o)=>[...s].map((c,i)=>`<i style="--i:${i+o}">${c}</i>`).join('');
function ana(){
  temizle();
  history.replaceState(null,'',location.pathname);
  const eksik=document.querySelectorAll('script[src^="content/"]').length-(window.PAKETLER||[]).length;
  const oniz=Object.entries(MOTOR).filter(([k])=>PAK.some(x=>x.motor===k)).map(([k,v])=>`<span class="och m-${k}">${MOTOR_IKON[k]} ${esc(v)}</span>`).join('');
  app.innerHTML=`<section class="giris">
    <div class="marka"><h1 class="logo" aria-label="Parti Odası"><span class="l1" aria-hidden="true">${harf('Parti',0)}</span><span class="l2" aria-hidden="true">${harf('Odası',5)}</span></h1>
      <p class="alt">2–12 oyuncu · Kurulum yok</p>
    </div>
    <div class="secimler">
      <button class="btn b" id="kur">Oda Kur<small>Arkadaşlarını kodla davet et</small></button>
      <form class="hizli-kat" id="hk">
        <input id="hkod" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="KOD" aria-label="4 harfli oda kodu">
        <button class="btn" id="kat">Odaya Katıl</button>
      </form>
      <button class="btn t" id="yer">Tek telefon<small>Telefonu elden ele verin</small></button>
    </div>
    <details class="turler"><summary>Hangi oyunlar var?</summary><div class="oniz">${oniz}</div></details>
    ${eksik>0?'<p role="alert">Bazı oyunlar yüklenemedi. <a href="">Tekrar yükle</a></p>':''}
    <footer class="mini"><a href="https://www.dilsadseker.dev/" target="_blank" rel="noopener">Dılşad Şeker</a> yapımı</footer>
  </section>`;
  $('#kur').onclick=odaKur;$('#yer').onclick=yerelKur;
  $('#hk').onsubmit=e=>{
    e.preventDefault();
    const k=$('#hkod').value.trim().toLocaleUpperCase('tr').replace(/[^A-Z]/g,'').slice(0,4);
    if(!k)return katilEkr();
    if(k.length<4)return katilEkr('Kod 4 harften oluşur.',k);
    katilEkr('',k);
  };
}

/* ---------- TELEFON ---------- */
function katilEkr(msg,onKod){
  temizle();
  const kod=(onKod!==undefined?onKod:(new URLSearchParams(location.search).get('oda')||localStorage.getItem('tparti-kod')||'')).toUpperCase().slice(0,4);
  const st={av:avTemiz(localStorage.getItem('tparti-av')||''),rc:rcTemiz(localStorage.getItem('tparti-rc')||'')};
  app.innerHTML=`<form class="orta" id="f"><h2>Odaya Katıl</h2>${msg?`<p class="hata" role="alert">${esc(msg)}</p>`:''}<label>Oda kodu<input id="k" maxlength="4" autocapitalize="characters" autocomplete="off" value="${esc(kod)}" required${msg&&!/isim/i.test(msg)?' aria-invalid="true"':''}></label><label>Adın<input id="a" maxlength="14" autocomplete="nickname" value="${esc(localStorage.getItem('tparti-ad')||'')}" required${msg&&/isim/i.test(msg)?' aria-invalid="true"':''}></label>${avSecHtml(st.av,st.rc)}<button class="btn b">Katıl</button><button type="button" class="btn" id="geri">Ana menü</button></form>`;
  avSecKur($('#f'),st,$('#a'));
  $('#f').onsubmit=e=>{
    e.preventDefault();
    const k=$('#k'),a=$('#a');
    const kod=k.value.trim().toUpperCase(),ad=a.value.trim();
    const alan=!/^[A-Z]{4}$/.test(kod)?k:!ad?a:null;
    if(alan){
      alan.setCustomValidity(alan===k?'Oda kodu 4 harften oluşur.':'Adını yaz.');
      alan.oninput=()=>alan.setCustomValidity('');
      alan.reportValidity();return;
    }
    telBaglan(kod,ad,st.av,st.rc);
  };
  $('#geri').onclick=ana;
  if(msg){const i=$('[aria-invalid]');if(i){i.focus();i.select()}}
  else if(onKod&&onKod.length===4){const a=$('#a');if(a)a.focus()}
}
const telUst=()=>`<div class="ustb"><div class="kim" style="--pc:${oyRenk(T)}"><span class="av">${oyAv(T)}</span>${esc(T.ad)}</div><div class="odak" aria-label="Oda kodu ${esc(T.kod)}">Oda <b>${esc(T.kod)}</b></div></div><button type="button" class="cik" id="cik">Odadan çık</button>`;
function telMesaj(m,geri){
  app.innerHTML=`<section class="tel">${T?telUst():''}<div class="bilet" aria-live="polite"><p class="buyuk">${esc(m)}</p>${geri?'':NOKTA}</div>${geri?'<button class="btn" id="g">Ana menü</button>':''}</section>`;
  if(geri)$('#g').onclick=ana;
}
function telBaglan(kod,ad,av,rc){
  if(!/^[A-Z]{4}$/.test(kod))return katilEkr('Oda kodu 4 harften oluşur.',kod);
  if(!ad)return katilEkr('İsim gerekli.',kod);
  if(typeof Peer==='undefined')return hataGoster('PeerJS yüklenemedi. İnternet bağlantını kontrol et.');
  av=avTemiz(av!==undefined?av:(T?T.av:localStorage.getItem('tparti-av')||''));
  rc=rcTemiz(rc!==undefined?rc:(T?T.rc:localStorage.getItem('tparti-rc')||''));
  localStorage.setItem('tparti-kod',kod);localStorage.setItem('tparti-ad',ad);
  localStorage.setItem('tparti-av',av);localStorage.setItem('tparti-rc',rc);
  // sekme başına jeton: aynı tarayıcıda ikinci sekme aynı isimle ilkini düşürmesin (yenileme jetonu korur)
  let tok=sessionStorage.getItem('tparti-tok');if(!tok)sessionStorage.setItem('tparti-tok',tok=Math.random().toString(36).slice(2));
  const ok=T&&T.ok,v=T&&T.v,yok=T&&T.yok||0;
  temizle();
  const t=T={kod,ad,av,rc,tok,ok,v,yok};
  const kop=m=>{
    if(T!==t||t.dur||t.rt)return;
    clearTimeout(t.ct);
    if(!t.ok)return katilEkr(m||'Bağlantı kurulamadı.',kod);
    telMesaj('Bağlantı koptu. Yeniden deneniyor…',true);
    t.rt=setTimeout(()=>telBaglan(kod,ad,av,rc),2500);
  };
  telMesaj('Bağlanıyor…',true);
  t.ct=setTimeout(()=>kop('Bağlantı zaman aşımına uğradı.'),12000);
  const peer=t.peer=new Peer();
  peer.on('error',e=>{const y=e.type==='peer-unavailable';if(y&&++t.yok>=5)t.ok=false;kop(y?'Oda bulunamadı.':'Bağlantı hatası: '+e.type)});
  peer.on('open',()=>{
    const c=t.c=peer.connect(ON+kod,{reliable:true});
    c.on('open',()=>{c.send({t:'katil',ad,tok,av,rc})});
    c.on('data',m=>telVeri(t,m));
    c.on('error',()=>kop());
    c.on('close',()=>kop());
  });
}
// ev sahibi aynı telefondan oynarken kumanda çerçevesi: sıra gelince açılır, beklerken ekran görünür
if(parent!==window)document.documentElement.classList.add('ic');
const kumGoster=a=>{if(parent!==window&&parent.kumanda)parent.kumanda(a)};
function benDe(){
  if($('#kum'))return window.kumanda(true);
  const w=document.createElement('div');w.id='kum';
  w.innerHTML=`<iframe title="Kumandam" src="${location.pathname}?oda=${G.kod}"></iframe><button type="button" class="btn b" id="kb"></button>`;
  document.body.append(w);
  window.kumanda=a=>{w.classList.toggle('acik',a);const kb=$('#kb');kb.textContent=a?'📺 Ekranı göster':'🎮 Kumandam';kb.setAttribute('aria-expanded',String(!!a))};
  $('#kb').onclick=()=>window.kumanda(!w.classList.contains('acik'));
  window.kumanda(true);
}
// TV yokken (ev sahibi telefonda) ortak ekranın salt okunur kopyası diğer telefonlara gider
// shortcut: sayaç değiştikçe ekranın tamamı yeniden gider; yavaş bağlantıda takılırsa yalnız değişen parça gönderilsin
function ayna(){
  if(!G)return;
  let h='';
  if(G.faz!=='lobi'&&G.faz!=='baglan'&&($('#kum')||innerWidth<=800)){
    const k=app.cloneNode(true),cv=app.querySelectorAll('canvas');
    k.querySelectorAll('canvas').forEach((c,i)=>{const g=new Image();g.src=cv[i].toDataURL('image/jpeg',.6);g.className=c.className;c.replaceWith(g)});
    k.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
    h=k.innerHTML;
  }
  Object.values(G.oy).forEach(p=>{if(p.bagli&&p.yh!==h){p.yh=h;try{p.conn.send({t:'yansi',h})}catch(e){}}});
}
setInterval(ayna,600);
// gelen HTML başka cihazdan: betik, olay özniteliği ve dış adres ayıklanır
function yansit(h){
  let y=$('.yansi');
  if(!h){if(y)y.remove();return}
  const d=new DOMParser().parseFromString(h,'text/html');
  d.querySelectorAll('script,iframe,object,embed,link,meta,style,base,form,a').forEach(e=>e.remove());
  d.querySelectorAll('img:not([src^="data:"])').forEach(e=>e.remove());
  d.querySelectorAll('*').forEach(e=>[...e.attributes].forEach(a=>{if(/^on|^id$|action$/i.test(a.name)||/href$/i.test(a.name)&&a.value[0]!=='#')e.removeAttribute(a.name)}));
  if(!y){y=document.createElement('div');y.className='yansi';y.setAttribute('aria-label','Ortak ekran');app.after(y)}
  y.replaceChildren(...d.body.childNodes);
}
function telVeri(t,m){
  if(T!==t||t.dur||t.rt)return;
  if(m.t==='yansi'){if(parent===window)yansit(m.h);return}
  if(m.t==='kapat'||m.t==='atildi')yansit('');
  if(m.t==='tamam'){clearTimeout(t.ct);t.ok=true;t.yok=0;t.ad=m.ad;t.av=avTemiz(m.av);t.rc=rcTemiz(m.rc);if(!t.v){telMesaj('Odadasın. Ekrana bak.');kumGoster(false)}}
  else if(m.t==='hata'){if(!t.ok)katilEkr(m.m,t.kod);else telEkran(t.v,m.m)}
  else if(m.t==='atildi'){t.dur=true;clearTimeout(t.rt);clearTimeout(t.ct);kumGoster(false);telMesaj(m.m||'Ev sahibi seni odadan çıkardı.',true);try{t.peer.destroy()}catch(e){}}
  else if(m.t==='kapat'){t.dur=true;clearTimeout(t.rt);clearTimeout(t.ct);telMesaj('Oda kapandı.',true)}
  else if(m.t==='ekran'){t.v=m.v;telEkran(m.v)}
}
const yerlerHtml=l=>Array.isArray(l)&&l.length?`<div class="yer-k"><p class="mini">Olası yerler (dokunarak ele):</p><div class="yerler">${l.map((x,i)=>`<button type="button" class="chip yer" data-y="${i}" aria-pressed="false">${esc(x)}</button>`).join('')}</div></div>`:'';
const yerlerKur=root=>root.querySelectorAll('.yer').forEach(b=>b.onclick=()=>{const a=b.classList.toggle('elendi');b.setAttribute('aria-pressed',String(a));tit(15)});
function telEkran(v,err){
  if(!v)return;
  const ic=parent!==window;
  let h=`<section class="tel">${telUst()}`;
  if(ic&&v.gizli&&v.tur==='bekle'){
    h+=`<div class="bilet" aria-live="polite"><p class="buyuk" id="gm">Gizli rolün hazır</p><p class="alt" id="ga">Başkası ekrana bakmıyorken dokun.</p></div><button type="button" class="btn b" id="gac">Rolü göster</button>${yerlerHtml(v.yerler)}`;
    app.innerHTML=h+'</section>';
    yerlerKur(app);
    kumGoster(true);
    let ac=false;
    $('#gac').onclick=()=>{ac=!ac;$('#gm').textContent=ac?(v.m||''):'Gizli rolün hazır';$('#ga').textContent=ac?'Tekrar dokunarak gizleyebilirsin.':'Başkası ekrana bakmıyorken dokun.';$('#gac').textContent=ac?'Rolü gizle':'Rolü göster'};
    return;
  }
  if(ic&&v.gizli&&v.tur==='sec'&&T&&T.acikR!==v.r){
    h+=`<div class="bilet" aria-live="polite"><p class="buyuk">Sıra sende!</p><p class="alt">Başkası ekrana bakmıyorken dokun.</p></div><button type="button" class="btn b" id="gac">Kelimeyi göster</button>`;
    app.innerHTML=h+'</section>';
    if(!err)tit(60);
    kumGoster(true);
    $('#gac').onclick=()=>{T.acikR=v.r;telEkran(v,err)};
    return;
  }
  if(ic&&v.gizli&&v.tur==='ciz'){
    h+=`<div class="giz-bar"><span id="gkel">Kelime gizli</span><button type="button" class="chip" id="gac">Göster</button></div>`;
  }else{
    if(v.baslik)h+=`<h2>${esc(v.baslik)}</h2>`;
    if(v.soru)h+=`<p class="soru-t">${esc(v.soru)}</p>`;
  }
  if(err)h+=`<p class="hata" role="alert">${esc(err)}</p>`;
  if(v.tur==='sec')h+='<div class="sec">'+v.secenekler.map((s,i)=>`<button class="btn sb" data-i="${i}">${esc(s.e)}</button>`).join('')+'</div>';
  else if(v.tur==='yaz')h+=`<form id="yf"><input id="yi" maxlength="80" autocomplete="off" placeholder="${esc(v.ipucu||'')}" required><button class="btn b">Gönder</button></form>`;
  else if(v.tur==='ciz')h+=cizHtml();
  else if(v.tur==='tahmin')h+=`<form id="yf"><input id="yi" maxlength="40" autocomplete="off" autocapitalize="off" placeholder="${esc(v.ipucu||'')}" required><button class="btn b">Tahmin et</button></form>`;
  else if(v.tur==='sirala')h+=sirH(v.secenekler);
  else if(v.ok||/^Cevabın alındı/.test(v.m||''))h+=`<div class="bilet gitti" aria-live="polite">${FOK}<p class="buyuk">Cevabın gitti</p><p class="alt">Diğerleri bekleniyor…</p></div>`;
  else if(v.bitis)h+=`<div class="bilet son-ozet" aria-live="polite"><p class="buyuk">${esc(v.m||'')}</p>${v.alt?`<p class="alt">${esc(v.alt)}</p>`:''}</div>`;
  else h+=`<div class="bilet" aria-live="polite"><p class="buyuk">${esc(v.m||'')}</p>${v.yerler?'':NOKTA}</div>${yerlerHtml(v.yerler)}${v.yerler?'':`<p class="saka">${esc(rast(SAKA))}</p>`}`;
  if(v.pas)h+='<button class="btn pas" id="pas">Pas</button>';
  app.innerHTML=h+'</section>';
  yerlerKur(app);
  if(ic&&v.gizli&&v.tur==='ciz'){
    let ac=false;
    $('#gac').onclick=()=>{ac=!ac;$('#gkel').textContent=ac?(v.baslik||''):'Kelime gizli';$('#gac').textContent=ac?'Gizle':'Göster'};
  }
  if(!err&&v.tur!=='bekle')tit(60);
  if(!err)kumGoster(v.tur!=='bekle'||!!v.gizli);
  const yolla=x=>{try{T.c.send(x)}catch(e){}tit([20,40,20]);telEkran({tur:'bekle',ok:1})};
  app.querySelectorAll('.sb').forEach(b=>b.onclick=()=>yolla({t:'cevap',r:v.r,v:v.secenekler[b.dataset.i].k}));
  const yf=$('#yf');if(yf){yf.onsubmit=e=>{e.preventDefault();if(v.tur==='tahmin'){try{T.c.send({t:'cevap',r:v.r,v:$('#yi').value})}catch(x){}$('#yi').value='';tit(20)}else yolla({t:'cevap',r:v.r,v:$('#yi').value})};$('#yi').focus()}
  if(v.tur==='ciz')cizKur(app,x=>{try{T.c.send({t:'cevap',r:v.r,v:x})}catch(e){}},v.iz);
  if(v.tur==='sirala')sirKur(v.secenekler,x=>yolla({t:'cevap',r:v.r,v:x}));
  const ps=$('#pas');if(ps)ps.onclick=()=>{try{T.c.send({t:'pas'})}catch(e){}telEkran({tur:'bekle',m:'Pas geçtin. Sorun değil.'})};
}

/* ---------- EV SAHİBİ: oda ve bağlantı ---------- */
function odaKur(){
  temizle();
  if(typeof Peer==='undefined')return hataGoster('PeerJS yüklenemedi. İnternet bağlantını kontrol et.');
  G={oy:Object.create(null),kat:'genel',yet:false,r:0,faz:'baglan'};
  app.innerHTML='<section class="orta"><p class="buyuk" role="status">Oda hazırlanıyor…</p><button class="btn" id="geri">Vazgeç</button></section>';
  $('#geri').onclick=ana;
  const dur=m=>{temizle();hataGoster(m)};
  zm(()=>dur('Oda kurulamadı. İnternet bağlantını kontrol edip tekrar dene.'),12000);
  const g=G,H='ABCDEFGHJKLMNPRSTUVYZ';
  const dene=()=>{
    g.kod=Array.from({length:4},()=>H[Math.floor(Math.random()*H.length)]).join('');
    const p=g.peer=new Peer(ON+g.kod);
    p.on('open',()=>{if(G===g&&g.faz==='baglan')lobi()});
    p.on('connection',c=>{if(G===g&&g.peer===p)baglan(c);else c.close()});
    p.on('error',e=>{if(G!==g||g.peer!==p)return;if(e.type==='unavailable-id'&&g.faz==='baglan'){p.destroy();dene()}else if(g.faz==='baglan')dur('Bağlantı hatası: '+e.type)});
    p.on('disconnected',()=>{if(G===g&&!p.destroyed)try{p.reconnect()}catch(e){}});
  };
  dene();
}
function baglan(c){
  const oda=G;
  c.on('data',m=>{
    if(G!==oda||!m)return;
    if(m.t==='katil')return katil(c,m);
    const p=c._p;if(!p||p.conn!==c)return;
    if(m.t==='cevap'){if(!(G.ozel&&G.ozel(p,m)))cevap(p,m)}else if(m.t==='pas'&&G.pas)G.pas(p);
  });
  c.on('close',()=>{const p=c._p;if(G===oda&&p&&p.conn===c&&!p.atildi){p.bagli=false;duyur(p.ad+' bağlantısı koptu.');lobiCiz();kontrol()}});
}
function katil(c,m){
  const ad=String(m.ad||'').trim().slice(0,14),key=ad.toLocaleLowerCase('tr');
  if(!ad)return c.send({t:'hata',m:'İsim gerekli.'});
  const av=avTemiz(m.av),rc=rcTemiz(m.rc);
  let p=G.oy[key];
  if(p&&p.bagli&&p.tok!==m.tok)return c.send({t:'hata',m:'Bu isim odada var, başka isim seç'});
  const yeni=!p;
  if(!p){
    if(Object.keys(G.oy).length>=12)return c.send({t:'hata',m:'Oda dolu (en çok 12 oyuncu).'});
    p=G.oy[key]={ad,puan:0,seri:0,av,rc};
  }else{
    p.av=av;p.rc=rc;
  }
  const eski=p.conn;
  p.conn=c;c._p=p;p.bagli=true;p.tok=m.tok;p.yh=null;p.atildi=false;
  if(eski&&eski!==c)try{eski.close()}catch(e){}
  c.send({t:'tamam',ad:p.ad,av:p.av,rc:p.rc});
  if(yeni)ses('katil');
  duyur(p.ad+' odaya katıldı.');
  const t=G.topla;
  gonder(p,t&&t.cev[p.ad]!==undefined?{tur:'bekle',m:'Cevabın alındı. Diğerleri bekleniyor…'}:G.faz==='bitis'?bitisMesaj(p):p.ekran||{tur:'bekle',m:G.faz==='oyun'?'Ekrana bak. Sıradaki turda sen de oynarsın.':'Oda hazır. Oyun seçilmesini bekle.'});
  lobiCiz();kontrol();
}
function gonder(p,v){p.ekran=v;if(p.bagli)try{p.conn.send({t:'ekran',v})}catch(e){}}
const pBul=a=>Object.values(G.oy).find(p=>p.ad===a);

/* ---------- EV SAHİBİ: lobi ---------- */
function lobi(){
  zTemiz();clearInterval(G.zt);if(G.gece){G.gece.o=null;G.gece.son=0}G.faz='lobi';G.pakGor=false;G.r++;G.topla=null;G.pas=null;G.ozel=G.ct=null;
  Object.values(G.oy).forEach(p=>gonder(p,{tur:'bekle',m:'Oda hazır. Oyun seçilmesini bekle.'}));
  const url=location.href.split(/[?#]/)[0]+'?oda='+G.kod;
  app.innerHTML=`<div class="lobi"><aside class="yan"><div class="etiket" id="kode">Oda kodu <small>(kopyalamak için dokun)</small></div><button type="button" class="kod" id="kodk" aria-label="Oda kodu ${G.kod}, kopyalamak için dokun" title="Kodu kopyala">${[...G.kod].map(c=>`<span>${c}</span>`).join('')}</button><div class="qrk"><canvas id="qr" width="240" height="240"></canvas></div><button type="button" class="btn k pay" id="pay">🔗 Davet linkini paylaş</button><p class="mini">QR kodu okut veya <b>${esc(location.host+location.pathname)}</b> adresinde kodu gir.</p><button type="button" class="btn b" id="ben">📱 Ben de oynayacağım</button><h3>Oyuncular <span id="n"></span></h3><ul id="oyl" class="oyl"></ul></aside><section class="ana"><div class="arac"><div class="satir"><h2>Oyun seç</h2><details class="daha"><summary class="chip">☰ Menü</summary><div class="fil"><span class="sg">${msH()}<button class="btn k" id="yet"></button><button class="btn k" id="menu">Ana menüye dön</button></span></div><div class="fil" id="ek"></div></details></div><div class="fil" id="fil" role="group" aria-label="Oyun türü"></div></div><div id="kat"></div></section></div>`;
  G.s1=G.s2=null;
  $('#menu').onclick=ana;$('#yet').onclick=yetToggle;$('#ben').onclick=benDe;
  let kt1=0,kt2=0;
  $('#kodk').onclick=()=>{
    kopyala(G.kod,()=>{
      const e=$('#kode');
      if(e)e.textContent='Kod kopyalandı ✓';
      duyur('Oda kodu kopyalandı.');
      clearTimeout(kt1);kt1=setTimeout(()=>{const e2=$('#kode');if(e2)e2.innerHTML='Oda kodu <small>(kopyalamak için dokun)</small>'},2000);
    });
  };
  $('#pay').onclick=()=>{
    const kopyaUrl=()=>kopyala(url,()=>{
      const b=$('#pay');
      if(b)b.textContent='Kopyalandı ✓';
      duyur('Davet linki kopyalandı.');
      clearTimeout(kt2);kt2=setTimeout(()=>{const b2=$('#pay');if(b2)b2.textContent='🔗 Davet linkini paylaş'},2000);
    });
    if(navigator.share)navigator.share({title:'Parti Odası',text:'Oda kodu: '+G.kod,url}).catch(e=>{if(e&&e.name!=='AbortError')kopyaUrl()});
    else kopyaUrl();
  };
  $('#oyl').onclick=e=>{
    const x=e.target.closest('.x');if(!x)return;
    const key=x.dataset.k,p=G.oy[key];if(!p)return;
    p.atildi=true;
    const c=p.conn;
    try{c.send({t:'atildi',m:'Ev sahibi seni odadan çıkardı.'})}catch(err){}
    delete G.oy[key];
    setTimeout(()=>{try{c.close()}catch(err){}},150);
    duyur(p.ad+' odadan çıkarıldı.');
    lobiCiz();
  };
  $('#fil').onclick=e=>{const c=e.target.closest('.chip');if(!c)return;G.fil=c.dataset.f;lobiCiz();const n=$(`#fil [data-f="${G.fil||''}"]`);if(n)n.focus()};
  $('#kat').onclick=e=>katTik(e,basla);
  const qr=$('#qr');
  try{QRCode.toCanvas(qr,url,{width:240,margin:4},err=>{if(err)qr.parentElement.hidden=true})}catch(e){qr.parentElement.hidden=true}
  ekCiz();lobiCiz();
}
function lobiCiz(){
  if(!G||G.faz!=='lobi'||!$('#kat'))return;
  const o=Object.values(G.oy),b=o.filter(p=>p.bagli).length;
  // yalnız değişen parça çizilir: düğümler sabit kalsın, tıklamalar bayat düğüme gitmesin
  const s1=o.map(p=>p.ad+(p.bagli?1:0)+(p.av||'')+(p.rc||'')).join('|');
  if(s1!==G.s1){
    G.s1=s1;$('#n').textContent='('+b+')';
    const gor=G.gor||(G.gor=new Set());
    $('#oyl').innerHTML=o.length?o.map(p=>{const yn=!gor.has(p.ad);gor.add(p.ad);return `<li class="${p.bagli?'':'kop'} ${yn?'yeni':''}" style="--pc:${oyRenk(p)}"><span class="av">${oyAv(p)}</span><span class="oad">${esc(p.ad)}</span><button type="button" class="x" data-k="${esc(p.ad.toLocaleLowerCase('tr'))}" aria-label="${esc(p.ad)} çıkar">×</button></li>`}).join(''):'<li class="bos">Henüz kimse yok. Telefondan koda gir.</li>';
  }
  const gk=[...(G.yet?['genel','icki','18']:['genel']),'ozel'],ml=TP().filter(x=>gk.includes(x.kategori));
  if(G.fil&&!ml.some(x=>x.motor===G.fil))G.fil='';
  const s2=[b,G.yet?1:0,G.fil||'',ml.length].join('|');
  if(s2===G.s2)return;
  G.s2=s2;
  $('#yet').textContent='Yetişkin bölümleri: '+(G.yet?'Açık':'Kapalı');
  const sy={};ml.forEach(x=>sy[x.motor]=(sy[x.motor]||0)+1);
  $('#fil').innerHTML=[['','Hepsi',ml.length],...Object.keys(MOTOR).filter(m=>sy[m]).map(m=>[m,MOTOR[m],sy[m]])].map(([m,l,n])=>`<button type="button" class="chip" data-f="${m}" aria-pressed="${(G.fil||'')===m}">${l} <b>${n}</b></button>`).join('')+`<span class="say">${ml.filter(x=>b>=x.minOyuncu).length} oyun şimdi oynanabilir</span>`;
  const NOT={genel:'',icki:ICKI_NOT,18:'Yalnızca yetişkinler için. '+PAS_NOT};
  const yn=!G.pakGor;G.pakGor=true;
  const pak=x=>{const eks=x.minOyuncu-b;return `<button class="pak m-${x.motor}" data-id="${esc(x.id)}" ${eks>0?`disabled title="En az ${x.minOyuncu} oyuncu gerekli (${eks} kişi daha lazım)"`:''}>${rozet(x.id)}<i class="mt">${{kart:'KART',blof:'BLÖF',quiz:'BİLGİ'}[x.motor]||MOTOR[x.motor]}</i><b>${esc(x.ad)}</b><span>${esc(x.aciklama)}</span>${eks>0?`<em class="eks">En az ${x.minOyuncu} kişi (+${eks} daha)</em>`:`<em>en az ${x.minOyuncu} oyuncu</em>`}</button>`};
  $('#fil').hidden=!G.tum;
  $('#kat').innerHTML=!G.tum?sade(ml,pak):AZ_GOSTER+gk.map(k=>{const l=ml.filter(x=>x.kategori===k&&(!G.fil||x.motor===G.fil));return l.length?`<section class="kat k-${k}"><header class="kh"><h2>${KATLAR[k]}</h2><span class="say">${l.length} oyun</span>${NOT[k]?`<p class="not">${NOT[k]}</p>`:''}</header><div class="pg${l.length>=5?' f':''}${yn?' yeni':''}">${l.map(pak).join('')}</div></section>`:''}).join('')+(G.yet?'':'<p class="not">İçki ve +18 bölümleri kapalı. Menüden aç.</p>');
}
function yetToggle(){
  const S=G||L,ciz=()=>G?lobiCiz():yerelCiz();
  if(S.yet){S.yet=false;return ciz()}
  if(localStorage.getItem('tparti-yas')){S.yet=true;return ciz()}
  const m=$('#modal');m.hidden=false;setTimeout(()=>{const e=$('#ev');if(e)e.focus()},0);
  m.innerHTML='<div class="kutu"><h2>Yetişkin içerik</h2><p>Bu bölümler yalnızca 18 yaşından büyükler içindir.</p><button class="btn b" id="ev">18 yaşından büyüğüm</button><button class="btn" id="vz">Vazgeç</button></div>';
  $('#ev').onclick=()=>{localStorage.setItem('tparti-yas','1');S.yet=true;m.hidden=true;ciz()};
  $('#vz').onclick=()=>{m.hidden=true};
}
function basla(id){
  const pk=TP().find(x=>x.id===id);
  if(!pk||Object.values(G.oy).filter(p=>p.bagli).length<pk.minOyuncu)return;
  G.pk=pk;G.faz='oyun';G.sr=null;Object.values(G.oy).forEach(p=>{p.puan=0;p.seri=0});
  ({kart,blof,quiz,cark,anlat,cizim,casus,bomba,hizli,ikimiz,siralama})[pk.motor]();
}

/* ---------- EV SAHİBİ: ortak yardımcılar ---------- */
let kk=''; // son damgalanan kartın anahtarı: yeniden çizimde (sonuç vb.) animasyon tekrar oynamasın
function host(h,sonra){
  const ilk=!$('.oyun'),pk=G.pk,not=pk.kategori==='icki'?ICKI_NOT:pk.kategori==='18'?PAS_NOT:'';
  app.innerHTML=`<div class="oyun k-${pk.kategori} m-${pk.motor}"><header class="ust"><b>${esc(pk.ad)}</b><span id="say" aria-live="polite"></span><span id="zam" class="zam"></span>${msH()}<button class="btn k" id="lb">Oyunu bırak</button></header><div class="zbar"><i id="zb"></i></div><main class="govde">${h}</main>${not?`<footer class="not">${not}</footer>`:''}</div>`;
  const kt=$('.kart'),no=$('.kart .no');
  if(kt&&no&&!/(Sonuç|Doğru cevap)$/.test(no.textContent)){const sm=$('.kart .soru small'),k=no.textContent+'|'+(sm?sm.textContent:'');if(ilk||k!==kk)kt.classList.add('yeni');kk=k}
  if(no){const sr=$('.kart .soru');duyur(no.textContent+(sr?': '+sr.textContent.trim().slice(0,100):''))}
  $('#lb').onclick=()=>{if(confirm('Oyun bırakılsın mı?'))lobi();else $('#lb').blur()};
  const s=$('#sonra');if(s){s.insertAdjacentHTML('beforeend','<kbd>Boşluk</kbd>');if(sonra)s.onclick=sonra}
  const b=$('#bit');if(b)b.onclick=()=>{if(confirm('Oyunu bitirip sonuçlara geçilsin mi?'))bitis()};
  siraAnim();efekt();
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const m=$('#modal');
    if(m&&!m.hidden){m.hidden=true;m.innerHTML='';return}
    const d=$('details.daha[open]');
    if(d){d.open=false;const sm=$('summary',d);if(sm)sm.focus();return}
    const k=$('#kum.acik');
    if(k&&window.kumanda){window.kumanda(false);const kb=$('#kb');if(kb)kb.focus();return}
    if(parent!==window&&parent.kumanda)parent.kumanda(false);
    return;
  }
  const s=(G||L)&&!$('#modal:not([hidden])')&&$('#sonra');
  if(s&&!e.repeat&&(e.key==='Enter'||e.key===' ')&&!/INPUT|TEXTAREA|BUTTON|SELECT|CANVAS/.test(e.target.tagName)&&!e.target.isContentEditable&&!$('.cizw,.cv,input,textarea')){e.preventDefault();s.click()}
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'){e.target.hidden=true;e.target.innerHTML=''}});
const iptal=()=>{const t=G&&G.topla;if(t){t.bitis=true;G.topla=null}if(G)clearInterval(G.zt)};
function sayac(){const t=G&&G.topla,e=$('#say');if(e)e.textContent=t?Object.keys(t.cev).length+'/'+[...t.gerekli].filter(p=>p.bagli||t.cev[p.ad]!==undefined).length+' cevap':''}
// Tüm oyunculara görünüm gönder, cevapları topla; herkes cevaplayınca ya da süre dolunca bitti(cev) çağrılır.
function topla(gorunum,sure,bitti,dogrula){
  iptal();
  const t={r:++G.r,cev:Object.create(null),t0:Date.now(),bitti,dogrula,bitis:false,gerekli:new Set()};
  G.topla=t;
  Object.values(G.oy).forEach(p=>{
    const v=gorunum(p);
    if(v&&v.tur!=='bekle')t.gerekli.add(p);
    gonder(p,v?{...v,r:t.r}:{tur:'bekle',m:'Bu turda beklemedesin.'});
  });
  if(sure){
    const son=Date.now()+sure*1000,zb=$('#zb');
    if(zb){zb.style.animationDuration=sure+'s';zb.className='go'}
    G.zt=setInterval(()=>{const k=Math.max(0,Math.ceil((son-Date.now())/1000)),e=$('#zam'),zz=$('.zbar');if(e)e.textContent=k+' sn';if(zz)zz.classList.toggle('son',k<=5);sonTik(k);if(k<=0)bitir(t)},250);
  }
  kontrol();
}
function bitir(t){if(t.bitis)return;t.bitis=true;if(G.topla===t)G.topla=null;clearInterval(G.zt);t.gerekli.forEach(p=>{if(t.cev[p.ad]===undefined)gonder(p,{tur:'bekle',m:'Süre doldu. Ekrana bak.'})});t.bitti(t.cev)}
function kontrol(){
  const t=G&&G.topla;if(!t||t.bitis)return;
  sayac();
  const bag=[...t.gerekli].filter(p=>p.bagli);
  if(bag.length&&bag.every(p=>t.cev[p.ad]!==undefined))bitir(t);
}
function cevap(p,m){
  const t=G.topla;
  if(!t||m.r!==t.r||!t.gerekli.has(p)||t.cev[p.ad]!==undefined)return;
  if(t.dogrula){const e=t.dogrula(p,m.v);if(e)return p.conn.send({t:'hata',m:e})}
  t.cev[p.ad]={v:m.v,ms:Date.now()-t.t0};
  kontrol();
}
const pasTopla=p=>{const t=G.topla;if(t&&t.gerekli.has(p)&&t.cev[p.ad]===undefined){t.cev[p.ad]={pas:1};kontrol()}};
// aynı harf/noktalama düzeni: gerçek cevap belli olmasın
const duz=s=>String(s).trim().replace(/[.!]+$/,'').toLocaleLowerCase('tr');
const barlar=(l,top)=>'<div class="barlar">'+l.map(x=>`<div class="bar ${x.w?'w':''}"><i style="--w:${top?x.n/top:0}"></i><span>${esc(x.e)}</span><b data-c="${x.n}">${x.n}</b></div>`).join('')+'</div>';
const OY=()=>Object.values((G||L).oy); // ev sahibi ya da tek telefon oyuncuları
const podyum=()=>{
  const s=OY().sort((a,b)=>b.puan-a.puan);
  return '<div class="pod">'+[1,0,2].filter(i=>s[i]).map(i=>`<div class="pd p${i+1}" style="--pc:${oyRenk(s[i])}"><span class="av">${oyAv(s[i])}</span><b>${esc(s[i].ad)}</b><div class="blok"><em data-c="${s[i].puan}">${s[i].puan}</em></div></div>`).join('')+'</div>'+(s.length>3?'<ol class="skor" style="--s:3">'+s.slice(3,12).map(p=>`<li><span class="av k-av" style="--pc:${oyRenk(p)}">${oyAv(p)}</span><span class="sad">${esc(p.ad)}</span><b data-c="${p.puan}">${p.puan}</b></li>`).join('')+'</ol>':'');
};
const skorH=k=>'<div class="skw"><div class="etiket">Puan durumu</div><ol class="skor">'+OY().sort((a,b)=>b.puan-a.puan).slice(0,k).map((p,i)=>`<li class="${i?'':'w'}" data-a="${esc(p.ad)}"><span class="av k-av" style="--pc:${oyRenk(p)}">${oyAv(p)}</span><span class="sad">${esc(p.ad)}</span>${i||!p.puan?'':'<em class="stp">Önde</em>'}<b data-c="${p.puan}">${p.puan}</b></li>`).join('')+'</ol>'+yudum()+'</div>';
// Sıralama değişince satırlar eski yerinden yeni yerine kayar (FLIP, yalnız transform)
function siraAnim(){
  const L=[...app.querySelectorAll('.skor li[data-a]')],pr=G.sr,yn={};
  Object.values(G.oy).sort((a,b)=>b.puan-a.puan).forEach((p,i)=>yn[p.ad]=i);
  G.sr=yn;
  if(!pr||L.length<2)return;
  const st=L[1].offsetTop-L[0].offsetTop;
  L.forEach(li=>{const a=li.dataset.a,d=Math.max(-4,Math.min(4,pr[a]-yn[a]));
    if(!d||isNaN(d))return;
    if(d>0)li.insertAdjacentHTML('afterbegin',`<i class="yuk">▲${d}</i>`);
    if(!RM.matches)li.animate([{transform:`translateY(${d*st}px)`},{transform:'none'}],{duration:700,delay:350,easing:'cubic-bezier(.2,1,.3,1)',fill:'backwards'});
  });
}

function bitisMesaj(p){
  const puanli=(G.gece&&G.gece.son)||(G.pk&&G.pk.motor!=='kart');
  if(!puanli)return {tur:'bekle',bitis:1,m:'Oyun bitti!',alt:'Ekrana bak.'};
  const s=sirali(),sira=s.findIndex(x=>x.puan===p.puan)+1;
  const md=sira===1?'🏆 ':sira===2?'🥈 ':sira===3?'🥉 ':'';
  return {tur:'bekle',bitis:1,m:`${md}${sira}. oldun · ${p.puan} puan`,alt:'Sonuçlar ekranda!'};
}
function bitis(){
  iptal();G.faz='bitis';G.pas=G.ozel=G.ct=null;
  if(geceAdim(basla,lobi)){
    Object.values(G.oy).forEach(p=>gonder(p,{tur:'bekle',m:'Oyun bitti. Sıradaki oyun hazırlanıyor…'}));
    return;
  }
  Object.values(G.oy).forEach(p=>gonder(p,bitisMesaj(p)));
  bitisEkr(lobi);
}

/* ---------- MOTOR 1: KART ---------- */
function kart(){
  const pk=G.pk,n=Math.min(turSay(15),pk.items.length),deste=kar(pk.items).slice(0,n),k18=pk.kategori==='18',ic=pk.kategori==='icki',m=pk.mod;
  let i=0;
  const sonraki=()=>{
    iptal();G.pas=null;
    if(i>=n)return bitis();
    const it=deste[i++],hepsi=Object.values(G.oy),bag=hepsi.filter(p=>p.bagli);
    const kh=(metin,alt='')=>`<div class="kart"><div class="no">${i}/${n}</div><div class="soru">${pk.onek?`<small>${esc(pk.onek)}</small>`:''}${metin}</div>${alt}</div><div class="alt-sira"><button class="btn b" id="sonra">Sıradaki</button><button class="btn k" id="bit">Oyunu bitir</button></div>`;
    const bekle=(k,msg,pas)=>hepsi.forEach(p=>gonder(p,p===k?{tur:'bekle',m:msg,pas}:{tur:'bekle',m:k.ad+' cevaplıyor.'}));
    if(m==='siradaki'){
      const k=rast(bag.length?bag:hepsi);
      host(kh(esc(it),`<div class="sira">Sıra: <b>${esc(k.ad)}</b></div><div id="ps" class="sira" aria-live="polite"></div>`),sonraki);
      bekle(k,'Sıra sende! Ekrana bak.',k18);
      G.pas=p=>{if(p!==k)return;$('#ps').textContent=k.ad+' pas dedi. Sorun değil, sıradaki karta geç.';Object.values(G.oy).forEach(q=>gonder(q,{tur:'bekle',m:q===k?'Pas geçtin. Sorun değil.':k.ad+' pas dedi.'}))};
    }else if(m==='dc'){
      const k=rast(bag.length?bag:hepsi);
      const goster=tur=>{
        host(kh(`<small>${tur==='d'?'Doğruluk':'Cesaret'} · ${esc(k.ad)}</small>${esc(it[tur==='d'?0:1])}`,'<div id="ps" class="sira" aria-live="polite"></div>'),sonraki);
        bekle(k,(tur==='d'?'Doğruluk':'Cesaret')+' geldi. Ekrana bak.',true);
        G.pas=p=>{if(p!==k)return;$('#ps').textContent=k.ad+' pas dedi. Sorun değil.';Object.values(G.oy).forEach(q=>gonder(q,{tur:'bekle',m:q===k?'Pas geçtin. Sorun değil.':k.ad+' pas dedi.'}))};
      };
      host(kh(`<span class="vurgu">${esc(k.ad)}</span> seçiyor: Doğruluk mu, Cesaret mi?`),sonraki);
      G.pas=p=>{if(p!==k)return;iptal();G.pas=null;host(kh(esc(k.ad)+' pas dedi. Sorun değil.'),sonraki);Object.values(G.oy).forEach(q=>gonder(q,{tur:'bekle',m:q===k?'Pas geçtin. Sorun değil.':k.ad+' pas dedi.'}))};
      topla(p=>p===k?{tur:'sec',baslik:'Doğruluk mu, Cesaret mi?',secenekler:[{k:'d',e:'Doğruluk'},{k:'c',e:'Cesaret'}],pas:true}:{tur:'bekle',m:k.ad+' seçiyor.'},sureA(45),cev=>{
        const c=cev[k.ad];goster(c&&(c.v==='d'||c.v==='c')?c.v:rast(['d','c']));
      },(p,v)=>v==='d'||v==='c'?null:'Geçersiz seçim.');
    }else if(m==='oyla'){
      const aday=bag.length>1?bag:hepsi;
      host(kh(esc(it),'<div class="sira">Telefonundan oy ver.</div>'),sonraki);
      G.pas=pasTopla;
      topla(p=>({tur:'sec',baslik:'Kim?',soru:it,secenekler:aday.filter(q=>q!==p).map(q=>({k:q.ad,e:q.ad})),pas:k18}),sureA(30),cev=>{
        const s=Object.create(null);Object.values(cev).forEach(c=>{if(c.v!==undefined)s[c.v]=(s[c.v]||0)+1});
        const mx=Math.max(0,...Object.values(s)),sira=Object.entries(s).sort((a,b)=>b[1]-a[1]),kz=sira.filter(x=>x[1]===mx).map(x=>x[0]);
        const sm=mx?kz.join(', ')+(ic?' bir yudum içer.':' kazandı.'):'Kimse oy vermedi.';
        Object.values(G.oy).forEach(p=>{if(cev[p.ad])gonder(p,{tur:'bekle',m:sm})});
        host(kh(esc(it),(mx?barlar(sira.map(([a,c])=>({e:a,n:c,w:c===mx})),mx)+`<div class="sira"><b>${esc(kz.join(', '))}</b>${ic?' bir yudum içer.':' kazandı.'}</div>`:'<div class="sira">Kimse oy vermedi.</div>')),sonraki);
      },(p,v)=>aday.some(q=>q.ad===v&&q!==p)?null:'Geçersiz oy.');
    }else if(m==='evethayir'){
      host(kh(esc(it),'<div class="sira">Telefonundan cevapla.</div>'),sonraki);
      G.pas=pasTopla;
      topla(p=>({tur:'sec',baslik:'Yaptın mı?',soru:(pk.onek?pk.onek+' ':'')+it,secenekler:[{k:'e',e:'Yaptım'},{k:'h',e:'Yapmadım'}],pas:k18}),sureA(30),cev=>{
        const ev=Object.entries(cev).filter(x=>x[1].v==='e').map(x=>x[0]);
        Object.values(G.oy).forEach(p=>{if(cev[p.ad])gonder(p,{tur:'bekle',m:ev.length?ev.length+' kişi yaptı.':'Kimse yapmadı.'})});
        host(kh(esc(it),`<div class="sira"><b>${ev.length}</b> kişi yaptı${ev.length?': '+esc(ev.join(', ')):'.'}</div>${ic&&ev.length?'<div class="sira">Yapanlar bir yudum içer.</div>':''}`),sonraki);
      },(p,v)=>v==='e'||v==='h'?null:'Geçersiz seçim.');
    }else{ // ikili
      const iki=(s,n)=>{const t=(n?n[0]+n[1]:0)||1,w=n&&n[0]!==n[1]?(n[0]>n[1]?0:1):-1;return `<div class="ikili">${[0,1].map(j=>`<div class="${w===j?'w':''}">${esc(it[j])}${n?`${(q=>`<b data-c="${q}" data-s="%">${q}%</b>`)(Math.round(n[j]*100/t))}<small>${n[j]} kişi</small>`:''}</div>`).join('<span>mı</span>')}</div>`};
      host(kh(iki(it),'<div class="sira">Telefonundan seç.</div>'),sonraki);
      G.pas=pasTopla;
      topla(p=>({tur:'sec',baslik:'Hangisi?',secenekler:[{k:0,e:it[0]},{k:1,e:it[1]}],pas:k18}),sureA(30),cev=>{
        const s=[0,0];Object.values(cev).forEach(c=>{if(c.v===0||c.v===1)s[c.v]++});
        Object.values(G.oy).forEach(p=>{if(cev[p.ad])gonder(p,{tur:'bekle',m:'Sonuçlar ekranda.'})});
        host(kh(iki(it,s)),sonraki);
      },(p,v)=>v===0||v===1?null:'Geçersiz seçim.');
    }
  };
  sonraki();
}

/* ---------- MOTOR 2: BLÖF ---------- */
function blof(){
  const pk=G.pk,n=Math.min(turSay(5),pk.items.length),deste=kar(pk.items).slice(0,n),L='ABCDEFGHIJKLM';
  let i=0;
  const goster=s=>pk.sablon.replace('{s}',esc(s));
  const tur=()=>{
    if(i>=n)return bitis();
    const [soru,gercek]=deste[i++],say=`${i}/${n}`;
    host(`<div class="kart"><div class="no">${say} · ${esc(pk.yonerge)}</div><div class="soru">${goster(soru)}</div><div class="sira">Telefonuna yaz. Gerçek gibi görünsün!</div></div>`);
    topla(p=>({tur:'yaz',baslik:pk.yonerge,soru:pk.sablon.replace('{s}',soru),ipucu:'Uydurma cevabın'}),sureA(75),cev=>oy(soru,gercek,say,cev),(p,v)=>{
      v=String(v||'').trim();
      return !norm(v)?'Boş olmaz.':norm(v)===norm(gercek)?'Bu çok gerçek! Başka bir şey uydur.':null;
    });
  };
  const oy=(soru,gercek,say,cev)=>{
    const mp=new Map();
    Object.entries(cev).forEach(([ad,c])=>{const v=duz(String(c.v).slice(0,80)),k=norm(v);if(!mp.has(k))mp.set(k,{e:v,sahip:[]});mp.get(k).sahip.push(ad)});
    mp.set('\0gercek',{e:duz(gercek),sahip:[],g:1});
    const op=kar([...mp.values()]);
    host(`<div class="kart"><div class="no">${say} · Oylama</div><div class="soru">${goster(soru)}</div><ol class="sec-l">${op.map((o,j)=>`<li><b>${L[j]}</b>${esc(o.e)}</li>`).join('')}</ol></div>`);
    topla(p=>({tur:'sec',baslik:'Hangisi gerçek?',soru:pk.sablon.replace('{s}',soru),secenekler:op.map((o,j)=>({k:j,e:L[j]+'. '+o.e})).filter((_,j)=>!op[j].sahip.includes(p.ad))}),sureA(40),c2=>sonuc(soru,say,op,c2),
      (p,v)=>Number.isInteger(v)&&op[v]&&!op[v].sahip.includes(p.ad)?null:'Geçersiz seçim.');
  };
  const sonuc=(soru,say,op,c2)=>{
    const oyc=op.map(()=>[]),d={};
    Object.entries(c2).forEach(([a,c])=>{if(Number.isInteger(c.v)&&oyc[c.v])oyc[c.v].push(a)});
    const ekle=(a,x)=>d[a]=(d[a]||0)+x;
    op.forEach((o,j)=>{if(o.g)oyc[j].forEach(a=>ekle(a,2));else o.sahip.forEach(a=>{ekle(a,oyc[j].length);ist('yal',a,oyc[j].length)})});
    Object.entries(d).forEach(([a,x])=>{const p=pBul(a);if(p)p.puan+=x});
    Object.values(G.oy).forEach(p=>{if(c2[p.ad])gonder(p,{tur:'bekle',m:d[p.ad]?'Bu tur +'+d[p.ad]+' puan! Ekrana bak.':'Sonuçlar ekranda.'})});
    host(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${goster(soru)}</div><ol class="sec-l son">${op.map((o,j)=>`<li class="${o.g?'w':''}"><b>${L[j]}</b>${esc(o.e)}<small>${o.g?'GERÇEK CEVAP':'Yazan: '+esc(o.sahip.join(', '))} · Oy: ${oyc[j].length?esc(oyc[j].join(', ')):'-'}</small></li>`).join('')}</ol>${Object.keys(d).length?'<div class="sira">'+Object.entries(d).map(([a,x])=>`${esc(a)} <b>+${x}</b>`).join(' · ')+'</div>':''}</div>${skorH(5)}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur);
  };
  tur();
}

/* ---------- MOTOR 4: ÇARK ---------- */
const CR=['#d4177f','#2457e6','#ffc800','#0a8754','#d64a0b','#7a3ff0','#0e7490','#c8102e'];
const cpt=(r,d)=>`${(r*Math.sin(d*Math.PI/180)).toFixed(2)} ${(-r*Math.cos(d*Math.PI/180)).toFixed(2)}`;
function carkSl(items){let a=kar(items);while(a.length<8)a=a.concat(kar(items));return a.slice(0,8)}
function carkSvg(sl){
  const a=360/sl.length;
  return `<div class="cark"><i class="ok"></i><svg viewBox="-100 -100 200 200" aria-hidden="true">${sl.map((t,j)=>`<path d="M0 0L${cpt(96,j*a)}A96 96 0 0 1 ${cpt(96,(j+1)*a)}Z" fill="${CR[j%8]}" stroke="#fff" stroke-width="1.2"/><text transform="rotate(${(j+.5)*a-90})" x="88" y="2.4" text-anchor="end" font-size="7" font-weight="800" fill="${j%8===2?'#2a1458':'#fff'}">${esc(t.length>18?t.slice(0,17)+'…':t)}</text>`).join('')}<circle r="9" fill="#fff"/></svg></div>`;
}
// Çarkı idx. dilimde durdurur; bitince f, ama yalnız ok() hâlâ doğruysa (oyun bırakıldıysa çağrılmaz).
function carkDon(idx,n,f,ok){
  const s=$('.cark svg'),a=360/n;
  if(!s)return;
  if(RM.matches){s.querySelectorAll('path').forEach((p,j)=>p.style.opacity=j===idx?1:.3);return f()}
  s.getBoundingClientRect();
  s.style.transition='transform 3.5s cubic-bezier(.12,.6,.1,1)';
  s.style.transform=`rotate(${1800-(idx+.5)*a+(Math.random()-.5)*a*.7}deg)`;
  for(let i=1;i<=22;i++)zm(()=>{if(ok())ses('tik')},3500*(1-(1-i/22)**(1/3)));
  zm(()=>{if(ok())f()},3700);
}
function cark(){
  const pk=G.pk,n=turSay(12);
  let i=0;
  const tur=()=>{
    iptal();G.pas=null;
    if(i>=n)return bitis();
    const hepsi=Object.values(G.oy),bag=hepsi.filter(p=>p.bagli),l=bag.length?bag:hepsi,k=l[i%l.length],say=`${++i}/${n}`,rid=G.ct={};
    const sl=carkSl(pk.items),idx=Math.floor(Math.random()*sl.length),t=sl[idx];
    host(`<div class="kart"><div class="no">${say}</div><div class="sira">Sıra: <b>${esc(k.ad)}</b></div>${carkSvg(sl)}<div class="sira">${esc(k.ad)}, telefonundan Çevir'e bas.</div></div>`);
    topla(p=>p===k?{tur:'sec',baslik:'Çarkı çevir',secenekler:[{k:1,e:'Çevir'}]}:{tur:'bekle',m:'Ekrana bak.'},sureA(20),()=>{
      Object.values(G.oy).forEach(p=>gonder(p,{tur:'bekle',m:'Çark dönüyor…'}));
      carkDon(idx,sl.length,()=>{
        host(`<div class="kart"><div class="no">${say} · Görev</div><div class="soru">${esc(t)}</div><div class="sira">Sıra: <b>${esc(k.ad)}</b></div></div>`);
        topla(p=>p===k?{tur:'sec',baslik:'Yaptın mı?',soru:t,secenekler:[{k:'e',e:'Yaptım'},{k:'h',e:'Pas'}]}:{tur:'bekle',m:k.ad+' yapıyor.'},sureA(60),cev=>{
          const c=cev[k.ad],ok=c&&c.v==='e';if(ok)k.puan++;
          Object.values(G.oy).forEach(p=>{if(p===k&&!c)return;gonder(p,{tur:'bekle',m:ok?(p===k?'Yaptın! +1 puan.':k.ad+' yaptı! +1 puan.'):(p===k?'Pas geçtin.':k.ad+' pas geçti.')})});
          host(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${esc(t)}</div><div class="sira">${ok?`${esc(k.ad)} <b>+1</b>`:esc(k.ad)+' pas geçti.'}</div></div>${skorH(5)}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur);
        },(p,v)=>v==='e'||v==='h'?null:'Geçersiz seçim.');
      },()=>G&&G.ct===rid);
    },(p,v)=>v===1?null:'Geçersiz seçim.');
  };
  tur();
}

/* ---------- MOTOR 5: ANLAT (Tabu gibi) ---------- */
function anlat(){
  const pk=G.pk,SURE=sureA(60),n=turSay(Math.min(12,Object.keys(G.oy).length*2));
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    iptal();G.ozel=null;
    if(i>=n)return bitis();
    const hepsi=Object.values(G.oy),bag=hepsi.filter(p=>p.bagli),l=bag.length?bag:hepsi,k=l[i%l.length],say=`${++i}/${n}`,r=++G.r;
    let s=sz(),bil=0;
    const ver=()=>gonder(k,{tur:'sec',gizli:1,baslik:s[0],soru:'Yasak: '+s.slice(1).join(', '),secenekler:[{k:'b',e:'Bildi'},{k:'p',e:'Pas'},{k:'y',e:'Yasak dedi'}],r});
    host(`<div class="kart"><div class="no">${say}</div><div class="soru"><span class="vurgu">${esc(k.ad)}</span> anlatıyor</div><div class="sn" id="sn">${SURE}</div><div class="sira">Bilinen: <b id="ab" aria-live="polite">0</b></div><div class="sira">Diğerleri sesli tahmin etsin. Kelime yalnız ${esc(k.ad)} telefonunda.</div></div>`);
    hepsi.forEach(p=>p===k?ver():gonder(p,{tur:'bekle',m:k.ad+' anlatıyor. Tahmin et, sesli söyle!'}));
    G.ozel=(p,m)=>{
      if(p!==k||m.r!==r)return true;
      if(m.v==='b'){bil++;k.puan++;const e=$('#ab');if(e)e.textContent=bil}
      else if(m.v!=='p'&&m.v!=='y')return true;
      s=sz();ver();return true;
    };
    let bitti=0,kop=0;
    const bit=()=>{
      if(bitti++)return;
      clearInterval(G.zt);G.ozel=null;
      Object.values(G.oy).forEach(p=>gonder(p,{tur:'bekle',m:'Süre doldu. Ekrana bak.'}));
      host(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${esc(k.ad)}: ${bil} kelime</div></div>${skorH(5)}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur);
    };
    const son=Date.now()+SURE*1000,zb=$('#zb');
    if(zb){zb.style.animationDuration=SURE+'s';zb.className='go'}
    G.zt=setInterval(()=>{
      const q=Math.max(0,Math.ceil((son-Date.now())/1000)),e=$('#zam'),sn=$('#sn'),zz=$('.zbar');
      if(e)e.textContent=q+' sn';if(sn)sn.textContent=q;sonTik(q);if(zz)zz.classList.toggle('son',q<=5);
      if(!k.bagli){if(!kop)kop=Date.now()}else kop=0;
      if(q<=0||(kop&&Date.now()-kop>8000))bit();
    },250);
  };
  tur();
}

/* ---------- ÇİZİM ortak: tuval (telefon, tek telefon) ve TV'de canlı çizim ---------- */
const CRENK=['#111111','#e11d48','#2457e6','#0a8754'];
const cizHtml=()=>`<div class="cizw"><canvas class="cv" width="800" height="600"></canvas><div class="cal">${CRENK.map((c,i)=>`<button type="button" class="cr" data-r="${c}" aria-label="Renk ${i+1}" style="--c:${c}" aria-pressed="${!i}"></button>`).join('')}<button type="button" class="chip" data-r="#fff" aria-pressed="false">Silgi</button><button type="button" class="chip" data-kal="1" aria-pressed="false">Kalın</button><button type="button" class="chip" data-geri="1">Geri al</button><button type="button" class="chip" data-tem="1">Temizle</button></div></div>`;
// s:{c,w,p:[[x,y]..]} normalize (0-1) noktaları prev'den başlayarak çizer, son noktayı döner
function cizCiz(x,s,p,prev){
  const W=x.canvas.width,H=x.canvas.height;
  x.strokeStyle=x.fillStyle=s.c;x.lineWidth=s.w*W;x.lineCap=x.lineJoin='round';
  p.forEach(q=>{x.beginPath();if(prev){x.moveTo(prev[0]*W,prev[1]*H);x.lineTo(q[0]*W,q[1]*H);x.stroke()}else{x.arc(q[0]*W,q[1]*H,s.w*W/2,0,7);x.fill()}prev=q});
  return prev;
}
const cizBeyaz=x=>{x.fillStyle='#fff';x.fillRect(0,0,x.canvas.width,x.canvas.height)};
// send verilirse çizgi parçaları ~50ms'de bir toplu gönderilir (tek telefonda null)
function cizKur(root,send,iz){
  const cv=$('.cv',root),x=cv.getContext('2d'),s={c:CRENK[0],w:.01},hamle=[];
  let pts=[],yb=0,prev=null,calis=0,zt=0,kal=0;
  const yenidenCiz=()=>{cizBeyaz(x);hamle.forEach(g=>cizCiz(x,g,g.p,null))};
  if(Array.isArray(iz))iz.forEach(d=>{if(d.b||!hamle.length)hamle.push({c:d.c,w:d.w,p:[...d.p]});else hamle[hamle.length-1].p.push(...d.p)});
  yenidenCiz();
  const ayar=()=>{s.w=(kal?.022:.01)*(s.c==='#fff'?3:1)};
  const flush=()=>{
    if(!cv.isConnected)return clearInterval(zt);
    if(pts.length&&send){send({k:'s',c:s.c,w:s.w,p:pts,b:yb});yb=0}
    pts=[];
  };
  const ekle=e=>{const r=cv.getBoundingClientRect(),q=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(v=>+Math.min(1,Math.max(0,v)).toFixed(4));pts.push(q);if(hamle.length)hamle[hamle.length-1].p.push(q);prev=cizCiz(x,s,[q],prev)};
  cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);calis=1;prev=null;yb=1;hamle.push({c:s.c,w:s.w,p:[]});ekle(e);clearInterval(zt);zt=setInterval(flush,50)};
  cv.onpointermove=e=>{if(!calis)return;e.preventDefault();const l=e.getCoalescedEvents&&e.getCoalescedEvents();(l&&l.length?l:[e]).forEach(ekle)};
  cv.onpointerup=cv.onpointercancel=()=>{if(!calis)return;calis=0;clearInterval(zt);flush();prev=null};
  root.querySelectorAll('.cal button').forEach(b=>b.onclick=()=>{
    if(b.dataset.r){s.c=b.dataset.r;root.querySelectorAll('.cal [data-r]').forEach(o=>o.setAttribute('aria-pressed',o===b))}
    else if(b.dataset.kal){kal=!kal;b.setAttribute('aria-pressed',!!kal)}
    else if(b.dataset.geri){if(hamle.length){hamle.pop();yenidenCiz();if(send)send({k:'u'})}}
    else{hamle.length=0;cizBeyaz(x);if(send)send({k:'c'})}
    ayar();tit(15);
  });
}
// telefondan gelen parçayı doğrula (güvenilmeyen veri)
function cizTemiz(v){
  if(!v)return null;
  if(v.k==='c'||v.k==='u')return {k:v.k};
  if(v.k!=='s'||!Array.isArray(v.p)||!/^#[0-9a-f]{3,6}$/i.test(v.c)||!(v.w>0))return null;
  const p=v.p.slice(0,80).filter(q=>Array.isArray(q)&&isFinite(q[0])&&isFinite(q[1])).map(q=>[Math.min(1,Math.max(0,+q[0])),Math.min(1,Math.max(0,+q[1]))]);
  return p.length?{k:'s',c:v.c,w:Math.min(.1,Math.max(.002,+v.w)),p,b:v.b?1:0}:null;
}
// Süre sayacı: sure sn sonra bit(); ek() true dönerse erken biter
function zaman(sure,bit,ek){
  const son=Date.now()+sure*1000,zb=$('#zb');
  if(zb){zb.style.animationDuration=sure+'s';zb.className='go'}
  G.zt=setInterval(()=>{
    const q=Math.max(0,Math.ceil((son-Date.now())/1000)),e=$('#zam'),zz=$('.zbar');
    if(e)e.textContent=sure>99?Math.floor(q/60)+':'+String(q%60).padStart(2,'0'):q+' sn';
    if(zz)zz.classList.toggle('son',q<=5);
    sonTik(q);
    if(q<=0||(ek&&ek()))bit();
  },250);
}
const BOMBA_HTML='<div class="bomba" aria-hidden="true">💣</div>';
const SONRA=(i,n)=>`<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`;

/* ---------- MOTOR 6: ÇİZİM ---------- */
function cizim(){
  const pk=G.pk,SURE=sureA(60),oyS=Object.keys(G.oy).length,n=turSay(oyS<3?4:Math.min(10,oyS));
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    iptal();G.ozel=null;
    if(i>=n)return bitis();
    const hepsi=Object.values(G.oy),bag=hepsi.filter(p=>p.bagli),l=bag.length?bag:hepsi,k=l[i%l.length],say=`${++i}/${n}`,r=++G.r,kel=sz(),dog=[],st={prev:null,iz:[]};
    const harfIdx=[];[...kel].forEach((c,idx)=>{if(/\p{L}|\p{N}/u.test(c))harfIdx.push(idx)});
    const acik=new Set();
    const ipucuYaz=()=>[...kel].map((c,idx)=>!/\p{L}|\p{N}/u.test(c)?(c===' '?'   ':c):acik.has(idx)?c.toLocaleUpperCase('tr'):'_').join(' ');
    host(`<div class="kart"><div class="no">${say}</div><div class="soru"><span class="vurgu">${esc(k.ad)}</span> çiziyor</div><div class="ipucu" id="ip" aria-live="polite"><span>${esc(ipucuYaz())}</span><small>(${harfIdx.length} harf)</small></div><canvas id="tv" class="cv" width="800" height="600"></canvas><div class="sira">Doğru bilenler: <b id="dg" aria-live="polite">-</b></div><div class="sira">Tahminini telefonuna yaz.</div></div>`);
    const tv=$('#tv');cizBeyaz(tv.getContext('2d'));
    hepsi.forEach(p=>p===k?gonder(p,{tur:'ciz',gizli:1,baslik:'Çiz: '+kel,soru:'Kelimeyi yazma, çiz.',r,iz:st.iz}):gonder(p,{tur:'tahmin',baslik:k.ad+' çiziyor',ipucu:'Tahminin',r}));
    const hep=()=>{const dig=hepsi.filter(x=>x!==k&&x.bagli);return dig.length>0&&dig.every(x=>dog.includes(x))};
    G.ozel=(p,m)=>{
      if(m.r!==r)return true;
      if(p===k){
        const v=cizTemiz(m.v);
        if(v&&tv.isConnected){
          const x=tv.getContext('2d');
          if(v.k==='c'){cizBeyaz(x);st.prev=null;st.iz.length=0}
          else if(v.k==='u'){
            let idx=st.iz.length-1;while(idx>=0&&!st.iz[idx].b)idx--;
            if(idx>=0)st.iz.splice(idx);
            cizBeyaz(x);st.prev=null;
            st.iz.forEach(d=>{st.prev=cizCiz(x,d,d.p,d.b?null:st.prev)});
          }else{st.prev=cizCiz(x,v,v.p,v.b?null:st.prev);st.iz.push(v)}
        }
        return true;
      }
      if(dog.includes(p))return true;
      const t=norm(String(m.v||'').slice(0,40)),g=norm(kel);
      if(t!==g){
        const yakin=t.length>=2&&lev(t,g)<=(g.length<=4?1:2);
        try{p.conn.send({t:'hata',m:yakin?'Çok yaklaştın!':'Olmadı, tekrar dene.'})}catch(e){}
        return true;
      }
      dog.push(p);const pt=dog.length===1?2:1;p.puan+=pt;k.puan++;
      gonder(p,{tur:'bekle',m:'Doğru! +'+pt+' puan. Diğerleri bekleniyor…'});
      const e=$('#dg');if(e)e.textContent=dog.map(x=>x.ad).join(', ');
      if(hep())bit();
      return true;
    };
    let bitti=0,kop=0,ipAc=0;const basT=Date.now();
    const bit=()=>{
      if(bitti++)return;
      clearInterval(G.zt);G.ozel=null;
      const img=tv.isConnected?tv.toDataURL():'';
      Object.values(G.oy).forEach(p=>gonder(p,{tur:'bekle',m:'Kelime: '+kel+'. Ekrana bak.'}));
      host(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${esc(kel)}</div>${img?`<img class="cv" alt="" src="${img}">`:''}<div class="sira">${dog.length?dog.map(x=>esc(x.ad)).join(', ')+' bildi.':'Kimse bilemedi.'}</div></div>${skorH(5)}${SONRA(i,n)}`,tur);
    };
    zaman(SURE,bit,()=>{
      if(!ipAc&&harfIdx.length>=3&&Date.now()-basT>=SURE*500){
        ipAc=1;acik.add(rast(harfIdx));
        const ip=$('#ip span');if(ip)ip.textContent=ipucuYaz();
      }
      if(!k.bagli){if(!kop)kop=Date.now()}else kop=0;
      return (kop&&Date.now()-kop>8000)||hep();
    });
  };
  tur();
}

/* ---------- MOTOR 7: CASUS ---------- */
const CASUS_SURE=240;
function casus(){
  const pk=G.pk,n=turSay(5);
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    iptal();G.ozel=null;
    if(i>=n)return bitis();
    const hepsi=Object.values(G.oy),bag=hepsi.filter(p=>p.bagli),l=bag.length?bag:hepsi,spy=rast(l),yer=sz(),say=`${++i}/${n}`;
    const yerler=kar([yer,...kar(pk.items.filter(x=>x!==yer)).slice(0,11)]);
    let o=0;
    hepsi.forEach(p=>gonder(p,{tur:'bekle',gizli:1,m:p===spy?'Sen casussun':'Yer: '+yer+'. Casusu bul.',yerler}));
    host(`<div class="kart"><div class="no">${say}</div><div class="soru">Sırayla birbirinize soru sorun</div><div class="sira">Yer telefonlarında. İçlerinden biri casus: yeri bilmiyor.</div></div><div class="alt-sira"><button class="btn b" id="gec">Oylamaya geç</button></div>`);
    const oyla=()=>{
      if(o++)return;
      clearInterval(G.zt);
      host(`<div class="kart"><div class="no">${say} · Oylama</div><div class="soru">Casus kim?</div><div class="sira">Telefonundan oy ver.</div></div>`);
      topla(p=>({tur:'sec',baslik:'Casus kim?',secenekler:hepsi.filter(q=>q!==p).map(q=>({k:q.ad,e:q.ad}))}),sureA(45),cev=>{
        const oyl={};
        Object.values(cev).forEach(c=>{if(typeof c.v==='string')oyl[c.v]=(oyl[c.v]||0)+1});
        const top=Object.values(oyl).reduce((a,b)=>a+b,0),yak=top>0&&(oyl[spy.ad]||0)*2>top;
        const tally=Object.entries(oyl).map(([a,x])=>esc(a)+' '+x).join(' · ')||'Oy yok';
        const son=(tah,c2)=>{
          let m;
          if(!yak){spy.puan+=3;m=`Casus kurtuldu: ${esc(spy.ad)} <b>+3</b>`;Object.values(G.oy).forEach(p=>{if(cev[p.ad])gonder(p,{tur:'bekle',m:'Casus kurtuldu: '+spy.ad+' (+3)'})})}
          else{m='Casus yakalandı, diğerleri <b>+1</b>. '+(tah?`${esc(spy.ad)} yeri buldu <b>+2</b>`:'Casus yeri bilemedi.');if(tah)spy.puan+=2;Object.values(G.oy).forEach(p=>{if(p===spy&&!(c2&&c2[spy.ad]))return;gonder(p,{tur:'bekle',m:p===spy?(tah?'Yeri buldun! +2 puan.':'Yeri bilemedin. Yer: '+yer):(tah?'Casus yeri buldu! Yer: '+yer:'Casus yeri bilemedi! Yer: '+yer)})})}
          host(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">Casus: ${esc(spy.ad)}</div><div class="sira">Yer: <b>${esc(yer)}</b></div><div class="sira">${m}</div><div class="sira">Oylar: ${tally}</div></div>${skorH(5)}${SONRA(i,n)}`,tur);
        };
        if(!yak)return son(false);
        hepsi.forEach(p=>{if(p!==spy)p.puan++});
        const op=kar([yer,...kar((yerler.length>=8?yerler:pk.items).filter(x=>x!==yer)).slice(0,7)]);
        host(`<div class="kart"><div class="no">${say} · Casus yakalandı</div><div class="soru">${esc(spy.ad)} yeri tahmin ediyor</div><div class="sira">Telefonundan 8 yerden birini seçecek.</div></div>`);
        topla(p=>p===spy?{tur:'sec',baslik:'Yer neresi?',secenekler:op.map((x,j)=>({k:j,e:x}))}:{tur:'bekle',m:spy.ad+' yeri tahmin ediyor.'},sureA(30),c2=>{const c=c2[spy.ad];son(!!c&&op[c.v]===yer,c2)},(p,v)=>Number.isInteger(v)&&op[v]!==undefined?null:'Geçersiz seçim.');
      },(p,v)=>hepsi.some(q=>q.ad===v&&q!==p)?null:'Geçersiz seçim.');
    };
    $('#gec').onclick=oyla;
    zaman(sureA(CASUS_SURE),oyla);
  };
  tur();
}

/* ---------- MOTOR 8: BOMBA ---------- */
function bomba(){
  const pk=G.pk,n=turSay(8),ic=pk.kategori==='icki';
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    iptal();G.ozel=null;
    if(i>=n)return bitis();
    const hepsi=Object.values(G.oy),bag=hepsi.filter(p=>p.bagli),l=bag.length?bag:hepsi,say=`${++i}/${n}`,r=++G.r,cat=sz(),son=Date.now()+sureA(15+Math.random()*30)*1000;
    let h=i-1,k=l[h%l.length];
    const gos=()=>Object.values(G.oy).forEach(p=>gonder(p,p===k?{tur:'sec',baslik:cat,soru:'Söyle, sonra bas.',secenekler:[{k:'s',e:'Söyledim'}],r}:{tur:'bekle',m:k.ad+' bombayı tutuyor. Sıran gelince telefon uyarır.'}));
    const gec=()=>{let j=l.length;do k=l[++h%l.length];while(!k.bagli&&--j);const e=$('#bh');if(e)e.textContent=k.ad;gos()};
    host(`<div class="kart"><div class="no">${say}</div><div class="soru">${esc(cat)}</div>${BOMBA_HTML}<div class="sira">Bomba: <b id="bh" aria-live="polite">${esc(k.ad)}</b></div></div>`);
    gos();
    G.ozel=(p,m)=>{if(p===k&&m.r===r&&m.v==='s')gec();return true};
    G.zt=setInterval(()=>{
      if(Date.now()<son){bTik(son);if(!k.bagli&&l.some(p=>p.bagli))gec();return}
      clearInterval(G.zt);G.ozel=null;k.puan--;
      Object.values(G.oy).forEach(p=>gonder(p,{tur:'bekle',m:'Bomba patladı! '+k.ad+(ic?' içer.':' -1 puan.')}));
      host(`<div class="flas"></div><div class="kart patla"><div class="no">${say} · Bum</div><div class="bomba pat" aria-hidden="true">💥</div><div class="soru">${esc(k.ad)} ${ic?'içer':'-1 puan'}</div></div>${skorH(5)}${SONRA(i,n)}`,tur);
    },250);
  };
  tur();
}

/* ---------- MOTOR 9: HIZLI BUTON ---------- */
const HZ={'KIRMIZI':'#d62839','YEŞİL':'#1fa34a','MAVİ':'#2457e6','SARI':'#ffc800','MOR':'#7a3ff0','TURUNCU':'#ff8a3d'};
const hzStil=w=>`background:${HZ[w]||'#555'};color:${w==='SARI'?'#2a1458':'#fff'}`;
const hzSig=w=>`<div id="sg" aria-live="assertive" style="${hzStil(w)};font-size:clamp(40px,12vw,120px);font-weight:900;text-align:center;padding:.4em 0;border-radius:24px;margin:12px 0">${esc(w)}</div>`;
const hzGoster=w=>{const e=$('#sg');if(e){e.style.background=HZ[w]||'#555';e.style.color=w==='SARI'?'#2a1458':'#fff';e.textContent=w;ayna()}};
// hedef çıkmadan önce akan 3-7 oyalayıcı renk, art arda aynı gelmez
function hzDizi(items,hedef){
  const d=[],h=items.filter(x=>x!==hedef),n=3+Math.floor(Math.random()*5);
  while(d.length<n){const x=rast(h);if(x!==d[d.length-1]||h.length<2)d.push(x)}
  return d;
}
function hizli(){
  const pk=G.pk,n=turSay(10);
  let i=0;
  const tur=()=>{
    iptal();G.ozel=null;
    if(i>=n)return bitis();
    const hepsi=Object.values(G.oy),say=`${++i}/${n}`,r=++G.r,hedef=rast(pk.items),dz=hzDizi(pk.items,hedef),st={t:0,k:-1,kz:null,er:[],bas:new Set()},t0=Date.now();
    host(`<div class="kart"><div class="no">${say}</div><div class="soru"><span class="vurgu">${esc(hedef)}</span> olunca bas</div>${hzSig('HAZIR')}<div class="sira">Erken basarsan -1 puan.</div></div>`);
    hepsi.forEach(p=>gonder(p,{tur:'sec',baslik:hedef+' olunca bas',soru:'Erken basma: -1 puan.',secenekler:[{k:'b',e:'BAS!'}],r}));
    const bit=()=>{
      st.bit=1;clearInterval(G.zt);G.ozel=null;
      hepsi.forEach(p=>gonder(p,{tur:'bekle',m:p===st.kz?'İlk sen bastın! +1':st.er.includes(p.ad)?'Erken bastın! -1 puan.':'Tur bitti. Ekrana bak.'}));
      host(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${st.kz?esc(st.kz.ad)+' <b>+1</b>':'Kimse basmadı.'}</div>${st.er.length?`<div class="sira">Erken basanlar -1: ${esc(st.er.join(', '))}</div>`:''}</div>${skorH(5)}${SONRA(i,n)}`,tur);
    };
    // host alma zamanı belirleyici: ilk gelen basış kazanır
    G.ozel=(p,m)=>{
      if(m.r!==r||m.v!=='b'||st.bit||st.bas.has(p))return true;
      st.bas.add(p);
      if(!st.t){p.puan--;st.er.push(p.ad);gonder(p,{tur:'bekle',m:'Erken bastın! -1 puan.'});const bag=hepsi.filter(x=>x.bagli);if(bag.length&&bag.every(x=>st.bas.has(x)))bit()}
      else if(!st.kz){st.kz=p;ist('hiz',p.ad);p.puan++;bit()}
      return true;
    };
    G.zt=setInterval(()=>{
      if(st.t){if(Date.now()-st.t>5000)bit();return}
      const k=Math.floor((Date.now()-t0)/900)-1;
      if(k>=dz.length){st.t=Date.now();hzGoster(hedef)}
      else if(k!==st.k){st.k=k;hzGoster(dz[k])}
    },100);
  };
  tur();
}

/* ---------- MOTOR 10: AYNI KAFA ---------- */
// ans: {ad: metin}. Aynı (norm) cevap verenler birbirinin sayısı kadar puan alır.
function ikGrup(ans){
  const mp=new Map(),d={};
  Object.entries(ans).forEach(([a,v])=>{const s=String(v).slice(0,40),k=norm(s);if(!k)return;if(!mp.has(k))mp.set(k,{e:duz(s),sahip:[]});mp.get(k).sahip.push(a)});
  const gr=[...mp.values()].sort((a,b)=>b.sahip.length-a.sahip.length);
  gr.forEach(g=>g.sahip.forEach(a=>d[a]=g.sahip.length-1));
  return {gr,d};
}
const ikH=(say,q,gr)=>`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${esc(q)}</div><ol class="sec-l son">${gr.map(g=>`<li class="${g.sahip.length>1?'w':''}"><b>${g.sahip.length}</b>${esc(g.e)}<small>${esc(g.sahip.join(', '))} · ${g.sahip.length>1?'+'+(g.sahip.length-1)+' puan':'eşleşme yok'}</small></li>`).join('')||'<li>Kimse cevap vermedi.</li>'}</ol></div>`;
function ikimiz(){
  const pk=G.pk,n=Math.min(turSay(8),pk.items.length),deste=kar(pk.items).slice(0,n);
  let i=0;
  const tur=()=>{
    if(i>=n)return bitis();
    const q=deste[i++],say=`${i}/${n}`;
    host(`<div class="kart"><div class="no">${say}</div><div class="soru">${esc(q)}</div><div class="sira">Tek kelime yaz. Başkalarıyla aynı olursa puan!</div></div>`);
    topla(p=>({tur:'yaz',baslik:'Aynı Kafa',soru:q,ipucu:'Tek kelime'}),sureA(40),cev=>{
      const a={};Object.entries(cev).forEach(([ad,c])=>{if(c.v!==undefined)a[ad]=c.v});
      const {gr,d}=ikGrup(a);
      Object.entries(d).forEach(([ad,x])=>{const p=pBul(ad);if(p)p.puan+=x});
      Object.values(G.oy).forEach(p=>{if(cev[p.ad])gonder(p,{tur:'bekle',m:d[p.ad]?'Eşleştin! +'+d[p.ad]+' puan.':'Eşleşme yok. Ekrana bak.'})});
      host(ikH(say,q,gr)+skorH(5)+SONRA(i,n),tur);
    },(p,v)=>norm(String(v||'').slice(0,40))?null:'Boş olmaz.');
  };
  tur();
}

/* ---------- MOTOR 11: SIRALA ---------- */
// it=[soru,a,b,c,d] (a..d doğru sıra); sh[j]=j. seçeneğin doğru sırası (1-4)
const sirGec=v=>Array.isArray(v)&&v.length===4&&new Set(v).size===4&&v.every(j=>Number.isInteger(j)&&j>=0&&j<4);
const sirPuan=(sh,v)=>{const c=v.filter((j,k)=>sh[j]===k+1).length;return c+(c===4?2:0)};
const sirSon=(say,it,d)=>`<div class="kart"><div class="no">${say} · Doğru cevap</div><div class="soru">${esc(it[0])}</div><ol class="sec-l son">${[1,2,3,4].map(x=>`<li class="w"><b>${x}</b>${esc(it[x])}</li>`).join('')}</ol><div class="sira">${Object.keys(d).length?Object.entries(d).map(([a,x])=>`${esc(a)} <b>+${x}</b>`).join(' · '):'Kimse cevap vermedi.'}</div></div>`;
// dokun = sıradaki numarayı ata, tekrar dokun = geri al
const sirH=sec=>'<div class="sec">'+sec.map(s=>`<button type="button" class="btn sb sr"><b></b> ${esc(s.e)}</button>`).join('')+'</div><button class="btn b" id="sgo">Gönder</button>';
function sirKur(sec,f){
  const o=[],bt=[...app.querySelectorAll('.sr')],go=$('#sgo');
  const ciz=()=>{bt.forEach((b,j)=>{const n=o.indexOf(j);b.querySelector('b').textContent=n<0?'·':n+1;b.setAttribute('aria-pressed',n>=0)});go.disabled=o.length<bt.length};
  bt.forEach((b,j)=>b.onclick=()=>{const n=o.indexOf(j);if(n<0)o.push(j);else o.splice(n,1);tit(15);ciz()});
  go.onclick=()=>f(o.map(j=>sec[j].k));
  ciz();
}
function siralama(){
  const pk=G.pk,n=Math.min(turSay(8),pk.items.length),deste=kar(pk.items).slice(0,n);
  let i=0;
  const tur=()=>{
    iptal();
    if(i>=n)return bitis();
    const it=deste[i++],say=`${i}/${n}`,sh=kar([1,2,3,4]),sec=sh.map((x,j)=>({k:j,e:it[x]}));
    host(`<div class="kart"><div class="no">${say}</div><div class="soru">${esc(it[0])}</div><ol class="sec-l">${sec.map(s=>`<li><b>•</b>${esc(s.e)}</li>`).join('')}</ol><div class="sira">Telefonunda doğru sıraya diz.</div></div>`);
    topla(p=>({tur:'sirala',baslik:'Sırala',soru:it[0],secenekler:sec}),sureA(40),cev=>{
      const d={};
      Object.entries(cev).forEach(([a,c])=>{if(!sirGec(c.v))return;const x=sirPuan(sh,c.v),p=pBul(a);d[a]=x;if(p)p.puan+=x});
      Object.values(G.oy).forEach(p=>{if(cev[p.ad])gonder(p,{tur:'bekle',m:'Bu tur +'+(d[p.ad]||0)+' puan. Ekrana bak.'})});
      host(sirSon(say,it,d)+skorH(5)+SONRA(i,n),tur);
    },(p,v)=>sirGec(v)?null:'Geçersiz sıralama.');
  };
  tur();
}

/* ---------- MOTOR 3: QUIZ ---------- */
function quiz(){
  const pk=G.pk,n=Math.min(turSay(10),pk.items.length),deste=kar(pk.items).slice(0,n),havuz=[...new Set(pk.items.map(x=>x[1]))],L='ABCD',SURE=sureA(20);
  let i=0;
  const tur=()=>{
    if(i>=n)return bitis();
    const it=deste[i++],say=`${i}/${n}`;
    const yan=it.length>2?it.slice(2,5):kar(havuz.filter(x=>x!==it[1])).slice(0,3);
    const sec=kar([[it[1],1],...yan.map(x=>[x,0])]),dogru=sec.findIndex(s=>s[1]);
    host(`<div class="kart"><div class="no">${say}${pk.yonerge?' · '+esc(pk.yonerge):''}</div><div class="soru">${esc(it[0])}</div><div class="sik">${sec.map((s,j)=>`<div><b>${L[j]}</b>${esc(s[0])}</div>`).join('')}</div></div>`);
    topla(p=>({tur:'sec',baslik:'Doğru cevap hangisi?',soru:it[0],secenekler:sec.map((s,j)=>({k:j,e:L[j]+'. '+s[0]}))}),SURE,cev=>{
      const kz=[],pts=Object.create(null),dag=sec.map(()=>0);
      let topOy=0;
      Object.entries(cev).forEach(([a,c])=>{
        if(Number.isInteger(c.v)&&dag[c.v]!==undefined){dag[c.v]++;topOy++}
        if(c.v!==dogru)return;
        const pt=Math.round(500+500*Math.max(0,1-c.ms/(SURE*1000))),p=pBul(a);
        if(p){ist('bil',a);p.puan+=pt;p.seri=(p.seri||0)+1;pts[a]=pt;kz.push(`${esc(a)} <b>+${pt}</b>${p.seri>=2?` <em class="seri">🔥 x${p.seri}</em>`:''}`)}
      });
      Object.values(G.oy).forEach(p=>{
        if(!pts[p.ad])p.seri=0;
        if(cev[p.ad])gonder(p,{tur:'bekle',m:pts[p.ad]?'Doğru! +'+pts[p.ad]+' puan.'+(p.seri>=2?' 🔥 '+p.seri+' seri!':''):'Yanlış. Doğru cevap: '+sec[dogru][0]});
      });
      host(`<div class="kart"><div class="no">${say} · Doğru cevap</div><div class="soru">${esc(it[0])}</div><div class="sik son">${sec.map((s,j)=>`<div class="${j===dogru?'w':'y'}"><b>${L[j]}</b>${esc(s[0])}<span class="sdag"><i style="--w:${topOy?dag[j]/topOy:0}"></i><em>${dag[j]} oy</em></span></div>`).join('')}</div><div class="sira">${kz.length?kz.join(' · '):'Kimse bilemedi.'}</div></div>${skorH(5)}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur);
    },(p,v)=>Number.isInteger(v)&&v>=0&&v<sec.length?null:'Geçersiz seçim.');
  };
  tur();
}

/* ---------- TEK TELEFON: tek ekranda elden ele oyun (PeerJS yok) ---------- */
function yerelKur(){
  let ham=[];try{ham=L?L.oy.map(p=>({ad:p.ad,av:p.av||'',rc:p.rc||''})):JSON.parse(localStorage.getItem('tparti-yerel')||'[]')}catch(e){}
  const yet=!!(L&&L.yet),ge=L&&L.gece;
  temizle();
  const oy=(Array.isArray(ham)?ham:[]).map(x=>{
    if(typeof x==='string'&&x)return {ad:x.slice(0,14),puan:0,seri:0,av:'',rc:''};
    if(x&&typeof x==='object'&&typeof x.ad==='string'&&x.ad.trim())return {ad:x.ad.trim().slice(0,14),puan:0,seri:0,av:avTemiz(x.av),rc:rcTemiz(x.rc)};
    return null;
  }).filter(Boolean).slice(0,12);
  L={oy,yet,fil:'',gece:ge&&{ac:ge.ac,l:ge.l}};
  const st={av:'',rc:''};
  app.innerHTML=`<div class="lobi"><aside class="yan"><h3>Oyuncular <span id="n"></span></h3><ul id="oyl" class="oyl"></ul><form id="ye" class="ekle"><label>Oyuncu ekle<input id="ya" maxlength="14" autocomplete="off" placeholder="İsim"></label>${avSecHtml(st.av,st.rc)}<p class="hata" id="he" role="alert"></p><button class="btn b">Ekle</button></form><p class="mini">2 ile 12 kişi. Telefonu elden ele verin.</p></aside><section class="ana"><div class="arac"><div class="satir"><h2>Oyun seç</h2><details class="daha"><summary class="chip">☰ Menü</summary><div class="fil"><span class="sg">${msH()}<button class="btn k" id="yet"></button><button class="btn k" id="menu">Ana menüye dön</button></span></div><div class="fil" id="ek"></div></details></div><div class="fil" id="fil" role="group" aria-label="Oyun türü"></div></div><div id="kat"></div></section></div>`;
  const guncAv=avSecKur($('#ye'),st,$('#ya'));
  const kaydet=()=>localStorage.setItem('tparti-yerel',JSON.stringify(L.oy.map(p=>({ad:p.ad,av:p.av||'',rc:p.rc||''}))));
  $('#menu').onclick=ana;$('#yet').onclick=yetToggle;
  $('#fil').onclick=e=>{const c=e.target.closest('.chip');if(!c)return;L.fil=c.dataset.f;yerelCiz();const n=$(`#fil [data-f="${L.fil||''}"]`);if(n)n.focus()};
  $('#kat').onclick=e=>katTik(e,yBasla);
  $('#oyl').onclick=e=>{const x=e.target.closest('.x');if(!x)return;L.oy.splice(+x.dataset.i,1);$('#he').textContent='';kaydet();yerelCiz()};
  $('#ye').onsubmit=e=>{
    e.preventDefault();
    const i=$('#ya'),a=i.value.trim().slice(0,14),he=$('#he'),k=a.toLocaleLowerCase('tr');
    he.textContent=!a?'Oyuncunun adını yaz.':L.oy.length>=12?'En çok 12 oyuncu.':L.oy.some(p=>p.ad.toLocaleLowerCase('tr')===k)?'Bu isim zaten var.':'';
    i.focus();if(!a||he.textContent)return;
    L.oy.push({ad:a,puan:0,seri:0,av:avTemiz(st.av),rc:rcTemiz(st.rc)});
    i.value='';st.av='';st.rc='';guncAv();kaydet();yerelCiz();
  };
  ekCiz();yerelCiz();
}
function yerelCiz(){
  if(!L||!$('#kat'))return;
  const b=L.oy.length,mn=x=>Math.max(2,x.minOyuncu);
  $('#n').textContent='('+b+')';
  $('#oyl').innerHTML=b?L.oy.map((p,i)=>`<li style="--pc:${oyRenk(p)}"><span class="av">${oyAv(p)}</span><span class="oad">${esc(p.ad)}</span><button type="button" class="x" data-i="${i}" aria-label="${esc(p.ad)} çıkar">×</button></li>`).join(''):'<li class="bos">Henüz kimse yok. İsim ekle.</li>';
  const gk=[...(L.yet?['genel','icki','18']:['genel']),'ozel'],ml=TP().filter(x=>gk.includes(x.kategori));
  if(L.fil&&!ml.some(x=>x.motor===L.fil))L.fil='';
  $('#yet').textContent='Yetişkin bölümleri: '+(L.yet?'Açık':'Kapalı');
  const sy={};ml.forEach(x=>sy[x.motor]=(sy[x.motor]||0)+1);
  $('#fil').innerHTML=[['','Hepsi',ml.length],...Object.keys(MOTOR).filter(m=>sy[m]).map(m=>[m,MOTOR[m],sy[m]])].map(([m,l,n])=>`<button type="button" class="chip" data-f="${m}" aria-pressed="${(L.fil||'')===m}">${l} <b>${n}</b></button>`).join('')+`<span class="say">${ml.filter(x=>b>=mn(x)).length} oyun şimdi oynanabilir</span>`;
  const NOT={genel:'',icki:ICKI_NOT,18:'Yalnızca yetişkinler için. '+PAS_NOT};
  const pak=x=>{const eks=mn(x)-b;return `<button class="pak m-${x.motor}" data-id="${esc(x.id)}" ${eks>0?`disabled title="En az ${mn(x)} oyuncu gerekli (${eks} kişi daha lazım)"`:''}>${rozet(x.id)}<i class="mt">${{kart:'KART',blof:'BLÖF',quiz:'BİLGİ'}[x.motor]||MOTOR[x.motor]}</i><b>${esc(x.ad)}</b><span>${esc(x.aciklama)}</span>${eks>0?`<em class="eks">En az ${mn(x)} kişi (+${eks} daha)</em>`:`<em>en az ${mn(x)} oyuncu</em>`}</button>`};
  $('#fil').hidden=!L.tum;
  $('#kat').innerHTML=!L.tum?sade(ml,pak):AZ_GOSTER+gk.map(k=>{const l=ml.filter(x=>x.kategori===k&&(!L.fil||x.motor===L.fil));return l.length?`<section class="kat k-${k}"><header class="kh"><h2>${KATLAR[k]}</h2><span class="say">${l.length} oyun</span>${NOT[k]?`<p class="not">${NOT[k]}</p>`:''}</header><div class="pg${l.length>=5?' f':''}">${l.map(pak).join('')}</div></section>`:''}).join('')+(L.yet?'':'<p class="not">İçki ve +18 bölümleri kapalı. Menüden aç.</p>');
}
function yBasla(id){
  const pk=TP().find(x=>x.id===id);
  if(!pk||L.oy.length<Math.max(2,pk.minOyuncu))return;
  zTemiz();L.pk=pk;L.s=Math.floor(Math.random()*L.oy.length);L.oy.forEach(p=>{p.puan=0;p.seri=0});
  ({kart:yKart,blof:yBlof,quiz:yQuiz,cark:yCark,anlat:yAnlat,cizim:yCizim,casus:yCasus,bomba:yBomba,hizli:yHizli,ikimiz:yIkimiz,siralama:ySiralama})[pk.motor]();
}
const ySira=()=>L.oy[L.s++%L.oy.length];
// "Ali'ye", "Ayşe'ye", "Can'a": ünlü uyumu + kaynaştırma
const dat=a=>{const c=[...a.toLocaleLowerCase('tr')],U='aıoueiöü';return a+"'"+(U.includes(c[c.length-1])?'y':'')+(/[aıou]/.test(c.filter(x=>U.includes(x)).pop()||'e')?'a':'e')};
const sbBagla=f=>app.querySelectorAll('.sb').forEach(b=>b.onclick=()=>f(+b.dataset.i));
const ikiD=(a,b,say)=>`<div class="sec">${[a,b].map((e,j)=>`<button class="btn sb" data-i="${j}">${esc(e)}${say?' <b>0</b>':''}</button>`).join('')}</div>`;
const SON='<div class="alt-sira"><button class="btn b" id="sonra">Sıradaki</button></div>';
function yh(h,sonra,yeni=true){
  const pk=L.pk,not=pk.kategori==='icki'?ICKI_NOT:pk.kategori==='18'?PAS_NOT:'';
  app.innerHTML=`<div class="oyun k-${pk.kategori} m-${pk.motor}"><header class="ust"><b>${esc(pk.ad)}</b>${msH()}<button class="btn k" id="bit">Oyunu bitir</button><button class="btn k" id="lb">Ana menü</button></header><main class="govde">${h}</main>${not?`<footer class="not">${not}</footer>`:''}</div>`;
  const kt=$('.kart');if(kt&&yeni)kt.classList.add('yeni');
  $('#lb').onclick=()=>{if(confirm('Ana menüye dönülsün mü? Oyun kaybolur.'))ana();else $('#lb').blur()};
  $('#bit').onclick=()=>{if(confirm('Oyunu bitirip sonuçlara geçilsin mi?'))yBitis();else $('#bit').blur()};
  const s=$('#sonra');if(s&&sonra)s.onclick=sonra;
  scrollTo(0,0);efekt();
}
function yBitis(){
  zTemiz();
  if(geceAdim(yBasla,yerelKur))return;
  bitisEkr(yerelKur);
}

function yKart(){
  const pk=L.pk,n=Math.min(turSay(15),pk.items.length),deste=kar(pk.items).slice(0,n),ic=pk.kategori==='icki',m=pk.mod;
  let i=0;
  const sonraki=()=>{
    if(i>=n)return yBitis();
    const it=deste[i++],k=ySira();
    const kh=(metin,alt='',dug=SON)=>`<div class="kart"><div class="no">${i}/${n}</div><div class="soru">${pk.onek?`<small>${esc(pk.onek)}</small>`:''}${metin}</div>${alt}</div>${dug}`;
    if(m==='siradaki')yh(kh(esc(it),`<div class="sira">Sıra: <b>${esc(k.ad)}</b></div>`),sonraki);
    else if(m==='dc'){
      yh(kh(`<span class="vurgu">${esc(k.ad)}</span> seçiyor: Doğruluk mu, Cesaret mi?`,'',ikiD('Doğruluk','Cesaret')));
      sbBagla(j=>yh(kh(`<small>${j?'Cesaret':'Doğruluk'} · ${esc(k.ad)}</small>${esc(it[j])}`),sonraki));
    }else if(m==='oyla'){
      yh(kh(esc(it),'<div class="sira">Birlikte karar verin, birini seçin.</div>',`<div class="ypk">${L.oy.map((p,j)=>`<button type="button" class="chip" data-i="${j}" style="--pc:${oyRenk(p)}">${p.av?esc(p.av)+' ':''}${esc(p.ad)}</button>`).join('')}</div>`));
      app.querySelectorAll('.ypk .chip').forEach(c=>c.onclick=()=>yh(kh(esc(it),`<div class="sira"><b>${esc(L.oy[c.dataset.i].ad)}</b>${ic?' bir yudum içer.':' kazandı.'}</div>`),sonraki,false));
    }else{ // evethayir, ikili: basit sayaç, gizli oy yok
      const ev=m==='evethayir',sayi=[0,0];
      yh(kh(ev?esc(it):'Hangisi?',`<div class="sira">${ev?(ic?'Yapanlar bir yudum içer. ':'')+'Herkes kendi cevabına dokunsun.':'Herkes seçsin, sonra birlikte bakın.'}</div>`,ikiD(...(ev?['Yaptım','Yapmadım']:it),1)+SON),sonraki);
      sbBagla(j=>{const b=app.querySelectorAll('.sb')[j];b.querySelector('b').textContent=++sayi[j];tit(20)});
    }
  };
  sonraki();
}

function yBlof(){
  const pk=L.pk,P=L.oy,n=Math.min(turSay(5),pk.items.length),deste=kar(pk.items).slice(0,n),AB='ABCDEFGHIJKLM';
  let i=0;
  const gs=s=>pk.sablon.replace('{s}',esc(s));
  const kapak=(no,k,git)=>yh(`<div class="kart"><div class="no">${no}</div><div class="soru">Telefonu <span class="vurgu">${esc(dat(k.ad))}</span> ver</div><div class="sira">Başkası ekrana bakmasın.</div></div><div class="alt-sira"><button class="btn b" id="sonra">Hazırım</button></div>`,git);
  const tur=()=>{
    if(i>=n)return yBitis();
    const [soru,gercek]=deste[i++],say=`${i}/${n}`,cev={};
    const yaz=j=>{
      if(j>=P.length)return oyla();
      kapak(`${say} · ${esc(pk.yonerge)}`,P[j],()=>{
        yh(`<div class="kart"><div class="no">${say} · ${esc(P[j].ad)}</div><div class="soru">${gs(soru)}</div><div class="sira">${esc(pk.yonerge)}</div><form id="yf"><input id="yi" maxlength="80" autocomplete="off" placeholder="Uydurma cevabın" required><p class="hata" id="he" role="alert"></p><button class="btn b">Gönder</button></form></div>`,null,false);
        $('#yi').focus();
        $('#yf').onsubmit=e=>{
          e.preventDefault();
          const v=$('#yi').value.trim();
          if(!norm(v)||norm(v)===norm(gercek)){$('#he').textContent=!norm(v)?'Boş olmaz.':'Bu çok gerçek! Başka bir şey uydur.';return}
          cev[P[j].ad]=v;yaz(j+1);
        };
      });
    };
    const oyla=()=>{
      const mp=new Map(),oyv={};
      Object.entries(cev).forEach(([ad,c])=>{const v=duz(c.slice(0,80)),k=norm(v);if(!mp.has(k))mp.set(k,{e:v,sahip:[]});mp.get(k).sahip.push(ad)});
      mp.set('\0gercek',{e:duz(gercek),sahip:[],g:1});
      const op=kar([...mp.values()]);
      const ver=j=>{
        if(j>=P.length)return sonuc(op,oyv);
        kapak(`${say} · Oylama`,P[j],()=>{
          yh(`<div class="kart"><div class="no">${say} · ${esc(P[j].ad)}</div><div class="soru">${gs(soru)}</div><div class="sira">Hangisi gerçek?</div></div><div class="sec">${op.map((o,x)=>o.sahip.includes(P[j].ad)?'':`<button class="btn sb" data-i="${x}"><b>${AB[x]}.</b> ${esc(o.e)}</button>`).join('')}</div>`,null,false);
          sbBagla(x=>{oyv[P[j].ad]=x;ver(j+1)});
        });
      };
      ver(0);
    };
    // puanlama çevrimiçi blöfle aynı: gerçeği bulana +2, sahte cevabına oy alan yazarına oy sayısı kadar
    const sonuc=(op,oyv)=>{
      const oyc=op.map(()=>[]),d={};
      Object.entries(oyv).forEach(([a,x])=>oyc[x].push(a));
      const ekle=(a,x)=>d[a]=(d[a]||0)+x;
      op.forEach((o,j)=>{if(o.g)oyc[j].forEach(a=>ekle(a,2));else o.sahip.forEach(a=>{ekle(a,oyc[j].length);ist('yal',a,oyc[j].length)})});
      Object.entries(d).forEach(([a,x])=>{const p=P.find(q=>q.ad===a);if(p)p.puan+=x});
      yh(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${gs(soru)}</div><ol class="sec-l son">${op.map((o,j)=>`<li class="${o.g?'w':''}"><b>${AB[j]}</b>${esc(o.e)}<small>${o.g?'GERÇEK CEVAP':'Yazan: '+esc(o.sahip.join(', '))} · Oy: ${oyc[j].length?esc(oyc[j].join(', ')):'-'}</small></li>`).join('')}</ol>${Object.keys(d).length?'<div class="sira">'+Object.entries(d).map(([a,x])=>`${esc(a)} <b>+${x}</b>`).join(' · ')+'</div>':''}</div>${skorH(5)}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur,false);
    };
    yaz(0);
  };
  tur();
}

function yQuiz(){
  const pk=L.pk,n=Math.min(turSay(10),pk.items.length),deste=kar(pk.items).slice(0,n),havuz=[...new Set(pk.items.map(x=>x[1]))],AB='ABCD',SURE=sureA(20);
  let i=0;
  const tur=()=>{
    if(i>=n)return yBitis();
    const it=deste[i++],say=`${i}/${n}`,k=ySira();
    const yan=it.length>2?it.slice(2,5):kar(havuz.filter(x=>x!==it[1])).slice(0,3);
    const sec=kar([[it[1],1],...yan.map(x=>[x,0])]),dogru=sec.findIndex(s=>s[1]),t0=Date.now();
    yh(`<div class="kart"><div class="no">${say}${pk.yonerge?' · '+esc(pk.yonerge):''}</div><div class="sira ys">Sıra: <b>${esc(k.ad)}</b></div><div class="soru">${esc(it[0])}</div><div class="sik yq">${sec.map((s,j)=>`<div><button type="button" class="yb" data-i="${j}"><b>${AB[j]}</b>${esc(s[0])}</button></div>`).join('')}</div></div>`);
    app.querySelectorAll('.yb').forEach(b=>b.onclick=()=>{
      const ok=+b.dataset.i===dogru,pt=ok?Math.round(500+500*Math.max(0,1-(Date.now()-t0)/(SURE*1000))):0;
      k.puan+=pt;k.seri=ok?(k.seri||0)+1:0;if(ok)ist('bil',k.ad);tit(ok?[20,40,20]:60);
      yh(`<div class="kart"><div class="no">${say} · Doğru cevap</div><div class="soru">${esc(it[0])}</div><div class="sik son">${sec.map((s,j)=>`<div class="${j===dogru?'w':'y'}"><b>${AB[j]}</b>${esc(s[0])}</div>`).join('')}</div><div class="sira">${ok?`${esc(k.ad)} <b>+${pt}</b>${k.seri>=2?` <em class="seri">🔥 x${k.seri}</em>`:''}`:esc(k.ad)+' bilemedi.'}</div></div>${i%3===0||i>=n?skorH(5):''}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur,false);
    });
  };
  tur();
}

function yCark(){
  const pk=L.pk,n=turSay(12);
  let i=0;
  const tur=()=>{
    if(i>=n)return yBitis();
    const k=ySira(),say=`${++i}/${n}`,rid=L.ct={},sl=carkSl(pk.items),idx=Math.floor(Math.random()*sl.length),t=sl[idx];
    yh(`<div class="kart"><div class="no">${say}</div><div class="sira">Sıra: <b>${esc(k.ad)}</b></div>${carkSvg(sl)}</div><div class="alt-sira"><button class="btn b" id="sonra">Çevir</button></div>`,()=>{
      $('#sonra').disabled=true;
      carkDon(idx,sl.length,()=>{
        yh(`<div class="kart"><div class="no">${say} · Görev</div><div class="soru">${esc(t)}</div><div class="sira">Sıra: <b>${esc(k.ad)}</b></div></div>${ikiD('Yaptım','Pas')}`);
        sbBagla(j=>{if(!j)k.puan++;tit(20);if(i>=n||i%4===0)yh(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${j?esc(k.ad)+' pas geçti.':esc(k.ad)+' <b class="vurgu">+1</b>'}</div></div>${skorH(5)}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur,false);else tur()});
      },()=>L&&L.ct===rid);
    });
  };
  tur();
}

function yAnlat(){
  const pk=L.pk,SURE=sureA(60),n=turSay(Math.min(12,L.oy.length*2));
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    if(i>=n)return yBitis();
    const k=ySira(),say=`${++i}/${n}`,id=L.at=(L.at||0)+1;
    yh(`<div class="kart"><div class="no">${say}</div><div class="soru">Telefonu <span class="vurgu">${esc(dat(k.ad))}</span> ver</div><div class="sira">${SURE} saniyen var. Başkası ekrana bakmasın.</div></div><div class="alt-sira"><button class="btn b" id="sonra">Hazırım</button></div>`,()=>basla(k,say,id));
  };
  const basla=(k,say,id)=>{
    let s=sz(),sn=SURE,bil=0;
    const kel=()=>`<div class="soru">${esc(s[0])}</div><div class="sira">Yasak: ${s.slice(1).map(esc).join(' · ')}</div>`;
    yh(`<div class="kart"><div class="no">${say} · ${esc(k.ad)}</div><div class="sira ys">Süre: <b id="az">${SURE}</b> Bildi: <b id="ab">0</b></div><div id="kl">${kel()}</div></div><div class="sec"><button class="btn sb" data-i="0">Bildi</button><button class="btn sb" data-i="1">Pas</button><button class="btn sb" data-i="2">Yasak dedi</button></div>`,null,false);
    sbBagla(j=>{if(!j){bil++;k.puan++;$('#ab').textContent=bil}tit(20);s=sz();$('#kl').innerHTML=kel()});
    const z=zm(()=>{
      const e=$('#az');
      if(!L||L.at!==id||!e)return clearInterval(z);
      e.textContent=--sn;sonTik(sn);
      if(sn<=0){clearInterval(z);yh(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${esc(k.ad)}: ${bil} kelime</div></div>${skorH(5)}<div class="alt-sira"><button class="btn b" id="sonra">${i>=n?'Sonuçlar':'Sıradaki'}</button></div>`,tur)}
    },1000,1);
  };
  tur();
}

// Tek telefon: "Telefonu X'e ver" kapak ekranı
const ykv=(no,k,git,dug='Hazırım',not='Başkası ekrana bakmasın.')=>yh(`<div class="kart"><div class="no">${no}</div><div class="soru">Telefonu <span class="vurgu">${esc(dat(k.ad))}</span> ver</div><div class="sira">${not}</div></div><div class="alt-sira"><button class="btn b" id="sonra">${dug}</button></div>`,git);
const ychips=(ex,f)=>{app.querySelectorAll('.ypk .chip').forEach(c=>c.onclick=()=>f(L.oy[c.dataset.i]))};
const yChipH=ex=>`<div class="ypk">${L.oy.map((p,j)=>p===ex?'':`<button type="button" class="chip" data-i="${j}" style="--pc:${oyRenk(p)}">${p.av?esc(p.av)+' ':''}${esc(p.ad)}</button>`).join('')}</div>`;
const ysonra=(i,n)=>SONRA(i,n);

function yCizim(){
  const pk=L.pk,SURE=sureA(60),n=turSay(L.oy.length<3?4:Math.min(10,L.oy.length));
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    if(i>=n)return yBitis();
    const k=ySira(),say=`${++i}/${n}`,id=L.at=(L.at||0)+1,kel=sz();
    ykv(say,k,()=>{
      yh(`<div class="kart"><div class="no">${say} · ${esc(k.ad)}</div><div class="soru">${esc(kel)}</div><div class="sira">Ezberle, 3 saniye sonra gizlenir.</div></div>`,null,false);
      zm(()=>{if(L&&L.at===id)ciz()},3000);
    });
    const ciz=()=>{
      let sn=SURE;
      yh(`<div class="kart"><div class="no">${say} · ${esc(k.ad)} çiziyor</div><div class="sira ys">Süre: <b id="az">${SURE}</b></div>${cizHtml()}</div><div class="alt-sira"><button class="btn b" id="sonra">Bitti</button></div>`,bit,false);
      cizKur(app,null);
      const z=zm(()=>{const e=$('#az');if(!L||L.at!==id||!e)return clearInterval(z);e.textContent=--sn;sonTik(sn);if(sn<=0){clearInterval(z);bit()}},1000,1);
    };
    const bit=()=>{
      L.at++;
      yh(`<div class="kart"><div class="no">${say} · Süre bitti</div><div class="soru">${esc(kel)}</div><div class="sira">Grup bildi mi?</div></div>${ikiD('Bildiler','Bilemediler')}`,null,false);
      sbBagla(j=>{
        if(j)return sonuc(null);
        yh(`<div class="kart"><div class="no">${say}</div><div class="soru">Kim bildi?</div></div>${yChipH(k)}`,null,false);
        ychips(k,sonuc);
      });
    };
    const sonuc=g=>{
      if(g){g.puan+=2;k.puan++}
      yh(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${esc(kel)}</div><div class="sira">${g?`${esc(g.ad)} <b>+2</b> · ${esc(k.ad)} <b>+1</b>`:'Kimse bilemedi.'}</div></div>${skorH(5)}${ysonra(i,n)}`,tur,false);
    };
  };
  tur();
}

function yCasus(){
  const pk=L.pk,n=turSay(5);
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    if(i>=n)return yBitis();
    const say=`${++i}/${n}`,spy=rast(L.oy),yer=sz(),id=L.at=(L.at||0)+1;
    const rol=j=>{
      if(j>=L.oy.length)return sure();
      const p=L.oy[j];
      ykv(say+' · Roller',p,()=>yh(`<div class="kart"><div class="no">${say} · ${esc(p.ad)}</div>${p===spy?'<div class="soru">Sen casussun</div><div class="sira">Yeri anlamaya çalış, belli etme.</div>':`<div class="sira">Yer</div><div class="soru">${esc(yer)}</div><div class="sira">Casus bunu bilmiyor. Sır tut.</div>`}</div><div class="alt-sira"><button class="btn b" id="sonra">Gördüm</button></div>`,()=>rol(j+1),false));
    };
    const sure=()=>{
      let sn=sureA(CASUS_SURE);
      const f=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
      yh(`<div class="kart"><div class="no">${say}</div><div class="soru">Sırayla birbirinize soru sorun</div><div class="sn" id="az">${f(sn)}</div></div><div class="alt-sira"><button class="btn b" id="sonra">Oylamaya geç</button></div>`,oyla,false);
      const z=zm(()=>{const e=$('#az');if(!L||L.at!==id||!e)return clearInterval(z);e.textContent=f(--sn);sonTik(sn);if(sn<=0){clearInterval(z);oyla()}},1000,1);
    };
    const oyla=()=>{
      L.at++;
      yh(`<div class="kart"><div class="no">${say} · Oylama</div><div class="soru">Casus kim?</div><div class="sira">Birlikte karar verin, şüphelinizi seçin.</div></div>${yChipH(null)}`,null,false);
      ychips(null,p=>{
        const yak=p===spy;
        if(!yak){spy.puan+=3;return son(false,false)}
        L.oy.forEach(q=>{if(q!==spy)q.puan++});
        const op=kar([yer,...kar(pk.items.filter(x=>x!==yer)).slice(0,7)]);
        ykv(say+' · Casus yakalandı',spy,()=>{
          yh(`<div class="kart"><div class="no">${say} · ${esc(spy.ad)}</div><div class="soru">Yer neresi?</div></div><div class="sec">${op.map((x,j)=>`<button class="btn sb" data-i="${j}">${esc(x)}</button>`).join('')}</div>`,null,false);
          sbBagla(j=>{const ok=op[j]===yer;if(ok)spy.puan+=2;son(true,ok)});
        },'Hazırım','Yakalandın! Yeri tahmin edeceksin, başkası bakmasın.');
      });
    };
    const son=(yak,tah)=>yh(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">Casus: ${esc(spy.ad)}</div><div class="sira">Yer: <b>${esc(yer)}</b></div><div class="sira">${yak?'Casus yakalandı, diğerleri <b>+1</b>. '+(tah?'Yeri buldu <b>+2</b>.':'Yeri bilemedi.'):'Casus kurtuldu <b>+3</b>.'}</div></div>${skorH(5)}${ysonra(i,n)}`,tur,false);
    rol(0);
  };
  tur();
}

function yBomba(){
  const pk=L.pk,n=turSay(8),ic=pk.kategori==='icki';
  let i=0,d=[];
  const sz=()=>{if(!d.length)d=kar(pk.items);return d.pop()};
  const tur=()=>{
    if(i>=n)return yBitis();
    const say=`${++i}/${n}`,cat=sz(),id=L.at=(L.at||0)+1;
    let k=ySira();const bson=Date.now()+sureA(15+Math.random()*30)*1000,bz=zm(()=>{if(!L||L.at!==id)return clearInterval(bz);bTik(bson)},200,1);
    yh(`<div class="kart"><div class="no">${say}</div><div class="soru">${esc(cat)}</div>${BOMBA_HTML}<div class="sira">Sıra: <b id="bh" aria-live="polite">${esc(k.ad)}</b></div></div><div class="alt-sira"><button class="btn b" id="sonra">Söyledim, ver</button></div>`,()=>{k=ySira();$('#bh').textContent=k.ad;tit(20)},false);
    zm(()=>{
      if(!L||L.at!==id)return;
      L.at++;k.puan--;tit([200,60,200]);
      yh(`<div class="flas"></div><div class="kart patla"><div class="no">${say} · Bum</div><div class="bomba pat" aria-hidden="true">💥</div><div class="soru">${esc(k.ad)} ${ic?'içer':'-1 puan'}</div></div>${skorH(5)}${ysonra(i,n)}`,tur,false);
    },bson-Date.now());
  };
  tur();
}

function yHizli(){
  const pk=L.pk,n=turSay(10),P=L.oy;
  let i=0,off=0;
  const tur=()=>{
    if(i>=n)return yBitis();
    const say=`${++i}/${n}`,id=L.at=(L.at||0)+1,hedef=rast(pk.items),dz=hzDizi(pk.items,hedef),t0=Date.now(),st={t:0,k:-1,kz:null,er:[]};
    // 4'ten fazla oyuncuda her turda sıradaki 4 kişilik grup oynar
    const g=P.length<=4?P:Array.from({length:4},(_,j)=>P[(off+j)%P.length]);off+=4;
    yh(`<div class="kart"><div class="no">${say}</div><div class="soru"><span class="vurgu">${esc(hedef)}</span> olunca kendi alanına bas</div>${hzSig('HAZIR')}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">${g.map((p,j)=>`<button type="button" class="btn sb hz" data-i="${j}" style="--pc:${oyRenk(p)};min-height:22vh;font-size:1.3em">${p.av?esc(p.av)+' ':''}${esc(p.ad)}</button>`).join('')}</div>`,null,false);
    const bit=()=>{
      L.at++;
      yh(`<div class="kart"><div class="no">${say} · Sonuç</div><div class="soru">${st.kz?esc(st.kz.ad)+' <b>+1</b>':'Kimse basmadı.'}</div>${st.er.length?`<div class="sira">Erken basanlar -1: ${esc(st.er.join(', '))}</div>`:''}</div>${skorH(5)}${ysonra(i,n)}`,tur,false);
    };
    app.querySelectorAll('.hz').forEach(b=>b.onpointerdown=e=>{
      e.preventDefault();
      if(b.disabled||!L||L.at!==id)return;
      const p=g[+b.dataset.i];b.disabled=true;tit(30);
      if(!st.t){p.puan--;st.er.push(p.ad);b.textContent=p.ad+' -1';if(st.er.length>=g.length)bit()}
      else{st.kz=p;ist('hiz',p.ad);p.puan++;bit()}
    });
    const z=zm(()=>{
      if(!L||L.at!==id)return clearInterval(z);
      if(st.t){if(Date.now()-st.t>5000){clearInterval(z);bit()}return}
      const k=Math.floor((Date.now()-t0)/900)-1;
      if(k>=dz.length){st.t=Date.now();hzGoster(hedef)}
      else if(k!==st.k){st.k=k;hzGoster(dz[k])}
    },100,1);
  };
  tur();
}

function yIkimiz(){
  const pk=L.pk,P=L.oy,n=Math.min(turSay(8),pk.items.length),deste=kar(pk.items).slice(0,n);
  let i=0;
  const tur=()=>{
    if(i>=n)return yBitis();
    const q=deste[i++],say=`${i}/${n}`,a={};
    const yaz=j=>{
      if(j>=P.length){const {gr,d}=ikGrup(a);P.forEach(p=>p.puan+=d[p.ad]||0);return yh(ikH(say,q,gr)+skorH(5)+ysonra(i,n),tur,false)}
      ykv(say,P[j],()=>{
        yh(`<div class="kart"><div class="no">${say} · ${esc(P[j].ad)}</div><div class="soru">${esc(q)}</div><form id="yf"><input id="yi" maxlength="40" autocomplete="off" placeholder="Tek kelime" required><p class="hata" id="he" role="alert"></p><button class="btn b">Gönder</button></form></div>`,null,false);
        $('#yi').focus();
        $('#yf').onsubmit=e=>{e.preventDefault();const v=$('#yi').value;if(!norm(v)){$('#he').textContent='Boş olmaz.';return}a[P[j].ad]=v;yaz(j+1)};
      });
    };
    yaz(0);
  };
  tur();
}

function ySiralama(){
  const pk=L.pk,n=Math.min(turSay(8),pk.items.length),deste=kar(pk.items).slice(0,n);
  let i=0;
  const tur=()=>{
    if(i>=n)return yBitis();
    const it=deste[i++],say=`${i}/${n}`,k=ySira(),sh=kar([1,2,3,4]),sec=sh.map((x,j)=>({k:j,e:it[x]}));
    ykv(say,k,()=>{
      yh(`<div class="kart"><div class="no">${say} · ${esc(k.ad)}</div><div class="soru">${esc(it[0])}</div></div>${sirH(sec)}`,null,false);
      sirKur(sec,v=>{const x=sirPuan(sh,v);k.puan+=x;yh(sirSon(say,it,{[k.ad]:x})+skorH(5)+ysonra(i,n),tur,false)});
    });
  };
  tur();
}

/* ---------- SES (WebAudio), AYARLAR, OYUN GECESİ, CEZA ÇARKI, ÖZEL PAKET, PAYLAŞIM ---------- */
const kay=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const oku=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
// Ayarlar: tur 0/1/2 = Kısa/Normal/Uzun, sure 0/1/2 = Rahat/Normal/Hızlı, ick 0/1 = içki cezaları
const AY=Object.assign({tur:1,sure:1,ick:0},oku(ON+'ayar',{}));
['tur','sure'].forEach(k=>{if(![0,1,2].includes(AY[k]))AY[k]=1});AY.ick=AY.ick?1:0;
const turSay=n=>Math.max(1,Math.round(n*[.6,1,1.5][AY.tur]));
const sureA=s=>Math.max(3,Math.round(s*[1.4,1,.7][AY.sure]));
// Ses: yalnız ev sahibi/tek telefon ekranında çalar; ilk dokunuşta AudioContext açılır
const SES={ac:oku(ON+'ses',true)!==false};
let AC=null,sonL=0,bSon=0,IST={};
const sesAc=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}};
['pointerdown','keydown','touchend'].forEach(k=>addEventListener(k,sesAc,{passive:true}));
// [frekans, başlangıç, süre, dalga, ses]
const NOTA={
  tik:[[1100,0,.05,'square',.05]],dug:[[520,0,.04,'triangle',.08]],bt:[[900,0,.04,'square',.07],[700,.07,.04,'square',.05]],
  katil:[[523,0,.08,'triangle',.14],[784,.08,.14,'triangle',.16]],
  pod3:[[392,0,.14,'triangle',.16]],pod2:[[523,0,.16,'triangle',.18]],
  dogru:[[660,0,.1,'triangle',.18],[880,.1,.18,'triangle',.18]],
  yanlis:[[220,0,.16,'sawtooth',.14],[160,.14,.25,'sawtooth',.14]],
  ac:[[392,0,.1,'triangle',.16],[523,.1,.1,'triangle',.16],[659,.2,.2,'triangle',.16]],
  fanfar:[[523,0,.14,'square',.1],[659,.14,.14,'square',.1],[784,.28,.14,'square',.1],[1047,.42,.45,'square',.12]]
};
function ses(ad){
  if(!SES.ac||T||!(G||L)||!AC||AC.state!=='running')return;
  try{
    const t0=AC.currentTime;
    if(ad==='patla'){
      const n=AC.sampleRate*.8|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
      for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
      s.buffer=b;f.type='lowpass';f.frequency.value=900;g.gain.value=.7;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();
    }else (NOTA[ad]||[]).forEach(([fr,t,d,w,v])=>{
      const o=AC.createOscillator(),g=AC.createGain();
      o.type=w;o.frequency.value=fr;g.gain.setValueAtTime(v,t0+t);g.gain.exponentialRampToValueAtTime(.001,t0+t+d);
      o.connect(g);g.connect(AC.destination);o.start(t0+t);o.stop(t0+t+d+.02);
    });
  }catch(e){}
}
const sonTik=k=>{if(k>0&&k<=5&&k!==sonL)ses('tik');sonL=k};
const bTik=son=>{const n=Date.now();if(n<bSon)return;ses('bt');bSon=n+Math.max(180,Math.min(1000,(son-n)/6))};
const msH=()=>`<button class="btn k" id="ms" type="button" aria-label="Sesi aç ya da kapat">${SES.ac?'🔊':'🔇'}</button>`;
document.addEventListener('click',e=>{
  if(e.target.closest('#ms')){SES.ac=!SES.ac;kay(ON+'ses',SES.ac);document.querySelectorAll('#ms').forEach(x=>x.textContent=SES.ac?'🔊':'🔇');duyur(SES.ac?'Ses açık':'Ses kapalı');ses('dug');return}
  if(e.target.closest('.btn,.pak,.chip,.yb'))ses('dug');
});
// İstatistik (ödüller için)
const ist=(k,ad,n=1)=>{(IST[k]=IST[k]||{})[ad]=(IST[k][ad]||0)+n};
const sirali=()=>OY().sort((a,b)=>b.puan-a.puan);
const yudum=()=>{const S=G||L,s=sirali();return AY.ick&&S.pk&&S.pk.kategori!=='icki'&&s.length>1&&s[0].puan>s[s.length-1].puan?`<p class="mini yud">Son sırada ${esc(s[s.length-1].ad)}: 1 yudum</p>`:''};
function oduller(){
  const o=[['yal','Gecenin yalancısı'],['bil','Bilgin'],['hiz','En hızlı parmak']].map(([k,b])=>{const e=Object.entries(IST[k]||{}).sort((a,c)=>c[1]-a[1])[0];return e&&e[1]>0?`${b}: ${e[0]} (${e[1]})`:''}).filter(Boolean);
  const s=sirali();
  if(!o.length&&s.length>1)o.push('Gecenin sabırlısı: '+s[s.length-1].ad);
  return o.slice(0,3);
}

/* ---------- Özel paketler (localStorage tparti-ozel) ---------- */
const OZM={kart:['Kart (sırayla biri okur)',['Kart metni']],cark:['Çark görevi',['Görev']],anlat:['Anlat (kelime + 3 yasak)',['Kelime','Yasak 1','Yasak 2','Yasak 3']],quiz:['Bilgi yarışı',['Soru','Doğru cevap','Yanlış 1','Yanlış 2','Yanlış 3']]};
const yeniId=()=>'ozel-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function ozelTemiz(o){
  if(!o||typeof o.ad!=='string'||!o.ad.trim()||!OZM[o.motor]||!Array.isArray(o.items))return null;
  const w=OZM[o.motor][1].length;
  const items=o.items.slice(0,80).map(r=>{const a=(Array.isArray(r)?r:[r]).slice(0,w).map(x=>String(x==null?'':x).trim().slice(0,80));return a.length===w&&a.every(Boolean)?(w>1?a:a[0]):null}).filter(Boolean);
  return items.length>=3?{id:typeof o.id==='string'&&o.id?o.id:yeniId(),ad:o.ad.trim().slice(0,30),motor:o.motor,items}:null;
}
const ozelOku=()=>{const a=oku(ON+'ozel',[]);return (Array.isArray(a)?a:[]).map(ozelTemiz).filter(Boolean)};
const ozelPak=o=>({id:o.id,ad:o.ad,aciklama:'Senin paketin · '+o.items.length+' öğe',motor:o.motor,kategori:'ozel',minOyuncu:2,mod:'siradaki',items:o.items});
const TP=()=>PAK.concat(ozelOku().map(ozelPak));
const bos=m=>Array.from({length:3},()=>OZM[m][1].map(()=>''));
let ED=null;
function ozAc(){ED={id:'',ad:'',motor:'kart',rows:bos('kart')};ozCiz()}
function ozOku(){
  if(!$('#ea'))return;
  ED.ad=$('#ea').value;ED.motor=$('#em').value;
  ED.rows=[...document.querySelectorAll('#er .edr')].map(r=>[...r.querySelectorAll('input')].map(i=>i.value));
}
function ozCiz(msg=''){
  const m=$('#modal'),l=ozelOku(),ph=OZM[ED.motor][1];
  m.hidden=false;
  m.innerHTML=`<div class="kutu ed"><h2>Kendi kartını yaz</h2>${l.length?`<div class="fil">${l.map(o=>`<button type="button" class="chip" data-d="${esc(o.id)}" aria-pressed="${o.id===ED.id}">${esc(o.ad)}</button>`).join('')}<button type="button" class="chip" data-d="" aria-pressed="${!ED.id}">+ Yeni</button></div>`:''}<label>Paket adı<input id="ea" maxlength="30" value="${esc(ED.ad)}"></label><label>Tür<select id="em">${Object.keys(OZM).map(k=>`<option value="${k}"${k===ED.motor?' selected':''}>${OZM[k][0]}</option>`).join('')}</select></label><div id="er">${ED.rows.map((r,i)=>`<div class="edr">${ph.map((p,j)=>`<input maxlength="80" placeholder="${p}" value="${esc(r[j]||'')}" aria-label="${p} ${i+1}">`).join('')}<button type="button" class="x" data-x="${i}" aria-label="Satırı sil">×</button></div>`).join('')}</div><button type="button" class="btn k" id="ee">+ Satır ekle</button><p class="hata" id="eh" role="alert">${esc(msg)}</p><button class="btn b" id="es">Kaydet</button>${ED.id?'<button class="btn" id="esi">Bu paketi sil</button>':''}<label>Paylaş / içe aktar (JSON)<textarea id="ej" rows="3" placeholder="Dışa aktarınca burası dolar. Yapıştırıp içe aktarabilirsin."></textarea></label><div class="sg"><button type="button" class="btn k" id="eda">Dışa aktar</button><button type="button" class="btn k" id="eic">İçe aktar</button></div><button class="btn" id="ekp">Kapat</button></div>`;
  m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const o=ozelOku().find(x=>x.id===b.dataset.d);ED=o?{id:o.id,ad:o.ad,motor:o.motor,rows:o.items.map(r=>[].concat(r))}:{id:'',ad:'',motor:'kart',rows:bos('kart')};ozCiz()});
  $('#em').onchange=()=>{ED.ad=$('#ea').value;ED.motor=$('#em').value;ED.rows=bos(ED.motor);ozCiz()};
  m.querySelectorAll('.edr .x').forEach(b=>b.onclick=()=>{ozOku();ED.rows.splice(+b.dataset.x,1);ozCiz()});
  $('#ee').onclick=()=>{ozOku();ED.rows.push(bos(ED.motor)[0]);ozCiz()};
  $('#es').onclick=()=>{
    ozOku();
    if(!ED.ad.trim())return ozCiz('Paket adı gerekli.');
    const dolu=ED.rows.filter(r=>r.some(x=>x.trim()));
    if(dolu.some(r=>r.some(x=>!x.trim())))return ozCiz('Yarım satır var. Doldur ya da sil.');
    const o=ozelTemiz({id:ED.id||yeniId(),ad:ED.ad,motor:ED.motor,items:dolu});
    if(!o)return ozCiz('En az 3 tam satır gerek.');
    const a=ozelOku().filter(x=>x.id!==o.id);
    if(a.length>=20)return ozCiz('En çok 20 paket.');
    a.push(o);kay(ON+'ozel',a);ED.id=o.id;ozCiz('Kaydedildi.');tazele();
  };
  const si=$('#esi');if(si)si.onclick=()=>{kay(ON+'ozel',ozelOku().filter(o=>o.id!==ED.id));ED={id:'',ad:'',motor:'kart',rows:bos('kart')};ozCiz('Silindi.');tazele()};
  $('#eda').onclick=()=>{const j=JSON.stringify(ozelOku().map(({ad,motor,items})=>({ad,motor,items})));$('#ej').value=j;try{navigator.clipboard.writeText(j).catch(()=>{})}catch(e){}$('#ej').select()};
  $('#eic').onclick=()=>{
    const v=$('#ej').value;ozOku();
    let a;try{a=JSON.parse(v)}catch(e){return ozCiz('JSON okunamadı.')}
    const n=[].concat(a).map(x=>ozelTemiz(x&&typeof x==='object'?{...x,id:yeniId()}:null)).filter(Boolean);
    if(!n.length)return ozCiz('Geçerli paket bulunamadı.');
    kay(ON+'ozel',ozelOku().concat(n).slice(-20));ozCiz(n.length+' paket eklendi.');tazele();
  };
  $('#ekp').onclick=()=>{m.hidden=true;m.innerHTML=''};
}

/* ---------- Ayarlar paneli ---------- */
function ayarAc(){
  const m=$('#modal'),seg=(k,l)=>`<div class="fil" data-k="${k}" role="group">${l.map((t,i)=>`<button type="button" class="chip" data-v="${i}" aria-pressed="${AY[k]===i}">${t}</button>`).join('')}</div>`;
  m.hidden=false;
  m.innerHTML=`<div class="kutu"><h2>Oda ayarları</h2><div><b>Tur sayısı</b>${seg('tur',['Kısa','Normal','Uzun'])}</div><div><b>Zamanlayıcı</b>${seg('sure',['Rahat','Normal','Hızlı'])}</div><div><b>İçki cezaları</b>${seg('ick',['Kapalı','Açık'])}<p class="mini" style="color:var(--mu)">Açıkken içki dışı oyunlarda son sıraya "1 yudum" yazılır. Su da olur.</p></div><button class="btn b" id="ak">Tamam</button></div>`;
  m.querySelectorAll('[data-k] .chip').forEach(b=>b.onclick=()=>{const g=b.parentNode;AY[g.dataset.k]=+b.dataset.v;kay(ON+'ayar',AY);g.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b))});
  $('#ak').onclick=()=>{m.hidden=true};
  setTimeout(()=>{const e=$('#ak');if(e)e.focus()},0);
}

/* ---------- Lobi ek düğmeleri, oyun gecesi ---------- */
const AZ_GOSTER='<button type="button" class="btn k tumb" data-t>← Daha az göster</button>';
// ilk bakışta yalnız altı oyun: onlarca kart göz yormasın
function sade(ml,pak){
  const l=['kart','quiz','blof','cizim','casus','bomba'].map(m=>{const a=ml.filter(x=>x.motor===m&&x.kategori==='genel');return a.find(x=>oynanir(x.id))||a[0]}).filter(Boolean);
  return `<div class="oyun-sec"><button type="button" class="btn b rast" data-r>🎲 Rastgele oyun</button><button type="button" class="btn tumb" data-t>Tüm oyunlar (${ml.length})</button></div><div class="pg">${l.map(pak).join('')}</div>`;
}
function katTik(e,f){
  const S=G||L,b=e.target.closest('button');if(!b||b.disabled)return;
  if('t' in b.dataset){
    S.tum=!S.tum;S.fil='';tazele();
    $(S.tum?'#fil button':'[data-r]').focus({preventScroll:true});
    $('.ana').scrollIntoView({block:'start'});
    return;
  }
  if('r' in b.dataset){
    const l=TP().filter(x=>(x.kategori==='genel'||x.kategori==='ozel')&&oynanir(x.id));
    if(!l.length)return alert('Önce oyuncu gerekli: en az 2 kişi.');
    if(S.gece){S.gece.ac=false;S.gece.l=[]}
    return packSec(rast(l).id,f);
  }
  if(b.classList.contains('pak'))packSec(b.dataset.id,f);
}
function tazele(){ekCiz();if(G){G.s2=null;lobiCiz()}else yerelCiz()}
function ekCiz(){
  const S=G||L,e=$('#ek');if(!S||!e)return;
  const g=S.gece||(S.gece={ac:false,l:[]});
  e.innerHTML=`<button type="button" class="chip" id="ay">⚙ Ayarlar</button><button type="button" class="chip" id="oz">✏ Kendi kartını yaz</button><button type="button" class="chip" id="ge" aria-pressed="${!!g.ac}">🌙 Oyun gecesi</button>${g.ac?`<button type="button" class="btn k b" id="gb"${g.l.length?'':' disabled'}>Geceyi başlat (${g.l.length}/5)</button>`:''}${G?'<button type="button" class="chip" id="dv">🖼 Davet görseli</button>':''}`;
  e.onclick=ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.id==='ay')ayarAc();else if(b.id==='oz')ozAc();
    else if(b.id==='ge'){g.ac=!g.ac;g.l=[];tazele()}
    else if(b.id==='gb')geceBasla();else if(b.id==='dv')davetGorseli();
  };
}
const rozet=id=>{const g=(G||L).gece,i=g&&g.ac?g.l.indexOf(id):-1;return i>=0?`<i class="rz">${i+1}</i>`:''};
function packSec(id,f){
  const S=G||L,g=S.gece;
  if(g&&g.ac){const i=g.l.indexOf(id);if(i>=0)g.l.splice(i,1);else if(g.l.length<5)g.l.push(id);return tazele()}
  if(g){g.o=null;g.son=0}
  IST={};f(id);
}
const oynanir=id=>{const p=TP().find(x=>x.id===id);return !!p&&(G?Object.values(G.oy).filter(q=>q.bagli).length>=p.minOyuncu:L.oy.length>=Math.max(2,p.minOyuncu))};
const AZ='Bu oyun için yeterli oyuncu yok.';
function geceBasla(){
  const S=G||L,g=S.gece;if(!g||!g.l.length)return;
  const l=g.l.filter(oynanir);if(!l.length)return alert(AZ);
  IST={};g.son=0;g.o={l,i:0,top:Object.create(null)};
  (G?basla:yBasla)(l[0]);
}
// Oyun bitti: gece sürüyorsa puanları topla; sonraki oyun için ara kartı göster (true), son oyunsa false döner (final podyum)
function geceAdim(basla,lobiF){
  const S=G||L,g=S.gece&&S.gece.o;if(!g)return false;
  OY().forEach(p=>g.top[p.ad]=(g.top[p.ad]||0)+p.puan);
  OY().forEach(p=>p.puan=g.top[p.ad]);
  g.i++;
  while(g.i<g.l.length&&!oynanir(g.l[g.i]))g.i++;
  if(g.i>=g.l.length){S.gece.o=null;S.gece.l=[];S.gece.ac=false;S.gece.son=1;return false}
  const nx=TP().find(x=>x.id===g.l[g.i]);
  app.innerHTML=`<div class="orta bitis"><h1>Sıradaki</h1><p class="alt">Oyun ${g.i+1}/${g.l.length}</p><p class="buyuk">${esc(nx?nx.ad:'')}</p>${skorH(5)}<button class="btn b" id="gs">Başla</button><button class="btn" id="gm">Geceyi bırak</button></div>`;
  $('#gs').onclick=()=>oynanir(g.l[g.i])?basla(g.l[g.i]):alert(AZ);
  $('#gm').onclick=()=>{S.gece.o=null;lobiF()};
  return true;
}
function bitisEkr(yeni){
  const S=G||L,ge=S.gece&&S.gece.son,puanli=ge||S.pk.motor!=='kart';
  S.by=yeni;
  const od=puanli?oduller():[];
  app.innerHTML=`<div class="orta bitis"><h1>${ge?'Gece<mark>bitti</mark>':'Oyun<mark>bitti</mark>'}</h1><p class="alt">${ge?'Oyun gecesi':esc(S.pk.ad)} · ${OY().length} oyuncu</p>${puanli?podyum()+yudum()+(od.length?`<div class="bitis-od">${od.map(o=>`<p class="mini">🏆 ${esc(o)}</p>`).join('')}</div>`:''):'<p class="alt">Bir tur daha?</p>'}<div class="bitis-b">${!ge&&S.pk?'<button class="btn b" id="tkr">Tekrar oyna</button>':''}<button class="btn${ge||!S.pk?' b':''}" id="y">Başka oyun seç</button>${puanli?'<button class="btn" id="cc">Ceza çarkı</button><button class="btn" id="pk">Paylaş kartı</button>':''}<button class="btn" id="m">Ana menüye dön</button></div></div>`;
  const tkr=$('#tkr');if(tkr)tkr.onclick=()=>{if(!oynanir(S.pk.id))return alert(AZ);IST={};(G?basla:yBasla)(S.pk.id)};
  $('#y').onclick=yeni;$('#m').onclick=ana;
  const c=$('#cc');if(c)c.onclick=cezaCarki;
  const p=$('#pk');if(p)p.onclick=paylasKarti;
  duyur(ge?'Oyun gecesi bitti':'Oyun bitti');
  efekt();
}

/* ---------- Ceza çarkı ---------- */
const CEZA=['Bir tur boyunca sadece fısıldayarak konuş.','Herkese birer iltifat et.','Yirmi saniye bir hayvan taklidi yap.','Telefonundaki son fotoğrafı göster ya da pas de.','Bir sonraki turu ayakta oyna.','En sevdiğin şarkıdan bir dize söyle.','Gruba bir çay ya da kahve ısmarla.','Bir dakika her cümleni "efendim" ile bitir.','Odadaki bir eşyaya reklam yap.','Bir sonraki oyunu sol elinle oyna.'];
const CEZA_I=['1 yudum iç.','2 yudum iç. Su da olur.','Sağındaki kişi senin yerine 1 yudum içer.','Herkes 1 yudum içer, sen seç.','Kadehini sola ver, o içsin.','Bir sonraki turda her yanlışta 1 yudum.'];
function cezaCarki(){
  const S=G||L,s=sirali();if(!s.length)return;
  const mn=s[s.length-1].puan,k=rast(s.filter(p=>p.puan===mn)),tok=S.cc={},sl=carkSl(S.yet?CEZA.concat(CEZA_I):CEZA),idx=Math.floor(Math.random()*sl.length);
  app.innerHTML=`<div class="orta bitis"><h1>Ceza<mark>çarkı</mark></h1><p class="alt">Son sıra: <b>${esc(k.ad)}</b></p>${carkSvg(sl)}<p class="buyuk" id="cs" aria-live="polite"></p><button class="btn b" id="cv">Çevir</button><button class="btn" id="cg">Geri</button></div>`;
  $('#cv').onclick=()=>{$('#cv').disabled=true;carkDon(idx,sl.length,()=>{const e=$('#cs');if(e)e.textContent=k.ad+': '+sl[idx];ses('ac')},()=>S.cc===tok&&$('#cs'))};
  $('#cg').onclick=()=>{S.cc=null;bitisEkr(S.by)};
}

/* ---------- Paylaşım görselleri (canvas 1080x1920) ---------- */
function tuval(){
  const c=document.createElement('canvas');c.width=1080;c.height=1920;
  const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1080,1920);
  g.addColorStop(0,'#3b1578');g.addColorStop(.5,'#d4177f');g.addColorStop(1,'#ff8a3d');
  x.fillStyle=g;x.fillRect(0,0,1080,1920);
  x.fillStyle='rgba(255,255,255,.08)';
  [[150,260,200],[940,520,140],[860,1500,240],[120,1650,160]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});
  x.textBaseline='middle';
  return [c,x];
}
const yz=(x,t,y,px,renk='#fff',al='center',xx=540,w=980)=>{x.font=`700 ${px}px Fredoka,Nunito,system-ui,sans-serif`;x.fillStyle=renk;x.textAlign=al;x.fillText(t,xx,y,w)};
const kt=(x,a,b,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);x.fill()};
function paylas(c,ad){
  c.toBlob(b=>{
    if(!b)return;
    const f=new File([b],ad+'.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Parti Odası'}).catch(()=>{});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=ad+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  },'image/png');
}
function paylasKarti(){
  const S=G||L,ge=S.gece&&S.gece.son,s=sirali();if(!s.length)return;
  const [c,x]=tuval();
  yz(x,'Parti Odası',170,130,'#ffc800');
  yz(x,ge?'Oyun gecesi':S.pk.ad,300,58);
  yz(x,'🏆',470,200);
  yz(x,(s[0].av?s[0].av+' ':'')+s[0].ad,660,110,'#ffc800');
  yz(x,s[0].puan+' puan',770,58);
  s.slice(0,3).forEach((p,i)=>{
    const y=930+i*140;
    x.fillStyle='rgba(255,255,255,.2)';kt(x,90,y-55,900,110,40);
    yz(x,['🥇','🥈','🥉'][i]+' '+(p.av?p.av+' ':'')+p.ad,y,52,'#fff','left',130,620);
    yz(x,String(p.puan),y,56,'#ffc800','right',950);
  });
  const od=oduller();
  if(od.length){yz(x,'Ödüller',1450,56,'#ffc800');od.forEach((t,i)=>yz(x,t,1540+i*80,46,'#fff','center',540,940))}
  yz(x,location.host,1850,52,'#ffc800');
  paylas(c,'parti-odasi');
}
function davetGorseli(){
  if(!G)return;
  const [c,x]=tuval(),url=location.origin+'/?oda='+G.kod;
  yz(x,'Parti Odası',190,130,'#ffc800');
  yz(x,'Odaya katıl',340,72);
  yz(x,[...G.kod].join(' '),570,300,'#ffffff');
  try{
    const q=document.createElement('canvas');QRCode.toCanvas(q,url,{width:640,margin:2});
    x.fillStyle='#fff';kt(x,190,790,700,700,50);x.drawImage(q,220,820,640,640);
  }catch(e){}
  yz(x,'Telefonla okut ya da',1600,50);
  yz(x,location.host,1685,64,'#ffc800');
  yz(x,'adresine gidip kodu yaz',1770,50);
  paylas(c,'parti-davet-'+G.kod);
}

document.addEventListener('click',e=>{if(T&&e.target.closest('#cik')&&confirm('Odadan çıkılsın mı?'))ana()});
addEventListener('beforeunload',e=>{if(G&&Object.keys(G.oy).length){e.preventDefault();e.returnValue=''}});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  // İlk yüklemede dosyalar worker devreye girmeden önce alınmış olur.
  const sw=navigator.serviceWorker;
  sw.addEventListener('controllerchange',()=>{
    const dosyalar=['./','style.css',...Array.from(document.scripts,s=>s.src).filter(url=>url.startsWith(location.origin+'/'))];
    for(const url of dosyalar)fetch(url,{cache:'force-cache'}).catch(()=>{});
  },{once:true});
  sw.register('sw.js').catch(()=>{});
}
new URLSearchParams(location.search).get('oda')?katilEkr():ana();
