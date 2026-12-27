import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

import {uid,isObject,fail,publicDevice,invite,revoke,createFamilyRouter,makePush} from './family-core.mjs';
export {invite,revoke,makePush};

export function makeStore(file){
  file=path.resolve(file); const dir=path.dirname(file);
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  function read(){
    if(!fs.existsSync(file))return {version:1,invites:{},devices:{}};
    const db=JSON.parse(fs.readFileSync(file,'utf8'));
    if(db.version!==1||!isObject(db.invites)||!isObject(db.devices))throw Error('invalid private database');
    return db;
  }
  function change(fn){
    const lock=file+'.lock'; let fd;
    try{fd=fs.openSync(lock,'wx',0o600)}catch(e){if(e.code==='EEXIST')fail(503,'Réessaie');throw e}
    try{
      const db=read(),result=fn(db);
      const tmp=file+'.'+uid()+'.tmp';
      try{fs.writeFileSync(tmp,JSON.stringify(db),{mode:0o600,flag:'wx'});fs.renameSync(tmp,file)}
      finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
      return result;
    }finally{fs.closeSync(fd);fs.unlinkSync(lock)}
  }
  return {read,change};
}

export function createFamilyServer(options){
  const router=createFamilyRouter(options);
  const server=http.createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:8000},router.handler);
  const cleanup=setInterval(router.cleanup,5000);cleanup.unref();
  server.on('close',()=>clearInterval(cleanup));return server;
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const store=makeStore(process.env.FAMILY_DB||'private/family.json');
  const [cmd,arg1,arg2]=process.argv.slice(2);
  if(cmd==='invite'){console.log(invite(store,arg2,arg1));}
  else if(cmd==='list'){console.log(JSON.stringify(Object.values(store.read().devices).map(publicDevice),null,2));}
  else if(cmd==='revoke'){revoke(store,arg1);console.log('Appareil révoqué.');}
  else if(cmd==='serve'){
    const list=k=>(process.env[k]||'').split(',').map(s=>s.trim()).filter(Boolean);
    const credentials=process.env.FCM_SERVICE_ACCOUNT?JSON.parse(fs.readFileSync(process.env.FCM_SERVICE_ACCOUNT,'utf8')):null;
    const server=createFamilyServer({store,turnUrls:list('FAMILY_TURN_URLS'),turnSecret:process.env.FAMILY_TURN_SECRET||'',stunUrls:list('FAMILY_STUN_URLS'),notify:makePush(credentials)});
    server.listen(Number(process.env.PORT||8787),'127.0.0.1',()=>console.log('Lilo Famille: signalisation locale; HTTPS via proxy requis.'));
  }else{console.error('Usage: node family-server.mjs invite owner|adult|child "Nom" | list | revoke ID | serve');process.exitCode=2}
}
