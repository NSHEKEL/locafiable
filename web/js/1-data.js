'use strict';
/* ---------- Icons ---------- */
const IC={
home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
heart:'<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
filter:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
sort:'<path d="m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"/>',
back:'<path d="m15 18-6-6 6-6"/>',chev:'<path d="m9 18 6-6-6-6"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
wa:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9 10c0 3 2 5 5 5l1-1.5-2-1-1 .8c-.8-.4-1.5-1.1-1.8-1.8l.8-1-1-2Z"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
bed:'<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
bath:'<path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.7 3 4 3.7 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M2 12h20M7 19v2M17 19v2"/>',
area:'<path d="M3 3h7M3 3v7M21 3h-7M21 3v7M3 21h7M3 21v-7M21 21h-7M21 21v-7"/>',
pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
chart:'<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-9"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M2 2l20 20"/><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2"/>',
logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
key:'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
land:'<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
villa:'<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/>',
more:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
sofa:'<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0Z"/><path d="M4 18v2M20 18v2"/>',
alert:'<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4M12 17h.01"/>',
wifi:'<path d="M5 12.6a10 10 0 0 1 14 0M8.5 16.4a5 5 0 0 1 7 0M2 8.8a15 15 0 0 1 20 0M12 20h.01"/>',
wifioff:'<path d="M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.6a10 10 0 0 1 5.2-2.7M19 12.6a10 10 0 0 0-2.3-1.7M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8a15 15 0 0 0-11.3-3.8M12 20h.01"/>',
zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
drop:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7z"/>',
snow:'<path d="M2 12h20M12 2v20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1"/>',
car:'<path d="M19 17h2v-5l-2-5H5l-2 5v5h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6M3 12h18"/>',
tree:'<path d="M12 22v-7M17 8A5 5 0 0 0 7 8a4 4 0 0 0-2 7.5h14A4 4 0 0 0 17 8Z"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
wallet:'<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
cols:'<path d="M12 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
expand:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
};
const ic=(n,s=22,w=2)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;
const LOGO=(s=40)=>`<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#0B2E4F"/><path d="M11.5 32 32 14l20.5 18h-5.2L32 20.4 16.7 32z" fill="#fff"/><rect x="18.5" y="30" width="27" height="20" rx="3" fill="#10A37F"/><path d="m24.5 39.5 5.5 5 10-10" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="45" cy="18.5" r="3.4" fill="#E8A33D"/></svg>`;

