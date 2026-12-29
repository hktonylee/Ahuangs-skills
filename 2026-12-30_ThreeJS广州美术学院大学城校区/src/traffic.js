import * as T from 'three'
import { roads } from './landPlan.js'

// The expressway is aligned to the photographed roadway rather than to the
// (shifted) map labels. Approach curve and vertical profile are interpolated.
const {sin,cos,PI,min,max,hypot}=Math
const stone=0xbfc1ba, edge=0xd4d4cb, girder=0x858886, steel=0x6c7477
const paint=-1, rubber=0x232528, windowTint=0x30404a
export const bridgeX=z=>{
  const d=max(0,-281-z)
  return -299-.095*z-(d<400 ? d*d*.001875 : 1.5*(d-200))
}
const bridgeY=z=>24.3+8.7*Math.exp(-(((z-580)/410)**2))-max(0,z-1920,-1440-z)*.032
const flank=z=>Math.atan((bridgeX(z+1)-bridgeX(z-1))*.5)
function frame(x,y,z,a) {
  const c=cos(a),s=sin(a)
  return (u,v,w=0)=>[x+u*c+w*s,y+v,z+w*c-u*s]
}
function section(z){return frame(bridgeX(z),bridgeY(z),z,flank(z))}

// Colour and light masks share the same vertex stream for cars, concrete
// beams and lamps. Body paint varies per instance; the glass stays tinted.
function material(night,metalness=.1,concrete=false) {
  const m=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness:metalness>.2?.38:.7})
  m.onBeforeCompile=shader=>{
    shader.uniforms.afterSunset=night
    shader.vertexShader='attribute vec2 tint; varying float lit;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=mix(color.rgb,instanceColor.rgb,tint.x);
      #endif
      lit=tint.y;
    `)
    shader.fragmentShader='uniform float afterSunset; varying float lit;\n'+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=diffuseColor.rgb*lit*(.12+3.9*afterSunset);
      `)
    if(concrete){
      shader.vertexShader='varying vec3 bridgePt;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        bridgePt=position;
      `)
      shader.fragmentShader='varying vec3 bridgePt;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        // Fine run-off and horizontal formwork courses, softened with distance.
        vec2 q=bridgePt.xz;
        float streaks=sin(dot(q,vec2(.72,1.4)))+sin(dot(q,vec2(3.23,5.22)))+.5*sin(dot(q,vec2(12.41,9.86)));
        float course=1.-smoothstep(.0,.09,abs(fract(bridgePt.y*.71)-.5));
        float wear=(.021*streaks-.21*course)*(1.-smoothstep(.1,.8,fwidth(bridgePt.y)));
        diffuseColor.rgb*=mix(.59,1.,smoothstep(-1.75,.65,bridgePt.y))+wear;
      `)
    }
  }
  m.customProgramCacheKey=()=> concrete?'gafa-box-girder':'gafa-road-lamps-1' 
  return m
}
function batch(){
  const points=[],colors=[],idx=[],tints=[],palette=new Map()
  function face(c,a,b,d,e=null,light=0) {
    let rgb=palette.get(c)
    if(!rgb)palette.set(c,rgb=new T.Color(c===paint?0xffffff:c))
    const i=points.length/3
    for(const p of (e?[a,b,d,e]:[a,b,d])){
      points.push(...p)
      colors.push(rgb.r,rgb.g,rgb.b)
      tints.push(c===paint?1:0,light)
    }
    idx.push(i,i+1,i+2)
    if(e)idx.push(i,i+2,i+3)
  }
  function block(f,c,x,y,z,w,h,l,glow=0){
    const a=w/2,b=h/2,r=l/2
    const ring=d=>[f(x-a,y-b,d),f(x-a,y+b,d),f(x+a,y+b,d),f(x+a,y-b,d)]
    const lo=ring(z-r),hi=ring(z+r)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face(c,lo[i],hi[i],hi[j],lo[j],glow)
    }
    face(c,lo[0],lo[1],lo[2],lo[3],glow)
    face(c,hi[3],hi[2],hi[1],hi[0],glow)
  }
  function finish() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('tint',new T.Float32BufferAttribute(tints,2))
    g.setIndex(idx);g.computeVertexNormals()
    return g
  }
  return {face,block,finish}
}
function roadPaint(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=512
  const g=canvas.getContext('2d')
  g.fillStyle='#53585a';g.fillRect(0,0,512,512)
  let seed=482
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let i=0;i<16200;i++) {
    g.fillStyle=random()>.5?'rgba(0,0,0,.135)':'rgba(230,226,210,.077)'
    g.fillRect(random()*512,random()*512,1+random()*3,1+random()*2)
  }
  for(let i=0;i<=4;i++) {
    const x=(.49+3.66*i)*512/16.52
    g.fillStyle='#dcdacf'
    g.fillRect(x,0,4.5,(i===0||i===4)?512:190)
    if(i<4)for(const q of [29,75]) {
      const grad=g.createLinearGradient(x+q-16,0,x+q+16,0)
      grad.addColorStop(0,'#14171800');grad.addColorStop(.5,'#14171829');grad.addColorStop(1,'#14171800')
      g.fillStyle=grad;g.fillRect(x+q-16,0,32,512)
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map,roughness:.56})
}

