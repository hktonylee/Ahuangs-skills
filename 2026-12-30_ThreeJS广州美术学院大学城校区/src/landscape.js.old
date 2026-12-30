import * as T from 'three'
import { buildings } from './layout.js'
import { lake, island, isleBridge, roads, riverbank, shoreWalk } from './landPlan.js'
import { sports } from './landSports.js'
import { plantCampus } from './landTrees.js'

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const v2 = ([x,z]) => new T.Vector2(x,-z)
const smooth=(pts,closed=false,n=5)=>new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),closed).getPoints(pts.length*n).map(p=>[p.x,p.z]).slice(0,closed?-1:undefined)
const shore=smooth(lake,true), isle=smooth(island,true)
const waterside=smooth(shoreWalk)
export const landWaterHeight=-.72
function plate(p,holes=[]){
  const shape=new T.Shape(p.map(v2))
  for(const ring of holes) shape.holes.push(new T.Path(ring.map(v2)))
  return new T.ShapeGeometry(shape).rotateX(-Math.PI/2)
}
function inside(x,z,list) {
  let inPoly=false
  for(let j=list.length-1, i=0;i<list.length;j=i++) {
    const [u,v]=list[j], [a,b]=list[i]
    if((v>z)!=(b>z) && x< u+(a-u)*(z-v)/(b-v)) inPoly=!inPoly
  }
  return inPoly
}
function distPath(x,z,path){
  let d=Infinity
  for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[a,b]=path[i],dx=a-u,dz=b-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
    const X=x-u-t*dx,Z=z-v-t*dz
    d=Math.min(d,X*X+Z*Z)
  }
  return Math.sqrt(d)
}
// Parallel edges at the bisectors, so a curved path has no open wedges.
function offset(path,delta) {
  return path.map(([x,z],i)=>{
    const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)]
    const s=delta/Math.hypot(d-b,c-a)
    return [x+(d-b)*s,z-(c-a)*s]
  })
}
function layers(ctx){
  const found=new Map()
  function add(mat,y,poly,holes=[]){
    const geo=plate(poly,holes)
    let group=found.get(mat)
    if(!group)found.set(mat,group={p:[],uv:[],idx:[]})
    const start=group.p.length/3,P=geo.attributes.position
    for(let i=0;i<P.count;i++){
      const x=P.getX(i),z=P.getZ(i)
      group.p.push(x,y,z)
      group.uv.push(x*.15,-z*.15)
    }
    for(let i of geo.index.array)group.idx.push(i+start)
    geo.dispose()
  }
  function strip(mat,y,path,w,off=0) {
    if(path.length<2)return
    add(mat,y,offset(path,off+w*.5).concat(offset(path,off-w*.5).reverse()))
  }
  function patch(mat,y,x,z,w,d){
    add(mat,y,[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]])
  }
  function flush(){
    for (const [mat,g] of found){
      const a=new T.BufferGeometry()
      a.setAttribute('position',new T.Float32BufferAttribute(g.p,3))
      a.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2))
      a.setIndex(g.idx)
      a.computeVertexNormals()
      // Separate layered road paint, asphalt, paths and subgrade by a
      // few depth units, also when their physical height is subpixel.
      // Use a private material so the bias never affects upright masonry.
      const material=mat.clone()
      material.onBeforeCompile=mat.onBeforeCompile
      material.customProgramCacheKey=mat.customProgramCacheKey
      const bias=({plain:0,asphalt:2,wet:5,concrete:7,tile:10,rock:13,grass:17})[mat.name]??0
      material.polygonOffset=bias!==0
      material.polygonOffsetUnits=bias
      const obj=new T.Mesh(a,material)
      obj.renderOrder=10+bias
      obj.receiveShadow=true;obj.name='地面 · '+mat.name
      ctx.add(obj)
    }
  }
  return {add,patch,strip,flush}
}

