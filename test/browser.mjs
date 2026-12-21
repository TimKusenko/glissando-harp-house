import {chromium,webkit} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {readFileSync as read} from 'node:fs'
const site=process.env.URL_SITE||'http://127.0.0.1:4189/glissando-harp-house/'
const pages=Object.keys(JSON.parse(read('src/pages.json')))
const out='docs/design-engineering/screenshots/'
mkdirSync(out,{recursive:true})
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT}:{channel:'chrome',args:['--enable-unsafe-swiftshader']})
const issues=new Set()
function watch(p){
 p.on('pageerror',e=>issues.add(e.message))
 p.on('response',r=>{if(r.status()>=400)issues.add(r.status()+' '+r.url())})
 p.on('console',e=>{if(['warning','error'].includes(e.type()))issues.add(e.text().slice(0,200))})
}
async function audit(width){
 const c=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'})
 const p=await c.newPage();p.setDefaultTimeout(5000)
 watch(p)
 await p.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:get.call(this,t,...args)}
 })
 for(const id of pages){
   await p.goto(site+(id==='home'?'':id+'/'))
   await p.evaluate(async()=>{await document.fonts.ready})
   const check=await p.evaluate(()=>[document.documentElement.scrollWidth,Array.from(document.querySelectorAll('img[src]')).filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)])
   if(check[0]>width||check[1].length)issues.add(JSON.stringify([width,id,check]))
   if(width===1440 && !process.env.WEBKIT){
     const result=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
     for(const v of result.violations)issues.add(v.id+' '+v.nodes.slice(0,2).map(n=>n.target+' '+n.failureSummary).join(' ').slice(0,330))
   }
   if(id==='home'){
     await p.locator('.listen').first().click()
     await p.locator('[data-note="2"]').press('Enter')
     assert(await p.locator('.stage img').isVisible())
     assert.equal(await p.locator('canvas').count(),0)
   }
   if(id==='erste-hilfe'){
     await p.locator('.faq-list summary').nth(1).press('Enter')
     assert(await p.locator('.faq-list p').nth(1).isVisible())
   }
 }
 console.log(engine.name(),width,pages.length,'Seiten',Array.from(issues).slice(0,5))
 await c.close()
}
async function interactive(width){
 const p=await browser.newPage({viewport:{width,height:width<500?844:width===768?1024:width===1920?1080:900},hasTouch:width<500})
 watch(p)
 await p.goto(site)
 await p.evaluate(async()=>{
  window.cls=0
  if(PerformanceObserver.supportedEntryTypes.includes('layout-shift')){
    new PerformanceObserver(l=>l.getEntries().forEach(x=>{if(!x.hadRecentInput)window.cls+=x.value})).observe({type:'layout-shift',buffered:true})
    new PerformanceObserver(l=>window.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})
  }
  await document.fonts.ready
 })
 await p.waitForTimeout(1450)
 const shot=async(name,fullPage=false)=>p.screenshot({path:out+name+width+'.jpg',quality:84,fullPage})
 console.log('Start',width,await p.evaluate(()=>[window.lcp,window.cls,performance.getEntriesByType('resource').map(e=>e.transferSize).reduce((a,b)=>a+b,0)]))
 await shot('start')
 if(width<961)await p.locator('#toggle').click()
 await p.locator('nav summary').first().press('Enter')
 await p.locator('nav details a').first().waitFor({state:'visible',timeout:3000})
 await p.keyboard.press('Escape')
 if(width<961)await p.keyboard.press('Escape')
 for(let i=1;i<=3;i++){
   await p.locator('[data-slide="1"]').click()
   assert.equal(await p.locator('.counter').textContent(),'0'+(i%3+1))
   await p.locator('.scene.active').evaluate(i=>i.decode())
   if(width===1440&&i!==3){await p.waitForTimeout(1250);await shot('bild'+i+'-')}
 }
 await p.locator('.listen').first().click()
 await p.waitForTimeout(1350)
 if(engine===chromium){
  await p.locator('canvas').waitFor({timeout:5000})
  await p.locator('[data-turn="1"]').click()
  await p.waitForTimeout(700)
  await shot('klang')
 }
 await p.locator('.play').click()
 assert((await p.locator('.play').textContent()).includes('stoppen'))
 await p.locator('.play').click()
 for(const key of await p.locator('[data-note]').all())await key.press('Enter')
 assert(await p.locator('.sounding').count()>0)
 await p.evaluate(async()=>{for(const i of document.querySelectorAll('img[src]')){i.loading='eager';await i.decode()}})
 await p.waitForTimeout(700)
 await p.evaluate(()=>{ document.activeElement?.blur();window.scrollTo({top:0,behavior:'instant'}) })
 await p.waitForTimeout(600)
 await shot('gesamt',true)
 await p.close()
}
try{
 if(!process.env.SHOTS)await Promise.all((process.env.WEBKIT?[390,1024]:[320,390,768,1024,1440,1920]).map(audit))
 if(!process.env.AUDIT)for(const w of (process.env.WEBKIT?[390]:[375,390,768,1024,1440,1920]))await interactive(w)
 console.log('Befunde',Array.from(issues))
 assert.equal(issues.size,0)
}finally{await browser.close()}

