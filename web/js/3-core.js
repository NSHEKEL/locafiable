/* ---------- State & persistence ---------- */
const KEY='locafiable_v3';
const fresh=(keep={})=>Object.assign({v:3,L:{},fav:[],mine:[],recent:[],searches:[],user:null,token:null,theme:'',onb:0,convs:[],msgs:{},notifs:[],visits:[],recv:[],adm:{queue:[],reports:[],users:[],docs:[],stats:{}},stats:null,cnt:{msgs:0,notifs:0,recv:0,queue:0,reports:0},draft:null,ready:0},keep);
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!D||D.v!==3)D=fresh();
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){try{D.msgs={};D.draft=null;localStorage.setItem(KEY,JSON.stringify(D))}catch(e2){}}},150)};
const NATIVE=window.Android;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fcfa=n=>Math.round(n||0).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g,' ')+' FCFA';
const short=p=>p>=1e6?(Math.round(p/1e5)/10).toString().replace('.',',')+' M':Math.round(p/1e3)+' k';
const initials=n=>(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
const ago=t=>{if(!t)return '';const d=now()-t;if(d<6e4)return 'À l’instant';if(d<H)return Math.floor(d/6e4)+' min';if(d<DAY)return Math.floor(d/H)+' h';if(d<2*DAY)return 'Hier';return new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
const hm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
const haptic=()=>{try{NATIVE?NATIVE.haptic():navigator.vibrate&&navigator.vibrate(8)}catch(e){}};

/* ---------- API ---------- */
const API=location.protocol==='file:'?'__API_URL__':'';
const purl=p=>!p||/^(data:|https?:)/.test(p)?p:API+p;
const NET={err:0};
async function api(m,p,b){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),25000);let r;
  try{r=await fetch(API+p,{method:m,headers:Object.assign({'Content-Type':'application/json'},D.token?{Authorization:'Bearer '+D.token}:{}),body:b?JSON.stringify(b):undefined,signal:ctl.signal})}
  catch(e){NET.err=1;throw new Error('Connexion impossible. Vérifiez votre réseau.')}finally{clearTimeout(t)}
  NET.err=0;let d=null;try{d=await r.json()}catch(e){}
  if(r.status===401&&D.token&&!p.startsWith('/api/auth')){logoutLocal();throw new Error('Session expirée, reconnectez-vous.')}
  if(!r.ok)throw new Error(d&&d.detail?(typeof d.detail==='string'?d.detail:'Données invalides'):'Erreur serveur ('+r.status+')');return d}
const merge=l=>{D.L[l.id]=Object.assign(D.L[l.id]||{},l);return D.L[l.id]};
const F={
 listings:async()=>{const r=await api('GET','/api/listings'),ids=new Set(r.map(l=>l.id));for(const id in D.L){const l=D.L[id];if(l.st==='pub'&&!ids.has(+id)&&!l.mine&&!D.fav.includes(+id))delete D.L[id]}r.forEach(merge);D.ready=1},
 one:async id=>{merge(await api('GET','/api/listings/'+id))},
 favs:async()=>{const r=await api('GET','/api/favorites');r.forEach(merge);D.fav=r.map(l=>l.id)},
 mine:async()=>{const r=await api('GET','/api/my/listings');r.forEach(merge);D.mine=r.map(l=>l.id)},
 convs:async()=>{D.convs=await api('GET','/api/conversations')},
 msgs:async id=>{const cur=D.msgs[id]||[],last=cur.length?cur[cur.length-1].id:0,r=await api('GET',`/api/conversations/${id}/messages?after=${last}`);const c=D.convs.find(c=>c.id==id);if(c&&c.un){D.cnt.msgs=Math.max(0,D.cnt.msgs-c.un);c.un=0}if(!r.length&&D.msgs[id])return false;D.msgs[id]=cur.concat(r)},
 notifs:async()=>{D.notifs=await api('GET','/api/notifications')},
 visits:async()=>{D.visits=await api('GET','/api/visits')},
 recv:async()=>{D.recv=await api('GET','/api/visits/received')},
 stats:async()=>{D.stats=await api('GET','/api/my/stats')},
 adm:async()=>{const r=await api('GET','/api/admin/overview');r.queue.concat(r.docs).forEach(merge);D.adm=r},
 counts:async()=>{const r=await api('GET','/api/counts');D.user=r.user;delete r.user;D.cnt=r;renderNav();return false}
};
const LT={};
function load(key,fn,age=15000){if(LT[key]&&now()-LT[key]<age)return;LT[key]=now();
  fn().then(ch=>{save();if(ch!==false)soft()}).catch(e=>{LT[key]=0;if(!load.warned){load.warned=1;toast(e.message,NET.err?'wifioff':'alert');setTimeout(()=>load.warned=0,8000)}if(NET.err)soft()})}
