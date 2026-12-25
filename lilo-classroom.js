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

 /* Les exercices gardent ensemble consigne, réponse et correction.
    Le tuteur existant est placé à droite, sans dupliquer les contrôles ni l'état vocal. */
 .liloExerciseGrid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}
 .liloExerciseWork,.liloExerciseSidebar{min-width:0}
 .liloExerciseSidebar .practiceHelp{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;border:0}
 .liloExerciseSidebar .practiceHelp .tessTutor{order:-1;margin:0;background:#e6f4f4;border:1px solid #a9d8d1;border-radius:20px;padding:14px;box-shadow:0 3px 12px #164c4a0f}
 .liloExerciseSidebar .practiceHelp .helpTitle{margin:0;font-size:15px}
 .liloExerciseSidebar .quickHelp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:7px}
 .liloExerciseSidebar .quickHelp>*{min-width:0;margin:0;min-height:44px}
 .liloExerciseSidebar .tessActions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .liloExerciseSidebar .tessActions button{min-width:0;min-height:46px;font-size:15px;padding:9px 5px}
 .liloExerciseSidebar .tessActions .tessListen{grid-column:1/-1;font-size:19px;min-height:50px}
 .liloExerciseSidebar .tessActions .tessExit{grid-column:1/-1}
 .liloExerciseSidebar .tessStatus{background:#fff;border-radius:12px;padding:10px;font-size:18px;line-height:1.55;overflow-wrap:anywhere;max-height:none}
 .liloExerciseSidebar .tessSideVisual:not([hidden]){margin:8px 0;background:#fff;border-radius:12px;padding:7px;min-width:0}
 .liloExerciseSidebar .tessSideVisual svg,.liloExerciseSidebar .tessSideVisual img{max-width:100%;height:auto}
 .liloExerciseSidebar .tessVoiceInfo:empty,.liloExerciseSidebar .tessB3Info:empty,.liloExerciseSidebar .tessDailyInfo:empty{display:none}
 .liloExerciseSidebar .tessTutorHead strong{font-size:23px}
 .liloExerciseSidebar .exerciseExit,.liloExerciseSidebar .quizExit{margin:8px 0 0}
 .liloExerciseSidebar .tessForm input{min-height:45px}
 .liloExerciseSidebar .tessForm button{min-height:45px;padding:8px 10px}

 /* Niveau ≠ question ≠ étape de résolution. Afficher ces informations sans
    transformer le choix d'un niveau en grand escalier gourmand en hauteur. */
 .focusedExercise .exerciseTop,.focusedQuiz .quizTop{gap:7px;align-items:center}
 .exerciseTop .difficultyMini,.quizTop .difficultyMini{margin:0;padding:4px 8px;gap:7px;font-size:13px;border-radius:20px}
 .exerciseTop .difficultyMini br,.quizTop .difficultyMini br{display:none}
 .exerciseTop .difficultyMini small,.quizTop .difficultyMini small{display:none}
 .exerciseTop .difficultyBars,.quizTop .difficultyBars{height:20px;align-items:center}
 .exerciseTop .difficultyBars span,.quizTop .difficultyBars span{height:18px;width:18px;min-height:18px;border-radius:50%;font-size:11px}
 .focusedExercise>progress,.focusedQuiz>progress{display:block;margin:7px 0 12px}
 .focusedExercise .difficultyNotice,.focusedQuiz .difficultyNotice{padding:7px 12px;margin:6px 0 10px}
 .focusedExercise .difficultyNotice strong,.focusedQuiz .difficultyNotice strong{display:inline;margin-right:6px}
 .levelPicker{gap:10px}
 .levelPicker button.levelChoice{border:1px solid #d5e0e9;border-radius:16px;padding:12px;box-shadow:0 2px 6px #2034490c}
 .levelPicker .stepSpace{height:auto;align-items:center;justify-content:center}
 .levelPicker .stepBlock,.levelPicker .levelChoice:nth-child(n) .stepBlock{height:46px;width:100%;border-radius:11px;font-size:24px;flex-direction:row;gap:8px}
 .levelPicker .stepBlock .currentLabel{font-size:12px}
 .levelPicker .levelTitle{font-size:clamp(15px,2vw,20px);margin:8px 0 3px;overflow-wrap:normal}
 .levelPicker button.levelChoice[aria-current="true"]{border:2px solid #294358;background:#f8fbff}
 .levelPicker .levelDetail{margin-top:5px}
 .liloExerciseWork .workedCorrection ol,.liloExerciseWork .workSteps{padding-left:28px;line-height:1.55}
 .liloExerciseWork .workedCorrection li,.liloExerciseWork .workSteps li{padding:8px 9px;margin:6px 0;border-radius:9px;background:#f2f6fb;color:#203449}
 .liloExerciseWork .workedCorrection li::marker,.liloExerciseWork .workSteps li::marker{font-weight:800;color:#245a82}
 .liloExerciseWork .finalResult{font-weight:750;padding:10px 12px;border-radius:10px}
 .liloExerciseWork #hint:not(:empty){border-radius:14px;scroll-margin-top:12px}
 @media(max-width:480px){
  .levelPicker{grid-template-columns:1fr}
  .levelPicker button.levelChoice{display:grid;grid-template-columns:68px minmax(0,1fr);column-gap:12px;align-items:center;text-align:left}
  .levelPicker .stepSpace{grid-row:1/4;grid-column:1}
  .levelPicker .stepBlock,.levelPicker .levelChoice:nth-child(n) .stepBlock{height:56px;flex-direction:column;gap:2px}
  .levelPicker .levelTitle,.levelPicker .levelWord,.levelPicker .levelDetail{grid-column:2;margin:0}
 }
 @media(min-width:840px) and (orientation:landscape){
  body:has(.focusedExercise){max-width:1440px;padding-left:clamp(12px,2vw,24px);padding-bottom:18px}
  body:has(.focusedExercise)>header{padding-top:8px;padding-bottom:8px;gap:4px}
  body:has(.focusedQuiz)>main{max-width:1440px;padding:8px 16px 18px}
  .focusedExercise,.panel.focusedQuiz{max-width:none;width:100%;padding:clamp(12px,2vw,22px);margin:8px auto}
  .liloExerciseGrid{grid-template-columns:minmax(0,1.55fr) minmax(290px,1fr);gap:clamp(12px,2vw,24px)}
  .liloExerciseWork .questionCard{margin-bottom:10px;padding:clamp(14px,2vw,23px)}
  .liloExerciseWork .questionCard h2{font-size:clamp(24px,2.7vw,34px)}
  .liloExerciseWork #answers button.answerChoice{min-height:60px;font-size:clamp(19px,2vw,23px)}
  .liloExerciseWork .answerCard{padding:12px}
  .liloExerciseWork .paper{margin:6px 0}
 }
 @media(max-width:839px),(orientation:portrait){
  .liloExerciseSidebar .tessActions{grid-template-columns:repeat(2,minmax(0,1fr))}
 }

 /* Catalogue maths : couleurs par famille, jamais par résultat scolaire. */
 .mathCatalogPage{max-width:1280px;margin:auto}
 .mathCatalogPage h1{margin:8px 0 14px}
 .mathDomain{--family:#314f83;--family-bg:#e9f1ff;--family-line:#b8cbed;border:1px solid var(--family-line);background:var(--family-bg);border-radius:20px;padding:clamp(12px,2vw,20px);margin:0;min-width:0;box-shadow:none;color:var(--family)}
 .mathDomain[data-math-domain="fundamentals"]{--family:#1546a0;--family-bg:#e1ecff;--family-line:#a9c5ff}
 .mathDomain[data-math-domain="numbers"]{--family:#6434a0;--family-bg:#f0e5ff;--family-line:#d5b8f5}
 .mathDomain[data-math-domain="geometry"]{--family:#006e71;--family-bg:#ddf6f2;--family-line:#9edfd4}
 .mathDomain[data-math-domain="measure"]{--family:#984500;--family-bg:#fff0d9;--family-line:#f7ce97}
 .mathDomain[data-math-domain="problems"]{--family:#1e7136;--family-bg:#e0f6e5;--family-line:#a9dfb4}
 .mathDomain[data-math-domain="data"]{--family:#a12a65;--family-bg:#ffe8f2;--family-line:#f3b4d2}
 .mathDomain[data-math-domain="logic"]{--family:#69530c;--family-bg:#fff6ce;--family-line:#e6d37c}
 .mathDomain[data-math-domain="other"]{--family:#465466;--family-bg:#edf1f6;--family-line:#c8d2e0}
 .mathDomainTitle{margin:0 0 12px}
 .mathDomainTitle h2{color:var(--family);font-size:clamp(20px,2.4vw,25px);line-height:1.2;margin:0}
 .mathDomainTitle p{margin:4px 0 0;font-size:15px;color:var(--family)}
 .mathFundamentals{margin:0 0 12px;border-top:5px solid var(--family)}
 .mathFundamentalGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:9px}
 .mathDomainGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));gap:14px;align-items:start}
 .mathTopicGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:8px}
 .mathCatalogTile{display:flex;align-items:center;gap:8px;min-width:0;width:100%;margin:0;background:#fff;color:var(--family);border:1px solid var(--family-line);border-radius:14px;padding:12px;min-height:70px;text-align:left;justify-content:flex-start;box-shadow:0 2px 6px #2133440b;line-height:1.3}
 .mathCatalogTile b{display:block;color:var(--family);font-size:17px;font-weight:800;overflow-wrap:anywhere}
 .mathCatalogTile small{display:block;color:#43566a;font-size:13px;font-weight:650;margin-top:3px;overflow-wrap:anywhere}
 .mathCatalogTile:focus-visible{outline:3px solid var(--family);outline-offset:2px}
 .mathCatalogTile:hover{border-color:var(--family);transform:none}
 .mathTileIcon{background:var(--family);color:#fff;border-radius:12px;width:40px;height:40px;flex-shrink:0;display:grid;place-items:center;font-size:27px;font-weight:800}
 .mathPosed{margin:12px 0 0;color:var(--family);font-weight:700}
 .mathPosed summary{cursor:pointer;min-height:42px;padding:8px 0}
 .mathPosedActions,.mathStudyActions{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
 .mathPosedActions button,.mathStudyActions button{font-size:14px;min-height:44px;margin:0}
 .mathStudyActions{margin:10px 0 14px}
 @media(min-width:840px) and (orientation:landscape){
  body:has(.mathCatalogPage){max-width:1440px;padding-left:clamp(12px,2vw,24px)}
  body:has(.mathCatalogPage)>main{max-width:1440px}
  .mathFundamentalGrid{grid-template-columns:repeat(5,minmax(0,1fr))}
  .mathDomainGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mathFundamentalGrid .mathCatalogTile{flex-direction:column;align-items:flex-start;gap:7px;min-height:100px;padding:10px}
 }
 @media(max-width:480px){.mathDomainGrid{grid-template-columns:1fr}.mathFundamentalGrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(min-width:720px){
  .liloLessonStage:has(.lessonVisual:not([hidden])){grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);grid-template-areas:"visual speech"}
  .liloLessonStage:has(.lessonVisual:not([hidden])) .lessonVisual{grid-area:visual}
  .liloLessonStage:has(.lessonVisual:not([hidden])) .lessonSpeech{grid-area:speech}
 }
 @media(max-width:719px){.liloLessonStage .lessonSpeech{font-size:18px}}
 `;
 document.head.append(style);
})();
