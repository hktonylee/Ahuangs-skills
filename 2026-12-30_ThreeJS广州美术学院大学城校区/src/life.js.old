import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {canvasMap} from './archKit.js'
import {rng} from './landFlora.js'
import {createNav} from './motion-nav.js'
import {shoreWalk} from './landPlan.js'
import {sculptures} from './sculpture.js'
const tau=Math.PI*2

function flock(ctx){
 // Combine a posed bird into one vertex-colour mesh. The water shader
 // consumes its actual heading and position to draw V wakes and capillary rings.
 function bird(swan,index){
   const pieces=[],dark=swan?0x252328:0x59452d
   function add(geo,color,x=0,y=0,z=0){
     const g=geo.index?geo.toNonIndexed():geo
     g.translate(x,y,z)
     const attr=g.attributes.position,col=new T.Color(color),a=[]
     for(let j=0;j<attr.count;j++)a.push(col.r,col.g,col.b)
     g.setAttribute('color',new T.Float32BufferAttribute(a,3))
     pieces.push(g)
   }
   function bulb(c,x,y,z,w,h,d,angle=0){
     const geo=new T.SphereGeometry(1,12,8).scale(w,h,d).rotateZ(angle)
     add(geo,c,x,y,z)
   }
   bulb(dark,0,.083,0,.471,.226,.236)
   bulb(dark,-.345,.166,0,.209,.092,.158,-.27)
   for(const k of [-1,1]){
     bulb(swan?0x302f34:0x947449,-.069,.187,.119*k,.363,.151,.14,-.122)
     for(let i=0;i<6;i++){
       bulb(swan?0x383238:0xa78d62,-.319+.06*i,.264-.013*i,(.15+.013*i)*k,.174,.048,.044,-.452)
     }
   }
   const bottom=swan?.17:.125
   if(swan){
     const center=new T.CatmullRomCurve3([[.242,bottom,0],[.354,.363,0],[.305,.669,.013],[.368,.889,0],[.543,.998,0],[.624,.942,0]].map(p=>new T.Vector3(...p)))
     add(new T.TubeGeometry(center,25,.079,9),0x1c1a1c)
   }else bulb(0xeee0bf,.284,.375,0,.098,.089,.106)
   const x=swan?.60:.313,y=swan?.977:.489
   bulb(swan?0x151619:index%2?0x183f31:0x624c37,x,y,0,.147,.113,.102)
   bulb(swan?0xba271f:0xd39338,x+.16,y-.075,0,.146,.038,.057,-.224)
   for(const k of [-1,1])bulb(0xd0a46f,x+.051,y+.009,.093*k,.016,.017,.012)
   const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.66}))
   mesh.scale.setScalar(swan?1.17:.58)
   mesh.castShadow=mesh.receiveShadow=true;mesh.name=swan?'黑天鹅':'水鸭'
   ctx.add(mesh)
   return mesh
 }
 const specs=[[124,56,10.7,8.3,.045,3],[137,61,10,8,-.044,2.21],[127,52,11.3,7.9,.061,3.05],[151,72,13.7,9.62,-.061,4.01],[130,53,11.28,8.6,.059,3.13]]
 specs.forEach(([x,z,w,d,v,o],i)=>{
   const m=bird(i<2,i)
   ctx.tick((dt,t)=>{
     const a=t*v+o
     const X=x+w*Math.cos(a),Z=z+d*Math.sin(a)
     const yaw=Math.atan2(-d*Math.cos(a)*v,-w*Math.sin(a)*v)
     m.position.set(X,-.708+.018*Math.sin(t*2.15+o),Z)
     m.rotation.set(Math.sin(t*1.76+o)*.035,yaw,Math.sin(t*1.979+o)*.024,'YXZ')
     ctx.birds[i].set(X,Z,Math.cos(yaw),-Math.sin(yaw))
   })
 })
}