function soft(){refresh(true)}
function logoutLocal(){D=fresh({theme:D.theme,onb:1,searches:D.searches});save();closeSheet();RT.stack=[];RT.cur={s:'lg',p:null};render('tab')}

/* Listings */
const all=()=>Object.values(D.L);
const get=id=>D.L[id];
function patch(id,o){if(D.L[id])Object.assign(D.L[id],o);save()}
const visible=()=>all().filter(l=>l.st==='pub');
const owner=l=>Object.assign({n:'Annonceur',r:'Particulier',b:[],since:2024},l.owner||{});
const unit=l=>l.k==='loc'?' <small>/mois</small>':l.k==='colo'?' <small>/pers./mois</small>':'';
function specs(l){
  if(l.k==='terrain')return `<span>${ic('area',15)}${l.s||'?'} m²</span>${l.s?`<span>${fcfa(l.p/l.s)}/m²</span>`:''}`;
  if(l.k==='colo')return `<span>${ic('users',15)}${l.mb||1} membre${(l.mb||1)>1?'s':''}</span><span>${ic('bed',15)}${l.pl||0} place${l.pl>1?'s':''}</span>`;
  return `<span>${ic('bed',15)}${l.r||1} ch.</span><span>${ic('bath',15)}${l.b||1} sdb</span>${l.s?`<span>${ic('area',15)}${l.s} m²</span>`:''}`;
}
const place=l=>`${esc(l.q?l.q+', ':'')}${esc(l.c)}`;

/* ---------- Router ---------- */
const V=$('#v');
const TABS=['home','x','pb','fv','p'];
const NAV={home:['Accueil','home'],x:['Explorer','search'],pb:['Publier','plus'],fv:['Favoris','heart'],p:['Profil','user']};
const RT={cur:{s:'spl',p:null},stack:[],tabY:{}};
function render(anim,y,noLoad){
  const s=SCR[RT.cur.s];
  V.innerHTML=s(RT.cur.p);
  V.scrollTop=y||0;
  V.classList.remove('a-fwd','a-back','a-tab');
  if(anim){void V.offsetWidth;V.classList.add('a-'+anim)}
  renderNav();(AFTER[RT.cur.s]||(()=>{}))(RT.cur.p);if(!noLoad&&D.token&&LOADERS[RT.cur.s])LOADERS[RT.cur.s](RT.cur.p);onScroll();
}
function refresh(noLoad){const y=V.scrollTop,ae=document.activeElement,keep={};
  V.querySelectorAll('input[id],textarea[id]').forEach(i=>{if(i.type!=='checkbox'&&i.type!=='file')keep[i.id]=i.value});
  const fid=ae&&ae.id&&V.contains(ae)?ae.id:null;render(null,y,noLoad);
  for(const id in keep){const i=document.getElementById(id);if(i&&!i.value)i.value=keep[id]}
  if(fid){const i=document.getElementById(fid);if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}}
function go(s,p){closeSheet();RT.stack.push({s:RT.cur.s,p:RT.cur.p,y:V.scrollTop});RT.cur={s,p};render('fwd')}
function replace(s,p){RT.cur={s,p};render('fwd')}
function tab(s){closeSheet();if(TABS.includes(RT.cur.s))RT.tabY[RT.cur.s]=V.scrollTop;const same=RT.cur.s===s&&!RT.stack.length;RT.stack=[];RT.cur={s,p:null};render(same?null:'tab',same?0:RT.tabY[s]||0)}
function back(){
  if(closeSheet())return true;
  if(RT.cur.s==='pb'&&!RT.stack.length&&UI.pubK){A.pubprev();return true}
  if(RT.stack.length){const b=RT.stack.pop();RT.cur={s:b.s,p:b.p};render('back',b.y);return true}
  if(D.token&&RT.cur.s!=='home'&&!['spl','ob','lg'].includes(RT.cur.s)){tab('home');return true}
  return false;
}
function renderNav(){
  const n=$('#nv'),s=RT.cur.s;
  if(!TABS.includes(s)||RT.stack.length){n.innerHTML='';return}
  const favN=D.fav.length;
  n.innerHTML=`<nav class="bn" aria-label="Navigation principale">${TABS.map(k=>`<button class="${s===k?'on':''} ${k==='pb'?'pub':''}" data-a="tab" data-v="${k}" aria-label="${NAV[k][0]}" ${s===k?'aria-current="page"':''}><span class="pi">${ic(NAV[k][1],k==='pb'?26:22,k==='pb'?2.6:2)}</span>${NAV[k][0]}${k==='p'&&unreadN()?`<span class="dot">${unreadN()}</span>`:''}</button>`).join('')}</nav>`;
}
const unreadMsgs=()=>D.cnt.msgs||0;
const unreadNotifs=()=>D.cnt.notifs||0;
const unreadN=()=>unreadNotifs()+pendingRecv();
const pendingRecv=()=>D.cnt.recv||0;
function onScroll(){const a=V.querySelector('.ab');if(a)a.classList.toggle('sc',V.scrollTop>4)}
V.addEventListener('scroll',onScroll,{passive:true});

