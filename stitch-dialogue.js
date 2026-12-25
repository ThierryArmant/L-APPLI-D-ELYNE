/* V12 : continuité pédagogique hors ligne. Aucune parole brute conservée.
   Les réponses factuelles viennent exclusivement du carnet ; le modèle peut
   sélectionner un parcours parmi les interventions autorisées. */
const stitchDialogue=(()=>{
 const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(?:(?:bonjour|salut|coucou) )?(?:lilou|lilo|stitch|stich|tess)\b\s*/,'');
 const routes=[
 ['repeat',/^(?:repete|redis|tu peux repeter|peux tu repeter|je n ai pas entendu|j ai pas entendu|je ne t ai pas entendue?|relis|redis moi|encore une fois)(?: s il te plait)?$/],
 ['simpler',/^(?:plus simple|plus simplement|explique autrement|explique plus simplement|je ne comprends pas|je comprends pas|j ai pas compris|je n ai pas compris|non je ne comprends pas|non j ai pas compris|je bloque|j y arrive pas|c est trop difficile|doucement|plus doucement|pas a pas|autrement|je suis bloquee?)(?: s il te plait)?$/],
 ['example',/^(?:un exemple|un autre exemple|encore un exemple|donne moi un exemple|montre moi un exemple|tu peux me donner un exemple|avec un exemple|par exemple)(?: s il te plait)?$/],
 ['why',/^(?:pourquoi|pourquoi ca|a quoi ca sert|ca sert a quoi|quel est l interet|a quoi sert ca|pourquoi on apprend ca|a quoi ca va me servir)(?: s il te plait)?$/],
 ['method',/^(?:comment faire|comment je fais|comment ca marche|tu peux m aider|aide moi|aide|un indice|encore un indice|une autre methode|je fais comment|je commence par quoi|et ensuite|et apres|c est quoi la suite)(?: s il te plait)?$/],
 ['practice',/^(?:un exercice|des exercices|un entrainement|un exercice plus facile|je veux un exercice|fais moi un exercice|on s entraine|je veux essayer|je peux essayer)(?: s il te plait)?$/],
 ['quiz',/^(?:interroge moi|questionne moi|pose moi une question|teste moi|fais moi reviser|on fait un quiz)(?: s il te plait)?$/],
 ['thanks',/^(?:merci|merci beaucoup|super merci|j ai compris|ah j ai compris|c est bon j ai compris|c est bon|ok merci|d accord merci)(?: lilou)?$/],
 ['yes',/^(?:oui|ouais|ok|d accord|vas y|allez|volontiers|je veux bien)$/],
 ['no',/^(?:non|pas maintenant|pas vraiment|non merci)$/],
 ['hint',/^(?:je ne sais pas|je sais pas|aucune idee|je n en ai aucune idee)$/],
 ['stop',/^(?:on arrete|stop|pause|on fait une pause|j arrete|arretons)$/],
 ];
 function intent(raw){const q=norm(raw);for(const [kind,re] of routes)if(re.test(q))return kind;return null}
 const educational=/\b(?:fraction|fractionne|division|addition|soustraction|multiplication|equation|grammaire|conjugaison|orthographe|duree|heure|minute|geometrie|pythagore|thales|histoire|geographie|science|anglais|espagnol|verbe|cod|coi|lecture|proportion|decimaux|nombre|carte|photosynthese|physique|chimie)\b/;
 const request=q=>/^((?:tu peux|peux tu|est ce que tu peux) )?(?:m expliquer|expliquer|explique moi|explique|m aider|aide moi|dis moi|apprends moi|comment|pourquoi|qu est ce|c est quoi|que signifie|je voudrais comprendre|je veux comprendre|je ne comprends pas|j ai du mal)\b/.test(q);
 function rewrite(raw){const q=norm(raw);return q.replace(/^(?:(?:est ce que )?tu peux|peux tu)\s+(?:m expliquer|expliquer)\s+/,'explique ').replace(/^(?:je voudrais|je veux) comprendre\s+/,'explique ').replace(/^tu peux me dire\s+/,'explique ').replace(/^je ne comprends pas (?:les?|la|l )?\s*/,'explique ')}
 function contextual(raw){const q=norm(raw);return request(q)&&/\b(?:ca|cela|cette regle|cette etape|ce calcul|ce resultat|la regle|le calcul|la methode|le resultat|l exemple|ce mot)\b/.test(q)&&!educational.test(q)}
 function schoolQuestion(raw){const q=norm(raw);return request(q)||educational.test(q)&&/^je (?:veux|voudrais|travaille|revois|revis e|comprends)/.test(q)}
 function use(card,grade){const c=stitchRemediation.find(card?.title||'',card?.s||'');
  if(!c)return 'Cette notion te permet de comprendre la leçon et de réutiliser sa méthode dans un autre exercice.';
  const reasons={
   'durées':'Tu peux calculer combien de temps dure un trajet ou combien de temps il reste avant un rendez-vous.',
   'fractions':'Elles servent à partager équitablement, mesurer des quantités et comparer des parts.',
   'décimaux':'Ils servent à lire des prix et des mesures qui ne sont pas des nombres entiers.',
   'proportionnalité':'Elle aide à adapter une recette, comparer des prix au même tarif ou utiliser une échelle.',
   'périmètre et aire':'Tu peux distinguer la longueur de clôture nécessaire de la surface à couvrir.',
   'COD et COI':'Les repérer permet de mieux comprendre ce que le verbe relie dans une phrase.',
   'conjugaison':'Elle permet de situer les événements dans le temps et d’identifier la personne qui agit.',
   'lecture':'Comprendre un texte permet de retrouver des informations et de justifier tes idées.',
   'anglais':'L’anglais aide à comprendre et échanger avec des personnes dans de nombreux pays.',
   'espagnol':'L’espagnol aide à comprendre et échanger avec des personnes qui parlent cette langue.',
   'histoire':'Elle permet de situer des événements et de comprendre comment des sociétés ont changé.',
   'sciences':'Elles permettent de poser des questions et de vérifier des explications à partir d’observations.'
  };return reasons[c.title]||'Cette méthode t’aide à '+c.prereq.charAt(0).toLowerCase()+c.prereq.slice(1).replace(/\.$/,'')+'. Tu peux la réutiliser dans de nouveaux exercices.';
 }
 function alternate(card,step){
  const c=stitchRemediation.find(card?.title||'',card?.s||'');if(!c)return null;
  const n=Math.max(0,Number(step)||0);return c.steps[Math.min(n,c.steps.length-1)];
 }
 function plan(card,grade,step){
  const c=stitchRemediation.find(card?.title||'',card?.s||'');if(!c||!card)return [];
  return [
    {label:'Expliquer par une image ou un schéma',text:c.steps[0]+' On essaie ?'},
    {label:'Donner une seule étape de méthode',text:c.steps[Math.min(Math.max(0,step),2)]+' Dis-moi si cela t’aide.'},
    {label:'Rappeler le prérequis',text:'Pour commencer : '+c.prereq+' '+c.steps[0]},
    {label:'Expliquer l’utilité concrète',text:use(card,grade)+' Veux-tu un exemple ?'},
    {label:'Clarifier ce qui pose problème',text:'Dis-moi ce qui te bloque : les mots de la consigne, la méthode ou le calcul ?'}
  ];
 }
 return {intent,rewrite,contextual,schoolQuestion,use,alternate,plan};
})();
