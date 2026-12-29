from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,hashlib
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=sys.argv[2] if len(sys.argv)>2 else None,args=['--no-sandbox'])
 p=b.new_page(offline=True,reduced_motion='reduce')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e.stack or e)[:210]))
 file=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html').resolve();p.goto(file.as_uri()+'#archive')
 p.wait_for_selector('#query')
 a=p.evaluate(r"""()=>{
 let out=[],n=0,worst=[],programs=[]
 for(let d of docs){
  let s=sourceText[d.key]
  history.replaceState(null,'','#read/'+d.id); render()
  for(let j=0;j<100;j++){
   n++
   const body=$('#prose')
   const raw=body.innerText
   if(/(?:<grok\b|PMEXPR\d+END|\$\{[^}]{2,50}\}|^(?:import \{.+\} from |def [a-zA-Z0-9_]+\(|const [a-zA-Z0-9_]+=)|\[object Object\])/m.test(raw))programs.push([d.name,j])
   let bad=raw.split('\n').filter(l=>/(?:\$\{|\\(?:operatorname|text|mathrm|frac|bold|math|leq|Right|Delta|times|left|sqrt|begin|end|[a-zA-Z]{3,})|[{}]{2}|<[a-z]+[ >]|<\/|\*\*|`|^#{1,4} |PMEXPR|\[object Object\]|(?:const [a-z]+=|function [a-z]+\(.)|\\\(|\\\[|#[0-9A-Fa-f]{6})/.test(l))
   if(bad.length>0)out.push([d.name,j,bad.length,bad.slice(0,2).map(l=>l.slice(0,124))])
   if(document.documentElement.scrollWidth>innerWidth+2)worst.push([d.name,document.documentElement.scrollWidth])
   const next=$('#paging [data-do=next]')
   if(!next)break
   next.click()
  }
 }
 return {out,n,worst,programs,documents:docs.length}
 }""")
 a.update(sha256=hashlib.sha256(file.read_bytes()).hexdigest(),errors=errors)
 print(a['n'],len(a['out']),len(a['worst']),a['out'][:3]);Path('articles.json').write_text(json.dumps(a,indent=1,ensure_ascii=False))
 b.close()
 assert a['documents']==226 and not errors and not a['programs'] and not a['worst'],(errors,a['programs'],a['worst'])
