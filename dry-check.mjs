import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:1220,height:800},deviceScaleFactor:.65,permissions:['geolocation'],geolocation:{latitude:45.51234,longitude:-73.57891}})
let code=71,day=1
p.on('pageerror',e=>console.log('ERROR',e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,700))})
await p.route('https://api.open-meteo.com/**',r=>{console.log(r.request().url());return r.fulfill({json:{current:{weather_code:code,rain:code===63?0.4:0,showers:0,is_day:day,temperature_2m:code===71?-3:19}}})})
await p.route('https://geocoding-api.open-meteo.com/**',r=>r.fulfill({json:{results:[{name:'Test city',latitude:40,longitude:30}]}}))
await p.goto('http://localhost:4187')
await p.locator('iframe').waitFor();const f=p.frames()[1]
await f.waitForFunction(()=>window.__kage?.renderer,null,{timeout:150000})
for(const [name,c,d] of [['dry-night',3,0],['rain',63,0],['stopped',61,0],['clear',0,0]]){
 code=c;day=d
 await f.evaluate(()=>document.querySelector('#locate').click())
 await f.waitForFunction(()=>!document.querySelector('#climate p').textContent.includes('Checking weather'))
 await p.waitForTimeout(1600)
 const state=await f.evaluate(()=>[document.documentElement.dataset.weather,document.documentElement.dataset.light,__kage.WORLD.rain.visible,!document.querySelector('#flurries').hidden,document.querySelector('#climate p').textContent])
 assert.equal(await f.evaluate(()=>__kage.WORLD.ripples.some(r=>r.visible)),c===63);console.log(name,state);assert.equal(state[2],c===63);assert.equal(state[3],c===71)
 await p.screenshot({path:process.argv[2]+'/'+name+'.jpg',timeout:90000})
 if(name==='sun'){
 await f.evaluate(()=>document.querySelector('#gate').scrollIntoView());await p.waitForTimeout(3500);await p.screenshot({path:process.argv[2]+'/about.jpg',timeout:90000});await f.evaluate(()=>scrollTo(0,0))
 }
}
await p.setViewportSize({width:390,height:844})
await f.evaluate(()=>{document.querySelector('#weather').click();document.querySelector('#city').value='Test';document.querySelector('#climate form').requestSubmit()})
await f.locator('#places button').click({timeout:60000});await f.waitForFunction(()=>document.querySelector('#climate p').textContent.includes('Test city'))
await f.evaluate(()=>document.querySelector('#clockMode').click());console.log('city and clock',await f.locator('#climate p').textContent())
}finally{await b.close()}

