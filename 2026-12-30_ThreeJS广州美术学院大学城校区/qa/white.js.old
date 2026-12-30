import * as T from 'three'
import {buildings} from '../src/layout.js'
import {lake,roads,pitch,island} from '../src/landPlan.js'
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
const s=new T.Scene(), sky=new T.HemisphereLight(0xffffff,0xd6dded,1.65),sun=new T.DirectionalLight(0xfff5ef,2.1)
sun.position.set(-4,6,3);s.add(sky,sun)
const box=(x,z,w,d,h,c,y=0,ry=0)=>{
 const a=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}))
 a.position.set(x,y+h/2,z);a.rotation.y=ry;s.add(a)
 const e=new T.LineSegments(new T.EdgesGeometry(a.geometry),new T.LineBasicMaterial({color:0x283f4f}));a.add(e)
}
for(const b of buildings)box(b.x,b.z,b.w,b.d,b.h,0xf1f4fa)
for(const {points,w} of roads)for(let i=1;i<points.length;i++){
 const [x,z]=points[i-1],[u,v]=points[i]
 box((x+u)/2,(z+v)/2,w,Math.hypot(u-x,v-z)+.25,.1,0x627887,-.1,Math.atan2(u-x,v-z))
}
function shape(points,c,y){
 const m=new T.Mesh(new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshBasicMaterial({color:c}))
 m.rotation.x=-Math.PI/2;m.position.y=y;s.add(m)
}
shape(lake,0x318ea8,-.15);shape(island,0xa0b582,0)
for(const [rad,c,y] of [[49.92,0xc45d3e,0],[37.75,0x72a579,.18]]){
 shape(Array.from({length:128},(_,i)=>{let a=Math.PI*(i+.5)/64;return [pitch[0]+rad*Math.cos(a),pitch[1]+rad*Math.sin(a)+Math.sign(Math.sin(a))*40]}),c,y)
}
box(15.2,-144,8.5,92,.6,0xd0d6db,5.5)
box(15.5,26,63,210,.5,0xb2c2cd,4.3)
box(90,119,65,9,.5,0xdadddf,4.3)
box(-61.5,-275.5,4.8,147,.5,0xdadddf,4.3)
box(-22,-275.5,4.8,147,.5,0xdadddf,4.3)
box(-101,-275.5,4.8,147,.5,0xdadddf,4.3)
window.draw=name=>{
 let cam
 if(name==='perspective'){
  r.setSize(1400,1000);cam=new T.PerspectiveCamera(40,1.4,15,2000)
  s.background=new T.Color(0xbacace);cam.position.set(410,473,572);cam.lookAt(0,0,-90)
 }else{
  const [w,h,ox,oy,scale]=name==='plan'?[1150,1910,600,1250,620/270]:[1600,1420,950,813,1.817]
  r.setSize(w,h);cam=new T.OrthographicCamera(-ox/scale,(w-ox)/scale,oy/scale,(oy-h)/scale,1,2000)
  cam.position.set(0,900,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0)
 }
 r.render(s,cam);return r.domElement.toDataURL()
}
