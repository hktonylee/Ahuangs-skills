import * as T from 'three'

const TAU=2*Math.PI,cos=Math.cos,sin=Math.sin
const V=(x,y,z)=>new T.Vector3(x,y,z)
const polar=(a,r,y)=>V(cos(a)*r,y,sin(a)*r)
export function rng(seed) {
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

// A botanical atlas painted in the browser. The first two tiles are crown
// lobes. Separate branchlets stay readable under a tree at eye level.
function leavesMap() {
  const canvas=document.createElement('canvas')
  const N=512
  canvas.width=N*4;canvas.height=N*2
  const g=canvas.getContext('2d'),rand=rng(6374)
  const gray=t=>{
    const n=Math.max(5,Math.min(255,Math.floor(255*t)))
    return 'rgb('+n+','+n+','+Math.floor(n*.982)+')'
  }
  function leaf(x,y,r,angle,ratio,c) {
    g.fillStyle=c; g.beginPath()
    g.ellipse(x,y,r,r*ratio,angle,0,TAU)
    g.fill()
    if(r>6&&ratio<.65){
      g.fillStyle='rgba(247,255,213,.23)'
      g.beginPath();g.ellipse(x,y,r,r*ratio,angle,0,Math.PI)
      g.fill()
    }
  }
  function stem(x,y,u,v,width,c) {
    g.strokeStyle=c;g.lineWidth=width;g.beginPath()
    g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  function spray(x,y,a,r,light,n=17,flowers=false){
    const u=x+cos(a)*r,v=y+sin(a)*r
    stem(x,y,u,v,r*.022,'#77634c')
    for(let j=0;j<n;j++){
      const t=j/n, f=a+(j%2?1:-1)*(.54+rand()*.91)
      const l=(1.17-t*.27)*r*(.057+rand()*.081)*(n===11?.81:1.)
      leaf(x+t*(u-x)+l*cos(f)*.82,y+t*(v-y)+l*sin(f)*.82,l,f,.27+rand()*.19,flowers?(rand()>.5?'#75883d':'#546b31'):gray(light*(.52+rand()*.64)))
    }
  }
  for(let j=0;j<8;j++){
    g.save();g.translate(j%4*N,Math.floor(j/4)*N)
    g.scale(N/512,N/512)
    g.beginPath();g.rect(2,2,508,508);g.clip()
    if(j<2||j===5){
      const flowers=j===5
      for(let l=0;l<(j===0?146:88);l++){
        const a=TAU*(l*.618+rand()*.08),r=Math.sqrt(rand())
        const x=256+cos(a)*r*(177+cos(4*a)*13),y=256+sin(a)*r*(164+sin(5*a)*19)
        const q=.77+rand()*.21-y*.00021
        if(l<25&&!flowers)leaf(x,y,11+12*rand(),a,.79,gray(q*.65))
        for(let k=0;k<4;k++) {
          const b=TAU*rand()
          spray(x,y,b,26+rand()*43,q+.13,22,flowers)
        }
        if(flowers&&rand()>.41){
          for(let k=0;k<17;k++)leaf(x+(rand()-.5)*72,y+(rand()-.5)*53,3+rand()*8,TAU*rand(),.82,rand()>.56?'#ff6f1c':rand()>.51?'#ed3219':'#a22019')
        }
      }
    } else if(j===2){
      stem(252,497,236,82,6,'#816953')
      for(let i=0;i<10;i++){
        const side=i%2?1:-1,y=436-32*i,x=240+(.041*y)
        const u=x+side*(88+77*rand()),v=y-96*rand()-34
        stem(x,y,u,v,3,'#796250')
        for(let k=0;k<7;k++)spray(x+(u-x)*k/5,y+(v-y)*k/5,-Math.PI/2+side*(k%2?1.84:.23),47+rand()*68,.84+rand()*.14,11)
      }
      spray(235,155,-Math.PI/2,127,.94,15)
    } else if(j===3||j===4){
      const palm=j===4
      stem(255,498,253,31,palm?7:5,palm?'#d4c787':'#837454')
      for(const s of [-1,1]){
        for(let i=0;i<40;i++){
          const t=i/40,y=445-396*t
          const l=(palm?195:183)*(.75+.25*rand())*(.43+.57*Math.sin(Math.PI*(.22+t*.79)))
          const x=255+s*l,v=y-(palm?77:23)*(1+.31*rand())-t*21
          const q=.69+rand()*.31
          if(palm){
            g.fillStyle=gray(q)
            g.beginPath();g.moveTo(255,y-4)
            g.bezierCurveTo(255+s*l*.38,y+36,x-s*l*.22,y-6,x,v)
            g.bezierCurveTo(x-s*l*.36,v+51,255+s*l*.5,y+37,255,y+7)
            g.closePath();g.fill()
          }else{
            stem(255,y,x,v,2.5,gray(q))
            for(let k=0;k<27;k++)leaf(255+(x-255)*k/27,y+(v-y)*k/27,8+9*rand(),(k%2?1:-1)*.97,.20,gray(q*(.8+rand()*.22)))
          }
        }
      }
    } else if(j===6){
      // Sapwood ridges, broken cork patches and interrupted shallow fissures.
      const img=g.createImageData(N,N),f=img.data
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        const k=4*(x+y*N),w=x+.43*sin(.13*y)+2.8*sin(.052*y+cos(.13*x))+7*sin(.019*y+cos(.025*x))
        const wave=cos(.129*w+y*.01)+.41*cos(.344*w+.118*y)+.39*cos(.768*w-.074*y)
        const yoke=sin(.046*x+3*cos(.063*y))+.65*cos(.096*y+x*.054)
        const value=208+12*wave+7*yoke+31*(rand()-.5)-Math.max(0,-wave-.9)*55
        f[k]=value;f[k+1]=value;f[k+2]=value-3;f[k+3]=255
      }
      g.putImageData(img,2*N,N)
      for(let b=0;b<440;b++){
        const x=rand()*512,y=rand()*512
        stem(x,y,x+rand()*5-2,y+rand()*34,.5+rand()*1.1,gray(.5+rand()*.36))
      }
    } else{
      for(let b=0;b<73;b++){
        const x=210+rand()*92,u=27+rand()*459,y=24+rand()*312
        g.fillStyle=gray(.67+rand()*.33);g.beginPath()
        g.moveTo(x,500);g.quadraticCurveTo(x,y-22,u,y)
        g.quadraticCurveTo(x+(u-x)*.067,y+55,x+8,500)
        g.closePath();g.fill()
      }
    }
    g.restore()
  }
  const a=new T.CanvasTexture(canvas)
  a.colorSpace=T.SRGBColorSpace;a.anisotropy=4
  return a
}

function geometry() {
  const p=[],c=[],n=[],uv=[],idx=[]
  function vertex(point,normal,rgb,tex,u,v){
    p.push(point.x,point.y,point.z)
    n.push(normal.x,normal.y,normal.z)
    uv.push(((tex%4)+.015+u*.97)*.25,(1-Math.floor(tex/4)+.015+v*.97)*.5)
    c.push(rgb.r,rgb.g,rgb.b)
  }
  // Fold each rosette across the central shoot. The centre, tips and
  // silhouette share a continuous radial normal field, even on the underside.
  function card(center,across,up,normal,tex,color,q=1){
    const start=p.length/3
    const twist=sin(5*center.x+2.5*center.z+center.y*26.1)
    const scale=Math.min(across.length(),up.length())
    const shift=across.clone().cross(up).normalize()
    if(shift.y<0)shift.negate()
    const fold=(tex===0||tex===1||tex===5)&&(scale<3.55||twist<-.77)
    const tint=color.clone()
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const pt=center.clone().addScaledVector(across,.5*a).addScaledVector(up,.5*b)
        .addScaledVector(shift,scale*(.063*a*b*(1+twist*.82)-(fold?.084:0)))
      const no=normal.clone().addScaledVector(across,.72*a/across.length()).addScaledVector(up,.66*b/up.length()).normalize()
      vertex(pt,no,tint.copy(color).multiplyScalar(q*(.92+b*.21+a*.094*twist)),tex,(a+1)/2,(b+1)/2)
    }
    if(fold){
      const tip=center.clone().addScaledVector(shift,scale*(.18+.081*twist))
      vertex(tip,normal.clone().addScaledVector(shift,.26).normalize(),tint.copy(color).multiplyScalar(q*1.05),tex,.5,.5)
      for(let i=0;i<4;i++)idx.push(start+i,start+(i+1)%4,start+4)
    }else idx.push(start,start+1,start+2,start,start+2,start+3)
  }
  function bough(a,b,r0,r1,color,k=5){
    const start=p.length/3
    const axis=b.clone().sub(a).normalize()
    const U=V(axis.y,-axis.x,0)
    if(U.lengthSq()<.001)U.set(1,0,0)
    U.normalize()
    const W=axis.clone().cross(U)
    for (let i=0;i<=k;i++){
      const t=TAU*i/k
      const no=U.clone().multiplyScalar(cos(t)).addScaledVector(W,sin(t))
      const point=a.clone().addScaledVector(no,r0)
      const co=color.clone().multiplyScalar(.8+.16*cos(3*t))
      vertex(point,no,co,6,i/k,.05)
      vertex(b.clone().addScaledVector(no,r1),no,co,6,i/k,.95)
      if(i>0){
        const j=start+2*i
        idx.push(j-2,j,j+1,j-2,j+1,j-1)
      }
    }
  }
  // Tapered, continuous cambium. Carry a normal along the branch instead of
  // aiming each successive cone back at the centre of the trunk.
  function limb(points,radii,color,segments=6,sides=5){
    // Relax interior nodes of the wood before interpolating. This avoids
    // sharp changes of heading where a side limb joins an older branch.
    const knots=points.map((p,j)=>j===0||j===points.length-1?p:
      p.clone().multiplyScalar(.56).addScaledVector(points[j-1],.22).addScaledVector(points[j+1],.22))
    const curve=new T.CatmullRomCurve3(knots)
    const seed=points[0].y*.98+points[1].z
    let ref=V(0,0,1)
    for(let j=0;j<=segments;j++){
      const t=j/segments,center=curve.getPoint(t),tangent=curve.getTangent(t)
      if(Math.abs(ref.dot(tangent))>.985)ref=V(1,0,0)
      const first=tangent.clone().cross(ref).normalize()
      ref=first.clone().cross(tangent).normalize()
      const m=t*(radii.length-1),i=Math.min(radii.length-2,Math.floor(m))
      const radius=T.MathUtils.lerp(radii[i],radii[i+1],m-i)
      const start=p.length/3
      for(let k=0;k<=sides;k++){
        const a=TAU*k/sides
        const radial=ref.clone().multiplyScalar(cos(a)).addScaledVector(first,sin(a))
        const wc=1+.093*sin(3*a+seed+t)+.041*sin(5*a-1.3*t+seed)
        const pos=center.clone().addScaledVector(radial,radius*wc)
        const col=color.clone().multiplyScalar(.88+.10*sin(a*3+seed)+.035*sin(a*7+seed+t))
        vertex(pos,radial,col,6,k/sides,t)
        if(j&&k){
          const id=start+k
          idx.push(id-sides-2,id-sides-1,id,id-sides-2,id,id-1)
        }
      }
    }
    return curve
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setIndex(idx);g.computeBoundingSphere()
    return g
  }
  return {card,bough,limb,finish}
}