function expressway(ctx,night){
  const b=batch(),marks=[],uv=[],indices=[]
  const anchors=[-2110]
  function spans(end,spacing) {
    const start=anchors[anchors.length-1]
    const count=Math.round((end-start)/spacing)
    for(let i=1;i<=count;i++)anchors.push(start+(end-start)*i/count)
  }
  spans(-760,66);spans(-189,36)
  anchors.push(-127)
  spans(102,38)
  anchors.push(158,201,246,295,346,468,659,782,834,890)
  spans(1400,49);spans(2640,62)
  function depth(z) {
    const d=min(Math.abs(z-468),Math.abs(z-659))
    return 2.58+6.05*max(0,1-d/95.5)**2
  }
  function profile(z) {
    const h=depth(z)
    return [[.75,-.91],[.75,1.14],[1.06,1.14],[1.26,0],
      [17.78,0],[17.94,.96],[18.27,.96],[18.27,-.86],
      [14.5,-1.29],[13.68,-h],[5.35,-h],[4.56,-1.29],[.75,-.91]]
  }
  let accumulated=0
  function segment(z1,z2) {
    const a=section(z1),d=section(z2),ra=profile(z1),rb=profile(z2)
    const distance=hypot(z2-z1,bridgeX(z2)-bridgeX(z1))
    for(const side of [-1,1]) {
      for(let j=1;j<ra.length;j++){
        const point=(f,p)=>f(p[0]*side,p[1])
        const r=[point(a,ra[j-1]),point(d,rb[j-1]),point(d,rb[j]),point(a,ra[j])]
        if(j===4) {
          const i=marks.length/3
          for(const p of r)marks.push(...p)
          uv.push(0,accumulated/15,0,(accumulated+distance)/15,1,(accumulated+distance)/15,1,accumulated/15)
          if(side>0)indices.push(i,i+1,i+2,i,i+2,i+3)
          else indices.push(i,i+2,i+1,i,i+3,i+2)
        }else{
          const tint=j<8?edge:j===10?girder:stone
          if(side>0)b.face(tint,...r)
          else b.face(tint,...r.reverse())
        }
      }
    }
    accumulated+=distance
  }
  for(let i=1;i<anchors.length;i++) {
    const z=anchors[i],prev=anchors[i-1],h=bridgeY(z)
    const parts=z<-720||z>1080?1:z<-215?3:z>=346&&z<=782?10:2
    for(let j=0;j<parts;j++)segment(prev+(z-prev)*j/parts,prev+(z-prev)*(j+1)/parts)
    const origin=frame(bridgeX(z),0,z,flank(z))
    const water=z>=295 && z<=834,main=z===468||z===659
    const bottom=water?-2.53:-.4, cap=h-depth(z)-.74
    if(cap<.5)continue
    for(const s of [-1,1]){
      const center=s*9.43
      const width=water?6.2:2.33, length=main?6.22:water?3.76:1.91
      if(water)b.block(origin,girder,center,-1.79,0,10.8,3.16,length+3.4)
      b.block(origin,stone,center,(cap+bottom)*.5,0,width,cap-bottom,length)
      b.block(origin,edge,center,cap,0,8.1,1.67,length+.8)
      if(z>-640&&z<265) {
        const [x,,v]=origin(center,0)
        ctx.solid(x,v,width,length,0,cap,flank(z))
      }
      if(main) {
        b.block(origin,0x707981,center,-.45,0,11.3,.62,length+4.3)
        b.block(origin,0xf6c06a,center+s*4.67,.17,0,.43,.83,.59,.92)
      }
    }
    if(z>-690&&z<940) {
      const f=section(z)
      // Narrow expansion joint over each approach pier and its shadow line.
      for(const side of [-1,1]){
        b.block(f,0x777975,side*9.66,.011,0,16,.024,.12)
        b.block(f,0x888986,side*18.28,.035,0,.06,1.76,.17)
      }
      b.block(f,stone,0,-.58,0,2.03,.42,.73)
      b.block(f,steel,0,4.93,0,.18,11.6,.18)
      b.block(f,steel,0,10.71,0,6.48,.14,.17)
      for(const side of [-1,1])ctx.roadLight?.(...f(6.2*side,.262),flank(z))
      for(const side of [-1,1])b.block(f,0xffe4b6,3.32*side,10.58,0,1.2,.175,.44,1.1)
    }
  }
  const surface=new T.BufferGeometry()
  surface.setAttribute('position',new T.Float32BufferAttribute(marks,3))
  surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  surface.setIndex(indices);surface.computeVertexNormals()
  const lineMesh=new T.Mesh(surface,roadPaint())
  lineMesh.name='南沙港快速 · 车行道';lineMesh.receiveShadow=true
  ctx.add(lineMesh)
  const deck=new T.Mesh(b.finish(),material(night,.015,true))
  deck.name='南沙港快速 · 跨江桥';deck.castShadow=deck.receiveShadow=true
  ctx.add(deck)
  return (deck.geometry.index.count+surface.index.count)/3
}