export function life(ctx){
 const {box,beam,ball,mat,instance,solid,cyl,add,tick}=ctx
 const nav=createNav(ctx)
 // Use the same surface and obstacle data as the pedestrian controller.
 function grounded(P,span){
   for(const d of [-span,0,span]){
     const [x,h,z]=P(d,0,0), y=Math.max(0,h)
     if(!nav.clear(x,y,z)||Math.abs(nav.support(x,z,y+.25)-y)>.075)return false
   }
   return true
 }
 const rnd=rng(68231),pick=a=>a[Math.floor(rnd()*a.length)]
 const rail=mat(0x3d4140,'metal'),pale=mat(0xb1b8b9,'metal'),stone=mat(0xaba99e,'rock'),wood=mat(0xa27b54,'wood')
 const chalk=mat(0xe0d6bd,'concrete'),charcoal=mat(0x343434),post=mat(0x585b58,'metal')
 const glow=mat(0xffdc9d,'glow')
 const plane=new T.PlaneGeometry()
 const palette=['#354744','#e37a57','#e7c683','#8d3b26','#abc7c1','#23374a','#306574','#fbf9ee']
 const paintings=Array.from({length:7},(_,i)=>{
   const tex=canvasMap(430,600,(g,w,h)=>{
     g.fillStyle=pick(palette);g.fillRect(0,0,w,h)
     for(let j=0;j<38;j++){
       g.globalAlpha=.27+rnd()*.66
       const x=rnd()*w,y=rnd()*h,d=15+67*rnd()
       g.fillStyle=pick(palette)
       g.save();g.translate(x,y);g.rotate(i%3?i*.66:rnd()*6)
       if(j%4)g.fillRect(0,0,d*2.2,d*1.79)
       else{g.beginPath();g.arc(0,0,d*.87,0,tau);g.fill()}
       g.restore()
     }
     g.globalAlpha=1
     g.fillStyle='#f4f1ea'
     g.fillRect(0,h-87,w,87)
     g.fillStyle='#333936';g.font='bold 28px sans-serif';g.fillText(['造型 · 素描','漾 影','夏日写生','南方风景','形态研究','河流记忆','色彩构成'][i],16,h-42)
     g.font='14px sans-serif';g.fillText('广州美术学院     /     GAFA    '+(i+1).toString().padStart(2,'0'),17,h-18)
   })
   return new T.MeshStandardMaterial({map:tex,roughness:.58,side:T.DoubleSide})
 })
 function place(x,z,y,a){
   return (u,v,w)=>[x+u*Math.cos(a)+w*Math.sin(a),y+v,z+w*Math.cos(a)-u*Math.sin(a)]
 }
 function easel(x,z,y,a){
   const P=place(x,z,y,a)
   if(!grounded(P,.42))return
   for(const k of [-1,1])beam(wood,P(k*.379,0,.22),P(k*.105,1.73,-.083),.029,6,95)
   beam(wood,P(0,0,-.54),P(0,1.52,-.056),.037,6,95)
   box(wood,...P(0,.683,.131),.906,.068,.156,a,143)
   box(chalk,...P(0,1.133,.074),.65,.881,.042,a,141,-.167)
   instance(plane,pick(paintings),...P(0,1.133,.097),.614,.84,1,a,141,-.167)
   box(wood,...P(0,1.614,-.014),.149,.08,.116,a,105)
   cyl(pale,...P(.592,.13,.137),.101,.088,.259,10,60)
   for(let i=0;i<6;i++)beam(wood,P(.592,.179,.137),P(.595+rnd()*.19-.11,.39+rnd()*.22,rnd()*.187+.02),.008,5,46)
   for(let i=0;i<21;i++)ball(mat(pick(palette)),...P(rnd()-.5,.006,rnd()*.51),.013+rnd()*.026,.004,.012,45)
   solid(x,z,.8,.711,y,y+1.73,a)
 }
 for(const p of [[39.4,129.8,4.8,-.26],[42.8,129.9,4.8,.31],[45.7,129.9,4.8,-.46],[72,128.2,4.8,.48],
   [3,87,4.8,.147],[6,87,4.8,-.31],[65,76.4,4.8,2.85],[-36,58.7,4.8,.25],[-39,58.66,4.8,-.28],
   [84,163,-.018,.23],[86,162.7,-.018,-.29],[113,165,-.018,-1.25],[92.6,53.4,-.034,-1.6],
   [94,55.6,-.034,-1.3],[96,58,-.033,-1.49],[10,-42.3,4.8,2.96]])easel(...p)
 function display(x,z,y,a){
   const P=place(x,z,y,a)
   for(const k of [-1,1]){
     if(!grounded(P,1.48))return
     box(rail,...P(k*1.48,1.21,0),.067,2.45,.089,a,210)
     box(pale,...P(k*1.48,.044,0),.41,.088,.66,a,102)
   }
   box(post,...P(0,1.52,0),3.18,1.579,.137,a,240)
   box(chalk,...P(0,1.52,0),3.055,1.457,.16,a,211)
   box(rail,...P(0,2.421,0),3.36,.062,.541,a,189)
   for(let i=0;i<4;i++)for(const k of [-1,1])instance(plane,pick(paintings),...P(.749*(i-1.5),1.51,k*.086),.688,1.29,1,a+(k>0?0:Math.PI),192)
   solid(x,z,3.09,.34,y,y+2.34,a)
 }
 for(const p of [[-10,129,4.8,.1],[27,126.81,4.8,-.17],[61.5,129,4.8,0],[67,129,4.8,0],[77,129,4.8,-.17],
   [67,60.4,4.8,Math.PI],[5,47,4.8,0],[25,47,4.8,0],[-7,-35,4.8,0],[29,-7.3,4.8,-1.52],
   [213,-5.33,-.04,0],[87,157,-.018,.05],[-107,-208,-.03,1.6],[-138,-250,-.03,0],[-131,145,-.02,0]])display(...p)

 function bench(x,z,y,a,bin=true){
   const P=place(x,z,y,a)
   if(!grounded(P,1.14))return
   for(const k of [-1,1])box(stone,...P(.734*k,.171,0),.21,.378,.481,a,164)
   box(stone,...P(0,.4,0),2.32,.176,.64,a,174)
   solid(x,z,2.32,.63,y,y+.51,a)
   if(!bin||!grounded(P,2.45))return
   for(const k of [-1,1]){
     const X=1.99+k*.21
     box(rail,...P(X,.418,0),.392,.837,.442,a,136)
     box(mat(k>0?0x516e6e:0x537a99,'metal'),...P(X,.374,.225),.373,.498,.027,a,121)
     box(charcoal,...P(X,.733,.217),.265,.121,.041,a,81)
     box(pale,...P(X,.534,.246),.116,.023,.015,a,72)
   }
   box(pale,...P(1.99,.91,0),.92,.113,.53,a,172)
   const [X,Y,Z]=P(1.99,0,0)
   solid(X,Z,.95,.56,Y,Y+1,a)
 }
 for(const p of [[39,169,-.02,3.14],[28.6,151,-.014,-.43],[89,174,-.02,-1.61],[8,176,-.02,-.18],[-9,176,-.02,0],
   [103,194,-.02,.15],[106,152,-.02,1.56],[43,130.36,4.8,0,false],[75,131,4.8,0],[-1,129,4.8,0],
   [37,50,4.8,0],[-6,49,4.8,0],[33.5,84,4.8,.11],[90,125.45,4.8,Math.PI],[88,30,-.05,1.47],
   [90,69,-.05,1.66],[111,89,-.05,.1,false],[-48,95,-.05,.35],[-58,-19,-.05,1.52],[-109,-233,-.05,1.6],
   [-115,-291,-.05,-1.62],[47,-230,-.05,0],[-1,-193,-.05,0]])bench(...p)
 const L=new T.CircleGeometry(1,6).rotateX(-Math.PI/2)
 const leaf=[0xe7b55e,0x7b612e,0xc17029,0xe7753c,0x907a3b,0x6c6d31,0x88913a].map(color=>mat(color))
 for(let i=0;i<3280;i++){
   const [x,z]=pick([[21,176],[4,174],[39,174],[11,170],[108,161],[90,182],[89,142],[121,164],[65,179],[26,155],...shoreWalk])
   const y=z>140?-.011:-.012,d=rnd()*9+.6,a=rnd()*tau,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d
   if(z<132&&X>x+1.3||!nav.clear(X,0,Z))continue
   instance(L,pick(leaf),X,y,Z,.031+rnd()*.064,1,.016+rnd()*.022,rnd()*tau,49,(rnd()-.5)*.18)
 }

 // Luminous pools and narrow spots share the same circuit as their fixtures.
 const haloTex=canvasMap(128,128,(g)=>{
   const gradient=g.createRadialGradient(64,64,0,64,64,64)
   for(const [u,b] of [[0,.98],[.18,.75],[.49,.34],[.81,.04],[1,0]])gradient.addColorStop(u,'rgba(255,246,236,'+b+')')
   g.fillStyle=gradient;g.fillRect(0,0,128,128)
 })
 const pool=new T.MeshBasicMaterial({map:haloTex,color:0xffb768,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const redLight=pool.clone();redLight.color.set(0xff6722)
 const groundPlane=new T.PlaneGeometry().rotateX(-Math.PI/2)
 const wash=(x,y,z,w,d)=>instance(groundPlane,pool,x,y+.018,z,w,1,d)
 // The spots sample the exact base transforms of the road lamp instances.
 const roadWash=pool.clone()
 roadWash.color.set(0xffc184)
 ctx.roadLight=(x,y,z,ry)=>instance(groundPlane,roadWash,x,y,z,17.5,1,23.9,ry)
 function lamp(x,z,h=4.7,y=-.04){
   if(!nav.clear(x,0,z)||nav.support(x,z,1e3)>.1)return
   cyl(post,x,y+.5*h,z,.049,.084,h,9,341)
   cyl(rail,x,y+.21,z,.136,.189,.47,9,151)
   cyl(glow,x,y+h-.16,z,.172,.113,.408,10)
   cyl(post,x,y+h+.055,z,.247,.257,.083,10,362)
   wash(x,y+.04,z,h*2.35,h*2.35)
   solid(x,z,.182,.182,y,y+h)
 }
 for(const q of [[-11,174],[14,179],[43,175],[76,181],[118,175],[95,192],[21,199],[56,209],
  [104,213],[99,131],[171,205],[109,85],[86,41],[156,35],[130,1],[171,-56],[91,65],[100,26],
  [-121,-253],[-135,-250],[-149,-250],[-161,-249],[-124,-354],[-146,-354],[-168,-354]])lamp(...q)
 for(let i=0;i<14;i++){
   for(const x of [-188.8,-69,214.4])lamp(x,-92+i*15.5,4.25)
   for(const x of [-117,-15.6,40.9])lamp(x,-364+i*12.4,4.96)
 }
 for(const [x,z,y] of [[13,132,4.8],[41,134,4.8],[55,134,4.8],[72,130,4.8],[113,170,0],[94,170,0],[15,51,4.8],[15,96,4.8],[-38,-223,4.8]]){
   wash(x,y+.015,z,16,11)
 }
 for(const [x,z] of [[65.89,16.5],[54.87,67.6],[87.5,118.2],[106.82,-35],[164.9,-86]]){
   for(let j=-1;j<=1;j++)instance(plane,redLight,x+.19,12.6,z+j*4.6,6.5,12,1,Math.PI/2)
 }
 for(const [z,y] of [[-16.5,.044],[-7.05,.044]]){
   for(let i=0;i<9;i++){
     const x=150+7.13*i
     wash(x,y,z,9.9,6.4)
     box(glow,x,.46,z,.64,.093,.122)
   }
 }
 for(let j=0;j<7;j++){
   const angle=j*Math.PI/7
   const x=149+5.87*Math.cos(angle),z=37+5.22*Math.sin(angle)
   wash(x,.025,z,6.2,6.2)
   cyl(post,x,.174,z,.09,.135,.34,8,135)
   cyl(glow,x,.346,z,.074,.083,.042,8)
 }
 tick((_,__,n)=>{
   pool.opacity=n*.229;redLight.opacity=n*.39;roadWash.opacity=n*.137
   roadWash.visible=redLight.visible=pool.visible=n>.004
 })
 sculptures(ctx);flock(ctx)
}
