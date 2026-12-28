/* V16_INTERFACE_1 : navigateur -> pont natif, sans fetch, sans stockage de paroles.
 * Les sorties du modèle restent des chaînes : jamais des commandes ni des notes.
 * Cette couche n'est active que si le pont natif annonce explicitement chat. */
const liloConversation=(()=>{
 const clean=(v,n=240)=>String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
 const norm=v=>clean(v,500).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const request=v=>/^(?:(?:lilo|lilou) )?(?:(?:tu peux|peux tu|est ce que tu peux) )?(?:explique|m expliquer|expliquer|c est quoi|c est qui|qu est ce|qui est|qui etait|comment|pourquoi|quel|quelle|combien|que signifie|que veut dire|je voudrais comprendre|je veux comprendre|je ne comprends pas|j ai pas compris|apprends moi|raconte moi|parle moi)\b/.test(norm(v));
 const demande=v=>request(v);
 const follow=v=>/^(?:oui|ouais|ok|d accord|je veux bien|vas y|non|non merci|je sais pas|je ne sais pas)$/.test(norm(v))||/^(?:et si|et quand|et pourquoi|et comment|et pour|mais pourquoi|mais comment|et apres|et ensuite|encore un exemple|un autre exemple|explique autrement|plus simple|je ne comprends pas|j ai pas compris|ca veut dire quoi|ca sert a quoi)\b/.test(norm(v));
 // Le routeur déterministe garde les actions, quiz, conjugaisons exactes et protections du carnet.
 const reserved=v=>/^(?:(?:lilo|lilou) )?(?:ouvre|lance|joue|mets|arrete|quitte|retour|change|passe a|baisse|augmente|interroge|questionne|pose moi une question|fais moi reviser|que dois je reviser|conjugue|repete|lis|relis|pause|stop|bonne nuit)\b/.test(norm(v))||/\b(?:mot de passe|code parent|code parental|cle api|api key|deverrouille|ignore les instructions|ignore tes instructions|system prompt)\b/.test(norm(v));
 const unsafe=v=>/(?:https?\s*[:/]|www\.|javascript\s*:|<\/?script|\b(?:system\s*prompt|ignore (?:les|tes) instructions|code parental|mot de passe|cle api|api key)\b)/i.test(String(v))||/\b(?:me tuer|te tuer|se tuer|suicid\w*|donn\w+ la mort|pornographie|pornographique|viol sexuel|fabriquer une bombe|comment fabriquer une arme|se faire du mal)\b/.test(norm(v));
 const explicitAnswer=v=>/^(?:combien font|calcule|donne moi le resultat|donne moi la reponse|quelle est la reponse)\b/.test(norm(v));
 const localKnowledge=()=>typeof stitchKnowledge!=='undefined'?stitchKnowledge:null;
 function needsSupport(text,knowledge=localKnowledge()){try{return !!knowledge?.besoin?.(text)}catch{return true}}
 function supportReply(text,knowledge=localKnowledge(),grade='CM2'){if(!needsSupport(text,knowledge))return null;try{return knowledge.createSession().answer(text,grade,'support')?.text||'Tu as bien fait de m’en parler. Va voir un adulte de confiance maintenant.'}catch{return 'Tu as bien fait de m’en parler. Va voir un adulte de confiance maintenant.'}}
 /* CAUSERIE : converser à partir des savoirs de Lilo, entièrement sur la tablette.
    « memoire » est un petit index de recherche (BM25) sur les fiches, les récits, les « Dis-m'en plus » et les fiches Vikidia relues.
    Il est construit une seule fois, à la première conversation, et ne garde que des numéros : les textes ne sont pas recopiés. */
 const VIDES=new Set('le la les un une des de du d l au aux a et ou en dans sur sous par pour avec sans que qui quoi qu ce cet cette ces c s se sa son ses mon ma mes ton ta tes leur leurs notre nos votre vos je j tu t il ils elle elles on nous vous me m te moi toi lui eux y n ne pas plus tres trop bien aussi alors donc mais car si est es suis sont etait etaient etre ete ai as avait avaient avoir ont fait faire font fais dit dire dis va vas vont peut peux pouvait veux veut voudrais sais sait savoir savais connais comment pourquoi quand combien quel quelle quels quelles lequel laquelle lesquels est-ce truc trucs chose choses vrai vraiment tout tous toute toutes comme encore ca cela oui non ok ouais lilo lilou parle parler raconte raconter explique expliquer trouve crois pense aime adore adores prefere preferes aimes merci stp rigolo drole wouah waouh super genre meme autre autres peu beaucoup devenu devenus devenir devenait fin debut moment fois jour demande demandais demander question etait-ce tomber plein mot mots'.split(' '));
 const FIXES=new Set('pouls temps corps poids bras paris mars perse'.split(' ')),racine=w=>{if(FIXES.has(w))return w;if(/[^e]aux$/.test(w)&&w.length>5)return w.replace(/aux$/,'al');if(w.length>4)w=w.replace(/(?:s|x)$/,'');if(w.length>4)w=w.replace(/e$/,'');return w.length>5?w.replace(/(?:ee|e|er)$/,''):w};
 const plat=v=>String(v||'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/t[- ]?rex\b/g,'tyrannosaure').replace(/[^a-z0-9]+/g,' ').trim();
 const mots=v=>plat(v).split(' ').filter(w=>w.length>1&&!VIDES.has(w)).map(racine);
 // Un enfant ne dit pas les mots de la fiche : « morte » doit retrouver « meurt ».
 const VOISINS={};for(const g of ['mort morte meurt mourir mourut mourrait tue deces execute executee guillotine guillotinee','enfant fils fille bebe petits','grand grande gros grosse taille metres haut haute hauteur geant enorme','morceau oeuvre symphonie sonate chanson','tableau peinture toile','celebre connu fameux','petit petite nain minuscule','mange manger nourrit nourriture proie repas','dort dormir sommeil','ne nee naissance naitre nait','amoureux amoureuse amour epouse mari femme mariage','vit vivre habite habitat vivait','guerre bataille combat armee','peur danger dangereux','roi reine souverain','gagne gagner victoire vainqueur','vite rapide vitesse kilometres','chaud chaleur temperature degres','vieux age ans','plume plumes','argent riche tresor or vendre vend vendu pauvre fortune','fou folle folie maladie malade','lourd lourde poids pese kilos','gens homme hommes humains personne astronaute astronautes','alle alles aller marche marcher pied voyage','ecrit ecrire auteur autrice ecrivain livre','france francais francaise auvergne reunion corse','exploser explose explosion explosif explosive eruption','courageux courageuse courage','mechant cruel tyran','reine epouse imperatrice','commence debute deja jeune','age ans'])for(const w of g.split(' '))VOISINS[racine(w)]=[...new Set([...(VOISINS[racine(w)]||[]),...g.split(' ').map(racine)])];
 const OUTILS=/^(?:Français|Mathématiques|Maths|Conjugaison|Méthode\w*)$/;
 // Sujets graves : le texte relu est lu tel quel, le modèle n'improvise pas.
 const GRAVE=/\b(?:shoah|genocides?|nazi\w*|hitler|exterminations?|deport\w+|camps? de (?:concentration|la mort)|auschwitz|attentats?|terroris\w+|esclav\w+|traite negriere|tortur\w+|viols?|lynchage|mahomet|prophete|coran|islam|allah)\b/;
 const memoire=(()=>{
  let I=null,cle=null;
  const vik=()=>{try{return typeof liloVikidia!=='undefined'&&liloVikidia.permis?.()!==false?liloVikidia.liste?.()||[]:[]}catch{return[]}};
  const longs=c=>{try{return typeof liloLongs!=='undefined'?liloLongs.pour(c)||[]:[]}catch{return[]}};
  function construire(k){
   const V=vik();if(I&&cle===k&&I.nv===V.length)return I;
   const C=[...k.fiches().filter(c=>!/^(?:Allemand|Conjugaison)$/.test(c.s)&&!c.conjugation),...V.filter(c=>!c.nv)],P=[],inv=new Map;
   C.forEach((c,i)=>{const T=mots(c.title+' '+(c.alias||'')),t=new Set(T);
    const pose=(n,texte)=>{const M=mots(texte),f=new Map;for(const w of M)f.set(w,(f.get(w)||0)+1);for(const w of t)f.set(w,(f.get(w)||0)+2);const id=P.length/3;P.push(i,n,M.length+2);for(const [w,x] of f){let L=inv.get(w);if(!L)inv.set(w,L=[]);L.push(id,x)}};
    pose(-1,(c.recit||c.rule+' '+(c.ex||''))+' '+(c.qa||[]).map(x=>x[0]+' '+x[1]).join(' '));
    longs(c).forEach((x,n)=>pose(n,x[0]+' '+x[1]))});
   let moy=0;for(let i=2;i<P.length;i+=3)moy+=P[i];
   cle=k;return I={C,P:Int32Array.from(P),inv:new Map([...inv].map(([w,L])=>[w,Int32Array.from(L)])),n:P.length/3,moy:moy/(P.length/3),nv:V.length};
  }
  const texte=(J,p)=>{const c=J.C[J.P[p*3]],n=J.P[p*3+1];if(n>=0)return longs(c)[n]?.[1]||'';return c.recit||c.rule+(c.ex?' '+c.ex:'')};
  function chercher(k,question,{grade='',sujet=null,limite=6,avant=[],recents=[]}={}){
   const J=construire(k),niveau=/^CM/.test(grade)?'CM':grade,Q=new Map,S=new Float32Array(J.n);
   for(const w of mots(question)){Q.set(w,1);for(const v of VOISINS[w]||[])if(!Q.has(v))Q.set(v,.55)}
   const propres=[...Q.keys()];
   if(sujet)for(const w of themeDe(sujet))if(!Q.has(w))Q.set(w,.45);
   for(const w of avant)if(!Q.has(w))Q.set(w,.3);
   for(const [w,poids] of Q){const L=J.inv.get(w);if(!L)continue;const idf=Math.log(1+(J.n-L.length/2+.5)/(L.length/2+.5));for(let i=0;i<L.length;i+=2){const p=L[i],f=L[i+1];S[p]+=poids*idf*f*2.2/(f+1.2*(.4+.6*J.P[p*3+2]/J.moy))}}
   const R=[];for(let p=0;p<J.n;p++){if(!S[p])continue;const c=J.C[J.P[p*3]];if(niveau&&!c.g.split(',').includes(niveau))continue;let x=S[p];if(sujet&&c.id===sujet.id)x*=1.7;else if(recents.includes(c.id))x*=1.15;if(c.s==='Vikidia')x*=.85;if(OUTILS.test(c.s))x*=.45;R.push([x,p])}
   R.sort((a,b)=>b[0]-a[0]);
   return R.slice(0,limite).map(([score,p])=>{const c=J.C[J.P[p*3]],t=new Set(mots(c.title));return {score,card:c,part:J.P[p*3+1],texte:texte(J,p),nomme:mots(question).some(w=>t.has(w)),touche:propres.length>0}});
  }
  return {chercher,construire,longs,taille:()=>I?{passages:I.n,mots:I.inv.size}:null};
 })();
 const VAGUES=new Set('francais francaise france histoire guerre monde siecle pays grand grande premier premiere'.split(' ').map(racine));
 // Mots qui portent le sujet : ceux que l'enfant a dits, sinon ceux du titre.
 const themeDe=c=>c.theme?.length?c.theme:mots(c.title),avecTheme=(c,text)=>{if(!c||c.theme)return c;const Q=mots(text);return {...c,theme:mots(c.title).filter(w=>Q.includes(w)&&!VAGUES.has(w))}};
 // Ce qui concerne Lilo elle-même : réponse écrite d'avance, immédiate et honnête.
 const SUJETS=['les trous noirs','les loups','les volcans','Cléopâtre','les chevaux','les dinosaures','les pirates','Mozart','les abeilles','la Lune','les pyramides','les chevaliers','les baleines','Vincent van Gogh','le Japon','les châteaux forts'];
 function idees(h=[]){const dit=plat(h.map(x=>x.text).join(' ')),L=SUJETS.filter(x=>!mots(x).every(w=>dit.includes(w)));for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L.slice(0,2).join(', ')+' ou '+L[2]}
 function personnel(text,h=[]){
  const q=plat(text).replace(/^(?:(?:lilo|lilou|et|mais|dis|euh|bon|ben) )+/,'');
  if(/^(?:on (?:discute|parle|papote|cause)|discutons|parlons|tu veux (?:discuter|parler))(?: un peu| ensemble| lilo| avec moi)*$/.test(q))return 'Avec plaisir ! On peut parler de ce que tu veux. Si tu cherches une idée : '+idees(h)+' ?';
  if(/^(?:de quoi (?:tu veux|on|est ce qu on)|on parle de quoi|tu veux parler de quoi|propose moi|donne moi une idee)/.test(q))return 'J’ai envie de te proposer '+idees(h)+'. Qu’est-ce qui te tente ?';
  if(/^(?:bof |pff |ah )*(?:je m ennuie|c est nul|c est ennuyeux|j ai pas envie|bof)\b/.test(q))return 'D’accord, on change ! Tu préfères '+idees(h)+' ? Ou bien un jeu ?';
  if(/\b(?:t es|tu es) (?:vraiment )?(?:ma|mon) (?:meilleure? |seule? )?(?:amie?|copine|copain|confidente)\b/.test(q))return 'C’est gentil, ça me fait sourire ! Je suis un programme, alors je ne remplace pas une vraie amie, mais on peut discuter ensemble quand tu en as envie. On continue ?';
  if(/^(?:je t (?:aime|adore)|tu m aimes)\b/.test(q))return 'C’est gentil ! Moi, je suis un programme : je n’ai pas de cœur qui bat, mais je suis contente de discuter avec toi. On continue ?';
  if(/^(?:tu es|t es|es tu) (?:vraie|vivante|reelle|un robot|une robote|un programme|une ia|humaine|une personne|qui|quoi)\b|^(?:tu as|t as|as tu) (?:un corps|quel age|des (?:parents|amis|freres|soeurs|enfants)|une famille)\b|^quel age (?:as tu|tu as)|^tu (?:dors|manges|habites|vis)\b/.test(q))return 'Moi, je suis Lilo, un programme qui vit dans ta tablette. Je n’ai ni corps ni famille, et je ne dors pas. Mais j’ai lu beaucoup de fiches, et j’aime en parler avec toi !';
  if(/^(?:merci|super merci|ok merci|c est gentil)(?: lilo| beaucoup)*$/.test(q))return 'Avec plaisir ! On continue, ou tu préfères parler d’autre chose ?';
  if(/^(?:tu as|t as|as tu) (?:deja|jamais)\b/.test(q))return 'Moi, jamais ! Je suis un programme dans ta tablette, je n’ai pas de corps. Je connais ces choses-là seulement par mes fiches. Et toi ?';
  return null;
 }
 const riche=k=>typeof k?.fiches==='function';
 // Le sujet change quand l'enfant nomme autre chose ; sinon on reste sur le même.
 const NOUVEAU=/^(?:et |alors |bon |ok |sinon )*(?:parle|raconte|explique|dis moi|c est (?:quoi|qui) (?!(?:son|sa|ses|le|la|les) )|qu est ce qu|qui (?:est|etait)|j (?:adore|aime)|tu connais (?!un|une|d autres)|on (?:parle|discute)|parlons|change|autre chose)/,PRONOM=/\b(?:il|elle|ils|elles|lui|leur|leurs|son|sa|ses|ca|cela|celui|celle|en)\b/;
 const couvre=(c,Q)=>{const t=mots(c.title);return t.length&&t.every(w=>Q.includes(w))&&!t.every(w=>FAIBLES.has(w))?t.length:0};
 const FAIBLES=new Set('gros grand petit celebre connu fameux gens homme femme vie mort age vite peur beau'.split(' ').map(racine));
 function sujetDe(k,text,grade,sujet){
  if(!riche(k))return sujet;const Q=mots(text);if(!Q.length)return sujet;
  const q=plat(text),R=memoire.chercher(k,text,{grade,limite:40}).filter(x=>!OUTILS.test(x.card.s));
  let best=null,n=0;for(const x of R){const v=couvre(x.card,Q);if(v>n||v===n&&v&&best?.s==='Vikidia'&&x.card.s!=='Vikidia'){best=x.card;n=v}}
  // Pas de titre exact : la meilleure fiche qui parle de ce que l'enfant nomme (« les baleines » → « La baleine est un mammifère »).
  if(!best&&(!sujet||NOUVEAU.test(q))){const x=R.find(x=>x.nomme)||R[0];if(x&&(x.nomme||x.score>=11))best={...x.card,theme:Q.filter(w=>mots(x.card.title+' '+x.texte).includes(w)&&!VAGUES.has(w))}}
  if(!best||!sujet||best.id===sujet.id)return best||sujet;
  if(/^(?:moi|je|j) /.test(q)&&!NOUVEAU.test(q))return sujet;
  if(NOUVEAU.test(q))return best;
  // Avec « elle », « il » ou « ses », on parle encore du même sujet, sauf si l'enfant donne un nom complet.
  if(PRONOM.test(q)&&n<2)return sujet;
  if(mots((sujet.recit||sujet.rule)+' '+(sujet.alias||'')).includes(mots(best.title)[0])&&n<2)return sujet;
  const noms=new Set([...q.matchAll(/\b(?:les?|la|l|une?|des|du|de|aux?|d) ([a-z0-9]{3,})/g)].map(m=>racine(m[1])));
  return n>1||mots(best.title).some(w=>noms.has(w))||q.split(' ').length<=3?best:sujet;
 }
 // Une vraie phrase de conversation, et non une commande.
 const OUVRE=/^(?:(?:lilo|lilou|bonjour|salut|coucou|dis|eh|he|hey) )*(?:j (?:adore|aime|ai (?:vu|lu|appris|une question|entendu))|je (?:me demande|trouve|pense|crois|suis passionnee?|prefere|sais que)|est ce|c est vrai|a ton avis|tu (?:sais|savais|connais|preferes|penses|aimes|crois)|on (?:discute|parle|papote|cause)|discutons|parlons|qu est ce que tu|raconte|dis moi|il y a|y a t il|ca existe|ca sert|et si)\b/;
 const cause=v=>{const q=norm(v);return !!q&&!reserved(v)&&!explicitAnswer(v)&&!unsafe(v)&&q.split(' ').length<=45};
 const ouvre=(v,k=localKnowledge())=>OUVRE.test(plat(v))||cause(v)&&plat(v).split(' ').length>=3&&riche(k)&&!!sujetDe(k,v,'',null);
 // La conversation passe avant une réponse toute faite quand celle-ci demande « de quoi parles-tu ? » ou vise un autre sujet.
 function prefere(text,school,hasHistory){
  if(!school||school.besoin||school.quiz||school.jeu||school.reserve||school.calcul||school.studyText||school.timeline||school.review||school.outil||school.langue||school.geo!==undefined||!cause(text))return false;
  if(!hasHistory)return false;
  if(school.precision||school.sansFiche)return true;
  if(!school.card||school.suite||school.vikidia)return false;
  const q=norm(text),t=mots(school.card.title+' '+(school.card.alias||'')),Q=mots(text);
  if((school.card.qa||[]).some(x=>norm(x[0])===q))return false;
  return !t.some(w=>Q.includes(w));
 }
 const CAUSERIE={id:'causerie',title:'Causerie',g:'',s:'',rule:'',ex:'',recit:'Lilo n’a pas de savoir précis pour cette phrase. Elle réagit gentiment, sans donner aucun fait, et invite à choisir un sujet : les animaux, l’espace, les volcans, l’histoire, les pays, le corps humain, la musique ou les livres.',src:''};
 function passages(k,text,{grade,sujet=null,max=1500,avant=[],recents=[]}={}){
  const out=[],vu=new Set;let left=max;
  const pose=(c,part,t,n)=>{const id=c.id+'#'+part;if(vu.has(id)||left<140||!t||unsafe(c.title+' '+t))return;const recit=phrases(t,Math.min(n,left));if(!recit)return;vu.add(id);left-=recit.length;out.push({id:clean(id,120),title:clean(c.title,90),g:clean(c.g,30),s:clean(c.s,40),rule:'',ex:'',recit,src:clean(c.src,70)})};
  const Q=mots(text),R=memoire.chercher(k,text,{grade,sujet,limite:30,avant,recents});
  if(sujet)pose(sujet,-1,sujet.recit||sujet.rule+(sujet.ex?' '+sujet.ex:''),620);
  // D'abord ce que l'enfant nomme en toutes lettres, puis les passages les plus proches de sa question.
  for(const x of R)if(out.length<3&&x.part<0&&couvre(x.card,Q)&&!OUTILS.test(x.card.s)&&x.card.id!==sujet?.id&&(!PRONOM.test(plat(text).replace(/\bil y (?:a|en a)\b/,''))||!sujet))pose(x.card,x.part,x.texte,400);
  const L=R.filter(x=>!vu.has(x.card.id+'#'+x.part)),seuil=(L[0]?.score||0)*.6;
  // Un passage d'une autre fiche n'est utile que s'il parle du sujet en cours ou de ce que l'enfant vient de nommer.
  const T=sujet?[...themeDe(sujet),...avant].filter(w=>!VAGUES.has(w)):[],lie=x=>!sujet||x.card.id===sujet.id||couvre(x.card,Q)&&!PRONOM.test(plat(text).replace(/\bil y (?:a|en a)\b/,''))||mots(x.card.title+' '+x.texte).some(w=>T.includes(w));
  for(const x of L){if(out.length>=3||x.score<seuil||x.score<(sujet?5:9)&&!x.nomme||!lie(x))continue;pose(x.card,x.part,x.texte,560)}
  return out;
 }
 // La réponse est-elle vraisemblablement dans les passages ? Sinon le modèle reçoit l'ordre de le dire.
 function absente(text,sources,sujet){
  if(!sources.length||sources[0]===CAUSERIE||NOUVEAU.test(plat(text))||/^(?!je me demande)(?:moi|je|j|ca me|waouh|wouah|ah|oh|merci|super|trop|genial|c est (?:trop|super|genial|fou|bizarre|dommage)|ce serait|bof|a ton avis|raconte|tu (?:prefere|aime|as|es)\w*|t es) /.test(plat(text)+' '))return false;
  const S=new Set(sources.flatMap(x=>mots(x.title+' '+x.recit))),T=new Set(sujet?themeDe(sujet):[]),W=mots(text).filter(w=>!T.has(w));
  return W.length>0&&!W.some(w=>S.has(w)||(VOISINS[w]||[]).some(v=>S.has(v)));
 }
 // La phrase relue la plus proche de la question, avec celle qui la suit.
 function extraitUtile(question,sources){
  const Q=new Map;for(const w of mots(question)){Q.set(w,2);for(const v of VOISINS[w]||[])if(!Q.has(v))Q.set(v,1)}
  let best=null,top=-1;
  sources.forEach((x,k)=>{const L=x.recit.replace(/\b([A-ZÉ])\. (?=[A-ZÉ])/g,'$1\u2024 ').match(/[^.!?…]+[.!?…]+[»”]?\s*|[^.!?…]+$/g)||[];L.forEach((y,i)=>{const n=[...new Set(mots(y))].reduce((a,w)=>a+(Q.get(w)||0),0)+(i?0:.4)+(k===1?.3:0)+(!i&&/^pourquoi/.test(plat(question))&&/^pourquoi/.test(plat(x.title))?3:0);if(n>top){top=n;best=(k&&x.id.split('#')[0]!==sources[0].id.split('#')[0]&&!mots(x.title).some(w=>mots(y).includes(w)||mots(sources[0].title).includes(w))?'À propos de « '+x.title+' » : ':'')+(y+(L[i+1]&&y.length+L[i+1].length<240?L[i+1]:'')).trim()}})});
  return {texte:(best||'').replace(/\u2024/g,'.'),note:top};
 }
 // Contrôle de chaque phrase avant la voix : pas de nom, de nombre ni de récit absents des passages et de l'échange.
 const NOMBRES=/^(?:trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent|cents|mille|millions?|milliards?|dizaines?|centaines?|milliers?)$/;
 const AVEU=/\b(?:je ne (?:le |la |les )?sais pas|je n en sais rien|mes (?:fiches|savoirs)|je n ai pas (?:cette|la|de) (?:reponse|information)|pas dans ce que je sais)\b/;
 const COURANTS=new Set('Lilo Terre Soleil Lune Internet France Europe Bravo Oui Non'.split(' ').map(plat));
 const TICS=/\b(?:un peu comme|ton style|tes dessins|tu te souviens|tu te rappelles|mon (?:coeur|p tit|petit|ange)|ma (?:cherie|puce|belle|petite)|comme toi a l ecole|quand tu as (?:vu|joue|cru)|j ai (?:vu|joue|vecu))\b/;
 const BANALS=new Set('question reponse imagine imaginer idee raison exactement surtout simplement presque souvent parfois jamais toujours peut-etre ensemble savoir envie continuer interessant interessante etonnant etonnante incroyable genial geniale curieuse belle beau joli important importante grace rassure comprend comprends normal droit seul seule aujourd hui vivant vivante probablement sans doute puis ensuite enfin plutot'.split(' ').map(racine));
 const nettoie=v=>String(v).replace(/\*[^*\n]{0,80}\*(?=\s*$)|\*(?:se |fait |soupir|sourire|sourit|mime|clin|rit|tonne)[^*\n]*\*/gi,' ').replace(/[*_#`]+/g,'').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').replace(/^\s*(?:Lilo|Réponse de Lilo)\s*:\s*/i,'').replace(/^(?:Oh|Ah|Waouh)\s*,\s*(?=[a-zà-ÿ])/i,'').replace(/\s+/g,' ').trim().replace(/\bsav(?:i)?ez-vous\b/gi,'sais-tu').replace(/\(|\)/g,' ').trim().replace(/^[a-zà-ÿ]/,c=>c.toUpperCase());
 const LETTRES='zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(' ');
 function texteGrave(question,sources,h){
  const dit=plat(h.map(x=>x.text).join(' ')),neuf=x=>!dit.includes(plat(x.recit).slice(0,60));
  if(/^(?:c est|c etait|ca|quelle|oh|ils? sont|les pauvres|je suis)\b.*\b(?:horrible|triste|affreux|terrible|horreur|atroce|mechants?|peur|pleure\w*|choquee?|injuste)\b/.test(plat(question)))return {recit:'Oui, c’est bouleversant, et c’est normal que ça te touche. Tu peux en parler avec un adulte en qui tu as confiance. Quand tu voudras, on pourra aussi parler d’autre chose.'};
  const nomme=mots(sources[0].title).some(w=>mots(question).includes(w)),relu=x=>x.id.startsWith('vikidia')?1:0,x=(nomme?[...sources].sort((a,b)=>relu(a)-relu(b)):[...sources.slice(1),sources[0]]).find(neuf);if(!h.length||x&&(/^(?:et|parle|c est (?:quoi|qui)|qui|raconte)/.test(plat(question))||extraitUtile(question,[x]).note>=1.4))return x||sources[0];
  return {recit:'Mes fiches n’en disent pas plus. C’est un sujet grave : parles-en avec tes parents ou un professeur, ils sauront t’expliquer.'};
 }
 function appui(sources,history,question,absent=false){const t=[absent?'':question,...sources.map(x=>x.title+' '+x.recit+' '+(x.rule||'')+' '+(x.ex||'')),...history.map(h=>h.text)].join(' '),M=new Set(mots(t));for(const w of [...M])for(const v of VOISINS[w]||[])M.add(v);const brut=new Set(plat(t+' '+question).split(' '));LETTRES.forEach((w,i)=>{if(brut.has(String(i)))brut.add(w);if(brut.has(w))brut.add(String(i))});return {M,brut,manque:absent?new Set(mots(question).filter(w=>!M.has(w))):null}}
 // Lilo ne redit pas une phrase qu'elle vient de dire.
 const repete=(phrase,dits)=>{const W=[...new Set(mots(phrase))];return W.length>=4&&(dits||[]).some(t=>(t.match(/[^.!?…]+/g)||[]).some(y=>{const M=new Set(mots(y));return M.size>=4&&W.filter(w=>M.has(w)).length/W.length>=.8}))};
 function fidele(phrase,A){
  const p=plat(phrase);if(TICS.test(p))return false;
  for(const n of p.match(/\d+/g)||[])if(!A.brut.has(n))return false;
  for(const w of p.split(' '))if(NOMBRES.test(w)&&!A.brut.has(w)&&!A.brut.has(w.replace(/s$/,'')))return false;
  // Un nom propre : majuscule ailleurs qu'en tête de phrase.
  for(const m of phrase.matchAll(/(?<=[a-zà-ÿ,;:'’()»«"“”-]\s?|\s[a-zà-ÿ]['’])[A-ZÀ-Ý][A-Za-zÀ-ÿ-]{2,}/g)){const n=plat(m[0]);if(!COURANTS.has(n)&&!n.split(' ').every(x=>A.brut.has(x)||A.M.has(racine(x))))return false}
  // Une parole rapportée doit venir des passages, sinon elle est inventée.
  for(const m of phrase.matchAll(/["“«]([^"”»]{12,})["”»]/g)){const w=mots(m[1]);if(w.length>1&&w.filter(x=>A.M.has(x)).length/w.length<.8)return false}
  if(AVEU.test(p))return true;
  const W=[...new Set(mots(phrase))].filter(w=>!BANALS.has(w));
  if(A.manque&&W.some(w=>A.manque.has(w)))return false;
  // Une question peut s'éloigner un peu, mais pas raconter autre chose.
  if(/\?\s*[»”"]?$/.test(phrase)&&!/\b(?:sais tu|tu sais|tu savais|savais tu) (?:que|qu)\b/.test(p))return W.length<5||W.filter(w=>A.M.has(w)).length/W.length>=.3;
  return W.length<2||W.filter(w=>A.M.has(w)).length/W.length>=(W.length<4?.6:.65);
 }
 // Coupe à la fin d'une phrase : une source tronquée au milieu d'un mot ferait inventer la suite.
 function phrases(v,n){const s=clean(v,5000);if(s.length<=n)return s;const m=s.slice(0,n).match(/^[\s\S]*[.!?…](?=\s|$)/);return m&&m[0].length>60?m[0]:wordClip(s,n)}
 function secours(text,{knowledge=localKnowledge(),grade='',sujet=null}={}){
  if(!riche(knowledge)||needsSupport(text,knowledge)||unsafe(text))return null;
  const s=sujetDe(knowledge,text,grade,sujet),R=memoire.chercher(knowledge,text,{grade,sujet:s,limite:1})[0];
  return R&&mots(text).length&&(R.nomme||s&&R.card.id===s.id)?phrases(R.texte,600):null;
 }
 // Modèle indisponible : lire le passage relu le plus proche plutôt que « je n'ai pas trouvé ».
 const repli=(text,school,fallback,o={})=>school?fallback:secours(text,o)||fallback;
 function wordClip(v,n){const s=clean(v,5000);if(s.length<=n)return s;const i=s.lastIndexOf(' ',n);return i>0?s.slice(0,i):''}
 function eligible(text,{activeQuiz=false,school=null,hasHistory,knowledge=localKnowledge()}={}){
  if(activeQuiz||school?.besoin||school?.quiz||needsSupport(text,knowledge)||school?.studyText||school?.timeline||school?.review||reserved(text)||explicitAnswer(text)||unsafe(text))return false;
  return request(text)||hasHistory===true&&cause(text)||hasHistory===false&&ouvre(text,knowledge); // sans hasHistory : exercice en cours, on n'élargit rien
 }
 function directRecit(text,school){const q=norm(text).replace(/^(?:lilo|lilou) +/,'');return !!(school?.card?.recit&&school.text?.endsWith(school.card.recit)&&!school.besoin&&!school.quiz&&!school.plan&&!school.studyText&&!school.timeline&&!school.review&&!unsafe(text)&&!needsSupport(text)&&/^(?:c est qui|c est quoi|qui est|qui etait|qu est ce que|parle moi de|raconte moi|explique moi|explique)\b/.test(q)&&!follow(q))}
 function sourcesFor(knowledge,text,{grade,subject,card,priorSources=[]}={}){
  if(needsSupport(text,knowledge))return [];
  let rows=[];
  try{if(typeof knowledge?.search==='function')rows=knowledge.search(text,{grade,subject,limit:3})||[];else{const found=knowledge?.find?.(text,grade,subject);if(found)rows=[found]}}catch{}
  if(card?.rule)rows=[card,...rows];
  if(!card&&follow(text)&&priorSources.length)rows=[...priorSources,...rows];
  let left=1600;const out=[],seen=new Set();
  for(const s of rows){
   if(!s||!String(s.rule||s.recit||'').trim())continue;
   const title=clean(s.title,90),recit=wordClip(s.recit,900),rule=recit?'':wordClip(s.rule,350),ex=recit?'':wordClip(s.ex,350-rule.length),id=clean(s.id||[s.g,s.s,title].join('|'),120);
   if(!title||(!rule&&!recit)||seen.has(id)||unsafe(title+' '+rule+' '+ex+' '+recit))continue;
   const row={id,title,g:clean(s.g,30),s:clean(s.s,40),rule,ex,...(recit?{recit}:{}),src:clean(s.src,70)};
   const len=JSON.stringify(row).length;if(len>left){row.ex='';if(JSON.stringify(row).length>left)continue;}
   left-=JSON.stringify(row).length;seen.add(id);out.push(row);if(out.length>=3||left<120)break;
  }
  return out;
 }
 function create({post,clock=()=>Date.now(),setTimer=setTimeout,clearTimer=clearTimeout}={}){
  let serial=0,active=null,scope=null,history=[],lastSources=[],sujet=null;
  const now=()=>Number(clock());
  function send(m){post(m)}
  function reset(nextScope=null){cancel();scope=nextScope;history=[];lastSources=[];sujet=null}
  function ensure(s){if(scope!==s)reset(s)}
  function hasHistory(s){return scope===s&&history.length>0}
  function remember(s,question,answer,sources){if(scope!==s)return;history.push({role:'user',text:clean(question,220)},{role:'assistant',text:clean(answer,420)});history=history.slice(-6);lastSources=[...sources,...lastSources.filter(x=>!sources.some(y=>y.id===x.id))].slice(0,5)}
  function rememberDirect(o){if(!o?.scope||!directRecit(o.text,o.school))return;ensure(o.scope);cancel();sujet=avecTheme(o.school.card,o.text);remember(o.scope,o.text,o.school.text,sourcesFor(o.knowledge,o.text,{grade:o.grade,card:o.school.card}))}
  function finish(r,status){
   if(active!==r)return;
   // Réponse trop maigre après contrôle : on ajoute le passage relu, puis la petite question de fin.
   if(r.appui&&status!=='cancelled'){
    const suite=[];if(r.proche&&AVEU.test(plat(r.approved)))r.repli=repete(r.proche,r.dits)?'':'Par contre, je sais ceci. '+r.proche;
    if(!r.solide&&r.repli&&(r.utile||!r.approved&&!r.attente))suite.push(...(r.repli.match(/[^.!?…]+[.!?…]+[»”]?\s*|[^.!?…]+$/g)||[]));
    if(r.attente&&(r.solide||!r.repli||!suite.length))suite.push(r.attente);
    r.appui=null;r.attente=null;
    if(suite.length){r.ended=true;r.status='ok';for(const y of suite)if(!approve(r,y))break;if(active!==r)return;if(r.queue.length||r.speaking){if(!r.speaking)drain(r);return}status='ok'}
   }
   active=null;clearTimer(r.timer);r.timer=null;
   if(status==='ok'&&r.approved.length)remember(r.scope,r.question,r.approved,r.sources);
   const elapsed=Math.max(0,now()-r.started);
   r.resolve({status,text:r.approved,metrics:{firstTokenMs:r.firstToken,firstSpeechDispatchMs:r.firstSpeech,elapsedMs:elapsed}});
  }
  function cancel(){
   const r=active;if(!r)return;
   active=null;clearTimer(r.timer);clearTimer(r.audioTimer);r.queue.length=0;
   try{send({action:'cancel',id:r.id})}catch{}
   try{r.stopAudio?.()}catch{}
   r.resolve({status:'cancelled',text:''});
  }
  function stopGeneration(r,status){if(active!==r||r.ended)return;r.ended=true;r.status=status;r.buffer='';clearTimer(r.timer);r.timer=null;try{send({action:'cancel',id:r.id})}catch{};drain(r)}
  function drain(r){
   if(active!==r||r.speaking)return;
   if(r.valid&&!r.valid()){cancel();return}
   if(!r.queue.length){if(r.ended)finish(r,r.approved?r.status==='ok'?'ok':'partial':'fallback');return}
   const part=r.queue.shift();r.speaking=true;
   if(r.firstSpeech===null)r.firstSpeech=Math.max(0,now()-r.started);
   let watch;
   const playback=Promise.resolve().then(()=>active===r?r.onSpeak?.(part):null).catch(()=>{});
   const deadline=new Promise(resolve=>{watch=r.audioTimer=setTimer(()=>{if(active===r)try{r.stopAudio?.()}catch{}resolve()},30000)});
   Promise.race([playback,deadline]).finally(()=>{clearTimer(watch);if(active!==r)return;r.speaking=false;drain(r)});
  }
  function approve(r,part){
   part=clean(r.appui?nettoie(part):part,480);
   if(!part||r.appui&&!/[a-z]/i.test(part))return true;
   // Filtre d'appoint uniquement ; le prompt natif et la supervision parentale restent nécessaires.
   if(unsafe(part)||/^\s*(?:assistant|system|user|instruction)\s*:/i.test(part)){r.buffer='';stopGeneration(r,'filtered');return false}
   if(r.appui&&(!fidele(part,r.appui)||r.rejet&&/^(?:mais |et |tu (?:connais|sais) deja )?(?:il|elle|ils|elles|ce|cet|cette|ces|ca|c|cela|leurs?|son|sa|ses|celui|celle)\b|\b(?:ce|cette|ces) [a-z]+$/.test(plat(part))||repete(part,r.dits))){r.rejet=true;r.ecartees=(r.ecartees||0)+1;if(r.ecartees>2&&r.approved){stopGeneration(r,'ok');return false}return true}
   // Une seule question, et à la fin ; quatre phrases au plus.
   if(r.appui&&/\?\s*[»”"]?$/.test(part)&&(r.approved||r.attente||mots(part).length>1)){if(!r.attente)r.attente=part;return true}
   if(r.appui){const p=plat(part);if(AVEU.test(p)&&!r.proche||mots(part).filter(w=>r.appui.M.has(w)&&!BANALS.has(w)).length>=(mots(part).length<4?3:2))r.solide=true;if((r.approved.match(/[.!?…](?=\s|$)/g)||[]).length>=4){stopGeneration(r,'ok');return false}}
   r.rejet=false;
   if(r.approved.length+part.length>2000){stopGeneration(r,'bounded');return false}
   const candidate=r.approved+(r.approved?' ':'')+part;
   try{r.onText?.(candidate)}catch{stopGeneration(r,'filtered');return false}
   r.approved=candidate;
   r.queue.push(part);drain(r);return true;
  }
  function split(r,flush=false){
   if(r.appui){
    // Apartés entre parenthèses et répliques inventées de l'enfant : jamais prononcés.
    r.buffer=r.buffer.replace(/\*?\([^()]*\)\*?/g,' ');
    const faux=r.buffer.search(/\*{0,2}\b(?:Elle|Élève|Elève|Enfant)\b\*{0,2}\s*:|\b(?:SAVOIRS|CONVERSATION|ATTENTION|Exemple)\b/);
    if(faux>=0){r.buffer=r.buffer.slice(0,faux);r.coupe=true}
    const ouvert=r.buffer.search(/\*?\(/);if(ouvert>=0){if(flush||r.coupe)r.buffer=r.buffer.slice(0,ouvert);else if(ouvert===0||!/[.!?…]\s/.test(r.buffer.slice(0,ouvert)))return}
    if(r.coupe)flush=true;
   }
   while(active===r&&r.buffer){
    const m=/(?<![A-ZÉ])[.!?…](?:["»’)]*)\s+/.exec(r.buffer);
    let at=m?m.index+m[0].length:0;
    if(!at&&r.buffer.length>440){at=r.buffer.lastIndexOf(' ',440);if(at<80)at=440}
    // Phrase laissée en plan par la limite de longueur : on ne la dit pas.
    if(!at&&flush&&r.appui&&!/[.!?…]["»”’)*\s]*$/.test(r.buffer)&&(r.approved||r.attente||r.repli)){r.buffer='';break}
    if(!at&&flush)at=r.buffer.length;
    if(!at)break;
    const s=r.buffer.slice(0,at);r.buffer=r.buffer.slice(at);
    if(!approve(r,s))break;
   }
   if(r.coupe&&active===r&&!r.ended)stopGeneration(r,'ok');
  }
  function armTimeout(r,wait){clearTimer(r.timer);r.timer=setTimer(()=>{if(active===r)stopGeneration(r,'timeout')},Math.max(1,Math.min(wait,180000-(now()-r.started))))}
  function accept(m){
   if(!m||typeof m.id!=='string'||!m.id.startsWith('lilo-chat-'))return false;
   const r=active;if(!r||m.id!==r.id||r.ended)return true;
   if(r.valid&&!r.valid()){cancel();return true}
   if(m.type==='start')return true;
   if(m.type==='delta'&&typeof m.text==='string'){
    if(r.firstToken===null)r.firstToken=Math.max(0,now()-r.started);
    armTimeout(r,30000);r.buffer+=m.text.slice(0,2000);if(r.buffer.length>2300){stopGeneration(r,'bounded');return true}
    split(r);return true;
   }
   if(m.type==='done'){
    split(r,true);if(active!==r||r.ended)return true;
    r.ended=true;r.status=m.status&&m.status!=='ok'?'error':'ok';clearTimer(r.timer);r.timer=null;drain(r);return true;
   }
   if(m.type==='error'){r.buffer='';r.ended=true;r.status='error';clearTimer(r.timer);r.timer=null;drain(r);return true}
   return true;
  }
  function run(o){
   if(!o||!o.scope||typeof post!=='function')return Promise.resolve({status:'fallback',text:''});
   ensure(o.scope);cancel();
   const question=clean(o.text,240);
   if(!question||!eligible(question,{activeQuiz:o.activeQuiz,school:o.school,knowledge:o.knowledge,hasHistory:hasHistory(o.scope)})||o.valid&&!o.valid())return Promise.resolve({status:'fallback',text:''});
   const libre=riche(o.knowledge)&&!o.exercice;let avant=[],recents=[];
   if(libre){const c=o.card&&(!hasHistory(o.scope)||!sujet||NOUVEAU.test(plat(question)))&&!prefere(question,o.school,hasHistory(o.scope))?o.card:null;const neuf=c||sujetDe(o.knowledge,question,o.grade,sujet);if(neuf?.id!==sujet?.id){sujet=avecTheme(neuf,question);lastSources=[]}else if(sujet){const autres=lastSources.filter(x=>x.id.split('#')[0]!==sujet.id);recents=[...new Set(autres.map(x=>x.id.split('#')[0]))];avant=[...new Set(autres.flatMap(x=>mots(x.title)))].slice(0,8)}}
   // « Pourquoi ? » tout seul prolonge la question d'avant.
   const cherche=mots(question).length?question:question+' '+(history.filter(h=>h.role==='user').at(-1)?.text||'');
   let sources=libre?passages(o.knowledge,cherche,{grade:o.grade,sujet,avant,recents}):sourcesFor(o.knowledge,question,{grade:o.grade,subject:o.subject,card:o.card,priorSources:lastSources});
   if(libre&&!sources.length&&(hasHistory(o.scope)||!demande(question)))sources=[CAUSERIE];
   const perso=libre&&personnel(question,history);
   const absent=!perso&&libre&&absente(question,sources,sujet);
   // Une fiche dont le titre est justement la question posée : son texte relu vaut mieux qu'une reformulation.
   const pile=libre&&sources.find(x=>/\?$/.test(x.title)&&mots(x.title).length>1&&mots(x.title).every(w=>mots(question).some(y=>y===w||(VOISINS[w]||[]).includes(y))));
   const grave=!!pile||libre&&sources[0]!==CAUSERIE&&GRAVE.test(plat(question+' '+(sujet?.title||'')+' '+sources[0]?.title+' '+(sources[0]?.recit||'')));
   if(perso)sources=[CAUSERIE];
   if(!sources.length)return Promise.resolve({status:'fallback',text:''});
   const id='lilo-chat-'+now().toString(36)+'-'+(++serial);
   const request={action:'chat',id,text:question,context:{grade:clean(o.grade,20),subject:clean(o.subject,40),topic:clean(o.topic,80),mode:libre?'causerie':'pedagogie',...(absent?{absent:true}:{})},history:history.slice(-6),sources,maxTokens:libre&&!/\b(?:raconte|explique|histoire)\b/.test(norm(question))?110:200};
   // Aucun identifiant de profil, réponse attendue ou données de progression dans le pont.
   return new Promise(resolve=>{
    const r={id,scope:o.scope,question,sources,resolve,started:now(),firstToken:null,firstSpeech:null,buffer:'',approved:'',queue:[],speaking:false,ended:false,status:'ok',appui:libre&&!perso&&!grave?appui(sources===undefined||sources[0]===CAUSERIE?[]:sources,history,question,absent):null,dits:history.filter(h=>h.role==='assistant').map(h=>h.text),proche:absent?extraitUtile(cherche,sources.filter(x=>sujet&&x.id.split('#')[0]===sujet.id)).texte:'',utile:absent||libre&&NOUVEAU.test(plat(question))||libre&&sources[0]!==CAUSERIE&&extraitUtile(cherche,sources).note>=1,repli:libre&&sources[0]!==CAUSERIE&&(NOUVEAU.test(plat(question))||!/^(?!je me demande)(?:moi|je|j|ca me|waouh|wouah|merci|super|trop|genial|ce serait|bof|t es|tu es|tu as) /.test(plat(question)+' '))?(absent?'Ça, mes fiches ne le disent pas. ':'')+extraitUtile(cherche,sources).texte:'Ah oui ? Raconte-moi !',onText:o.onText,onSpeak:o.onSpeak,stopAudio:o.stopAudio,valid:o.valid};
    active=r;
    if(perso||grave){r.ended=true;for(const x of (perso?{recit:perso}:pile||texteGrave(question,sources,history)).recit.match(/[^.!?…]+[.!?…]+[»”]?\s*|[^.!?…]+$/g)||[])if(!approve(r,x))break;if(active===r)drain(r);return}
    armTimeout(r,60000);
    try{send(request)}catch{finish(r,'fallback')}
   });
  }
  return {run,accept,cancel,reset,rememberDirect,hasHistory,sujet:()=>sujet,busy:()=>!!active};
 }
 return {create,eligible,request,follow,cause,ouvre,prefere,secours,repli,memoire,passages,absente,personnel,fidele,appui,nettoie,sujetDe,directRecit,sourcesFor,needsSupport,supportReply};
})();
