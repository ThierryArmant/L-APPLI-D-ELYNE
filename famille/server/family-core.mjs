import crypto from 'node:crypto';
import {Buffer} from 'node:buffer';
export const random=()=>crypto.randomBytes(32).toString('base64url');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const validToken=s=>typeof s==='string' && /^[A-Za-z0-9_-]{43}$/.test(s);
const validId=s=>typeof s==='string' && /^[0-9a-f]{32}$/.test(s);
export const uid=()=>crypto.randomBytes(16).toString('hex');
export const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export const fail=(code,message)=>{throw Object.assign(new Error(message),{code})};
const MINUTE=60000;
// Minimal missed-call receipts; no audio, SDP, phone number or device token.
const MISSED_TTL=48*60*MINUTE,MAX_MISSED=20;
const receipts=db=>isObject(db.missed)?db.missed:{};
function pruneReceipts(db,t){
  const all=receipts(db);
  for(const [id,r] of Object.entries(all))if(!isObject(r)||r.until<=t||!allowed(db.devices[r.caller],db.devices[r.callee]))delete all[id];
  return all;
}

function phoneValue(value){
  if(value===undefined||value===null||value==='')return '';
  if(typeof value!=='string'||value.length>40||!/^[-+0-9 .()]*$/.test(value))fail(400,'Numéro invalide');
  let n=value.replace(/[ .()\-]/g,'');
  if(/^0[1-79][0-9]{8}$/.test(n))n='+33'+n.slice(1);
  if(!/^\+33[1-79][0-9]{8}$/.test(n))fail(400,'Numéro français ordinaire nécessaire');
  return n;
}
function nameValue(name){
  if(typeof name!=='string'||!name.trim()||name.trim().length>40||/[\u0000-\u001f]/.test(name))fail(400,'Prénom invalide');
  return name.trim();
}
function phoneUnique(db,phone,id=null){
  if(phone&&Object.values(db.devices).some(d=>d.id!==id&&d.phone===phone))fail(409,'Ce numéro est déjà associé');
  if(phone&&Object.values(db.invites).some(v=>v.phone===phone))fail(409,'Une invitation est déjà liée à ce numéro');
}
function admin(device){if(device.role!=='owner')fail(403,'Espace parent uniquement')}
export function invite(store,name,role,now=Date.now(),phone='',authorize=()=>{}){
  name=nameValue(name);phone=phoneValue(phone);
  if(!['owner','adult','child'].includes(role))fail(400,'Rôle invalide');
  const token=random();
  store.change(db=>{
    authorize(db);
    for(const [k,v] of Object.entries(db.invites))if(v.expires<=now)delete db.invites[k];
    if(Object.keys(db.invites).length>=8)fail(409,'Trop d’invitations');
    if(Object.values(db.devices).length>=8)fail(409,'Famille complète');
    if(role==='owner'&&(Object.values(db.devices).some(d=>d.role==='owner')||Object.values(db.invites).some(v=>v.role==='owner')))fail(409,'Le parent administrateur existe déjà');
    phoneUnique(db,phone);
    db.invites[hash(token)]={name,role,phone,expires:now+15*MINUTE};
  });
  return token;
}
export function revoke(store,id){
  store.change(db=>{if(!validId(id)||!db.devices[id])throw Error('unknown device');delete db.devices[id];pruneReceipts(db,Date.now())});
}
export const publicDevice=d=>({id:d.id,name:d.name,role:d.role});
const allowed=(a,b)=>a&&b&&!a.revoked&&!b.revoked&&a.id!==b.id&&(a.role!=='child'||b.role!=='child');
const other=(c,id)=>c.caller===id?c.callee:c.caller;

