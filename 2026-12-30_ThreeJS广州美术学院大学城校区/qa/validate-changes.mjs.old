import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const root=process.env.LOCAL_URL||'http://127.0.0.1:4589/'
const browser=await chromium.launch({channel:'chrome',headless:true})
const images=[],broken=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:1120}})
 page.on('pageerror',e=>broken.push(String(e)))
 page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))broken.push(r.url())})
 await page.goto(root+'changes.html')
 const ref=await (await page.request.get(root+'comparison.html')).text()
 const options=await page.locator('#choose option').evaluateAll(elements=>elements.map(e=>e.value))
 assert.equal(options.length,32)
 const select=page.locator('#choose'),canvas=page.locator('#canvas'),slider=page.locator('#split')
 for(const item of options){
   await select.selectOption(item)
   const details=await page.evaluate(async()=>{
     const pair=Array.from(document.querySelectorAll('#canvas img'))
     await Promise.all(pair.map(i=>i.decode()))
     const [a,b]=pair
     const e=document.querySelector('#source')
     return {shot:a.src.split('/').pop(),left:b.src.split('/').pop(),ref:e.hidden?null:e.hash.slice(1),
       dims:[a.naturalWidth,a.naturalHeight],second:[b.naturalWidth,b.naturalHeight],ratio:document.querySelector('#canvas').offsetWidth/document.querySelector('#canvas').offsetHeight}
   })
   assert.equal(details.shot,item+'.jpg')
   assert.equal(details.left,item+'.jpg')
   assert.deepEqual(details.dims,details.second)
   assert(Math.abs(details.ratio-details.dims[0]/details.dims[1])<.01)
   if(details.ref)assert(ref.includes('id="'+details.ref+'"'))
   if(['refGate','matched-001','refBull','refSign','test-apron'].includes(item)){
     await canvas.screenshot({path:'qa/split-'+item+'.jpg',quality:95})
   }
   images.push(details)
 }
 await page.locator('#next').click()
 assert.equal(await select.inputValue(),'refGate')
 await page.screenshot({path:'qa/changes.jpg',quality:92})
 const rect=await slider.boundingBox()
 for(const x of [.12,.77]){
    await page.mouse.click(rect.x+x*rect.width,rect.y+.4*rect.height)
    assert(Math.abs(Number(await slider.inputValue())-100*x)<2)
 }
 for(const v of ['100','0','50']){
    await page.locator('[data-v="'+v+'"]').click()
    assert.equal(await slider.inputValue(),v)
 }
 await page.locator('#wheel').evaluate(async e=>await Promise.all([...e.querySelectorAll('img')].map(i=>i.decode())))
 await page.locator('#wheel').screenshot({path:'qa/split-wheel.jpg',quality:96})
 await page.setViewportSize({width:390,height:844})
 await page.goto(root+'changes.html#test-apron')
 assert.equal(await select.inputValue(),'test-apron')
 assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await page.screenshot({path:'qa/narrow-changes.jpg',quality:91})
 await page.setViewportSize({width:1650,height:1170})
 await page.evaluate(async()=>{
   // Display both entire browser captures, in addition to the wipe view.
   const board=document.createElement('div')
   board.id='board'
   board.style.cssText='display:grid;grid-template-columns:1fr 1fr;background:#f4f3ee;gap:9px 12px;padding:12px 18px 18px;font-size:21px'
   for(const title of ['优化前','优化后']){
     const t=document.createElement('span');t.textContent=title
     t.style.cssText='font-size:22px;font-weight:550;letter-spacing:.1em'
     board.appendChild(t)
   }
   document.body.append(board)
   for(const shot of ['refGate','test-apron'])for(const dir of ['before','shots']){
     const img=new Image()
     img.style.cssText='display:block;width:100%'
     img.src=dir+'/'+shot+'.jpg'
     board.appendChild(img);await img.decode()
   }
 })
 await page.locator('#board').screenshot({path:'qa/split-board.jpg',quality:96})
 assert.deepEqual(broken,[])
 console.log(images.length,'pairs,',images.filter(v=>v.ref).length,'photo anchors, desktop + phone + slider passed')
}finally{
 await writeFile('qa/changes.json',JSON.stringify({images,broken},null,2))
 await browser.close()
}
