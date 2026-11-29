/* ---------- State & persistence ---------- */
const KEY='locafiable_v2';
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!D||D.v!==2)D=seedData();
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){toast('Stockage plein : photos non sauvegardées','alert')}},120)};
const NATIVE=window.Android;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fcfa=n=>Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g,' ')+' FCFA';
const short=p=>p>=1e6?(Math.round(p/1e5)/10).toString().replace('.',',')+' M':Math.round(p/1e3)+' k';
const initials=n=>(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
const ago=t=>{const d=now()-t;if(d<6e4)return 'À l’instant';if(d<H)return Math.floor(d/6e4)+' min';if(d<DAY)return Math.floor(d/H)+' h';if(d<2*DAY)return 'Hier';return new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
const hm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
const haptic=()=>{try{NATIVE?NATIVE.haptic():navigator.vibrate&&navigator.vibrate(8)}catch(e){}};

/* Listings = seed (with persisted overrides) + user-created */
function all(){return SEED.map(l=>Object.assign({},l,D.over[l.id]||{})).concat(D.extra)}
const get=id=>all().find(l=>l.id==id);
function patch(id,o){const e=D.extra.find(l=>l.id==id);if(e)Object.assign(e,o);else D.over[id]=Object.assign(D.over[id]||{},o);save()}
const visible=()=>all().filter(l=>l.st==='pub');
const owner=l=>l.mine||l.st==='pending'?{n:D.user.n,r:'Particulier',b:['tel'],since:2024,tel:'+225'+D.user.t,rep:'Vous'}:OWN[l.o||0];
const unit=l=>l.k==='loc'?' <small>/mois</small>':l.k==='colo'?' <small>/pers./mois</small>':'';
function specs(l){
  if(l.k==='terrain')return `<span>${ic('area',15)}${l.s} m²</span><span>${fcfa(l.p/l.s)}/m²</span>`;
  if(l.k==='colo')return `<span>${ic('users',15)}${l.mb} membres</span><span>${ic('bed',15)}${l.pl} place${l.pl>1?'s':''}</span>`;
  return `<span>${ic('bed',15)}${l.r} ch.</span><span>${ic('bath',15)}${l.b} sdb</span>${l.s?`<span>${ic('area',15)}${l.s} m²</span>`:''}`;
}
const place=l=>`${esc(l.q?l.q+', ':'')}${esc(l.c)}`;

/* ---------- Router ---------- */
const V=$('#v');
const TABS=['home','x','pb','fv','p'];
const NAV={home:['Accueil','home'],x:['Explorer','search'],pb:['Publier','plus'],fv:['Favoris','heart'],p:['Profil','user']};
const RT={cur:{s:'spl',p:null},stack:[],tabY:{}};
function render(anim,y){
  const s=SCR[RT.cur.s];
  V.innerHTML=s(RT.cur.p);
  V.scrollTop=y||0;
  V.classList.remove('a-fwd','a-back','a-tab');
  if(anim){void V.offsetWidth;V.classList.add('a-'+anim)}
  renderNav();(AFTER[RT.cur.s]||(()=>{}))(RT.cur.p);onScroll();
}
function refresh(){const y=V.scrollTop,ae=document.activeElement,keep={};
  V.querySelectorAll('input[id],textarea[id]').forEach(i=>{if(i.type!=='checkbox'&&i.type!=='file')keep[i.id]=i.value});
  const fid=ae&&ae.id&&V.contains(ae)?ae.id:null;render(null,y);
  for(const id in keep){const i=document.getElementById(id);if(i&&!i.value)i.value=keep[id]}
  if(fid){const i=document.getElementById(fid);if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}}
function go(s,p){closeSheet();RT.stack.push({s:RT.cur.s,p:RT.cur.p,y:V.scrollTop});RT.cur={s,p};render('fwd')}
function replace(s,p){RT.cur={s,p};render('fwd')}
function tab(s){closeSheet();if(TABS.includes(RT.cur.s))RT.tabY[RT.cur.s]=V.scrollTop;const same=RT.cur.s===s&&!RT.stack.length;RT.stack=[];RT.cur={s,p:null};render(same?null:'tab',same?0:RT.tabY[s]||0)}
function back(){
  if(closeSheet())return true;
  if(RT.cur.s==='pb'&&!RT.stack.length&&UI.pubK){A.pubprev();return true}
  if(RT.stack.length){const b=RT.stack.pop();RT.cur={s:b.s,p:b.p};render('back',b.y);return true}
  if(D.user.logged&&RT.cur.s!=='home'&&!['spl','ob','lg'].includes(RT.cur.s)){tab('home');return true}
  return false;
}
function renderNav(){
  const n=$('#nv'),s=RT.cur.s;
  if(!TABS.includes(s)||RT.stack.length){n.innerHTML='';return}
  const favN=D.fav.length;
  n.innerHTML=`<nav class="bn" aria-label="Navigation principale">${TABS.map(k=>`<button class="${s===k?'on':''} ${k==='pb'?'pub':''}" data-a="tab" data-v="${k}" aria-label="${NAV[k][0]}" ${s===k?'aria-current="page"':''}><span class="pi">${ic(NAV[k][1],k==='pb'?26:22,k==='pb'?2.6:2)}</span>${NAV[k][0]}${k==='p'&&unreadN()?`<span class="dot">${unreadN()}</span>`:''}</button>`).join('')}</nav>`;
}
const unreadMsgs=()=>D.convs.reduce((a,c)=>a+(c.un||0),0);
const unreadNotifs=()=>D.notifs.filter(n=>!n.r).length;
const unreadN=()=>unreadNotifs()+pendingRecv();
const pendingRecv=()=>D.recv.filter(r=>r.s==='En attente').length;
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
function card(l){const f=D.fav.includes(l.id);return `<div class="card" role="button" tabindex="0" data-a="open" data-id="${l.id}"><div class="im">${art(l,0)}<div class="tags"><span class="bd gl">${ic(KI[l.k],13,2.4)}${KL[l.k]}</span>${l.bg.includes('ctrl')?`<span class="bd dk">${ic('shield',13,2.4)}Contrôlée</span>`:''}</div><button class="fav ${f?'on':''}" data-a="fav" data-id="${l.id}" aria-label="${f?'Retirer des favoris':'Ajouter aux favoris'}" aria-pressed="${f}">${ic('heart',20)}</button></div><div class="ci"><div class="price">${fcfa(l.p)}${unit(l)}</div><b class="ell">${esc(l.t)}</b><span class="loc">${ic('pin',14)}<span class="ell">${place(l)}</span></span><div class="specs">${specs(l)}</div></div></div>`}
function skel(n=3){return Array.from({length:n},()=>`<div class="sk" style="height:268px"></div>`).join('')}
function setTheme(v){D.theme=v;save();applyTheme();refresh()}
function applyTheme(){const dark=D.theme==='dark'||(!D.theme&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.toggleAttribute('data-theme',false);if(dark)document.documentElement.setAttribute('data-theme','dark');try{NATIVE&&NATIVE.setBars(dark?'#0A1420':'#0B2E4F',true)}catch(e){}}
matchMedia('(prefers-color-scheme: dark)').addEventListener&&matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!D.theme){applyTheme()}});
function notify(t,d,ty='info',lid){D.notifs.unshift({t,d,ty,lid,at:now(),r:0});save()}
function share(l){const txt=`${l.t} – ${fcfa(l.p)} – ${l.q?l.q+', ':''}${l.c}\nVu sur LocaFiable`;if(NATIVE&&NATIVE.share)return NATIVE.share(txt);if(navigator.share)return navigator.share({title:'LocaFiable',text:txt}).catch(()=>{});(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('Lien copié dans le presse-papiers'),()=>toast('Partage indisponible','info'))}
function openExt(url){if(NATIVE&&NATIVE.open)NATIVE.open(url);else window.open(url,'_blank')}
