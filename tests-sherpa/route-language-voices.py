#!/usr/bin/env python3
"""V20: apply targeted language speech bridges after the latest pedagogical merge.
No model download, APK build, or replacement of entire integration files.
Fail closed on changed anchors, and stage all edits before writing any file.
"""
from pathlib import Path
import argparse

def one(s,a,b):
    if s.count(a)!=1: raise ValueError(f'Anchor count {s.count(a)}: {a[:110]}')
    return s.replace(a,b,1)

def page(s,primary):
    reply='tessReply' if primary else 'reply'
    visual="ui('stitchSchoolVisual')" if primary else "$('ctSchoolVisual')"
    allowed='profileLock.canEdit(active)&&!document.hidden&&!document.querySelector(\'header\').inert&&!document.querySelector(\'#pinPanel\')' if primary else 'permitted()'
    suspend='suspendWake' if primary else 'suspend'
    call=lambda text,opt: f'{reply}({text},'+('()=>{},' if primary else '')+opt+')'
    # Propagate explicit locale through existing speech lifecycle (wake, cancel, completion).
    if primary:
        s=one(s,'function tessReply(text,after){','function tessReply(text,after,options={}){')
        s=one(s,"audio.volume=Math.min(audio.volume,.18)}});\n }","audio.volume=Math.min(audio.volume,.18)}},options);\n }")
    else:
        s=one(s,'function reply(text){','function reply(text,options={}){')
        s=one(s,"m=>{$('ctVoiceInfo').textContent=m})}","m=>{$('ctVoiceInfo').textContent=m},options)}")
    a=f"if(school){{if(school.jeu){{openGame(text,school.jeu);return}}"
    b=a+f"if(languageVoiceOptions(school.langue)){{liloHomeV20.showKnowledge({visual},school);"+(f'{reply}(school.text,undefined,languageVoiceOptions(school.langue))' if primary else call('school.text','languageVoiceOptions(school.langue)'))+";return}"
    # Tagged translations are verbatim; never ask Ministral to rewrite them.
    s=one(s,a,b)
    # A game answer may also return a tagged translation.
    old=("tessReply(answer?.text||'Tu peux répondre dans le jeu, ou me demander une explication ou de répéter la consigne.',()=>{})" if primary else
         "reply(answer?.text||'Tu peux répondre dans le jeu, ou me demander une explication ou de répéter la consigne.')")
    s=one(s,old,call("answer?.text||'Tu peux répondre dans le jeu, ou me demander une explication ou de répéter la consigne.'","languageVoiceOptions(answer?.langue)||{}"))
    # Always consume the cancelable event. No browser/remote or French fallback
    # if the screen is locked, hidden, a game is closed or locale unsupported.
    a=" document.addEventListener('lilo-jeu-parole',"
    b=f""" document.addEventListener('lilo-jeu-prononce',e=>{{e.preventDefault();const d=e.detail||{{}},options=languageVoiceOptions(d.langue,d.lent);if(!options||!({allowed})||!liloV19.active())return;const text=typeof d.texte==='string'?d.texte.trim().slice(0,500):'';if(!text)return;conversationSpoken=false;voice.cancel();{suspend}();{call('text','options')}}});
"""+a
    s=one(s,a,b)
    if primary:
        a="question:()=>[...main.querySelectorAll('.exerciseInstruction strong,.exerciseContext p,.questionCard h2,.questionCard .questionContext')].map(e=>e.textContent).join('. '),"
        b=a.replace('question:()=>','question:()=>cur[6]?.lang?q:')+"languageMeta:()=>cur[6],"
        s=one(s,a,b)
        s=one(s,"enAudioBox(cur[6]?.audio||x&&","enAudioBox(cur[6]?.target||cur[6]?.audio||x&&")
        s=one(s,"correction:()=>done?'La réponse est '+cur[1]+'. '+cur[2]:'',","correction:()=>done?(cur[6]?.lang?'Écoute le modèle dans la correction, puis réessaie.':'La réponse est '+cur[1]+'. '+cur[2]):'',")
    else:
        a="question:()=>[...main.querySelectorAll('.exerciseInstruction strong,.exerciseContext p,.questionCard h2')].map(e=>e.textContent).join('. '),"
        b=a.replace('question:()=>','question:()=>q.lang?q.p:')+"languageMeta:()=>q,"
        s=one(s,a,b)
        s=one(s,'onclick="speak(session.q.p)"','onclick="session.q.lang?tessTutor.readQuestion():speak(session.q.p)"')
    return s

