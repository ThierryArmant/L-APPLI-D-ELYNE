/* Audio-only WebRTC. No capture before an explicit local call/answer. */
(function(root){
  class FamilyCallEngine{
    constructor({api,rtc,micro,remote,onStatus=()=>{},onEnded=()=>{}}){
      Object.assign(this,{api,rtc,micro,remote,onStatus,onEnded});
      this.generation=0;this.authorized=new Set();this.id=null;this.pc=null;this.stream=null;
      this.seen=new Set();this.pending=[];this.sendQueue=Promise.resolve();this.remoteSet=false;
    }
    consent(id){this.authorized.add(id)}
    isCurrent(id,g){return this.id===id&&this.generation===g}
    async send(id,g,kind,value){
      if(!this.isCurrent(id,g))return;
      return this.api('signal',{call:id,kind,value});
    }
    async start(call){
      if(!this.authorized.has(call.id))throw Error('Appel non confirmé sur cet appareil');
      this.id=call.id;const g=++this.generation;this.seen.clear();this.pending=[];this.remoteSet=false;
      this.onStatus('Connexion audio…');
      const config=await this.api('ice');
      if(!this.isCurrent(call.id,g))return;
      const stream=await this.micro({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
      if(!this.isCurrent(call.id,g)){stream.getTracks().forEach(x=>x.stop());return}
      this.stream=stream;
      if(stream.getVideoTracks().length||!stream.getAudioTracks().length)throw Error('Micro indisponible');
      const pc=this.rtc({iceServers:config.iceServers||[]});this.pc=pc;
      pc.onicecandidate=e=>{
        if(!e.candidate||!this.isCurrent(call.id,g))return;
        const c=e.candidate.toJSON?e.candidate.toJSON():e.candidate;
        this.sendQueue=this.sendQueue.catch(()=>{}).then(()=>this.send(call.id,g,'ice',c)).catch(()=>{if(this.isCurrent(call.id,g))this.end('Connexion interrompue')});
      };
      pc.ontrack=e=>{if(this.isCurrent(call.id,g))this.remote(e)};
      pc.onconnectionstatechange=()=>{
        if(!this.isCurrent(call.id,g))return;
        if(pc.connectionState==='connected')this.onStatus('En communication');
        else if(['failed','closed'].includes(pc.connectionState))this.end('Connexion interrompue');
        else if(pc.connectionState==='disconnected')this.onStatus('Connexion perturbée…');
      };
      for(const track of stream.getAudioTracks())pc.addTrack(track,stream);
      if(call.role==='caller'){
        const offer=await pc.createOffer({offerToReceiveAudio:true,offerToReceiveVideo:false});
        if(!this.isCurrent(call.id,g))return;
        await pc.setLocalDescription(offer);
        await this.send(call.id,g,'offer',pc.localDescription.sdp);
      }
    }
    async apply(call){
      if(!call||call.state!=='accepted')return;
      if(!this.id){await this.start(call)}
      if(this.id!==call.id||!this.pc)return;
      const g=this.generation,pc=this.pc;
      for(const s of [...(call.signals||[])].sort((a,b)=>a.seq-b.seq)){
        if(!this.isCurrent(call.id,g))return;
        if(this.seen.has(s.seq))continue;
        this.seen.add(s.seq);
        if(s.kind==='ice'){
          if(this.remoteSet)await pc.addIceCandidate(s.value);else this.pending.push(s.value);
        }else if((s.kind==='offer'&&call.role==='callee')||(s.kind==='answer'&&call.role==='caller')){
          await pc.setRemoteDescription({type:s.kind,sdp:s.value});this.remoteSet=true;
          for(const c of this.pending.splice(0)){if(!this.isCurrent(call.id,g))return;await pc.addIceCandidate(c)}
          if(s.kind==='offer'){
            const answer=await pc.createAnswer();
            if(!this.isCurrent(call.id,g))return;
            await pc.setLocalDescription(answer);await this.send(call.id,g,'answer',pc.localDescription.sdp);
          }
        }
      }
    }
    end(reason='Appel terminé',notify=true){
      const id=this.id;
      this.generation++;this.id=null;this.authorized.clear();this.seen.clear();this.pending=[];this.remoteSet=false;
      const pc=this.pc;this.pc=null;
      if(pc){pc.ontrack=pc.onicecandidate=pc.onconnectionstatechange=null;try{pc.close()}catch{}}
      if(this.stream){this.stream.getTracks().forEach(t=>{try{t.stop()}catch{}});this.stream=null}
      this.remote(null);
      if(id&&notify)this.api('hangup',{call:id}).catch(()=>{});
      this.onEnded(reason);
    }
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=FamilyCallEngine;
  else root.FamilyCallEngine=FamilyCallEngine;
})(globalThis);
