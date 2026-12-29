import {open,poses} from './preview.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const cameras=JSON.parse(await readFile('qa/cameras.json','utf8'))
const saved={},trace={}
const target=process.env.PLATE_OUT||'shots', subset=process.argv.slice(2)
const ratio=Number(process.env.PLATE_SCALE||1)
const record=process.env.PLATE_LOG||'qa/poses-after.json'
process.env.PLATE_FREEZE='true'
const {browser,page,errors,external}=await open(1700,1062)
try{
 await mkdir(target,{recursive:true})
 await page.evaluate(()=>{campus.paused=true})
 await page.addStyleTag({content:'main,#pins{display:none!important}'})
 const shots=[
  ...Object.entries(cameras).map(([key,{camera}])=>['matched-'+key,camera,1824,1026]),
  ['refGate',[[126,23,182],[40,12,125],43],1696,1040],
  ['refMuseum',poses.refMuseum,1700,1027],
  ['refBull',[[48.4,5.94,146.7],[54,7.18,140],37.9],1560,1040],
  ['refSign',poses.refSign,1728,972],
  ['refIsland',poses.refIsland],
  ['refField',poses.refField,1620,1080],
  ['refLake',poses.pano1,1824,640],
  ['refDorm',poses.refDorm,1824,671],
  ['refPass',poses.refPass],['refWest',poses.refWest],['refLight',poses.refLight],
  ['blue-refLight',poses.refLight],['blue-museum',poses.refMuseum],['blue-island',poses.refIsland],
  ['grove',poses.lawn],['canopy',poses.bough],['hill',poses.hi2],
  ['lake',poses.bird],['blue-lake',poses.bird],['terrace',poses.deck],
  ['gallery',32],['blue-gallery',32],['blue-aerial',19],['aerial',19],['courtyard',poses.under],
  ['campus','home',1920,1200],['dusk','home',1920,1200]
 ]
 for(const [id,pose,width=1700,height=1062] of shots){
   if(subset.length&&!subset.includes(id))continue
   const blue=id.startsWith('blue-')||id==='dusk'
   await page.setViewportSize({width:Math.floor(width*ratio),height:Math.floor(height*ratio)})
   trace[id]=await page.evaluate(([p,b])=>{
     const a=campus
     a.setQuality(1)
     a.setNight(b,true)
     if(p==='home')a.motion.home(true)
     else if(typeof p==='number')a.motion.seekTour(p)
     else a.motion.teleport('drone',...p)
     a.draw(3)
     if(typeof p==='number')a.motion.seekTour(p)
     a.draw(0)
     for(let j=0;j<12;j++)a.draw(0)
     const c=a.ctx.camera
     return {position:c.position.toArray(),rotation:c.quaternion.toArray(),fov:c.fov,viewport:[innerWidth,innerHeight],aspect:c.aspect,blue:a.night,frame:a.frame,gl:a.ctx.renderer.getContext().getError()}
   },[pose,blue])
   await page.waitForTimeout(132)
   await page.screenshot({path:target+'/'+id+'.jpg',quality:95})
   const args=typeof pose==='number'?['tour='+pose]:Array.isArray(pose)?['view='+pose.flat().join(',')]:[]
   if(blue)args.push('blue')
   saved[id]='index.html'+(args.length?'?'+args.join('&'):'')
   console.log(id)
 }
 if(target==='shots'&&!subset.length)await writeFile('qa/plates.json',JSON.stringify(saved,null,2))
 await writeFile(record,JSON.stringify(trace,null,2))
 if(target==='shots'&&!subset.length){
   const before=JSON.parse(await readFile('qa/poses-before.json','utf8'))
   assert.deepEqual(trace,before)
   console.log('Matched lens, transform, animation frame, time of day and viewport for all',shots.length,'views.')
 }
 for(const r of Object.values(trace))assert.equal(r.gl,0)
 assert.deepEqual(errors,[]);assert.deepEqual(external,[])
}finally{await browser.close()}