function treeTemplate(species,variant){
  const base=geometry(),mid=geometry(),fine=geometry(),far=geometry(),r=rng(35773*variant+31341)
  const bark=new T.Color(0xa3907c),gray=new T.Color(0x9b9783)
  const leaf=new T.Color([0x6a8748,0x93ac54,0x597a44,0x657841,variant%2?0x779944:0x43744c,0x85a448,0x859d47,0x769949,0x8aaa48][species])
  const ficus=species===2,red=species===3
  const W=ficus?1.14:red?1.26:species===1?1.16:1.12
  const pivot=polar(r()*TAU,.12+r()*.28,ficus?1.97:2.51+r()*.91)
  const trunk=(size,crown)=>{
    const bend=pivot.clone().multiplyScalar(.46).add(polar(variant,.115,0))
    const knee=pivot.clone().lerp(crown,.43).add(polar(variant-.4,.25,0))
    base.limb([V(0,-.12,0),bend,pivot,knee,crown],[size*1.29,size*.94,size*.79,size*.53,.039],bark,ficus?9:4,ficus?10:6)
    for(let i=0;i<8;i++){
      const a=TAU*(i+r()*.65)/8,q=(.46+r()*.7)*size
      const toe=polar(a,q*2.17,.12)
      fine.limb([polar(a+.3,q*.33,.67+r()*.51),polar(a+.07,q*1.16,.32),toe,polar(a-.29,q*3.26,.035),polar(a-.18,q*5.1,-.016)],
        [q*.62,q*.52,q*.36,q*.18,.014],bark,7,6)
    }
  }
  // A branch carries several asymmetric fans. Normals radiate from the
  // crown instead of the fan, preserving volume in low grazing light.
  function fan(g,p,a,span,h,tex,color,lift,scale,lean){
    const width=polar(a+Math.PI/2,span,0)
    const up=polar(a,h*sin(lean),h*cos(lean))
    const normal=polar(a,1,lift).normalize()
    g.card(p,width,up,normal,tex,color,scale)
  }
  if(species<=3){
    const radius=ficus?.49:.199+r()*.059
    const central=pivot.clone().add(V(-.19,3.72,.16))
    trunk(radius,central)
    const crownHeight=red?9.67:ficus?9.84:9.6+.63*r()
    const counts=ficus?[9,7,4]:[7,6,3]
    for(let j=0;j<3;j++)for(let i=0;i<counts[j];i++){
      const a=TAU*(i+.36*r())/counts[j]+j*2.5
      const reach=(3.48-j*1.04)*(.72+.54*r())*W
      const ht=(crownHeight-(red?2.81:4.39)+j*(red?1.04:1.61))*(.902+.196*r())
      const stemHeight=(j*.26+r()*.33-.132)
      const origin=pivot.clone().lerp(central,stemHeight)
      if(stemHeight>0)origin.add(polar(variant-.4,Math.sin(stemHeight*Math.PI)*.196,0))
      const node=polar(a+.43*r()-.22,reach*(.35+r()*.21),origin.y+(ht-origin.y)*(.37+r()*.36))
      const tip=polar(a,reach,ht),tint=.836+r()*.34+j*.135
      const size=(4.42+r()*1.15)*W*(1-j*.033),sweep=red?.61:1
      // From a distance, crossed sprays preserve each bough's extent.
      // Inside the transition radius, replace each with irregular sub-branches.
      const lift=.14+j*.52
      const budColor=red?new T.Color(0xffeace):leaf
      fan(far,tip,a,size,size*.92*sweep,0,leaf,lift,tint,-.41+r()*1.21)
      fan(far,tip.clone().add(V(0,.33,0)),a+.51,size*.91,size*.85,0,leaf,.63+j*.6,tint*1.03,.87+r()*1.26)
      if(i%2===1){
        const twig=tip.clone().add(polar(a-.83,size*.216,-size*.091))
        fan(far,twig,a+1.36,size*.66,size*.66,1,leaf,lift,tint*.94,.71)
      }
      if(red){
        for(let f=0;f<3;f++){
          const shoot=tip.clone().add(polar(a+f*1.83,size*.156,.74+.63*r()))
          fan(far,shoot,a+f*1.74,size*(.22+.14*r()),size*.263,5,budColor,1.24,tint*1.25,.21+r()*1.49)
        }
      }
      fan(mid,tip,a+.23,size*.56,size*.51*sweep,0,leaf,lift,tint*.85,.56+r()*.71)
      const wood=(ficus?.18:.121)*(1-.265*j)
      const g=ficus&&j===0?base:mid
      const elbow=node.clone().lerp(origin,.47).add(polar(a+1.9,.29,.18+r()*.21))
      const bud=node.clone().lerp(tip,.5).add(polar(a-1.37,.27,.08+r()*.38))
      const main=g.limb([origin,elbow,node,bud,tip],[wood,wood*.81,wood*.6,wood*.34,.014],bark,ficus?11:5,ficus?7:4)
      if(ficus&&j===0) {
        // Some woody adventitious roots have already taken hold. Clusters
        // of younger tendrils hang from the living branch at uneven heights.
        const trunkRoot=polar(a+.065,Math.min(1.52,reach*.38),-.07)
        const awn=main.getPoint(.47)
        const middle=awn.clone().lerp(trunkRoot,.7).add(polar(a+.57,.086,0))
        const drop=awn.clone().lerp(trunkRoot,.27).add(polar(a-.39,.33,0))
        if(i%3===0)mid.limb([awn,drop,middle,trunkRoot],[.061,.029,.039,.075],bark,9,5)
        for(let k=0;k<6;k++){
          const top=main.getPoint(.41+r()*.52)
          const length=.36+r()*2.62
          for(let n=0;n<4;n++){
            const start=top.clone().add(polar(n,.05*r(),.023))
            const foot=start.clone().add(V(.08*r()-.04,-length*(.57+r()*.51),.14*r()-.07))
            foot.y=Math.max(.32,foot.y)
            const knee=start.clone().lerp(foot,.32).add(polar(a+n,.049*r(),0))
            const kink=start.clone().lerp(foot,.81).add(polar(a-.86,.029*r(),0))
            fine.limb([start,knee,kink,foot],[.014,.011,.006,.0027],bark,4,3)
          }
        }
      }
      for(let k=0;k<7;k++){
        const b=a+k*2.4+r()*.81
        const d=size*(.18+r()*.13)
        const end=tip.clone().add(polar(b,d,size*(r()-.45)*.51*sweep))
        const l=size*(.325+r()*.18)
        const blossom=red&&r()>.45
        const col=blossom?budColor:leaf
        const aim=end.clone().sub(tip)
        aim.y*=1.24
        aim.normalize().addScaledVector(polar(a,.71,lift),.92).normalize()
        const q=tint*(1+.11*aim.y)*(.92+r()*.26)
        const lean=r()*1.26-.21
        mid.card(end,polar(b+1.57,l*1.069,0),polar(b,l*sin(lean),l*cos(lean)*sweep),aim,blossom?5:1,col,q)
        const underside=end.clone().add(polar(b-.17,l*.059,-l*.081))
        const tilt=1.01+r()*1.29
        mid.card(underside,polar(b+.55,l,0),polar(b-1,l*sin(tilt),l*cos(tilt)),aim,1,leaf,q*.96)
        if(k%2===0){
          const anchor=main.getPoint(.52+.083*(k%6))
          fine.limb([anchor,anchor.clone().lerp(end,.61).add(polar(a+.86,.29,.18)),end],[.033,.018,.006],bark,4,3)
        }
        for(let f=0;f<4;f++){
          const angle=b+f*1.73+r()*.47
          const twig=end.clone().add(polar(angle,l*(.28+r()*.09),l*(r()-.56)*.54))
          fan(fine,twig,angle,l*.49,l*.45,2,leaf,.33+j*.47,q*1.09,.64+r()*1.96)
        }
      }
    }
    if(ficus)for(let j=0;j<14;j++){
      const a=(j+r()*.75)*TAU/14
      const foot=polar(a,.49+r()*.39,-.051)
      const h1=polar(a+.54,.32+r()*.27,.49+r()*.14)
      const h2=pivot.clone().multiplyScalar(.49).add(polar(a+.62,.29+r()*.21,.23))
      const h3=pivot.clone().add(polar(a+.086,.42+r()*.12,r()*.37-.17))
      const fork=h3.clone().add(polar(a-.124,.36+r()*.49,.53+r()*.24))
      const midbranch=fork.clone().add(polar(a-.28,.96+r()*.44,.146+r()*.46))
      const end=midbranch.clone().add(polar(a+.67,1.02+r()*.71,.78+r()*.89))
      const color=bark.clone().multiplyScalar(.64+r()*.56)
      const figure=fine.limb([foot,h1,h2,h3,fork,midbranch,end],[.204,.163,.154,.138,.099,.053,.009],color,21,8)
      if(j%3===1){
        const knot=figure.getPoint(.38)
        fine.limb([knot,knot.clone().add(polar(a-.6,.36,-.53)),polar(a+.24,1.01,.48),polar(a-.09,1.33,.17)],
          [.071,.099,.15,.094],color,9,6)
      }
      for(let t=0;t<8;t++){
        const anchor=figure.getPoint(.715+.241*r())
        const joint=anchor.clone().add(V(.08*r(),-.39-r()*.52,.059*r()))
        const tip=joint.clone().add(V(jitter(),-r()*.83,jitter()))
        fine.bough(anchor,joint,.009,.006,color,3)
        fine.bough(joint,tip,.006,.0028,color,3)
      }
      function jitter(){return .16*(r()-.5)}
    }
    if(ficus)for(let i=0;i<7;i++){
      const a=i*TAU/7
      mid.limb([polar(a,.57,-.09),polar(a+.49,.32,.63),pivot.clone().add(polar(a,.26,.31+r()))],[.23,.13,.054],bark,7,6)
    }
  }else if(species===4){
    // Metasequoia and the tighter Norfolk pine rows on the western bank.
    const pine=variant%2===0
    const h=10.8
    const brush=pine?.69+r()*.3:.24+r()*.61
    const stemAxis=polar(variant,pine?.22:.47,0)
    const point=y=>stemAxis.clone().multiplyScalar(y/h).setY(y)
    const whitewash=(variant%4===1)?bark:new T.Color(pine?0xd8d3bb:0xa69982)
    base.bough(point(brush),point(h),.139,.029,bark,7)
    base.bough(point(-.074),point(brush+.015),.159,.14,whitewash,7)
    for(let i=0;i<6;i++){
      const a=i*TAU/6+.4*r()
      fine.limb([point(.38),polar(a,.17,.09),polar(a+.3,.42,-.03)],[.082,.053,.01],whitewash,4,5)
    }
    for(let j=0;j<11;j++){
      const span=(pine?1.63:1.97)*(1-j*.079)
      for(let i=0;i<5;i++){
        const a=j*2.38+i*TAU/5+r()*.41
        const H=(pine?2.7:3.4)+j*(pine?.754:.672)+r()*.31
        const len=span*(.73+r()*.49)
        const start=point(H),end=start.clone().add(polar(a,len,.27+r()*.44))
        const v=end.clone().sub(start),center=start.clone().lerp(end,.61)
        mid.bough(start,end,.042,.009,bark,4)
        const co=leaf.clone().multiplyScalar(.72+.28*r()+.038*j)
        base.card(center,polar(a+Math.PI/2,len*1.46,0),v.clone().multiplyScalar(1.58),polar(a,.75,.77),pine?3:1,co)
        if(i%2===0)fan(base,center,a,len*1.47,len*1.22,1,co,.49,1,.13+r()*.79)
        for(let k=0;k<4;k++){
          const d=a+(k-1.5)*.95
          fan(mid,center.clone().add(polar(d,len*.35,len*.17)),d,len*.85,len*1.05,pine?3:2,co,.75,1.08,.21+r()*1.61)
        }
      }
    }
  }else if(species===5){
    const crown=V(-.49,8.15,.16)
    base.bough(V(0,-.1,0),V(-.35,4,0),.216,.161,gray,7)
    base.bough(V(-.35,4,0),crown,.17,.23,gray,7)
    for(let i=0;i<21;i++) {
      const a=i*2.4+r()*.36,h=i*.16-1.39
      const l=1.65+1.03*r()
      let old=crown
      for(let j=1;j<=5;j++){
        const t=j/5,f=polar(a,t*l,Math.sin(t*3.01)*1.01+t*h).add(crown)
        mid.bough(old,f,.06*(1.1-t),.05*(1.1-t),leaf,4)
        const n=polar(a,.9,1.39-h).normalize()
        const w=Math.max(.32,1.19*Math.sin(.21+t*2.72))
        base.card(old.clone().lerp(f,.5),polar(a+Math.PI/2,w,-.2),f.clone().sub(old).multiplyScalar(1.37),n,4,leaf,.73+i*.026)
        old=f
      }
    }
  }else if(species===6||species===7){
    for(let i=0;i<6;i++){
      const a=i*2.4
      fan(base,polar(a,.18,.45+(.15*r())),a,1.11,1.01,i%3?1:0,leaf,.9,1,.1+r()*1.7)
      fan(mid,polar(a,.33,.51),a,.84,.76,2,leaf,.59,1.21,1.77+r()*.73)
      for(let j=0;j<4;j++){
        const b=a+j*.42
        fan(fine,polar(b,.44,.74+r()*.11),b,.42,.59,2,leaf,.83,1.23,.58+r()*1.29)
      }
    }
  }else{
    // Arching rosette blades and smaller tufts fill the soil under the
    // mature trees. Each blade has a midpoint crease instead of a flat fan.
    for(let i=0;i<3;i++)fan(base,polar(i*2.4,.072,.26),i*2.4,.87,.57,7,leaf,1,1,.2+i*.12)
    for(let i=0;i<10;i++){
      const a=i*2.4+r()*.67,L=.49+r()*.29
      const tip=polar(a,L*.68,.16+r()*.36),knee=polar(a,L*.26,.5+r()*.26)
      let prev=V(0,-.014,0)
      for(let j=0;j<3;j++){
        const t=(j+1)/3
        const next=knee.clone().multiplyScalar(2*t*(1-t)).addScaledVector(tip,t*t)
        const center=prev.clone().lerp(next,.5)
        fine.card(center,polar(a+1.57,.23-t*.108,0),next.clone().sub(prev).multiplyScalar(1.27),polar(a,.32,1),4,leaf,.84+t*.38)
        prev=next
      }
    }
  }
  return [base.finish(),mid.finish(),fine.finish(),far.finish()]
}

