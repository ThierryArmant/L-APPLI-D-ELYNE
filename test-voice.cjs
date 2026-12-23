const fs=require('fs'),assert=require('assert'),vm=require('vm');
const ctx={setTimeout,clearTimeout,console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/music-voice.js','utf8')+';globalThis.voice=musicVoice',ctx);
const v=ctx.voice, tracks=[{title:'Recommence-moi',artist:'Santa',album:'Recommence-moi'},{title:'Eva',artist:'Santa',album:'Recommence-moi'},{title:'Briller (version française de Golden)',artist:'HUNTR/X',album:'KPop Demon Hunters'},{title:'RÓA',artist:'VÆB',album:'RÓA'}];
for(const [text,type] of [['Tess, mets du Santa','group'],['Joue Briller','play'],['mets du Kpop Demon Hunters','group'],['joue roa','play'],['Pause','pause'],['Chanson suivante','next'],['plus fort','volume'],['ajoute à mes favoris','like'],['ouvre YouTube','unknown'],['cherche des vidéos','unknown'],['joue une chanson inexistante','unknown'],['Tess, mes favoris','favorites'],['Bonjour Tess','talk'],['Qui es-tu','talk'],['Je suis triste','talk'],['Que me conseilles-tu','suggest'],['Oui','answer'],['Qui chante','now'],['Quels artistes j’ai','catalog']])assert.equal(v.parse(text,tracks).type,type,text);
(async()=>{
 let starts=0,commands=[];
 const button={setAttribute(){},textContent:''},setup={},status={};
 const x=v.create({button,setup,status,onCommand:t=>commands.push(t),allowed:()=>true});
 await button.onclick();assert.equal(starts,0);assert(status.textContent.includes('indisponible'));
 class Rec{static async available(){return 'downloadable'}start(){starts++}abort(){}stop(){}}
 Object.defineProperty(Rec.prototype,'processLocally',{writable:true,value:false});
 ctx.SpeechRecognition=Rec;await button.onclick();assert.equal(starts,0);
 Rec.available=async()=> 'available';let old=Rec.prototype.start;Rec.prototype.start=function(){assert.equal(this.processLocally,true);starts++;this.onstart();this.onresult({results:[[{transcript:'pause'}]]})};
 await button.onclick();assert.equal(starts,1);assert.deepEqual(commands,['pause']);
 Rec.prototype.start=old;await button.onclick();x.cancel();assert.equal(starts,2);
 console.log('19 commandes et dialogues + 4 scénarios micro local validés');
})().catch(e=>{console.error(e);process.exit(1)});