function response(res,status,value){
  const payload=JSON.stringify(value);
  res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','content-length':Buffer.byteLength(payload)});
  res.end(payload);
}
async function body(req){
  if(!String(req.headers['content-type']||'').startsWith('application/json'))fail(415,'JSON nécessaire');
  let n=0,parts=[];for await(const chunk of req){n+=chunk.length;if(n>32768)fail(413,'Requête trop grande');parts.push(chunk)}
  try{const x=JSON.parse(Buffer.concat(parts).toString('utf8'));if(!isObject(x))throw Error();return x}catch{fail(400,'Requête invalide')}
}
function auth(req,db){
  const m=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(String(req.headers.authorization||''));
  if(!m)fail(401,'Appareil non autorisé');
  const d=Object.values(db.devices).find(d=>!d.revoked&&d.tokenHash===hash(m[1]));
  if(!d)fail(401,'Appareil non autorisé');return d;
}

export function createFamilyRouter({store,now=()=>Date.now(),turnUrls=[],turnSecret='',stunUrls=[],iceProvider=null,notify=async()=>false,waitUntil=p=>p.catch(()=>{}),wakeAt=()=>{},bootstrapSecret='',maxCallMs=45*MINUTE}){
  if(turnUrls.length&&!turnSecret)throw Error('TURN secret required');
  if(turnUrls.some(x=>!/^turns?:[^\s]+$/.test(x))||stunUrls.some(x=>!/^stuns?:[^\s]+$/.test(x)))throw Error('invalid ICE URL');
  const calls=new Map(),rate=new Map();let scheduledAt=Infinity;
  function schedule(t){if(t<scheduledAt||scheduledAt<=now()){scheduledAt=t;wakeAt(t)}}
  function limit(key,count,window){
    const t=now();const r=rate.get(key);
    if(!r||r.end<=t){rate.set(key,{count:1,end:t+window});return}
    if(r.count>=count)fail(429,'Patiente avant de recommencer');r.count++;
  }
  function remember(c){
    const t=now();
    store.change(db=>{
      db.missed=pruneReceipts(db,t);
      // Bound the inbox, preserving any outstanding ringing receipt.
      const older=Object.entries(db.missed).filter(([,r])=>r.callee===c.callee).sort((a,b)=>a[1].at-b[1].at);
      const count=Object.values(db.missed).filter(r=>r.callee===c.callee).length;
      for(let i=0;i<Math.max(0,count-MAX_MISSED+1)&&i<older.length;i++)delete db.missed[older[i][0]];
      db.missed[c.receipt]={caller:c.caller,callee:c.callee,at:t,readyAt:c.expires,until:t+MISSED_TTL,notified:false};
    });
    schedule(c.expires);
  }
  function settle(c,missed){
    if(!c.receipt)return;
    store.change(db=>{
      const all=receipts(db),r=all[c.receipt];if(!r)return;
      if(!missed||now()-r.at<3000||!allowed(db.devices[r.caller],db.devices[r.callee]))delete all[c.receipt];
      else r.readyAt=Math.min(r.readyAt,now());
    });
    c.receipt=null;
  }
  async function sendPush(deviceId,token,callId,expires,kind){
    let status='failed';
    try{status=(await notify(token,callId,expires,kind))===false?'unconfigured':'accepted';}catch{}
    // Record only delivery-to-FCM diagnostics. Accepted is NOT delivery to the phone.
    if(kind!=='family_missed')try{store.change(db=>{
      const device=db.devices[deviceId];if(device&&device.pushToken===token){device.pushStatus=status;device.pushCheckedAt=now();}
    });}catch{}
    return status;
  }
  function refreshReceipts(snapshot=store.read()){
    const t=now(),all=receipts(snapshot);
    if(Object.entries(all).some(([,r])=>!isObject(r)||r.until<=t||!allowed(snapshot.devices[r.caller],snapshot.devices[r.callee])||(!r.notified&&r.readyAt<=t))){
      const pending=store.change(db=>{
        db.missed=pruneReceipts(db,t);const out=[];
        for(const [id,r] of Object.entries(db.missed))if(!r.notified&&r.readyAt<=t){
          r.notified=true;const device=db.devices[r.callee];if(device?.pushToken)out.push({id,deviceId:device.id,token:device.pushToken,expires:r.until});
        }
        return out;
      });
      snapshot=store.read();
      for(const r of pending)waitUntil(sendPush(r.deviceId,r.token,r.id,r.expires,'family_missed'));
    }
    let next=Infinity;
    for(const r of Object.values(receipts(snapshot)))next=Math.min(next,r.until,r.notified?Infinity:r.readyAt);
    if(Number.isFinite(next)&&next>t)schedule(next);
    return snapshot;
  }
  function sweep(db){
    let changed=false;
    for(const [id,c] of calls)if(c.expires<=now()||now()-c.seenCaller>18000||(c.state==='accepted'&&now()-c.seenCallee>18000)||!allowed(db.devices[c.caller],db.devices[c.callee])){
      if(c.state==='ringing'){settle(c,allowed(db.devices[c.caller],db.devices[c.callee]));changed=true;}
      calls.delete(id);
    }
    for(const [id,r] of rate)if(r.end<=now())rate.delete(id);
    return refreshReceipts(changed?store.read():db);
  }
  function missedFor(db,d){
    return Object.entries(receipts(db)).filter(([,r])=>r.callee===d.id&&r.readyAt<=now()&&r.until>now()&&allowed(d,db.devices[r.caller]))
      .sort((a,b)=>b[1].at-a[1].at).slice(0,MAX_MISSED).map(([id,r])=>({id,at:r.at,peer:publicDevice(db.devices[r.caller])}));
  }
  const activeFor=id=>[...calls.values()].find(c=>c.caller===id||c.callee===id);
  function callFor(id,device){
    if(!validId(id))fail(404,'Appel indisponible');
    const c=calls.get(id);if(!c||![c.caller,c.callee].includes(device.id))fail(404,'Appel indisponible');return c;
  }
  function view(c,d,db){
    const peer=db.devices[other(c,d.id)];
    return {id:c.id,state:c.state,role:c.caller===d.id?'caller':'callee',peer:publicDevice(peer),expires:c.expires,
      signals:c.signals.filter(s=>s.to===d.id).map(({seq,kind,value})=>({seq,kind,value}))};
  }
  function ice(d){
    const servers=stunUrls.length?[{urls:stunUrls}]:[];
    if(turnUrls.length){
      const username=Math.floor((now()+60*MINUTE)/1000)+':'+d.id;
      const credential=crypto.createHmac('sha1',turnSecret).update(username).digest('base64');
      servers.push({urls:turnUrls,username,credential});
    }
    return servers;
  }
  function signalValue(kind,value){
    if(kind==='offer'||kind==='answer'){
      if(typeof value!=='string'||value.length>24000||!/^v=0(?:\r?\n)/.test(value))fail(400,'Description audio invalide');
      const media=value.split(/\r?\n/).filter(l=>l.startsWith('m='));
      if(media.length!==1||!media[0].startsWith('m=audio '))fail(400,'Audio uniquement');
      return value;
    }
    if(kind==='ice'){
      if(!isObject(value)||typeof value.candidate!=='string'||value.candidate.length>2048||!/^candidate:/.test(value.candidate))fail(400,'Candidat invalide');
      const out={candidate:value.candidate};
      if(value.sdpMid!==null&&value.sdpMid!==undefined){if(typeof value.sdpMid!=='string'||value.sdpMid.length>30)fail(400,'Candidat invalide');out.sdpMid=value.sdpMid}
      if(value.sdpMLineIndex!==null&&value.sdpMLineIndex!==undefined){if(value.sdpMLineIndex!==0)fail(400,'Audio uniquement');out.sdpMLineIndex=0}
      if(out.sdpMid===undefined&&out.sdpMLineIndex===undefined)fail(400,'Candidat invalide');
      if(value.usernameFragment!==undefined&&value.usernameFragment!==null){if(typeof value.usernameFragment!=='string'||value.usernameFragment.length>256)fail(400,'Candidat invalide');out.usernameFragment=value.usernameFragment}
      return out;
    }
    fail(400,'Signal invalide');
  }
  async function handler(req,res){
    try{
      if(req.url.split('?')[0]==='/v1/health'&&req.method==='GET')return response(res,200,{ok:true});
      const address=req.socket.remoteAddress||'unknown';
      if(req.url==='/v1/bootstrap'&&req.method==='POST'){
        limit('bootstrap',12,MINUTE);
        const given=String(req.headers.authorization||'').replace(/^Bearer /,'');
        if(!validToken(bootstrapSecret)||!validToken(given)||!crypto.timingSafeEqual(Buffer.from(given),Buffer.from(bootstrapSecret)))fail(404,'Action inconnue');
        const b=await body(req);
        const token=invite(store,b.name,'owner',now(),b.phone);
        return response(res,200,{invite:token,expires:now()+15*MINUTE});
      }
      // An explicit recovery request uses the existing offline bootstrap authority.
      // It does not create an owner or invalidate the old device until enrollment.
      // Keep this grant outside db.invites so older deployments cannot redeem it.
      if(req.url==='/v1/bootstrap/recover'&&req.method==='POST'){
        limit('owner-recovery',6,MINUTE);
        const given=String(req.headers.authorization||'').replace(/^Bearer /,'');
        if(!validToken(bootstrapSecret)||!validToken(given)||!crypto.timingSafeEqual(Buffer.from(given),Buffer.from(bootstrapSecret)))fail(404,'Action inconnue');
        const b=await body(req);if(b.confirm!=='reprise-parent')fail(400,'Confirmation de reprise nécessaire');
        const token=random(),expires=now()+15*MINUTE;
        store.change(db=>{
          const owners=Object.values(db.devices).filter(d=>d.role==='owner'&&!d.revoked);
          if(owners.length!==1)fail(409,'Administrateur unique introuvable');
          const owner=owners[0];
          db.ownerRecovery={hash:hash(token),id:owner.id,previous:owner.tokenHash,expires};
        });
        return response(res,200,{invite:token,expires});
      }
      if(req.url==='/v1/enroll'&&req.method==='POST'){
        limit('enroll-global',40,MINUTE);limit('enroll:'+address,10,MINUTE);
        const b=await body(req);if(!validToken(b.invite))fail(403,'Invitation invalide ou expirée');
        const result=store.change(db=>{
          const k=hash(b.invite),v=db.invites[k];
          const recovery=db.ownerRecovery;
          if(recovery?.hash===k){
            const owner=db.devices[recovery.id];
            if(recovery.expires<=now()||!owner||owner.revoked||owner.role!=='owner'||owner.tokenHash!==recovery.previous)fail(403,'Invitation invalide ou expirée');
            if(activeFor(owner.id))fail(409,'Termine l’appel en cours avant la reprise');
            const token=random();owner.tokenHash=hash(token);
            delete owner.pushToken;delete owner.pushStatus;delete owner.pushCheckedAt;
            delete db.ownerRecovery;
            return {token,self:publicDevice(owner)};
          }
          if(!v||v.expires<=now())fail(403,'Invitation invalide ou expirée');
          if(Object.values(db.devices).filter(d=>!d.revoked).length>=8)fail(409,'Famille complète');
          const token=random(),id=uid();const device={id,name:v.name,role:v.role,phone:v.phone||'',tokenHash:hash(token)};
          db.devices[id]=device;delete db.invites[k];return {token,self:publicDevice(device)};
        });
        return response(res,200,result);
      }
      // Consume/validate the body before auth snapshot + mutation; no stale request races.
      const b=req.method==='POST'?await body(req):{};
      let db=store.read();const d=auth(req,db);db=sweep(db);
      limit('request:'+d.id,240,MINUTE);
      if(req.url==='/v1/state'&&req.method==='GET'){
        const c=activeFor(d.id);
        if(c){if(c.caller===d.id)c.seenCaller=now();else c.seenCallee=now()}
        const current=db,self=current.devices[d.id];
        return response(res,200,{self:publicDevice(self),contacts:Object.values(current.devices).filter(p=>allowed(self,p)).map(publicDevice),call:c?view(c,d,current):null,missed:missedFor(current,self),delivery:{registered:!!self.pushToken,status:self.pushStatus||'unknown',checkedAt:self.pushCheckedAt||null}});
      }
      if(req.url==='/v1/ice'&&req.method==='GET'){
        const c=activeFor(d.id);if(!c||c.state!=='accepted')fail(409,'Appel non accepté');
        limit('ice:'+d.id,4,MINUTE);
        if(iceProvider){
          const result=await iceProvider();
          // Revocation or hangup while TURN credentials were generated invalidates the response.
          if(calls.get(c.id)!==c||!allowed(store.read().devices[c.caller],store.read().devices[c.callee]))fail(404,'Appel indisponible');
          return response(res,200,result);
        }
        return response(res,200,{iceServers:ice(d),turnConfigured:turnUrls.length>0});
      }
      if(req.url==='/v1/admin/state'&&req.method==='GET'){
        admin(d);return response(res,200,{contacts:Object.values(db.devices).map(p=>({...publicDevice(p),phone:p.phone||''})),
          invitations:Object.values(db.invites).filter(x=>x.expires>now()).map(({name,role,phone,expires})=>({name,role,phone,expires}))});
      }
      if(req.url==='/v1/admin/invite'&&req.method==='POST'){
        admin(d);if(!['adult','child'].includes(b.role))fail(400,'Rôle invalide');
        limit('invite:'+d.id,8,MINUTE);
        const token=invite(store,b.name,b.role,now(),b.phone,current=>admin(auth(req,current)));
        return response(res,200,{invite:token,expires:now()+15*MINUTE});
      }
      if(req.url==='/v1/admin/modify'&&req.method==='POST'){
        admin(d);const name=nameValue(b.name),phone=phoneValue(b.phone);
        store.change(current=>{
          admin(auth(req,current));const target=validId(b.id)?current.devices[b.id]:null;
          if(!target)fail(404,'Appareil inconnu');
          for(const [k,v] of Object.entries(current.invites))if(v.expires<=now())delete current.invites[k];
          phoneUnique(current,phone,target.id);target.name=name;target.phone=phone;
        });
        return response(res,200,{ok:true});
      }
      if(req.url==='/v1/admin/revoke'&&req.method==='POST'){
        admin(d);store.change(current=>{const owner=auth(req,current);admin(owner);
          if(!validId(b.id)||!current.devices[b.id]||b.id===owner.id)fail(400,'Appareil non révocable');delete current.devices[b.id];pruneReceipts(current,now())});
        sweep(store.read());return response(res,200,{ok:true});
      }

      if(req.url==='/v1/push'&&req.method==='POST'){
        if(typeof b.token!=='string'||b.token.length<20||b.token.length>4096||!/^[A-Za-z0-9_:\-]+$/.test(b.token))fail(400,'Jeton invalide');
        store.change(current=>{const dev=auth(req,current);if(dev.pushToken!==b.token){dev.pushToken=b.token;delete dev.pushStatus;delete dev.pushCheckedAt}});return response(res,200,{ok:true});
      }
      if(req.url==='/v1/missed/ack'&&req.method==='POST'){
        if(!Array.isArray(b.ids)||b.ids.length<1||b.ids.length>MAX_MISSED||!b.ids.every(validId))fail(400,'Liste invalide');
        store.change(current=>{
          const dev=auth(req,current),all=receipts(current);
          for(const id of b.ids){const r=all[id];if(r&&r.callee===dev.id&&r.readyAt<=now())delete all[id];}
        });
        return response(res,200,{ok:true});
      }
      if(req.url==='/v1/push/test'&&req.method==='POST'){
        limit('push-test:'+d.id,3,MINUTE);
        if(!d.pushToken)fail(409,'Notifications non enregistrées sur le serveur');
        const status=await sendPush(d.id,d.pushToken,uid(),now()+40_000,'family_test');
        return response(res,200,{status});
      }
      if(req.url==='/v1/dial'&&req.method==='POST'){
        limit('dial:'+d.id,6,MINUTE);
        const peer=validId(b.to)?db.devices[b.to]:null;
        if(!allowed(d,peer))fail(404,'Contact non autorisé');
        if(activeFor(d.id)||activeFor(peer.id))fail(409,'Un appel est déjà en cours');
        const c={id:uid(),receipt:uid(),caller:d.id,callee:peer.id,state:'ringing',expires:now()+40000,seenCaller:now(),seenCallee:0,signals:[],seq:0};
        remember(c);calls.set(c.id,c);
        if(peer.pushToken)waitUntil(sendPush(peer.id,peer.pushToken,c.id,c.expires,'family_call'));
        return response(res,200,{call:view(c,d,db)});
      }
      if(req.url==='/v1/accept'&&req.method==='POST'){
        const c=callFor(b.call,d);if(c.callee!==d.id||c.state!=='ringing')fail(409,'Appel indisponible');
        settle(c,false);c.state='accepted';c.expires=now()+maxCallMs;c.seenCallee=now();return response(res,200,{call:view(c,d,db)});
      }
      if(req.url==='/v1/hangup'&&req.method==='POST'){
        const c=callFor(b.call,d);if(c.state==='ringing')settle(c,d.id===c.caller);calls.delete(c.id);refreshReceipts();return response(res,200,{ok:true});
      }
      if(req.url==='/v1/signal'&&req.method==='POST'){
        const c=callFor(b.call,d);if(c.state!=='accepted')fail(409,'Appel non accepté');
        if(c.signals.length>=160)fail(429,'Trop de signaux');
        const kind=b.kind,v=signalValue(kind,b.value);
        if(kind==='offer'&&(d.id!==c.caller||c.signals.some(s=>s.kind==='offer')))fail(409,'Offre invalide');
        if(kind==='answer'&&(d.id!==c.callee||!c.signals.some(s=>s.kind==='offer')||c.signals.some(s=>s.kind==='answer')))fail(409,'Réponse invalide');
        c.signals.push({seq:++c.seq,from:d.id,to:other(c,d.id),kind,value:v});
        return response(res,200,{ok:true});
      }
      fail(404,'Action inconnue');
    }catch(e){if(!res.headersSent)response(res,Number.isInteger(e.code)&&e.code>=400&&e.code<=599?e.code:500,{error:Number.isInteger(e.code)?e.message:'Service indisponible'});else res.end()}
  }
  return {handler,cleanup:()=>{try{sweep(store.read())}catch{calls.clear()}}};
}