/* ---------- UI primitives ---------- */
function bar(t,{bk=1,act=''}={}){return `<header class="ab">${bk?`<button class="ib" data-a="back" aria-label="Retour">${ic('back',24)}</button>`:''}<h1>${t}</h1>${act}</header>`}
function toast(m,i='check'){const t=$('#to');t.innerHTML=ic(i,18)+'<span>'+esc(m)+'</span>';t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)}
function sheet(html){$('#ov').innerHTML=`<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`}
function closeSheet(){const o=$('#ov');if(o.innerHTML){o.innerHTML='';return true}return false}
function confirmSheet(title,text,label,act,id,danger=1){sheet(`<h2>${title}</h2><p class="m">${text}</p><div class="row"><button class="btn o f1" data-a="scrim">Annuler</button><button class="btn ${danger?'dg':''} f1" data-a="${act}" data-id="${id}">${label}</button></div>`)}
function empty(icon,t,txt,btn=''){return `<div class="empty"><div class="ei">${ic(icon,36)}</div><h3>${t}</h3><p class="m">${txt}</p>${btn}</div>`}
function bd(code){const b=BADGES[code];return `<span class="bd">${ic(b[2],13,2.4)}${b[0]}</span>`}
function card(l){const f=D.fav.includes(l.id);return `<div class="card" role="button" tabindex="0" data-a="open" data-id="${l.id}"><div class="im">${art(l,0)}<div class="tags"><span class="bd gl">${ic(KI[l.k],13,2.4)}${KL[l.k]}</span>${l.bg.includes('ctrl')?`<span class="bd dk">${ic('shield',13,2.4)}Contrôlée</span>`:''}${l.demo?'<span class="bd w">Exemple</span>':''}</div><button class="fav ${f?'on':''}" data-a="fav" data-id="${l.id}" aria-label="${f?'Retirer des favoris':'Ajouter aux favoris'}" aria-pressed="${f}">${ic('heart',20)}</button></div><div class="ci"><div class="price">${fcfa(l.p)}${unit(l)}</div><b class="ell">${esc(l.t)}</b><span class="loc">${ic('pin',14)}<span class="ell">${place(l)}</span></span><div class="specs">${specs(l)}</div></div></div>`}
function skel(n=3){return Array.from({length:n},()=>`<div class="sk" style="height:268px"></div>`).join('')}
function setTheme(v){D.theme=v;save();applyTheme();refresh(true)}
function applyTheme(){const dark=D.theme==='dark'||(!D.theme&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.toggleAttribute('data-theme',false);if(dark)document.documentElement.setAttribute('data-theme','dark');try{NATIVE&&NATIVE.setBars(dark?'#0A1420':'#0B2E4F',true)}catch(e){}}
matchMedia('(prefers-color-scheme: dark)').addEventListener&&matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!D.theme){applyTheme()}});
function share(l){const txt=`${l.t} – ${fcfa(l.p)} – ${l.q?l.q+', ':''}${l.c}\nVu sur LocaFiable`;if(NATIVE&&NATIVE.share)return NATIVE.share(txt);if(navigator.share)return navigator.share({title:'LocaFiable',text:txt}).catch(()=>{});(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('Lien copié dans le presse-papiers'),()=>toast('Partage indisponible','info'))}
function openExt(url){if(NATIVE&&NATIVE.open)NATIVE.open(url);else window.open(url,'_blank')}
