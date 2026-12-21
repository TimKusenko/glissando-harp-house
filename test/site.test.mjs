import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read,existsSync} from 'node:fs'
const pages=JSON.parse(read('src/pages.json'))
const titles=new Set()
for(const id in pages)test(id,()=>{
 const html=read('dist/'+(id==='home'?'':id+'/')+'index.html','utf8')
 const title=html.match(/<title>(.+?)<\/title>/)[1]
 assert(!titles.has(title))
 titles.add(title)
 assert.equal(html.match(/<h1[> ]/g)?.length,1)
 assert.match(html,/rel="canonical"/)
 assert.doesNotMatch(html,/Blaupause|\[TODO|\[Vollständigen|Vorlage –|undefined/)
 for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)){
  const file='dist'+url.replace(/^\/glissando-harp-house/,'')+(url.endsWith('/')?'index.html':'')
  assert(existsSync(file),file)
 }
})
test('Kontaktwege und externe Dienste',()=>{
 for(const [id,pattern] of Object.entries({kontakt:/google.com\/maps/,shop:/sage-shop.com/,ausstellung:/tour.php/,kurse:/harfelernen.de/,preislisten:/kerscher.pdf/,mietprogramm:/mietprogramme.php/})){
  const html=read('dist/'+id+'/index.html','utf8')
  assert.match(html,pattern)
  assert.match(html,/tel:\+499172669211/)
 }
 assert.equal(Object.keys(pages).length,26)
})

