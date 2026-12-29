import * as T from 'three'
import {bridgeX} from './traffic.js'
import {roads,riverbank} from './landPlan.js'
import {rng} from './landFlora.js'

// The tree line is dominant in the aerials yet a long way away from the
// walking route. Layered cutouts preserve the silhouette for 4–24 triangles
// per crown. The same seeded atlas supplies the oblique and overhead lobes.
function woodland(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const brush=canvas.getContext('2d'), r=rng(172)
 for(let i=0;i<106;i++){
   const a=i*2.4,d=Math.sqrt(r()),x=128+(89+8*Math.cos(a*5))*d*Math.cos(a)
   const y=128+(86+8*Math.sin(a*7))*d*Math.sin(a), brightness=.83+.16*r()-y*.0011
   for(let j=0;j<93;j++){
     const b=r()*Math.PI*2,l=Math.sqrt(r())*23
     const n=Math.floor(232*(brightness+(r()-.39)*.39-Math.sin(b)*.119))
     brush.fillStyle='rgb('+n+','+n+','+Math.floor(n*.95)+')'
     brush.beginPath()
     brush.ellipse(x+l*Math.cos(b),y+l*Math.sin(b),2+4*r(),1+r()*2,b,0,Math.PI*2)
     brush.fill()
   }
 }
 const map=new T.CanvasTexture(canvas)
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.393,map,vertexColors:true})
 material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    normal=normalize(normal*faceDirection+mat3(viewMatrix)*vec3(0.,.55,0.));
   `)
 }
 function crown(near){
   const g=new T.BufferGeometry(),p=[],uv=[],no=[],index=[],color=[]
   const count=near?12:2
   for(let j=0;j<count;j++){
     const a=j*(near?2.4:1.65),c=Math.cos(a),s=Math.sin(a)
     const offset=near?(.18+r()*.22)*(1.-j*.051):0
     const dx=c*offset,dz=s*offset
     const width=near?.34+r()*.17:.93,ht=near?.239+r()*.112:.512
     const tilt=near?-.45+r()*2.39:.12
     const base=near?.416+.037*j+.07*r():.61
     for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const x=dx-u*s*width+c*v*width*Math.sin(tilt)
       const z=dz+u*c*width+s*v*width*Math.sin(tilt)
       const y=base+v*ht*Math.cos(tilt)
       p.push(x,y,z)
       uv.push((u+1)*.5,(v+1)*.5)
       const tint=.47+Math.max(.01,y)*1.12
       color.push(tint,tint,tint)
       const n=new T.Vector3(x,.18+y,z).normalize()
       no.push(n.x,n.y,n.z)
     }
     const i=4*j
     index.push(i,i+1,i+2,i,i+2,i+3)
   }
   for(const [name,values,n] of [['position',p,3],['normal',no,3],['color',color,3],['uv',uv,2]])
     g.setAttribute(name,new T.Float32BufferAttribute(values,n))
   g.setIndex(index)
   return g
 }
 return {material,near:crown(true),far:crown(false),wood:new T.CylinderGeometry(.7,1,1,4,1,true)}
}

// Peripheral massing is for parallax. No neighbouring campus is identified
// as a GAFA building. Use a separate, much cheaper shader for its facades.
export function surroundings(ctx){
 const {add,mat,box,beam,tick}=ctx
 const decor=rng(8671)
 const r=rng(39525),choose=a=>a[Math.floor(r()*a.length)]
 const a=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
 const c=new T.Color(), up=new T.Vector3(0,1,0)
 const groups=new Map(),cube=new T.BoxGeometry()
 const night={value:0}
 const facade=new T.MeshLambertMaterial()
 facade.onBeforeCompile=shader=>{
   shader.uniforms.night=night
   shader.vertexShader='varying vec3 vSize, vSpan; varying float vId;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vSpan=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vSize=position*vSpan;
     vId=fract(dot(instanceMatrix[3].xz,vec2(.0455,.3794)));
   `)
   shader.fragmentShader='uniform float night; varying vec3 vSize, vSpan; varying float vId;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     vec3 np=abs(inverseTransformDirection(normal,viewMatrix));
     bool side=abs(vSize.x)/vSpan.x>abs(vSize.z)/vSpan.z;
     vec2 address=vec2(side?vSize.z:vSize.x,vSize.y);
     vec2 dims=vec2(side?vSpan.z:vSpan.x,vSpan.y);
     vec2 bays=max(vec2(1.),floor(dims/vec2(2.15+vId*1.56,3.12)+.5));
     vec2 window=(address/dims+.5)*bays;
     vec2 fj=fract(window);
     float code=fract(52.982*fract(dot(floor(window),vec2(.06711,.005837))+vId*8.15));
     float inset=step(.82,fract((floor(window.x)+.5)/5.));
     float glass=step(.18,fj.y)*step(fj.y,.78)*step(.138,fj.x)*step(fj.x,mix(.95,.736,code));
     float fade=1.-smoothstep(.26,.81,max(fwidth(window.y),fwidth(window.x)));
     if(np.y<.56){
       float vertical=step(28.,vSpan.y)*step(9.,dims.x)*inset;
       float slab=step(.88,fj.y);
       float ledge=step(.78,fj.y)*(1.-slab);
       float air=step(.71,code)*step(.76,fj.x)*step(.18,fj.y)*step(fj.y,.43);
       float ao=mix(.51,1.,smoothstep(0.,6.,address.y+dims.y*.5));
       diffuseColor.rgb*=ao*mix(vec3(1.),vec3(.16,.25,.34)+code*.19,mix(.38,glass,fade));
       diffuseColor.rgb*=1.-.4*vertical+fade*(.09*slab-.34*ledge+.49*air);
       totalEmissiveRadiance+=night*step(.812,code)*mix(.35,glass,fade)*vec3(.41,.213,.071);
       // Scattered skylight on the pale render of the mid-distance residences.
       totalEmissiveRadiance+=diffuseColor.rgb*step(.46,diffuseColor.r)*.134*(1.-night);
     } else {
       float seams=step(.03,fract(address.x*.32));
       diffuseColor.rgb*=mix(.7,1.,seams)*mix(vec3(.78,.75,.71),vec3(1.,.95,.87),vId);
     }
   `)
 }
 tick((_,__,n)=>night.value=n)
 const basic=new T.MeshLambertMaterial()
 const poly=new T.IcosahedronGeometry(1,0)
 const A=poly.attributes.position
 const normals=[]
 for(let i=0;i<A.count;i++){
   const x=A.getX(i),y=A.getY(i),z=A.getZ(i)
   const n=new T.Vector3(x*1.3,y+.47,z*1.3).normalize()
   normals.push(n.x,n.y,n.z)
 }
 poly.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 function put(geo,m,color,x,y,z,w,h,d,angle=0){
   const key=[geo.id,m.id,Math.floor(x/690),Math.floor(z/690)].join(':')
   if(!groups.has(key))groups.set(key,{geo,m,matrices:[],tints:[]})
   const entry=groups.get(key)
   entry.matrices.push(...new T.Matrix4().compose(a.set(x,y,z),q.setFromAxisAngle(up,angle),s.set(w,h,d)).elements)
   c.set(color);entry.tints.push(c.r,c.g,c.b)
 }
 const build=(x,z,w,d,h,m,color,angle=0,base=0)=>put(cube,m,color,x,base+h*.5,z,w,h,d,angle)
 const buildings=[0xbab7ae,0xd2cfc1,0xb6b4a9,0xd0c2af,0xa9a29b,0xb6ada0,0x939ea6,0xa29586,0xc4bcb1]
 const roofs=[0x9e5b46,0x7c8d92,0xc7b6a9,0x717d84,0xa08d7a,0xb4b0a2,0xb6af9d,0x916854]
 function mass(x,z,w,d,h,ry,detail=0){
   const highway=bridgeX(z)
   if(Math.abs(highway-x)<Math.max(w*.68+31,65))return false
   build(x,z,w,d,h,facade,choose(buildings),ry)
   if(detail>0){
     const hue=choose(roofs)
     build(x,z,w+.5,d+.5,.48,basic,hue,ry,h)
     const h2=1.2+r()*1.65,coat=choose(buildings)
     const u=(decor()-.5)*w*.63,v=(decor()-.5)*d*.605
     const local=(a,b,w,d,t,tint,elev=0)=>build(x+a*Math.cos(ry)+b*Math.sin(ry),z-a*Math.sin(ry)+b*Math.cos(ry),w,d,t,basic,tint,ry,h+.45+elev)
     if(decor()>.155) local(u,v,w*(.183+decor()*.18),d*(.23+decor()*.151),h2,coat)
     if(detail>1){
       // Enclosed roof terraces, blue sheet awnings, condensers and tanks.
       for(const k of [-1,1]){
         local(0,d*.49*k,w,.19,.46,coat)
         local(w*.49*k,0,.19,d,.46,coat)
       }
       if(decor()<.51)local(-u,-v,w*.381,d*.372,1.21,decor()>.33?0x5c8397:0x9b9a99)
       if(decor()<.74)for(let i=0;i<1+3*decor();i++)
         local(w*.39,-d*.22+1.27*i,.831,.958,.89,0xadacaa)
       if(decor()<.58)put(tank,basic,0x809397,x-w*.33,h+1.43,z-d*.34,.77,2.03,.77)
       local(0,d*.497,w,1.08,.419,0x515856,-h+3.22)
     }
     if(detail>1){
       const u=Math.sin(ry)*d*.3,v=Math.cos(ry)*d*.3
       build(x+u,z+v,w*.43,d*.16,.6,basic,choose(roofs),ry,h+.42)
       const dx=Math.sin(ry)*d*.5,dz=Math.cos(ry)*d*.5
       for(let f=3;f<h-1;f+=3.22)build(x-dx,z-dz,w*.89,1.25,.27,basic,0xc3beb6,ry,f)
     }
   }
   return true
 }
 const tank=new T.CylinderGeometry(.92,1,1,9)
 // Compact village grain immediately outside the eastern perimeter.
 for(let row=0;row<24;row++)for(let col=0;col<32;col++){
   const x=268+col*15.3-row*.865+r()*1.4, z=-72+row*16.39+col*1.2+r()
   if(col===0||col===1&&row>12)continue
   if(z>177+.26*x || z>224+.14*x||r()<.17||row===8||col===12||row===17)continue
   if((x-408)**2+(z-81)**2<47**2)continue
   build(x,z,15.9,17.3,.16,basic,decor()>.32?0x64655f:0x70685e,-.071,-.147)
   mass(x,z,10+r()*4,11+r()*4,6+r()*15,-.134+r()*.13,x<518?2:1)
 }
 for(const j of [8,17]) {
   build(490,-72+j*16.39+17.1,451,9,.09,basic,0x656154,-.074,-.062)
   build(490,-72+j*16.39+17.1,448,5.8,.097,basic,0x454649,-.074,-.06)
 }
 // Test projected half-width of an oriented plan against each road segment.
 const routes=roads.slice(0,4).flatMap(({w,points})=>points.slice(1).map(([x,z],i)=>{
   const [u,v]=points[i],len=Math.hypot(x-u,z-v)
   return {u,v,x:(x-u)/len,z:(z-v)/len,len,width:w*.5+2}
 }))
 function inRoad(x,z,w,d,angle){
   const c=Math.cos(angle),s=Math.sin(angle)
   return routes.some(t=>{
     const along=t.x*(x-t.u)+t.z*(z-t.v)
     if(along<-(w+d)*.5||along>t.len+(w+d)*.5)return false
     return Math.abs(t.x*(z-t.v)-t.z*(x-t.u))<t.width+.5*(w*Math.abs(t.x*s+t.z*c)+d*Math.abs(t.x*c-t.z*s))
   })
 }
 // Vertical faces either side of the central service recess and recessed
 // rooftop machine rooms give the riverside slabs a broken silhouette.
 const chalk=[0xccc6b8,0xb6b3ad,0xadb2b1,0xc6c6bc,0xb5a69e]
 function apartment(x,z,w,d,h,ry,tint,trim=0xddd9cf){
   const c=Math.cos(ry),s=Math.sin(ry)
   const part=(a,b,u,v,y,m,t,base=0)=>build(x+a*c+b*s,z-a*s+b*c,u,v,y,m,t,ry,base)
   part(0,0,w,d,h,facade,tint)
   const loft=decor()*2+2
   for(const j of [-1,1]){
     part(w*.29*j,0,w*.32,d+3,h+1.1,facade,tint)
     part(w*.093*j,0,w*.061,d+3.1,h+1.5,basic,trim)
     part(w*.29*j,0,w*.338,d+3.6,.54,basic,trim,h+1.1)
   }
   part(w*(decor()-.5)*.43,0,w*.39,d*.62,loft,basic,trim,h+1.1)
 }
 // Principal profiles constrained by matching the 001 and 158 aerials.
 for(const [x,z,w,h] of [[-559,-21,32,49],[-560,-85,34,47],[-559,-136,45,45]]){
   apartment(x,z,w,19,h,1.53,0xf3efdf,0xfaf6ee)
   build(x,z,36,w+8,.11,basic,0x77746d,0,-.07)
 }
 apartment(-131,-741,66,33,42,.09,0xf9f6ed,0xfaf6ee)
 build(-212,-767,117,62,30,facade,0xf6f6ed,.09)
 build(-206,-768,86,29,6,basic,0xedebe4,.09,30)
 apartment(241,-278,28,19,48,-.24,0xbcb8b2)
 // Blocks and courtyards west of the elevated road and beyond the dormitories.
 for(const [x,z,angle] of [[-434,-174,.1],[-703,22,.06],[-562,-431,-.41],[-847,-315,.32],
    [-979,-89,.11],[-429,-704,-.56],[125,-690,.04],[382,-650,.15],[871,-233,-.16],
    [912,168,.13],[594,-481,-.43],[660,-82,.19],[-736,-674,.56],[254,-945,.69]]){
   for(let k=-2;k<=2;k++){
     for(const j of [-1,1]){
       const u=j*52+decor()*6,v=k*41+decor()*8
       const h=14+r()*13
       const xp=x+u*Math.cos(angle)+v*Math.sin(angle),zp=z+v*Math.cos(angle)-u*Math.sin(angle)
       if(zp>riverbank(xp)-60)continue
       const w=59+r()*31,d=14+r()*9
       if(inRoad(xp,zp,w,d,angle)||!mass(xp,zp,w,d,h,angle,1))continue
       if(decor()>.64){
         const offset=(w/2-7)*j
         build(xp+offset*Math.cos(angle),zp-offset*Math.sin(angle),16,d+12,h+3.2,facade,choose(buildings),angle)
       }
       build(xp,zp,w+6,d+8,.18,basic,0x716e66,angle,-.148)
       if(decor()<.63)for(let f=3.4;f<h;f+=3.4)
         build(xp+Math.sin(angle)*d*.5,zp+Math.cos(angle)*d*.5,w*.97,1.76,.31,basic,0xc6c1b9,angle,f)
     }
   }
 }
 // Riverbanks, towpath and a few sandbars. Visible from the tour and bridge.
 const south=x=>Math.max(north(x)+465,1060+.16*x+Math.min(0,x)*.34-37*Math.cos(x*.004))
 const north=x=>x< -525?riverbank(-525)-.081*(x+525):riverbank(x)
 const waterLine=[],farLine=[]
 for(let x=-3420;x<=3420;x+=30){
   let bank=north(x)
   waterLine.push([x,bank-4]);farLine.unshift([x,south(x)])
 }
 const flat=(list)=>new T.ShapeGeometry(new T.Shape(list.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
 ctx.water(flat([...waterLine,...farLine.map(([x,z])=>[x,z+7])]),-2.4,true)
 const other=new T.Mesh(flat([...farLine,[-3420,3320],[3420,3320]]),mat(0x516641,'grass'))
 other.position.y=-.22;add(other)
 const edge=mat(0x7a8178,'concrete'),path=mat(0xaeaa99,'tile')
 for(let x=-480;x<=1120;x+=120){
   box(edge,x, -1.92,riverbank(x),124.45,3.9,1.14,-Math.atan(.267))
   box(path,x,.019,riverbank(x)-3.8,124.41,.11,6.44,-Math.atan(.267))
 }
 for(let i=1;i<farLine.length;i++){
   const [x,z]=farLine[i],u=farLine[i-1][1]-z
   put(cube,basic,0x666e55,x+15,-2.1,z+u*.5,Math.hypot(u,30)+1.3,4.1,4,-Math.atan2(u,30))
 }
 const woods=[0x638045,0x688647,0x527540,0x5c8048,0x7c8b49,0x788e4b,0x859b51,0x638345]
 const trees=woodland()
 function forest(x,z,n,rx,rz,h,angle=0){
   for(let i=0;i<n;i++){
     const a=r()*6.283,d=Math.sqrt(r()),w=6+r()*10
     const dx=rx*d*Math.cos(a),dz=rz*d*Math.sin(a)
     const x1=x+dx*Math.cos(angle)-dz*Math.sin(angle),z1=z+dz*Math.cos(angle)+dx*Math.sin(angle)
     if(Math.abs(x1)<1100&&z1<410&&inRoad(x1,z1,w,w,0))continue
     if(x1>241&&x1<264&&z1>-120&&z1<220)continue
     const ht=h*(.6+.71*r())*(1-.22*d)
     const near=Math.abs(x1)<650&&z1>-718&&z1<386
     const geo=near?trees.near:trees.far
     put(geo,trees.material,choose(woods),x1,-.16,z1,Math.min(w,ht*1.12),ht,Math.min(w,ht*1.12)*1.08,a)
     if(near)put(trees.wood,basic,0x685b4c,x1,ht*.28,z1,.27,ht*.59,.27,a)
   }
 }
 for(let i=0;i<150;i++){
   const x=r()*2900-1450,z=r()*1800-1470
   if(z>=north(x)-160||Math.abs(x)<405&&z>-630||x>-560&&x<180&&z>0)continue
   forest(x,z,73,85,62,11+r()*9)
 }
 for(let j=0;j<14;j++){
   const x=-1380+j*206
   forest(x,south(x)+76,173,174,65,18,.24)
   if(x<-565||x>570)forest(x,north(x)-65,170,160,47,16,.25)
 }
 for(const [x,z,w,d] of [[366,819,103,43],[219,640,26,17],[-725,501,39,12],[785,887,124,38]]){
   put(poly,basic,0x586345,x,-4,z,1.16*w,7,1.13*d,.38)
   forest(x,z,100,w,d,16,-.38)
 }
 for(let i=0;i<9;i++){
   const x=r()*1700-845,z=north(x)+116+r()*Math.min(393,south(x)-north(x)-228)
   if(Math.abs(x+365)<65)continue
   const yaw=-.13-r()*.24
   put(cube,basic,0x55423b,x,-1.95,z,43,2.1,8,yaw)
   put(cube,basic,0x373a40,x,-.79,z,33,.45,6,yaw)
   put(cube,basic,0xd2cfc9,x+16,1.2,z+4,6.8,4.5,6,yaw)
 }
 // Clumps break the hard edge of outlying lawns, with room for the roads.
 for(const [x,z,n,w,d,h] of [
   [-405,21,175,74,92,15],[-540,-51,146,126,123,13],[-505,-307,220,166,91,16],
   [-701,-144,180,217,116,15],[-930,-440,193,180,110,16],[-690,11,150,200,49,13],[-285,-610,104,135,66,17],[-85,-694,161,145,104,17],
   [218,-325,59,31,156,16],[350,-140,85,120,51,13],[250,-475,151,132,103,17],[336,-217,146,87,147,14],[294,-111,54,53,32,13],
   [269,48,36,6,97,10],[267,180,26,6,74,10],[474,275,117,198,32,9]
 ])forest(x,z,n,w,d,h)
 // Low rows fill the gaps between the layered masses, leaving the water open.
 for(let i=0;i<304;i++){
   const x=r()*5540-2770,z=r()*5060-2510
   if(Math.abs(x)<1180&&z<1040&&z>-1030||z>north(x)-105&&z<south(x)+120)continue
   const length=3+Math.floor(r()*7),t=11+r()**1.8*48, angle=r()*.51-.21
   for(let j=0;j<length;j++){
     const rx=x+(j%4)*37,rz=z+Math.floor(j/4)*56-(j%4)*37*angle
     if(rz>north(rx)-50&&rz<south(rx)+70)continue
     mass(rx,rz,21+r()*14,17+r()*12,t*(.64+r()*.54),angle)
   }
 }
 // Along the southern bank. Tallest group projects left of the bridge in 316.
 for(const [x,z,w,h,tint] of [[320,1283,44,181,0x837879],[287,1294,33,174,0x897a78],
   [246,1216,43,135,0x7c7776],[201,1206,55,151,0x8f8081],[127,1203,47,115,0x97918f]]){
   apartment(x,z,w,26,h,-.114,tint,0x9c9286)
 }
 for(const [x,z,count,height] of [[363,1390,6,97],[612,1620,6,92],[801,1410,4,77],[1048,1590,4,102],
   [-942,904,6,72],[-1286,1404,7,75],[1010,-1346,8,63],[-1540,-437,5,65]]){
   for(let j=0;j<count;j++)apartment(x+j*43,z+j*7+decor()*31,33,21,height*(.85+.23*decor()),-.16,choose(chalk))
 }
 // Northern skyline. Dense smaller footprints with isolated taller spires.
 const offices=[0x718699,0x81909e,0x848e98,0xa0a3a8,0x8c9da6]
 for(let i=0;i<770;i++){
   const theta=r()*Math.PI*2,dist=2280+r()*960
   const x=Math.cos(theta)*dist,z=Math.sin(theta)*dist
   if(z>north(x)-40&&z<south(x)+25)continue
   mass(x,z,20+r()*22,18+r()*17,16+r()**3*65,.12)
 }
 for(let i=0;i<205;i++){
   const x=-1880+decor()*2340,z=-2290-decor()*700
   const center=Math.exp(-(((x+1550)/391)**2))
   const h=30+decor()**2*(51+83*center)
   const w=14+decor()*16
   build(x,z,w,14+decor()*22,h,facade,choose(offices),.085)
   if(h>106)build(x,z,w*.74,15,7+decor()*11,basic,0x687686,.085,h)
 }
 for(const [x,z,w,h] of [[-1610,-2600,38,204],[-1517,-2660,41,177],[-1416,-2530,26,166],[-653,-2760,56,177],[-699,-2729,35,148]]){
   build(x,z,w,41,h,facade,0x65788b,.12)
   build(x,z,w*.74,32,10,basic,0x728696,.12,h)
 }
 const towerX=-2028,towerZ=-2630
 const rib=mat(0x969699,'metal')
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   beam(rib,[towerX+34*Math.cos(a),0,towerZ+34*Math.sin(a)],
     [towerX+24*Math.cos(a+2.71),152,towerZ+24*Math.sin(a+2.71)],1.95,5)
 }
 for(const [radius,y,h] of [[21,150,9],[7,166,33],[2.8,193,42]])ctx.cyl(rib,towerX,y,towerZ,radius*.72,radius,h)
 const range=new T.PlaneGeometry(7040,1370,140,28).rotateX(-Math.PI/2)
 const P=range.attributes.position
 for(let i=0;i<P.count;i++){
   const x=P.getX(i),z=P.getZ(i)
   const ridge=Math.sin(x*.007+z*.003)+.51*Math.cos(x*.018-z*.007)+r()*.56
   P.setY(i,Math.sin(Math.PI*(z+685)/1370)*(x<0?65+20*ridge:32+11*ridge)-3)
 }
 range.computeVertexNormals()
 const hills=new T.Mesh(range,new T.MeshLambertMaterial({color:0x334736}))
 hills.position.z=2474;add(hills)
 for(const {geo,m,matrices,tints} of groups.values()){
   const mesh=new T.InstancedMesh(geo,m,matrices.length/16)
   mesh.instanceMatrix.array.set(matrices);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3)
   mesh.name='岛外轮廓';mesh.receiveShadow=true;mesh.castShadow=geo===cube||geo===trees.near
   add(mesh)
 }
}
