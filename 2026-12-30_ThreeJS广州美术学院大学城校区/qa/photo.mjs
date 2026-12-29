// Offline 3:2 still capture in the original WebGL scene. No DOM compositing.
import {open} from './preview.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const [input='摄影集/机位.json',out='qa/lookdev/photo/full',width='3840',...only]=process.argv.slice(2)
const w=Number(width),h=w*2/3
assert(Number.isInteger(h))
const raw=JSON.parse(await readFile(resolve(input),'utf8'))
const shots=(raw.views||raw).filter(s=>!only.length||only.includes(s.id)).sort((a,b)=>a.time-b.time)
await mkdir(out,{recursive:true})
process.env.PLATE_FREEZE='1'
const vw=Math.min(1800,w)
const {page,browser,errors,external}=await open(vw,vw/3*2)
const records=[]
try{
 await page.evaluate(k=>{campus.paused=true;campus.setQuality(k)},w/vw)
 let last=0
 for(const s of shots){
   const {id,view,night,time}=s
   const delta=time-last;last=time
   assert(delta>0)
   const {bytes,...r}=await page.evaluate(({view,night,delta,hi})=>{
     const a=campus,c=a.ctx.camera,r=a.ctx.renderer
     const [x,y,z,tx,ty,tz,fov]=view
     a.motion.teleport('drone',[x,y,z],[tx,ty,tz],fov)
     if(night===0||night===1){
       a.setNight(night,true);a.draw(delta)
     }else{
       const dt=-Math.log(1-night)/1.63
       if(delta<=dt)throw new Error('Increase time between exposures')
       a.setNight(0,true);a.draw(delta-dt);a.setNight(1);a.draw(dt)
     }
     a.draw(0)
     const gl=r.getContext()
     return {eye:c.position.toArray(),fov:c.fov,rotation:c.quaternion.toArray(),night:a.night,
       w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,samples:a.film.msaa,err:gl.getError(),
       bytes:r.domElement.toDataURL('image/jpeg',hi?.98:.92).split(',')[1]}
   },{view,night,delta,hi:w>1600})
   assert.equal(r.err,0)
   assert.equal(r.w,w);assert.equal(r.h,h)
   assert.deepEqual(r.eye,view.slice(0,3));assert(Math.abs(r.fov-view[6])<.001)
   assert(Math.abs(r.night-night)<.002)
   const jpg=Buffer.from(bytes,'base64')
   assert(jpg.length>w*5)
   await writeFile(join(out,(s.file||id+'.jpg')),jpg)
   console.log(id,r.w,r.h,Math.round(jpg.length/1024)+' KB')
   records.push({id,time,...r})
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[])
 await writeFile(join(out,'capture.json'),JSON.stringify(records,null,2))
}finally{await browser.close()}
