import * as THREE from 'three'
import { buildings } from './layout.js'
import { createNav, EYE } from './motion-nav.js'
import { angles, shortest, tourDuration, tourPose } from './motion-tour.js'

// Edit these two shots to change the initial view and the pedestrian entrance.
export const HOME = { eye:[448,232,259], target:[65,4,10], fov:39 }
export const ENTRANCE = { eye:[33,1.65,196.8], target:[33,5.6,151] }
const WALK_FOV=68, DRONE_FOV=52
const {clamp,lerp}=THREE.MathUtils
const halfPi=Math.PI/2
const smooth=x=>x*x*x*(10+x*(-15+6*x))
const approach=(x,to,k)=>Math.abs(x-to)<1e-6?to:lerp(x,to,k)
const horizontal=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const moveKeys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])
const shapes=buildings.map(b=>({
  b, box:new THREE.Box3(new THREE.Vector3(b.x-b.w/2,0,b.z-b.d/2),new THREE.Vector3(b.x+b.w/2,b.h,b.z+b.d/2))
}))

function fromShot(eye,target,fov,prev=0) {
  const [x,y,z]=eye
  const [yaw,pitch]=angles(target[0]-x,target[1]-y,target[2]-z,prev)
  return {x,y,z,yaw,pitch,fov}
}
function orbitPose(o,fov) {
  const r=o.radius*Math.cos(o.pitch)
  return {x:o.x+r*Math.sin(o.yaw),y:o.y-o.radius*Math.sin(o.pitch),z:o.z+r*Math.cos(o.yaw),yaw:o.yaw,pitch:o.pitch,fov}
}
function orbitOf(p,radius) {
  const r=radius*Math.cos(p.pitch)
  return {x:p.x-r*Math.sin(p.yaw),y:p.y+radius*Math.sin(p.pitch),z:p.z-r*Math.cos(p.yaw),yaw:p.yaw,pitch:p.pitch,radius}
}

