#!/usr/bin/env python3
"""Apply a lossless, fail-closed fast-path to Claude's knowledge module.

Do not replace stitch-knowledge.js with an older snapshot; apply after importing
the latest pedagogical content. The original source is only modified on explicit
--in-place. Keep the same scoring, filtering, sorting, source and language rules.
"""
import argparse
from pathlib import Path

def patch(s):
    def one(a,b):
        nonlocal s
        if s.count(a)!=1:
            raise ValueError(f'Unexpected anchor ({s.count(a)}): {a[:110]}')
        s=s.replace(a,b,1)
    # Scoring semantics are a precondition, not an approximate string match.
    if s.count(" function note(e,q,qt,qw){\n  let titre=0;\n  for(const p of e.phrases){\n   if(!p.t.length){if(p.n.includes(' ')&&contains(q,p.n))titre=Math.max(titre,1);continue}\n   const o=p.t.filter(t=>qt.includes(t));if(!o.length||!qw)continue;\n   const w=somme(o),couvert=w/p.w,utile=w/qw;\n   titre=Math.max(titre,2*couvert*utile/(couvert+utile)+(contains(q,p.n)?0.03:0));\n   // « Parle-moi du chien » vise la fiche nommée exactement ainsi, avant « Le chien et le loup ».\n   if(p.exact===undefined)p.exact=noyau(p.n);if(p.exact===sujet(q))titre=Math.max(titre,p===e.phrases[0]?1.35:1.15);\n  }\n  const corps=qw?somme(qt.filter(t=>e.corps.has(t)))/qw:0;\n  return {titre,corps};\n }\n function classe(raw,grade,subject,seulementNeuf){\n  const q=royal(strip(raw)),qt=jetons(q),qw=somme(qt),out=[];\n  if(/^quelle? (?:heure|date|jour|temps) (?:est|il est|on est|sommes|fait|fera)\\b/.test(q))return out;\n  for(const e of index){\n   if(seulementNeuf&&!e.neuf)continue;\n   const n=note(e,q,qt,qw);\n   if(!(n.titre>=0.6||n.titre>=0.4&&n.corps>=0.85))continue;\n   const ok=!grade||gmatch(e.c,grade);\n   out.push({c:e.c,titre:n.titre,score:0.75*n.titre+0.25*n.corps+(ok?0.06:-0.06)+(subject&&norm(e.c.s)===norm(subject)?0.08:0)});\n  }\n  return out.sort((a,b)=>b.score-a.score||a.c.id.localeCompare(b.c.id));\n }\n")!=1:
        raise ValueError('Title scoring changed: review pruning proof before applying')
    one(" for(const e of index)for(const p of e.phrases)p.w=somme(p.t);",
""" for(const e of index)for(const p of e.phrases)p.w=somme(p.t);
 // Fast path: a card can score a positive title only if one of its title/alias
 // tokens overlaps the query, or a tokenless multiword phrase is literally included.
 // Store only integer indexes, not duplicate texts. Preserve original tie order.
 const titreParJeton=new Map(),titreSansJeton=[];
 for(let i=0;i<index.length;i++){
  const jetonsVus=new Set();let sans=false;
  for(const p of index[i].phrases){
   if(!p.t.length&&p.n.includes(' '))sans=true;
   for(const t of p.t)jetonsVus.add(t);
  }
  if(sans)titreSansJeton.push(i);
  for(const t of jetonsVus){
   let rows=titreParJeton.get(t);
   if(!rows){rows=[];titreParJeton.set(t,rows)}
   rows.push(i);
  }
 }
 function candidatsParTitre(qt){
  const pris=new Set(titreSansJeton);
  for(const t of qt){const rows=titreParJeton.get(t);if(rows)for(const i of rows)pris.add(i)}
  return [...pris].sort((a,b)=>a-b);
 }""")
    one("""  for(const e of index){
   if(seulementNeuf&&!e.neuf)continue;
   const n=note(e,q,qt,qw);""",
"""  for(const i of candidatsParTitre(qt)){
   const e=index[i];
   if(seulementNeuf&&!e.neuf)continue;
   const n=note(e,q,qt,qw);""")
    # Normalize each title once, retain all four precedence passes verbatim.
    one("""function charger(d){if(!d||!Array.isArray(d.articles))return false;D=d;T=new Map();const met=(k,i)=>{if(k&&!T.has(k))T.set(k,i)};d.articles.forEach((a,i)=>met(nn(a[0]),i));d.articles.forEach((a,i)=>met(art(nn(a[0])),i));for(const k in d.redirections||{})met(art(k),d.redirections[k]);d.articles.forEach((a,i)=>met(sansS(art(nn(a[0]))),i));return true}""",
"""function charger(d){if(!d||!Array.isArray(d.articles))return false;D=d;T=new Map();const met=(k,i)=>{if(k&&!T.has(k))T.set(k,i)};const titres=d.articles.map(a=>nn(a[0]));titres.forEach((n,i)=>met(n,i));titres.forEach((n,i)=>{const a=art(n);titres[i]=a;met(a,i)});for(const k in d.redirections||{})met(art(k),d.redirections[k]);titres.forEach((n,i)=>met(sansS(n),i));return true}""")
    return s

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input',type=Path)
    p=parser.add_mutually_exclusive_group(required=True)
    p.add_argument('--output',type=Path)
    p.add_argument('--in-place',action='store_true')
    a=parser.parse_args()
    if a.output and a.output.resolve()==a.input.resolve():parser.error('Use --in-place explicitly')
    source=a.input.read_text(encoding='utf-8')
    result=patch(source)
    (a.input if a.in_place else a.output).write_text(result,encoding='utf-8')
    print('Knowledge fast path applied: original ranking and Vikidia priority passes retained.')
if __name__=='__main__':main()
