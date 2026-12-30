import * as T from 'three'
import { canvasMap } from './archKit.js'

// Plan 2020-14717 • three runs of ten steps sweep round the front of the
// administrative wing. The straight west end becomes a reverse curve before
// meeting the circular east quadrant. Three open pockets admit mature trees.
export function plaza(k){
  const {box,beam,cyl,add,stone,ivory,rail,steel,solid,floor,deck,chrome,light,red,side,ramp}=k
  const terrace=4.8, radius=31.7, travel=15.15
  const end=58+radius*1.192
  function edge(s,t=0){
    let x=s,z=134.48,a=0
    if(s>58){
      a=(s-58)/radius
      z=115.58+radius*Math.cos(a)
      x=58+radius*Math.sin(a)
    } else if(s>15) {
      const theta=Math.PI*(s-15)/43
      z+=6.4*(1-Math.cos(theta))
      a=-Math.atan(Math.sin(theta)*6.4*Math.PI/43)
    }
    return [x+Math.sin(a)*t,z+Math.cos(a)*t]
  }
  function surface(material){
    const pos=[],uv=[],idx=[]
    function quad(a,b,c,d){
      const n=pos.length/3
      for(const q of [a,b,c,d]){pos.push(...q);uv.push(q[0]/6,(q[2]+q[1])/6)}
      idx.push(n,n+1,n+2,n,n+2,n+3)
    }
    function commit(){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(idx);geo.computeVertexNormals()
      const m=new T.Mesh(geo,material)
      m.receiveShadow=true;m.castShadow=true;add(m)
    }
    return {quad,commit}
  }
  const steps=surface(stone),riser=surface(k.mat(0xb0a696,'concrete'))
  const pad=surface(stone),trim=surface(ivory)
  const pt=(s,t,y)=>{const [x,z]=edge(s,t);return [x,y,z]}
  const back=s=>[edge(s)[0],terrace,127.015]
  const depths=[]
  for(let i=0;i<30;i++)depths.push(i*.395+Math.floor(i/10)*1.65)
  depths.push(travel)
  const tree=[[-7.7,-.9],[25.2,31.55],[70.8,76.9]]
  const segments=[[-15.7,-7.7],[-7.7,-.9],[-.9,25.2],[25.2,31.55],[31.55,70.8],[70.8,76.9],[76.9,end]]
  for(const [j,[s0,s1]] of segments.entries()){
    const cut=j%2
    const N=Math.ceil((s1-s0)/.82)
    for(let i=0;i<N;i++){
      const a=s0+(s1-s0)*i/N,b=s0+(s1-s0)*(i+1)/N
      const [x1,z1]=edge(a),[x2,z2]=edge(b)
      pad.quad(back(a),pt(a,0,terrace),pt(b,0,terrace),back(b))
      const z3=(z1+z2)*.5
      floor((x1+x2)/2,(z3+127)/2,x2-x1+.022,z3-127+.05,terrace)
      if(cut){
        trim.quad(pt(a,0,0),pt(b,0,0),pt(b,0,terrace),pt(a,0,terrace))
        continue
      }
      for(let h=0;h<30;h++){
        const t0=depths[h],t1=depths[h+1],hi=terrace-h*.16,lo=h===29?-.05:hi-.16
        steps.quad(pt(a,t0,hi-.16),pt(a,t1,hi-.16),pt(b,t1,hi-.16),pt(b,t0,hi-.16))
        riser.quad(pt(a,t0,hi-.16),pt(b,t0,hi-.16),pt(b,t0,hi),pt(a,t0,hi))
        if(h===29)riser.quad(pt(a,t1,lo),pt(b,t1,lo),pt(b,t1,0),pt(a,t1,0))
      }
      const s=(a+b)/2
      // Separate grades and level landings correspond to the actual treads.
      for(let h=0;h<3;h++){
        const d0=depths[10*h],d1=d0+3.95
        for(const [p,q,y0,y1] of [[d0,d1,4.8-h*1.6,3.2-h*1.6],[d1,depths[10*h+10],3.2-h*1.6,3.2-h*1.6]]){
          if(q-p<.01)continue
          const A=edge(a,(p+q)*.5),B=edge(b,(p+q)*.5),[ax,az]=edge(s,p),[bx,bz]=edge(s,q)
          ramp(ax,az,y0,bx,bz,y1,Math.hypot(B[0]-A[0],B[1]-A[1])+.15)
        }
      }
    }
    if(cut){
      const [x0,z0]=edge(s0),[x1,z1]=edge(s1)
      k.railing(x0,z0,x1,z1,4.8,{tube:true})
    }
  }
  for(const s of [-15.7,...tree.flat(),end]){
    const A=pt(s,0,0),B=pt(s,travel,0),len=Math.hypot(A[0]-B[0],A[2]-B[2]),ang=Math.atan2(B[0]-A[0],B[2]-A[2])
    const offset=(q,ss,y)=>[q[0]+ss*.17*Math.cos(ang),y,q[2]-ss*.17*Math.sin(ang)]
    const a=offset(A,-1,5.15),b=offset(A,1,5.15),c=offset(B,1,.26),d=offset(B,-1,.26)
    trim.quad(a,d,c,b)
    trim.quad(a,offset(A,-1,0),offset(B,-1,0),d)
    trim.quad(b,c,offset(B,1,0),offset(A,1,0))
    trim.quad(d,offset(B,-1,0),offset(B,1,0),c)
    solid((A[0]+B[0])/2,(A[2]+B[2])/2,.34,len,0,5,ang)
  }
  steps.commit();riser.commit();pad.commit();trim.commit()
  for(const s of [-11.7,3.5,8.1,12.6,17.6,22.2,42.5,48.5,54,59.2,64,68.6,79.6,83.6,87.6,91.6]){
    for(let j=0;j<3;j++){
      const t=depths[10*j],y=4.8-1.6*j
      for(const f of [0,1]){
        const foot=pt(s,t+3.95*f,y-f*1.6-.095),head=pt(s,t+3.95*f,y-f*1.6+.91)
        beam(rail,foot,head,.056,8)
        cyl(steel,foot[0],foot[1]+.105,foot[2],.08,.095,.07,8,75)
      }
      for(const offset of [.91,.55])beam(rail,pt(s,t,y+offset),pt(s,t+3.95,y-1.6+offset),.05,8)
      const a=pt(s,t,0),b=pt(s,t+3.95,0)
      solid((a[0]+b[0])/2,(a[2]+b[2])/2,.116,4,y-1.7,y+.94,Math.atan2(b[0]-a[0],b[2]-a[2]))
    }
  }
  // The long grey supports rise through three empty storeys. Beam webs and
  // column trim are separate parts so their shadows read at standing height.
  const R=87.53,L=-16.47,raw=17.96,ceiling=raw-.46
  for(let i=0;i<13;i++){
    const x=L+1.2+i*8.4
    for(const z of [110.4,118.05,125.65]){
      if(z===118.05&&i%4!==0)continue
      k.column(x,z,4.8,ceiling,.68,k.pillar,16)
      cyl(steel,x,ceiling-.32,z,.707,.707,.46,16,100)
      for(let j=1;j<6;j++)cyl(k.pillar,x,4.8+j*2.11,z,.688,.688,.018,16,98)
    }
    box(ivory,x,ceiling-.36,118,.48,.72,17.97)
    if(i!==12)for(let step=1;step<3;step++)box(ivory,x+2.8*step,ceiling-.19,118,.195,.38,17.96)
  }
  for(let i=0;i<7;i++){
    const z=110.4+i*2.542
    box(ivory,(L+R)/2,ceiling-(i%3?.2:.34),z,R-L,i%3?.4:.68,i%3?.17:.58)
  }
  for(let i=0;i<12;i++){
    const x=L+5.4+i*8.4
    for(const z of [114.2,121.9]){
      box(steel,x,ceiling-.18,z,.16,.37,.16,0,150)
      cyl(light,x,ceiling-.4,z,.16,.3,.11,8)
    }
  }
  for(const x of [-8.2,55.6]){
    box(red,x,11.33,116.4,5.94,13.06,6.56)
    solid(x,116.4,5.94,6.56,4.8,17.96)
    box(k.glass,x,10.9,119.7,2.36,11.9,.14)
    for(let j=0;j<6;j++)box(k.steel,x,5.8+1.96*j,119.78,2.38,.062,.07)
    box(k.rail,x,6.14,119.87,2.06,2.68,.12)
    for(const s of side)box(k.chrome,x+s*.478,6.11,119.96,.92,2.49,.05)
  }
  // Under the overhang, the auditorium stands behind a glazed front.
  box(red,34,7.33,102.9,23,5.06,11.2)
  solid(34,102.9,23,11.2,4.8,9.86)
  for(const x of [24.6,29.4,34.2,39,43.8])box(k.windows[2],x,7.04,108.56,4.66,4.3,.14)
  box(ivory,34.2,9.75,108.68,24.4,.57,3.8)
  k.textPlane('学 术 报 告 厅     AUDITORIUM',8,.48,34.2,9.77,110.6)
  // Keep the north/south pedestrian lane clear just west of the auditorium.
  deck(-16.5,47.4,77.52,109.02)
  deck(47.4,60,77.52,109.02)
  deck(-28.3,-23.4,77.52,109.02)
  k.railing(-28.2,77.52,-28.2,109.02,4.8)
  k.railing(-23.5,77.52,-23.5,109.02,4.8)
  k.railing(-16.44,77.52,-16.44,109.02,4.8)
  k.railing(59.9,77.52,59.9,109.02,4.8)
  // Two short flights from the upper plaza to the outdoor auditorium gallery.
  for(const x of [19.2,49.1]){
    k.stairs(x,109.1,4.8,x,96.8,9.86,3.9)
    deck(x-2,x+2,90,96.8,9.86)
    k.railing(x-1.92,90,x-1.92,96.8,9.86)
    k.railing(x+1.92,90,x+1.92,96.8,9.86)
  }
  deck(17.2,51.1,87,90,9.86)
  k.railing(17.2,87.1,51.1,87.1,9.86)
  k.railing(21.2,89.9,47.1,89.9,9.86)
  for(const x of [19,49])for(const z of [89,95])k.column(x,z,4.8,9.6,.36)
  // Three-piece plinth and tapered flagpole by the lower landing.
  const fx=58,fz=164.3
  for(let i=0;i<3;i++)box(k.mat(0x885143,'rock'),fx,.084+i*.165,fz,2.75-i*.38,.17,2.75-i*.38)
  solid(fx,fz,2.7,2.7,0,.5)
  cyl(chrome,fx,9.25,fz,.078,.158,17.8,12)
  k.ball(k.mat(0xb69654,'metal'),fx,18.18,fz,.137,.137,.137)
  const flagMap=canvasMap(600,400,(g,w,h)=>{
    g.fillStyle='#c52022';g.fillRect(0,0,w,h)
    g.fillStyle='#ffd858'
    for(const [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
      g.beginPath()
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5+(u===5?-Math.PI/2:Math.atan2(5-v,5-u))
        const s=r*(j%2?.382:1)
        g.lineTo(20*(u+s*Math.cos(a)),20*(v+s*Math.sin(a)))
      }
      g.fill()
    }
  })
  const flag=new T.Mesh(new T.PlaneGeometry(3.54,2.36,24,5),new T.MeshStandardMaterial({map:flagMap,side:T.DoubleSide,roughness:.89}))
  flag.position.set(fx+1.77,16.76,fz);flag.castShadow=true;flag.receiveShadow=true;add(flag)
  const P=flag.geometry.attributes.position,V=flag.geometry.attributes.uv
  k.tick((dt,t)=>{
    for(let j=0;j<P.count;j++){
      const u=V.getX(j),v=V.getY(j),a=u*8.3-t*2.9+v*1.1
      P.setZ(j,(.22*Math.sin(a)+.06*Math.sin(2.2*a))*u)
      P.setY(j,(v-.5)*2.36-u*u*.35+.12*u*Math.sin(a+.4))
    }
    P.needsUpdate=true;flag.geometry.computeVertexNormals()
  })
}