/* ---------- Reference data ---------- */
const K={loc:'Louer',vente:'Acheter',terrain:'Terrain',colo:'Colocation'};
const KL={loc:'Location',vente:'Vente',terrain:'Terrain',colo:'Colocation'};
const KI={loc:'key',vente:'villa',terrain:'land',colo:'users'};
const KC={loc:['#E3EEF9','#134B7A'],vente:['#E2F5EE','#0A6E52'],terrain:['#FFF2DA','#8A5300'],colo:['#F3E8FB','#6B3A99']};
const BADGES={tel:['Téléphone confirmé','Le numéro a reçu un code de vérification. Rien de plus.','phone'],id:['Profil identifié','Une pièce d’identité a été contrôlée par LocaFiable.','user'],doc:['Documents examinés','Des documents ont été lus, sans garantie juridique de propriété.','doc'],ctrl:['Annonce contrôlée','L’annonce a été relue et validée par la modération.','shield']};
const EQ={Parking:'car',Cour:'tree',Climatisation:'snow',Eau:'drop',Électricité:'zap',Internet:'wifi',Meublé:'sofa',Gardien:'shield',Forage:'drop',Piscine:'drop'};
const OWN=[{n:'Kouassi Immobilier',r:'Agence',b:['tel','id'],since:2021,tel:'+2250700000001',rep:'Répond en ~1 h'},{n:'M. Yao Konan',r:'Particulier',b:['tel'],since:2023,tel:'+2250500000002',rep:'Répond en ~3 h'},{n:'Aïcha Diabaté',r:'Particulier',b:['tel','id'],since:2022,tel:'+2250100000003',rep:'Répond en ~30 min'}];
const SEED=[
{id:1,k:'loc',t:'Maison 3 pièces',c:'Cocody',q:'Riviera Golf',p:350000,r:3,b:2,s:95,bg:['ctrl'],hue:205,x:62,y:40,o:0,eq:['Parking','Cour','Climatisation','Eau','Électricité','Internet'],d:'Maison lumineuse dans une rue calme, proche des écoles et des commerces. Grand séjour, cuisine équipée, cour arrière ombragée.',st:'pub',mine:1,views:212,contacts:14,ago:'Il y a 2 j'},
{id:2,k:'loc',t:'Studio',c:'Yopougon',q:'Sideci',p:90000,r:1,b:1,s:28,bg:[],hue:265,x:16,y:44,o:1,eq:['Eau','Électricité'],d:'Studio pratique avec coin cuisine et douche moderne, à 5 minutes du marché.',st:'pub',mine:1,ctrlReq:1,views:96,contacts:8,ago:'Il y a 5 j'},
{id:3,k:'loc',t:'Appartement 2 chambres',c:'Marcory',q:'Zone 4',p:220000,r:2,b:1,s:70,bg:['ctrl'],hue:28,x:55,y:70,o:0,eq:['Parking','Climatisation','Eau','Électricité','Gardien'],d:'Appartement au 2e étage d’une résidence sécurisée, balcon, deux chambres climatisées.',st:'pub',mine:1,views:140,contacts:5,ago:'Hier'},
{id:4,k:'vente',t:'Villa 5 pièces',c:'Bingerville',q:'Cité Feh Kessé',p:85000000,r:5,b:3,s:260,ls:600,lv:2,bg:['ctrl','doc'],hue:160,x:88,y:30,o:0,eq:['Parking','Cour','Piscine','Gardien','Forage'],d:'Villa duplex récente sur 600 m², piscine, cuisine américaine, cour pavée. Documents à vérifier auprès du vendeur.',st:'pub',ago:'Il y a 1 sem.'},
{id:5,k:'terrain',t:'Terrain de 500 m²',c:'Bondoukou',q:'Quartier Résidentiel',p:5000000,s:500,bg:[],hue:75,x:0,y:0,far:'420 km',o:1,doc:'Attestation villageoise',ctrlReq:1,d:'Terrain plat, viabilisé (eau, électricité à proximité), accès par voie latéritique.',st:'pub',ago:'Il y a 3 j'},
{id:6,k:'terrain',t:'Terrain de 400 m²',c:'Grand-Bassam',q:'Mondoukou',p:12000000,s:400,bg:[],hue:45,x:93,y:86,o:2,doc:'Lettre d’attribution',ctrlReq:1,d:'Terrain à 800 m de la plage, zone en plein développement.',st:'pub',ago:'Il y a 4 j'},
{id:7,k:'colo',t:'Colocation à 4 personnes',c:'Cocody',q:'Angré',p:60000,mb:3,pl:1,bg:[],hue:200,x:63,y:22,o:2,eq:['Internet','Eau','Électricité','Meublé'],d:'Grande maison partagée, chaque membre a sa chambre. Salon et cuisine communs.',st:'pub',ago:'Aujourd’hui'},
{id:8,k:'colo',t:'Groupe de 3, cherche un 4e',c:'Cocody',q:'Riviera 3',p:75000,mb:3,pl:1,bg:['ctrl'],hue:340,x:74,y:36,o:1,eq:['Internet','Climatisation','Meublé'],d:'Trois jeunes actifs cherchent un 4e colocataire calme et organisé.',st:'pub',ago:'Hier'},
{id:9,k:'loc',t:'Appartement meublé 3 pièces',c:'Plateau',q:'Avenue Chardy',p:450000,r:2,b:2,s:85,bg:['ctrl'],hue:215,x:47,y:55,o:0,furn:1,eq:['Meublé','Climatisation','Internet','Gardien','Parking'],d:'Appartement entièrement meublé au cœur du quartier des affaires, vue sur la lagune.',st:'pub',ago:'Il y a 6 j'},
{id:10,k:'vente',t:'Duplex 4 pièces',c:'Cocody',q:'Riviera 3',p:65000000,r:4,b:3,s:180,ls:300,lv:2,bg:['ctrl'],hue:190,x:72,y:33,o:2,eq:['Parking','Cour','Gardien'],d:'Duplex en résidence fermée, finitions soignées, terrasse à l’étage.',st:'pub',ago:'Il y a 2 sem.'},
{id:11,k:'terrain',t:'Terrain de 600 m²',c:'Songon',q:'Songon Agban',p:9000000,s:600,bg:['ctrl','doc'],hue:95,x:6,y:58,o:0,doc:'ACD (Arrêté de concession définitive)',d:'Terrain avec ACD déclaré, borné, idéal pour une résidence familiale.',st:'pub',ago:'Il y a 1 sem.'},
{id:12,k:'loc',t:'Studio moderne',c:'Cocody',q:'Angré 8e tranche',p:120000,r:1,b:1,s:32,bg:[],hue:300,x:60,y:18,o:1,eq:['Climatisation','Eau','Électricité'],d:'Studio neuf, carrelage moderne, cuisine équipée, parking moto.',st:'pub',ago:'Aujourd’hui'}];
const FM={loc:[[['Ville',1],['Quartier',0],['Repère',0],['Loyer mensuel (FCFA)',1,'n']],[['Caution (mois)',0,'n'],['Avance (mois)',0,'n'],['Chambres',1,'n'],['Surface (m²)',0,'n'],['Meublé (oui/non)',0]]],
vente:[[['Ville',1],['Quartier',0],['Prix (FCFA)',1,'n']],[['Surface terrain (m²)',0,'n'],['Surface bâtie (m²)',0,'n'],['Chambres',0,'n'],['Niveaux',0,'n'],['État du bien',0]]],
terrain:[[['Ville',1],['Commune',0],['Quartier',0],['Prix (FCFA)',1,'n']],[['Superficie (m²)',1,'n'],['Numéro de lot',0],['Numéro d’îlot',0],['Type de document',0],['Clôturé (oui/non)',0]]],
colo:[[['Ville',1],['Quartier',0],['Budget total (FCFA)',1,'n']],[['Personnes recherchées',1,'n'],['Profil recherché',0],['Date d’entrée',0]]]};
const now=()=>Date.now(),H=3600e3,DAY=24*H;
function seedData(){const t=now();return{v:2,
 extra:[],over:{},fav:[1,5],recent:[],searches:['Cocody','Terrain'],
 user:{n:'Utilisateur démo',t:'0700000000',e:'',v:'Abidjan',logged:0},onb:0,theme:'',notif:1,off:0,
 visits:[],recv:[{n:'Awa K.',lid:1,d:'Samedi 9h–11h',s:'En attente'},{n:'Koffi M.',lid:3,d:'Mercredi 14h–16h',s:'En attente'}],
 convs:[{id:1,lid:1,n:'Kouassi Immobilier',sub:'Maison 3 pièces',un:1,m:[['Bonjour, le logement est-il toujours disponible ?',1,t-26*H],['Oui, vous pouvez le visiter cette semaine.',0,t-25*H]]},
  {id:2,lid:7,n:'Groupe · Colocation Angré',sub:'Colocation à 4 personnes',un:2,m:[['Salut ! On cherche quelqu’un de calme.',0,t-50*H],['Bienvenue dans le groupe !',0,t-49*H]]},
  {id:3,lid:0,n:'Support LocaFiable',sub:'Assistance',un:1,m:[['Bienvenue sur LocaFiable 👋 Ne payez jamais avant la visite.',0,t-80*H]]}],
 notifs:[{t:'Nouvelle annonce correspondant à vos critères',d:'Studio moderne · Angré',ty:'info',lid:12,at:t-2*H,r:0},{t:'Alerte de sécurité',d:'Ne payez jamais avant d’avoir visité le bien.',ty:'warn',at:t-20*H,r:0},{t:'Visite confirmée',d:'Maison 3 pièces · Samedi 10h',ty:'ok',lid:1,at:t-30*H,r:1},{t:'Demande de colocation reçue',d:'Awa K. souhaite rejoindre votre groupe',ty:'info',at:t-60*H,r:1}],
 grp:{ms:['Vous','Aya','Yao'],rq:['Awa K. · étudiante','Koffi M. · employé'],joined:[]},
 reports:[{t:'Annonce : Terrain de 400 m²',r:'Fraude présumée',lid:6},{t:'Annonce : Studio',r:'Informations erronées',lid:2}],
 users:[['Utilisateur démo A','Actif'],['Utilisateur démo B','Actif'],['Agence Horizon','Actif']],
 refused:[],draft:null,nid:100,blocked:[]};}
