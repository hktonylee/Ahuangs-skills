import {open} from './preview.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const shots='shots'
await mkdir(shots,{recursive:true})
const {browser,page,errors,external}=await open(1440,900,'?test')
const report={version:browser.version(),viewport:[1440,900],tests:{},errors,external}
const state=()=>page.evaluate(()=>{
 const a=campus,c=a.ctx.camera,m=a.motion
 return {mode:m.mode,eye:c.position.toArray(),feet:m.feet,look:c.rotation.toArray().slice(0,3),transition:m.transitioning,t:m.tourTime,night:a.night,frame:a.frame}
})
const wait=ms=>page.waitForTimeout(ms)
const key=k=>page.keyboard.press(k)
const screen=async name=>{await page.screenshot({path:shots+'/'+name+'.jpg',quality:95})}
const finish=mode=>page.waitForFunction(name=>campus.motion.mode===name&&!campus.motion.transitioning,mode,{timeout:18000})
const point=p=>page.evaluate(p=>{
 const cam=campus.ctx.camera
 const v=cam.position.clone().fromArray(p).project(cam)
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
},p)
const save=async name=>{
 const data=report.tests[name]=await state()
 console.log(name,data.mode,data.eye.map(n=>n.toFixed(1)))
 return data
}
const drag=async(button='left')=>{
 await page.mouse.move(753,421)
 await page.mouse.down({button})
 await page.mouse.move(816,439,{steps:9})
 await page.mouse.up({button});await wait(410)
}
const measure=async name=>{
 const r=await page.evaluate(()=>new Promise(resolve=>{
   let frames=[],first,last,steps=0
   const a=campus
   function collect(now){
     if(!first){first=last=now;requestAnimationFrame(collect);return}
     steps++
     frames.push(now-last);last=now
     if(now-first<2450){requestAnimationFrame(collect);return}
     frames.sort((a,b)=>a-b)
     const gl=a.ctx.renderer.getContext()
     resolve({frames:steps,ms:now-first,fps:+(1000*steps/(now-first)).toFixed(1),
       p95MS:+frames[Math.floor(.95*steps)].toFixed(1),resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],
       calls:a.render.calls,triangles:a.render.triangles})
   }
   requestAnimationFrame(collect)
 }))
 report.perf[name]=r;console.log(name,r)
}
try{
 report.perf={}
 report.build=await page.evaluate(()=>{
   const a=campus,gl=a.ctx.renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
   return {renderer:info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL),initMS:a.initMS,msaa:a.film.msaa,stats:a.stats,population:a.population}
 })
 await wait(545)
 const initial=await save('home')
 assert.equal(initial.mode,'orbit')
 await screen('overview')
 await measure('overview')
 await key('l');await wait(260)
 report.labels=await page.locator('#pins div:visible').count()
 assert(report.labels>=6)
 await screen('labels');await key('l')
 await key('/');await wait(185);assert(await page.locator('aside').isVisible())
 await key('Escape');await key('v');await finish('orbit')
 assert(Math.abs((await save('top')).look[0]+Math.PI/2)<.002)
 await screen('top')
 await key('h');await finish('orbit')
 await drag()
 const rotated=await save('rotate')
 assert(Math.abs(initial.look[1]-rotated.look[1])>.05)
 await drag('right')
 const panned=await save('pan')
 assert(Math.abs(rotated.eye[0]-panned.eye[0])>1)
 await page.mouse.wheel(0,-240);await wait(615)
 assert((await save('zoom')).eye[1]<panned.eye[1]-2)
 await key('h');await finish('orbit')
 await page.mouse.click(...await point([152,15,171]));await wait(400);await finish('orbit')
 assert((await save('focus')).eye[1]<140)
 await screen('focus')
 await key('h');await finish('orbit')
 await page.mouse.dblclick(...await point([33,0,196.8]));await finish('walk')
 const landed=await save('landed')
 assert(Math.abs(landed.eye[1]-1.65)<.12)
 await screen('landing')
 await page.keyboard.down('w');await wait(1480);await page.keyboard.up('w');await wait(330)
 const walk=await save('walk')
 assert(Math.hypot(walk.eye[0]-landed.eye[0],walk.eye[2]-landed.eye[2])>1.2)
 await drag();assert(Math.abs((await save('look')).look[1]-walk.look[1])>.05)
 await key('f');await finish('drone')
 assert((await save('lift')).eye[1]>22)
 await page.keyboard.down('e');await wait(950);await page.keyboard.up('e')
 const raised=await save('rise');assert(raised.eye[1]>31)
 await page.keyboard.down('q');await wait(1210);await page.keyboard.up('q')
 assert((await save('lower')).eye[1]<raised.eye[1]-2)
 await key('t');await finish('tour');await wait(450);await screen('river')
 await measure('tour')
 const flying=await save('tour')
 assert(flying.t>1)
 await page.keyboard.down('d');await wait(870);await page.keyboard.up('d')
 assert.equal((await save('override')).mode,'drone')
 await key('3');await finish('walk');await wait(500)
 await screen('plaza')
 await page.keyboard.down('w');await measure('walking')
 await page.keyboard.down('Shift')
 await page.waitForFunction(()=>campus.motion.feet.z<135.2,null,{timeout:40000})
 await page.keyboard.up('w');await page.keyboard.up('Shift');await wait(520)
 const climb=await save('climb')
 assert(Math.abs(climb.feet.y-4.8)<.04)
 await screen('climb')
 await key('n');await page.waitForFunction(()=>campus.night===1);await wait(920)
 assert.equal(await page.locator('#sky').textContent(),'蓝色时刻')
 await save('night');await screen('blue-walk')
 await key('h');await finish('orbit');await wait(550);await screen('twilight')
 await key('i');await wait(540);assert.equal(await page.locator('main').evaluate(e=>getComputedStyle(e).opacity),'0')
 await key('i');await key('n')
 await page.waitForFunction(()=>campus.night===0)
 assert.equal(await page.evaluate(()=>campus.ctx.renderer.getContext().getError()),0)
 if(process.argv.includes('--tour')){
   await key('t');await finish('tour')
   const flightStart=await page.evaluate(()=>[performance.now(),campus.frame])
   for(const t of [12,19,32,46,58,70,83,97,111]){
     await page.waitForFunction(t=>campus.motion.tourTime>=t,t,{timeout:30000})
     await screen('air-'+t);await save('t'+t)
   }
   await finish('drone')
   assert.equal((await save('end')).t,114)
   const [ms,frames]=await page.evaluate(([ms,n])=>[performance.now()-ms,campus.frame-n],flightStart)
   report.fullTour={ms,frames,fps:+(1000*frames/ms).toFixed(1)}
   console.log('Complete tour',report.fullTour)
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[])
 report.passed=true
} finally {
 await writeFile('qa/browser.json',JSON.stringify(report,null,2))
 await browser.close()
}
console.log('All browser checks passed')
