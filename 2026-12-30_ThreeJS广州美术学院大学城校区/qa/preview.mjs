import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
export const open=async(width=1440,height=900,query='?scale=1')=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 const errors=[],external=[]
 const page=await browser.newPage({viewport:{width,height},offline:true})
 page.on('pageerror',e=>errors.push(String(e.stack)))
 page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())})
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text())})
 page.on('console',m=>console.log(m.type(),m.text().slice(0,2500)))
 // Captures from different builds start at animation time zero.
 if(process.env.PLATE_FREEZE)await page.addInitScript(()=>{
   let current
   Object.defineProperty(window,'campus',{configurable:true,get:()=>current,set(app){current=app;app.paused=true}})
 })
 await page.goto(pathToFileURL(resolve(process.env.PLATE_INDEX||'index.html')).href+query,{waitUntil:'load'})
 await page.waitForFunction(()=>window.campus?.ready,null,{timeout:90000})
 await page.waitForTimeout(1040)
 return {browser,page,errors,external}
}
export const poses={
 refSign:[[22.8,1.1,194.33],[23.67,2.42,181],39],
 pano1:[[142,19,144],[77,15,-1],51],
 pano2:[[131,19,144],[89,15,-1],49],
 pano3:[[122.8,19,136],[84,16,-1],52],
 pano4:[[125.7,21,146.3],[89,18,-1],45],
 pano5:[[142,17.2,151],[95,15,-1],47],
 pano6:[[130,19,157],[96,16,-1],42],
 refShore:[[155,20,140],[84,12,30],32],
 refAir:[[345,149,304],[48,14,-8],37],
 refHigh:[[360,194,347],[38,15,-5],38],
 refHome:[[419,233,305],[51,5,6],38],
 refMid:[[360,226,358],[39,11,-6],38],
 refWest:[[-62.36,6.45,42],[-127,3,5],74],
 refPass:[[16,8.85,-148],[16,7.32,-220],68],
 refLight:[[76,7.1,135],[33,9,122],54],
 gate:[[116,21,181],[34,14,130],46],
 refGate:[[119,19.7,166],[41,12,125.6],45],
 refBridge:[[15,68,-306],[16,25,-72],36],
 refNorth:[[-7,136,-582],[5,21,-137],41],
 refFly:[[302,104,224],[41,30,7],47],
 refSouth:[[18,91,370],[15,31,77],40],
 refMuseum:[[83,1.65,171],[123,8.85,171],35],
 refBull:[[47.1,5.78,146.6],[54,7.32,140],38],
 refLake:[[119,19.3,141],[103.8,15.7,64],32],
 refDorm:[[-7,52,-95],[-4,14,-231],29],
 refIsland:[[137,2.4,79],[150,3.46,37],28],
 refField:[[-124,22,-78],[-122,5.7,24],53],
 under:[[39,6.45,111],[55,9,169],63],
 westSun:[[115,4,42],[18,22,79],59],
 bough:[[49,1.65,177],[23,5,166],68],
 lawn:[[89,1.65,76],[108,7,95],67],
 sign:[[24,1.65,194],[24,1.7,180],48],
 start:[[33,1.65,196.8],[33,6,151],68],
 museum:[[82,1.65,171],[123,8.5,171],38],
 lake:[[185,22,123],[-10,13,20],30],
 gym:[[10,30,-126],[-20,13,-272],30],
 field:[[-123,24,-74],[-123,4,21],50],
 entrance:[[61,6.45,143],[58,10,120],66],
 east:[[199,1.65,-15],[136,5,60],52],
 forest:[[96,1.65,21],[116,4,72],68],
 gallery:[[77,14,79],[13,14,77],64],
 bull:[[48.4,6.15,147.8],[54,6.49,140],31],
 deck:[[69,8.4,179],[38,13,135],48],
 bird:[[106.8,1.65,41.8],[119,0,52],44],
 island:[[137,3.5,74],[149,3.5,36],31],
 hi1:[[443,194,290],[42,8,-20],39],
 hi2:[[401,135,286],[43,19,5],40],
 hi3:[[515,179,244],[54,34,-8],35],
 hi4:[[466,154,223],[40,32,-9],37],
 hi5:[[442,190,240],[35,5,-8],39],
 hi6:[[343,156,358],[26,24,0],41],
 flight:[[352,139,188],[42,4,15],42],
 west:[[34,14,142],[123,10,159],51],
 arch:[[36,6.45,136],[120,8.5,164],58],
 sky:[[144,2,118],[72,16,116],67],
 sunset:[[109,2,48],[81,15,64],72],
 dorm:[[-8,8,-170],[-55,15,-259],48],
 top:[[0,889,-120],[0,0,-120.1],48]
}
if(resolve(process.argv[1])===resolve('qa/preview.mjs')){
 const args=process.argv.slice(2)
 const folder=process.env.OUT||'shots'
 await mkdir(folder,{recursive:true})
 const {browser,page}=await open(+process.env.W||1440,+process.env.H||900,process.env.Q||'?scale=1')
 try{
  if(!process.env.UI)await page.addStyleTag({content:'main,#pins{display:none!important}'})
  const snaps=args.length?args:['home','gate','museum','field','start','lake','forest','entrance','sky','east','flight','gym']
  await page.evaluate(()=>{campus.paused=true})
  for(let tag of snaps){
    const name=tag.replace('blue-','')
    const data=await page.evaluate(([pose,name,blue])=>{
      const a=campus
      a.setNight(blue,true)
      if(name==='home')a.motion.home(true)
      else if(pose)a.motion.teleport('drone',...pose)
      else a.motion.seekTour(+name)
      a.draw(name==='home'||pose?3:.001)
      for(let i=0;i<9;i++)a.draw(0)
      return {r:a.render,eye:a.ctx.camera.position.toArray()}
    },[poses[name],name,tag.startsWith('blue-')])
    console.log(tag,JSON.stringify(data))
    await page.waitForTimeout(320)
    await page.screenshot({path:folder+'/'+tag+'.jpg',quality:94})
  }
 } finally{await browser.close()}
}
