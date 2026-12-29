// Local rig: +Z forward, X across the shoulders. All dimensions in metres.
// Moving figures and cycles share part pools, never one draw call per student.
import * as T from 'three'
import {createNav} from './motion-nav.js'
import {pitch} from './landPlan.js'

const pi=Math.PI, tau=2*pi
const {sin,cos,sqrt,max,min}=Math
const ink=0x25262a, black=0x1c1c1e, rubber=0x292b2b, silver=0xb1b2ac, cream=0xe8e4d8
const frameColors=[0x859ea0,0x126974,0x2c3c4a,0xd6a52d,0x893936,0x6b7574,0xa3c0bc,0xc7c7c2]
const jackets=[0xd9d6cc,0x33343a,0x5a6e68,0x803f39,0x626d79,0x292833,0xefe9df,0x9da6ad,0x44413a,0xb88752]
const pants=[0x383c44,0x6b7780,0x3f4854,0x323332,0x86847d,0x292a2b,0x4a5360]
const complexions=[0xbb8061,0xdda283,0xd69e7c,0xe0af91,0xb87b5e]
const hair=[0x282221,0x19181a,0x41312a,0x241d1e,0x342823]

// Elliptical sections follow anatomical landmarks. A small, deterministic
// displacement around each cloth ring gives the hems and seams a softer edge.
function loft(rings,n=12,cloth=0) {
  const p=[],idx=[]
  for(let j=0;j<rings.length;j++) {
    const [y,w,d,cz=0]=rings[j]
    for(let i=0;i<n;i++) {
      const a=tau*i/n,k=1+cloth*(.55*sin(a*5+j*.25)+.45*cos(a*3-j))
      p.push(sin(a)*w*k,y,cos(a)*d*k+cz)
      if(j) {
        const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
        idx.push(a,b,b+n,a,b+n,a+n)
      }
    }
  }
  const base=(rings.length-1)*n
  for(let i=1;i<n-1;i++)idx.push(0,i+1,i,base,base+i,base+i+1)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setIndex(idx)
  geom.computeVertexNormals()
  return geom
}

