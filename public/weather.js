(()=>{
'use strict'
const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)')
const button=document.createElement('button')
button.id='weather';button.setAttribute('aria-haspopup','dialog')
document.querySelector('.hero .eyebrow').replaceChildren(button)
const panel=document.createElement('dialog')
panel.id='climate';panel.setAttribute('aria-labelledby','weatherTitle')
panel.innerHTML='<button class="close" aria-label="Close">×</button><h2 id="weatherTitle">Local weather</h2><p role="status"></p><button id="locate">Use my location</button><form><label for="city">Or choose a city</label><div><input id="city" required maxlength="80" autocomplete="off" placeholder="City name"><button>Search</button></div></form><div id="places"></div><button id="dryMode" aria-pressed="false">Keep the scene dry</button><button id="clockMode">Use device time only</button><small>With permission, approximate coordinates are sent to <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> for weather and daylight. City searches go to the same provider. No location is saved on this site.</small>'
document.body.append(panel)
const status=panel.querySelector('p'), places=panel.querySelector('#places')
button.onclick=()=>panel.showModal()
panel.querySelector('.close').onclick=()=>panel.close()
let forceDry=false,point=null,live=null,revision=0,last=0,sceneState='',world,base
const rainCodes=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99]
function condition(c){
 const code=c.weather_code
 // Weather codes describe an interval and can still say rain after it stops.
 // Require a measured/modelled liquid amount too. Unknown conditions stay dry.
 if(forceDry)return 'Dry'

 if([71,73,75,77,85,86].includes(code))return 'Snow'
 if(rainCodes.includes(code))return c.rain>0||c.showers>0?(code>=95?'Storm':'Rain'):'Dry'
 if([45,48].includes(code))return 'Fog'
 return code===0?'Clear':code===1?'Mostly clear':code===2?'Partly cloudy':'Cloudy'
}
function show(){
 const hour=new Date().getHours(), day=live?!!live.is_day:hour>=6&&hour<18
 const kind=live?condition(live):'Default'
 const cool=!day&&(!live||live.temperature_2m<=20)&&!['Rain','Storm','Snow'].includes(kind)
 root.dataset.light=day?'day':'night';root.dataset.weather=kind
 button.textContent=(live?kind+' · '+Math.round(live.temperature_2m)+'°C': 'Local weather')+' · '+(day?'Day':'Night')+' ▾'
 button.title='Weather and location settings'
 if(window.__kage?.renderer){
  if(!world)setup(window.__kage)
  const key=kind+day+cool
  if(key!==sceneState){paint(day,kind,cool);sceneState=key}
 }
 drizzle=['Rain','Storm'].includes(kind)&&!world?.WORLD.rain
 snowing(kind==='Snow'||drizzle)
}
function reset(message){
 live=null;status.textContent=message+' Day and night follow your device clock (6 am to 6 pm).';show()
}
async function json(url){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000)
 try{const r=await fetch(url,{signal:ctl.signal,referrerPolicy:'no-referrer',cache:'no-store'});if(!r.ok)throw Error();return await r.json()}finally{clearTimeout(timer)}
}
async function refresh(){
 if(!point)return
 const id=++revision,{lat,lon,name}=point;last=Date.now()
 status.textContent='Checking weather…'
 try{
  const data=await json('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=weather_code,is_day,temperature_2m,rain,showers&timezone=auto')
  if(id!==revision)return
  const c=data.current
  if(!Number.isFinite(c?.temperature_2m)||!Number.isInteger(c.weather_code)||![0,1].includes(c.is_day))throw Error()
  live=c;show()
  status.textContent=name+' · '+condition(c)+' · '+Math.round(c.temperature_2m)+'°C · '+(c.is_day?'Day':'Night')+'. Updated '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'. Refreshes every 15 minutes.'
 }catch{if(id===revision)reset('Weather unavailable. We’ll retry automatically.')}
}
function choose(lat,lon,name,device=false){
 point={lat:lat.toFixed(2),lon:lon.toFixed(2),name,device};places.replaceChildren();refresh()
}
function locate(){
 const id=++revision
 if(!navigator.geolocation){reset('Location is unavailable. Choose a city.');return}
 status.textContent='Waiting for location permission…'
 navigator.geolocation.getCurrentPosition(p=>{if(id===revision)choose(p.coords.latitude,p.coords.longitude,'Near you',true)},error=>{
  if(id!==revision)return
  point=null
  const reason=error.code===1?'The browser blocked location access.':error.code===3?'The location request timed out.':'The device could not determine your position.'
  reset(reason+' Choose a city to match its weather.')
  if(error.code!==1)setTimeout(()=>{if(id===revision&&!document.hidden)locate()},60000)
 },{enableHighAccuracy:false,maximumAge:300000,timeout:12000})
}
const dryButton=panel.querySelector('#dryMode')
dryButton.onclick=()=>{
 forceDry=!forceDry
 dryButton.setAttribute('aria-pressed',String(forceDry))
 dryButton.textContent=forceDry?'Resume automatic precipitation':'Keep the scene dry'
 show()
 status.textContent=forceDry?'Rain and snow are off for this visit. Daylight still follows your selected location.':'Automatic precipitation restored.'
}
panel.querySelector('#locate').onclick=locate
panel.querySelector('#clockMode').onclick=()=>{revision++;point=null;places.replaceChildren();reset('Live weather is off.')}
let search=0
panel.querySelector('form').onsubmit=async e=>{
 e.preventDefault();const id=++search;places.replaceChildren();status.textContent='Finding cities…'
 try{
  const {results=[]}=await json('https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name='+encodeURIComponent(panel.querySelector('input').value.trim()))
  if(id!==search)return
  status.textContent=results.length?'Select a location.':'No matches. Try a nearby city.'
  for(const r of results){
   const b=document.createElement('button');b.textContent=[r.name,r.admin1,r.country].filter(Boolean).join(', ')
   b.onclick=()=>choose(r.latitude,r.longitude,b.textContent);places.append(b)
  }
 }catch{if(id===search)status.textContent='City search unavailable. Try again later.'}
}
// Keep the original night materials and lights so switching back restores the authored scene.
function setup(k){
 world=k
 const {scene,WORLD:w}=k,lights=[],materials=new Set()
 scene.traverse(o=>{
  if(o.isHemisphereLight||o.isDirectionalLight)lights.push([o,o.color.clone(),o.intensity])
  for(const m of [].concat(o.material||[]))if(m.isMeshStandardMaterial)materials.add(m)
 })
 base={moonColor:w.moon.material.color.clone(),lights,materials,sky:w.sky.material.map,moon:w.moon.material.map,halo:w.moonHalo.material.map,bg:scene.background.clone(),fog:scene.fog.clone(),snow:{value:0}}
}
function texture(disc,cloud){
 const c=document.createElement('canvas');c.width=c.height=1024
 const x=c.getContext('2d')
 x.scale(4,4)
 if(disc){
  x.fillStyle=cloud?'#edf5ff':'#fff5cc';x.beginPath();x.arc(128,128,121,0,Math.PI*2);x.fill()
 }else{
  const g=x.createLinearGradient(0,0,0,256)
  g.addColorStop(0,cloud?'#8194aa':'#438ac3');g.addColorStop(.68,cloud?'#cdd9e2':'#b9e1f4');g.addColorStop(1,'#fff1d5');x.fillStyle=g;x.fillRect(0,0,256,256)
 }
 return new THREE.CanvasTexture(c)
}
function frost(){
 if(base.patched)return
 base.patched=true
 for(const m of base.materials){
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-winter'
  m.onBeforeCompile=function(s,r){
   prior.call(this,s,r);s.uniforms.snowCover=base.snow
   s.fragmentShader='uniform float snowCover;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    float powder=snowCover*smoothstep(.36,.84,wn.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.9,1.),powder*.74);
    totalEmissiveRadiance+=vec3(.14,.19,.26)*powder;`)
  };m.needsUpdate=true
 }
}
function paint(day,kind,cool){
 const {WORLD:w,scene}=world,ice=kind==='Snow',wet=['Rain','Storm'].includes(kind),fog=kind==='Fog',cloud=ice||fog||['Rain','Storm','Cloudy'].includes(kind)
 // The ridge tiles horizontally. Vertical wrapping leaks the dark lower
 // edge into the bright sky as the camera moves past the treetops.
 if(w.ridgeMap){
  const wrap=day?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping
  if(w.ridgeMap.wrapT!==wrap){w.ridgeMap.wrapT=wrap;w.ridgeMap.needsUpdate=true}
 }
 if(ice)frost()
 base.snow.value=ice?1:0
 if(w.rain)w.rain.visible=wet
 for(const r of w.ripples||[])r.visible=wet
 if(w.leaves)w.leaves.mesh.visible=wet
 if(w.embers)w.embers.visible=wet
 if(world.POST.comp)world.POST.comp.uniforms.uGrain.value=wet?.020:0
 document.querySelector('#grain').style.opacity=wet?'':'0'
 scene.background.set(day?0xc4dce8:ice?0x192d49:cool?0x0b1422:base.bg)
 scene.fog.color.set(day?0x98afc0:ice?0x334762:fog?0x455360:cool?0x16283d:base.fog.color)
 scene.fog.density=fog ? .019 : day ? .0055 : ice ? .012 : base.fog.density
 for(const [l,color,intensity] of base.lights){
  l.color.set(day?(cloud?0xe1efff:0xfff3d8):ice||cool?0xc5deff:color)
  l.intensity=day?(l.isHemisphereLight?1.65:intensity*1.55):ice?(l.isHemisphereLight?.46:intensity):intensity
 }
 for(const [mesh,original,disc] of [[w.sky,base.sky,false],[w.moon,base.moon,true]]){
  const m=mesh.material
  if(m.map&&m.map!==original)m.map.dispose()
  m.map=day||ice&&disc?texture(disc,cloud):original;m.needsUpdate=true
 }
 if(day)w.moon.material.color.setRGB(2.7,2.2,1.35)
 else if(ice)w.moon.material.color.setRGB(1.2,1.55,2)
 else if(cool)w.moon.material.color.setRGB(1.35,1.8,2.5)
 else w.moon.material.color.copy(base.moonColor)
 w.moonHalo.visible=!day&&!ice&&!cool
 w.moon.visible=!(day&&cloud)
}
// Depth-scaled flakes drift independently across the entire scroll journey.
const canvas=document.createElement('canvas');canvas.id='flurries';canvas.setAttribute('aria-hidden','true');document.body.append(canvas)
const ctx=canvas.getContext('2d'),flakes=Array.from({length:260},()=>({x:Math.random(),y:Math.random(),z:Math.random(),phase:Math.random()*6.28}))
let drizzle=false,active=false,raf=0,prev=0
function size(){
 const ratio=window.devicePixelRatio||1
 canvas.width=Math.round(innerWidth*ratio)
 canvas.height=Math.round(innerHeight*ratio)
 ctx.setTransform(ratio,0,0,ratio,0,0)
 if(active)draw(0)
}
function draw(t){
 const dt=Math.min(.05,Math.max(0,(t-prev)/1000));prev=t
 const w=innerWidth,h=innerHeight;ctx.clearRect(0,0,w,h)
 for(let i=0;i<Math.min(260,w*.25);i++){
  const f=flakes[i],z=f.z*f.z
  f.y=(f.y+dt*(drizzle?410+260*z:23+74*z)/h)%1
  f.x=(f.x+dt*(9+z*19+15*Math.sin(t*.0007+f.phase))/w+1)%1
  if(drizzle){
   ctx.strokeStyle='rgba(194,220,244,.35)';ctx.beginPath();ctx.moveTo(f.x*w,f.y*h);ctx.lineTo(f.x*w-1,f.y*h+9+7*z);ctx.stroke();continue
  }
  ctx.fillStyle='rgba(249,253,255,'+(.36+.57*f.z)+')';ctx.beginPath();ctx.arc(f.x*w,f.y*h,.55+2.35*z,0,Math.PI*2);ctx.fill()
 }
}
function loop(t){draw(t);raf=requestAnimationFrame(loop)}
function snowing(on){
 active=on;canvas.hidden=!on;cancelAnimationFrame(raf)
 if(on){size();if(!reduced.matches&&!document.hidden)raf=requestAnimationFrame(loop)}
}
addEventListener('portfolio-density',size)
addEventListener('resize',size);reduced.addEventListener('change',()=>snowing(active))
function tick(){if(document.hidden)return;if(point&&Date.now()-last>=900000){last=Date.now();if(point.device)locate();else refresh()}else show()}
document.addEventListener('visibilitychange',()=>{snowing(active);tick()})
setInterval(tick,60000)
reset('Choose a city or allow location for live weather.')
const ready=setInterval(()=>{if(window.__kage){clearInterval(ready);show()}},250)
locate()
})()
