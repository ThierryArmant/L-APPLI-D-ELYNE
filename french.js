const times=['Présent','Imparfait','Futur','Passé simple','Passé composé','Plus-que-parfait']
const verbs={}
function verb(v,g,p,imp,fut,ps,pp,aux=false){
 let stem=(root,end)=>end.split(' ').map(e=>root+e)
 let forms=[p.split(' '),stem(imp,'ais ais ait ions iez aient'),stem(fut,'ai as a ons ez ont'),ps.split(' ')]
 for(let a of (aux?['suis es est sommes êtes sont','étais étais était étions étiez étaient']:['ai as a avons avez ont','avais avais avait avions aviez avaient']))forms.push(a.split(' ').map((x,j)=>x+' '+pp+(aux?(j===5?'es':j>=3?'s':''):'')))
 verbs[v]={g,forms,pp,aux}
}
for(let v of 'crier étudier chanter aimer regarder jouer parler marcher dessiner sauter écouter travailler tomber arriver aider préparer observer'.split(' ')){
 let r=v.slice(0,-2),f=t=>t.split(' ').map(e=>r+e).join(' ')
 verb(v,1,f('e es e ons ez ent'),r,v,f('ai as a âmes âtes èrent'),r+'é',['tomber','arriver'].includes(v))
}
for(let v of 'finir choisir grandir réussir rougir réfléchir bâtir remplir applaudir bondir ralentir nourrir'.split(' ')){
 let r=v.slice(0,-2),f=t=>t.split(' ').map(e=>r+e).join(' ')
 verb(v,2,f('is is it issons issez issent'),r+'iss',v,f('is is it îmes îtes irent'),r+'i')
}
for(let line of [
'être|suis es est sommes êtes sont|ét|ser|fus fus fut fûmes fûtes furent|été',
'avoir|ai as a avons avez ont|av|aur|eus eus eut eûmes eûtes eurent|eu',
'aller|vais vas va allons allez vont|all|ir|allai allas alla allâmes allâtes allèrent|allé|1',
'faire|fais fais fait faisons faites font|fais|fer|fis fis fit fîmes fîtes firent|fait',
'dire|dis dis dit disons dites disent|dis|dir|dis dis dit dîmes dîtes dirent|dit',
'voir|vois vois voit voyons voyez voient|voy|verr|vis vis vit vîmes vîtes virent|vu',
'prendre|prends prends prend prenons prenez prennent|pren|prendr|pris pris prit prîmes prîtes prirent|pris',
'venir|viens viens vient venons venez viennent|ven|viendr|vins vins vint vînmes vîntes vinrent|venu|1',
'pouvoir|peux peux peut pouvons pouvez peuvent|pouv|pourr|pus pus put pûmes pûtes purent|pu',
'vouloir|veux veux veut voulons voulez veulent|voul|voudr|voulus voulus voulut voulûmes voulûtes voulurent|voulu',
'partir|pars pars part partons partez partent|part|partir|partis partis partit partîmes partîtes partirent|parti|1',
'lire|lis lis lit lisons lisez lisent|lis|lir|lus lus lut lûmes lûtes lurent|lu',
'écrire|écris écris écrit écrivons écrivez écrivent|écriv|écrir|écrivis écrivis écrivit écrivîmes écrivîtes écrivirent|écrit',
'mettre|mets mets met mettons mettez mettent|mett|mettr|mis mis mit mîmes mîtes mirent|mis',
'devoir|dois dois doit devons devez doivent|dev|devr|dus dus dut dûmes dûtes durent|dû'
]){let [v,...a]=line.split('|');verb(v,['être','avoir'].includes(v)?0:3,...a)}
for(const v of ['manger','nager','placer','commencer']){
 const r=v.slice(0,-2),soft=r.endsWith('g')?r+'e':r.slice(0,-1)+'ç'
 verb(v,1,[r+'e',r+'es',r+'e',soft+'ons',r+'ez',r+'ent'].join(' '),soft,v,['ai','as','a','âmes','âtes','èrent'].map(e=>(e==='èrent'?r:soft)+e).join(' '),r+'é')
 verbs[v].forms[1].splice(3,2,r+'ions',r+'iez')
}
const groups=['Être et avoir','1er groupe','2e groupe','3e groupe']
function conjugate(v,k,j){
 const {forms,aux}=verbs[v],x=forms[k][j]
 return (j===0&&/^[aeiouéêèîâ]/.test(x)?'j’':persons[j]+' ')+x
}
function lex(v='chanter',g=verbs[v].g){
 const list=Object.keys(verbs).filter(x=>verbs[x].g===g)
 if(!list.includes(v))v=list[0]
 const {forms,pp,aux}=verbs[v]
 show(btn('← Français','openTopic(1)')+'<h1>Mon carnet des verbes</h1>'+videoHelp('Groupes',1)+'<p>'+groups.map((x,j)=>btn(x,'lex(undefined,'+j+')',j===g?'go':'')).join(' ')+'</p><label>Verbe <select style="width:auto" onchange="lex(this.value)">'+list.map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select></label><p>'+['Être et avoir peuvent aider à former un temps composé.','Les verbes en -er, sauf aller.','Ces verbes en -ir font -issons avec nous au présent.','Attention aux changements de radical. Aller appartient à ce groupe.'][g]+'</p><aside>Participe passé • <b>'+pp+'</b> · Auxiliaire <b>'+(aux?'être':'avoir')+'</b>'+(aux?' <br>Ici, je et tu désignent un garçon, nous et vous plusieurs garçons. Pour une fille, écris « je suis '+pp+'e ».':'')+'</aside><div class=grid>'+times.map((s,k)=>'<section><b>'+s+'</b> '+videoHelp(s,1)+'<p>'+persons.map((p,j)=>conjugate(v,k,j)).join('<br>')+'</p>'+btn('M’entraîner',"levelsFor(1,"+k+",0,'verb','"+v+"')")+'</section>').join('')+'</div>')
}
function drill(v,k,manual=null){
 again=()=>drill(v,k,manual);bookId=null
 begin(shuffle([0,1,2,3,4,5]).slice(0,5).map(j=>({q:tenseItem(v,k,j,manual??record(times[k]).l),manual})))
}
function verbTask(v,k,j){
 let {g,forms,aux}=verbs[v],x=forms[k][j]
 let extra=aux&&k>=4&&[0,1,3,4].includes(j)?(j<2?' (un garçon)':' (plusieurs garçons)'):''
 return [times[k]+' • '+v+' avec « '+persons[j]+' »'+extra+'. Écris seulement le verbe conjugué.',x,[
 'Identifie le groupe et la personne. Essaie avec « maintenant ».','Pars de nous au présent sans -ons, sauf pour être. Ajoute -ais, -ais, -ait, -ions, -iez ou -aient.','Le radical du futur se termine par r. Ajoute -ai, -as, -a, -ons, -ez ou -ont.','Ce temps raconte une action terminée. Pour un verbe du premier groupe, il chante devient il chanta.', 'Utilise '+(aux?'être':'avoir')+' au présent, puis le participe passé.', 'Utilise '+(aux?'être':'avoir')+' à l’imparfait, puis le participe passé.'][k],shuffle([...new Set(forms[k])].filter(y=>y!==x)).slice(0,2),1,times[k]]
}
for(let s of times)if(!skills[1].includes(s))skills[1].push(s)
for(let [v,o] of Object.entries(verbs)){
 add(1,'Groupes',v+' • À quel groupe appartient ce verbe ?',groups[o.g],o.g===0?'Il sert à construire les temps composés.':'Regarde la terminaison puis essaie avec nous. Attention à aller.',...groups.filter(x=>x!==groups[o.g]))
 add(1,'Participes passés','Donne le participe passé de « '+v+' » au masculin singulier.',o.pp,'Essaie au passé composé avec il. Garde le mot après l’auxiliaire.',v,o.forms[2][2])
}
for(let row of [
'Les feuilles … sur le sentier.|tombent|tombe|tombes|Remplace les feuilles par elles.',
'Les … étoiles brillent.|petites|petits|petite|Étoiles est féminin pluriel.',
'Ils … fini leur dessin.|ont|on|ons|Essaie de dire avaient.',
'Le chat … sur le toit.|est|et|es|Essaie de dire était.',
'Lina … son frère partent.|et|est|es|On peut dire et puis.',
'Le chien suit … maître.|son|sont|sons|Remplace par mon.',
'Les pommes … mûres.|sont|son|sons|Remplace par étaient.',
'Il … une carte.|a|à|as|Remplace par avait.',
'Je vais … vélo.|à|a|as|Avait ne convient pas.',
'Elles sont … tôt ce matin.|arrivées|arrivé|arriver|Avec être, cherche le genre et le nombre du sujet.',
'Les garçons sont … en avance.|partis|parti|parties|Le sujet est masculin pluriel.',
'Nous avons … des poires.|ramassé|ramassées|ramasser|Avec avoir, le COD est après le verbe.',
'Tu dois … ce texte.|copier|copié|copiés|Remplace par écrire.',
'Hier, elle a … le pont.|traversé|traverser|traversée|Remplace par franchi.',
'Les lettres que tu as … sont ici.|écrites|écrit|écrits|Le COD que reprend les lettres et précède le verbe.',
'Les … gris courent.|chevaux|chevals|cheval|Le pluriel de cheval se termine en -aux.',
'La nuit, les … chassent.|hiboux|hibous|hibou|Hibou fait partie des sept noms en -ou qui prennent un x.',
'Nous … la rivière demain. (franchir)|franchirons|franchissons|franchiront|Demain indique le futur et nous commande -ons.',
'Autrefois, vous … ici. (vivre)|viviez|vivais|vivez|À l’imparfait avec vous, la terminaison est -iez.',
'Les fleurs du jardin … bon.|sentent|sent|sente|Cherche le nom principal du sujet.'
]){let [q,a,b,c,h]=row.split('|');add(1,'Dictées à trous',q,a,h,b,c)}
function flash(manual=null){
 const l=manual??record('Dictée mémoire').l
 let a=shuffle(bank.filter(a=>a[5]==='Dictées à trous').sort((a,b)=>a[0].length-b[0].length).slice(l*10,l===2?undefined:l*10+10)).sort((a,b)=>(d.seen['mémoire '+a[0]]||0)-(d.seen['mémoire '+b[0]]||0))[0],full=a[0].split(' (')[0].replace('…',a[1])
 show('<section class=exercise><small>DICTÉE MÉMOIRE · Lecture</small><div class=guide><b>Consigne</b>Lis la phrase à voix basse. Observe les accords, puis cache la phrase.</div><div class=caption>Phrase à mémoriser</div><div class=phrase>'+full+'</div>'+btn('Cacher la phrase','hideFlash()','go')+(typeof videoHelp==='function'?videoHelp('Dictée mémoire',1):'')+'<p>Tu pourras la relire pendant que tu écris.</p></section>')
 window.hideFlash=()=>{d.seen['mémoire '+a[0]]=Date.now();again=()=>flash(manual);bookId=null;begin([{manual,q:['Réécris la phrase de mémoire.',full,a[2],[],1,'Dictée mémoire']}])}
}
for(const [v,o] of Object.entries(verbs)){
 if(o.aux){
 for(const [sub,aux,end,why] of [['Lina','est','e','féminin singulier'],['Les garçons','sont','s','masculin pluriel'],['Les filles','sont','es','féminin pluriel']]){
 add(1,'Accord avec être',sub+' '+aux+' … hier. ('+v+')',o.pp+end,'Avec être, le sujet est '+why+'.',o.pp,o.pp+(end==='e'?'es':'e'))
 }}
}
for(const [noun,v,pp,end] of [['lettres','écrire','écrit','es'],['livres','lire','lu','s'],['pommes','prendre','pris','es'],['photos','regarder','regardé','es'],['dessins','faire','fait','s'],['cartes','choisir','choisi','es']]){
 add(1,'Accord avec avoir','Léa a … les '+noun+'. ('+v+')',pp,'Le COD est après le participe. Il reste au masculin singulier.',pp+end,v)
 add(1,'Accord avec avoir','Les '+noun+' que Léa a … sont ici. ('+v+')',pp+end,'Le COD « que » reprend les '+noun+' et se place avant le participe.',pp,v)
}
for(const [v,o] of Object.entries(verbs))if(o.g===1&&!o.aux){
 add(1,'É ou ER','Il va … ('+v+').',v,'Après va, on peut dire partir. Il faut un infinitif.',o.pp,o.pp+'s')
 add(1,'É ou ER','Il a … ('+v+').',o.pp,'Essaie « il a fini ». Il faut le participe passé.',v,o.pp+'s')
}
