import * as T from 'three'

// Static geometry stays as compact transforms. Detail cells get GPU buffers
// only when the camera approaches. Large structural elements stay resident.
export function makeContext(renderer,scene,camera,materials){
 const obstacles=[], floors=[], ramps=[], jobs=[], buckets=new Map(), detail=[]
 const cube=new T.BoxGeometry(), sphere=new T.IcosahedronGeometry(1,1)
 const rods=new Map(),axis=new T.Vector3(0,1,0),v=new T.Vector3(),u=new T.Vector3()
 const transform=new T.Matrix4(),angle=new T.Euler(),q=new T.Quaternion()
 function rod(n,k=1){
   const key=n*1000+Math.round(k*100)
   if(!rods.has(key))rods.set(key,new T.CylinderGeometry(k,1,1,n))
   return rods.get(key)
 }
 let count=0
 function enqueue(g,m,x,y,z,r,a,b,c,distance){
   if(!m || !m.isMaterial)throw new Error('Material missing at '+[x,y,z].join(','))
   if(!Number.isFinite(x+y+z+a+b+c+r.w))throw new Error('Invalid transform '+[x,y,z,a,b,c].join(','))
   const merge=m.userData.pool
   const template=merge ? materials.group(m) : m
   const lod=distance===0?0:distance<=65?65:distance<=115?115:distance<=165?165:distance<=250?250:distance<=400?400:distance
   const size=lod?Math.min(100,lod*.73):195
   const i=Math.floor(x/size+.5), j=Math.floor(z/size+.5)
   const key=[g.id,template.id,i,j,lod].join('/')
   let group=buckets.get(key)
   if(!group){
     group={g,m:template,raw:[],colors:merge?[]:null,size,lod,x:i*size,z:j*size,mesh:null,extent:0}
     buckets.set(key,group)
   }
   group.extent=Math.max(group.extent,Math.abs(a),Math.abs(b),Math.abs(c))
   transform.compose(v.set(x,y,z),r,u.set(Math.max(.0001,Math.abs(a)),Math.max(.0001,Math.abs(b)),Math.max(.0001,Math.abs(c))))
   group.raw.push(...transform.elements)
   if(merge)group.colors.push(m.color.r,m.color.g,m.color.b)
   count++
 }
 const instance=(g,m,x,y,z,sx=1,sy=1,sz=1,ry=0,lod=0,rx=0,rz=0)=>enqueue(g,m,x,y,z,q.setFromEuler(angle.set(rx,ry,rz,'YXZ')),sx,sy,sz,lod)
 const box=(m,x,y,z,w,h,d,ry=0,lod=0,rx=0,rz=0)=>instance(cube,m,x,y,z,w,h,d,ry,lod,rx,rz)
 const ball=(m,x,y,z,a,b,c,lod=0)=>instance(sphere,m,x,y,z,a,b,c,0,lod)
 const cyl=(m,x,y,z,rt,rb,h,n=10,lod=0,rx=0,rz=0)=>{
   if(rt<=rb)instance(rod(n,rt/(rb||1)),m,x,y,z,rb,h,rb,0,lod,rx,rz)
   else instance(rod(n,rb/rt),m,x,y,z,rt,h,rt,0,lod,rx,rz+Math.PI)
 }
 function beam(m,a,b,r,n=6,lod=0){
   const [x,y,z]=a,[dx,dy,dz]=b
   v.set(dx-x,dy-y,dz-z); const length=v.length()
   if(length<1e-4)return
   q.setFromUnitVectors(axis,v.normalize())
   enqueue(rod(n),m,(x+dx)*.5,(y+dy)*.5,(z+dz)*.5,q,r,length,r,lod)
 }
 function add(mesh,lod=0) {
   scene.add(mesh)
   if(lod){
     const bounds=new T.Box3().setFromObject(mesh)
     const c=bounds.getCenter(new T.Vector3())
     detail.push({mesh,lod,x:c.x,z:c.z,extent:bounds.getSize(new T.Vector3()).length(),size:0,dynamic:true})
   }
   return mesh
 }
 function materialize(group){
   const {raw,colors,g,m,lod}=group
   const mesh=new T.InstancedMesh(g,m,raw.length/16)
   mesh.instanceMatrix.array.set(raw)
   if(colors)mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
   mesh.name=m.name||'细部'
   mesh.receiveShadow=true
   mesh.castShadow=!m.transparent && m.userData.kind!=='glow' && !m.userData.skipShadow
   mesh.matrixAutoUpdate=false
   mesh.computeBoundingSphere()
   group.mesh=mesh
   scene.add(mesh)
   group.raw=group.colors=null
   if(lod>0)mesh.layers.set(0)
   return mesh
 }
 function finish(){
   for(const entry of buckets.values()){
     if(entry.lod===0)materialize(entry)
     else{
       entry.raw=new Float32Array(entry.raw)
       if(entry.colors)entry.colors=new Float32Array(entry.colors)
       detail.push(entry)
     }
   }
   const stats={instances:count,batches:buckets.size,details:detail.length}
   buckets.clear()
   return stats
 }
 let lastX=1e8,lastZ=1e8,lastY=1e8
 function update(dt,t,night,quality=1){
   const {x,y,z}=camera.position
   if((x-lastX)**2+(z-lastZ)**2+(y-lastY)**2>1){
     for(const entry of detail){
       const radius=entry.lod*quality+entry.size*.68+entry.extent*.51
       const visible=(entry.x-x)**2+(entry.z-z)**2+Math.max(y-24,0)**2<radius*radius
       if(visible&&!entry.mesh)materialize(entry)
       if(entry.mesh)entry.mesh.visible=visible
     }
     lastX=x;lastZ=z;lastY=y
   }
   for(const fn of jobs)fn(dt,t,night,camera)
 }
 return {
   renderer,scene,camera,canvas:renderer.domElement,mat:materials.mat,
   box,ball,beam,cyl,instance,add,tick:fn=>jobs.push(fn),obstacles,floors,ramps,update,finish,
   solid:(x,z,w,d,bottom,top,ry=0)=>obstacles.push({x,z,w,d,bottom,top,ry}),
   floor:(x,z,w,d,y,ry=0)=>floors.push({x,z,w,d,y,ry}),
   ramp:(x1,z1,y1,x2,z2,y2,width)=>ramps.push({x1,z1,y1,x2,z2,y2,width})
 }
}