function path(points){
  const pts=points.map(([x,z,y=-.009])=>new T.Vector3(x,y,z))
  const ds=[0]
  for(let i=1;i<pts.length;i++)ds.push(ds[i-1]+pts[i].distanceTo(pts[i-1]))
  const total=ds[ds.length-1]
  function sample(s){
    let lo=0,hi=pts.length-1
    while(hi-lo>1) {
      const mid=(lo+hi)>>1
      if(ds[mid]<s)lo=mid
      else hi=mid
    }
    return pts[lo].clone().lerp(pts[hi],(s-ds[lo])/(ds[hi]-ds[lo]))
  }
  return {total,sample}
}
function streetlights(ctx,night) {
  const poles=batch()
  for(const i of [0,1,2]) {
    const route=path(roads[i].points)
    const step=i===0?33:45
    for(let s=18;s<route.total-10;s+=step) {
      const p=route.sample(s), d=route.sample(s+1).sub(p)
      if(Math.abs(p.x)>430 || Math.abs(p.z)>440 || i===1 && Math.abs(p.x-16)<10)continue
      const angle=Math.atan2(d.x,d.z)
      for(const side of [-1,1]) {
        if(i===2 && side<0)continue
        const r=side*(roads[i].w/2+.84),x=p.x+r*cos(angle),z=p.z-r*sin(angle)
        if(hypot(x-228,z-276)<18 || hypot(x-215,z+210)<17)continue
        const f=frame(x,0,z,angle)
        poles.block(f,steel,0,4.27,0,.133,8.54,.134)
        poles.block(f,0x464e4e,0,.4,0,.267,.8,.265)
        poles.block(f,steel,-side*1.08,8.48,0,2.26,.106,.16)
        poles.block(f,0x575f60,-side*2.31,8.43,0,1.17,.154,.42)
        poles.block(f,0xffdeb5,-side*2.31,8.33,0,1.04,.066,.37,1.61)
        ctx.roadLight?.(...f(-side*3.48,.039),angle)
        ctx.solid(x,z,.22,.22,0,8.5)
      }
    }
  }
  const mesh=new T.Mesh(poles.finish(),material(night))
  mesh.name='大学城环路 · 灯杆';mesh.castShadow=mesh.receiveShadow=true
  ctx.add(mesh)
  return mesh.geometry.index.count/3
}

