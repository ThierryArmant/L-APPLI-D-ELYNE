import { DurableObject } from 'cloudflare:workers';
import { createFamilyRouter, makePush } from '../family-core.mjs';
import { durableStore, managedIce, adaptRequest } from './adapter.mjs';

export class FamilyState extends DurableObject {
  constructor(ctx,env){
    super(ctx,env);this.storage=ctx.storage;this.alarmQueue=Promise.resolve();
    this.router=createFamilyRouter({
      store:durableStore(ctx.storage),bootstrapSecret:env.FAMILY_BOOTSTRAP_SECRET||'',
      iceProvider:managedIce(env),
      notify:makePush(env.FCM_SERVICE_ACCOUNT_JSON?JSON.parse(env.FCM_SERVICE_ACCOUNT_JSON):null),
      waitUntil:p=>ctx.waitUntil(p),
      wakeAt:t=>{this.alarmQueue=this.alarmQueue.catch(()=>{}).then(()=>this.schedule(t));ctx.waitUntil(this.alarmQueue)}
    });
  }
  async schedule(t){
    // One alarm per object; no timer or network work while idle.
    const old=await this.storage.getAlarm();
    if(old===null||old>t||old<=Date.now())await this.storage.setAlarm(Math.max(Date.now()+1,t));
  }
  async alarm(){this.router.cleanup();await this.alarmQueue;}
  async fetch(request){return adaptRequest(request,this.router);}
}

export default {
  async fetch(request,env){
    const u=new URL(request.url);
    if(!u.pathname.startsWith('/v1/')||!['GET','POST'].includes(request.method))return new Response('Not found',{status:404});
    // workerd local does not implement jurisdiction restrictions; production defaults to EU.
    const ns=env.FAMILY_TEST_LOCAL==='1'?env.FAMILY:env.FAMILY.jurisdiction('eu');
    return ns.get(ns.idFromName('private-family-v1')).fetch(request);
  }
};
