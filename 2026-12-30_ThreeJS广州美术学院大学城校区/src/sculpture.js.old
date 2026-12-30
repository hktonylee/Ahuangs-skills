import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import {canvasMap} from './archKit.js'
import inscription from '../assets/inscription.svg'

// Assemble clay volumes in a scalar field, then extract a continuous, chiseled
// bronze or granite surface. Blending radii are given in metres.
function model(res,size,offset,material,sculpt,roughness){
 const iso=new MarchingCubes(res,material,false,false,74000)
 iso.isolation=0
 const d=size*2/res,H=res*.5,F=iso.field
 F.fill(-1)
 function clay(x,y,z,w,h,l,roll=0,k=.058){
   const ca=Math.cos(roll),sa=Math.sin(roll)
   const X=H+x/d,Y=H+(y-offset)/d,Z=H+z/d
   const lo=(a,t)=>Math.max(1,Math.floor(a-(t+k*2+.075)/d))
   const hi=(a,t)=>Math.min(res-2,Math.ceil(a+(t+k*2+.075)/d))
   const wx=Math.abs(ca*w)+Math.abs(sa*h),hy=Math.abs(ca*h)+Math.abs(sa*w)
   const mx=hi(X,wx),my=hi(Y,hy),mz=hi(Z,l)
   for(let a=lo(Z,l);a<=mz;a++)for(let b=lo(Y,hy);b<=my;b++){
     const dz=(a-Z)*d/l,dy=(b-Y)*d
     for(let c=lo(X,wx);c<=mx;c++){
       const dx=(c-X)*d
       const p=(dx*ca+dy*sa)/w,q=(dy*ca-dx*sa)/h
       const v=(1-Math.sqrt(p*p+q*q+dz*dz))*Math.min(w,h,l)
       const i=c+res*(b+a*res),fall=Math.max(0,k-Math.abs(F[i]-v))
       F[i]=Math.max(F[i],v)+fall*fall/(4*k)
     }
   }
 }
 sculpt(clay)
 const tool=new ImprovedNoise()
 for(let i=0;i<F.length;i++)if(F[i]>-.23){
   // Tool marks have fixed dimensions across the three mesh resolutions.
   const x=(i%res-H)*d,y=((i/res|0)%res-H)*d,z=((i/(res*res)|0)-H)*d
   const knife=tool.noise(3*x+y-1.8*z,7*y-4*x,6*z+2*y)
   const torn=tool.noise(9*x,14*y,8*z)
   F[i]+=roughness*(.89*knife+.37*torn+.65*tool.noise(2*x,3*y,2*z)+.31*(Math.abs(knife)-.32))
 }
 iso.update()
 const out=new T.BufferGeometry()
 for(const name of ['position','normal']){
   const buffer=iso.geometry.attributes[name]
   out.setAttribute(name,new T.BufferAttribute(buffer.array.slice(0,iso.count*3),3))
 }
 out.scale(size,size,size).translate(0,offset,0)
 out.normalizeNormals()
 iso.geometry.dispose()
 const mesh=new T.Mesh(out,material)
 mesh.receiveShadow=mesh.castShadow=true
 return mesh
}
function bronze(e){
 // Withers, shoulder, rib cage, flanks, dewlap, lowered head, and muzzle.
 e(-.85,1.48,0,1.04,.82,.66,-.02,.15)
 e(-1.25,1.617,0,.859,.79,.596,.12,.197)
 e(-1.1,2.217,0,.379,.258,.326,.15,.136)
 e(-1.58,1.907,0,.753,.299,.462,.731,.182)
 e(-.6,2.084,0,.799,.209,.419,-.397,.183)
 e(-.13,1.36,0,1.13,.69,.57,-.12,.18)
 e(.68,1.33,0,.76,.55,.5,-.24,.18)
 e(-1.64,1.41,0,.73,.54,.47,.65,.16)
 e(-1.49,1.05,0,.39,.42,.33,.3,.074)
 e(-2,1.19,0,.36,.41,.38,.21,.06)
 e(-2.07,.929,0,.24,.367,.266,.25,.075)
 e(-1.96,.661,0,.218,.154,.284,-.23,.037)
 for(const k of [-1,1]){
   e(-1.36,1.574,.55*k,.267,.6,.155,-.1,.041)
   e(-1.44,1.583,.616*k,.091,.661,.094,-.094,.035)
   e(-1.014,1.622,.586*k,.137,.553,.151,-.61,.04)
   e(-1.741,1.16,.393*k,.116,.386,.064,-.219,.035)
   e(-1.832,1.345,.397*k,.169,.08,.073,.227,.022)
   e(-2.082,.717,.211*k,.105,.087,.066,-.15,.023)
   e(-1.11,1.27,.58*k,.28,.409,.172,-.11,.038)
   e(.72,1.24,.372*k,.46,.43,.246,.15,.08)
   e(.51,1.278,.526*k,.435,.196,.106,-.74,.059)
   e(-1.926,1.17,.34*k,.161,.112,.068,.51,.022)
   e(-1.67,1.31,.437*k,.22,.092,.088,.6,.041)
   const x=k>0?.005:-.51
   e(-.95+x,.956,.46*k,.166,.422,.16,.43)
   e(-.79+x,.648,.497*k,.152,.143,.144)
   e(-.692+x,.476,.5*k,.1,.298,.114,.419,.034)
   e(-.59+x,.256,.55*k,.133,.102,.127)
   e(-.62+x,.108,.551*k,.17,.122,.152,-.25)
   const o=k===1?.14:-.18
   e(.766+o,.949,.351*k,.372,.207,.17,-.49,.08)
   e(1.066+o,.751,.397*k,.181,.21,.153)
   e(1.23+o,.491,.437*k,.109,.337,.12,.55)
   e(1.374+o,.138,.456*k,.165,.165,.15,-.35)
 }
 for(const [x,y,z,w,h,ang] of [[1.95,.47,0,.73,.49,.18],[2.28,.28,.35,.469,.343,-.05],[1.837,.69,.207,.25,.68,.418],[2.06,.57,-.21,.33,.64,.17],[2.58,.27,.06,.33,.31,0]]){
   e(x,y,z,w,h,.423,ang,.048)
   e(x-.18,y,.27,w*.72,h+.073,.189,ang-.25,.031)
 }
}
function statue(e){
 e(-.03,.48,0,3.08,.65,1.48,-.025,.21)
 e(-.06,.76,0,2.62,.46,1.14,0,.23)
 e(-.03,1.38,-.06,.7,.73,.694,.11,.13)
 e(0,2.14,.01,.796,.961,.91,.045,.119)
 e(.19,1.997,.41,.61,.77,.643,-.06,.07)
 e(.204,1.708,.637,.497,.392,.411,0,.058)
 e(.298,2.023,1.021,.119,.256,.159,.163,.048)
 e(.246,1.694,1.011,.248,.083,.098,0,.03)
 e(.22,1.47,.89,.257,.182,.177)
 e(-.19,2.616,-.02,.94,.738,.915,.116,.08)
 for(let i=0;i<19;i++){
   const t=i*1.199
   e(-.206+.696*Math.cos(t),2.69+.36*Math.sin(2*t),.759*Math.sin(t),.286,.239,.284,t,.081)
 }
 for(const k of [-1,1]){
   e(.238+k*.238,2.31,.926,.235,.098,.114,-k*.133)
   e(.185+k*.28,1.933,.813,.337,.21,.212,.04,.072)
   e(.12+k*.684,2.062,.157,.154,.246,.187)
   e(k*1.806,.65,.033,1.02,.45,1.033,-k*.15,.08)
 }
}
export function sculptures(ctx){
 const {box,ball,add,solid,mat,beam,cyl}=ctx
 const bronzeMat=mat(0x79716d,'bronze')
 const stone=mat(0xcac2b4,'rock'),oxide=mat(0x725144,'metal')
 function piece(fn,res,size,off,m,rough,x,y,z,ry,label){
   const lod=new T.LOD()
   for(const [n,d] of [[res,0],[40,57],[24,180]]){
     const part=model(n,size,off,m,fn,rough)
     lod.addLevel(part,d,.08)
   }
   lod.name=label;lod.position.set(x,y,z);lod.rotation.y=ry;add(lod)
 }
 const rose=[0xb27771,0xae736e,0xb57a72,0xb0756f].map(c=>mat(c,'rock'))
 box(mat(0x78605a,'rock'),54,5.23,140,6.935,.84,2.024)
 for(let i=0;i<4;i++)box(rose[i],54+(i-1.5)*1.744,5.226,140,1.734,.864,2.064)
 box(mat(0xd0a99d,'rock'),54,5.665,140,6.987,.014,2.076)
 const base=new T.Mesh(new RoundedBoxGeometry(6.068,.353,1.734,4,.176),bronzeMat)
 base.position.set(54,5.712,140);base.receiveShadow=base.castShadow=true;add(base)
 solid(54,140,6.99,2.09,4.8,8.1)
 piece(bronze,146,3.15,1.21,bronzeMat,.034,53.82,5.872,140,0,'铜牛')
 for(const k of [-1,1]){
   const points=[[-2.124,1.28,.217],[-2.31,1.248,.405],[-2.376,1.31,.618],[-2.298,1.394,.731],[-2.134,1.499,.77]]
   const curve=new T.CatmullRomCurve3(points.map(([a,b,c])=>new T.Vector3(a,b,k*c)))
   const geo=new T.TubeGeometry(curve,20,.107,10,false)
   const pos=geo.attributes.position
   for(let j=0;j<pos.count;j++){
     const t=Math.floor(j/11)/20
     const v=curve.getPointAt(t)
     const p=new T.Vector3().fromBufferAttribute(pos,j).lerp(v,Math.pow(t,1.31)*.924)
     pos.setXYZ(j,p.x,p.y,p.z)
   }
   geo.computeVertexNormals()
   const horn=new T.Mesh(geo,bronzeMat)
   horn.position.set(53.82,5.872,140);horn.castShadow=true;add(horn)
   ball(mat(0x2e211c,'metal'),51.823,6.998,140+.394*k,.055,.052,.038,100)
   ball(mat(0x372d29,'metal'),51.693,6.52,140+.133*k,.039,.036,.046,84)
 }
 const tail=new T.CatmullRomCurve3([[.9,1.759,.145],[1.348,1.43,.306],[1.442,.861,.532],[1.011,.803,.643],[.875,.862,.626]].map(p=>new T.Vector3(...p)))
 const mesh=new T.Mesh(new T.TubeGeometry(tail,26,.061,7),bronzeMat)
 mesh.position.set(53.82,5.872,140);add(mesh)
 ball(bronzeMat,54.62,6.756,140.593,.165,.093,.076)
 // The stone bust faces the south bank of the island.
 const jade=mat(0x577876,'rock')
 box(jade,149,1.23,37,7.63,2.54,5.73,-.375)
 box(mat(0x84978b,'metal'),149,2.53,37,7.66,.088,5.765,-.375)
 solid(149,37,7.66,5.765,-.3,6,-.375)
 piece(statue,92,3.5,1.6,stone,.045,149,2.42,37,-.375,'湖心石雕')
 // Public student work along the sculpture path.
 const enamel=mat(0xad3422,'metal'),steel=mat(0xbaaca0,'metal')
 const twist=new T.TorusKnotGeometry(.963,.175,99,10,2,3)
 const hoop=new T.TorusGeometry(1,.102,7,45)
 for(const [i,x,z,y] of [[0,106,96,0],[1,83,46,0],[2,64,108,0],[3,-39,49,0],[4,38,-68,4.8],[5,-9,52,4.8],[6,106,151,0],[7,159,211,0]]){
   const dark=mat(0x6b635b,'rock')
   box(dark,x,y+.212,z,2.1,.47,1.643)
   solid(x,z,2.1,1.643,y-.1,y+3.38)
   box(stone,x,y+.25,z+.824,.57,.192,.019,0,82)
   if(i%3===0)ctx.instance(twist,i?steel:enamel,x,y+1.814,z,1,.986,.75,i,.0)
   if(i%3===1)for(let q=0;q<6;q++)ctx.instance(hoop,q%2?steel:oxide,x,y+1.666,z,1.15,1.18,.95,q*.386+.4,0,q*.279)
   if(i%3===2)for(let q=0;q<10;q++)box(q%2?enamel:oxide,x+.61*Math.sin(q*.6),y+1.027+q*.214,z,.496,1.314,.315,q*.32,0,0,.482)
 }

 // Campus lettering is drawn from the school's published vector wordmark.
 const seal=mat(0x484342,'metal'),granite=mat(0xa4a4a5,'rock')
 const angle=-.19
 for(const x of [19.6,24,28.4])box(seal,x,.095,181,.53,.22,.818)
 box(seal,24,.354,181,13.85,.32,.867)
 const block=new T.Mesh(new RoundedBoxGeometry(12.56,1.164,.642,2,.018),granite)
 block.position.set(24.585,.956,181.002);block.rotation.x=angle
 block.castShadow=block.receiveShadow=true;add(block)
 for(const x of [21.07,29.48])box(seal,x,.956,181.002,.009,1.168,.644,0,86,angle)
 box(seal,17.68,.945,181,1.29,1.198,.646,0,0,angle)
 solid(24,181,13.84,1.17,0,1.59)
 const title=canvasMap(2048,212,(g,W,H)=>{
   const paths=[...inscription.matchAll(/ d="([^"]+)"/g)].slice(0,17).map(m=>new Path2D(m[1]))
   g.scale(W/350,H/42)
   for(let pass=0;pass<2;pass++){
     g.fillStyle=pass?'#575651':'#ece5d3'
     paths.forEach((p,i)=>{
       const offset=[0,0,0,0,1,1,2,3,3,4,4,4,5,5,5,5,5][i]
       g.save();g.translate(10+offset*29+(!pass?.34:0),2+(!pass?.64:0))
       g.fill(p);g.restore()
     })
   }
 })
 const plate=new T.Mesh(new T.PlaneGeometry(7.61,.863),new T.MeshStandardMaterial({map:title,transparent:true,roughness:.34,metalness:.47,alphaTest:.26}))
 plate.position.set(25.05,1.033,181.325);plate.rotation.x=angle
 plate.receiveShadow=true;add(plate,265)
 const badge=canvasMap(512,512,(g,W)=>{
   g.translate(W/2,W/2);g.strokeStyle='#d2ccc2';g.lineWidth=9
   for(const rad of [241,228,159]){g.beginPath();g.arc(0,0,rad,0,Math.PI*2);g.stroke()}
   g.textAlign='center';g.fillStyle='#ddd6cc';g.font='bold 43px serif'
   for(const [i,ch] of [...'广州美术学院'].entries()){
     g.save();g.rotate((i-2.5)*.47);g.fillText(ch,0,-179);g.restore()
   }
   g.font='bold 28px Georgia';g.fillText('1 9 5 3',0,124)
   g.font='600 24px Arial'
   for(const [i,ch] of [...'GUANGZHOU ACADEMY OF FINE ARTS'].entries()){
     g.save();g.rotate(-(i-14)*.090);g.fillText(ch,0,195);g.restore()
   }
   g.fillRect(-4,-147,6,48)
   g.fillRect(-26,-107,54,8)
   g.fillRect(-62,-92,126,7)
   g.lineWidth=7;g.beginPath()
   for(let i=0;i<6;i++){
     g.moveTo(-116,-66+i*28);g.lineTo(116,-66+i*28)
     for(const j of [-1,1]){g.moveTo(j*(7+i*20),-73);g.lineTo(j*(7+i*20),76)}
   }
   g.stroke()
 })
 const medallion=new T.Mesh(new T.PlaneGeometry(.854,.854),new T.MeshStandardMaterial({map:badge,alphaTest:.26,transparent:true,metalness:.69}))
 medallion.rotation.x=angle;medallion.position.set(17.68,1.012,181.337);add(medallion,120)
}
