import * as T from 'three'

/** Freies Anschauungsmodell. Maße und Stimmung sind keine Produktdaten. */
export function mount(stage:HTMLElement, play:(i:number)=>void, reduced:MediaQueryList){
  const small=matchMedia('(max-width:700px)').matches
  const surface=document.createElement('canvas')
  const context=surface.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!context)throw new Error('Kein WebGL 2')
  const gl=new T.WebGLRenderer({canvas:surface,context,alpha:true,antialias:true})
  gl.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.75))
  gl.toneMapping=T.ACESFilmicToneMapping
  gl.toneMappingExposure=1.15
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.1,45)
  const model=new T.Group()
  scene.add(model)
  const grain=document.createElement('canvas')
  grain.width=256;grain.height=512
  const paint=grain.getContext('2d')!
  paint.fillStyle='#b76730';paint.fillRect(0,0,256,512)
  for(let i=0;i<900;i++){
    const u=Math.random()*275-10
    paint.beginPath()
    paint.moveTo(u,0)
    paint.bezierCurveTo(u+Math.random()*20,190,u-10,305,u+5,512)
    paint.strokeStyle=i%3?'rgba(75,22,10,.085)':'rgba(255,214,129,.2)'
    paint.lineWidth=Math.random()*1.8
    paint.stroke()
  }
  const texture=new T.CanvasTexture(grain)
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  const wood=new T.MeshPhysicalMaterial({map:texture,roughness:.36,clearcoat:.6,clearcoatRoughness:.22})
  const spruce=new T.MeshStandardMaterial({color:0xe9b275,roughness:.48})
  const edge=new T.MeshStandardMaterial({color:0x55210f,roughness:.35})
  const brass=new T.MeshStandardMaterial({color:0xeeb15c,roughness:.23,metalness:.54})
  function mesh(geo:T.BufferGeometry,material:T.Material,x:number,y:number,z=0){
    const part=new T.Mesh(geo,material)
    part.position.set(x,y,z);model.add(part)
    return part
  }
  const pillar=-.98
  const column=[[.17,-2],[.175,-1.8],[.13,-1.77],[.105,-1.68],[.08,1.38],[.115,1.43],[.14,1.48],[.106,1.56],[.105,1.74],[.15,1.87],[.15,2],[.19,2.035],[.19,2.09],[0,2.09]]
  mesh(new T.LatheGeometry(column.map(p=>new T.Vector2(...p)),40),wood,pillar,0)
  for(const [h,r] of [[-1.79,.154],[1.45,.14],[1.9,.156],[2.04,.195]]){
    mesh(new T.CylinderGeometry(r,r,.024,40),brass,pillar,h)
  }
  for(const [h,w,r,mat] of [[-2.06,.105,.65,edge],[-1.982,.105,.62,wood],[-1.916,.035,.61,brass]] as const){
    mesh(new T.CylinderGeometry(r*.96,r,w,48),mat,-.58,h).scale.z=.65
  }
  for(const x of [-1.04,-.15])for(const z of [-.23,.23])
    mesh(new T.CylinderGeometry(.076,.1,.11,24),edge,x,-2.14,z)
  // Schräger Resonanzkörper, schmale helle Decke und eingelassene Saitenleiste.
  const length=Math.hypot(1.63,3.04), slope=-Math.atan2(1.63,3.04)
  const body=mesh(new T.CylinderGeometry(.137,.38,length,48),wood,.292,-.402)
  body.rotation.z=slope;body.scale.z=1.17
  const plate=new T.CylinderGeometry(.142,.398,length,36)
  const lid=mesh(plate,spruce,.19,-.36)
  lid.rotation.z=slope;lid.scale.x=.71
  const end=mesh(new T.SphereGeometry(.158,32,20),wood,1.068,1.11)
  end.scale.set(1,1.16,1.06)
  const curve=new T.CatmullRomCurve3([[-.99,1.88],[-.7,1.86],[-.45,1.75],[-.18,1.46],[.02,1.21],[.25,1.04],[.52,.98],[.77,1.04],[1.04,1.18]].map(([x,y])=>new T.Vector3(x,y,0)))
  const points=curve.getPoints(90)
  const outline=new T.Shape()
  points.forEach(({x,y},i)=>i?outline.lineTo(x,y+.12):outline.moveTo(x,y+.12))
  points.slice().reverse().forEach(({x,y})=>outline.lineTo(x,y-.13))
  outline.closePath()
  mesh(new T.ExtrudeGeometry(outline,{steps:1,depth:.17,bevelSegments:4,bevelSize:.034,bevelThickness:.038}),wood,0,0,-.085)
  mesh(new T.TubeGeometry(curve,84,.012,8),brass,0,.097,.126)
  const count=38
  const pins=new T.InstancedMesh(new T.CylinderGeometry(.019,.023,.34,12),brass,count*2)
  const tmp=new T.Object3D()
  tmp.rotation.x=Math.PI/2
  const strings:T.Mesh[]=[]
  const wire=[0xf9edd3,0xbe3219,0x193763].map(color=>new T.MeshStandardMaterial({color,roughness:.35}))
  const lit=new T.MeshBasicMaterial({color:0xffc248})
  const rest:T.Material[]=[]
  for(let i=0;i<count;i++){
    const x=-.805+i*1.748/(count-1)
    const p=points.find(p=>p.x>=x)!
    const y=p.y-.052
    for(let j=0;j<2;j++){
      tmp.position.set(x,y+j*.08,0);tmp.updateMatrix()
      pins.setMatrixAt(i*2+j,tmp.matrix)
    }
    const base=-1.87+(x+.87)*1.54
    const material=wire[i%7===0?1:i%7===3?2:0]
    const string=mesh(new T.CylinderGeometry(.004,.005,y-base,6),material,x,(base+y)/2,.098)
    strings.push(string);rest.push(material)
  }
  model.add(pins)
  const shadow=document.createElement('canvas');shadow.width=shadow.height=128
  const c=shadow.getContext('2d')!,shade=c.createRadialGradient(64,64,2,64,64,64)
  shade.addColorStop(0,'rgba(33,16,6,.47)');shade.addColorStop(1,'rgba(33,16,6,0)')
  c.fillStyle=shade;c.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(shadow)
  const floor=mesh(new T.PlaneGeometry(2.35,1.58),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),-.52,-2.2)
  floor.rotation.x=-Math.PI/2
  const key=new T.DirectionalLight(0xffead3,2.6),rim=new T.DirectionalLight(0xffd691,3.8)
  rim.position.set(1,4,-3)
  scene.add(key,rim,new T.HemisphereLight(0xfff7ea,0xab8063,1.45))
  const canvas=gl.domElement, poster=stage.querySelector('img')!, orbit=stage.querySelector<HTMLElement>('.orbit')!
  canvas.ariaHidden='true'
  const ac=new AbortController(), options={signal:ac.signal}
  let angle=0,tilt=0,light=0,pan=0,target=0,velocity=0,frame=0,active=false,disposed=false
  let last=0,frames=0,slow=0
  const plucked=new Map<number,number>()
  function request(){
    if(!frame&&active&&!disposed&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now:number){
    frame=0
    if(!active||disposed||document.hidden)return
    const dt=Math.min(.04,(now-last)/1000)
    if(dt>.029)slow++
    if(++frames===40&&slow>22)gl.setPixelRatio(1)
    last=now
    const desired=angle+(reduced.matches?0:pan*.52+tilt*.18)
    velocity+=(desired-target)*95*dt
    velocity*=Math.exp(-15*dt)
    target=reduced.matches?desired:target+velocity*dt
    model.rotation.y=target-.24
    light+=(tilt-light)*.12
    key.position.set(3+light*4,4,4)
    floor.scale.x=1+light*.12
    camera.position.set(0,.45+pan*.43,Math.max(8.9,5.25/camera.aspect)-pan*.57)
    camera.lookAt(0,-.07,0)
    for(const [i,t] of plucked){
      const age=(now-t)/1000, s=strings[i]
      s.scale.x=age>.56?1:reduced.matches?2:1+5*Math.exp(-age*5)*Math.abs(Math.cos(age*46))
      s.material=age>.56?rest[i]:lit
      if(age>.56)plucked.delete(i)
    }
    gl.render(scene,camera)
    if(Math.abs(desired-target)>.0005||Math.abs(velocity)>.005||Math.abs(light-tilt)>.005||plucked.size)request()
  }
  function scroll(){
    if(!active)return
    const rect=stage.getBoundingClientRect()
    pan=reduced.matches||small?0:Math.min(1,Math.max(-1,(innerHeight-rect.top*2-rect.height)/innerHeight))
    request()
  }
  const resize=new ResizeObserver(()=>{
    const w=stage.clientWidth,h=stage.clientHeight
    camera.aspect=w/h;camera.updateProjectionMatrix()
    gl.setSize(w,h,false);scroll()
  })
  const view=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;scroll()})
  view.observe(stage);resize.observe(stage)
  let down:number|null=null,initial=0
  canvas.onpointerdown=e=>{
    down=e.clientX;initial=angle;canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(down!==null)angle=initial+(e.clientX-down)*.012
    else if(!reduced.matches)tilt=e.offsetX/stage.clientWidth*2-1
    request()
  }
  canvas.onpointerup=e=>{
    if(down!==null&&Math.abs(e.clientX-down)<6){
      const ray=new T.Raycaster()
      ray.setFromCamera(new T.Vector2(e.offsetX/stage.clientWidth*2-1,1-e.offsetY/stage.clientHeight*2),camera)
      const plane=new T.Plane(new T.Vector3(0,0,1),-.098).applyMatrix4(model.matrixWorld)
      const hit=ray.ray.intersectPlane(plane,new T.Vector3())
      if(hit){
        const x=model.worldToLocal(hit).x
        const idx=Math.round((x+.805)/1.748*(count-1))
        const s=strings[idx]
        if(s&&Math.abs(hit.y-s.position.y)<(s.geometry as T.CylinderGeometry).parameters.height/2){
          play(Math.round(idx*7/(count-1)));pluckString(idx)
        }
      }
    }
    down=null
  }
  canvas.onpointercancel=()=>{down=null}
  canvas.onpointerleave=()=>{tilt=0;request()}
  stage.querySelectorAll<HTMLButtonElement>('[data-turn]').forEach(b=>b.addEventListener('click',()=>{angle+=Number(b.dataset.turn)*Math.PI/5;request()},options))
  function pluckString(i:number){plucked.set(i,performance.now());request()}
  window.addEventListener('scroll',scroll,{...options,passive:true})
  reduced.addEventListener('change',()=>{tilt=0;velocity=0;scroll()},options)
  document.addEventListener('visibilitychange',scroll,options)
  function dispose(){
    disposed=true;ac.abort();cancelAnimationFrame(frame);view.disconnect();resize.disconnect()
    scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
    pins.dispose();texture.dispose();map.dispose();lit.dispose();gl.dispose()
    canvas.remove();poster.hidden=false;orbit.hidden=true
  }
  canvas.addEventListener('webglcontextlost',dispose,options)
  stage.prepend(canvas);poster.hidden=true;orbit.hidden=false
  return {dispose,pluck:(note:number)=>pluckString(Math.round(note*(count-1)/7))}
}

