/* WHISPER_TEST_WORKER_71: test local indépendant, jamais de modèle distant. */
let asr=null,loading=false,running=false;
const root=new URL('./',self.location.href).href,base=root+'whisper-pack/';
self.onmessage=async({data})=>{
 try{
  if(data.type==='init'&&!loading&&!asr){loading=true;const start=performance.now();
   const {env,pipeline}=await import(base+'runtime/transformers.min.js');
   env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath=base;env.useBrowserCache=false;env.useFSCache=false;
   env.backends.onnx.wasm.wasmPaths=base+'runtime/';env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
   asr=await pipeline('automatic-speech-recognition','model',{device:'wasm',dtype:'q8',local_files_only:true,progress_callback:p=>{if(p.status==='progress'||p.status==='done')self.postMessage({type:'progress',file:p.file,progress:p.progress||100})}});
   loading=false;self.postMessage({type:'ready',ms:performance.now()-start});
  }else if(data.type==='transcribe'&&asr&&!running){running=true;const audio=data.audio,start=performance.now();if(!(audio instanceof Float32Array)||audio.length<1600||audio.length>16000*9)throw Error('Échantillon invalide');
   try{const result=await asr(audio,{language:'french',task:'transcribe',max_new_tokens:64,return_timestamps:false,do_sample:false});self.postMessage({type:'result',text:String(result.text||'').trim(),ms:performance.now()-start})}finally{audio.fill(0);running=false}
  }
 }catch(e){loading=false;running=false;self.postMessage({type:'error',error:String(e?.message||e).slice(0,320)})}
};
