/* ---------- Behaviours ---------- */
const AFTER={
x:()=>{if(D.off)return;if(UI.loaded)return fillList();setTimeout(()=>{UI.loaded=1;if(RT.cur.s==='x')fillList()},650)},
d:id=>{const g=$('#gal'),l=get(id);if(!g||!l)return;D.recent=[l.id,...D.recent.filter(x=>x!=l.id)].slice(0,6);save();const lab=PHOTO_LABELS[l.k==='terrain'?'terrain':'def'];
 g.addEventListener('scroll',()=>{const i=Math.round(g.scrollLeft/g.clientWidth),n=g.children.length;$$('.gdots i').forEach((d,k)=>d.classList.toggle('on',k===i));const c=$('#gcnt');if(c)c.textContent=`${l.photos?'Photo '+(i+1):lab[i%5]} · ${i+1}/${n}`},{passive:true})},
c:id=>{const c=D.convs.find(x=>x.id==id);if(c&&c.un){c.un=0;save()}V.scrollTop=V.scrollHeight},
otp:()=>{const f=$('[data-otp="0"]');f&&f.focus()}
};
function fillList(){const r=results(),c=$('#cnt'),l=$('#lst');if(!l)return;c.textContent=`${r.length} bien${r.length>1?'s':''} trouvé${r.length>1?'s':''}`;
 l.innerHTML=r.length?r.map(card).join(''):empty('search','Aucun résultat','Modifiez votre recherche ou vos filtres.',`<button class="btn o" data-a="resetf">Réinitialiser les filtres</button>`)}
function saveSearch(){const q=UI.q.trim();if(q.length<2)return;D.searches=[q,...D.searches.filter(s=>s.toLowerCase()!==q.toLowerCase())].slice(0,4);save()}
const digits=v=>String(v||'').replace(/\D/g,'');
function bad(el,on){el&&el.classList.toggle('bad',!!on)}
function collect(){$$('#v [data-k]').forEach(i=>{UI.fd[i.dataset.k]=i.value.trim()})}
function saveDraft(){D.draft={k:UI.pubK,st:UI.pubSt,fd:UI.fd,photos:UI.photos};save()}
function convFor(l){let c=D.convs.find(x=>x.lid==l.id);if(!c){const o=l.k==='colo'?{n:'Groupe · '+l.t}:owner(l);c={id:++D.nid,lid:l.id,n:o.n,sub:l.t,un:0,m:[]};D.convs.unshift(c);save()}return c}
function reply(c,txt){const t=txt.toLowerCase();if(c.lid===0)return 'Merci, un conseiller LocaFiable vous répond sous 24 h (simulation).';
 if(/dispo/.test(t))return 'Oui, le bien est toujours disponible.';if(/visit/.test(t))return 'Avec plaisir ! Proposez-moi un créneau avec « Demander une visite ».';if(/prix|n[ée]goc/.test(t))return 'Le prix est légèrement négociable après la visite.';if(/photo/.test(t)||!t)return 'Merci pour la photo !';return 'Merci pour votre message, je vous réponds rapidement.'}