function vehicle(kind) {
  const b=batch(), bus=kind==='bus', truck=kind==='truck'
  const f=(x,y,z)=>[x,y,z]
  function box(c,x,y,z,w,h,d,g=0){b.block(f,c,x,y,z,w,h,d,g)}
  function panel(c,x,y,z,w,h,d,g=0,back=false) {
    const a=[x-w/2,y-h/2,z-d/2],u=[x+w/2,y-h/2,z+d/2]
    const v=[x+w/2,y+h/2,z+d/2],q=[x-w/2,y+h/2,z-d/2]
    if(back)b.face(c,q,v,u,a,g)
    else b.face(c,a,u,v,q,g)
  }
  function wheels(z,r,W) {
    const n=10
    const point=(side,d,t,R)=>[side*(W+d),r+R*sin(t),z+R*cos(t)]
    for(const s of [-1,1]) {
      const path=(d,t,R)=>point(s,d,-s*t*2*PI/n,R)
      // The hub and tyre form a single annulus without duplicated inner sides.
      for(let i=0;i<n;i++) {
        const edge=path(.045,i,r),next=path(.045,i+1,r)
        const hub=path(.055,i,r*.58),end=path(.055,i+1,r*.58)
        b.face(rubber,edge,next,end,hub)
        b.face(0x889292,hub,end,[s*(W+.061),r,z])
        b.face(rubber,edge,path(-.19,i,r),path(-.19,i+1,r),next)
      }
    }
  }
  if(bus) {
    box(paint,0,1.08,0,2.47,1.42,10.82)
    box(windowTint,0,2.184,0,2.459,1.353,10.77)
    box(0xdddcd3,0,2.944,0,2.421,.198,10.722)
    box(0xbabbac,0,3.094,-.85,1.998,.26,4.234)
    box(0xe4dfcb,0,1.356,0,2.475,.305,10.825)
    for(const s of [-1,1]) {
      for(let j=-4;j<=4;j++)panel(0x202b2f,s*1.234,2.18,j*1.098,0,1.387,.079,0,s>0)
      panel(0x162827,s*1.24,.94,s*.98,0,1.24,1.22,0,s>0)
      panel(0xebc06f,0,2.622,s*5.401,1.39,.175,0,.8,s<0)
    }
    wheels(-3.18,.49,1.218); wheels(3.16,.49,1.218)
  }else if(truck) {
    box(0x383c3f,0,.67,0,2.38,.58,8.42)
    box(paint,0,1.99,-1.107,2.473,2.4,6.66)
    box(paint,0,1.31,3.33,2.382,1.457,1.97)
    box(windowTint,0,2.29,3.233,2.35,.878,1.871)
    box(0xe1e2d9,0,2.824,3.258,2.331,.252,1.88)
    wheels(-2.976,.498,1.19);wheels(2.991,.499,1.19)
  }else{
    const ring=(w,y,a,z,c)=>[[-w,y,z-c],[-w,y,a+c],[-w+c,y,a],[w-c,y,a],[w,y,a+c],[w,y,z-c],[w-c,y,z],[-w+c,y,z]]
    const rows=[ring(.815,.183,-2.089,2.118,.21),ring(.886,.446,-2.142,2.17,.139),
      ring(.877,.834,-2.1,2.104,.191),ring(.85,.926,-1.616,1.311,.132),
      ring(.706,1.391,-1.033,.602,.155),ring(.647,1.446,-1.001,.547,.126)]
    for(let j=1;j<rows.length;j++)for(let i=0;i<8;i++) {
      const a=rows[j-1],d=rows[j],k=(i+1)%8
      b.face(j===4?windowTint:paint,a[i],d[i],d[k],a[k])
    }
    const r=rows[rows.length-1]
    for(let i=1;i<r.length-1;i++)b.face(paint,r[0],r[i+1],r[i])
    for(const s of [-1,1]) {
      const x=.857*s,u=.716*s
      b.face(paint,[x,.913,-.246],[u,1.41,-.223],[u,1.41,-.131],[x,.913,-.134])
      box(paint,s*.935,.986,.82,.21,.092,.136)
    }
    panel(0x243036,0,.516,2.173,.91,.207,0)
    panel(0x3b5267,0,.513,2.177,.43,.122,0)
    wheels(-1.36,.332,.874);wheels(1.34,.332,.874)
  }
  const front=bus?5.419:truck?4.317:2.173,rear=bus?-5.42:truck?-4.447:-2.149
  for(const s of [-1,1]){
    const x=s*(bus||truck?.93:.581),y=bus||truck?.844:.609
    panel(0xffe8b8,x,y,front,.32,.151,0,1.78)
    panel(0xe23f31,x,y,rear,.352,.176,0,1.91,true)
  }
  return b.finish()
}

