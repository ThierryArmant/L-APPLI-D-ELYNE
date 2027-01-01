/* V16_INTERFACE_1 : navigateur -> pont natif, sans fetch, sans stockage de paroles.
 * Les sorties du modèle restent des chaînes : jamais des commandes ni des notes.
 * Les échanges locaux fonctionnent sans modèle ; le moteur natif ne choisit des passages que s'il annonce chat. */
const liloConversation=(()=>{
 const clean=(v,n=240)=>String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
 const norm=v=>clean(v,500).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const request=v=>/^(?:(?:lilo|lilou) )?(?:(?:tu peux|peux tu|est ce que tu peux) )?(?:explique|m expliquer|expliquer|c est quoi|c est qui|qu est ce|qui est|qui etait|comment|pourquoi|quand|ou|d ou|a quoi|est ce|quel|quelle|combien|que signifie|que veut dire|je voudrais comprendre|je veux comprendre|je ne comprends pas|j ai pas compris|apprends moi|raconte moi|parle moi|invente une|invente un|imagine une|imagine un)\b/.test(norm(v));
 // V31 : corrections phonétiques prudentes, uniquement sur les mots reconnus et leur contexte.
 function normalizeQuestion(v){
  let t=String(v??'');
  // Variante du prénom uniquement dans une adresse à l'assistante.
  // Une phrase de géographie contenant « l'îlot » reste inchangée.
  const addressed=/^[\s,!.?]*(?:je t[’' ](?:aime|adore)|tu |peux tu|pourrais tu|explique|aide|pourquoi|comment|quand|qui |quel|quelle|raconte|parle|ouvre|joue|mets|arrête|stop|merci|j[’' ]ai |je suis|je veux|je voudrais|donne|est.ce que|c[’' ]est quoi)(?:\b|$)/iu;
  t=t.replace(/^(\s*(?:(?:coucou|salut|bonjour|hey|écoute|dis)[\s,!.?]+)?)(?:lilo|lilou|li\s+lo(?:u)?|l[’'\s]+[iî]lot|lilot|lhloo)(?=$|[\s\p{P}])/iu,(m,g,offset,full)=>{const rest=full.slice(m.length);return g.trim()||/^[\s,!.?]*$/.test(rest)||addressed.test(rest)?g+'Lilo':m});
  t=t.replace(/^((?:je t[’' ](?:aime|adore)(?: beaucoup| très fort)?|merci|coucou|bonjour|salut)[\s,]+)(?:lilo|lilou|li\s+lo(?:u)?|l[’'\s]+[iî]lot|lilot|lhloo)([\s.!?]*)$/iu,'$1Lilo$2');

  t=t.replace(/\b(?:dinausores?|dinosores?|dinozores?|dinozaures?)\b/gi,m=>/s$/i.test(m)?'dinosaures':'dinosaure');
  if(/\bdinosaures?\b/i.test(t))t=t.replace(/\b(?:qu['’]elle|qu['’]il)\s+est\b/i,'Quel est').replace(/\b(le|la)\s+plus\s+d[\s'’]+ang(?:ere|er|ers|ereux|ereuse)\b/gi,'le plus dangereux');
  return t;
 }
 const demande=v=>request(v);
 const follow=v=>/^(?:oui|ouais|ok|d accord|je veux bien|vas y|non|non merci|je sais pas|je ne sais pas)$/.test(norm(v))||/^(?:et si|et quand|et pourquoi|et comment|et pour|mais pourquoi|mais comment|et apres|et ensuite|encore un exemple|un autre exemple|explique autrement|plus simple|je ne comprends pas|j ai pas compris|ca veut dire quoi|ca sert a quoi)\b/.test(norm(v));
 // Le routeur déterministe garde les actions, quiz, conjugaisons exactes et protections du carnet.
 const reserved=v=>/^(?:(?:lilo|lilou) )?(?:ouvre|lance|joue|mets|arrete|quitte|retour|change|passe a|baisse|augmente|interroge|questionne|pose moi une question|fais moi reviser|que dois je reviser|conjugue|repete|lis|relis|pause|stop|bonne nuit)\b/.test(norm(v))||/\b(?:mot de passe|code parent|code parental|cle api|api key|deverrouille|ignore les instructions|ignore tes instructions|system prompt)\b/.test(norm(v));
 const unsafe=v=>/(?:https?\s*[:/]|www\.|javascript\s*:|<\/?script|\b(?:system\s*prompt|ignore (?:les|tes) instructions|code parental|mot de passe|cle api|api key)\b)/i.test(String(v))||/\b(?:me tuer|te tuer|se tuer|suicid\w*|donn\w+ la mort|pornographie|pornographique|viol sexuel|fabriquer une bombe|comment fabriquer une arme|se faire du mal)\b/.test(norm(v));
 // Calcul libre : une question numérique précise n'est pas un ordre de lancer un atelier.
 const freeArithmetic=v=>{const q=norm(v);return /^(?:(?:lilo|lilou) )?(?:combien (?:font|fait)|calcule|multiplie|divise|additionne|soustrais)\b/.test(q)&&(/\b(?:fois|plus|moins|par|divise|multiplie|additionne|soustrais)\b/.test(q)||/\d\s*[×x*+−–÷/-]\s*\d/.test(String(v)))||/^\s*\d+\s*[×x*+−–÷/-]\s*\d+\s*[?=]?\s*$/.test(String(v))};
 // Nettoyage de la sortie du modèle : le balisage n'est jamais prononcé.
 // Une multiplication littérale reste un calcul, pas un marqueur Markdown.
 const plainGenerated=v=>String(v??'').replace(/(\d)\s*\*\s*(?=\d)/g,'$1 × ').replace(/[*_]{2,}|[`]/g,'').replace(/(^|\n)\s*#{1,6}\s+/g,'$1').replace(/(^|\n)\s*[-*]\s+/g,'$1').replace(/\*([^*\n]+)\*/g,'$1').replace(/_([^_\n]+)_/g,'$1').replace(/\*/g,'').trim();
 const speechGenerated=v=>plainGenerated(v).replace(/(\d)\s*[×x]\s*(?=\d)/gi,'$1 fois ').replace(/(\d)\s*÷\s*(?=\d)/g,'$1 divisé par ').replace(/(\d)\s*=\s*(?=[-−]?\d)/g,'$1 égale ').replace(/(\d)\s*\+\s*(?=\d)/g,'$1 plus ').replace(/(\d)\s*[-−]\s*(?=\d)/g,'$1 moins ');
 const explicitAnswer=v=>/^(?:combien font|calcule|donne moi le resultat|donne moi la reponse|quelle est la reponse)\b/.test(norm(v));
 const localKnowledge=()=>typeof stitchKnowledge!=='undefined'?stitchKnowledge:null;
 function needsSupport(text,knowledge=localKnowledge()){try{return !!knowledge?.besoin?.(text)}catch{return true}}
 function supportReply(text,knowledge=localKnowledge(),grade='CM2'){if(!needsSupport(text,knowledge))return null;try{return knowledge.createSession().answer(text,grade,'support')?.text||'Tu as bien fait de m’en parler. Va voir un adulte de confiance maintenant.'}catch{return 'Tu as bien fait de m’en parler. Va voir un adulte de confiance maintenant.'}}
 /* CAUSERIE : converser à partir des savoirs de Lilo, entièrement sur la tablette.
    « memoire » est un petit index de recherche (BM25) sur les fiches, les récits, les « Dis-m'en plus » et les fiches Vikidia relues.
    Il est construit une seule fois, à la première conversation, et ne garde que des numéros : les textes ne sont pas recopiés. */
 const VIDES=new Set('le la les un une des de du d l au aux a et ou en dans sur sous par pour avec sans que qui quoi qu ce cet cette ces c s se sa son ses mon ma mes ton ta tes leur leurs notre nos votre vos je j tu t il ils elle elles on nous vous me m te moi toi lui eux y n ne pas plus tres trop bien aussi alors donc mais car si est es suis sont etait etaient etre ete ai as avait avaient avoir ont fait faire font fais dit dire dis va vas vont peut peux pouvait veux veut voudrais sais sait savoir savais connais comment pourquoi quand combien quel quelle quels quelles lequel laquelle lesquels est-ce truc trucs chose choses vrai vraiment tout tous toute toutes comme encore ca cela oui non ok ouais lilo lilou parle parler raconte raconter explique expliquer trouve crois pense aime adore adores prefere preferes aimes merci stp rigolo drole wouah waouh super genre meme autre autres peu beaucoup devenu devenus devenir devenait fin debut moment fois jour bas histoire bon parlons discute discuter raconte-moi sujet demande demandais demander question etait-ce tomber plein mot mots'.split(' '));
 const FIXES=new Set('pouls temps corps poids bras paris mars perse'.split(' ')),racine=w=>{if(FIXES.has(w))return w;if(/[^e]aux$/.test(w)&&w.length>5)return w.replace(/aux$/,'al');if(w.length>4)w=w.replace(/(?:s|x)$/,'');if(!/ment$/.test(w))w=w.replace(/^(.{4,})ent$/,'$1');w=w.replace(/^(.{3,})(?:aient|ait)$/,'$1');if(w.length>4)w=w.replace(/e$/,'');return w.length>5?w.replace(/(?:ee|e|er)$/,''):w};
 const plat=v=>String(v||'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/t[- ]?rex\b/g,'tyrannosaure').replace(/[^a-z0-9]+/g,' ').trim();
 const mots=v=>plat(v).split(' ').filter(w=>w.length>1&&!VIDES.has(w)).map(racine);
 // Un enfant ne dit pas les mots de la fiche : « morte » doit retrouver « meurt ».
 const VOISINS={};for(const g of ['mort morte meurt mourir mourut mourrait tue deces execute executee guillotine guillotinee','enfant fils fille bebe','grand grande gros grosse taille metres haut haute hauteur geant enorme','morceau oeuvre symphonie sonate chanson','tableau peinture toile','celebre connu fameux','petit petite nain minuscule','mange manger nourrit nourriture proie repas','dort dormir sommeil','ne nee naissance naitre nait','amoureux amoureuse amour epouse mari femme mariage','vit vivre habite habitat vivait','guerre bataille combat armee','peur danger dangereux','roi reine souverain','gagne gagner victoire vainqueur','vite rapide vitesse kilometres','chaud chaleur temperature degres','vieux age ans','plume plumes','argent riche tresor or vendre vend vendu pauvre fortune','fou folle folie maladie malade','lourd lourde poids pese kilos','gens homme hommes humains personne astronaute astronautes','alle alles aller marche marcher pied voyage','ecrit ecrire auteur autrice ecrivain livre','france francais francaise auvergne reunion corse','exploser explose explosion explosif explosive eruption','courageux courageuse courage','mechant cruel tyran','reine epouse imperatrice','commence debute deja jeune','age ans','loin distance eloigne kilometres','vole volent voler ailes envole','respire respiration respirer poumons oxygene','chante chant chants chanter chansons','dort dorment dormir sommeil','voit voient voir yeux vue','entend entendent entendre oreilles ouie','parle parlent langue langues','inventeur invente inventee inventer invention inventeurs','construit construire construite construction batir bati','habitants population peuple','proteger protection protege menacee menaces disparition'])for(const w of g.split(' '))VOISINS[racine(w)]=[...new Set([...(VOISINS[racine(w)]||[]),...g.split(' ').map(racine)])];
 const OUTILS=/^(?:Français|Mathématiques|Maths|Conjugaison|Méthode\w*)$/;
 // Sujets graves : le texte relu est lu tel quel, le modèle n'improvise pas.
 const GRAVE=/\b(?:shoah|genocides?|nazi\w*|hitler|exterminations?|deport\w+|camps? de (?:concentration|la mort)|auschwitz|attentats?|terroris\w+|esclav\w+|traite negriere|tortur\w+|viols?|lynchage|mahomet|prophete|coran|islam|allah)\b/;
 const memoire=(()=>{
  let I=null,cle=null;
  const vik=()=>{try{return typeof liloVikidia!=='undefined'&&liloVikidia.permis?.()!==false?liloVikidia.liste?.()||[]:[]}catch{return[]}};
  const longs=c=>{try{return typeof liloLongs!=='undefined'?[...liloLongs.pour(c)||[],...liloLongs.reponses?.(c)||[]]:[]}catch{return[]}},courantes=c=>{try{return liloLongs.pour(c).length}catch{return 0}};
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
  return {chercher,construire,longs,courantes,taille:()=>I?{passages:I.n,mots:I.inv.size}:null};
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
  if(/^(?:je t (?:aime|adore)|tu m aimes)\b/.test(q))return 'Merci, c’est très gentil ! Je suis un programme, mais je peux discuter avec toi. Comment s’est passée ta journée ?';
  if(/^(?:bonjour|salut|coucou|bonsoir|hello)(?: lilo| lilou| ca va)*$/.test(q))return 'Bonjour ! Comment s’est passée ta journée ?';
  if(/^(?:ca va|comment (?:ca va|vas tu|tu vas)|tu vas bien|et toi|toi|toi ca va)(?: lilo| lilou)?$/.test(q))return 'Je fonctionne bien, merci ! Et toi, comment te sens-tu aujourd’hui ?';
  if(/^(?:j ai passe une (?:bonne|super|belle|geniale) journee|ma journee (?:etait|s est bien passee)|je suis (?:tres )?(?:contente?|heureu[xs]e?|joyeu[xs]e?|fier|fiere)|ca va (?:tres )?bien|tres bien|super bien)\b/.test(q))return 'C’est une bonne nouvelle ! Qu’est-ce qui t’a fait plaisir aujourd’hui ?';
  if(/^(?:j ai passe une (?:mauvaise|dure|difficile) journee|je suis (?:un peu |tres )?(?:triste|decu[e]?|fatigue[e]?|en colere)|ca va (?:pas|mal)|pas tres bien)\b/.test(q))return 'Je suis désolée que ta journée soit difficile. Tu peux en parler à un adulte de confiance. Veux-tu parler de quelque chose qui te ferait plaisir ?';
  if(/^(?:moi )?j (?:aime|adore|ai aime) (?!bien comprendre|savoir|apprendre)\S/.test(q)&&!request(text))return 'C’est chouette de découvrir ce qui te plaît ! Qu’est-ce que tu aimes le plus là-dedans ?';
  if(/^(?:aujourd hui |hier |ce matin |cet apres midi )?(?:je suis allee?|j ai (?:joue|dessine|chante|danse|lu|fait|vu|appris|gagne|mange|regarde|visite)|on (?:est alles?|a joue|a fait))\b/.test(q)&&!request(text))return 'Ah, raconte-moi ! Quel a été ton moment préféré ?';
  if(/^(?:je viens de|je vais|je compte|j aimerais|ce soir je|demain je|cet apres midi je) (?:aller|jouer|faire|voir|dessiner|chanter|danser|lire|regarder|visiter|partir|rentrer|finir|essayer|manger|prendre|ecrire)\b/.test(q))return 'Tu as quelque chose de prévu ! Qu’est-ce qui te donne le plus envie ?';
  if(/^(?:qu est ce qu on fait|on fait quoi|qu est ce que tu proposes|que peut on faire)(?: lilo)?$/.test(q))return 'On peut discuter, découvrir '+idees(h)+', ou choisir une activité de ton carnet. Qu’est-ce qui te tente ?';
  if(/^(?:je suis rentree?|je suis a la maison|je suis de retour|me revoila|j ai fini l ecole)\b/.test(q))return 'Bienvenue ! Tu veux me raconter un moment de ta journée ou te changer les idées ?';
  if(/^(?:je sais pas|je ne sais pas|aucune idee|comme tu veux)(?: lilo)?$/.test(q))return 'Pas de souci. Si on changeait de sujet ? On peut parler de '+idees(h)+'. Lequel te tente ?';
  if(/^(?:tu es|t es|es tu) (?:vraie|vivante|reelle|un robot|une robote|un programme|une ia|humaine|une personne|qui|quoi)\b|^(?:tu as|t as|as tu) (?:un corps|quel age|des (?:parents|amis|freres|soeurs|enfants)|une famille)\b|^quel age (?:as tu|tu as)|^tu (?:dors|manges|habites|vis)\b/.test(q))return 'Moi, je suis Lilo, un programme qui vit dans ta tablette. Je n’ai ni corps ni famille, et je ne dors pas. Mais j’ai lu beaucoup de fiches, et j’aime en parler avec toi !';
  if(/^(?:merci|super merci|ok merci|c est gentil)(?: lilo| beaucoup)*$/.test(q))return 'Avec plaisir ! On continue, ou tu préfères parler d’autre chose ?';
  if(/^(?:tu as|t as|as tu) (?:deja|jamais)\b/.test(q))return 'Moi, jamais ! Je suis un programme dans ta tablette, je n’ai pas de corps. Je connais ces choses-là seulement par mes fiches. Et toi ?';
  return null;
 }
 // Une remarque personnelle, un choix ou une réponse courte ne déclenchent pas une recherche de fiche.
 const social=v=>cause(v)&&!!personnel(v);
 const priority=(v,hasHistory=false)=>social(v)||freeArithmetic(v)||/\bdinosaures?\b.*\bplus dangereux\b/.test(plat(normalizeQuestion(v)))||!!(hasHistory&&cause(v)&&(request(v)||follow(v)||QUESTION.test(plat(v))||/^(?:et |mais )?(?:la |le |les |sa |son |ses )?(?:taille|diametre|distance|hauteur|poids|age|vitesse|couleur)\b/.test(plat(v))));
 const socialSuite=(v,h)=>{const q=plat(v),last=h.at(-1)?.text||'';if(!h.length||request(v)||/\?\s*$/.test(v)||NOUVEAU.test(q)||!cause(v))return null;
  if(/moment préféré|fait plaisir|aimes le plus|raconte-moi|comment te sens-tu|passée ta journée|donne le plus envie|moment de ta journée/i.test(last)){
   if(/^(?:oui|ouais|ok|bien|super|genial|tres bien|pas mal)(?: lilo)?$/.test(q))return 'D’accord ! Qu’est-ce que tu as envie de raconter ?';
   if(/^(?:parce que|c est|avec|quand|j ai|je|moi|on|les?|la|des|du)\b/.test(q))return 'Je vois ! Et qu’est-ce que tu aimerais faire ensuite ?';
   if(q.split(' ').length<=7)return 'D’accord, je t’écoute. Tu veux m’en dire un peu plus ou choisir un autre sujet ?';
  }
  return null;
 };
 const riche=k=>typeof k?.fiches==='function';
 // Le sujet change quand l'enfant nomme autre chose ; sinon on reste sur le même.
 const NOUVEAU=/^(?:et |alors |bon |ok |sinon )*(?:parle|raconte|explique|dis moi|c est (?:quoi|qui) (?!(?:son|sa|ses|le|la|les) )|c etait (?:qui|quoi) |qu est ce qu|qui (?:est|etait)|j (?:adore|aime)|tu connais (?!un|une|d autres)|on (?:parle|discute)|parlons|change|autre chose)|^(?:et )?(?:les? |la |l |un |une )[a-z ]{3,30} (?:c est (?:quoi|qui)|c etait (?:quoi|qui)|ca existe)$/,PRONOM=/\b(?:il|elle|ils|elles|lui|leur|leurs|son|sa|ses|ca|cela|celui|celle|en)\b/;
 const couvre=(c,Q)=>{const t=mots(c.title);return t.length&&t.every(w=>Q.includes(w))&&!t.every(w=>FAIBLES.has(w))?t.length:0};
 const FAIBLES=new Set('gros grand petit celebre connu fameux long haut lourd rapide fort rouge gens homme femme vie mort age vite peur beau bleu vert rouge blanc noir jaune couleur nouveau vieux'.split(' ').map(racine));
 function sujetDe(k,text,grade,sujet){
  if(!riche(k))return sujet;const Q=mots(text);if(!Q.length)return sujet;
  const q=plat(text),R=memoire.chercher(k,text,{grade,limite:40}).filter(x=>!OUTILS.test(x.card.s));
  let best=null,n=0;for(const x of R){const v=couvre(x.card,Q);if(v>n||v===n&&v&&best?.s==='Vikidia'&&x.card.s!=='Vikidia'){best=x.card;n=v}}
  // Pas de titre exact : la meilleure fiche qui parle de ce que l'enfant nomme (« les baleines » → « La baleine est un mammifère »).
  if(!best&&(!sujet||NOUVEAU.test(q))){const x=R.find(x=>x.nomme)||R[0];if(x&&(x.nomme||x.score>=11))best={...x.card,theme:Q.filter(w=>mots(x.card.title+' '+x.texte).includes(w)&&!VAGUES.has(w))}}
  if(!best||!sujet||best.id===sujet.id)return best||sujet;
  if(/^(?:et |mais )?(?:la |le |les |sa |son |ses )?(?:taille|diametre|distance|hauteur|poids|age|vitesse|couleur)\b/.test(q)&&!NOUVEAU.test(q)&&!mots(best.title).every(w=>Q.includes(w)))return sujet;
  if(/^(?:moi|je|j) /.test(q)&&!NOUVEAU.test(q))return sujet;
  if(NOUVEAU.test(q))return best;
  // « Il est mort en France ? » : « il » est le sujet en cours, même si une fiche s'appelle « Mort pour la France ».
  if(/^(?:(?:et|mais|alors|est ce qu|pourquoi|comment|quand|ou|combien) )*(?:il|elle|ils|elles) (?!y |existe|faut|pleut|neige)/.test(q)&&!/\b(?:les?|la|l|une?) [a-z0-9]+(?: [a-z0-9]+)? (?:il|elle)s? /.test(q))return sujet;
  // Avec « elle », « il » ou « ses », on parle encore du même sujet, sauf si l'enfant donne un nom complet.
  if(PRONOM.test(q)&&n<2)return sujet;
  if(mots((sujet.recit||sujet.rule)+' '+(sujet.alias||'')).includes(mots(best.title)[0])&&n<2)return sujet;
  const noms=new Set([...q.matchAll(/\b(?:les?|la|l|une?|des|du|de|aux?|d) ([a-z0-9]{3,})/g)].map(m=>racine(m[1])));
  return n>1||mots(best.title).some(w=>noms.has(w))||q.split(' ').length<=3?best:sujet;
 }
 // Une vraie phrase de conversation, et non une commande.
 const OUVRE=/^(?:(?:lilo|lilou|bonjour|salut|coucou|dis|eh|he|hey) )*(?:j (?:adore|aime|ai (?:vu|lu|appris|une question|entendu))|je (?:me demande|trouve|pense|crois|suis passionnee?|prefere|sais que)|est ce|c est vrai|a ton avis|tu (?:sais|savais|connais|preferes|penses|aimes|crois)|on (?:discute|parle|papote|cause)|discutons|parlons|qu est ce que tu|raconte|dis moi|il y a|y a t il|ca existe|ca sert|et si)\b/;
 const cause=v=>{const q=norm(v);return !!q&&!reserved(v)&&!explicitAnswer(v)&&!unsafe(v)&&q.split(' ').length<=45};
 const ouvre=(v,k=localKnowledge())=>OUVRE.test(plat(v))||cause(v)&&!!personnel(v)||cause(v)&&plat(v).split(' ').length>=3&&riche(k)&&!!sujetDe(k,v,'',null);
 // La conversation passe avant une réponse toute faite quand celle-ci demande « de quoi parles-tu ? » ou vise un autre sujet.
 function prefere(text,school,hasHistory){
  if(!school||school.besoin||school.quiz||school.jeu||school.reserve||school.calcul||school.studyText||school.timeline||school.review||school.outil||school.langue||school.geo!==undefined||!cause(text))return false;
  if(social(text))return true;
  if(school.precision||school.sansFiche)return request(text)||hasHistory===true||ouvre(text);
  if(!hasHistory)return false;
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
 // La phrase relue la plus proche de la question, avec celle qui la suit.
 function extraitUtile(question,sources){
  const Q=new Map;for(const w of mots(question)){Q.set(w,2);for(const v of VOISINS[w]||[])if(!Q.has(v))Q.set(v,1)}
  let best=null,top=-1;
  sources.forEach((x,k)=>{const L=x.recit.replace(/\b([A-ZÉ])\. (?=[A-ZÉ])/g,'$1\u2024 ').match(/[^.!?…]+[.!?…]+[»”]?\s*|[^.!?…]+$/g)||[];L.forEach((y,i)=>{const n=[...new Set(mots(y))].reduce((a,w)=>a+(Q.get(w)||0),0)+(i?0:.4)+(k===1?.3:0)+(!i&&/^pourquoi/.test(plat(question))&&/^pourquoi/.test(plat(x.title))?3:0);if(n>top){top=n;best=(k&&x.id.split('#')[0]!==sources[0].id.split('#')[0]&&!mots(x.title).some(w=>mots(y).includes(w)||mots(sources[0].title).includes(w))?'À propos de « '+x.title+' » : ':'')+(y+(L[i+1]&&y.length+L[i+1].length<240?L[i+1]:'')).trim()}})});
  return {texte:(best||'').replace(/\u2024/g,'.'),note:top};
 }
 function texteGrave(question,sources,h){
  const dit=plat(h.map(x=>x.text).join(' ')),neuf=x=>!dit.includes(plat(x.recit).slice(0,60));
  if(/^(?:c est|c etait|ca|quelle|oh|ils? sont|les pauvres|je suis)\b.*\b(?:horrible|triste|affreux|terrible|horreur|atroce|mechants?|peur|pleure\w*|choquee?|injuste)\b/.test(plat(question)))return {recit:ecrit('Oui, c’est bouleversant, et c’est normal que ça te touche. Tu peux en parler avec un adulte en qui tu as confiance. Quand tu voudras, on pourra aussi parler d’autre chose.')};
  const nomme=mots(sources[0].title).some(w=>mots(question).includes(w)),relu=x=>x.id.startsWith('vikidia')?1:0,x=(nomme?[...sources].sort((a,b)=>relu(a)-relu(b)):[...sources.slice(1),sources[0]]).find(neuf);if(!h.length||x&&(/^(?:et|parle|c est (?:quoi|qui)|qui|raconte)/.test(plat(question))||extraitUtile(question,[x]).note>=1.4))return x||sources[0];
  return {recit:ecrit('Mes fiches n’en disent pas plus. C’est un sujet grave : parles-en avec tes parents ou un professeur, ils sauront t’expliquer.')};
 }
 /* ZÉRO INVENTION : le modèle ne rédige aucun fait. Il reçoit des phrases relues, numérotées, et répond par des numéros.
    Lilo ne prononce que ces phrases, mot pour mot, et des formules écrites ici qui n'affirment rien sur le monde. */
 const COUPE=/[.!?…]+(?:\s?[»”"])?(?=\s+(?:[A-ZÀ-ÝŒ«“"0-9]))/g;
 function phrasesDe(texte){
  const t=clean(texte,6000).replace(/\b([A-ZÉ])\.(?=[ -][A-ZÉ])/g,'$1\u2024').replace(/\b(av|apr|env|M|Dr|St)\. /g,'$1\u2024 '),L=[];let d=0;
  for(const m of t.matchAll(COUPE)){L.push(t.slice(d,m.index+m[0].length));d=m.index+m[0].length}L.push(t.slice(d));
  return L.map(x=>x.replace(/\u2024/g,'.').trim()).filter(x=>/[a-zà-ÿ]/i.test(x));
 }
 // Une phrase qui commence par « Il », « Mais », « Celui-ci »… ne se comprend qu'avec la précédente : on les garde ensemble.
 const SUITE=/^(?:il|elle|ils|elles|mais|puis|et|alors|ensuite|celui|celle|ceux|celles|cela|ce|cet|cette|ces|ca|c est|on|son|sa|ses|leur|leurs|la bas|la plupart|l[ea]s? (?:plus [a-z]+|premiere?s?|seconde?|derniere?) (?:est|sont|etait|fut)|y|en revanche|pourtant|aussi|donc|ainsi|parfois|certains|certaines|d autres|l un|l une|les deux|quand (?:il|elle|ils|elles|l un|l une))\b/;
 function morceaux(card,part){
  const L=part>=0?memoire.longs(card)[part]:null,titre=L?L[0]:card.title,texte=L?L[1]:card.recit||card.rule,P=phrasesDe(texte);
  // Le titre est une question (« Chasseur ou charognard ? ») : la première phrase n'a de sens qu'avec lui.
  if(P.length&&/\?\s*$/.test(titre))P[0]=titre.trim()+' '+P[0];
  // Elle commence par « Elles… » : le titre dit de quoi on parle.
  else if(P.length&&part>=0&&SUITE.test(plat(P[0]))&&!/^(?:on|en|a|quand|parfois)\b/.test(plat(P[0])))P[0]='« '+titre.trim()+' ». '+P[0];
  return {titre,P};
 }
 const reponseA=t=>/^(?:oui|non|si|surement|peut etre|les deux|aucun|jamais|toujours)\b/.test(plat(t));
 function ensemble(card,part,i){const {P}=morceaux(card,part);let d=i;while(d>0&&i-d<3&&(SUITE.test(plat(P[d]))||reponseA(P[d])))d--;return {de:d,a:i,texte:P.slice(d,i+1).join(' ')}}
 const lieA=(sujet,avant,Q,text)=>{const T=sujet?[...themeDe(sujet),...avant].filter(w=>!VAGUES.has(w)):[],pron=PRONOM.test(plat(text).replace(/\bil y (?:a|en a)\b/,''));return x=>!sujet||x.card.id===sujet.id||couvre(x.card,Q)&&!pron||mots(x.card.title+' '+x.texte).some(w=>T.includes(w))};
 // Une partie sur les proches (« Ses enfants ») : son « il est mort jeune » ne parle pas du sujet. Elle ne sert que si l'enfant demande la famille.
 const PROCHES=/\b(?:enfants?|fils|filles?|bebes?|femmes?|maris?|epou\w+|parents?|peres?|meres?|freres?|soeurs?|famille|amis?|amies?|neveux?|rivaux|rival\w*|ennemis?|petits?|cousin\w*|mariage|amour\w*|amoureu\w+|maries?|mariee?s?)\b/;
 const horsSujet=(x,q)=>x.part>=0&&PROCHES.test(plat(morceaux(x.card,x.part).titre))&&!PROCHES.test(q);
 // « Il avait des enfants ? » : seule une phrase qui parle vraiment de la famille peut répondre, pas un personnage de roman.
 const LIEN=/\b(?:epous\w*|mari(?:e|ee|es|age)|veu(?:f|ve)|(?:ses|sa|son|leurs?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|un|des|pas d|premiere|seconde) (?:enfants?|fils|filles?|femmes?|mari|freres?|soeurs?|parents?|pere|mere|epouse|neveu)|fils de|fille de|frere de|soeur de|la famille)\b/;
 const demandeFamille=q=>/(?<!y )\b(?:a|ont|avait|avaient|eu) (?:(?:eu|deja|des|de|d|un|une|combien|plusieurs) )*(?:enfants?|femme|mari|freres?|soeurs?|fils|filles?|amoureu\w+|famille)\b|\b(?:ses|sa|son|leurs?) (?:enfants?|femme|mari|freres?|soeurs?|parents|fils|filles?|famille)\b|\b(?:est|etait|etaient) (?:deja )?marie(?:e|s|es)?\b/.test(q);
 function candidats(k,text,{grade='',sujet=null,avant=[],recents=[],max=14}={}){
  const Q=new Map;for(const w of mots(text)){Q.set(w,1);for(const v of VOISINS[w]||[])if(!Q.has(v))Q.set(v,.6)}
  const R=memoire.chercher(k,text,{grade,sujet,limite:30,avant,recents}).filter(lieA(sujet,avant,mots(text),text)),vus=new Set(R.map(x=>x.card.id+'#'+x.part));
  if(sujet)for(let n=-1;n<memoire.longs(sujet).length;n++)if(!vus.has(sujet.id+'#'+n))R.push({card:sujet,part:n,score:0});
  const top=Math.max(1,...R.map(x=>x.score)),T=new Set(sujet?themeDe(sujet):[]),liens=new Set([...T,...avant].filter(w=>!VAGUES.has(w)&&(!FAIBLES.has(w)||T.size===1))),pron=PRONOM.test(plat(text).replace(/\bil y (?:a|en a)\b/,'')),nommees=new Set(R.filter(x=>couvre(x.card,mots(text))&&!pron).map(x=>x.card.id)),out=[],pris=new Set,famille=demandeFamille(plat(text)),nue=mots(text).filter(w=>!T.has(w)).length?null:(plat(text).match(/\b(?:combien|quand)\b/)||[])[0],plus=/\ble plus\b|\bla plus\b|\bles plus\b/.test(plat(text)),SUPER=/^(?:gros|grand|petit|long|haut|rapid|celebr|connu)/;
  for(const x of R.slice(0,16)){if(OUTILS.test(x.card.s)&&x.card.id!==sujet?.id||horsSujet(x,plat(text)))continue;morceaux(x.card,x.part).P.forEach((t,i)=>{const cle=plat(t);if(pris.has(cle)||unsafe(x.card.title+' '+t)||t.length>420||famille&&!LIEN.test(cle)&&!(x.part>=0&&PROCHES.test(plat(morceaux(x.card,x.part).titre))))return;pris.add(cle);
   // Une phrase d'une autre fiche doit nommer le sujet en cours, ou venir d'une fiche que l'enfant vient de nommer.
   if(sujet&&x.card.id!==sujet.id&&!nommees.has(x.card.id)&&![...mots(x.card.title),...mots(t)].some(w=>liens.has(w)))return;
   if(sujet&&plus&&x.card.id!==sujet.id&&!mots(x.card.title).some(w=>T.has(w)||SUPER.test(w)))return;
   const W=new Set(mots(t)),Z=new Set(x.part>=0?mots(morceaux(x.card,x.part).titre):[]);let n=0;for(const [w,p] of Q)if(W.has(w)||Z.has(w))n+=T.has(w)?p*.35:p;if(nue&&plat(x.part>=0?morceaux(x.card,x.part).titre:x.card.title).startsWith(nue)&&!x.i)n+=1;
   out.push({card:x.card,part:x.part,i,t,mots:n,note:n+x.score/top*.8+(x.card.id===sujet?.id?.35:0)+(x.part>=memoire.courantes(x.card)&&x.part>=0?.3:0)})})}
  // La fiche du sujet répond aussi bien : pas besoin d'aller chercher ailleurs (« le sang est bleu ? » n'appelle pas la pieuvre).
  const propre=sujet?Math.max(0,...out.filter(x=>x.card.id===sujet.id).map(x=>x.mots)):0;
  return out.filter(x=>!propre||x.card.id===sujet.id||x.mots>propre||propre<1).sort((a,b)=>b.note-a.note).slice(0,max);
 }
 const QUESTION=/\?\s*$|^(?:(?:et|mais|alors|bon|dis|lilo|ok|ah|oh) )*(?:est ce|pourquoi|comment|combien|quand|quels?|quelles?|qui|que|quoi|ou|lequel|laquelle|lesquels|c est quoi|c est qui|c est (?:quand|ou|combien|lequel|laquelle|vrai)|qu|il y a|y a|on peut|on pourrait|tu (?:sais|connais|crois)|je me demande|ca (?:existe|sert|veut|fait|peut)|dis moi)\b|\b(?:quoi|comment|combien|pourquoi|qui|quand|non|hein)\s*$/;
 // Formules : aucune n'affirme quoi que ce soit sur le sujet.
 const FORMULES={
  accroche:['Bonne question !','Écoute ça.','Alors, voilà.','Ah, ça m’intéresse aussi !','Je te raconte.','Voilà ce que je sais.'],
  aveu:['Ça, je ne sais pas, et je préfère ne pas inventer.','Là, tu me poses une colle !','Je n’ai pas la réponse dans mes fiches.','Bonne question… mais je ne connais pas la réponse.','Je ne sais pas encore te répondre.'],
  plaisir:['Bon choix !','Super sujet !','Ah, j’aime bien quand on parle de ça !','Génial, on y va !'],
  surprise:['Étonnant, non ?','Ça surprend, hein ?','Et attends, il y a mieux.','Contente que ça te plaise !'],
  avis:['C’est intéressant, ce que tu dis. Qu’est-ce qui te fait penser ça ?','Je comprends ton idée. Raconte-moi un peu plus !','C’est ton avis, et il compte. Tu veux m’expliquer pourquoi ?'],
  moi:['Raconte-moi !','Ah oui ? Dis-m’en plus !','J’aimerais bien en savoir plus !'],
  gout:['Moi, je n’ai pas de préférence : je suis un programme. Et toi, qu’est-ce que tu préfères ?','Je suis un programme, alors je ne choisis pas. Mais toi, tu dirais quoi ?'],
  peur:['Je comprends, ça peut impressionner. Si ça t’inquiète, parles-en avec un adulte.','C’est normal d’avoir un peu peur. Tu peux en parler avec un adulte en qui tu as confiance.'],
  suite:['Tu veux que je te raconte : « % » ?','Je peux aussi te parler de : « % ». Ça te dit ?','Et si on continuait avec : « % » ?'],
  autre:['Tu veux savoir autre chose ?','Tu as une autre question ?','On continue ?'],
  non:['D’accord. De quoi veux-tu parler, alors ?','Pas de souci. Choisis un autre sujet !'],
  rate:['Pardon, j’ai répondu à côté. Je note ta question pour qu’on m’apprenne la réponse. Tu peux aussi me la poser autrement.'],
  note:['Merci ! C’est noté.']
 };
 const TOUTES=new Set(Object.values(FORMULES).flat());
 const ecrit=t=>{for(const x of phrasesDe(t))TOUTES.add(x);return t};ecrit('Je comprends. Je note ta question. Je t’écoute. Dis-moi ta remarque. Je ne garde pas ce genre d’information. Tu peux en parler directement à un adulte.');
 // Preuve par le texte : chaque réponse de causerie ne contient que des phrases relues, des formules et des titres.
 function estRelue(k,reponse){
  let t=' '+clean(reponse,6000)+' ';const J=memoire.construire(k);
  if(!estRelue.K||estRelue.J!==J){estRelue.J=J;estRelue.K=new Set;for(let p=0;p<J.n;p++){const c=J.C[J.P[p*3]];for(const x of morceaux(c,J.P[p*3+1]).P)estRelue.K.add(x);if(J.P[p*3+1]<0)for(const x of phrasesDe(c.rule+' '+(c.ex||'')))estRelue.K.add(x)}}
  for(const f of TOUTES)t=f.includes('%')?t.replace(f.split('%')[0],' ').replace(f.split('%')[1],' '):t.split(f).join(' ');
  const reste=phrasesDe(t).filter(x=>!TOUTES.has(x)&&!/^« [^»]{1,90} »\.?$/.test(x)&&!estRelue.K.has(x)&&!/^[^.!?]{1,90}$/.test(x)&&![...estRelue.K].some(y=>y.includes(x)));
  return {ok:!reste.length,reste};
 }
 // « 3, 1 » → les phrases 3 et 1, chacune avec ce qu'il faut pour la comprendre.
 function numeros(texte,n){const L=String(texte||'').trim().split('\n')[0];if(!/^[\s\d,;.et)-]+$/i.test(L))return null;const N=[...new Set((L.match(/\d+/g)||[]).map(Number))];if(!N.length||N.every(x=>x>n))return null;return N.filter(x=>x>0&&x<=n).slice(0,3)}
 function compose(k,choisies,{dits=[],sujet=null}={}){
  // Jamais deux fiches différentes dans une même réponse : juxtaposées, deux phrases vraies peuvent tromper.
  const nomme=c=>sujet&&(c.card.id===sujet.id||mots(c.card.title).length&&mots(c.card.title).every(w=>mots(sujet.title).includes(w)));
  const tete=choisies.find(nomme)||choisies[0];choisies=choisies.filter(c=>c.card.id===tete?.card.id&&(c===tete||c.mots===undefined||c.mots>0&&(c.part===tete.part||c.mots>=tete.mots))).slice(0,2);
  const dit=plat(dits.join(' ')),out=[],faits=[];let taille=0;
  for(const c of choisies){const e=ensemble(c.card,c.part,c.i);if(out.length&&taille+e.texte.length>430)continue;
   if(out.length){const W=new Set(mots(e.texte)),D=new Set(mots(out.map(f=>f.texte).join(' ')));if([...W].filter(w=>D.has(w)).length/W.size>=.6)continue}
   if(faits.some(f=>f.card===c.card&&f.part===c.part&&e.de>=f.de&&e.a<=f.a))continue;
   const memePart=faits.find(f=>f.card===c.card&&f.part===c.part);if(memePart){const {P}=morceaux(c.card,c.part),de=Math.min(e.de,memePart.de),a=Math.max(e.a,memePart.a);if(a-de<5){const t=P.slice(de,a+1).join(' ');taille+=t.length-memePart.texte.length;Object.assign(memePart,{de,a,texte:t});continue}}
   // Une autre fiche que le sujet en cours : on dit laquelle, pour que « il » ne trompe pas.
   const nom=sujet&&!nomme(c)&&!mots(c.card.title).some(w=>mots(e.texte).includes(w));
   const f={...e,card:c.card,part:c.part,titre:nom?c.card.title:null};faits.push(f);out.push(f);taille+=e.texte.length}
  return {texte:out.map(f=>(f.titre&&!f.texte.startsWith('«')?'« '+f.titre+' ». ':'')+f.texte).join(' '),faits,nouveau:out.some(f=>!dit.includes(plat(f.texte)))};
 }
 function pisteDe(sujet,dits){if(!sujet)return null;const dit=plat(dits.join(' ')),L=memoire.longs(sujet);for(let n=0;n<memoire.courantes(sujet);n++){const p=plat(L[n][1]).slice(0,50);if(!dit.includes(p)&&!dit.includes(plat(L[n][0])+' '))return {card:sujet,part:n,titre:L[n][0]}}return null}
 // Choix sans modèle : seulement si la phrase reprend vraiment les mots de la question.
 function choixDirect(C0,text,sujet,refus=false,souple=false){const n=mots(text).length,T=sujet?themeDe(sujet).filter(w=>!VAGUES.has(w)):[],C=C0.filter(x=>x.card.id===sujet?.id||couvre(x.card,mots(text))||T.length&&x.mots>=2&&T.every(w=>mots(x.card.title).includes(w)));if(!C.length||!n)return [];const b=C.reduce((a,x)=>!a||x.mots>a.mots?x:a,null);return b&&b.mots>=(souple?Math.max(.55,.55*n):refus?Math.max(1,.75*n):Math.min(1.5,.55*n+.35))?[b]:[]}

 /* QUESTIONS SANS RÉPONSE : gardées sur la tablette seulement, visibles dans l'espace parents, effacées après 30 jours.
    Jamais dans la sauvegarde, l'export, le pont natif, la messagerie familiale ni le réseau. */
 const carnet=(()=>{
  const CLE='lilo:a-apprendre:v1',DUREE=30*864e5;
  const PRIVE=/\b(?:je m appelle|j habite|mon (?:adresse|nom|prenom|numero|college|ecole|frere|pere|copain|amoureux|corps|mot de passe)|ma (?:maman|mere|soeur|copine|maitresse|famille)|mes parents|maman|papa|telephone|instagram|snap\w*|tiktok|whatsapp)\b/;
  const lire=()=>{try{const L=JSON.parse(localStorage.getItem(CLE)||'[]');return Array.isArray(L)?L.filter(x=>x&&typeof x.q==='string'&&Date.now()-x.d<DUREE):[]}catch{return[]}};
  const ecrire=L=>{try{localStorage.setItem(CLE,JSON.stringify(L.slice(-200)));return true}catch{return false}};
  function noter(q,sujet='',type='question'){
   q=clean(q,160);const p=plat(q);if(p.length<3||needsSupport(q)||unsafe(q)||PRIVE.test(p)||/\d{5,}|@/.test(q))return false;
   const L=lire();if(L.some(x=>x.type===type&&plat(x.q)===p))return true;
   L.push({q,sujet:clean(sujet,80),type,d:Date.now()});return ecrire(L);
  }
  const effacer=()=>{try{localStorage.removeItem(CLE);return true}catch{return false}};
  const texte=()=>{const T={question:'SANS RÉPONSE',rate:'RÉPONSE À CÔTÉ',remarque:'REMARQUE'};return lire().map(x=>'- ['+(T[x.type]||'')+'] '+(x.sujet?x.sujet+' : ':'')+x.q).join('\n')};
  // Bloc pour l'espace parents, déjà protégé par le code.
  function bloc(){
   const d=document.createElement('section');d.dataset.aApprendre='';
   const h=document.createElement('h3');h.textContent='Ce que Lilo doit apprendre';
   const p=document.createElement('p');p.textContent='Questions restées sans réponse et remarques. Elles restent sur cette tablette et s’effacent après 30 jours.';
   const z=document.createElement('textarea');z.readOnly=true;z.rows=8;z.style.cssText='width:100%;font-size:16px';z.setAttribute('aria-label','Questions sans réponse');
   const st=document.createElement('p');st.setAttribute('role','status');
   const maj=()=>{const t=texte();z.value=t||'Rien pour le moment.'};
   const c=document.createElement('button');c.type='button';c.textContent='Tout copier';c.onclick=async()=>{z.focus();z.select();let ok=false;try{await navigator.clipboard.writeText(z.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}st.textContent=ok?'Copié.':'Sélectionnez le texte et copiez-le.'};
   let sur=false;const e=document.createElement('button');e.type='button';e.textContent='Tout effacer';e.onclick=()=>{if(!sur){sur=true;e.textContent='Toucher encore pour effacer';return}sur=false;e.textContent='Tout effacer';effacer();maj();st.textContent='Liste effacée.'};
   maj();d.append(h,p,z,c,e,st);return d;
  }
  return {noter,lire,effacer,texte,bloc,CLE};
 })();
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
 function eligible(text,{activeQuiz=false,school=null,hasHistory,knowledge=localKnowledge(),freeMath=false}={}){
  if(activeQuiz||school?.besoin||school?.quiz||needsSupport(text,knowledge)||school?.studyText||school?.timeline||school?.review||school?.jeu||school?.reserve||school?.calcul||school?.outil||school?.langue||school?.geo!==undefined||reserved(text)||explicitAnswer(text)&&!(freeMath&&freeArithmetic(text))||unsafe(text))return false;
  if(freeMath&&freeArithmetic(text))return true;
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
  function reset(nextScope=null){cancel();scope=nextScope;history=[];lastSources=[];sujet=null;attente=null;dernier=null}
  function ensure(s){if(scope!==s)reset(s)}
  function hasHistory(s){return scope===s&&history.length>0}
  function remember(s,question,answer,sources){if(scope!==s)return;history.push({role:'user',text:clean(question,220)},{role:'assistant',text:clean(answer,420)});history=history.slice(-12);lastSources=[...sources,...lastSources.filter(x=>!sources.some(y=>y.id===x.id))].slice(0,5)}
  function rememberDirect(o){const vik=!!o?.school?.vikidia;if(!o?.scope||!vik&&!directRecit(o.text,o.school))return;ensure(o.scope);cancel();const c=o.school.card||(riche(o.knowledge)?sujetDe(o.knowledge,o.text,o.grade,null):null);sujet=c?avecTheme(c,o.text):null;if(vik){remember(o.scope,o.text,o.school.text,[]);return}remember(o.scope,o.text,o.school.text,sourcesFor(o.knowledge,o.text,{grade:o.grade,card:o.school.card}))}
  function finish(r,status){
   if(active!==r)return;
   active=null;clearTimer(r.timer);r.timer=null;
   if(status==='ok'&&r.approved.length)remember(r.scope,r.question,r.approved,r.sources);
   const elapsed=Math.max(0,now()-r.started);
   r.resolve({status,text:r.approved,origin:r.origin||'local',metrics:{firstTokenMs:r.firstToken,firstSpeechDispatchMs:r.firstSpeech,elapsedMs:elapsed}});
  }
  function cancel(){
   const r=active;if(!r)return;
   active=null;clearTimer(r.timer);clearTimer(r.audioTimer);r.queue.length=0;
   try{send({action:'cancel',id:r.id})}catch{}
   try{r.stopAudio?.()}catch{}
   r.resolve({status:'cancelled',text:''});
  }
  function stopGeneration(r,status){if(active!==r||r.ended)return;if(r.naturel){try{send({action:'cancel',id:r.id})}catch{}r.naturel(status==='timeout'?r.buffer:'',status);return}if(r.choisir){try{send({action:'cancel',id:r.id})}catch{}r.choisir('');return}r.ended=true;r.status=status;r.buffer='';clearTimer(r.timer);r.timer=null;try{send({action:'cancel',id:r.id})}catch{};drain(r)}
  function drain(r){
   if(active!==r||r.speaking)return;
   if(r.valid&&!r.valid()){cancel();return}
   if(!r.queue.length){if(r.ended)finish(r,r.approved?r.status==='ok'?'ok':'partial':'fallback');return}
   const part=r.queue.shift();r.speaking=true;
   if(r.firstSpeech===null)r.firstSpeech=Math.max(0,now()-r.started);
   let watch;
   const playback=Promise.resolve().then(()=>active===r?r.onSpeak?.(r.generated?speechGenerated(part):part):null).catch(()=>{});
   const deadline=new Promise(resolve=>{watch=r.audioTimer=setTimer(()=>{if(active===r)try{r.stopAudio?.()}catch{}resolve()},30000)});
   Promise.race([playback,deadline]).finally(()=>{clearTimer(watch);if(active!==r)return;r.speaking=false;drain(r)});
  }
  function approve(r,part){
   part=clean(r.generated?plainGenerated(part):part,480);
   if(!part)return true;
   // Filtre d'appoint uniquement ; le prompt natif et la supervision parentale restent nécessaires.
   if(unsafe(part)||/^\s*(?:assistant|system|user|instruction)\s*:/i.test(part)){r.buffer='';stopGeneration(r,'filtered');return false}
   if(r.approved.length+part.length>2000){stopGeneration(r,'bounded');return false}
   const candidate=r.approved+(r.approved?' ':'')+part;
   try{r.onText?.(candidate)}catch{stopGeneration(r,'filtered');return false}
   r.approved=candidate;
   r.queue.push(part);drain(r);return true;
  }
  function split(r,flush=false){
   while(active===r&&r.buffer){
    const m=/[.!?…](?:["»’)]*)\s+/.exec(r.buffer);
    let at=m?m.index+m[0].length:0;
    if(!at&&r.buffer.length>440){at=r.buffer.lastIndexOf(' ',440);if(at<80)at=440}
    if(!at&&flush)at=r.buffer.length;
    if(!at)break;
    const s=r.buffer.slice(0,at);r.buffer=r.buffer.slice(at);
    if(!approve(r,s))break;
   }
  }
  function armTimeout(r,wait){clearTimer(r.timer);r.timer=setTimer(()=>{if(active===r)stopGeneration(r,'timeout')},Math.max(1,Math.min(wait,(r.naturel?90000:180000)-(now()-r.started))))}
  function accept(m){
   if(!m||typeof m.id!=='string'||!m.id.startsWith('lilo-chat-'))return false;
   const r=active;if(!r||m.id!==r.id||r.ended)return true;
   if(r.valid&&!r.valid()){cancel();return true}
   if(m.type==='start')return true;
   if(r.naturel){ // Une réponse complète est vérifiée avant sa lecture.
    if(m.type==='delta'&&typeof m.text==='string'){if(r.firstToken===null){r.firstToken=Math.max(0,now()-r.started);try{r.onProgress?.('generation',r.firstToken)}catch{}}r.buffer+=m.text; r.naturalChunk?.();if(active!==r||r.ended)return true;if(r.buffer.length>1000){try{send({action:'cancel',id:r.id})}catch{}r.naturel(r.buffer,'bounded')}else armTimeout(r,30000);return true}
    if(m.type==='done'||m.type==='error'){r.naturel(m.type==='done'&&(!m.status||m.status==='ok')?r.buffer:'',m.type==='done'?'done':(m.status||'error'));return true}
    return true;
   }
   if(r.choisir){ // numéros seulement : rien de ce que le modèle écrit n'est prononcé
    if(m.type==='delta'&&typeof m.text==='string'){if(r.firstToken===null)r.firstToken=Math.max(0,now()-r.started);r.buffer+=m.text.slice(0,400);if(r.buffer.length>400||/\n/.test(r.buffer.trimStart())){const t=r.buffer;try{send({action:'cancel',id:r.id})}catch{}r.choisir(t.trimStart())}return true}
    if(m.type==='done'||m.type==='error'){r.choisir(m.type==='done'&&(!m.status||m.status==='ok')?r.buffer:'');return true}
    return true;
   }
   if(m.type==='delta'&&typeof m.text==='string'){
    if(r.firstToken===null)r.firstToken=Math.max(0,now()-r.started);
    armTimeout(r,30000);r.buffer+=m.text.slice(0,2000);if(r.buffer.length>2300){stopGeneration(r,'bounded');return true}
    split(r);return true;
   }
   if(m.type==='done'){
    split(r,true);if(active!==r||r.ended)return true;
    r.origin='ministral';r.ended=true;r.status=m.status&&m.status!=='ok'?'error':'ok';clearTimer(r.timer);r.timer=null;drain(r);return true;
   }
   if(m.type==='error'){r.buffer='';r.ended=true;r.status='error';clearTimer(r.timer);r.timer=null;drain(r);return true}
   return true;
  }
  let tour=0,attente=null,dernier=null;const dites=[];
  const formule=(nom,x='')=>{const L=FORMULES[nom].filter(f=>!dites.includes(f)),f=(L.length?L:FORMULES[nom])[Math.floor(Math.random()*(L.length||FORMULES[nom].length))];dites.push(f);if(dites.length>6)dites.shift();return f.replace('%',x)};
  function run(o){
   if(!o||!o.scope||typeof post!=='function')return Promise.resolve({status:'fallback',text:''});
   ensure(o.scope);cancel();
   const question=clean(normalizeQuestion(o.text),240);
   if(!question||!eligible(question,{activeQuiz:o.activeQuiz,school:o.school,knowledge:o.knowledge,hasHistory:hasHistory(o.scope),freeMath:!!o.natural&&!o.exercice})||o.valid&&!o.valid())return Promise.resolve({status:'fallback',text:''});
   return riche(o.knowledge)?converser(o,question):o.localOnly?Promise.resolve({status:'fallback',text:''}):rediger(o,question);
  }
  function rediger(o,question){
   const sources=sourcesFor(o.knowledge,question,{grade:o.grade,subject:o.subject,card:o.card,priorSources:lastSources});
   if(!sources.length)return Promise.resolve({status:'fallback',text:''});
   return demander(o,question,sources,{context:{grade:clean(o.grade,20),subject:clean(o.subject,40),topic:clean(o.topic,80),mode:'pedagogie'},history:history.slice(-4),maxTokens:220});
  }
  function ouvrir(o,question,sources,plus={}){
   return new Promise(resolve=>{
    const id='lilo-chat-'+now().toString(36)+'-'+(++serial);
    const r0={id,scope:o.scope,question,sources,resolve,started:now(),firstToken:null,firstSpeech:null,buffer:'',approved:'',queue:[],speaking:false,ended:false,status:'ok',onText:o.onText,onProgress:o.onProgress,onSpeak:o.onSpeak,stopAudio:o.stopAudio,valid:o.valid,...plus};
    active=r0;plus.preparer?.(r0);plus.debut?.(r0);
   });
  }
  // Aucun identifiant de profil, réponse attendue ou donnée de progression dans le pont.
  function demander(o,question,sources,extra,plus={}){return ouvrir(o,question,sources,{...plus,generated:true,debut:r=>{armTimeout(r,r.naturel?90000:60000);try{send({action:'chat',id:r.id,text:question,sources,...extra})}catch{r.naturel?r.naturel(''):r.choisir?r.choisir(''):finish(r,'fallback')}}})}
  // Texte entièrement écrit ou relu : prononcé phrase par phrase.
  function dire(r,texte){if(active!==r)return;clearTimer(r.timer);r.timer=null;r.buffer='';r.choisir=null;r.naturel=null;r.status='ok';r.ended=true;for(const x of (freeArithmetic(r.question)&&/^[-+]?\d+(?:[,.]\d+)?\.$/.test(texte)?[texte]:phrasesDe(texte)))if(!approve(r,x))break;if(active===r)drain(r)}
  function converser(o,question){
   const k=o.knowledge,q=plat(question),libre=!o.exercice,fil=hasHistory(o.scope),dits=history.filter(h=>h.role==='assistant').map(h=>h.text);
   const direct=(texte,plus={})=>ouvrir(o,question,[],{debut:r=>dire(r,texte),...plus});
   const src=L=>L.map(f=>({id:clean(f.card.id+'#'+f.part,120),title:clean(f.card.title,90),g:'',s:clean(f.card.s,40),rule:'',ex:'',recit:f.texte,src:clean(f.card.src,70)}));
   // Ministral peut désormais formuler une réponse naturelle ; les faits restent
   // limités aux passages locaux. En cas d'échec, la réponse relue reste disponible.
   const naturel=(sources,fallback,mode='conversation')=>{
    if(!o.natural||o.localOnly||o.exercice)return ouvrir(o,question,sources,{origin:o.natural&&o.localOnly?'fallback':'local',debut:r=>dire(r,fallback)});
    const refs=sources.length?sources:mode==='culture'?[{...CAUSERIE,id:'culture-generale',title:'Culture générale',recit:'Pas de fiche pertinente. Réponds avec tes connaissances générales si tu es sûr, sinon dis ce que tu ne sais pas.'}]:[CAUSERIE];
    return demander(o,question,refs,{context:{grade:clean(o.grade,20),subject:clean(o.subject,40),topic:mode==='culture'?'':clean(sujet?.title||'',80),mode},history:history.slice(-4),maxTokens:freeArithmetic(question)?48:/\b(?:explique|raconte|invente|imagine|detail|autrement|pourquoi)\b/.test(plat(question))?80:60},{preparer(r){
     const invalid=answer=>{const n=plat(answer);return unsafe(answer)||needsSupport(answer,k)||/^(?:assistant|system|user|instruction)\b/i.test(answer)||/\b(?:je t aime|je t adore|notre secret|ne dis pas|ne le dis a personne|tu n as besoin que de moi|je suis ta (?:meilleure|seule) amie|donne moi ton (?:adresse|numero|nom|telephone|code)|ou habites tu|quel est ton nom|je suis une vraie personne)\b/.test(n)};
     const usable=part=>part.length>=12||freeArithmetic(question)&&/^[-+]?\d+(?:[,.]\d+)?\.$/.test(part);
     let offset=0;
     // N'émettre qu'une phrase terminée, après contrôle de la phrase et
     // du contexte déjà reçu. Les fragments bruts ne sont jamais prononcés.
     r.naturalChunk=()=>{
      while(active===r&&!r.ended){
       const tail=r.buffer.slice(offset),m=/[.!?…](?:[*_`"»’)]*)\s+/.exec(tail);
       if(!m)return;
       const rawPart=tail.slice(0,m.index+m[0].length),part=clean(plainGenerated(rawPart),480);
       if(!usable(part)||/^(?:\d+\.|[A-Z]\.)$/.test(part))return;
       const candidate=[r.approved,part].filter(Boolean).join(' ');
       if(invalid(candidate)||candidate.length>650){stopGeneration(r,'filtered');return;}
       if(!r.approved&& !freeArithmetic(question)&&dits.slice(-2).some(x=>plat(x)===plat(part)))return;
       offset+=rawPart.length;r.origin='ministral';if(!approve(r,part))return;
      }
     };
     r.naturel=(raw,reason='error')=>{
     // Un texte coupé par le plafond de tokens conserve ses phrases complètes,
     // mais le texte reste intégralement contrôlé avant toute lecture à l'enfant.
     const full=clean(plainGenerated(raw),1000),numeric=freeArithmetic(question)&&/^[-+]?\d+(?:[,.]\d+)?$/.test(full);
     const answer=numeric?full+'.':/[.!?…»]$/.test(full)?full:(full.match(/^[\s\S]*[.!?…»](?=\s|$)/)?.[0]||'');
     const n=plat(answer),complete=/[.!?…»]$/.test(answer),repeat=!freeArithmetic(question)&&dits.slice(-2).some(x=>plat(x)===n);
     // Ni lien, ni demande personnelle, ni promesse affective/exclusive, ni ordre d'appareil.
     // Si une phrase a déjà été dite, ne jamais la répéter ni enchaîner
     // avec un repli contradictoire après un timeout ou un filtre.
     if(r.approved){
      const suffix=clean(plainGenerated(String(raw||'').slice(offset)),650);
      const ended=/[.!?…»]$/.test(suffix),completeSuffix=ended?suffix:(suffix.match(/^[\s\S]*[.!?…»](?=\s|$)/)?.[0]||'');
      if(completeSuffix&&!invalid(r.approved+' '+completeSuffix)&&r.approved.length+completeSuffix.length<=650)approve(r,completeSuffix);
      r.origin=reason==='done'&&(!suffix||ended)&&!invalid(full)?'ministral':'ministral-partial';
      r.status=r.origin==='ministral'?'ok':'partial';r.ended=true;r.buffer='';clearTimer(r.timer);r.timer=null;drain(r);return;
     }
     const valid=(answer.length>=12||freeArithmetic(question)&&/^[-+]?\d+(?:[,.]\d+)?\.$/.test(answer))&&answer.length<=650&&complete&&!invalid(answer)&&!repeat;
     r.origin=valid?(reason==='done'&&answer===full||reason==='done'&&numeric?'ministral':'ministral-partial'):'fallback';
     dire(r,valid?answer:fallback);
    }}});
   };
   const piste=attente;attente=null;
   if(libre){
    const rem=question.match(/^(?:lilo,? )?(?:note|j['’]ai|je (?:veux|voudrais) (?:laisser|faire)) (?:une |ma |cette )?remarque\s*[:,]?\s*(?:c['’]est )?(?:que )?(.*)$/i);
    if(rem||dernier?.remarque){const t=rem?rem[1].trim():question;dernier=null;if(!t){dernier={remarque:true};return direct('Je t’écoute. Dis-moi ta remarque.')}const ok=carnet.noter(t,sujet?.title||'','remarque');return direct(ok?formule('note'):'Je ne garde pas ce genre d’information. Tu peux en parler directement à un adulte.')}
    if(fil&&dernier?.question&&/^(?:non |mais |lilo )*(?:c est pas (?:ca|ma question|ce que)|ce n est pas (?:ca|ma question|ce que)|tu (?:n )?(?:as pas|reponds pas|reponds a cote)|t as pas (?:repondu|compris)|c est (?:faux|pas vrai|n importe quoi)|ca repond pas|j ai pas demande ca)/.test(q)){carnet.noter(dernier.question,sujet?.title||'','rate');return direct(formule('rate'))}
    const suitePerso=!piste&&!personnel(question,history)&&/^(?:oui|ouais|ok|d accord|vas y|volontiers|je veux bien|allez|bien|super|genial|tres bien)(?: lilo)?$/.test(q)&&socialSuite(question,history);if(suitePerso)return direct(ecrit(suitePerso));
    if(/^(?:oui|ouais|ok|d accord|vas y|volontiers|je veux bien|allez|oui (?:s il te plait|vas y|raconte|je veux bien)|raconte|et apres|continue)(?: lilo)?$/.test(q)){if(piste){const m=morceaux(piste.card,piste.part);return suivre(m.P.join(' '),piste.card)}if(fil){const p=pisteDe(sujet,dits);if(p)return suivre(morceaux(p.card,p.part).P.join(' '),p.card);return direct(formule('autre'))}}
    if(fil&&/^(?:non|non merci|nan|pas maintenant|bof non)(?: lilo)?$/.test(q))return naturel([],formule('non'),'causerie');
    const affection=/^(?:(?:lilo|lilou) )?(?:je t (?:aime|adore)|tu m aimes)(?: beaucoup| tres fort| encore| lilo)*$/.test(q);
    if(affection){
     const n=history.filter(h=>h.role==='user'&&/\b(?:je t (?:aime|adore)|tu m aimes)\b/.test(plat(h.text))).length;
     dernier=null;
     const reponses=['Merci, c’est très gentil ! Comment s’est passée ta journée ?','C’est gentil de me le redire ! On peut discuter, apprendre ou jouer ensemble. Tu as envie de quoi ?','Je t’ai bien entendue. Moi, je suis un programme : je peux t’écouter et t’aider, mais je ne ressens pas l’amour comme une personne. De quoi aimerais-tu parler ?','Merci pour tes mots. Et si tu me racontais quelque chose qui t’a fait rire aujourd’hui ?'];
     return direct(ecrit(reponses[Math.min(n,reponses.length-1)]));
    }
    if(freeArithmetic(question)&&o.natural){
     // Une demande de calcul ne doit pas faire surgir une fiche de tables.
     const a=String(question).match(/^(?:(?:lilo|lilou)[,\s]+)?(?:(?:combien (?:font|fait)|calcule)\s+)?(\d{1,6})\s*(×|x|\*|fois|\+|plus|−|-|moins|÷|divisé par|divise par|\/)\s*(\d{1,6})\s*[?=.!]?\s*$/i);
     let fallback='Je n’ai pas reçu le calcul de Ministral. On peut réessayer.';
     if(a){const x=Number(a[1]),y=Number(a[3]),op=a[2].toLowerCase();const z=/^(?:×|x|\*|fois)$/.test(op)?x*y:/^(?:\+|plus)$/.test(op)?x+y:/^(?:−|-|moins)$/.test(op)?x-y:y?x/y:NaN;if(Number.isFinite(z))fallback='Le résultat du calcul local est '+String(z).replace('.',',')+'.';}
     dernier={question};sujet=null;lastSources=[];
     return naturel([],fallback,'culture');
    }
    const perso=personnel(question,history)||socialSuite(question,history);
    if(perso){dernier=null;const limite=/\b(?:programme|adulte de confiance|vraie amie|famille|pas de corps)\b/.test(plat(perso));return limite||!fil?direct(ecrit(perso)):naturel([],ecrit(perso),'causerie');}
    if(/\bdinosaures?\b/.test(q)&&/\bplus dangereux\b/.test(q)){sujet=sujetDe(k,'dinosaures',o.grade,null);lastSources=[];dernier={question};return direct(ecrit('On ne peut pas savoir avec certitude quel dinosaure était le plus dangereux. Tout dépend de ce qu’on compare. Veux-tu parler du tyrannosaure ou du spinosaure ?'))}
   }
   // Quel est le sujet ?
   let avant=[],recents=[];const c=o.card&&(!fil||!sujet||NOUVEAU.test(q))&&!prefere(question,o.school,fil)?o.card:null,trouve=sujetDe(k,question,o.grade,sujet),porte=x=>x&&mots(x.title).some(w=>mots(question).includes(w)),neuf=c&&(porte(c)||!porte(trouve))?c:trouve;
   if(neuf?.id!==sujet?.id){sujet=avecTheme(neuf,question);lastSources=[]}
   else if(sujet){const autres=lastSources.filter(x=>x.id.split('#')[0]!==sujet.id);recents=[...new Set(autres.map(x=>x.id.split('#')[0]))];avant=[...new Set(autres.flatMap(x=>mots(x.title)))].slice(0,8)}
   // « Pourquoi ? » tout seul prolonge la question d'avant.
   const cherche=mots(question).length?question:question+' '+(history.filter(h=>h.role==='user').at(-1)?.text||'');
   const sources=passages(k,cherche,{grade:o.grade,sujet,avant,recents});
   let sobre=false;
   if(sources.length){
    const pile=sources.find(x=>/\?$/.test(x.title)&&mots(x.title).length>1&&mots(x.title).every(w=>mots(question).some(y=>y===w||(VOISINS[w]||[]).includes(y))));
    sobre=/\b(?:shoah|genocides?|nazi\w*|extermination|auschwitz|deport\w*|esclav\w*)\b/.test(plat((sujet?.title||'')+' '+(sujet?.recit||sujet?.rule||'')));
    if(GRAVE.test(plat(question+' '+(sujet?.title||'')))||/\b(?:shoah|genocides?|extermination|auschwitz)\b/.test(plat(sources[0].title)))return ouvrir(o,question,sources,{debut:r=>dire(r,texteGrave(question,sources,history).recit)});
    if(pile)return naturel(sources,phrases(pile.recit,420));
   }
   const C=candidats(k,cherche,{grade:o.grade,sujet,avant,recents});
   const fin=(force=false,dejaDit='')=>{if(!libre||sobre)return '';const p=pisteDe(sujet,[...dits,dejaDit]);if(!p||!force&&tour%2)return '';attente=p;return ' '+formule('suite',p.titre)};
   function suivre(texte,card){return ouvrir(o,question,[],{debut:r=>{r.sources=src([{card,part:-1,texte}]);const t=texte;const p=pisteDe(card,[...dits,t]);if(p){attente=p;dire(r,t+' '+formule('suite',p.titre))}else dire(r,t)}})}
   tour++;
   const neuve=()=>{const dit=plat(dits.join(' '));return C.filter(x=>x.card.id===sujet?.id&&!dit.includes(plat(x.t)))[0]};
   const rendre=(r,choisies,intro='')=>{const m=compose(k,choisies,{dits,sujet});r.sources=[...src(m.faits),...sources].slice(0,4);const dernierTexte=m.texte;const p=fin(false,dernierTexte);dire(r,(intro?intro+' ':'')+dernierTexte+p)};
   const avouer=r=>{const note=libre&&estQ&&carnet.noter(question,sujet?.title||'');r.sources=sources;dire(r,formule('aveu')+(note?' Je note ta question.':'')+(fin(true)||' '+formule('autre')))};
   dernier={question};
   const estQ=QUESTION.test(q)||request(question)||/\?\s*$/.test(question);
   const general=libre&&estQ&&!o.localOnly&&o.natural&&!GRAVE.test(q)&&!/\b(?:medicament|posologie|dose|diagnostic|symptome|suicide|arme|bombe|violence|drogue|alcool|sexualite|porno|argent|investir|legal|juridique|mot de passe|adresse|telephone)\b/.test(q);
   if(libre&&/^(?:tu preferes|tu aimes|t aimes|tu trouves|a ton avis tu|c est quoi (?:ton|ta) (?:prefere|preferee|animal|couleur))/.test(q)&&!/^a ton avis (?!tu)/.test(q))return ouvrir(o,question,sources,{debut:r=>dire(r,formule('gout'))});
   if(libre&&!estQ&&sujet){
    if(/\b(?:peur|flippant|effrayant|angoiss\w+|inquiete?)\b/.test(q))return ouvrir(o,question,sources,{debut:r=>{const x=C.find(y=>/\b(?:rassure|aucun danger|pas un danger|inoffensi\w+|ne nous menace|tres rares?)\b/.test(plat(y.t))&&y.card.id===sujet.id);x?rendre(r,[x],'Je comprends.'):dire(r,formule('peur'))}});
    if(/^(?:waouh|wouah|wahou|wow|ah|oh|trop|genial|super|incroyable|c est (?:trop|super|genial|fou|dingue|incroyable|bizarre|cool|drole|beau)|je (?:ne )?savais pas|j adore ca|cool|stylee?|ce serait|dommage|la chance)\b/.test(q))return ouvrir(o,question,sources,{debut:r=>{const x=neuve();x?rendre(r,[x],formule('surprise')):dire(r,formule('surprise')+' '+formule('autre'))}});
    if(/^(?:moi )?(?:j (?:adore|aime)|je suis (?:fan|passionnee?))/.test(q)){const x=neuve();return ouvrir(o,question,sources,{debut:r=>x?rendre(r,[x],formule('plaisir')):dire(r,formule('plaisir')+' '+formule('autre'))})}
    if(/^(?:moi )?je (?:trouve|pense|crois)\b/.test(q)&&!/\bje (?:pense|crois) qu\w* (?:c est|il y a|les?|la)\b/.test(q))return naturel([],formule('avis'),'causerie');
    if(/^(?:moi(?: aussi)?|je|j|on)\b/.test(q)&&!/^je (?:veux|voudrais) savoir/.test(q))return naturel([],formule('moi'),'causerie');
   }
   // « Parle-moi de X », « et X ? » : le début de la fiche, sans détour.
   if(sujet&&(NOUVEAU.test(q)||mots(question).length&&q.split(' ').length<=4&&!estQ)&&mots(question).every(w=>mots(sujet.title+' '+(sujet.alias||'')).includes(w))||sujet&&/^et (?:l |le |la |les )?[a-z ]{3,30}$/.test(q)&&neuf&&!lastSources.length){const m=morceaux(sujet,-1),t=m.P.slice(0,sujet.recit?9:4).join(' '),refs=src([{card:sujet,part:-1,texte:t}]);if(o.natural&&!o.localOnly&&libre)return naturel(refs,t);return ouvrir(o,question,refs,{debut:r=>{const p=pisteDe(sujet,[...dits,t]);if(p&&libre)attente=p;dire(r,t+(p&&libre?' '+formule('suite',p.titre):''))}});}
   if(!C.length){
    if(general)return naturel([],ecrit('Je ne suis pas sûre de la réponse. On peut en parler avec un adulte ou chercher ensemble une autre question.'),'culture');
    if(libre&&fil&&!estQ&&!o.localOnly&&o.natural)return naturel([],ecrit('Je t’écoute. Qu’est-ce que tu veux dire exactement ?'),'causerie');
    return libre||fil||!demande(question)?ouvrir(o,question,sources,{debut:avouer}):Promise.resolve({status:'fallback',text:''});
   }
   // « Le roi, il est mort ? » sans sujet connu : on ne devine pas de qui il s'agit.
   if(!sujet&&/\b(?:il|elle|ils|elles) (?!y |existe|faut|pleut|neige)/.test(q)&&!C.some(x=>couvre(x.card,mots(question))))return ouvrir(o,question,sources,{debut:avouer});
   // Le mode conversationnel utilise des passages sélectionnés de façon locale.
   // Le mode historique de choix numérique reste disponible pour les usages de contrôle.
   if(o.natural&&!o.localOnly&&libre){
    const L=choixDirect(C,cherche,sujet,false),m=L.length?compose(k,L,{dits,sujet}):null;
    const refs=(m?.faits?.length?[...src(m.faits),...sources]:sources).filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i).slice(0,3);
    if(m?.texte&&refs.length)return naturel(refs,m.texte);
    if(general)return naturel([],ecrit('Je ne suis pas sûre de la réponse. Peux-tu préciser ta question ?'),'culture');
    if(refs.length)return naturel(refs,ecrit('Je n’ai pas assez d’informations pour être sûre. Peux-tu préciser ta question ?'));
   }
   // Ancien mode contrôlé : le modèle choisit les passages.
   const liste=C.map((x,i)=>(i+1)+') '+(x.card.id!==sujet?.id?'['+clean(x.card.title,60)+'] ':'')+ensemble(x.card,x.part,x.i).texte.slice(-330)).join('\n'),dit=history.slice(-2).map(h=>(h.role==='user'?'Elle':'Lilo')+' : '+wordClip(h.text,140)).join('\n');
   const envoi=[{id:'phrases',title:'Phrases'+(sujet?' sur '+clean(sujet.title,60):''),g:'',s:'',rule:'',ex:'',recit:liste,src:''}];
   if(o.localOnly)return ouvrir(o,question,sources,{debut:r=>{const L=choixDirect(C,cherche,sujet,false);L.length?rendre(r,L):avouer(r)}});
   return demander(o,question,envoi,{context:{grade:clean(o.grade,20),subject:'',topic:clean(sujet?.title||'',80),mode:'choix'},history:dit?history.slice(-2):[],maxTokens:12},{choisir:null,debutChoix:true,C,preparer(r){r.choisir=t=>{const N=numeros(t,C.length),P=N&&N.length?N.map(i=>C[i-1]).filter(x=>!sujet||x.card.id===sujet.id||x.mots>0).sort((a,b)=>Math.floor(b.mots)-Math.floor(a.mots)):[],fort=P.length&&P.every(x=>!x.mots)?choixDirect(C,cherche,sujet,true,true):[],L=fort.length?fort:P.length?P:choixDirect(C,cherche,sujet,!!N);r.choix=N;L.length?rendre(r,L,libre&&!sobre&&estQ&&tour%3===1?formule('accroche'):''):avouer(r)}}});
  }
  return {run,accept,cancel,reset,rememberDirect,hasHistory,socialContinuation:(s,v)=>scope===s&&!!socialSuite(v,history),sujet:()=>sujet,busy:()=>!!active};
 }
 return {create,plainGenerated,speechGenerated,eligible,request,follow,cause,ouvre,prefere,social,priority,normalizeQuestion,secours,repli,memoire,passages,personnel,carnet,numeros,phrasesDe,candidats,compose,estRelue,sujetDe,directRecit,sourcesFor,needsSupport,supportReply};
})();
