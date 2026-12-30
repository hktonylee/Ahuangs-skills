import { riverbank } from "./landPlan.js"
// Metre-space broad phase. A column includes every floor at an address, so that
// the street, the elevated walk and the corridors above can coexist.
const CELL = 8, R = .275, HEAD = 1.78, STEP = .33
const at = (x, z) => Math.floor(x / CELL) + 65536 * Math.floor(z / CELL)
const clamp = (v, a, b) => Math.min(b, Math.max(v, a))
const empty = []
const localX = (p,x,z) => (x-p.x)*p.c - (z-p.z)*p.s
const localZ = (p,x,z) => (x-p.x)*p.s + (z-p.z)*p.c
const contains = (p,x,z,tol=0) => Math.abs(localX(p,x,z)) <= p.u+tol && Math.abs(localZ(p,x,z)) <= p.v+tol
const level = (p,x,z) => p.y + p.grade * clamp(localZ(p,x,z), -p.v, p.v)
export const EYE = 1.65

export function createNav({obstacles=[], floors=[], ramps=[]}) {
  const grid = new Map(), surfaces = []
  function insert(x,z,w,d,y,ry=0,grade=0,wall=null) {
    const c = Math.cos(ry), s = Math.sin(ry), u = Math.abs(w)/2, v = Math.abs(d)/2
    const p = {x,z,u,v,y,c,s,grade,wall}
    if (!wall) surfaces.push(p)
    const rx = Math.abs(c)*u + Math.abs(s)*v + R + .3
    const rz = Math.abs(s)*u + Math.abs(c)*v + R + .3
    for(let i=Math.floor((x-rx)/CELL); i<=Math.floor((x+rx)/CELL); i++)
      for(let j=Math.floor((z-rz)/CELL); j<=Math.floor((z+rz)/CELL); j++) {
        const k = i + j*65536
        if(!grid.has(k)) grid.set(k,[])
        grid.get(k).push(p)
      }
  }
  for (const p of obstacles) insert(p.x,p.z,p.w,p.d,p.top,p.ry,0,p)
  for (const p of floors) insert(p.x,p.z,p.w,p.d,p.y,p.ry)
  for (const r of ramps) {
    const dx = r.x2-r.x1, dz = r.z2-r.z1, d = Math.hypot(dx,dz)
    if(d>.001) insert((r.x1+r.x2)/2,(r.z1+r.z2)/2,r.width,d,(r.y1+r.y2)/2,
      Math.atan2(dx,dz),(r.y2-r.y1)/d)
  }
  const nearby = (x,z) => grid.get(at(x,z)) || empty
  function support(x,z,limit) {
    let best = 0
    for (const p of nearby(x,z)) if (!p.wall && contains(p,x,z,.045)) {
      const h = level(p,x,z)
      if(h<=limit && h>best) best=h
    }
    return best
  }
  function blocks(p,x,y,z) {
    if(p.wall) return p.wall.top>y+.012 && p.wall.bottom<y+HEAD
    const h = level(p,x,z)
    return h>y+STEP && h-.14<y+HEAD
  }
  // Resolve a vertical cylinder against a rotated rectangle. Tangential motion
  // survives contact, including when approaching a handrail at a shallow angle.
  function contact(p,x,y,z,out) {
    if (!blocks(p,x,y,z)) return false
    const a=localX(p,x,z), b=localZ(p,x,z)
    if(Math.abs(a)>=p.u+R || Math.abs(b)>=p.v+R) return false
    let dx=a-clamp(a,-p.u,p.u), dz=b-clamp(b,-p.v,p.v)
    const q = dx*dx+dz*dz
    if(q>=R*R-1e-9) return false
    if(out) {
      if(q>1e-9) {
        const f = (R+.0001)/Math.sqrt(q)-1
        dx*=f; dz*=f
      } else if(p.u-Math.abs(a)<p.v-Math.abs(b)) {
        dx=(a<0?-1:1)*(p.u+R+.0001)-a
      } else {
        dz=(b<0?-1:1)*(p.v+R+.0001)-b
      }
      out.x+=dx*p.c+dz*p.s
      out.z+=dz*p.c-dx*p.s
    }
    return true
  }
  const onLand = (x,z) => Math.abs(x)<295 && z>-530 && z<riverbank(x)-.8
  function clear(x,y,z) {
    if(!onLand(x,z)) return false
    for(const p of nearby(x,z)) if(contact(p,x,y,z)) return false
    return true
  }
  function spot(x,z,y=0,maxRadius=1.5) {
    // Recover from clicking a railing, a step edge or a shade tree without
    // moving the visitor vertically onto an unrelated floor.
    for(let i=0;i<=maxRadius/.25;i++) for(let j=0;j<Math.max(1,8*i);j++) {
      const a=j*Math.PI/(4*Math.max(i,1))
      const X=x+.25*i*Math.cos(a), Z=z+.25*i*Math.sin(a)
      const Y=support(X,Z,y+STEP)
      if(Math.abs(y-Y)<=STEP+.01 && clear(X,Y,Z)) return {x:X,y:Y,z:Z}
    }
    return null
  }
  function pick(ray) {
    const o=ray.origin, v=ray.direction
    if(v.y>=-1e-5) return null
    let t=-o.y/v.y
    // Intersect the actual slope planes, not the horizontal average of a stair.
    for(const p of surfaces) {
      const dy=v.y-p.grade*(v.x*p.s+v.z*p.c)
      if(dy>=-1e-6) continue
      const s=(p.y+p.grade*localZ(p,o.x,o.z)-o.y)/dy
      if(s>0 && s<t && contains(p,o.x+s*v.x,o.z+s*v.z,.015)) t=s
    }
    return spot(o.x+v.x*t,o.z+v.z*t,o.y+v.y*t)
  }
  const next={x:0,z:0}
  function step(body,dx,dz,dt) {
    next.x=body.x+dx; next.z=body.z+dz
    const limit=body.y+(body.vy < -.1 ? .015 : STEP)
    let ground=support(next.x,next.z,limit)
    for(let i=0;i<4;i++) {
      let hit=false
      for(const p of nearby(next.x,next.z)) {
        if(contact(p,next.x,Math.max(body.y,ground),next.z,next)) hit=true
      }
      if(!hit) break
      ground=support(next.x,next.z,limit)
    }
    // Wedged between two walls or beyond the shore: keep the last safe XZ.
    if(Math.hypot(next.x-body.x,next.z-body.z)<=Math.hypot(dx,dz)+.05 &&
      clear(next.x,Math.max(body.y,ground),next.z)) {
      body.x=next.x; body.z=next.z
    } else ground=support(body.x,body.z,limit)
    if(body.y-ground<.24 && body.vy>=-.1) {
      body.y=ground; body.vy=0
    } else {
      body.vy=Math.max(-28,body.vy-9.81*dt)
      body.y+=body.vy*dt
      if(body.y<=ground) { body.y=ground; body.vy=0 }
    }
  }
  function move(body,dx,dz,dt) {
    const n=Math.max(1,Math.ceil(dt*90),Math.ceil(Math.hypot(dx,dz)/.09))
    for(let i=0;i<n;i++) step(body,dx/n,dz/n,dt/n)
  }
  return {move,spot,pick,support,clear}
}
