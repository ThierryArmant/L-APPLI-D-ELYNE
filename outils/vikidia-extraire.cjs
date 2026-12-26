#!/usr/bin/env node
/* Prépare la bibliothèque hors connexion tirée de Vikidia (textes sous licence CC BY-SA 3.0).
   Usage : node outils/vikidia-extraire.cjs vikidia_fr_all_nopic_AAAA-MM.zim vikidia-fiches.json
   Lit le fichier ZIM, garde le début de chaque article, écarte ébauches, homonymies et sujets inadaptés.
   Tri de confiance : seuls restent les articles terminés, qui citent une source, sans alerte des relecteurs,
   sans faute repérée, sans dates incohérentes et sans phrase qui vieillit. */
const fs=require('fs'),zlib=require('zlib'),cp=require('child_process');
const nn=v=>String(v||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function ouvrir(chemin){
 const fd=fs.openSync(chemin,'r'),taille=fs.fstatSync(fd).size,lis=(p,n)=>{const b=Buffer.alloc(Math.max(0,Math.min(n,taille-p)));fs.readSync(fd,b,0,b.length,p);return b};
 const h=lis(0,80);if(h.readUInt32LE(0)!==72173914)throw Error('Ce n’est pas un fichier ZIM.');
 const nE=h.readUInt32LE(24),nC=h.readUInt32LE(28),u=k=>Number(h.readBigUInt64LE(k)),pU=u(32),pC=u(48),pM=u(56),fin=u(72)||taille;
 const mimes=lis(pM,8192).toString('latin1').split('\0');mimes.length=Math.max(1,mimes.indexOf(''));
 const tU=lis(pU,nE*8),tC=lis(pC,nC*8),pos=k=>Number(tC.readBigUInt64LE(k*8)),tri=[...Array(nC).keys()].map(pos).sort((a,b)=>a-b),suite=new Map(tri.map((p,i)=>[p,tri[i+1]??fin]));
 function entree(i){const p=Number(tU.readBigUInt64LE(i*8)),b=lis(p,4096),m=b.readUInt16LE(0),r=m===0xffff,d=r?12:16,z=b.indexOf(0,d),y=b.indexOf(0,z+1),url=b.toString('utf8',d,z);return {ns:String.fromCharCode(b[3]),url,titre:b.toString('utf8',z+1,y)||url,vers:r?b.readUInt32LE(8):null,mime:r?null:mimes[m],grappe:r?null:b.readUInt32LE(8),bloc:r?null:b.readUInt32LE(12)}}
 let cle=-1,ouvert=null;
 function contenu(e){if(cle!==e.grappe){const p=pos(e.grappe),b=lis(p,suite.get(p)-p),t=b[0]&15;let d=b.subarray(1);if(t===5)d=zlib.zstdDecompressSync(d);else if(t===4)d=cp.execFileSync('xz',['-dc','--single-stream','--quiet'],{input:d,maxBuffer:1<<30});else if(t>1)throw Error('compression inconnue '+t);const L=b[0]&16?8:4,o=k=>L===8?Number(d.readBigUInt64LE(k*8)):d.readUInt32LE(k*4);cle=e.grappe;ouvert={d,o}}return ouvert.d.subarray(ouvert.o(e.bloc),ouvert.o(e.bloc+1))}
 return {nE,entree,contenu,fermer:()=>fs.closeSync(fd)}}
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',apos:'’',laquo:'«',raquo:'»',eacute:'é',egrave:'è',agrave:'à',ccedil:'ç',ecirc:'ê',oelig:'œ',hellip:'…',ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',thinsp:' ',ensp:' '};
const EXP={2:'²',3:'³'};
// Garde les exposants utiles (XIIe, m²), enlève les appels de note.
const texte=h=>h.replace(/<sup\b([^>]*)>([\s\S]*?)<\/sup>/gi,(_,a,c)=>{const v=c.replace(/<[^>]+>/g,'').trim();return /reference|noprint/i.test(a)?'':/^(?:e|er|ère|ème|ième|re|ers|es|nd|nde|o|os)$/i.test(v)?v:EXP[v]||(/^\((?:wp|\w\w)\)$/.test(v)?'':/^-?\d+$/.test(v)?'':'')}).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&#x([0-9a-f]+);/gi,(_,c)=>String.fromCodePoint(parseInt(c,16))).replace(/&#(\d+);/g,(_,c)=>String.fromCodePoint(+c)).replace(/&([a-z]+);/gi,(m,c)=>ENT[c]??m).replace(/[\u00a0\u202f\u2009]/g,' ').replace(/\[\s*(?:\d+|note[^\]]*|modifier[^\]]*)\s*\]/gi,'').replace(/ ?\((?:wp|vkd|en|ru|de|es|it|pt|ja|zh|ar)\)/g,'').replace(/\s+/g,' ').replace(/\(\s*[;,]?\s*\)/g,'').replace(/,\s*\./g,'.').replace(/ ([,.])/g,'$1').trim();
// Enlève un bloc et tout son contenu, même imbriqué.
function sansBlocs(h,balise,test){const re=new RegExp('<(/?)'+balise+'\\b([^>]*)>','gi');let s='',p=0,n=0,m;while((m=re.exec(h))){if(n){n+=m[1]?-1:/\/$/.test(m[2])?0:1;if(!n)p=re.lastIndex;continue}if(!m[1]&&test(m[2])){s+=h.slice(p,m.index);n=1}}return n?s:s+h.slice(p)}
const INTERDIT=/\b(?:sexe|sexes|sexuel\w*|sexualite|porno\w*|prostitu\w*|viol|viols|violeur|inceste|pedophil\w*|suicid\w*|automutil\w*|scarific\w*|drogue\w*|cocaine|heroine drogue|cannabis|lsd|torture\w*|decapit\w*|masturb\w*|erotique\w*|preservatif|fellation|anorexie|boulimie|tueur en serie|serial killer|bombe artisanale|explosif\w*|snuff|bdsm|strip tease|casino|poker)\b/;
const CROCHET=/^(?:Catégorie|Catigurìa|Discussion \w+|MediaWiki|Utilisateur|Vikidia|Aide|Modèle|Portail|Fichier|Discussion|MediaWiki|Spécial|Projet|Page principale|Accueil)\s*:|^(?:Accueil|Main Page)$/i;
// Sujets écartés en entier.
const ECARTE=/film d horreur|films d horreur|slasher|\b(?:vulve|vagin|penis|clitoris|testicules?|scrotum|prepuce|erection|ejaculation|orgasme|castration|eunuques?|bordel|pedopornograph\w*|satanis\w*|branlettes?|8kun|4chan)\b|necrophil|zoophil|cannibal|\bmutilation/;
const AGE=/interdits? aux (?:moins|mineurs)/,MOT=/\bsexes?\b/g;
// Phrases retirées ; si c'est la première, l'article est écarté.
const PHRASE=/\b(?:s empoisonn\w*|se pend(?:u|ait)?|s est pendue?|se donne(?:r|nt)? la mort|s est donne la mort|met(?:tre)? fin a (?:ses jours|sa vie)|mis fin a (?:ses jours|sa vie)|se tue d|seppuku|hara kiri|violees?|a viole|ont viole|violeurs?|negres?|negresses?|bougnoul\w*|merde|putes?|encul\w*|connards?|stupefiants?|eventr\w*|demembr\w*|excision)\b/;
const phrases=t=>t.split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÝŒ«"\d])/);
const CHAMPI='Attention : ne cueille et ne mange jamais un champignon trouvé dehors. Montre-le à un adulte, et à un pharmacien.';
// Choix de la famille : titres retirés, sujets réservés au collège (c), sujets ouverts avec un mot pour l'adulte (a).
const RETIRE=/^(?:massacre a la tronconneuse|l exorciste|scarface|dexter$|squid game|grand theft auto|gta\b|call of duty|resident evil|the walking dead|creepypasta|slender ?man|huggy wuggy|poppy playtime|five nights at freddy|supplice de la roue|bucher$|cadavre$|tueur a gages|marquis de sade|avortement force|learning with pibby)/;
const COLLEGE=/^(?:sida|lutte contre le sida.*|(?:pilule )?contracepti(?:on|ve)|pilule contraceptive|avortement|interruption volontaire de grossesse|mariage homosexuel|homosexualite|nudite|naturisme|adultere|concubine|polygamie.*|chambres? a gaz|guillotine|genocide|genocide (?:armenien|des tutsis.*)|massacre de (?:babi yar|katyn|kobane|pazigyi)|camp d extermination|camp de concentration|ku klux klan|mein kampf|euthanasie|peine de mort|execution capitale)$/;
const TERREUR=/\b(?:terroris\w*|djihad\w*|daech|al qaida|etat islamique|attentats?|boko haram|talibans?)\b/;
function niveau(titre,t){const a=nn(titre);if(/^(?:harpin|g7$|g20$|surveillance$|afghanistan$|hydra$|affaire riggs)/.test(a))return '';if(COLLEGE.test(a))return 'c';if(/^(?:puberte|menstruation|accouchement|sein|seins|uterus|grossesse|mort|deuil)$/.test(a)||TERREUR.test(a+' '+nn(phrases(t)[0]))&&!/\b1[0-8]\d\d\b/.test(t.slice(0,300)))return 'a';return ''}
function soigne(titre,t){const mal=p=>{const q=nn(p).replace(MOT,'');return PHRASE.test(q)||ECARTE.test(q)||INTERDIT.test(q)};const ti=nn(titre);if(/^(?:pere noel|petite souris|lapin de paques|pere fouettard|fee des dents|cloches de paques)$/.test(ti))return {raison:'croyance d’enfant, laissée à la famille'};
 if(RETIRE.test(ti)||/deconseillee?s? aux? (?:moins de|jeunes de moins de) (?:16|18)/.test(nn(t)))return {raison:'retiré par choix de la famille'};
 if(/^(?:attaques?|fusillades?|tueries?|meurtres?|assassinat|enlevement|affaire)\b/.test(ti)&&/\b(?:19[89]\d|20\d\d)\b/.test(t.slice(0,300))&&!TERREUR.test(nn(t)))return {raison:'crime récent'};
 if(AGE.test(nn(t))||ECARTE.test(nn(titre)))return {raison:'sujet inadapté'};
 const an=(t.match(/^[^.]{0,160}?\bnée? (?:le |en )?[^.,(]{0,22}?\b(\d{4})\b/)||[])[1];if(an>=2008&&!/chien|chat|cheval|panda|animal/i.test(t))return {raison:'enfant ou adolescent réel'};
 t=t.replace(/(\bnée? [^.()]{0,60}) \(\d+ ans\)/g,'$1');let P=phrases(t);if(P.some(mal)){if(mal(P[0]))return {raison:'sujet inadapté'};P=P.filter(p=>!mal(p));t=P.join(' ');if(t.length<90)return {raison:'trop court'}}
 if(/\bchampignons?\b/i.test(P[0]+titre)&&!/levure|mycose|peau|virus|jeu|personnage|atomique|nucléaire/i.test(t))t+=' '+CHAMPI;return {t}}
// ---------- Tri de confiance
const SOURCE=/^(?:sources?|references?|bibliographie|notes et references|references? et (?:notes|sources?)|sources? .*|pour en savoir plus)\b/;
const ALERTE=/à vérifier|sources? (?:manqu|insuff)|citer (?:tes|ses|vos) sources|ne cite pas (?:ses|de|assez)|non neutre|à recycler|à relire|à réécrire/i;
const fiable=h=>{const src=/id="cite_note/.test(h)||[...h.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].some(m=>SOURCE.test(nn(m[1].replace(/<[^>]+>/g,''))));return /ébauche/i.test(h)?'ébauche':ALERTE.test(h)?'signalé à vérifier':src?'':'sans source'};
// Phrases qui deviennent fausses avec le temps : fonctions en cours, populations, records, « en ce moment ».
const VIEILLIT=/\bactuellement\b|\bà ce jour\b|\ben ce moment\b|\bcette année\b|\brécemment\b|\bprochainement\b|\bà l['’]heure actuelle\b|\bdepuis (?:le )?(?:\d+(?:er)? )?(?:[a-zéû]+ )?20(?:1[4-9]|2\d)\b|l['’]actuel(?:le)? (?:président|premi|roi|reine|maire|ministre|pape|chef|champion|entraîneur|capitaine)|\best (?:le|la|l['’])\s?(?:\d+e )?(?:président|première? ministre|maire|ministre|roi|reine|chef de l['’]État|secrétaire général|directeur|directrice|PDG)\b|\d[\d ]* (?:millions? d['’]|milliards? d['’])?habitants|population (?:est|s['’]élève|compte)|record (?:du monde|mondial)|sortira|sera (?:diffusé|lancé|inauguré|publié)/i;
const ENFANTIN=/(?:^|[^\wÀ-ÿ])(?:je|j['’]ai|j['’]aime|moi|lol|mdr|ptdr|trop (?:bien|cool|beau)|super (?:bien|cool|sympa)|génialissime)(?=[^\wÀ-ÿ]|$)|!!|\?\?|\.\.\.\./i;
const ROM={I:1,V:5,X:10};const romain=r=>[...r].reduce((a,c,i)=>a+(ROM[c]<(ROM[r[i+1]]||0)?-ROM[c]:ROM[c]),0);
function incoherent(t){if(/av(?:ant|\.) J/i.test(t.slice(0,400)))return false;const m=t.slice(0,260).match(/\(([^()]*?)\b(\d{3,4})\b([^()]*?)[-–—]([^()]*?)\b(\d{3,4})\b([^()]*)\)/);let a,b;if(m){a=+m[2];b=+m[5]}else{const n=t.match(/\bnée?\b[^.]{0,80}?\b(\d{4})\b[^.]{0,120}?\bmorte?\b[^.]{0,80}?\b(\d{4})\b/);if(!n)return false;a=+n[1];b=+n[2]}
 if(a>b||b-a>125&&/\bnée?\b/.test(t.slice(0,200)))return true;const S=[...t.matchAll(/\b([XVI]+)e siècle/g)].map(x=>romain(x[1]));return /\bnée?\b/.test(t.slice(0,200))&&S.length===1&&(S[0]*100<a-100||(S[0]-1)*100>b+100)}
// Fautes : un mot vu dans un seul article, à une lettre d'un mot très courant.
const LET='abcdefghijklmnopqrstuvwxyzàâçéèêëîïôûùüÿœæ';
const motsDe=t=>t.match(/(?<![\wÀ-ÿ'’-])[a-zà-ÿœ]{5,}(?![\wÀ-ÿ'’-])/g)||[];
function faute(w,V){if((V.get(w)||0)>1)return '';const f=x=>(V.get(x)||0)>=60;for(let i=0;i<=w.length;i++){const g=w.slice(0,i),d=w.slice(i);if(d&&i<w.length-1&&f(g+d.slice(1)))return g+d.slice(1);if(d.length>1&&d.length>2&&f(g+d[1]+d[0]+d.slice(2)))return g+d[1]+d[0]+d.slice(2);if(i<w.length-1)for(const c of LET){if(f(g+c+d.slice(1)))return g+c+d.slice(1);if(f(g+c+d))return g+c+d}}return ''}
function confiance(titre,t,V){if(incoherent(t))return {raison:'dates incohérentes'};if(ENFANTIN.test(t.replace(/«[^»]*»/g,'')))return {raison:'ton ou écriture à revoir'};
 let P=phrases(t);if(VIEILLIT.test(P[0])&&!/\bmort[e]?\b|\bétait\b/.test(P[0]))return {raison:'information qui vieillit'};P=P.filter((p,i)=>!i||!VIEILLIT.test(p));t=P.join(' ');if(t.length<110)return {raison:'trop court'};
 if(V)for(const w of motsDe(t.replace(/\([^()]*\)|«[^»]*»/g,' '))){const c=faute(w,V);if(c)return {raison:'faute repérée',mot:w+' → '+c}}return {t}}
function resume(html){
 const brut=html,ns=(brut.match(/<body[^>]*\bns-(\d+)/)||[])[1];if(ns&&ns!=='0')return {raison:'page technique ou liste'};
 // Les catégories, en bas de page, disent si l'article est une ébauche, une homonymie ou un sujet à écarter.
 const cat=nn(texte(((brut.match(/id="(?:mw-normal-)?catlinks"[\s\S]*/)||[''])[0]).replace(/<\/li>/g,' ; ').slice(0,6000)));
 if(/\bhomonymies?\b/.test(cat))return {raison:'homonymie'};if(INTERDIT.test(cat))return {raison:'sujet inadapté'};
 if(/homonymie|page d[’']homonymie/i.test((brut.match(/<(?:div|table)[^>]*(?:homonym)[^>]*>/i)||[''])[0]))return {raison:'homonymie'};
 let h=brut.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|figure|audio|video|math|svg)\b[\s\S]*?<\/\1>/gi,'');
 h=sansBlocs(h,'center',()=>true);
 const BAND=/ébauche|abbozzu|(?:tu peux|vous pouvez|n[’']hésite pas)[^.]{0,80}(?:aider|modifier|compléter|améliorer)|cet article (?:est à|doit être|manque|a besoin)|pour plus de détails|article (?:connexe|principal)|page d[’']aide/i;
 const eb=/\bebauches?\b/.test(cat)||/(?:article|cet article|page)[^<]{0,60}\bébauche\b|class="[^"]*ebauche/i.test(h);
 h=sansBlocs(h,'table',()=>true);h=sansBlocs(h,'div',a=>/infobox|bandeau|navbox|homonym|hatnote|thumb|toc|ebauche|noprint|metadata|messagebox|catlinks/i.test(a));
 const a=h.search(/<h2\b/i),tete=a>0?h.slice(0,a):h,P=[...tete.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].filter(m=>!/class="external text"[^>]*(?:action=edit|veaction)/.test(m[1])).map(m=>texte(m[1])).filter(p=>p.length>25&&!(p.length<260&&BAND.test(p)));
 let t='';for(const p of P){if(t&&t.length+p.length>620)break;t+=(t?' ':'')+p}
 if(t.length>620){const c=t.slice(0,620);t=c.slice(0,Math.max(c.lastIndexOf('. '),c.lastIndexOf('! '),c.lastIndexOf('? '))+1)}
 if(/peut désigner|peut faire référence|a plusieurs (?:sens|significations)/i.test(t.slice(0,160)))return {raison:'homonymie'};
 if(t.length<110)return {raison:'trop court'};if(!/[.!?…»]$/.test(t)){t=phrases(t).slice(0,-1).join(' ');if(t.length<90||!/[.!?…»]$/.test(t))return {raison:'phrase coupée'}}
 return {t,eb,doute:fiable(brut)}}
function extraire(chemin,trace=()=>{}){
 const z=ouvrir(chemin),A=[],vus=new Map(),R=[],bilan={gardés:0};const HOM=new Set(),non=r=>{bilan[r]=(bilan[r]||0)+1};const E=[],B=[],V=new Map();
 for(let i=0;i<z.nE;i++){const e=z.entree(i);e.i=i;if(e.ns==='A'||e.ns==='C'){if(e.vers!==null)R.push(e);else if(/^text\/html/.test(e.mime||''))E.push(e)}}
 E.sort((a,b)=>a.grappe-b.grappe||a.bloc-b.bloc);let n=0;
 for(const e of E){if(++n%2000===0)trace(n+' / '+E.length);const titre=e.titre.replace(/_/g,' ').trim();if(CROCHET.test(titre)||/^(?:\d{1,4}|Années? \d+|Liste (?:de|des) .*)$/i.test(titre)){non('page technique ou liste');continue}
  if(INTERDIT.test(nn(titre))){non('sujet inadapté');continue}let r;try{r=resume(z.contenu(e).toString('utf8'))}catch(x){non('illisible');continue}
  if(r.raison){if(r.raison==='homonymie')HOM.add(nn(titre.replace(/ \(.*\)$/,'')));non(r.raison);if(trace.ecarte)trace.ecarte(titre,r.raison);continue}for(const w of new Set(motsDe(r.t)))V.set(w,(V.get(w)||0)+1);if(r.eb){non('ébauche');continue}if(r.doute){non(r.doute);continue}const g=soigne(titre,r.t);if(g.raison){if(trace.ecarte)trace.ecarte(titre,g.raison+' soigne');non(g.raison);continue}B.push([e.i,titre,g.t])}
 for(const [i,titre,brut] of B){const c=confiance(titre,brut,V);if(c.raison){non(c.raison);if(trace.ecarte)trace.ecarte(titre+(c.mot?' ['+c.mot+']':''),c.raison);continue}
  vus.set(i,A.length);const v=niveau(titre,c.t);A.push(v?[titre,c.t,v]:[titre,c.t]);bilan.gardés++}
 // « Narcisse (mythologie) » répond aussi à « Narcisse », si aucun autre article ne porte ce nom.
 const red={},base={};A.forEach((a,i)=>{const m=a[0].match(/^(.+?) \((.+)\)$/);if(m){const b=nn(m[1]);(base[b]=base[b]||[]).push(/film|album|chanson|série|jeu|groupe|manga|chanteu|rappeu|footballeu/i.test(m[2])?-1:i)}});const titres=new Set(A.map(a=>nn(a[0])));for(const e of R){let v=e.vers,k=0;while(k++<4&&!vus.has(v)){const s=z.entree(v);if(s.vers===null)break;v=s.vers}const c=nn(e.titre);if(vus.has(v)&&c&&!titres.has(c)&&!INTERDIT.test(c))red[c]=vus.get(v)}for(const b in base)if(b&&base[b].length===1&&base[b][0]>=0&&!titres.has(b)&&!(b in red)&&!HOM.has(b))red[b]=base[b][0];
 z.fermer();const d=(String(chemin).match(/(\d{4}-\d\d)\.zim/)||[])[1]||'';return {source:'Vikidia, l’encyclopédie des 8-13 ans',date:d,modifications:'Débuts d’articles seulement, tri de confiance (articles terminés et sourcés) et consignes de sécurité ajoutés par Lilo.',licence:'CC BY-SA 3.0',adresse:'https://fr.vikidia.org',articles:A,redirections:red,bilan}}
module.exports={extraire,resume,soigne,confiance,niveau,nn};
if(require.main===module){const [src,dst='vikidia-fiches.json']=process.argv.slice(2);if(!src){console.error('Usage : node vikidia-extraire.cjs fichier.zim [sortie.json]');process.exit(1)}const r=extraire(src,t=>process.stderr.write('\r'+t));fs.writeFileSync(dst,JSON.stringify(r));console.log('\n',r.bilan,Object.keys(r.redirections).length+' autres noms',(fs.statSync(dst).size/1e6).toFixed(1)+' Mo → '+dst)}