function waterway(ctx,F){
  const {mat,solid,box,cyl,beam}=ctx
  const stone=mat(0x908978,'rock'), cap=mat(0xbcb9ab,'concrete'), steel=mat(0x6f7a7c,'metal')
  const g=plate(shore,[isle])
  ctx.water(g,landWaterHeight)
  for(const line of [shore,isle]) {
    for(let i=0;i<line.length;i++){
      const a=line[i], b=line[(i+1)%line.length]
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=dist(a,b),ry=Math.atan2(b[0]-a[0],b[1]-a[1])
      box(stone,x,-.56,z,.33,1.02,d+.08,ry)
      box(cap,x,-.057,z,.44,.16,d+.08,ry,190)
    }
  }
  const [[x0,z0],[x1,z1]]=isleBridge
  const bridgeLength=dist(...isleBridge),angle=Math.atan2(x1-x0,z1-z0)
  const middle=[(x0+x1)/2,(z0+z1)/2]
  const sx=Math.sin(angle),cz=Math.cos(angle)
  const pt=(u,h,v)=>[middle[0]+u*cz+v*sx,h,middle[1]-u*sx+v*cz]
  box(stone,...pt(0,-.246,0),3.45,.48,bridgeLength,angle)
  const n=Math.ceil(bridgeLength/.44)
  for(let i=0;i<n;i++)box(cap,...pt(0,-.02,(i+.5)*bridgeLength/n-bridgeLength/2),3.54,.05,bridgeLength/n-.008,angle,145)
  for(const side of [-1,1]){
    const u=side*1.66
    solid(pt(u,0,0)[0],pt(u,0,0)[2],.11,bridgeLength,-.01,1,angle)
    for(const y of [.2,.69,1]) beam(steel,pt(u,y,-bridgeLength/2),pt(u,y,bridgeLength/2),.035,7,190)
    for(let j=0;j<14;j++)cyl(steel,...pt(u,.5,bridgeLength*(j/13-.5)),.042,.052,1,8,190)
  }

  box(cap,178.5,-.37,-11.75,67,.68,10.3)
  for(const side of [-1,1]){
    const z=-11.75+side*4.77
    box(cap,178.5,.14,z,67,.35,.39)
    box(steel,178.5,1.07,z,67,.115,.13)
    solid(178.5,z,67,.22,-.3,1.15)
    for(let i=0;i<42;i++)box(steel,145+i*67/41,.675,z,.1,.81,.12,0,235)
    for(const y of [.49,.68,.87])box(steel,178.5,y,z,67,.05,.05,0,235)
    for (const x of [155,169,183,197])cyl(stone,x,-.7,z-side*.6,.52,.39,.94)
  }

  // Clip the entire water body (not just a perimeter), subtract both decks
  // and the island. This also rejects double-click landings in open water.
  const rings=[shore,isle]
  const slices=.42
  const intersects=(poly,z,xs)=>{
    for(let i=0;i<poly.length;i++){
      const [a,b]=poly[i],[u,v]=poly[(i+1)%poly.length]
      if((b>z)!=(v>z))xs.push(a+(z-b)*(u-a)/(v-b))
    }
  }
  for(let z=-145;z<207;z+=slices){
    if(Math.abs(z+11.75)<4.9)continue
    const xs=[]
    for(const ring of rings)intersects(ring,z,xs)
    xs.sort((a,b)=>a-b)
    for(let j=0;j+1<xs.length;j+=2){
      const run=(a,b)=>{if(b>a)solid((a+b)/2,z,b-a,slices+.001,-3,.25)}
      if(z>=z0-.2&&z<=z1+.2){
        const center=x0+(z-z0)*sx/cz
        run(xs[j],Math.min(xs[j+1],center-1.75/cz))
        run(Math.max(xs[j],center+1.75/cz),xs[j+1])
      } else run(xs[j],xs[j+1])
    }
  }
  // Shallow waterside overlook at the end of the axial garden stair.
  F.add(cap,.01,[[92,38],[105,38],[108.5,39],[108,41.7],[106,43.1],[94,47]])
  const piers=[[102,39.5],[105,39.5],[105,42]]
  for(const [x,z] of piers)cyl(steel,x,.395,z,.055,.06,.79)
}