function createParts({add,mat}) {
  const flesh=mat(0xffffff), metal=mat(0xffffff,'metal')
  const all=[]
  function part(geom,n=160,m=flesh) {
    const mesh=new T.InstancedMesh(geom,m,n)
    mesh.name='学生与单车'
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,new T.Color(0xffffff))
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.frustumCulled=false
    mesh.count=0
    add(mesh)
    all.push(mesh)
    return mesh
  }
  const box=part(new T.BoxGeometry(),1400), ball=part(new T.SphereGeometry(1,9,6),1700)
  const pipe=part(new T.CylinderGeometry(1,1,1,6),2200)
  const rim=part(new T.TorusGeometry(1,.036,4,22),350,metal)
  const tyre=part(new T.TorusGeometry(1,.067,5,24),350)
  const arc=part(new T.TorusGeometry(1,.048,5,12,pi),350)
  const leg=part(loft([[-.53,.058,.059],[-.48,.067,.069],[-.43,.063,.064],[-.35,.069,.07],[-.1,.078,.076],[.17,.078,.086],[.41,.074,.071],[.56,.069,.075]],9,.07))
  const thigh=part(loft([[-.58,.071,.078],[-.43,.072,.077],[-.35,.08,.085],[-.22,.077,.085],[.04,.087,.096],[.38,.096,.108],[.57,.09,.105]],9,.05))
  const forearm=part(loft([[-.54,.028,.027],[-.4,.025,.028],[.17,.039,.04],[.45,.036,.04],[.62,.032,.033]],9))
  const sleeve=part(loft([[-.5,.072,.073],[-.46,.073,.073],[-.4,.069,.068],[.03,.075,.081],[.29,.068,.071],[.44,.05,.052],[.5,.032,.035]],9,.07))
  const shirt=part(loft([[-.08,.197,.148],[-.065,.204,.149],[-.048,.198,.145],[.01,.195,.146],[.12,.167,.116],[.21,.164,.12],[.34,.184,.136,.006],[.439,.196,.133,.005],[.504,.209,.125],[.536,.202,.111],[.559,.144,.097],[.588,.074,.065]],14,.045))
  const face=part(loft([[0,.031,.046,.041],[.023,.061,.069,.025],[.068,.075,.086,.009],[.101,.079,.095],[.143,.078,.093],[.177,.074,.088],[.208,.058,.072],[.228,.028,.036]],14))
  const jacket=part(loft([[0,.105,.044],[.025,.139,.059],[.084,.145,.066],[.25,.142,.068],[.344,.13,.064],[.385,.083,.048],[.391,.046,.034]],10))
  const frame=new T.Matrix4(), head=new T.Matrix4(), upper=new T.Matrix4(), local=new T.Matrix4(), world=new T.Matrix4()
  const v=new T.Vector3(), size=new T.Vector3(), dir=new T.Vector3(), axis=new T.Vector3(0,1,0)
  const quat=new T.Quaternion(), euler=new T.Euler(), colors=new Map()
  let parent=frame
  function begin(x,y,z,angle=0,k=1,lean=0) {
    frame.compose(v.set(x,y,z),quat.setFromEuler(euler.set(0,angle,lean,'YXZ')),size.set(k,k,k))
    parent=frame
  }
  function upperBody(hip,z,lean,twist) {
    local.makeRotationFromEuler(euler.set(lean,twist,0,'YXZ')).setPosition(0,hip,z)
    upper.multiplyMatrices(frame,local)
    parent=upper
  }
  function headTilt(x,y,z,turn,tilt) {
    local.makeRotationFromEuler(euler.set(tilt,turn,0,'YXZ')).setPosition(x,y,z)
    head.multiplyMatrices(upper,local)
    parent=head
  }
  function emit(mesh,color) {
    if(mesh.count>=mesh.instanceMatrix.count)return
    world.multiplyMatrices(parent,local)
    mesh.setMatrixAt(mesh.count,world)
    let c=colors.get(color)
    if(!c) colors.set(color,c=new T.Color(color))
    mesh.setColorAt(mesh.count++,c)
  }
  function put(mesh,color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    if(rx||ry||rz)local.compose(v.set(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')),size.set(w,h,d))
    else local.makeScale(w,h,d).setPosition(x,y,z)
    emit(mesh,color)
  }
  function rod(color,a,b,r,mesh=pipe) {
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=dir.length()
    if(length<1e-5)return
    v.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5)
    local.compose(v,quat.setFromUnitVectors(axis,dir.multiplyScalar(1/length)),size.set(r,length,r))
    emit(mesh,color)
  }
  function flush() {
    for(const m of all) {
      m.visible=m.count>0
      if(m.visible)for(const a of [m.instanceMatrix,m.instanceColor]) {
        a.clearUpdateRanges()
        a.addUpdateRange(0,m.count*a.itemSize)
        a.needsUpdate=true
      }
    }
  }
  function clear(){for(const m of all)m.count=0}
  return {put,rod,begin,upperBody,headTilt,flush,clear,box,ball,rim,tyre,arc,leg,thigh,forearm,sleeve,shirt,face,jacket}
}

