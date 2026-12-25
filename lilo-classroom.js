/* Leçon illustrée : agrandit l'assistant existant sans créer un second dialogue. */
(()=>{
 if(typeof document==='undefined')return;
 const style=document.createElement('style');style.id='lilo-classroom-layout';
 style.textContent=`
 .liloLessonHeading{display:none}
 .liloLessonStage{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:start;margin:12px 0}
 .liloLessonStage .lessonSpeech{background:#fff;border:1px solid #d5e0f0;border-radius:20px;padding:clamp(12px,2vw,22px);font-size:clamp(18px,2.1vw,22px);line-height:1.55;color:#203449;overflow-wrap:anywhere;min-width:0}
 .liloLessonStage .lessonVisual:not([hidden]){background:linear-gradient(145deg,#e5edff,#f7efff);border:1px solid #d4dff4;border-radius:20px;padding:clamp(8px,2vw,16px);min-width:0;overflow-wrap:anywhere}
 .liloLessonStage .lessonVisual[hidden]{display:none!important}
 .liloLessonStage .lessonVisual svg,.liloLessonStage .lessonVisual img{max-width:100%;height:auto}
 #fun:has(#stitchSchoolVisual:not([hidden])),#collegeTessDialog:has(#ctSchoolVisual:not([hidden])){width:min(1160px,96vw);max-width:96vw;max-height:94dvh;padding:clamp(12px,2vw,24px)}
 #fun:has(#stitchSchoolVisual:not([hidden])) .liloMusicControls{display:none}
 #fun:has(#stitchSchoolVisual:not([hidden])) .liloMusicHeading{display:none}
 #fun:has(#stitchSchoolVisual:not([hidden])) .liloLessonHeading{display:inline}
 #fun .voiceBox .liloLessonStage p{margin:0}
 #fun .voiceBox .liloLessonStage .lessonVisual p{margin:8px 0}
 .liloLessonStage figure{max-width:100%!important}
 .liloLessonStage .lessonVisual>div>figure img{max-height:min(42dvh,420px)!important}
 .liloLessonCommands{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 .liloLessonCommands>button{flex:1;min-width:130px;min-height:44px}
 #fun .voiceBox .liloLessonCommands #voiceListen{width:auto;flex:2}
 @media(min-width:720px){
  .liloLessonStage:has(.lessonVisual:not([hidden])){grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);grid-template-areas:"visual speech"}
  .liloLessonStage:has(.lessonVisual:not([hidden])) .lessonVisual{grid-area:visual}
  .liloLessonStage:has(.lessonVisual:not([hidden])) .lessonSpeech{grid-area:speech}
 }
 @media(max-width:719px){.liloLessonStage .lessonSpeech{font-size:18px}}
 `;
 document.head.append(style);
})();