function ground(ctx,F){
  const {mat,box}=ctx
  const lawn=mat(0x65834d,'grass'),gravel=mat(0x827f70,'rock'),dark=mat(0x575754,'asphalt'),paver=mat(0xbebbb3,'wet'),grey=mat(0x979790,'tile'),walk=mat(0xa4a59a,'tile')
  const white=mat(0xe1ddd1), yellow=mat(0xeab458),edge=mat(0x93938d,'concrete')
  F.add(lawn,-.052,[[-3420,-3420],[3420,-3420],[3420,riverbank(3420)],[-525,riverbank(-525)],[-3420,riverbank(-525)+.081*2895]],[shore])
  F.add(lawn,-.028,isle)
  // Buildings and two-level courtyards have covered hardscape.
  for (const b of buildings) F.patch(grey,-.041,b.x,b.z,b.w+3,b.d+3)
  F.patch(grey,-.04,16,12,83,240)
  F.patch(grey,-.04,91,-61,73,87)
  F.patch(grey,-.04,-51,-7,33,28)
  F.patch(grey,-.04,135,-75,58,41)
  F.patch(grey,-.04,-63,-269,86,164)
  for (const x of [-82,-42])for(const z of [-234,-281,-328])F.patch(lawn,-.028,x,z,30,14)
  const plaza=[[-19,124],[100,122],[109,132],[116,142],[123,143],[123,198],[111,203],[105,221],[75,214],[53,206],[25,199],[0,191],[-15,184]]
  F.add(paver,-.018,plaza)
  F.add(paver,-.021,[[-18,178],[123,219],[127,236],[-18,195]])
  F.add(paver,-.018,[[113,196],[178,196],[177,217],[137,216],[108,208]])
  F.patch(paver,-.018,-79,140,172,16)
  F.patch(paver,-.018,148,129,51,24)
  F.patch(walk,-.017,65,41,51,5)
  // The apron is already part of the large plaza polygon. Its former
  // second surface was coplanar over the museum forecourt. The expansion
  // joints are now filtered inside the paving material itself.
  const path=(path,width=2.55)=>F.strip(walk,-.023,path,width)
  path(waterside)
  path(smooth([[91,9],[112,2.8],[130,2.1],[137.2,4],[138,-8]]),2.35)
  path(smooth([[136,-5],[164,-24],[171,-54],[172,-89],[169,-126],[181,-147],[194,-142],[204,-108],[209,-77],[211,-20]]),2)
  path(smooth([[112,90],[105,106],[105,128],[104,143]]),3.1)
  path(smooth([[92,75],[89,81],[83,84],[78,98],[81,124]]),2.6)
  path(smooth([[144,22],[151,28],[158,34],[156,40],[149,44],[140,38],[144,29],[144,22]]),1.65)
  path(smooth([[200,-8],[211,16],[207,109],[201,190],[190,218],[174,213]]),2.2)
  path([[-146,331-.267*146],[270,331+.267*270]],3.1)
  path([[-114,274-.267*114],[240,274+.267*240]],2.5)
  for(let i=0;i<roads.length;i++){
    const r=roads[i],{points:p,w}=r, highway=i<4
    const y=-.014+i*.0003
    if(highway)F.strip(walk,-.03,p,w+7)
    else F.strip(edge,-.024,p,w+.54)
    F.strip(dark,y,p,w)
    if(highway){
      for(const sign of [-1,1]){
        F.strip(white,.001,p,.14,sign*(w/2-.5))
        F.strip(yellow,.001,p,.13,sign*.18)
      }
      for(let j=1;j<p.length;j++){
        const [x,z]=p[j-1],[u,v]=p[j],d=dist(p[j],p[j-1])
        const ry=Math.atan2(u-x,v-z)
        for(let k=3;k<d-2;k+=9)for(const side of [-1,1]){
          const offset=side*(w/4)
          const a=x+(u-x)*k/d+Math.cos(ry)*offset,b=z+(v-z)*k/d-Math.sin(ry)*offset
          if(Math.abs(a)<550&&Math.abs(b)<640)box(white,a,-.007,b,.13,.018,3.9,ry,460)
        }
      }
    }
  }
  for (const [x,z,angle] of [[-18.7,207.73,0],[-112,-140,.02],[32,222,-.27],[239,-12,Math.PI/2]]) {
    for(let n=-10;n<=10;n++)box(white,x+n*.8*Math.sin(angle),-.002,z+n*.8*Math.cos(angle),5,.018,.41,angle,450)
  }
  F.patch(gravel,-.043,-4,-390,86,16)
  // Reserved maintenance access and the museum entrance.
  F.patch(grey,-.038,177,223,12,28)
}