function cycle(p,color,electric,detail,phase=0,moving=false,spin=0) {
  const {put,rod,box,ball,rim,tyre,arc}=p
  const r=electric?.246:.315
  for(const s of [-1,1]) {
    const z=s*.536
    put(tyre,rubber,0,r*1.067,z,r,r,electric?.64:r,0,pi/2)
    if(detail>0) {
      put(rim,silver,0,r*1.067,z,r*.933,r*.933,r*.933,0,pi/2)
      put(arc,color,0,r*1.067,z,r*1.13,r*1.13,electric?.86:.54,0,pi/2)
      if(electric)rod(ink,[-.062,r*1.067,z],[.062,r*1.067,z],.104)
      if(detail>1) for(let i=0;i<8;i++) {
        const a=i*pi/8-spin,x=cos(a)*r*.928,y=sin(a)*r*.928
        rod(0x838788,[0,r*1.067+y,z+x],[0,r*1.067-y,z-x],.0026)
      }
    }
    for(const b of [-1,1])rod(color,[b*.053,r*1.067,z],[b*.035,s>0?.7:.61,s>0?.42:-.115],electric?.031:.015)
  }
  const pedal=[0,.31,-.04], post=[0,.738,-.135], front=[0,.714,.42]
  rod(color,pedal,post,.025)
  rod(color,pedal,front,electric?.065:.024)
  rod(color,[0,.57,-.11],front,.023)
  rod(color,[0,.31,-.536],pedal,.018)
  rod(ink,post,[0,.836,-.15],.02)
  rod(silver,front,[0,1.029,.375],.018)
  rod(silver,[-.26,1.046,.36],[.26,1.046,.36],.014)
  put(ball,black,0,.847,-.149,electric?.14:.088,.044,electric?.29:.135)
  if(electric) {
    put(box,color,0,.435,-.162,.246,.349,.551)
    put(ball,color,0,.617,-.317,.163,.18,.273)
    put(box,ink,0,.258,.1,.302,.075,.532)
    put(ball,color,0,.923,.403,.166,.107,.105)
    put(ball,cream,0,.933,.498,.073,.068,.02)
  }
  if(!detail)return
  for(const s of [-1,1]) {
    rod(black,[s*.18,1.046,.36],[s*.28,1.046,.36],.02)
    const foot=[s*.104,.31+.158*s*cos(phase),-.04+.158*s*sin(phase)]
    rod(ink,pedal,foot,.01)
    put(box,ink,...foot,.109,.02,.071)
  }
  if(!moving)rod(ink,[-.048,.321,-.17],[-.255,0,-.36],.012)
  if(electric) {
    rod(silver,[.215,1.05,.354],[.286,1.251,.395],.008)
    put(ball,black,.286,1.251,.395,.066,.043,.018)
  } else if(detail>1) {
    put(box,ink,0,.763,.556,.334,.023,.229)
    for(let i=0;i<4;i++) {
      const y=.778+i*.051, w=.17+i*.01, d=.12+i*.006
      for(const s of [-1,1]) {
        rod(ink,[s*w,y,.556-d],[s*w,y,.556+d],.007)
        rod(ink,[-w,y,.556+s*d],[w,y,.556+s*d],.007)
      }
    }
    for(const s of [-1,1])for(const a of [-1,1])rod(ink,[s*.17,.763,.556+a*.12],[s*.2,.932,.556+a*.138],.007)
    rod(ink,[0,.765,.452],[0,.765,.406],.019)
  }
}

