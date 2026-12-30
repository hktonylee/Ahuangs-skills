// node src/motion-check.js
// Runs the same geometric colliders as the application in an isolated browser.
// Simulated frame time is fixed for repeatable measurements of speed and drift.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
const fixture=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {buildLandscape} from './src/landscape.js'
import {buildArchitecture} from './src/architecture.js'
import {buildTraffic} from './src/traffic.js'
import {life} from './src/life.js'
import {buildPeople} from './src/people.js'
import {createMotion} from './src/motion.js'
import {createNav} from './src/motion-nav.js'
import {makeContext} from './src/context.js'
import {palette} from './src/materials.js'
import {tourDuration,tourPose} from './src/motion-tour.js'
import {buildings} from './src/layout.js'
const camera=new T.PerspectiveCamera(44,1.6,.05,4000),scene=new T.Scene()
const canvas=document.querySelector('canvas')
const ctx=makeContext({domElement:canvas},scene,camera,palette({samples:{value:{}}}))
for(const key of ['water','box','beam','cyl','ball','instance','add','tick'])ctx[key]=()=>{}
buildLandscape(ctx)
buildArchitecture(ctx)
life(ctx)
const tasks=[]
ctx.add=m=>scene.add(m)
ctx.tick=f=>tasks.push(f)
ctx.mat=()=>new T.MeshStandardMaterial()
const crowd=buildPeople(ctx)
const traffic=buildTraffic(ctx)
const nav=createNav(ctx)
const motion=createMotion(ctx)
const advance=seconds=>{for(let i=0;i<seconds*60;i++)motion.update(1/60);return state()}
const state=()=>({eye:camera.position.toArray(),mode:motion.mode,feet:motion.feet,moving:motion.moving})
const project=([x,y,z])=>{const p=new T.Vector3(x,y,z).project(camera);return [(p.x+1)*640,(1-p.y)*400]}
const paths={
 stairs:[[33,196.8,0],[33,132,4.8],[16,132,4.8],[16,48,4.8]],
 library:[[16,48,4.8],[-13,48,4.8],[-13,25,4.8],[16,25,4.8]],
 walkways:[[16,25,4.8],[16,-107,4.8],[16,-150,7.2],[16,-220,4.8],[-27,-220,4.8]],
 gallery:[[16,59.46,4.8],[-62.55,59.46,4.8],[-62.55,31,4.8]],
 museum:[[97,171,0],[121,171,.555]],
 east:[[135,-11.75,0],[212,-11.75,0]],
 island:[[137.21,3.96,0],[143.84,21.7,0]],
 return:[[110.5,146,0],[110.5,121.7,4.8],[82.5,121.7,4.8]],
}
function inspect(x,z,y) {
 return ctx.obstacles.filter(p=>{
   const c=Math.cos(p.ry),s=Math.sin(p.ry)
   return p.bottom<y+1.78&&p.top>y+.01 && Math.abs((x-p.x)*c-(z-p.z)*s)<p.w/2+.4 && Math.abs((x-p.x)*s+(z-p.z)*c)<p.d/2+.4
 })
}
function route(path){
 const [X,Z,Y]=path[0],b={x:X,z:Z,y:Y,vy:0}
 let error=0
 for(let i=1;i<path.length;i++){
  const [x,z,y]=path[i],[u,v]=path[i-1],n=Math.ceil(Math.hypot(x-u,z-v)/1.4*60)
  for(let k=1;k<=n;k++) {
   nav.move(b,(x-u)/n,(z-v)/n,1/60)
   error=Math.max(error,Math.hypot(b.x-u-(x-u)*k/n,b.z-v-(z-v)*k/n))
   if(error>.4)return {segment:i,position:b,error,hits:inspect(b.x,b.z,b.y).slice(0,4)}
  }
  if(Math.abs(b.y-y)>.03)return {segment:i,position:b,error,expectedY:y}
 }
 return {pass:true,drift:error}
}
function audit(){
 const t0=performance.now(),results=Object.fromEntries(Object.entries(paths).map(([name,p])=>[name,route(p)]))
 let clearance=10000
 for(let t=0;t<=tourDuration;t+=.05){
   const {x,y,z}=tourPose(t)
   for (const b of buildings) clearance=Math.min(clearance,Math.hypot(Math.max(0,Math.abs(b.x-x)-b.w/2),Math.max(0,Math.abs(b.z-z)-b.d/2),Math.max(0,y-b.h)))
 }
 return {results,ms:performance.now()-t0,clearance,crowd,traffic,obstacles:ctx.obstacles.length,floors:ctx.floors.length,ramps:ctx.ramps.length}
}
let renderer
function draw(eye,target,t=0) {
 if(!renderer) {
  renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(1280,800);renderer.shadowMap.enabled=true
  scene.background=new T.Color(0xb9cbd9)
  scene.add(new T.HemisphereLight(0xd0ecff,0xe9cda4,1.71))
  const key=new T.DirectionalLight(0xffe4c8,3.2)
  key.position.set(25,32,12);key.castShadow=true;key.shadow.mapSize.set(1536,1536)
  scene.add(key,key.target)
  const ground=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.MeshStandardMaterial({color:0x9f9789}))
  ground.rotation.x=-Math.PI/2;ground.position.y=-.018;ground.receiveShadow=true
  scene.add(ground)
  window.key=key
 }
 const sun=window.key
 sun.target.position.fromArray(target)
 sun.position.set(target[0]+25,32,target[2]+12)
 motion.teleport('drone',eye,target,39)
 const start=performance.now()
 for(const f of tasks)f(.016,t,0,camera)
 const ms=performance.now()-start
 renderer.render(scene,camera)
 return {ms,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}
}
Object.assign(window,{ctx,nav,motion,advance,state,audit,route,inspect,draw,project})
`},bundle:true,write:false,loader:{'.gz':'binary','.jpg':'binary','.svg':'text','.webp':'dataurl','.png':'dataurl'}})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
try {
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 page.on('pageerror',e=>console.error(e))
 page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
 await page.setContent('<body style="margin:0"><canvas width=1280 height=800></canvas>')
 await page.addScriptTag({content:fixture.outputFiles[0].text})
 const report=await page.evaluate(()=>window.audit())
 const step=seconds=>page.evaluate(s=>window.advance(s),seconds)
 const entrance=await page.evaluate(()=>window.project([33,0,196.8]))
 await page.mouse.dblclick(...entrance)
 report.landing=await step(4)
 await page.keyboard.down('w')
 report.walk=await step(1.5)
 await page.keyboard.up('w')
 report.stop=await step(1.5)
 await page.keyboard.press('f')
 report.lift=await step(2.5)
 await page.evaluate(()=>window.motion.seekTour(27))
 await page.keyboard.down('d')
 report.override=await step(1)
 await page.keyboard.up('d')
 await page.evaluate(()=>window.motion.home(true))
 const gallery=await page.evaluate(()=>window.project([152,25,171]))
 await page.mouse.click(...gallery)
 await page.waitForTimeout(350)
 report.focus=await step(2)
 await page.evaluate(()=>window.motion.setMode('walk'))
 report.entrance=await step(4.5)
 await page.keyboard.down('w')
 report.climb=await step(45)
 await page.keyboard.up('w')
 await step(1)
 if(process.argv.includes('--photos')){
  await mkdir('/tmp/gafa-motion',{recursive:true})
  report.samples=[]
  for(const [name,eye,target,t] of [
   ['bridge',[-33,86,193],[-329,24,490],5],['road',[-282,36,4],[-308,24,74],6],
   ['curve',[108,165,96],[-463,30,-410],5],['crossing',[28,2.3,201],[1,1.5,211],1],
   ['talk',[31,1.57,178],[28,.99,175],1.2],['back',[25,.94,173.7],[28,1.1,175],1.4],
   ['racks',[107,1.63,197],[103,1,193],2.3],['ride',[129,1.47,-18],[133,1,-13],0],
  ]) {
   report.samples.push(await page.evaluate(args=>window.draw(...args),[eye,target,t]))
   await page.screenshot({path:'/tmp/gafa-motion/'+name+'.jpg',quality:94})
  }
 }
 console.log(JSON.stringify(report,null,2))
 if(Object.values(report.results).some(r=>!r.pass) || report.clearance<2 || report.landing.mode!=='walk' ||
  Math.abs(report.stop.eye[2]-report.landing.eye[2])<.5 || report.lift.mode!=='drone' || report.lift.eye[1]<17 ||
  report.override.mode!=='drone' || report.focus.eye[1]>150 || Math.abs(report.climb.feet.y-4.8)>.02) process.exitCode=1
}finally{await browser.close()}
