/* ---------- Behaviours ---------- */
const AFTER={
x:()=>{if(NET.err&&!D.ready)return;if(D.ready)return fillList();const l=$('#lst');if(l&&!l.innerHTML)l.innerHTML=skel()},
d:id=>{const g=$('#gal'),l=get(id);if(!g||!l)return;D.recent=[l.id,...D.recent.filter(x=>x!=l.id)].slice(0,6);save();const lab=PHOTO_LABELS[l.k==='terrain'?'terrain':'def'];
 g.addEventListener('scroll',()=>{const i=Math.round(g.scrollLeft/g.clientWidth),n=g.children.length;$$('.gdots i').forEach((d,k)=>d.classList.toggle('on',k===i));const c=$('#gcnt');if(c)c.textContent=`${l.photos?'Photo '+(i+1):lab[i%5]} · ${i+1}/${n}`},{passive:true})},
c:id=>{V.scrollTop=V.scrollHeight},
otp:()=>{}
};
function fillList(){const r=results(),c=$('#cnt'),l=$('#lst');if(!l)return;c.textContent=`${r.length} bien${r.length>1?'s':''} trouvé${r.length>1?'s':''}`;
 l.innerHTML=r.length?r.map(card).join(''):empty('search','Aucun résultat','Modifiez votre recherche ou vos filtres.',`<button class="btn o" data-a="resetf">Réinitialiser les filtres</button>`)}
