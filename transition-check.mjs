import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:1562,height:820},deviceScaleFactor:1,permissions:['geolocation'],geolocation:{latitude:26,longitude:80}})
p.on('pageerror',e=>console.error(e.message))
await p.route('https://api.open-meteo.com/**',r=>r.fulfill({json:{current:{weather_code:3,is_day:1,temperature_2m:20,rain:0,showers:0}}}))
await p.goto('http://localhost:4187');await p.locator('iframe').waitFor()
const f=p.frames()[1]
await f.waitForFunction(()=>window.__kage?.renderer&&document.documentElement.dataset.light==='day',null,{timeout:150000})
for(const width of [1562,390]){
 await p.setViewportSize({width,height:820})
 for(const fraction of [.61,.35,0]){
  await f.evaluate(n=>scrollTo(0,document.querySelector('#gate').offsetTop*n),fraction)
  await p.waitForTimeout(2200)
  console.log(width,fraction,await f.evaluate(()=>[scrollY,document.querySelector('#gate').getBoundingClientRect().top,getComputedStyle(document.querySelector('#hero'),'::after').opacity]))
  await p.screenshot({path:process.argv[2]+'/blend-'+width+'-'+fraction+'.png',timeout:90000})
 }
}
}finally{await b.close()}