function sendMsg(c,txt,img){if(!txt&&!img)return;c.m.push([txt||'',1,now(),img||null]);save();haptic();refresh();
 setTimeout(()=>{UI.typing=c.id;if(RT.cur.s==='c'&&RT.cur.p==c.id)refresh()},600);
 setTimeout(()=>{UI.typing=0;c.m.push([reply(c,txt),0,now()]);if(RT.cur.s==='c'&&RT.cur.p==c.id)refresh();else{c.un=(c.un||0)+1;renderNav()}save()},2000)}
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
const A={
tab:(e,id,v)=>{if(v==='x'&&RT.cur.s!=='x')UI.mapSel=null;tab(v)},go:(e,id,v)=>go(v,id),back:()=>back(),scrim:()=>closeSheet(),toast:(e,id,v)=>toast(v,'info'),
open:(e,id)=>{UI.budA=2;UI.budC=2;UI.budF=1;go('d',+id)},
fav:(e,id)=>{id=+id;const on=!D.fav.includes(id);D.fav=on?[...D.fav,id]:D.fav.filter(x=>x!==id);save();haptic();toast(on?'Ajouté aux favoris':'Retiré des favoris',on?'heart':'check');
 if(RT.cur.s==='fv')return refresh();$$(`.fav[data-id="${id}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})},
share:(e,id)=>share(get(id)),
cat:(e,id,v)=>{UI.k=v;UI.q='';tab('x')},search:()=>{tab('x');setTimeout(()=>{const q=$('#q');q&&q.focus()},300)},
k:(e,id,v)=>{UI.k=v;refresh()},mk:(e,id,v)=>{UI.k=v;UI.mapSel=null;refresh()},pin:(e,id)=>{UI.mapSel=+id;refresh()},
clrq:()=>{UI.q='';const q=$('#q');if(q)q.value='';refresh();$('#q')&&$('#q').focus()},rq:(e,id,v)=>{UI.q=v;refresh()},
retry:()=>{D.off=0;save();UI.loaded=0;refresh()},resetf:()=>{UI.f={max:0,rooms:0,ctrl:0,furn:0,com:''};UI.k='all';UI.q='';refresh()},
sort:()=>sheet(`<h2>Trier par</h2>${[[0,'Plus récents'],[1,'Prix croissant'],[-1,'Prix décroissant']].map(([v,n])=>`<button class="tile ${UI.sort===v?'on':''}" data-a="setsort" data-v="${v}">${ic(v?'sort':'clock')}<b class="f1">${n}</b>${UI.sort===v?ic('check'):''}</button>`).join('')}`),
setsort:(e,id,v)=>{UI.sort=+v;closeSheet();refresh()},
filters:()=>{UI.tf=Object.assign({},UI.f);UI.tk=UI.k;fsheet()},fk:(e,id,v)=>{UI.tk=v;UI.tf.max=0;fsheet()},ff:(e,id,v)=>{const d=e.dataset.d;UI.tf[v]=v==='com'?d:+d;fsheet()},
ft:(e,id,v)=>{UI.tf[v]=e.checked?1:0;fsheet()},freset:()=>{UI.tf={max:0,rooms:0,ctrl:0,furn:0,com:''};UI.tk='all';fsheet()},
fapply:()=>{UI.f=UI.tf;UI.k=UI.tk;closeSheet();refresh();toast('Filtres appliqués')},
full:(e,id)=>{const l=get(id),g=$('#gal'),i=g?Math.round(g.scrollLeft/g.clientWidth):0,n=l.photos?l.photos.length:5;
 $('#ov').innerHTML=`<div class="full" role="dialog" aria-label="Galerie"><div class="top"><span class="b" id="fcnt">${i+1}/${n}</span><button class="ib" data-a="scrim" aria-label="Fermer">${ic('x',26)}</button></div><div class="gal" id="fgal">${Array.from({length:n},(_,k)=>`<div>${art(l,k)}</div>`).join('')}</div><p class="c" style="color:#fff;padding:12px;opacity:.7">Balayez pour voir les photos</p></div>`;
 const fg=$('#fgal');fg.scrollLeft=i*fg.clientWidth;fg.addEventListener('scroll',()=>{$('#fcnt').textContent=(Math.round(fg.scrollLeft/fg.clientWidth)+1)+'/'+n},{passive:true})},
bud:(e,id,v)=>{UI[v]=Math.max(0,Math.min(6,UI[v]+ +e.dataset.d));refresh()},budF:e=>{UI.budF=e.checked?1:0;refresh()},
call:(e,id)=>{const o=owner(get(id));openExt('tel:'+o.tel)},
wa:(e,id)=>{const l=get(id),o=owner(l);openExt(`https://wa.me/${digits(o.tel)}?text=${encodeURIComponent('Bonjour, je suis intéressé(e) par votre annonce « '+l.t+' » vue sur LocaFiable.')}`)},
msg:(e,id)=>go('c',convFor(get(id)).id),conv:(e,id)=>go('c',+id),
send:(e,id)=>{const i=$('#mi'),v=i.value.trim();if(!v)return;i.value='';sendMsg(D.convs.find(c=>c.id==id),v)},
qr:(e,id,v)=>sendMsg(D.convs.find(c=>c.id==id),v),
cmenu:(e,id)=>{const c=D.convs.find(x=>x.id==id),bl=D.blocked.includes(c.id);sheet(`<h2>${esc(c.n)}</h2><div class="menu">${c.lid?`<button class="mi" data-a="open" data-id="${c.lid}"><span class="ic">${ic('eye',20)}</span>Voir l’annonce</button>`:''}<button class="mi" data-a="creport" data-id="${c.id}"><span class="ic">${ic('flag',20)}</span>Signaler la conversation</button><button class="mi" data-a="${bl?'unblock':'block'}" data-id="${c.id}"><span class="ic" style="color:var(--err)">${ic('lock',20)}</span>${bl?'Débloquer':'Bloquer'} l’utilisateur</button></div>`)},
creport:(e,id)=>{const c=D.convs.find(x=>x.id==id);D.reports.push({t:'Conversation : '+c.n,r:'Signalée par un utilisateur',lid:c.lid});save();closeSheet();toast('Signalement envoyé à la modération')},
block:(e,id)=>{D.blocked.push(+id);save();closeSheet();refresh();toast('Utilisateur bloqué')},unblock:(e,id)=>{D.blocked=D.blocked.filter(x=>x!=id);save();closeSheet();refresh();toast('Utilisateur débloqué')},
visit:(e,id)=>{UI.vd=0;UI.vs=0;A.vsheet(e,id)},
vsheet:(e,id)=>{const days=nextDays(),sl=['8h–10h','10h–12h','14h–16h','16h–18h'],m=$('#vm')?$('#vm').value:'';sheet(`<h2>Demander une visite</h2><p class="m">${esc(get(id).t)}</p><b>Jour</b><div class="hs" style="margin:0 -16px">${days.map((d,i)=>`<button class="chip ${UI.vd===i?'on':''}" data-a="vday" data-v="${i}" data-id="${id}">${d}</button>`).join('')}</div><b>Créneau</b><div class="row wrap" style="gap:8px">${sl.map((s,i)=>`<button class="chip ${UI.vs===i?'on':''}" data-a="vslot" data-v="${i}" data-id="${id}">${ic('clock',15)}${s}</button>`).join('')}</div><label class="fl">Message (facultatif)<textarea class="inp" id="vm" placeholder="Ex. Je souhaite visiter avec ma famille.">${esc(m)}</textarea></label><button class="btn em bl" data-a="vsend" data-id="${id}">${ic('send',18)}Envoyer la demande</button>`)},
vday:(e,id,v)=>{UI.vd=+v;A.vsheet(e,id)},vslot:(e,id,v)=>{UI.vs=+v;A.vsheet(e,id)},
vsend:(e,id)=>{id=+id;const l=get(id),v={lid:id,d:nextDays()[UI.vd],slot:['8h–10h','10h–12h','14h–16h','16h–18h'][UI.vs],m:$('#vm').value.trim(),s:'En attente'};D.visits.unshift(v);const c=convFor(l);c.m.push([`Demande de visite : ${v.d}, ${v.slot}${v.m?' – '+v.m:''}`,1,now()]);save();closeSheet();haptic();toast('Demande de visite envoyée');
 setTimeout(()=>{v.s='Confirmée';notify('Visite confirmée',`${l.t} · ${v.d} ${v.slot}`,'ok',id);toast('L’annonceur a confirmé votre visite','cal');if(['vi','home','p','n'].includes(RT.cur.s))refresh();else renderNav()},5000)},
cancelv:(e,id,v)=>confirmSheet('Annuler la visite ?','L’annonceur sera prévenu.','Annuler la visite','cancelok',v),
cancelok:(e,id)=>{D.visits[+id].s='Annulée';save();closeSheet();refresh();toast('Visite annulée')},
report:(e,id)=>sheet(`<h2>Signaler l’annonce</h2><p class="m">Votre signalement est anonyme et relu par la modération.</p>${['Annonce frauduleuse','Informations erronées','Bien déjà loué ou vendu','Contenu inapproprié'].map((r,i)=>`<label class="tile" style="padding:12px 14px"><input type="radio" name="rr" value="${r}" ${i?'':'checked'} style="width:20px;height:20px"><b class="f1">${r}</b></label>`).join('')}<textarea class="inp" id="rc" placeholder="Précisions (facultatif)"></textarea><button class="btn dg bl" data-a="rsend" data-id="${id}">${ic('flag',18)}Envoyer le signalement</button>`),
rsend:(e,id)=>{const l=get(id),r=($('input[name=rr]:checked')||{}).value;D.reports.push({t:'Annonce : '+l.t,r:r+($('#rc').value?' – '+$('#rc').value:''),lid:l.id});save();closeSheet();toast('Signalement envoyé. Merci !')},
join:(e,id)=>{id=+id;D.grp.joined.push(id);notify('Demande envoyée','Le groupe « '+get(id).t+' » va étudier votre demande.','info',id);save();haptic();refresh();toast('Demande envoyée au groupe')},
grq:(e,id,v)=>{const r=D.grp.rq[+id];if(v==='ok')D.grp.ms.push(r.split(' ·')[0]);D.grp.rq.splice(+id,1);save();refresh();toast(v==='ok'?'Demande acceptée':'Demande refusée')},
leaveask:(e,id)=>confirmSheet('Quitter le groupe ?','Vous ne recevrez plus les messages du groupe.','Quitter','leave',id),
leave:(e,id)=>{D.grp.joined=D.grp.joined.filter(x=>x!=id);D.grp.ms=D.grp.ms.filter(m=>m!=='Vous');save();closeSheet();back();toast('Vous avez quitté le groupe')},
fc:(e,id,v)=>{UI.fc=v;refresh()},
cmp:(e,id)=>{id=+id;if(UI.cmp.includes(id))UI.cmp=UI.cmp.filter(x=>x!==id);else if(UI.cmp.length<3)UI.cmp.push(id);else return toast('3 biens maximum','info');if(RT.cur.s==='cm'&&UI.cmp.length<2)return back();refresh()},
obnext:()=>{if(UI.ob<2){UI.ob++;render('fwd')}else A.obskip()},obskip:()=>{D.onb=1;save();RT.cur={s:'lg'};render('fwd')},
pw:()=>{UI.pw^=1;refresh()},rg:()=>{UI.rg^=1;render('fwd')},
login:()=>{const p=digits($('#lp').value),w=$('#lw').value,n=$('#ln')?$('#ln').value.trim():'x',er=$('#lerr');bad($('#lp'),p.length!==10);bad($('#lw'),w.length<4);bad($('#ln'),!n);
 if(!n)return er.textContent='Indiquez votre nom.';if(p.length!==10)return er.textContent='Le numéro doit comporter 10 chiffres.';if(w.length<4)return er.textContent='Mot de passe : 4 caractères minimum.';
 D.user.t=p;if(UI.rg){D.user.n=n;save();return go('otp')}D.user.logged=1;save();RT.stack=[];tab('home');toast('Bienvenue sur LocaFiable')},
otp:()=>{const c=$$('[data-otp]').map(i=>i.value).join('');if(c!=='1234'){$('#oerr').textContent='Code incorrect. Code de démonstration : 1234';$$('[data-otp]').forEach(i=>bad(i,1));return}D.user.logged=1;save();RT.stack=[];tab('home');toast('Compte créé, bienvenue !')},
forgot:()=>{const p=digits($('#fgp').value);if(p.length!==10){bad($('#fgp'),1);return $('#ferr').textContent='Numéro à 10 chiffres requis.'}toast('Code envoyé par SMS (simulation)','phone');back()},
logout:()=>confirmSheet('Se déconnecter ?','Vos favoris restent enregistrés sur cet appareil.','Déconnexion','logoutok',0),
logoutok:()=>{D.user.logged=0;save();closeSheet();RT.stack=[];RT.cur={s:'lg'};UI.rg=0;render('tab')},
pubk:(e,id,v)=>{UI.pubK=v;UI.pubSt=1;UI.fd={};UI.photos=[];render('fwd')},
resume:()=>{const d=D.draft;UI.pubK=d.k;UI.pubSt=d.st;UI.fd=d.fd||{};UI.photos=d.photos||[];render('fwd')},
pubprev:()=>{if(UI.pubSt===5){UI.pubK=null;UI.pubSt=0;return render('back')}collect();if(UI.pubSt<=1){saveDraft();UI.pubK=null;UI.pubSt=0;toast('Brouillon conservé','edit')}else{UI.pubSt--;saveDraft()}render('back')},
pubnext:()=>{collect();if(UI.pubSt<=2){let ok=1;$$('#v [data-k]').forEach(i=>{const miss=i.dataset.r==='1'&&!i.value.trim(),nb=i.inputMode==='numeric'&&i.value.trim()&&!/^[\d\s.]+$/.test(i.value.trim());bad(i,miss||nb);if(miss||nb)ok=0});if(!ok)return toast('Complétez les champs obligatoires (chiffres uniquement pour les montants)','alert')}
 if(UI.pubSt===4){if(!$('#cert').checked)return toast('Cochez l’attestation pour soumettre','alert');const l=Object.assign(draftListing(),{id:++D.nid,st:'pending',mine:1,views:0,contacts:0,bg:[],ago:'À l’instant',o:0});D.extra.push(l);D.draft=null;notify('Annonce soumise','« '+l.t+' » est en cours de modération.','info');UI.pubSt=5;save();haptic();return render('fwd')}
 UI.pubSt++;saveDraft();render('fwd')},
draft:()=>{collect();saveDraft();toast('Brouillon enregistré','edit')},pubreset:()=>{UI.pubK=null;UI.pubSt=0;render('fwd')},
rmph:(e,id,v)=>{UI.photos.splice(+v,1);refresh()},
theme:(e,id,v)=>setTheme(v),tg:(e,id,v)=>{D[v]=e.checked?1:0;if(v==='off')UI.loaded=0;save();toast(v==='off'?(D.off?'Panne réseau simulée':'Réseau rétabli'):(D.notif?'Notifications activées':'Notifications désactivées'),'info')},
resetask:()=>confirmSheet('Réinitialiser la démo ?','Favoris, messages, visites et annonces créées seront effacés.','Réinitialiser','resetok',0),
resetok:()=>{const u=D.user;D=seedData();D.user=u;D.onb=1;save();applyTheme();closeSheet();UI.cmp=[];UI.loaded=0;tab('home');toast('Données de démonstration réinitialisées')},
saveprof:()=>{const g=k=>$('#pe'+k),nm=g('n').value.trim(),t=digits(g('t').value),em=g('e').value.trim(),er=$('#perr');
 if(!nm){bad(g('n'),1);return er.textContent='Le nom est obligatoire.'}if(t.length!==10){bad(g('t'),1);return er.textContent='Le téléphone doit comporter 10 chiffres.'}
 if(em&&!/^\S+@\S+\.\S+$/.test(em)){bad(g('e'),1);return er.textContent='Adresse email invalide.'}
 Object.assign(D.user,{n:nm,t,e:em,v:g('v').value.trim()||'Abidjan'});D.notif=$('#penot').checked?1:0;save();back();toast('Profil enregistré')},
support:()=>go('c',3),
readall:()=>{D.notifs.forEach(n=>n.r=1);save();refresh()},nt:(e,id,v)=>{const n=D.notifs[+v];n.r=1;save();if(n.lid&&get(n.lid))go('d',n.lid);else refresh()},
adv:(e,id,v)=>{patch(+id,{st:v});refresh();toast({pub:'Annonce en ligne',susp:'Annonce suspendue',rented:'Annonce marquée comme conclue'}[v])},
delask:(e,id)=>confirmSheet('Supprimer l’annonce ?','Cette action est définitive.','Supprimer','del',id),
del:(e,id)=>{D.extra=D.extra.filter(l=>l.id!=id);D.fav=D.fav.filter(x=>x!=id);save();closeSheet();refresh();toast('Annonce supprimée')},
rv:(e,id,v)=>{D.recv[+id].s=v;save();refresh();toast(v==='Reportée'?'Nouvelle date proposée (simulation)':'Visite '+v.toLowerCase())},
mod:(e,id,v)=>{const l=get(id);if(v==='info')return toast('Informations demandées à l’annonceur (simulation)','info');
 if(v==='ok'){if(l.st==='pending'){patch(l.id,{st:'pub',bg:['ctrl']});notify('Annonce publiée','« '+l.t+' » est désormais visible.','ok',l.id)}else patch(l.id,{ctrlReq:0,bg:[...l.bg,'ctrl']});toast('Annonce validée')}
 else{if(l.st==='pending'){patch(l.id,{st:'refused'});notify('Annonce refusée','« '+l.t+' » ne respecte pas les règles de publication.','warn')}else patch(l.id,{ctrlReq:0});toast('Annonce refusée','info')}refresh()},
rep:(e,id,v)=>{const r=D.reports[+id];if(v==='sus'&&r.lid&&get(r.lid))patch(r.lid,{st:'susp'});D.reports.splice(+id,1);save();refresh();toast(v==='sus'?'Annonce suspendue':'Signalement traité')},
usr:(e,id)=>{const u=D.users[+id];u[1]=u[1]==='Actif'?'Suspendu':'Actif';save();refresh()},
docok:(e,id)=>{const l=get(id);patch(l.id,{bg:[...l.bg,'doc']});refresh();toast('Marqué examiné (aucune garantie juridique)')},
ccnext:()=>{$$('[data-cf]').forEach(i=>UI.cf[i.dataset.cf]=i.value.trim());const f=$('#c0');if(!f.value.trim()){bad(f,1);return toast('Champ obligatoire','alert')}
 if(UI.cs<4){UI.cs++;return render('fwd')}const cf=UI.cf,pers=parseInt(digits(cf['Nombre de personnes']))||2,bud=parseInt(digits(cf['Budget total (FCFA)']))||0;
 D.extra.push({id:++D.nid,k:'colo',t:'Colocation à '+pers+' personnes',c:cf['Ville'],q:cf['Quartier']||'',p:Math.round(bud/pers),mb:1,pl:pers-1,bg:[],hue:Math.floor(Math.random()*360),d:[cf['Description du projet'],cf['Conditions de partage']].filter(Boolean).join(' · '),eq:[],x:40+Math.random()*40,y:20+Math.random()*30,st:'pending',mine:1,views:0,contacts:0,ago:'À l’instant'});
 notify('Groupe soumis','Votre colocation est en cours de modération.','info');save();UI.cs=0;UI.cf={};UI.pubK='colo';UI.pubSt=5;tab('pb')},
ccprev:()=>{$$('[data-cf]').forEach(i=>UI.cf[i.dataset.cf]=i.value.trim());if(UI.cs){UI.cs--;render('back')}else back()}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;if(el.classList.contains('scrim')&&e.target!==el)return;const f=A[el.dataset.a];if(!f)return;if(el.tagName!=='INPUT')e.preventDefault();f(el,el.dataset.id,el.dataset.v)});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'){if(t.id==='q'){saveSearch();t.blur()}else if(t.id==='mi'){e.preventDefault();$('.send')&&$('.send').click()}else if(t.id==='lw'||t.id==='lp'){A.login()}}
 else if(e.key==='Backspace'&&t.dataset.otp&&!t.value){const p=$(`[data-otp="${+t.dataset.otp-1}"]`);p&&p.focus()}
 else if(e.key==='Escape')back();
 else if(e.target.classList.contains('card')&&e.key===' '){e.preventDefault();t.click()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){UI.q=t.value;fillList()}else if(t.id==='mq'){UI.mq=t.value;$('#cl').innerHTML=convList()}else if(t.dataset.otp!=null){t.value=t.value.replace(/\D/g,'').slice(-1);const n=$(`[data-otp="${+t.dataset.otp+1}"]`);if(t.value&&n)n.focus();if($$('[data-otp]').every(i=>i.value))A.otp()}else if(t.classList.contains('bad'))bad(t,0)});
document.addEventListener('focusout',e=>{if(e.target.id==='q')saveSearch()});
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset.file)return;const files=[...t.files];if(!files.length)return;
 if(t.dataset.file==='chat'){const img=await readImg(files[0],720);if(img)sendMsg(D.convs.find(c=>c.id==t.dataset.id),'',img);else toast('Image illisible','alert')}
 else{for(const f of files.slice(0,6-UI.photos.length)){const img=await readImg(f);if(img)UI.photos.push(img)}refresh();toast(files.length>1?files.length+' photos ajoutées':'Photo ajoutée','image')}});
/* ---------- Boot ---------- */
window.LF={back};
let baseH=innerHeight;addEventListener('resize',()=>{if(innerHeight>baseH)baseH=innerHeight;document.body.classList.toggle('kb',innerHeight<baseH*.78)});addEventListener('orientationchange',()=>{baseH=0});
applyTheme();render();
setTimeout(()=>{RT.cur={s:!D.onb?'ob':!D.user.logged?'lg':'home',p:null};render('tab')},1300);