function saveSearch(){const q=UI.q.trim();if(q.length<2)return;D.searches=[q,...D.searches.filter(s=>s.toLowerCase()!==q.toLowerCase())].slice(0,4);save()}
const digits=v=>String(v||'').replace(/\D/g,'');
function bad(el,on){el&&el.classList.toggle('bad',!!on)}
function collect(){$$('#v [data-k]').forEach(i=>{UI.fd[i.dataset.k]=i.value.trim()})}
function saveDraft(){D.draft={k:UI.pubK,st:UI.pubSt,fd:UI.fd,photos:UI.photos};save()}
function readImg(file,max=1024){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=im.width*k;cv.height=im.height*k;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.72))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
const nextDays=()=>Array.from({length:7},(_,i)=>{const d=new Date(now()+(i+1)*DAY);return d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})});
function fsheet(){const t=UI.tf,k=UI.tk;const bud=k==='vente'||k==='terrain'?[[0,'Tous'],[1e7,'10 M'],[5e7,'50 M'],[1e8,'100 M']]:k==='all'?[[0,'Tous'],[1e5,'100 000'],[2.5e5,'250 000'],[1e7,'10 M'],[5e7,'50 M']]:[[0,'Tous'],[1e5,'100 000'],[2.5e5,'250 000'],[5e5,'500 000']];
 const keep=UI.f,kk=UI.k;UI.f=t;UI.k=k;const n=results().length;UI.f=keep;UI.k=kk;const coms=[...new Set(visible().map(l=>l.c))].sort();
 sheet(`<div class="row sp"><h2>Filtres</h2><button class="lnk" data-a="freset">Réinitialiser</button></div>
 <b>Type de bien</b><div class="row wrap" style="gap:8px">${[['all','Tout'],...Object.entries(K)].map(([v,n])=>`<button class="chip ${k===v?'on':''}" data-a="fk" data-v="${v}">${n}</button>`).join('')}</div>
 <b>Budget maximum (FCFA)</b><div class="row wrap" style="gap:8px">${bud.map(([v,n])=>`<button class="chip ${t.max==v?'on':''}" data-a="ff" data-v="max" data-d="${v}">${n}</button>`).join('')}</div>
 ${k!=='terrain'?`<b>Chambres minimum</b><div class="row wrap" style="gap:8px">${[0,1,2,3,4].map(v=>`<button class="chip ${t.rooms==v?'on':''}" data-a="ff" data-v="rooms" data-d="${v}">${v?v+'+':'Toutes'}</button>`).join('')}</div>`:''}
 <b>Commune</b><div class="row wrap" style="gap:8px"><button class="chip ${!t.com?'on':''}" data-a="ff" data-v="com" data-d="">Toutes</button>${coms.map(c=>`<button class="chip ${t.com===c?'on':''}" data-a="ff" data-v="com" data-d="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 <div class="row sp"><span>${ic('shield',18).replace('<svg','<svg style="display:inline;vertical-align:-4px"')} Annonces contrôlées uniquement</span><label class="sw"><input type="checkbox" data-a="ft" data-v="ctrl" ${t.ctrl?'checked':''}><i></i></label></div>
 <div class="row sp"><span>${ic('sofa',18).replace('<svg','<svg style="display:inline;vertical-align:-4px"')} Meublé</span><label class="sw"><input type="checkbox" data-a="ft" data-v="furn" ${t.furn?'checked':''}><i></i></label></div>
 <button class="btn em bl" data-a="fapply" ${n?'':'disabled'}>${n?`Voir ${n} bien${n>1?'s':''}`:'Aucun bien'}</button>`)}
const LOADERS={
home:()=>load('L',F.listings,30000),x:()=>load('L',F.listings,30000),mp:()=>load('L',F.listings,30000),
d:id=>load('d'+id,()=>F.one(id),10000),gr:id=>load('d'+id,()=>F.one(id),5000),
fv:()=>load('fav',F.favs),ml:()=>load('cv',F.convs,4000),n:()=>load('nt',F.notifs,5000),vi:()=>load('vi',F.visits,5000),vr:()=>load('vr',F.recv,5000),
db:()=>load('mine',F.mine,5000),sx:()=>{load('mine',F.mine,5000);load('st',F.stats,10000)},ad:()=>load('adm',F.adm,3000),ag:()=>load('adm',F.adm,3000),
p:()=>load('cnt',F.counts,5000),
c:id=>{load('m'+id,()=>F.msgs(id),0);clearInterval(RT.poll);RT.poll=setInterval(()=>{if(RT.cur.s==='c'&&RT.cur.p==id&&!document.hidden)load('m'+id,()=>F.msgs(id),0);else if(RT.cur.s!=='c')clearInterval(RT.poll)},4000)}
};
function payload(l){return {k:l.k,t:l.t,c:l.c,q:l.q,p:l.p,r:l.r,b:l.b,s:l.s,ls:l.ls,lv:l.lv,mb:l.mb,pl:l.pl,eq:l.eq,d:l.d,doc:l.doc,lot:l.lot,photos:l.photos||[]}}
async function openConv(body){const c=await api('POST','/api/conversations',body);const i=D.convs.findIndex(x=>x.id===c.id);if(i<0)D.convs.unshift(c);else D.convs[i]=c;save();go('c',c.id)}
async function sendMsg(cid,t,img){const m=await api('POST',`/api/conversations/${cid}/messages`,{t,img});(D.msgs[cid]=D.msgs[cid]||[]).push(m);const c=D.convs.find(x=>x.id==cid);if(c)c.last={t:m.t,img:!!m.img,me:true,at:m.at};save();haptic();refresh(true)}
async function afterLogin(r,msg){D.token=r.token;D.user=r.user;D.onb=1;save();RT.stack=[];tab('home');toast(msg);Object.keys(LT).forEach(k=>LT[k]=0);load('fav',F.favs,0);load('cnt',F.counts,0);load('mine',F.mine,0)}
const needLogin=()=>{if(D.token)return false;toast('Connectez-vous pour continuer','lock');RT.cur={s:'lg',p:null};render('fwd');return true};
const A={
tab:(e,id,v)=>{if(v==='x'&&RT.cur.s!=='x')UI.mapSel=null;tab(v)},go:(e,id,v)=>go(v,id),back:()=>back(),scrim:()=>closeSheet(),toast:(e,id,v)=>toast(v,'info'),
open:(e,id)=>{UI.budA=2;UI.budC=2;UI.budF=1;go('d',+id)},
fav:async(e,id)=>{id=+id;if(needLogin())return;const on=!D.fav.includes(id),set=v=>{D.fav=v?[...D.fav.filter(x=>x!==id),id]:D.fav.filter(x=>x!==id);save();if(RT.cur.s==='fv')return refresh(true);$$(`.fav[data-id="${id}"]`).forEach(b=>{b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)})};
 set(on);haptic();try{await api(on?'PUT':'DELETE','/api/favorites/'+id);toast(on?'Ajouté aux favoris':'Retiré des favoris',on?'heart':'check')}catch(err){set(!on);throw err}},
share:(e,id)=>share(get(id)),
cat:(e,id,v)=>{UI.k=v;UI.q='';tab('x')},search:()=>{tab('x');setTimeout(()=>{const q=$('#q');q&&q.focus()},300)},
k:(e,id,v)=>{UI.k=v;refresh(true)},mk:(e,id,v)=>{UI.k=v;UI.mapSel=null;refresh(true)},pin:(e,id)=>{UI.mapSel=+id;refresh(true)},
clrq:()=>{UI.q='';const q=$('#q');if(q)q.value='';refresh(true);$('#q')&&$('#q').focus()},rq:(e,id,v)=>{UI.q=v;refresh(true)},
retry:()=>{LT.L=0;refresh()},resetf:()=>{UI.f={max:0,rooms:0,ctrl:0,furn:0,com:''};UI.k='all';UI.q='';refresh(true)},
sort:()=>sheet(`<h2>Trier par</h2>${[[0,'Plus récents'],[1,'Prix croissant'],[-1,'Prix décroissant']].map(([v,n])=>`<button class="tile ${UI.sort===v?'on':''}" data-a="setsort" data-v="${v}">${ic(v?'sort':'clock')}<b class="f1">${n}</b>${UI.sort===v?ic('check'):''}</button>`).join('')}`),
setsort:(e,id,v)=>{UI.sort=+v;closeSheet();refresh(true)},
filters:()=>{UI.tf=Object.assign({},UI.f);UI.tk=UI.k;fsheet()},fk:(e,id,v)=>{UI.tk=v;UI.tf.max=0;fsheet()},ff:(e,id,v)=>{const d=e.dataset.d;UI.tf[v]=v==='com'?d:+d;fsheet()},
ft:(e,id,v)=>{UI.tf[v]=e.checked?1:0;fsheet()},freset:()=>{UI.tf={max:0,rooms:0,ctrl:0,furn:0,com:''};UI.tk='all';fsheet()},
fapply:()=>{UI.f=UI.tf;UI.k=UI.tk;closeSheet();refresh(true);toast('Filtres appliqués')},
full:(e,id)=>{const l=get(id),g=$('#gal'),i=g?Math.round(g.scrollLeft/g.clientWidth):0,n=l.photos&&l.photos.length?l.photos.length:5;
 $('#ov').innerHTML=`<div class="full" role="dialog" aria-label="Galerie"><div class="top"><span class="b" id="fcnt">${i+1}/${n}</span><button class="ib" data-a="scrim" aria-label="Fermer">${ic('x',26)}</button></div><div class="gal" id="fgal">${Array.from({length:n},(_,k)=>`<div>${art(l,k)}</div>`).join('')}</div><p class="c" style="color:#fff;padding:12px;opacity:.7">Balayez pour voir les photos</p></div>`;
 const fg=$('#fgal');fg.scrollLeft=i*fg.clientWidth;fg.addEventListener('scroll',()=>{$('#fcnt').textContent=(Math.round(fg.scrollLeft/fg.clientWidth)+1)+'/'+n},{passive:true})},
bud:(e,id,v)=>{UI[v]=Math.max(0,Math.min(6,UI[v]+ +e.dataset.d));refresh(true)},budF:e=>{UI.budF=e.checked?1:0;refresh(true)},
call:(e,id)=>{if(needLogin())return;const o=owner(get(id));if(!o.tel)return toast('Numéro indisponible pour cette annonce','info');api('POST',`/api/listings/${id}/contact`).catch(()=>{});openExt('tel:'+o.tel)},
wa:(e,id)=>{if(needLogin())return;const l=get(id),o=owner(l);if(!o.tel)return toast('Numéro indisponible pour cette annonce','info');api('POST',`/api/listings/${id}/contact`).catch(()=>{});openExt(`https://wa.me/${digits(o.tel)}?text=${encodeURIComponent('Bonjour, je suis intéressé(e) par votre annonce « '+l.t+' » vue sur LocaFiable.')}`)},
msg:async(e,id)=>{if(needLogin())return;const l=get(id);if(l.k==='colo'&&l.group&&l.group.mine==='member')return openConv({listing_id:+id,group:true});await openConv({listing_id:+id})},
gchat:(e,id)=>openConv({listing_id:+id,group:true}),
conv:(e,id)=>go('c',+id),
send:async(e,id)=>{const i=$('#mi'),v=i.value.trim();if(!v)return;i.value='';try{await sendMsg(+id,v)}catch(err){i.value=v;throw err}},
qr:(e,id,v)=>sendMsg(+id,v),
cmenu:(e,id)=>{const c=D.convs.find(x=>x.id==id),bl=c.blocked;sheet(`<h2>${esc(c.n)}</h2><div class="menu">${c.lid?`<button class="mi" data-a="open" data-id="${c.lid}"><span class="ic">${ic('eye',20)}</span>Voir l’annonce</button>`:''}<button class="mi" data-a="creport" data-id="${c.id}"><span class="ic">${ic('flag',20)}</span>Signaler la conversation</button>${c.kind==='direct'?`<button class="mi" data-a="${bl?'unblock':'block'}" data-id="${c.id}"><span class="ic" style="color:var(--err)">${ic('lock',20)}</span>${bl?'Débloquer':'Bloquer'} l’utilisateur</button>`:''}</div>`)},
creport:async(e,id)=>{const c=D.convs.find(x=>x.id==id);await api('POST','/api/reports',{conv_id:+id,listing_id:c.lid||null,reason:'Conversation signalée : '+c.n});closeSheet();toast('Signalement envoyé à la modération')},
block:async(e,id)=>{await api('POST',`/api/conversations/${id}/block`,{blocked:true});D.convs.find(x=>x.id==id).blocked=true;save();closeSheet();refresh(true);toast('Utilisateur bloqué')},
unblock:async(e,id)=>{await api('POST',`/api/conversations/${id}/block`,{blocked:false});D.convs.find(x=>x.id==id).blocked=false;save();closeSheet();refresh(true);toast('Utilisateur débloqué')},
visit:(e,id)=>{if(needLogin())return;UI.vd=0;UI.vs=0;A.vsheet(e,id)},
vsheet:(e,id)=>{const days=nextDays(),sl=['8h–10h','10h–12h','14h–16h','16h–18h'],m=$('#vm')?$('#vm').value:'';sheet(`<h2>Demander une visite</h2><p class="m">${esc(get(id).t)}</p><b>Jour</b><div class="hs" style="margin:0 -16px">${days.map((d,i)=>`<button class="chip ${UI.vd===i?'on':''}" data-a="vday" data-v="${i}" data-id="${id}">${d}</button>`).join('')}</div><b>Créneau</b><div class="row wrap" style="gap:8px">${sl.map((s,i)=>`<button class="chip ${UI.vs===i?'on':''}" data-a="vslot" data-v="${i}" data-id="${id}">${ic('clock',15)}${s}</button>`).join('')}</div><label class="fl">Message (facultatif)<textarea class="inp" id="vm" placeholder="Ex. Je souhaite visiter avec ma famille.">${esc(m)}</textarea></label><button class="btn em bl" data-a="vsend" data-id="${id}">${ic('send',18)}Envoyer la demande</button>`)},
vday:(e,id,v)=>{UI.vd=+v;A.vsheet(e,id)},vslot:(e,id,v)=>{UI.vs=+v;A.vsheet(e,id)},
vsend:async(e,id)=>{const r=await api('POST','/api/visits',{listing_id:+id,day:nextDays()[UI.vd],slot:['8h–10h','10h–12h','14h–16h','16h–18h'][UI.vs],m:$('#vm').value.trim()});r.t=get(id).t;D.visits.unshift(r);save();closeSheet();haptic();toast('Demande envoyée : l’annonceur va vous répondre','cal')},
cancelv:(e,id,v)=>confirmSheet('Annuler la visite ?','L’annonceur sera prévenu.','Annuler la visite','cancelok',v),
cancelok:async(e,id)=>{const v=D.visits[+id];await api('PATCH','/api/visits/'+v.id,{s:'Annulée'});v.s='Annulée';save();closeSheet();refresh(true);toast('Visite annulée')},
report:(e,id)=>{if(needLogin())return;sheet(`<h2>Signaler l’annonce</h2><p class="m">Votre signalement est relu par la modération.</p>${['Annonce frauduleuse','Informations erronées','Bien déjà loué ou vendu','Contenu inapproprié'].map((r,i)=>`<label class="tile" style="padding:12px 14px"><input type="radio" name="rr" value="${r}" ${i?'':'checked'} style="width:20px;height:20px"><b class="f1">${r}</b></label>`).join('')}<textarea class="inp" id="rc" placeholder="Précisions (facultatif)"></textarea><button class="btn dg bl" data-a="rsend" data-id="${id}">${ic('flag',18)}Envoyer le signalement</button>`)},
rsend:async(e,id)=>{const r=($('input[name=rr]:checked')||{}).value,c=$('#rc').value.trim();await api('POST','/api/reports',{listing_id:+id,reason:r+(c?' – '+c:'')});closeSheet();toast('Signalement envoyé. Merci !')},
join:async(e,id)=>{if(needLogin())return;const g=await api('POST',`/api/listings/${id}/join`,{});patch(+id,{group:g});haptic();refresh(true);toast('Demande envoyée au groupe')},
grq:async(e,id,v)=>{const g=await api('POST',`/api/listings/${id}/group/${e.dataset.u}`,{accept:v==='ok'});patch(+id,{group:g});LT['d'+id]=0;refresh();toast(v==='ok'?'Demande acceptée':'Demande refusée')},
leaveask:(e,id)=>confirmSheet('Quitter le groupe ?','Vous ne recevrez plus les messages du groupe.','Confirmer','leave',id),
leave:async(e,id)=>{await api('POST',`/api/listings/${id}/leave`);closeSheet();LT['d'+id]=0;LT.cv=0;back();toast('C’est fait')},
fc:(e,id,v)=>{UI.fc=v;refresh(true)},
cmp:(e,id)=>{id=+id;if(UI.cmp.includes(id))UI.cmp=UI.cmp.filter(x=>x!==id);else if(UI.cmp.length<3)UI.cmp.push(id);else return toast('3 biens maximum','info');if(RT.cur.s==='cm'&&UI.cmp.length<2)return back();refresh(true)},
obnext:()=>{if(UI.ob<2){UI.ob++;render('fwd')}else A.obskip()},obskip:()=>{D.onb=1;save();RT.cur={s:'lg'};render('fwd')},
pw:()=>{UI.pw^=1;refresh(true)},rg:()=>{UI.lp=$('#lp')?$('#lp').value:'';UI.rg^=1;render('fwd')},
login:async()=>{const p=digits($('#lp').value),w=$('#lw').value,n=$('#ln')?$('#ln').value.trim():'x',er=$('#lerr');bad($('#lp'),p.length!==10);bad($('#lw'),w.length<6&&UI.rg);bad($('#ln'),!n);er.textContent='';
 if(!n)return er.textContent='Indiquez votre nom.';if(p.length!==10)return er.textContent='Le numéro doit comporter 10 chiffres.';if(UI.rg&&w.length<6)return er.textContent='Mot de passe : 6 caractères minimum.';if(!w)return er.textContent='Saisissez votre mot de passe.';
 try{const r=await api('POST',UI.rg?'/api/auth/register':'/api/auth/login',UI.rg?{name:n,phone:p,password:w}:{phone:p,password:w});UI.lp=p;await afterLogin(r,UI.rg?'Compte créé, bienvenue !':'Bienvenue sur LocaFiable')}catch(err){er.textContent=err.message}},
logout:()=>confirmSheet('Se déconnecter ?','Vous pourrez vous reconnecter avec votre numéro et votre mot de passe.','Déconnexion','logoutok',0),
logoutok:()=>{UI.rg=0;logoutLocal()},
pubk:(e,id,v)=>{if(needLogin())return;UI.pubK=v;UI.pubSt=1;UI.fd={};UI.photos=[];render('fwd')},
resume:()=>{const d=D.draft;UI.pubK=d.k;UI.pubSt=Math.min(d.st,4);UI.fd=d.fd||{};UI.photos=d.photos||[];render('fwd')},
pubprev:()=>{if(UI.pubSt===5){UI.pubK=null;UI.pubSt=0;return render('back')}collect();if(UI.pubSt<=1){saveDraft();UI.pubK=null;UI.pubSt=0;toast('Brouillon conservé','edit')}else{UI.pubSt--;saveDraft()}render('back')},
pubnext:async()=>{collect();if(UI.pubSt<=2){let ok=1;$$('#v [data-k]').forEach(i=>{const miss=i.dataset.r==='1'&&!i.value.trim(),nb=i.inputMode==='numeric'&&i.value.trim()&&!/^[\d\s.]+$/.test(i.value.trim());bad(i,miss||nb);if(miss||nb)ok=0});if(!ok)return toast('Complétez les champs obligatoires (chiffres uniquement pour les montants)','alert')}
 if(UI.pubSt===4){if(!$('#cert').checked)return toast('Cochez l’attestation pour soumettre','alert');const l=merge(await api('POST','/api/listings',payload(draftListing())));D.mine.unshift(l.id);D.draft=null;UI.pubSt=5;save();haptic();return render('fwd')}
 UI.pubSt++;saveDraft();render('fwd')},
draft:()=>{collect();saveDraft();toast('Brouillon enregistré','edit')},pubreset:()=>{UI.pubK=null;UI.pubSt=0;render('fwd')},
rmph:(e,id,v)=>{UI.photos.splice(+v,1);refresh(true)},
theme:(e,id,v)=>setTheme(v),
tg:async(e,id,v)=>{const u=D.user;const r=await api('PUT','/api/me',{name:u.name,phone:u.phone,email:u.email,city:u.city,notif:e.checked});D.user=r;save();toast(r.notif?'Alertes activées':'Alertes désactivées','info')},
privacy:()=>openExt((API||location.origin)+'/confidentialite'),
delacc:()=>sheet(`<h2>Supprimer mon compte ?</h2><p class="m">Votre compte, vos annonces, favoris, messages et visites seront définitivement effacés. Cette action est irréversible.</p><label class="fl">Confirmez avec votre mot de passe<input class="inp" id="dpw" type="password"></label><div class="row"><button class="btn o f1" data-a="scrim">Annuler</button><button class="btn dg f1" data-a="delaccok">Supprimer</button></div>`),
delaccok:async()=>{await api('DELETE','/api/me',{password:$('#dpw').value});closeSheet();UI.rg=0;logoutLocal();toast('Compte supprimé')},
pwsheet:()=>sheet(`<h2>Changer mon mot de passe</h2><label class="fl">Mot de passe actuel<input class="inp" id="pwo" type="password"></label><label class="fl">Nouveau mot de passe (6 caractères min.)<input class="inp" id="pwn" type="password"></label><button class="btn bl" data-a="pwsave">Enregistrer</button>`),
pwsave:async()=>{await api('POST','/api/me/password',{old:$('#pwo').value,new:$('#pwn').value});closeSheet();toast('Mot de passe modifié')},
clearcache:()=>{const keep={token:D.token,user:D.user,theme:D.theme,onb:1,searches:D.searches};D=fresh(keep);save();Object.keys(LT).forEach(k=>LT[k]=0);tab('home');toast('Données actualisées')},
saveprof:async()=>{const g=k=>$('#pe'+k),nm=g('n').value.trim(),t=digits(g('t').value),em=g('e').value.trim(),er=$('#perr');
 if(!nm){bad(g('n'),1);return er.textContent='Le nom est obligatoire.'}if(t.length!==10){bad(g('t'),1);return er.textContent='Le téléphone doit comporter 10 chiffres.'}
 if(em&&!/^\S+@\S+\.\S+$/.test(em)){bad(g('e'),1);return er.textContent='Adresse email invalide.'}
 try{D.user=await api('PUT','/api/me',{name:nm,phone:t,email:em,city:g('v').value.trim()||'Abidjan',notif:$('#penot').checked});save();back();toast('Profil enregistré')}catch(err){er.textContent=err.message}},
support:()=>{if(needLogin())return;return openConv({support:true})},
readall:async()=>{await api('POST','/api/notifications/read',{});D.notifs.forEach(n=>n.r=true);D.cnt.notifs=0;save();refresh(true)},
nt:(e,id,v)=>{const n=D.notifs[+v];if(!n.r){n.r=true;D.cnt.notifs=Math.max(0,D.cnt.notifs-1);api('POST','/api/notifications/read',{id:n.id}).catch(()=>{});save()}if(n.lid)go('d',n.lid);else refresh(true)},
adv:async(e,id,v)=>{await api('PATCH','/api/listings/'+id,{st:v});patch(+id,{st:v});refresh(true);toast({pub:'Annonce en ligne',susp:'Annonce suspendue',rented:'Annonce marquée comme conclue'}[v])},
ctrlreq:async(e,id)=>{await api('PATCH','/api/listings/'+id,{ctrlReq:true});patch(+id,{ctrlReq:true});refresh(true);toast('Demande de contrôle envoyée à la modération')},
delask:(e,id)=>confirmSheet('Supprimer l’annonce ?','Cette action est définitive.','Supprimer','del',id),
del:async(e,id)=>{await api('DELETE','/api/listings/'+id);delete D.L[id];D.mine=D.mine.filter(x=>x!=id);D.fav=D.fav.filter(x=>x!=id);save();closeSheet();if(RT.cur.s==='d')back();refresh(true);toast('Annonce supprimée')},
rv:async(e,id,v)=>{const r=D.recv[+id];await api('PATCH','/api/visits/'+r.id,{s:v});r.s=v;D.cnt.recv=D.recv.filter(x=>x.s==='En attente').length;save();refresh(true);toast(v==='Reportée'?'Le visiteur est invité à proposer une autre date':'Visite '+v.toLowerCase())},
mod:async(e,id,v)=>{await api('POST','/api/admin/listings/'+id,{action:v});toast({ok:'Annonce validée',no:'Annonce refusée',info:'Demande d’informations envoyée',doc:'Marqué examiné (aucune garantie juridique)'}[v],v==='ok'||v==='doc'?'check':'info');LT.adm=0;LT.L=0;LT.mine=0;await F.one(id).catch(()=>{});save();refresh()},
docok:(e,id)=>A.mod(e,id,'doc'),
rep:async(e,id,v)=>{const r=D.adm.reports[+id];await api('POST','/api/admin/reports/'+r.id,{action:v});D.adm.reports.splice(+id,1);save();refresh(true);toast(v==='sus'?'Annonce suspendue':'Signalement traité')},
usr:async(e,id)=>{const u=D.adm.users[+id],s=u.s==='Actif'?'Suspendu':'Actif';await api('POST','/api/admin/users/'+u.id,{s});u.s=s;save();refresh(true)},
pwreset:(e,id)=>confirmSheet('Mot de passe provisoire ?','L’ancien mot de passe de '+esc(D.adm.users[+id].n)+' ne fonctionnera plus.','Générer','pwresetok',id,0),
pwresetok:async(e,id)=>{const u=D.adm.users[+id],r=await api('POST','/api/admin/users/'+u.id,{reset:1});sheet(`<h2>Mot de passe provisoire</h2><p class="m">Communiquez-le à ${esc(u.n)} (${esc(u.phone)}) :</p><div class="box c" style="font-size:26px;font-weight:800;letter-spacing:.1em">${esc(r.tmp)}</div><button class="btn bl" data-a="scrim">Fermer</button>`)},
cc:()=>{if(needLogin())return;UI.cs=0;UI.cf={};go('cc')},
ccnext:async()=>{$$('[data-cf]').forEach(i=>UI.cf[i.dataset.cf]=i.value.trim());const f=$('#c0');if(!f.value.trim()){bad(f,1);return toast('Champ obligatoire','alert')}
 if(UI.cs<4){UI.cs++;return render('fwd')}const cf=UI.cf,pers=parseInt(digits(cf['Nombre de personnes']))||2,bud=parseInt(digits(cf['Budget total (FCFA)']))||0;if(!bud){UI.cs=1;render('back');return toast('Indiquez le budget total','alert')}
 const l=merge(await api('POST','/api/listings',{k:'colo',t:'Colocation à '+pers+' personnes',c:cf['Ville'],q:cf['Quartier']||'',p:Math.round(bud/pers),mb:1,pl:pers-1,d:[cf['Type de logement'],cf['Date d’entrée']&&'Entrée : '+cf['Date d’entrée'],cf['Étudiant ou travailleur'],cf['Habitudes de vie'],cf['Description du projet'],cf['Conditions de partage']].filter(Boolean).join(' · '),eq:[]}));
 D.mine.unshift(l.id);save();UI.cs=0;UI.cf={};UI.pubK='colo';UI.pubSt=5;tab('pb')},
ccprev:()=>{$$('[data-cf]').forEach(i=>UI.cf[i.dataset.cf]=i.value.trim());if(UI.cs){UI.cs--;render('back')}else back()}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;if(el.classList.contains('scrim')&&e.target!==el)return;const f=A[el.dataset.a];if(!f)return;if(el.tagName!=='INPUT')e.preventDefault();
 if(el.dataset.busy)return;let r;try{r=f(el,el.dataset.id,el.dataset.v)}catch(err){return toast(err.message,'alert')}
 if(r&&r.then){el.dataset.busy=1;el.classList.add('busy');r.catch(err=>toast(err.message,NET.err?'wifioff':'alert')).finally(()=>{delete el.dataset.busy;el.classList.remove('busy')})}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'){if(t.id==='q'){saveSearch();t.blur()}else if(t.id==='mi'){e.preventDefault();$('.send')&&$('.send').click()}else if(t.id==='lw'||t.id==='lp'){A.login()}}
 else if(e.key==='Backspace'&&t.dataset.otp&&!t.value){const p=$(`[data-otp="${+t.dataset.otp-1}"]`);p&&p.focus()}
 else if(e.key==='Escape')back();
 else if(e.target.classList.contains('card')&&e.key===' '){e.preventDefault();t.click()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){UI.q=t.value;fillList()}else if(t.id==='mq'){UI.mq=t.value;$('#cl').innerHTML=convList()}else if(t.dataset.otp!=null){t.value=t.value.replace(/\D/g,'').slice(-1);const n=$(`[data-otp="${+t.dataset.otp+1}"]`);if(t.value&&n)n.focus();if($$('[data-otp]').every(i=>i.value))A.otp()}else if(t.classList.contains('bad'))bad(t,0)});
