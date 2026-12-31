const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({console,clearTimeout,setTimeout,clearInterval,setInterval,document:{addEventListener(){}}});
vm.runInContext(fs.readFileSync(path.join(process.argv[2]||'.','fluence.js'),'utf8'),ctx);
function check(expression){assert.equal(vm.runInContext(expression,ctx),true,expression)}
check("flBilan(111,'CM2',true,111,0,null).includes('9 mots/min')");
check("flBilan(111,'CM2',true,111,0,null).includes('1 mot/min sous la moyenne')");
check("flBilan(111,'CM2',false,111,0,null).includes('estimation')");
check("!flBilan(111,'CM2',false,111,0,null).includes('Tu atteins le repère')");
check("flBilan(120,'CM2',true,125,5,{score:111}).includes('96 %')");
check("flBilan(120,'CM2',true,125,5,{score:111}).includes('111 → 120')");
check("flAnalyze(['L’école','est','ouverte.'],'l école est ouverte').issues.length===0");
check("flAnalyze(['Le','chat','mange','un','poisson'],'le chien mange un poisson').issues[0].word==='chat'");
check("flAnalyze(['Le','chat','mange','un','poisson'],'le chat un poisson').issues[0].word==='mange'");
check("flAnalyze(['Le','chat','mange','un','poisson'],'bonjour').reliable===false");
check("flAnalyze(['Le','chat'],'')===null");
console.log('Bilan fluence et alignement : OK');