// The stance foot travels backwards at road speed. During swing the ankle
// clears the ground and two equal links solve for a forward-bending knee.
function person(p,a,phase,detail,t) {
  const {put,rod,ball,box,leg,thigh,sleeve,forearm,face,shirt,jacket}=p
  const {ride,walk,skin,hair,top,jeans,shoes,style,bag,pack}=a
  const hip=ride?.927:walk?.878-.019*cos(phase*2):.92
  const back=ride?-.15:0, lean=ride?.304:walk?.064:.026
  for(const s of [-1,1]) {
    const u=(phase/tau+(s<0?.5:0))%1
    const footX=s*(ride?.103:walk?.084:.118)
    let footY=.091, footZ=s*.064, angle=0
    if(ride) {
      footY=.31+.158*s*cos(phase)+.09
      footZ=-.09+.158*s*sin(phase)
    } else if(walk) {
      const lift=max(0,(u-.56)/.44)
      footZ=u<.56?.325-.65*u/.56:-.325+.65*lift*lift*(3-2*lift)
      footY+=.117*sin(pi*lift)
      angle=.29*sin(tau*lift)
    }
    const H=[s*.088,hip,back],A=[footX,footY,footZ]
    if(!detail) {rod(jeans,A,H,.074); continue}
    const dy=hip-footY,dz=footZ-back,len=Math.hypot(dy,dz)
    const bend=sqrt(max(.0002,.417*.417-.25*len*len))/len
    const K=[s*.096,(hip+footY)*.5+dz*bend,(footZ+back)*.5+dy*bend]
    rod(jeans,A,K,1,leg);rod(jeans,K,H,.934,thigh)
    put(ball,shoes,footX,footY-.038,footZ+.046,.058,.054,.127,angle,s*.082)
    put(ball,cream,footX,footY-.071,footZ+.05,.057,.019,.133,angle,s*.082)
  }
  put(ball,jeans,0,hip,back,.165,.114,.112)
  const twist=walk?.077*sin(phase+.21):.029*sin(t*.84+a.id)
  const cy=cos(lean),sy=sin(lean)
  // Arms use the real shoulder positions, so a rider's wrists stay on the bar.
  for(const s of [-1,1]) {
    const ax=.201*s, h=hip+.49*cy, z=back+.49*sy-ax*sin(twist)
    const H=[ax,h,z], swing=walk?s*cos(phase)*.149:0
    const E=ride?[s*.27,1.211,.162]:[s*.239,h-.272,z-swing*.61-.043]
    const holdsStrap=!ride&&!walk&&bag!==0&&s===1&&a.id%2===0
    const talking=!ride&&!walk&&s<0&&a.id%3===1
    const W=ride?[s*.219,1.072,.343]:holdsStrap?[s*.159,h-.054,.139]:
      talking?[s*.201,h-.211+.038*sin(t*2+a.id),.241+.017*cos(t*1.4)]:
      [s*.225,h-.501+Math.abs(swing)*.19,z-swing*1.49+.05]
    if(!detail) { rod(top,E,H,.063);rod(skin,W,E,.034);continue }
    rod(skin,E,H,.045)
    rod(top,[E[0],E[1]+.039,E[2]], [ax,h+.048,z],1,sleeve)
    rod(skin,W,E,1,forearm)
    put(ball,skin,W[0],W[1]+(holdsStrap?.035:talking?.006:-.045),W[2]+(talking?.027:.012),.031,.064,.044,ride?-.64:talking?1.06:0)
    if(detail>1 && !holdsStrap && !talking) put(ball,skin,W[0]-s*.021,W[1]-.045,W[2]+.046,.014,.038,.013,-.26)
  }
  p.upperBody(hip,back,lean,twist)
  if(detail) put(shirt,top,0,0,0,1,1,1+.008*sin(t*1.8+a.id))
  else put(ball,top,0,.27,0,.212,.357,.155)
  if(bag===1) {
    put(box,pack,.012,.301,-.182,.466,.686,.083,-.031,0,.064)
    if(detail>0) {
      put(box,ink,0,.299,-.226,.439,.659,.01,-.031,0,.064)
      put(box,pack,.011,.289,-.232,.415,.622,.013,-.031,0,.064)
      put(box,0x9e8059,.093,.526,-.243,.142,.052,.008)
      for(const s of [-1,1])rod(ink,[s*.059,.605,-.171],[s*.059,.702,-.17],.011)
      rod(ink,[-.059,.702,-.17],[.059,.702,-.17],.012)
      rod(0x5a4c3b,[.211,-.066,-.206],[.211,.688,-.207],.042)
      rod(ink,[.211,.667,-.207],[.211,.697,-.207],.046)
    }
  } else if(bag===2) {
    if(detail){
      put(jacket,pack,0,.058,-.166,1,1,1,-.104)
      put(jacket,pack,0,.058,-.231,.89,.47,.64,-.16)
      put(box,0xc6b49a,0,.307,-.259,.076,.034,.007)
    } else put(ball,pack,0,.22,-.167,.15,.217,.097)
  }
  if(detail && bag)for(const s of [-1,1]) {
    const x=s*.138
    rod(pack,[x,.4,-.212],[x,.563,-.043],.021)
    rod(pack,[x,.563,-.043],[x,.553,.064],.022)
    rod(pack,[x,.553,.064],[s*.158,.273,.099],.021)
    rod(pack,[s*.158,.273,.099],[s*.182,.147,-.062],.017)
  }
  if(detail) {
    rod(skin,[0,.548,0],[0,.681,.021],.061)
    put(ball,top,0,.573,0,.09,.028,.079)
  }
  p.headTilt(0,.615,.022,.134*sin(t*.66+a.id*5),ride?-.21:.058+.061*cos(t*.74+a.id))
  if(!detail) {put(ball,skin,0,.109,.005,.084,.119,.105);put(ball,hair,0,.176,-.017,.092,.079,.103);return}
  put(face,skin,0,0,0,1,1,1)
  put(ball,hair,0,.174,-.019,.091,.074,.109)
  put(ball,hair,0,.115,-.062,.085,.089,.076)
  put(ball,hair,.021,.158,.068,.071,.027,.033,.31,-.2,.1)
  if(style===0 || style===1) {
    put(ball,hair,0,.102,-.121,.067,.082,.082)
    put(ball,hair,0,.017,-.158,.048,.148,.049,-.291)
  } else if(style===2) {
    put(ball,ink,0,.188,-.018,.106,.073,.115)
    put(ball,ink,0,.17,.103,.098,.009,.085,.16)
  } else if(style===3) {
    put(ball,hair,0,.071,-.078,.101,.149,.063)
  }
  if(detail>1) {
    for(const s of [-1,1]) {
      put(ball,skin,s*.078,.084,-.002,.015,.027,.019)
      put(ball,hair,s*.032,.107,.089,.014,.0038,.002,0,s*.27,s*.042)
      put(ball,hair,s*.031,.121,.089,.021,.003,.002,0,s*.29,s*.083)
      put(ball,hair,s*.076,.138,-.012,.013,.037,.071)
    }
    put(ball,skin,0,.081,.095,.012,.023,.013,.19)
    put(ball,0x994d43,0,.049,.096,.019,.003,.004)
  }
}