// Edge channels, blind guidance ribs and replacements of individual
// 1080 × 740 mm granite slabs. The nominal eye/foot plane stays at zero.
function hardscape(ctx,F){
  const {box,mat}=ctx
  const edge=mat(0xa5a398,'concrete')
  const drain=mat(0x373c3b,'metal'), grille=mat(0x625f53,'metal')
  const tactile=mat(0xb59659,'concrete'),rib=mat(0xcab67e,'concrete')
  const fill=mat(0x424844,'asphalt')
  function frame(x,z,ry) {
    const s=Math.sin(ry),c=Math.cos(ry)
    return (u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v]
  }
  function grate(x,z,ry) {
    const p=frame(x,z,ry)
    box(drain,...p(0,-.018,0),.39,.026,.81,ry,110)
    for(const s of [-1,1])box(grille,...p(s*.18,-.004,0),.023,.036,.82,ry,67)
    for(let i=-6;i<=6;i++)box(grille,...p(0,-.004,i*.062),.34,.034,.024,ry,57)
  }
  function curb(start,end,width,interval,ignore){
    const [x,z]=start,[u,v]=end,d=dist(start,end),ry=Math.atan2(u-x,v-z),p=frame(x,z,ry)
    const n=Math.ceil(d/interval)
    for(let j=0;j<n;j++){
      const f=(j+.5)*d/n
      for(const s of [-1,1]){
        const q=p(s*(width/2+.118),.004,f)
        if(ignore(q[0],q[2],s))continue
        box(edge,...q,.218,.122,d/n-.031,ry,157)
        if(j%4===1){
          const [X,_,Z]=p(s*(width/2-.29),0,f)
          grate(X,Z,ry)
        }
      }
    }
  }
  curb([-180,162.6],[217,273.76],22,5.2,(x,z)=>Math.abs(x+18.7)<8||Math.abs(x-35)<6||x>214)
  curb([-18.86,141],[-18.86,192],7,3.4,()=>false)
  curb([55,-11.74],[145,-11.74],9.4,3.4,(x,z)=>Math.abs(x-116)<7||Math.abs(x-89)<3)
  curb([212,-11.74],[229,-11.74],9.4,3.4,()=>false)
  curb([-112,-359],[-112,-164],8.95,4.75,(x,z)=>[-329,-255,-180].some(a=>Math.abs(z-a)<6))
  curb([232,180],[237,48],16,4,()=>false)
  curb([237,48],[241,-55],16,4,(x,z)=>Math.abs(z+11.7)<8)
  const street=-Math.atan(.28),p=frame(0,213,street)
  for(const [a,b] of [[-119,-25],[-12,32],[40,181]]){
    const len=b-a
    box(tactile,...p(a+len/2,-.021,-12.72),len,.036,.347,street,169)
    for(let k=0;k<len;k+=1.36)for(const v of [-.105,0,.105]){
      box(rib,...p(a+k+.66,-.002,v-12.72),1.282,.014,.029,street,61)
    }
  }
  for(const [x,z] of [[6,161],[33.2,182.6],[49,172],[55,168],[67,179.2],[85,159.9],[94,168.6],[87,188.7],[116.03,180.2],[113.6,150.3]]){
    const X=Math.round(x/1.08)*1.08,Z=Math.round(z/.74)*.74
    F.patch(drain,-.004,X,Z,.54,.37)
    for(let j=-4;j<=4;j++)box(grille,X+j*.057,-.003,Z,.023,.023,.367,0,55)
  }
  // Short runs of replacement slabs follow the same UV origin as gStyle=1.
  for(const [x,z,d,angle] of [[24.3,177.97,2,.012],[13.5,165.39,2,-.014],[36.18,175.01,1,.019],[32.94,176.49,2,-.011],[64.26,178.71,1,.009],[48.06,168.35,3,.004],[95.58,167.61,2,.015],[107.46,161.69,4,-.01]]){
    for(let j=0;j<d;j++)box(mat(j%2?0xaba9a4:0xc6c3b9,'wet'),x+j*1.08,-.052,z,1.077,.083,.736,0,98,angle,angle*.53)
  }
  for(const [x,z,w,d] of [[-17,163,2.9,2],[-20.1,131.5,1.5,2.8],[83,-10,2.7,2.1],[119,-10,3.63,1.09],[215,-13,1.91,1.81],[-110.9,-183,1.4,3.2],[-112,-320,4,1.7]]){
    F.add(fill,-.006,[[x-w/2,z-d/2],[x+w/2,z-d/2+.09],[x+w/2-.12,z+d/2],[x-w/2,z+d/2+.05]])
  }
}