document.addEventListener('focusout',e=>{if(e.target.id==='q')saveSearch()});
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset.file)return;const files=[...t.files];if(!files.length)return;
 if(t.dataset.file==='chat'){const img=await readImg(files[0],720);if(img)sendMsg(+t.dataset.id,'',img).catch(err=>toast(err.message,'alert'));else toast('Image illisible','alert')}
 else{for(const f of files.slice(0,6-UI.photos.length)){const img=await readImg(f);if(img)UI.photos.push(img)}refresh();toast(files.length>1?files.length+' photos ajoutées':'Photo ajoutée','image')}});
/* ---------- Boot ---------- */
window.LF={back};
let baseH=innerHeight;addEventListener('resize',()=>{if(innerHeight>baseH)baseH=innerHeight;document.body.classList.toggle('kb',innerHeight<baseH*.78)});addEventListener('orientationchange',()=>{baseH=0});
applyTheme();render();
setTimeout(()=>{RT.cur={s:!D.onb?'ob':!D.token?'lg':'home',p:null};render('tab');if(D.token){load('cnt',F.counts,0);load('fav',F.favs,0)}else load('L',F.listings,0)},1300);
setInterval(()=>{if(D.token&&!document.hidden)load('cnt',F.counts,15000)},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&D.token){LT.cnt=0;load('cnt',F.counts,0)}});
