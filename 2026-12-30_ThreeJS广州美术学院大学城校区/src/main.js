import * as T from 'three'
import {nearGround} from './groundLight.js'
import {fields,palette} from './materials.js'
import {makeContext} from './context.js'
import {atmosphere} from './atmosphere.js'
import {waters} from './water.js'
import {windowProbes} from './reflections.js'
import {lens} from './lens.js'
import {buildLandscape} from './landscape.js'
import {buildArchitecture} from './architecture.js'
import {buildPeople} from './people.js'
import {createMotion} from './motion.js'
import {controls} from './ui.js'
import {surroundings} from './city.js'
import {buildTraffic} from './traffic.js'
import {life} from './life.js'

const query=new URLSearchParams(location.search)
const loading=document.querySelector('#loading')
window.addEventListener('unhandledrejection',e=>{console.error(e.reason?.stack||e.reason);loading.innerText='加载失败  '+e.reason?.message})
async function main(){
 const start=performance.now()
 const canvas=document.querySelector('#view')
 canvas.addEventListener('webglcontextcreationerror',()=>{
   loading.innerText='无法启动 WebGL 2，请使用开启硬件加速的浏览器'
 })
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,innerWidth/innerHeight,.1,5500)
 const uniforms=await fields(),materials=palette(uniforms)
 const ctx=makeContext(renderer,scene,camera,materials)
 const sun=atmosphere(ctx,uniforms),lake=waters(ctx,uniforms),glass=windowProbes(ctx)
 buildLandscape(ctx)
 buildArchitecture(ctx)
 surroundings(ctx)
 life(ctx)
 const population={...buildPeople(ctx),...buildTraffic(ctx),...scene.userData.planting}
 uniforms.gFoot.value=nearGround(ctx)
 const stats=ctx.finish()
 const motion=createMotion(ctx),film=lens(ctx,sun)
 let quality=T.MathUtils.clamp(Number(query.get('scale'))||1,.45,1.35), locked=query.has('scale')
 let night=Number(query.has('blue')),goal=night
 const api={ctx,motion,stats,population,sun,film,frame:0,fps:0,ready:false,paused:false,
   setNight(value,instant=false){goal=value?1:0;if(instant)night=goal},
   get night(){return night},get targetNight(){return goal},get quality(){return quality},
   setQuality(value){quality=value;locked=true;film.resize(quality)},
   shoot(mode,eye,look,fov){motion.teleport(mode,eye,look,fov);draw(.03)},
   sample(t){motion.seekTour(t);draw(0)},draw}
 const ui=controls(api)
 const resize=()=>film.resize(quality)
 window.addEventListener('resize',resize)
 resize()
 // Re-open a comparison plate at its camera pose and take over immediately.
 const view=(query.get('view')||'').split(',').map(Number)
 if(view.length===7&&view.every(v=>Number.isFinite(v)&&Math.abs(v)<=1600)&&view[1]>=.85&&view[6]>=18&&view[6]<=85){
   motion.teleport('drone',view.slice(0,3),view.slice(3,6),view[6])
 }
 if(query.has('tour'))motion.seekTour(Number(query.get('tour'))||0)
 if(query.has('walk'))motion.setMode('walk')
 let time=0,last=0,since=0,frames=0
 function draw(dt){
   time+=dt
   motion.update(dt)
   const h=camera.position.y
   // Preserve early depth rejection. Move the near plane out progressively on ascent.
   camera.near=Math.min(26,Math.max(.215,(h-5)*.039,(h-39)*.09))
   camera.updateProjectionMatrix()
   night=T.MathUtils.damp(night,goal,1.63,dt)
   if(Math.abs(night-goal)<.002)night=goal
   materials.light(night)
   sun.update(time,night,quality)
   ctx.update(dt,time,night,Math.min(1,quality+.12))
   lake.reflect(time,night,quality)
   glass.update(night)
   api.render=film.render(dt,time,night,motion.mode==='walk')
   ui.update(time)
   api.frame++
 }
 function render(now){
   const dt=last?Math.min(.12,(now-last)*.001):.016
   last=now
   if(!api.paused&&!document.hidden){
     draw(dt)
     if(now-since>1800){
       api.fps=1000*frames/(now-since)
       if(!locked&&api.frame>32){
         let to=quality
         if(api.fps<28&&quality>.64)to=Math.max(.63,quality-.105)
         if(api.fps>49&&quality<1)to=Math.min(1,quality+.0525)
         if(Math.abs(to-quality)>.01){quality=to;resize()}
       }
       since=now;frames=0
     }
     frames++
   }
   requestAnimationFrame(render)
 }
 draw(0)
 window.campus=api
 api.ready=true;api.initMS=performance.now()-start
 console.info('GAFA',JSON.stringify({...stats,ms:api.initMS,view:api.render}))
 requestAnimationFrame(()=>{
   loading.style.opacity=0
   setTimeout(()=>loading.remove(),560)
   since=performance.now()
   requestAnimationFrame(render)
 })
}
main()