// FCM HTTP v1, optional: sends only a generic invitation ID and deadline, no caller name or content.
export function makePush(credentials){
  if(!credentials)return async()=>false;
  const key=credentials.private_key,email=credentials.client_email,project=credentials.project_id;
  if(!key||!email||!project||!/^[a-z0-9-]+$/.test(project))throw Error('invalid FCM credentials');
  let cached=null;
  async function access(){
    if(cached&&cached.until>Date.now())return cached.token;
    const t=Math.floor(Date.now()/1000),enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
    const head=enc({alg:'RS256',typ:'JWT'}),claim=enc({iss:email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:'https://oauth2.googleapis.com/token',iat:t,exp:t+3600});
    const jwt=head+'.'+claim,signature=crypto.sign('RSA-SHA256',Buffer.from(jwt),key).toString('base64url');
    const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jwt+'.'+signature}),signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error('push auth failed');const data=await r.json();cached={token:data.access_token,until:Date.now()+Math.max(0,data.expires_in-60)*1000};return cached.token;
  }
  return async(token,call,expires,kind='family_call')=>{
    const remaining=Math.max(0,Math.floor((expires-Date.now())/1000));if(!remaining)return false;
    if(!['family_call','family_missed','family_test'].includes(kind))throw Error('invalid notification kind');
    const bearer=await access();
    const r=await fetch('https://fcm.googleapis.com/v1/projects/'+project+'/messages:send',{method:'POST',headers:{authorization:'Bearer '+bearer,'content-type':'application/json'},body:JSON.stringify({message:{token,data:{type:kind,call,expires:String(expires)},android:{priority:kind==='family_missed'?'NORMAL':'HIGH',ttl:remaining+'s'}}}),signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error('push failed');return true;
  };
}