def english(s):
    a="function languageAccent(lang){"
    b="""// Explicit, bundled languages only. Unknown tags must never fall back to French.
function languageVoiceOptions(locale,slow=false){
 if(!['en-GB','en-US','es-ES','es-MX'].includes(locale))return null;
 return {locale,slow:slow===true};
}
// A generated question carries the exact visible foreign model in metadata.
// Do not guess from the text and never reveal a concealed listening answer.
function languageSpeechParts(text,meta){
 text=String(text);const lang=meta?.lang,word=meta?.audio;
 if(!['en','es'].includes(lang)||meta.listen||typeof word!=='string'||!word.trim())return [{text,locale:'fr-FR'}];
 const marker='« '+word+' »',at=text.indexOf(marker);
 if(at<0)return [{text,locale:'fr-FR'}];
 const locale=languageAccent(lang),option=languageVoiceOptions(locale)||languageVoiceOptions(lang==='en'?'en-GB':'es-ES');
 return [{text:text.slice(0,at).trim(),locale:'fr-FR'},{text:word,locale:option.locale},{text:text.slice(at+marker.length).trim(),locale:'fr-FR'}].filter(v=>v.text&&/[\\p{L}\\p{N}]/u.test(v.text));
}
"""+a
    s=one(s,a,b)
    # Cancel an ongoing contextual tutor before language audio; busy already set.
    s=one(s,"enLocalSpeaking=true;enSetBusy(true);delete host.dataset.noVoice;","enLocalSpeaking=true;enSetBusy(true);if(typeof tessTutor!=='undefined')tessTutor.cancel();delete host.dataset.noVoice;")
    s=one(s,"enLocalSpeaking=true;enSetBusy(true);\n tessSound.speak('En français,","enLocalSpeaking=true;enSetBusy(true);if(typeof tessTutor!=='undefined')tessTutor.cancel();\n tessSound.speak('En français,")
    return s

def tutor(s):
    s=one(s,"questionHint=()=>'',correction=()=>'',onNext=null,profileScope=null","questionHint=()=>'',correction=()=>'',onNext=null,profileScope=null,languageMeta=null")
    s=one(s,'grade,question,questionHint,correction,onNext,guided,profileScope,','grade,question,questionHint,correction,onNext,guided,profileScope,languageMeta,')
    a="  tessSound.speak(text,error=>{if(state===st&&epoch===token){st.speaking=false;notify();if(error)st.b3Info.textContent=error;follow(st)}},message=>{if(state===st)st.b3Info.textContent=message});"
    b="""  const parts=read&&st.languageMeta&&typeof languageSpeechParts==='function'?languageSpeechParts(text,st.languageMeta()):[{text,locale:'fr-FR'}];
  // Keep the tutor busy across voice switches; no rearming between segments.
  const next=(error=null)=>{
   if(state!==st||epoch!==token)return;
   if(error||!parts.length){st.speaking=false;notify();if(error)st.b3Info.textContent=error;follow(st);return}
   const part=parts.shift();
   tessSound.speak(part.text,next,message=>{if(state===st&&epoch===token)st.b3Info.textContent=message},{locale:part.locale});
  };next();"""
    s=one(s,a,b)
    # Dedicated button must not be interpreted as a child's quiz answer.
    s=one(s,"el('.tessRead').onclick=()=>command('relis la question');","el('.tessRead').onclick=()=>{st.micro.cancel();say(question(),true)};")
    # The return is on the final line, inspect anchor rather than modifying every return.
    a="return {"
    lines=s.splitlines(keepends=True)
    matches=[i for i,l in enumerate(lines) if l.strip().startswith('return {') and 'startVoice' in l and 'mount' in l]
    if len(matches)!=1: raise ValueError('Tutor public export changed')
    i=matches[0];lines[i]=lines[i].replace(a,"return {readQuestion:()=>{if(state&&state.section.isConnected){state.micro.cancel();say(state.question(),true)}},",1)
    return ''.join(lines)

def knowledge(s):
    # The browser-only fallback must never choose a non-local system voice.
    return one(s,"V=S?.getVoices()||[]","V=(S?.getVoices()||[]).filter(v=>v.localService===true)")

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',type=Path)
    p=parser.parse_args().root
    transforms={'index.html':lambda x:page(x,True),'college.html':lambda x:page(x,False),'english-course.js':english,'tess-tutor.js':tutor,'stitch-knowledge.js':knowledge}
    output={}
    for name,f in transforms.items():
        try: output[name]=f((p/name).read_text(encoding='utf-8'))
        except ValueError as e: raise SystemExit(f'{name}: {e}; no files changed')
    for name,s in output.items(): (p/name).write_text(s,encoding='utf-8')
    print('Language routing applied to primary, college, tutor, games and local pronunciation.')
if __name__=='__main__':main()