export function createMotion(ctx) {
  const {canvas,camera}=ctx, nav=createNav(ctx)
  const raycaster=new THREE.Raycaster(), uv=new THREE.Vector2(), hit=new THREE.Vector3()
  const keys=new Set(), pointers=new Map(), velocity=new THREE.Vector3()
  const body={x:0,y:0,z:0,vy:0}
  const signal=new AbortController()
  const listen=(target,type,fn,config={})=>target.addEventListener(type,fn,{...config,signal:signal.signal})
  let mode='orbit', flight=null, moving=false, time=0, roll=0
  let yaw=0,pitch=0,panYaw=0,panPitch=0,zoom=DRONE_FOV
  let orbit,goal,orbitFov=HOME.fov,manualFov=false
  let stride=0,bob=0,eyeBase=0,stickX=0,stickY=0
  let clickTimer,lastTap=null
  canvas.style.touchAction='none'

  function pose() {
    const {x,y,z}=camera.position
    return {x,y,z,yaw,pitch,fov:camera.fov}
  }
  function apply(p,bank=0) {
    yaw=p.yaw; pitch=p.pitch; roll=bank
    camera.position.set(p.x,p.y,p.z)
    camera.rotation.set(pitch,yaw,roll,'YXZ')
    if(Math.abs(camera.fov-p.fov)>.0001) {
      camera.fov=p.fov
      camera.updateProjectionMatrix()
    }
    camera.updateMatrixWorld()
  }
  function begin(next) {
    if(document.pointerLockElement===canvas && next!=='walk') document.exitPointerLock()
    clearTimeout(clickTimer)
    flight=null
    mode=next
    stickX=stickY=0
    velocity.set(0,0,0)
    panYaw=yaw; panPitch=pitch
    manualFov=false
    moving=true
  }
  // For landings beneath cantilevers (or F while walking below a slab), find
  // an open edge through which to pass instead of flying through the ceiling.
  function gate(p) {
    const feet=p.y-EYE
    const open=(x,z)=>nav.support(x,z,Infinity)<feet+.4 &&
      !buildings.some(b=>Math.abs(x-b.x)<b.w/2+.55 && Math.abs(z-b.z)<b.d/2+.55 && feet<b.h-.5)
    if(open(p.x,p.z)) return null
    const dirs=Array.from({length:16},(_,i)=>[Math.sin(i*Math.PI/8),Math.cos(i*Math.PI/8)])
    for(let d=.5;d<=36;d+=.5) for(let i=0;i<dirs.length;i++) {
      if(!dirs[i]) continue
      const x=p.x+d*dirs[i][0], z=p.z+d*dirs[i][1]
      if(!nav.clear(x,feet+1.26,z)) {dirs[i]=null; continue}
      if(open(x,z)) return {x,y:p.y+1.26,z}
    }
    return null
  }
  function travel(to,duration,lift=0,exit=null,entry=null) {
    const start=pose()
    to.yaw=shortest(yaw,to.yaw)
    panYaw=to.yaw; panPitch=to.pitch
    if(!duration) {apply(to); return}
    flight={start,to,duration,lift,exit,entry,t:0,bank:roll}
  }
  function tween(dt) {
    const f=flight, a=f.start,b=f.to
    const t=Math.min(1,(f.t+=dt)/f.duration)
    const k=smooth(t)
    const lo=f.exit ? .22 : 0, hi=f.entry ? .78 : 1
    const u=smooth(clamp((t-lo)/(hi-lo),0,1))
    const from=f.exit||a, to=f.entry||b
    let x=lerp(from.x,to.x,u), z=lerp(from.z,to.z,u)
    let y=lerp(from.y,to.y,u)+4*f.lift*u*(1-u)
    if(t<lo || t>hi) {
      const leaving=t<lo, edge=leaving?from:to, base=leaving?a:b
      const v=smooth(leaving?t/lo:(1-t)/(1-hi))
      x=lerp(base.x,edge.x,v); z=lerp(base.z,edge.z,v)
      y=lerp(base.y,edge.y,1-Math.pow(1-v,3))
    }
    apply({x,y,z,yaw:lerp(a.yaw,b.yaw,k),pitch:lerp(a.pitch,b.pitch,k),fov:lerp(a.fov,b.fov,k)},f.bank*(1-k))
    if(t===1) flight=null
  }
  function leaveGround() {
    return mode==='walk' && !flight ? gate(pose()) : null
  }
  function orbitTo(o,fov,duration) {
    const exit=leaveGround()
    begin('orbit')
    o.yaw=shortest(yaw,o.yaw)
    orbit={...o}; goal={...o}; orbitFov=fov
    const to=orbitPose(o,fov)
    const lift=camera.position.y<42 && to.y<54 && horizontal(to,camera.position)>38?32:0
    travel(to,duration,lift,exit)
  }
  function home(snap=false) {
    const p=fromShot(HOME.eye,HOME.target,HOME.fov)
    const o=orbitOf(p,new THREE.Vector3(...HOME.eye).distanceTo(new THREE.Vector3(...HOME.target)))
    // Tilt toward the north-south campus axis as the frame becomes vertical.
    const portrait=THREE.MathUtils.smoothstep(1-camera.aspect,.08,.49)
    const narrow=clamp(1.35/camera.aspect,1,3.25)
    if(portrait>0){
      o.pitch=lerp(o.pitch,-.82,portrait)
      o.yaw=lerp(o.yaw,.34,portrait)
      o.x=lerp(o.x,-6,portrait)
      o.z=lerp(o.z,-59,portrait)
    }
    o.radius*=Math.sqrt(narrow)
    const fov=2*Math.atan(Math.tan(HOME.fov*Math.PI/360)*Math.sqrt(narrow))*180/Math.PI
    orbitTo(o,fov,snap===true?0:1.65)
  }
  function top() {
    orbitTo({x:0,y:0,z:-120,radius:Math.max(885,570/camera.aspect),yaw:0,pitch:-halfPi},48,1.48)
  }
  function focus(x,y,z,distance=118) {
    const a=Math.atan2(camera.position.x-x,camera.position.z-z)
    orbitTo({x,y,z,radius:clamp(distance,12,1150),yaw:a,pitch:-clamp(-pitch,.43,.83)},42,1.25)
  }
  function resetOrbit() {
    const p=pose(), radius=clamp(p.y/Math.max(.08,-Math.sin(p.pitch)),14,1500)
    orbit=orbitOf(p,radius)
    orbitFov=p.fov; goal={...orbit}
    flight=null
  }
  function orbitMode() {
    if(mode==='orbit') return
    const p=pose(), r=clamp(p.y/Math.max(.09,-Math.sin(p.pitch)),46,1050)
    const o=orbitOf({...p,pitch:clamp(p.pitch,-halfPi,-.15)},r)
    o.y=clamp(o.y,1.5,18)
    o.x=clamp(o.x,-350,350); o.z=clamp(o.z,-550,350)
    o.pitch=clamp(o.pitch,-halfPi,-.46)
    orbitTo(o,44,1.25)
  }
  function drone(raise=false) {
    const exit=raise?leaveGround():null
    const start=pose(), free=mode==='tour' && !flight
    begin('drone')
    zoom=free?start.fov:DRONE_FOV
    if(free){
      const a=tourPose(time-.04), b=tourPose(time+.04)
      velocity.set(b.x-a.x,b.y-a.y,b.z-a.z).multiplyScalar(12.5)
    }
    if(raise) {
      const from=exit||start
      const height=Math.max(from.y+23,27)
      travel({...from,y:height,yaw,pitch:-.31,fov:zoom},exit?2.06:1.55,0,exit)
    }
  }
  function land(point,direction,tilt) {
    const exit=leaveGround()
    begin('walk')
    Object.assign(body,point,{vy:0})
    stride=bob=0; eyeBase=body.y
    const to={x:body.x,y:body.y+EYE,z:body.z,yaw:direction,pitch:tilt,fov:WALK_FOV}
    const dist=horizontal(camera.position,to)
    const entry=gate(to)
    const seconds=clamp(.9+Math.log1p(camera.position.distanceTo(to))*.31,1.1,3.2)
    const lift=dist>30 && camera.position.y<75?Math.min(64,dist*.45):0
    travel(to,seconds+(entry ? .42 : 0),lift,exit,entry)
  }
  function enter() {
    const p=fromShot(ENTRANCE.eye,ENTRANCE.target,WALK_FOV)
    const point=nav.spot(p.x,p.z,p.y-EYE,5)
    if(point) land(point,p.yaw,p.pitch)
  }
  function tour() {
    const exit=leaveGround()
    begin('tour'); time=0
    travel(tourPose(0),2.45,camera.position.y<97?72:0,exit)
  }
  function seekTour(t) {
    begin('tour')
    time=clamp(t,0,tourDuration)
    apply(tourPose(time))
  }
  function setMode(next) {
    if(next==='walk') enter()
    if(next==='drone') drone(mode==='walk')
    if(next==='orbit') orbitMode()
    if(next==='tour') tour()
  }
  function teleport(next,eye,target,fov) {
    begin(next)
    const p=fromShot(eye,target,fov??(next==='walk'?WALK_FOV:next==='orbit'?HOME.fov:DRONE_FOV))
    apply(p); panYaw=p.yaw; panPitch=p.pitch
    if(next==='orbit') {
      orbit=orbitOf(p,camera.position.distanceTo(new THREE.Vector3(...target)))
      orbitFov=p.fov; goal={...orbit}
    } else if(next==='walk') {
      Object.assign(body,{x:p.x,y:p.y-EYE,z:p.z,vy:0})
      stride=bob=0; eyeBase=body.y
    } else if(next==='drone') zoom=p.fov
    manualFov=fov!=null
    moving=false
  }

  // Input is accumulated at device event frequency. The simulated motion and
  // camera damping below use seconds to give the same response at 30/60/120 Hz.
  function ray(x,y) {
    const rect=canvas.getBoundingClientRect()
    uv.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2)
    camera.updateMatrixWorld()
    raycaster.setFromCamera(uv,camera)
    return raycaster.ray
  }
  function select(r) {
    let best=Infinity, picked
    for(const {b,box} of shapes) if(r.intersectBox(box,hit)) {
      const d=hit.distanceTo(r.origin)
      if(d<best) {best=d; picked=b}
    }
    if(!picked) return
    const {x,z,w,d,h}=picked
    const size=Math.max(h*2.8,Math.hypot(w,d)*1.22/Math.min(camera.aspect,1.95)+.38*Math.max(w,d))
    focus(x,h*.43,z,Math.max(size,58))
  }
  function descend(x,y) {
    clearTimeout(clickTimer)
    if(mode==='walk') return
    const p=nav.pick(ray(x,y))
    if(p) land(p,yaw,.035)
  }
  function pan(dx,dy) {
    const a=goal.yaw, k=2*Math.tan(orbitFov*Math.PI/360)*goal.radius/canvas.clientHeight
    const forward=dy/Math.max(.24,-Math.sin(goal.pitch))
    goal.x=clamp(goal.x-k*(dx*Math.cos(a)+forward*Math.sin(a)),-500,500)
    goal.z=clamp(goal.z+k*(dx*Math.sin(a)-forward*Math.cos(a)),-660,450)
  }
  function dolly(factor,x,y) {
    const radius=clamp(goal.radius*factor,4.5,1750)
    const r=ray(x,y)
    if(r.direction.y<-.16) {
      const d=(goal.y-r.origin.y)/r.direction.y, k=1-radius/goal.radius
      goal.x=clamp(goal.x+(r.origin.x+d*r.direction.x-orbit.x)*k,-500,500)
      goal.z=clamp(goal.z+(r.origin.z+d*r.direction.z-orbit.z)*k,-660,450)
    }
    goal.radius=radius
    if(goal.y-goal.radius*Math.sin(goal.pitch)<1.9) goal.y=1.9+goal.radius*Math.sin(goal.pitch)
  }
  function look(dx,dy) {
    if(mode==='tour') drone()
    const scale=.00255*camera.fov/55
    panYaw-=dx*scale
    panPitch=clamp(panPitch-dy*scale,-1.551,1.535)
  }
  function down(e) {
    if(document.pointerLockElement===canvas) return
    if(mode==='tour') drone()
    if(mode==='orbit' && flight) resetOrbit()
    canvas.setPointerCapture?.(e.pointerId)
    const x=e.clientX,y=e.clientY
    const touch=e.pointerType==='touch'
    pointers.set(e.pointerId,{x,y,sx:x,sy:y,button:e.button,drag:false,touch,
      stick:touch && mode!=='orbit' && x<canvas.clientWidth*.39})
  }
  function drag(e) {
    const p=pointers.get(e.pointerId)
    if(!p || document.pointerLockElement===canvas) return
    const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
    if(Math.hypot(x-p.sx,y-p.sy)>4) p.drag=true
    if(mode==='orbit') {
      if(pointers.size===2) {
        const q=[...pointers.values()].find(o=>o!==p)
        const d=Math.hypot(q.x-x,q.y-y)
        if(d>5) dolly(Math.hypot(q.x-p.x,q.y-p.y)/d,(x+q.x)/2,(y+q.y)/2)
        p.drag=q.drag=true; pan(dx*.5,dy*.5)
      } else if(p.button!==0 || e.shiftKey || e.ctrlKey || e.metaKey) pan(dx,dy)
      else {
        goal.yaw-=dx*.0054
        goal.pitch=clamp(goal.pitch-dy*.0054,-halfPi,-.057)
        if(goal.y-goal.radius*Math.sin(goal.pitch)<1.9) goal.y=1.9+goal.radius*Math.sin(goal.pitch)
      }
    } else if(p.stick) {
      stickX=clamp((x-p.sx)/52,-1,1)
      stickY=clamp((p.sy-y)/52,-1,1)
    } else look(dx,dy)
    p.x=x; p.y=y
  }
  function up(e) {
    const p=pointers.get(e.pointerId)
    if(!p) return
    pointers.delete(e.pointerId)
    if(p.stick) stickX=stickY=0
    if(e.type!=='pointerup' || p.drag || p.button!==0) return
    if(mode==='walk') {
      if(!p.touch && !flight) canvas.requestPointerLock?.()?.catch?.(()=>{})
      return
    }
    const t=performance.now()
    clearTimeout(clickTimer)
    if(p.touch && lastTap && t-lastTap.t<350 && Math.hypot(lastTap.x-p.x,lastTap.y-p.y)<24) {
      lastTap=null
      descend(p.x,p.y)
    } else {
      lastTap={t,x:p.x,y:p.y}
      if(mode==='orbit') {
        const r=ray(p.x,p.y).clone()
        clickTimer=setTimeout(()=>select(r),p.touch?355:295)
      }
    }
  }
  listen(canvas,'contextmenu',e=>e.preventDefault())
  listen(canvas,'pointerdown',down)
  listen(canvas,'pointermove',drag)
  listen(canvas,'pointerup',up)
  listen(canvas,'pointercancel',up)
  listen(canvas,'lostpointercapture',up)
  listen(canvas,'dblclick',e=>{e.preventDefault();descend(e.clientX,e.clientY)})
  listen(document,'mousemove',e=>{
    if(document.pointerLockElement===canvas && mode==='walk') look(e.movementX,e.movementY)
  })
  listen(canvas,'wheel',e=>{
    e.preventDefault()
    const delta=clamp(e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?380:1),-250,250)
    if(mode==='tour') drone()
    if(mode==='orbit') {
      if(flight) resetOrbit()
      dolly(Math.exp(delta*.00125),e.clientX,e.clientY)
    } else if(mode==='drone') zoom=clamp(zoom*Math.exp(delta*.001),25,80)
  },{passive:false})
  listen(window,'keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)) return
    if(e.code==='KeyF' && !e.repeat) {drone(mode==='walk');return}
    if(e.code==='Escape' && mode==='tour') drone()
    if(moveKeys.has(e.code)) {
      e.preventDefault()
      if(mode==='tour') drone()
      if(mode==='drone' && flight) flight=null
    }
    keys.add(e.code)
  })
  listen(window,'keyup',e=>keys.delete(e.code))
  listen(window,'blur',()=>{
    keys.clear(); pointers.clear(); stickX=stickY=0
    velocity.set(0,0,0)
  })
  const held=(a,b)=>(keys.has(a)||keys.has(b))?1:0
  function orbitUpdate(dt,X,Z) {
    if(X || Z) pan(-X*dt*230,Z*dt*230)
    const d=1-Math.exp(-13*dt)
    let active=false
    for(const k of ['x','y','z','yaw','pitch','radius']) {
      const before=orbit[k]
      orbit[k]=approach(before,goal[k],d)
      if(Math.abs(before-orbit[k])>(k==='yaw'||k==='pitch' ? .000003 : .0001)) active=true
    }
    apply(orbitPose(orbit,orbitFov))
    return active
  }
  function freeUpdate(dt,X,Z) {
    const walk=mode==='walk', fast=keys.has('ShiftLeft')||keys.has('ShiftRight')
    const targetSpeed=walk?(fast?3.65:1.4):(fast?39:11.8)
    const yKey=held('KeyE')-held('KeyQ')
    const v=targetSpeed/Math.max(1,Math.hypot(X,Z))
    const turn=1-Math.exp(-(walk?19:13)*dt)
    const a=approach(yaw,panYaw,turn), b=approach(pitch,panPitch,turn)
    const accel=1-Math.exp(-(walk?13:3.6)*dt)
    velocity.x=approach(velocity.x,(X*Math.cos(a)-Z*Math.sin(a))*v,accel)
    velocity.z=approach(velocity.z,(-X*Math.sin(a)-Z*Math.cos(a))*v,accel)
    velocity.y=approach(velocity.y,walk?0:yKey*targetSpeed*.69,accel)
    let bank=0,x,y,z
    if(walk) {
      const oldX=body.x,oldZ=body.z
      nav.move(body,velocity.x*dt,velocity.z*dt,dt)
      const length=Math.hypot(body.x-oldX,body.z-oldZ)
      stride+=length*(fast?5.8:8.3)
      bob=approach(bob,Math.min(length/Math.max(.001,dt),2),1-Math.exp(-12*dt))
      eyeBase=approach(eyeBase,body.y,1-Math.exp(-24*dt))
      const sway=Math.cos(stride*.5)*.007*bob
      x=body.x+sway*Math.cos(a); z=body.z-sway*Math.sin(a)
      y=eyeBase+EYE+Math.sin(stride)*.011*bob
      bank=sway*.23
    } else {
      const pos=camera.position
      x=clamp(pos.x+velocity.x*dt,-1150,1150)
      y=clamp(pos.y+velocity.y*dt,.85,1300)
      z=clamp(pos.z+velocity.z*dt,-1200,1120)
    }
    const fov=walk?(manualFov?camera.fov:WALK_FOV):approach(camera.fov,zoom,1-Math.exp(-6*dt))
    const active=velocity.lengthSq()>.00005 || Math.abs(a-panYaw)+Math.abs(b-panPitch)>.00001 ||
      Math.abs(y-camera.position.y)>.0001 || Math.abs(fov-camera.fov)>.0002
    apply({x,y,z,yaw:a,pitch:b,fov},bank)
    return active
  }
  function update(delta) {
    const dt=clamp(delta,0,.12)
    if(flight) {tween(dt); moving=true; return}
    if(mode==='tour') {
      time=Math.min(tourDuration,time+dt)
      apply(tourPose(time))
      moving=true
      if(time===tourDuration) drone()
      return
    }
    const X=stickX+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
    const Z=stickY+held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
    moving=mode==='orbit'?orbitUpdate(dt,X,Z):freeUpdate(dt,X,Z)
  }
  home(true)
  return {update,setMode,home,top,focus,teleport,seekTour,tourDuration,
    get mode(){return mode},get moving(){return moving},get transitioning(){return !!flight},
    get tourTime(){return time},get feet(){return {...body}},
    dispose(){signal.abort();clearTimeout(clickTimer);if(document.pointerLockElement===canvas) document.exitPointerLock()}
  }
}
