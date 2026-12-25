const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||'.',read=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=read('lilo-classroom.js');
assert(css.includes('min-width:840px')&&css.includes('orientation:landscape')&&css.includes('grid-template-columns:minmax(0,1.55fr) minmax(290px,1fr)'));
const primary=read('index.html'),college=read('college.html');
for(const [file,s] of [['index',primary],['college',college]])for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1],{filename:file});
const output=html=>html;
const common={difficultyMini:()=>'<div class="difficultyMini">Niveau 1</div>',difficultyNotice:()=>'',fractionGraphic:()=>'',enQuizAudio:()=>'',shuffle:x=>x,esc:x=>x,steps:()=>'',btn:(t)=>'<button>'+t+'</button>'};
let one=primary.split('\n').find(x=>x.startsWith('show(\'<section class="exercise focusedExercise"'));
let html=vm.runInNewContext(one,{...common,adaptiveSeries:null,show:output,s:'Vocabulaire',baseReview:false,total:5,queue:[1,2],level:0,prior:null,task:{},cur:['x','y','z',[],1,'Vocabulaire'],q:'x',i:1,free:false,shortChoices:true,options:['Un meunier','Un copiste'],promptBlocks:()=>'<div class="questionCard">Question</div>',scratchPaper:()=>'<details>Brouillon</details>',enPrimary:()=>false,videoHelp:()=>'Vidéo',replayButton:()=>'',openingClip:0,exerciseIntro:()=>1,spaceControl:()=>'',choiceLinks:()=>''});
function check(html,answer){const work=html.indexOf('class="liloExerciseWork"'),side=html.indexOf('class="liloExerciseSidebar"');assert(work>0&&side>work);assert(html.indexOf('class="questionCard"')>work);assert(html.indexOf(answer)>work&&html.indexOf(answer)<side);assert(html.indexOf('quickHelp')>side);assert(html.indexOf('difficultyMini')<html.indexOf('class="liloExerciseGrid"'));assert(html.indexOf('Indice écrit')>side)}
check(html,'id=answers');
let line=college.split('\n').find(x=>x.startsWith('function drawQuiz()'));let expr=line.slice(line.indexOf('render('));html=vm.runInNewContext(expr,{...common,render:output,s:{results:[],count:5,level:0,shift:''},t:{title:'Durées',id:'x'},q:{choices:['a','b']},shortChoices:true,quizQuestion:()=>'<div class="questionCard">Question</div>'});check(html,'id="answerForm"');
console.log('CM2 et collège : question/réponses à gauche, aides à droite, niveau séparé ; scripts valides. Test structurel uniquement.');