// Iron access covers are local geometry, preserving their depth and wet
// grazing reflection when approached on foot. Four rings of cast tread.
function accessCovers(ctx) {
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=384
  const g=sheet.getContext('2d')
  g.translate(192,192)
  function ring(radius,c,width=2){
    g.strokeStyle=c;g.lineWidth=width;g.beginPath()
    g.arc(0,0,radius,0,Math.PI*2)
    g.stroke()
  }
  g.fillStyle='#514c43';g.fillRect(-192,-192,384,384)
  for (const [radius,color,width] of [[183,'#161916',8],[176,'#917e6e',3],[169,'#181d1d',2],[56,'#94806c',5],[49,'#191d1e',3]])ring(radius,color,width)
  for(let j=0;j<5;j++){
    const radius=69+j*22,count=21+6*j
    g.save()
    for(let k=0;k<count;k++){
      g.rotate(Math.PI*2/count)
      g.save();g.translate(radius,0);g.rotate(.77)
      g.fillStyle='#222421';g.fillRect(-5,-10,13,20)
      g.fillStyle='#978b73';g.fillRect(-6,-11,10,18)
      g.fillStyle='#6c6b61';g.fillRect(-5,-9,8,16)
      g.restore()
    }
    g.restore()
  }
  for(const sign of [-1,1]){
    g.fillStyle='#171a1a';g.fillRect(137*sign-7,-17,14,34)
    g.fillStyle='#a69882';g.fillRect(137*sign-8,15,16,3)
  }
  g.textBaseline='middle';g.textAlign='center'
  g.font='bold 34px "PingFang SC", "Microsoft YaHei", sans-serif'
  g.fillStyle='#161714';g.fillText('雨水',2,3)
  g.fillStyle='#bcae98';g.fillText('雨水',0,0)
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const lid=new T.MeshStandardMaterial({map,metalness:.44,roughness:.42,bumpMap:map,bumpScale:.008})
  const face=new T.CircleGeometry(.358,36).rotateX(-Math.PI/2)
  const ringMat=ctx.mat(0x625e54,'metal')
  for(const [x,z] of [[16.2,169.46],[29.16,163.54],[42.12,157.62],[50.76,174.64],[55.08,192.4],
    [78.84,171.68],[88.56,153.92],[99.36,181.3],[118.8,184.26],[-18.3,174.5],[-17,155],[-20.3,110],
    [62.8,42],[111.2,-10],[126.1,-11.1],[55,-31],[-111,-267],[-115,-350],[-64,-368],[38,-306]]){
    ctx.cyl(ringMat,x,-.017,z,.371,.382,.039,24,94)
    ctx.instance(face,lid,x,.004,z,1,1,1,Math.sin(x+z)*2.3,94)
  }
}

export function buildLandscape(ctx){
  const F=layers(ctx)
  ground(ctx,F)
  hardscape(ctx,F)
  accessCovers(ctx)
  waterway(ctx,F)
  sports(ctx,F)
  F.flush()
  const blocked=(x,z,buffer=1)=>{
    if(inside(x,z,shore) || z>riverbank(x)-2) return true
    if(Math.abs(x-15)<6&&z<132&&z>-218)return true
    for(const b of buildings)if(Math.abs(x-b.x)<b.w/2+buffer&&Math.abs(z-b.z)<b.d/2+buffer)return true
    for(const r of roads)if(distPath(x,z,r.points)<r.w/2+buffer)return true
    return distPath(x,z,waterside)<buffer+1.12
  }
  plantCampus(ctx,{blocked,waterside,inside,distPath,shore})
}
