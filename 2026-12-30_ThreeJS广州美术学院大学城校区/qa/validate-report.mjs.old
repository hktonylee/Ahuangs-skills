import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const url=process.env.LOCAL_URL||'http://127.0.0.1:4589/'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const broken=[],records=[]
try{
 const page=await browser.newPage({viewport:{width:1220,height:900}})
 page.on('pageerror',error=>broken.push(String(error)))
 page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))broken.push(r.url())})
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')||m.text().includes('GL_INVALID'))broken.push(m.text())})
 await page.goto(url+'comparison.html')
 const images=await page.evaluate(async()=>{
   const pics=[...document.images]
   for(const p of pics)p.loading='eager'
   await Promise.all(pics.map(p=>p.decode()))
   return pics.length
 })
 console.log(images,'images')
 await page.screenshot({path:'qa/comparison.jpg',quality:92})
 const slider=page.locator('input').first()
 if(await slider.count()){
   await slider.evaluate(e=>e.scrollIntoView({block:'center'}))
   await page.waitForTimeout(150)
   await page.locator('#flight article').first().screenshot({path:'qa/slider.jpg',quality:95})
   const rc=await slider.boundingBox()
   await page.mouse.click(rc.x+rc.width*.19,rc.y+rc.height*.5)
   assert(Number(await slider.inputValue())<24)
   await page.mouse.click(rc.x+rc.width*.8,rc.y+rc.height*.5)
   assert(Number(await slider.inputValue())>76)
 }
 await page.setViewportSize({width:390,height:844})
 assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 const links=await page.evaluate(()=>Array.from(new Set(Array.from(document.links).map(a=>a.href).filter(url=>url.includes('index.html')))))
 await page.setViewportSize({width:1060,height:695})
 for(const uri of links){
   await page.goto(uri)
   await page.waitForFunction(()=>window.campus?.ready,null,{timeout:35000})
   await page.waitForTimeout(190)
   const result=await page.evaluate(()=>{
     const a=campus
     return {mode:a.motion.mode,eye:a.ctx.camera.position.toArray(),light:a.targetNight,error:a.ctx.renderer.getContext().getError()}
   })
   const params=new URL(uri).searchParams
   if(params.has('view')){
     const p=params.get('view').split(',').slice(0,3).map(Number)
     assert(p.every((x,i)=>Math.abs(result.eye[i]-x)<.001))
   }
   if(params.has('walk'))assert.equal(result.mode,'walk')
   if(params.has('tour'))assert.equal(result.mode,'tour')
   assert.equal(result.light,+params.has('blue'))
   assert.equal(result.error,0)
   records.push({uri:uri.replace(url,''),...result})
   console.log(records.length,uri)
 }
 await page.setViewportSize({width:390,height:844})
 await page.goto(url)
 await page.waitForFunction(()=>window.campus?.ready)
 assert(await page.locator('#sky svg').isVisible())
 assert(await page.locator('#sky').isVisible())
 await page.waitForTimeout(1000)
 await page.screenshot({path:'qa/narrow.jpg',quality:91})
 await page.locator('#sky').click()
 await page.waitForFunction(()=>campus.night===1)
 assert(await page.locator('#sky svg').isVisible())
 await page.screenshot({path:'qa/narrow-blue.jpg',quality:91})
 assert.deepEqual(broken,[])
 console.log('All local links loaded')
}finally{
 await writeFile('qa/links.json',JSON.stringify({records,broken},null,2))
 await browser.close()
}
