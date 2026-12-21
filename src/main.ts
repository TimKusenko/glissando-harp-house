const one = <T extends HTMLElement = HTMLElement>(q:string, root:ParentNode=document) => root.querySelector<T>(q)!
const all = <T extends HTMLElement = HTMLElement>(q:string, root:ParentNode=document) => Array.from(root.querySelectorAll<T>(q))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const head=one('header'), toggle=one('#toggle'), nav=one('nav')
const menus=all<HTMLDetailsElement>('details',nav)
function close(except?:HTMLDetailsElement){
  menus.forEach(d=>{if(d!==except)d.open=false})
}
function menu(open:boolean){
  if(!open)close()
  head.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen')
}
toggle.onclick=()=>{
  const opening=!head.classList.contains('open')
  menu(opening)
  if(opening)one('summary',nav).focus()
}
menus.forEach(d=>d.ontoggle=()=>{if(d.open)close(d)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const d=menus.find(x=>x.open)
    if(d){close();one('summary',d).focus()}
    else if(head.classList.contains('open')){menu(false);toggle.focus()}
  }
})
document.addEventListener('click',e=>{if(!head.contains(e.target as Node))menu(false)})
document.addEventListener('focusin',e=>{
  const target=e.target as HTMLElement
  if(!head.contains(target))menu(false)
  else if(nav.contains(target)) close(target.closest('details')??undefined)
})
matchMedia('(max-width:960px)').onchange=()=>menu(false)
window.addEventListener('pageshow',()=>menu(false))
const hero=one('.hero')
if(hero){
  const scenes=all<HTMLImageElement>('.scene'),slides=all('.slide')
  let index=0, start=0, top=0, x=0, y=0, frame=0
  function move(delta:number){
    index=(index+delta+slides.length)%slides.length
    const img=scenes[index]
    if(!img.src)img.src=img.dataset.src!
    slides.forEach((s,i)=>{s.hidden=i!==index;scenes[i].classList.toggle('active',i===index)})
    one('.counter').textContent='0'+(index+1)
    one('.track').style.setProperty('--offset',index*100+'%')
  }
  all('[data-slide]').forEach(b=>b.onclick=()=>move(Number(b.dataset.slide)))
  hero.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')move(e.key==='ArrowRight'?1:-1)
  })
  hero.addEventListener('touchstart',e=>{start=e.touches[0].clientX;top=e.touches[0].clientY},{passive:true})
  hero.addEventListener('touchend',e=>{
    const dx=start-e.changedTouches[0].clientX
    if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(top-e.changedTouches[0].clientY)*1.5)move(Math.sign(dx))
  })
  const dust=one('.dust'),scene=one('.scenery')
  if(!reduced.matches)for(let i=0;i<32;i++){
    const dot=document.createElement('i')
    dot.style.cssText=`top:${Math.random()*65+10}%;left:${Math.random()*46+45}%;animation-delay:${Math.random()*.45}s`
    dust.append(dot)
  }
  function update(){
    if(frame)return
    frame=requestAnimationFrame(()=>{
      frame=0
      const t=reduced.matches?0:Math.min(scrollY,innerHeight)
      scene.style.transform=reduced.matches?'':`translate3d(${x}px,${y+t*.16}px,0) scale(${1.018+t*.00007})`
      dust.style.transform=`translate3d(${-x*2}px,${-y*2+t*.28}px,0)`
    })
  }
  hero.onpointermove=e=>{
    if(e.pointerType==='mouse'){x=(e.clientX/innerWidth-.5)*12;y=(e.clientY/innerHeight-.5)*8;update()}
  }
  window.addEventListener('scroll',()=>{if(scrollY<hero.offsetHeight+150)update()},{passive:true})
  reduced.addEventListener('change',update)
}
all('.button,.contact').forEach(el=>{
  el.onpointermove=e=>{
    if(reduced.matches||e.pointerType!=='mouse')return
    const r=el.getBoundingClientRect()
    el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.055}px,${(e.clientY-r.top-r.height/2)*.12}px)`
  }
  el.onpointerleave=()=>el.style.transform=''
})
const reveals=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    if(!reduced.matches)entry.target.animate([{opacity:.42,transform:'translateY(17px)'},{opacity:1,transform:'none'}],{duration:720,easing:'cubic-bezier(.2,.72,.24,1)'})
    reveals.unobserve(entry.target)
  }
})
all('.story>div,.models article,.paths a,.reviews blockquote,.band>div,.instrument,.team-grid article').forEach(el=>reveals.observe(el))

const stage=one('.stage')
if(stage){
  let harp:ReturnType<typeof import('./harp').mount>|undefined
  let audio:AudioContext|undefined
  const keys=all<HTMLButtonElement>('[data-note]'), play=one<HTMLButtonElement>('.play')
  const semitones=[0,2,4,5,7,9,11,12]
  const fades:number[]=[]
  let sequence:number[]=[]
  function sound(i:number){
    try{
      audio??=new AudioContext()
      if(audio.state==='suspended')void audio.resume()
      const now=audio.currentTime, hz=261.626*2**(semitones[i]/12)
      // Schneller Anschlag, die Obertöne klingen früher aus als der Grundton.
      for(const [k,level] of [1,.41,.19,.09,.04,.025].entries()){
        const osc=audio.createOscillator(),gain=audio.createGain()
        osc.frequency.value=hz*(k+1)*(1+k*k*.00018)
        gain.gain.setValueAtTime(0,now)
        gain.gain.linearRampToValueAtTime(.105*level,now+.004)
        gain.gain.exponentialRampToValueAtTime(.00001,now+2.7/(1+k*.5))
        osc.connect(gain).connect(audio.destination)
        osc.start(now);osc.stop(now+2.8)
      }
    }catch{one('.instrument small').textContent='Ton ist in diesem Browser nicht verfügbar.'}
    harp?.pluck(i)
    keys[i].classList.add('sounding')
    clearTimeout(fades[i])
    fades[i]=window.setTimeout(()=>keys[i].classList.remove('sounding'),380)
  }
  function stop(){
    sequence.forEach(clearTimeout)
    sequence=[]
    one('span',play).textContent='Glissando abspielen'
  }
  function individual(i:number){stop();sound(i)}
  play.onclick=()=>{
    if(sequence.length){stop();return}
    one('span',play).textContent='Glissando stoppen'
    sound(0)
    sequence=[1,2,3,4,5,6,7,6,5,4,3,2,1,0].map((n,i)=>window.setTimeout(()=>sound(n),160*(i+1)))
    sequence.push(window.setTimeout(stop,2600))
  }
  let last=-1
  keys.forEach((key,i)=>{
    key.onclick=e=>{if(!e.detail)individual(i)}
    key.onpointerdown=e=>{if(e.button===0){key.setPointerCapture(e.pointerId);individual(i);last=i}}
    key.onpointermove=e=>{
      if(!key.hasPointerCapture(e.pointerId))return
      const target=document.elementFromPoint(e.clientX,e.clientY) as HTMLElement|null
      const next=Number(target?.dataset.note)
      if(Number.isInteger(next)&&next!==last){individual(next);last=next}
    }
  })
  const lazy=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting)return
    lazy.disconnect()
    if(!window.WebGL2RenderingContext)return
    import('./harp').then(m=>{harp=m.mount(stage,individual,reduced)}).catch(()=>{one('.orbit').hidden=true})
  },{rootMargin:'0px'})
  lazy.observe(stage)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('pagehide',e=>{
    stop()
    if(!e.persisted){harp?.dispose();void audio?.close()}
  })
}