export function buildTraffic(ctx) {
  const night={value:0}
  const staticTriangles=expressway(ctx,night)+streetlights(ctx,night)
  const highway=[]
  for(let z=-1770;z<=2230;z+=8)highway.push([bridgeX(z),z,bridgeY(z)])
  const speedway=path(highway),outer=path(roads[0].points),inner=path(roads[1].points)
  // Southbound traffic on 广美路 turns right onto the outer ring. Vehicles on
  // this route occupy the curb lane while through traffic stays inboard.
  const east=path([...roads[2].points.slice(1).reverse(),[229,254],[227,265],[223,272],[214,272.6],...roads[0].points.slice(0,4).reverse()])
  const cars=[]
  let seed=71314
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const paints=[0xe8e5de,0x9ca5a6,0x272929,0xebece6,0xced3d4,0x555758,0x293c49,0x7a3933,0x415457,0xc5bcb0]
  const fleet=material(night,.27)
  const models={}
  for(const kind of ['car','bus','truck']) {
    const m=new T.InstancedMesh(vehicle(kind),fleet,kind==='car'?186:32)
    m.name=kind==='car'?'环路车流':kind==='bus'?'大学城巴士':'高架货车'
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true
    m.setColorAt(0,new T.Color(0xffffff));m.count=0
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    ctx.add(m);models[kind]=m
  }
  // A narrow service lane and staggered parking bays, just inside the first
  // row of village houses visible at the edge of the southeast aerial.
  const parking=new T.InstancedMesh(models.car.geometry,fleet,96)
  const stall=new T.Object3D()
  const asphalt=ctx.mat(0x656661,'concrete'),stripe=ctx.mat(0xc1bdb5,'concrete')
  let count=0
  for(const start of [10,89,167]){
    const angle=-.043,z=start+21,x=257-.043*z
    ctx.box(asphalt,x,.012,z,12.6,.056,44,angle)
    // The drive-through reaches the road at both ends of each lay-by.
    for(const side of [-1,1]){
      const u=-11,v=19*side
      ctx.box(asphalt,x+u*cos(angle)+v*sin(angle),.008,z-u*sin(angle)+v*cos(angle),12.4,.055,5.4,angle)
    }
    for(let j=0;j<=16;j++){
      const k=j*2.63-21
      ctx.box(stripe,x+3.14*cos(angle)+k*sin(angle),.052,z-3.14*sin(angle)+k*cos(angle),4.6,.015,.073,angle,294)
      if(j===16||rand()>.69)continue
      const u=3.18+rand()*.29,v=k+1.3
      stall.position.set(x+u*cos(angle)+v*sin(angle),.041,z-u*sin(angle)+v*cos(angle))
      stall.rotation.y=angle+(rand()-.5)*.058+(rand()>.57?.5:-.5)*PI
      stall.scale.setScalar(.91+rand()*.13)
      stall.updateMatrix()
      parking.setMatrixAt(count,stall.matrix)
      parking.setColorAt(count++,new T.Color(paints[Math.floor(rand()*paints.length)]))
    }
  }
  parking.count=count;parking.name='南亭 · 路侧停车'
  parking.castShadow=parking.receiveShadow=true
  ctx.add(parking,638)
  seed=71314
  function lane(route,sense,offset,speed,count,city=false) {
    const start=rand()
    for(let i=0;i<count;i++){
      const bus=city && offset>5 && i%6===1
      const truck=!city && offset>=9 && rand()<.275
      const paint=bus?(i%3?0x347974:0x428897):truck?(i%2?0x40689a:0xc3c2bb):paints[Math.floor(rand()*paints.length)]
      cars.push({model:bus?models.bus:truck?models.truck:models.car,paint:new T.Color(paint),
        route,sense,offset,speed,first:(i+start+.49*rand())*route.total/count})
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)lane(speedway,s,3.58+3.66*i,25.2-1.91*i+rand(),11+i)
    lane(outer,s,2.96,10.6+rand(),12,true)
    if(s===1)lane(outer,s,7.86,8.1,13,true)
    lane(inner,s,2.91,9.68,9,true)
    lane(inner,s,7.57,7.92,9,true)
  }
  lane(east,1,5.94,8.5,14,true)
  const obj=new T.Object3D(),bounds=new T.Sphere(new T.Vector3(),8)
  const view=new T.Frustum(),vp=new T.Matrix4()
  ctx.tick((dt,t,light,camera)=>{
    night.value=light
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const m of Object.values(models))m.count=0
    for(const car of cars){
      const {route,model,sense,offset,speed,first,paint}=car
      const s=T.MathUtils.euclideanModulo(first+t*speed*sense,route.total)
      const p=route.sample(s)
      if(camera.position.distanceToSquared(p)>1860**2)continue
      bounds.center.copy(p);bounds.radius=offset+8
      if(!view.intersectsSphere(bounds))continue
      const d=route.sample(s+3.5).sub(route.sample(s-3.5)).normalize().multiplyScalar(sense)
      const a=Math.atan2(d.x,d.z),tilt=-Math.asin(d.y)
      obj.position.set(p.x-offset*cos(a),p.y,p.z+offset*sin(a))
      obj.rotation.set(tilt,a,0,'YXZ')
      obj.updateMatrix()
      model.setMatrixAt(model.count,obj.matrix);model.setColorAt(model.count++,paint)
    }
    for(const m of Object.values(models)) {
      m.visible=m.count>0
      if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
    }
  })
  return {staticTriangles:staticTriangles+count*parking.geometry.index.count/3,vehicles:cars.length,parked:count}
}
