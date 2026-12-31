const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const api=new Function('document','window',read('english-course.js')+'\nreturn {languageEqual,languageCompare};')({addEventListener(){}},{addEventListener(){}});
const cases=[
  [
    "Hello,John!",
    "Hello John",
    "en",
    true
  ],
  [
    "“How are you?”",
    "how are you",
    "en",
    true
  ],
  [
    "I dont know",
    "I don’t know.",
    "en",
    true
  ],
  [
    "I am nine",
    "I’m nine.",
    "en",
    true
  ],
  [
    "twenty one",
    "twenty-one",
    "en",
    true
  ],
  [
    "twentyone",
    "twenty-one",
    "en",
    true
  ],
  [
    "¿Cómo estás?",
    "Cómo estás",
    "es",
    true
  ],
  [
    "Hola… ¿qué tal?",
    "hola qué tal",
    "es",
    true
  ],
  [
    "j aime",
    "J’aime !",
    "fr",
    true
  ],
  [
    "Nous allons, demain.",
    "Nous allons demain",
    "fr",
    true
  ],
  [
    "I like cats",
    "I like dogs",
    "en",
    false
  ],
  [
    "HelloJohn",
    "Hello John",
    "en",
    false
  ],
  [
    "no me gusta",
    "me gusta",
    "es",
    false
  ],
  [
    "como estas",
    "cómo estás",
    "es",
    false
  ],
  [
    "",
    "!!!",
    "en",
    false
  ],
  [
    "hello—world",
    "helloworld",
    "en",
    false
  ],
  [
    "hello 'world'",
    "helloworld",
    "en",
    false
  ]
];
for(const [heard,model,lang,expected] of cases){
 assert.equal(api.languageEqual(heard,model,lang),expected,JSON.stringify([heard,model,lang]));
 assert.equal(api.languageCompare(heard,model,lang).ok,expected,'oral: '+JSON.stringify([heard,model,lang]));
}
assert.match(read('index.html'),/i===6\?languageEqual\(v,x,cur\[6\]\?\.answerLang/);
assert.match(read('college.html'),/return languageEqual\(v,x,lang\)/);
console.log('V31 langues : '+cases.length+' cas oral et écrit vérifiés.');