// A pair of tangential semicircles joins the lanes at either end of each
// pedestrian/cycling loop. No teleporting, reversing or 180° snaps.
function position(a,t) {
  if(!a.walk && !a.ride)return a
  const d=a.distance,r=a.r
  let u=(a.offset+t*a.speed)%(2*d+tau*r)
  let forward,side,heading=0,bank=0
  if(u<d){forward=u;side=-r}
  else if(u<d+pi*r){
    heading=(u-d)/r;forward=d+r*sin(heading);side=-r*cos(heading)
    bank=-.16*sin(heading)
  }else if(u<2*d+pi*r){
    forward=2*d+pi*r-u;side=r;heading=pi
  }else{
    heading=pi+(u-2*d-pi*r)/r;forward=r*sin(heading);side=-r*cos(heading)
    bank=.16*sin(heading)
  }
  return {x:a.x+forward*sin(a.angle)+side*cos(a.angle),y:a.y,
    z:a.z+forward*cos(a.angle)-side*sin(a.angle),angle:a.angle+heading,bank:a.ride?bank:0}
}

export function buildPeople(ctx) {
  const parts=createParts(ctx), nav=createNav(ctx), actors=[], parking=[]
  let seed=457
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const choose=arr=>arr[Math.floor(rng()*arr.length)]
  function student(spec) {
    const id=actors.length, ride=!!spec.ride
    actors.push({id,skin:choose(complexions),top:choose(jackets),jeans:choose(pants),hair:choose(hair),
      bag:Math.floor(3*rng()),pack:choose([0x323030,0x272e36,0x68604c,0x47483b,0x3c4544]),
      shoes:rng()<.51?cream:0x262528,style:Math.floor(rng()*6),scale:ride?1:.926+rng()*.11,
      color:choose(frameColors),...spec})
  }
  function group(x,z,angle,y=0,bag=2) {
    const pos=nav.spot(x,z,y,1)
    if(pos && Math.abs(pos.y-y)<.05)student({...pos,angle,bag})
  }
  function loop(x,z,x1,z1,y,ride,off,bag=2,r=ride?1.54:.32) {
    const angle=Math.atan2(x1-x,z1-z),distance=Math.hypot(x1-x,z1-z)
    const spec={x,z,y,ride,walk:!ride,r,distance,angle,offset:off*(2*distance+tau*r),
      speed:ride?2.95+rng()*.51:1.07+rng()*.249,bag}
    // Validate the path against the same walls and bridge rails used by the
    // walk camera. If a new prop crosses a lane, use the longest clear run.
    const point=(d,s)=>[x+d*sin(angle)+s*cos(angle),z+d*cos(angle)-s*sin(angle)]
    let start=0,run=0,longest=0
    for(let i=0;i<=distance+.5;i+=.5) {
      const ok=[-1,0,1].every(s=>{
        const [u,v]=point(i,r*s)
        return nav.clear(u,y,v) && Math.abs(nav.support(u,v,y+.2)-y)<.12
      })
      if(ok)run+=.5
      else run=0
      if(run>longest){start=i-run+.5;longest=run}
    }
    if(longest<(ride?19:7))return
    const clear=ride?2.68:1
    const [u,v]=point(start+clear,0)
    student({...spec,x:u,z:v,distance:longest-2*clear})
  }
  // Open air critiques near the museum and short stops on the waterside.
  for(const q of [
    [34.53,179.25,2.37,0,1],[35.35,178.38,-.74,0,0],[65,173,-1.4,0,2],
    [64,173.7,2.12,0,1],[62.9,173.2,1.29,0,0],[98,164,1.3,0,1],
    [98.5,165,2.08,0,2],[110.6,174.8,1.84,0,2],[110.8,175.57,1.89,0,0],
    [48.7,137.1,.83,4.8,1],[49.3,136.43,.63,4.8,2],[8.9,131,-.4,4.8,1],
    [96.8,66.6,1.4],[97.5,67.15,1.83,0,0],[102.6,40.5,1.1],[104,41,1.31,0,0],
    [104.5,40.5,1.39,0,1],[149.1,44.3,.54],[150.3,44.1,.32,0,0],
    [144.3,14.8,1.5],[112.2,94.2,2.8,0,1],[110.9,93.4,1.3,0,0],
    [-62.9,38.3,-1.7,4.8,1],[-63.1,39.4,-1.4,4.8,2],
    [-153.5,52.6,-1.16,0,0],[-154.7,53.5,2.52,0,2],
    [-83,-218,.24,4.8,2],[-108.72,-250,1.71],[-106,-253,-2.61,0,0],
    [-157,-257,2.1],[6,-230,1.79],[7.05,-230.66,-.58],[16.6,-219.7,-.74,4.8,1]
  ])group(...q)
  // A couple of classmates carry on their conversation at the south gate.
  if(actors.length>=2)Object.assign(actors[1],{style:2,top:0xa56542,jeans:0x3b4249})
  for(const b of [[25,75.8,.12,13.7167],[26.2,75.8,-.34,13.7167],[54,76,-.32,18.175],
    [-17,76.08,-.67,9.2583],[48,125.1,.09,17.96],[56,125.2,.31,22.6333],
    [62,125.1,-.36,22.6333],[61,125,.14,22.6333],[51,110.7,2.51,17.96]])
    group(...b,1)
  for(const route of [
    [36,169.2,96,170.7,0,false,.08,1],[36,169.2,96,170.7,0,false,.824,2],
    [13.8,182.5,-8.1,176.8,0,false,.57,1],[86.9,187,113,179.5,0,false,.55,0],
    [-3.3,132,46,132,4.8,false,.14,1],[15.9,130,15.9,51,4.8,false,.58,1],
    [-60,59.1,7,59.1,4.8,false,.687,0],[-63,30,-63,55,4.8,false,.16,2],
    [131,-10,202,-10,0,false,.73,1],[134,-13,195,-13,0,false,.1,0],
    [83,-11.75,217,-11.75,0,true,.287,2],[87,-11.75,210,-11.75,0,true,.64,0],
    [-30,133.6,-166,133.6,0,true,.83,2],[-30,133.6,-166,133.6,0,true,.34,2],
    [-19.5,193,-19.5,133,0,true,.25,0],[-111,-202,-111,-348,0,true,.768,2],
    [-111,-202,-111,-348,0,true,.3,2],[35.8,-213,35.8,-312,0,true,.41,2],
    [-113,-203,-113,-341,0,false,.45,1],[-113,-203,-113,-341,0,false,.17,0],
    [-131,-252,-174,-252,0,false,.87,1],[-111,-369,-6,-369,0,true,.1,2],
    [-20,-369,-100,-369,0,false,.27,1],[50,-102,-123,-102,0,true,.78,2],
    [16,-222,-71,-222,4.8,false,.027,2],[41,-216,-95,-216,4.8,false,.24,1],
    [24,81,54,81,4.8,false,.26,0],[9,88,8,108,4.8,false,.77,1],
    [-17,75.45,61,75.45,9.2583,false,.32,2],[-21,75.45,54,75.45,18.175,false,.59,1],
    [-38,124.8,65,124.8,17.96,false,.33,2]
  ])loop(...route)
  for(const [x,off,bag] of [[13.8,.33,1],[14.7,.13,2],[17.4,.827,2],[18.6,.678,0]]) {
    student({x,z:-106,y:4.8,r:.28,angle:pi,distance:106,walk:true,bridge:true,
      offset:off*212,speed:1.09+rng()*.25,bag})
  }
  for(const [r,off,speed] of [[39.6,.11,1.7],[42.04,.53,1.58],[44.48,.79,1.31],[40.82,.5,1.45]]) {
    student({x:pitch[0],z:pitch[1]-40,y:0,r,distance:80,angle:0,walk:true,
      offset:off*(160+tau*r),speed,bag:0})
  }
  // Racks are individually spaced and angled, with occasional empty stands.
  for(const [x,z,angle,count] of [
    [-48,141.1,pi,20],[-123,141,pi,16],[96,193.8,0,16],[79,-18,pi,12],
    [-106.5,-206,pi/2,22],[-106.5,-268,pi/2,23],[-169,-185.55,.13,19],
    [43,-231.3,-pi/2,18]
  ]) {
    const dx=cos(angle),dz=-sin(angle)
    for(let i=0;i<count;i++) {
      const d=.813*i
      const u=x+dx*d+(rng()-.5)*.137,v=z+dz*d+(rng()-.5)*.268
      if(rng()<.18 || !nav.clear(u,0,v))continue
      const a=angle+(rng()-.5)*.318
      parking.push({x:u,z:v,y:-.014,angle:a,color:choose(frameColors),electric:rng()<.36})
      ctx.solid(u,v,.51,1.71,0,1.06,a)
    }
  }
  const frustum=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),4.3)
  function offScreen(q,d) {
    if(d<44*44)return false
    bounds.center.set(q.x,q.y+1,q.z)
    return !frustum.intersectsSphere(bounds)
  }
  ctx.tick((dt,t,night,camera)=>{
    const view=camera.position
    const dist2=q=>(q.x-view.x)**2+(q.z-view.z)**2+(q.y-view.y)**2
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    parts.clear()
    if(view.y<237) {
      for(const a of actors) {
        const q=position(a,t), d=dist2(q)
        if(d>225*225 || offScreen(q,d)) continue
        if(a.bridge)q.y=nav.support(q.x,q.z,7.3)
        const detail=d<31*31?2:d<82*82?1:0
        const phase=a.speed ? (t*(a.ride?a.speed*1.67:tau*a.speed*.56/(.65*a.scale))+a.id*3.43)%tau : 0
        parts.begin(q.x,q.y-(q.y<=0?.015:0),q.z,q.angle,a.scale,q.bank||0)
        if(a.ride)cycle(parts,a.color,false,detail,phase,true,t*a.speed/.315)
        person(parts,a,phase,detail,t)
      }
      if(view.y<143)for(const q of parking) {
        const d=dist2(q)
        if(d>140*140||offScreen(q,d))continue
        parts.begin(q.x,q.y,q.z,q.angle,1,q.electric?-.028:-.078)
        cycle(parts,q.color,q.electric,d<27*27?2:d<62*62?1:0)
      }
    }
    parts.flush()
  })
  return {students:actors.length,cycles:parking.length,riders:actors.filter(a=>a.ride).length}
}