function materials(){
  const atlas=leavesMap()
  const material=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.69,side:T.DoubleSide,alphaTest:.405,alphaToCoverage:true,map:atlas
  })
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide,alphaTest:.405,map:atlas,depthPacking:T.RGBADepthPacking})
  const clock={value:0}, evening={value:0}, multisampled={value:false}
  material.onBeforeRender=renderer=>{multisampled.value=!!renderer.getRenderTarget()?.samples}
  function wind(shader){
    shader.uniforms.windTime=clock
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 garden = instanceMatrix[3].xz;
      float sway = smoothstep(1.,10.,position.y);
      float breeze = sin(dot(garden,vec2(.123,.151)) + windTime*.91 + .22*position.x);
      float leafWind = .67*sin(windTime*1.8+.41*position.z+.87*position.y)+.33*sin(3.9*windTime+position.x*3.);
      transformed.x += sway*(.083*breeze+.042*leafWind);
      transformed.z += sway*.038*leafWind;
    `)
  }
  material.onBeforeCompile=(shader)=>{
    wind(shader)
    shader.uniforms.gardenBlue=evening
    shader.uniforms.msLeaves=multisampled
    shader.vertexShader='varying vec3 vGarden;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGarden=(instanceMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader=`
      varying vec3 vGarden;
      uniform float gardenBlue;
      uniform bool msLeaves;
    `+shader.fragmentShader.replace('#include <alphatest_fragment>',`
      // Evaluate the footprint before any fragments in a quad are discarded.
      float edgeFeather=clamp(.49*fwidth(diffuseColor.a),.025,.29);
      vec3 du=dFdx(vGarden),dv=dFdy(vGarden);
      vec2 ux=dFdx(vMapUv)*vec2(2.,1.),uy=dFdy(vMapUv)*vec2(2.,1.);
      if(diffuseColor.a<.11) discard;
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal *= faceDirection;
      bool gardenWood = vMapUv.x>.50 && vMapUv.x<.75 && vMapUv.y<.5;
      if(!gardenWood){
        vec3 surf=normalize(cross(du,dv));
        float glance=abs(dot(surf,normalize(cameraPosition-vGarden)));
        // Cull grazing slivers where the projected veins would stretch.
        float area=abs(ux.x*uy.y-ux.y*uy.x);
        float crop=mix(.28,.163,smoothstep(5.,24.,distance(cameraPosition,vGarden)));
        float projected=min(glance*.8,area/max(1.e-14,dot(ux,ux)+dot(uy,uy)));
        float coverage=1.-smoothstep(.038,crop,projected);
        float threshold=.405+.574*coverage;
        if(projected<.037)discard;
        if(msLeaves){
          diffuseColor.a=smoothstep(threshold-edgeFeather,threshold+edgeFeather,diffuseColor.a);
          if(diffuseColor.a<.01)discard;
        }else if(diffuseColor.a<threshold)discard;
        normal = normalize(normal*.88+mat3(viewMatrix)*vec3(0.,.53,0.));
      }
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      bool wood = vMapUv.x>.50 && vMapUv.x<.75 && vMapUv.y<.5;
      vec3 p=vGarden;
      vec3 scatter=texture2D(map,vec2(.504,.009)+fract(vec2(p.x+p.z,p.y)*vec2(.15,.095))*vec2(.241,.48)).rgb;
      if(wood){
        float c=.78+.49*scatter.r;
        diffuseColor.rgb*=vec3(.95,.94,.982)*c;
        float moss=(1.-smoothstep(.06,.46+.62*scatter.r,p.y))*smoothstep(.34,.73,scatter.r);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.37,.61,.28),moss);
        totalEmissiveRadiance+=diffuseColor.rgb*.041*(1.-gardenBlue*.77);
      } else {
        float glow=.038+.107*scatter.r;
        float leafPatch=.5+.5*sin(p.x*.98+p.z*.53+p.y*.79+sin(p.z*1.28));
        vec3 tint=mix(vec3(.54,.71,.91),vec3(.89,.82,.81),leafPatch);
        diffuseColor.rgb*=tint;
        float backlit=0.;
        #if NUM_DIR_LIGHTS > 0
          vec3 viewRay=mat3(viewMatrix)*normalize(p-cameraPosition);
          backlit=pow(max(dot(viewRay,directionalLights[0].direction),0.),5.);
        #endif
        totalEmissiveRadiance+=diffuseColor.rgb*(glow+.32*backlit*(1.-gardenBlue))*vec3(1.24,1.07,.47);
      }
      // Warm, directed uplight under the sequoias along the western shore.
      vec2 d=p.xz-vec2(119.,93.);
      float stripe=1.-smoothstep(.63,1.25,length(d/vec2(24.,14.)));
      stripe+=.49*(1.-smoothstep(5.,23.,length(p.xz-vec2(91.,32.))));
      float angleFalloff=.44+.56*pow(.5+.5*sin(p.x*.91+p.z*.553),4.);
      totalEmissiveRadiance+=gardenBlue*stripe*angleFalloff*exp(-p.y*.095)*(.09+.91*smoothstep(.20,1.31,p.y))*(diffuseColor.rgb*vec3(2.63,1.09,.21)+vec3(.024,.009,.003));
    `).replace('#include <opaque_fragment>',`
      // Limit microfacet glare on foliage without clipping the wet bark.
      if(!gardenWood){
        float green=max(outgoingLight.r,outgoingLight.g);
        outgoingLight*=mix(1.,.66,smoothstep(.056,.62,green)*(1.-gardenBlue));
        outgoingLight/=1.+max(0.,green-.57)*.88;
      }
      #include <opaque_fragment>
    `)
  }
  material.customProgramCacheKey=()=>'gafa-plants-v2'
  depth.onBeforeCompile=wind
  depth.customProgramCacheKey=()=>'gafa-shadow-plants-v1'
  return {material,depth,clock,evening}
}

export function nursery(ctx) {
  const {material,depth,clock,evening}=materials()
  const rand=rng(17293)
  const map=new Map(),items=[]
  const axis=V(0,1,0),quat=new T.Quaternion(),matrix=new T.Matrix4()
  function tree(x,z,h,species=0,spread=1,y=-.047) {
    const variant=Math.floor(rand()*(species===0?4:species===1||species===2?2:species===4?4:1))
    const key=species*10+variant
    if(!map.has(key))map.set(key,{species,variant,list:[]})
    const group=map.get(key),r=rand()*TAU
    const sz=h/(species>=6?1:10)
    const width=sz*spread
    const rgb=new T.Color().setHSL(.119+rand()*.291,.15+rand()*.37,.745+rand()*.176).multiplyScalar(.86+rand()*.437)
    matrix.compose(V(x,y,z),quat.setFromAxisAngle(axis,r),V(width,sz,width*(.87+rand()*.24)))
    const t={x,z,h,species,spread,r,matrix:matrix.clone(),rgb}
    if(species<=5){
      const d=(species===2?1.05:species>=4?.41:.62)*width
      ctx.solid(x,z,d,d,y,y+h*.48)
    }
    group.list.push(t)
    items.push(t)
    return t
  }
  function finish(){
    const lod=[]
    let total=0,draw=0
    for(const [key,{species,variant,list}] of map) {
      const parts=treeTemplate(species,key+5)
      parts.forEach((geo,layer)=>{
        if(!geo.index.count||!list.length)return
        const m=new T.InstancedMesh(geo,material,list.length)
        const range=species===8?(layer===0?34:13)
          :layer===0||layer===3?0
          :layer===1?(species>=6?38:92)
          :species===2?47:species===6?13:23
        m.castShadow=species!==8&&layer!==2;m.receiveShadow=true
        m.name=['常绿乔木','凤凰木','细叶榕','盛花凤凰木','水杉','棕榈','灌木','花丛','林下草'][species]
        m.customDepthMaterial=depth
        for(let i=0;i<list.length;i++){m.setMatrixAt(i,list[i].matrix);m.setColorAt(i,list[i].rgb)}
        m.computeBoundingSphere()
        m.renderOrder=4
        lod.push({list,m,range,far:layer===3,transition:layer===1&&species<=3})
        if(range){
          m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
          m.count=0
        }else{ total+=geo.index.count*list.length/3; m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage) }
        ctx.add(m);draw++
      })
    }
    // Keep the initial shadow pass complete. Following it, compact each
    // species into its camera volume, expanded to include long shadows and
    // mirrored trees. A larger margin prevents a pop on fast gimbal pans.
    const last=V(1e5,1e5,1e5),rotation=new T.Quaternion()
    const matrixClip=new T.Matrix4(),frustum=new T.Frustum(),bounds=new T.Sphere()
    let lastFov=-1,lastAspect=-1, initialized=false
    const update=(dt,t,night,camera)=>{
      clock.value=t;evening.value=night
      if(initialized&&camera.position.distanceToSquared(last)<6.25 &&
         rotation.angleTo(camera.quaternion)<.04 && Math.abs(camera.fov-lastFov)<1 && Math.abs(camera.aspect-lastAspect)<.01) return
      const first=!initialized
      initialized=t>0
      last.copy(camera.position);rotation.copy(camera.quaternion);lastFov=camera.fov;lastAspect=camera.aspect
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(matrixClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      for(const {list,m,range,far,transition} of lod){
        let n=0
        for(const tree of list) {
          const d=(tree.x-last.x)**2+(tree.z-last.z)**2+(last.y-tree.h*.56)**2
          // Stagger the high-detail cutover per tree so a line of crowns
          // never switches in lockstep during a slow drone pass.
          const edge=84+2.6*tree.r
          if(transition?d>edge*edge:range&&d>range*range)continue
          if(far&&d<edge*edge)continue
          if(!first && d>2500) {
            bounds.center.set(tree.x,0,tree.z)
            bounds.radius=10+tree.h*3.34+Math.sqrt(d)*.055
            if(!frustum.intersectsSphere(bounds))continue
          }
          m.setMatrixAt(n,tree.matrix);m.setColorAt(n++,tree.rgb)
        }
        m.count=n;m.visible=n>0
        if(n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
      }
    }
    ctx.tick(update);update(0,0,0,ctx.camera)
    const stats={trees:items.filter(t=>t.species<6).length,shrubs:items.filter(t=>t.species>=6).length,baseTriangles:Math.round(total),draw}
    ctx.scene.userData.planting=stats
    ctx.plantSites=items
    return items
  }
  return {tree,finish}
}
