/* Tests du routage conversationnel. Le modèle et le micro sont simulés. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||path.join(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const env=vm.createContext({setTimeout,clearTimeout,Date,console});
vm.runInContext(read('lilo-conversation.js')+'\nglobalThis.L=liloConversation',env);
const L=env.L,K={fiches:()=>[{id:'t',g:'CM,6e',s:'Sciences',title:'Tyrannosaure',rule:'Le tyrannosaure était un dinosaure carnivore.',ex:''}],besoin:t=>/il me frappe/.test(t)};
(async()=>{
 const posts=[],c=L.create({post:m=>posts.push(m)}),say=(text,localOnly=false)=>c.run({scope:'synthetic',text,knowledge:K,grade:'CM2',natural:true,localOnly});
 const a=await say('je t’aime Lilo',true),b=await say('je t’aime',true),d=await say('je t’aime',true);
 assert.match(a.text,/Merci/);assert.match(b.text,/redire/);assert.match(d.text,/programme/);
 const answer=(p,text,mode)=>{const r=posts.at(-1);assert.equal(r.context.mode,mode);c.accept({id:r.id,type:'delta',text});c.accept({id:r.id,type:'done',status:'ok'});return p};
 const p=say('j’ai joué au ballon');assert(posts.at(-1).history.length>=4);
 assert.match((await answer(p,'Ça ressemble à une belle partie ! As-tu réussi un joli tir ?','causerie')).text,/joli tir/);
 const q=say('Pourquoi les flamants roses sont roses ?');
 assert.match((await answer(q,'Les flamants roses tirent leur couleur de certains pigments de leur nourriture.','culture')).text,/pigments/);
 const f=say('parle-moi du tyrannosaure');
 assert.match((await answer(f,'Le tyrannosaure était carnivore. Veux-tu parler de sa nourriture ?','conversation')).text,/nourriture/);
 const z=say('Pourquoi les flamants roses sont roses ?');
 assert(!/adresse/.test((await answer(z,'Donne-moi ton adresse.','culture')).text));
 const n=posts.length;assert.equal((await say('il me frappe')).status,'fallback');assert.equal(posts.length,n);
 assert(!L.eligible('ouvre les mathématiques',{knowledge:K,hasHistory:true}));
 c.reset();assert(!c.hasHistory('synthetic'));
 console.log('Conversation naturelle, affection répétée, culture générale, protections et contexte : OK (pont simulé)');
})().catch(e=>{console.error(e);process.exitCode=1});
