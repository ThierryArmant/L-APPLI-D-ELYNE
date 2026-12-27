'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const source=fs.readFileSync(path.join(root,'music-volume.js'),'utf8');
const env=vm.createContext({});vm.runInContext(source+';globalThis.M=musicVolume;',env);
class Element{
 constructor(){this.handlers={};this.textContent='';this.value='';this.attrs={}}
 addEventListener(name,fn){this.handlers[name]=fn}
 fire(name){this.handlers[name]?.()}
 setAttribute(k,v){this.attrs[k]=v}
}
class Audio extends Element{
 constructor(){super();this.volume=1;this.paused=false}
 pause(){this.paused=true}
}
const music=new Audio(),exercise=new Audio(),slider=new Element(),display=new Element();
const c=env.M.create(music,slider,display);
assert.equal(music.volume,.7);assert.equal(slider.max,'0.7');assert.equal(display.textContent,'70 %');
slider.value='1';slider.fire('input');assert.equal(music.volume,.7);assert.equal(slider.value,'0.7');
for(let i=0;i<30;i++)c.adjust(.1);
assert.equal(c.get(),.7);assert.equal(music.volume,.7);
c.set(.4);c.duck();assert.equal(music.volume,.18);c.adjust(.1);assert.equal(music.volume,.18);c.restore();
assert.equal(music.volume,.5);assert.equal(display.textContent,'50 %');
c.set(.1);c.duck();assert.equal(music.volume,.1);c.restore();assert.equal(music.volume,.1);
c.set(5);c.set(NaN);c.set(Infinity);assert.equal(music.volume,.7);
music.volume=1;music.fire('volumechange');assert.equal(music.volume,.7);
music.volume=1;assert.equal(c.beforePlay(),true);assert.equal(music.volume,.7);
c.set(-1);assert.equal(music.volume,0);c.restore();assert.equal(music.volume,0);
assert.equal(exercise.volume,1,'Exercices inchangés');
const unsupported=new Audio();Object.defineProperty(unsupported,'volume',{get:()=>1,set:()=>{}});
const u=env.M.create(unsupported,new Element(),new Element());assert.equal(u.beforePlay(),false);assert.equal(unsupported.paused,true);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const college=fs.readFileSync(path.join(root,'college.html'),'utf8');
assert.match(html,/id=songVolume min=0 max=\.7 step=\.05 value=\.7/);
assert.match(html,/music-volume\.js\?v=1/);
assert.match(html,/songLevel=musicVolume\.create\(audio,ui\('songVolume'\),ui\('songVolumeValue'\)\)/);
assert.doesNotMatch(html,/\baudio\.volume\b|\bvoiceVolume\b/);
assert.match(html,/if\(!songLevel\.beforePlay\(\)\).*\n\s*try\{const playing=audio\.play\(\)/);
assert.equal((html.match(/\baudio\.play\(/g)||[]).length,1);
assert.match(html,/cmd\.type==='volume'\)\{const n=songLevel\.adjust\(cmd\.delta\)/);
assert.match(html,/const player=new Audio\(\)/);
assert.doesNotMatch(college,/musicVolume\.create|songLevel/);
assert.match(college,/primary\('musique'\)/);
assert.match(sw,/'music-volume\.js'/);
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
console.log('V25 : plafond 70 % au démarrage, curseur, commandes vocales, restauration voix, reprise et garde ; lecteur pédagogique indépendant : OK.');
