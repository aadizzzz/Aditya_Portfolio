import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--disable-webgl']})
try{
const p=await b.newPage({viewport:{width:390,height:844},permissions:[],reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e.message))
await p.route('https://geocoding-api.open-meteo.com/**',r=>r.fulfill({json:{results:[{name:'Kanpur',latitude:26.45,longitude:80.33}]}}))
await p.route('https://api.open-meteo.com/**',r=>r.abort())
await p.goto('http://localhost:4187')
const f=p.frameLocator('iframe')
await f.locator('#weather').click({timeout:30000})
console.log(await f.locator('#climate p').textContent())
await f.locator('#city').fill('Kanpur');await f.getByText('Search',{exact:true}).click();await f.locator('#places button').click()
await f.getByText(/Weather unavailable/).waitFor()
assert.equal(await f.locator('html').getAttribute('data-weather'),'Default')
await p.screenshot({path:process.argv[2]+'/denied.jpg'})
console.log('Permission denial, city search and forecast outage passed')
}finally{await b.close()}
