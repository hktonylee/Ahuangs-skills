import * as T from 'three'
import {rng} from './landFlora.js'
import {pitch} from './landPlan.js'

// Lines are part of the surfaces rather than DOM labels. The switchback on
// the western side of the pitch is a walkable open grandstand.
export function sports(ctx,F){
  const {box,cyl,beam,mat,solid,floor,add}=ctx
  const [x,z]=pitch, pi=Math.PI
  const concrete=mat(0xb3aea2,'concrete'), white=mat(0xeeeade), yellow=mat(0xcfb464)
  const gray=mat(0xa4b7bd,'metal'), beamGray=mat(0x788183,'metal'), blue=mat(0x6396a6), rub=mat(0xab473a,'asphalt'), red=mat(0xae5348,'brick')
  const grass=[mat(0x4d742d,'grass'),mat(0x89a83a,'grass')]
  // Bake paint and rubber granules in metres. Anisotropic mipmaps keep
  // seventy-millimetre lane stripes legible at shallow view angles.
  const grain=rng(451)
  const grains=new Uint8Array(256*256*4)
  for(let i=0;i<grains.length;i+=4){
    grains[i]=grain()*138+40;grains[i+1]=grain()*138+40
    grains[i+2]=grain()*138+40;grains[i+3]=255
  }
  const texture=new T.DataTexture(grains,256,256,T.RGBAFormat)
  texture.wrapS=texture.wrapT=T.RepeatWrapping; texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true
  const stamps=new Map()
  let ink=[]
  function finishPaint(key,u,v,w,d,px,py,top=-.019){
    let m=stamps.get(key)
    if(!m){
      const sheet=document.createElement('canvas')
      sheet.width=px;sheet.height=py
      const g=sheet.getContext('2d')
      g.scale(px/w,py/d);g.translate(-u+w/2,-v+d/2)
      ink.sort((a,b)=>a.y-b.y).forEach(o=>{
        const c='#'+o.m.color.getHexString()
        g.fillStyle=c;g.strokeStyle=c
        if(o.p){
          g.beginPath()
          for(const [a,b] of o.p)g.lineTo(a,b)
          if(o.w>0){g.lineWidth=o.w;g.stroke()}else{g.closePath();g.fill()}
        }else g.fillRect(o.u-o.w*.5,o.v-o.d*.5,o.w,o.d)
      })
      if(key==='ground'){
        // Wear concentrates along the inside lanes and in front of goals.
        // Keep the white track lines legible under the scuff marks.
        g.save()
        g.globalCompositeOperation='source-atop'
        g.setLineDash([.43,.17])
        g.strokeStyle='rgba(65,39,30,.58)';g.lineWidth=.102
        g.strokeRect(x-35.49,z-54.03,70.98,108.06)
        for(const side of [-1,1]){
          for(let lane=0;lane<8;lane++){
            const r=38.38+lane*1.22
            g.setLineDash([])
            g.strokeStyle='rgba(96,52,35,'+(.10-.009*lane)+')';g.lineWidth=.7
            g.beginPath()
            g.arc(x,z+side*40,r,side>0?0:Math.PI,side>0?Math.PI:2*Math.PI)
            g.lineTo(x-side*r,z-side*40);g.stroke()
          }
          for(let j=0;j<390;j++){
            const X=x+(grain()+grain()-1)*5.5,Z=z+side*(52.32-grain()*grain()*5)
            g.fillStyle=grain()<.46?'rgba(79,65,38,.087)':'rgba(202,167,108,.12)'
            g.fillRect(X,Z,grain()*.58,grain()*.26)
          }
        }
        g.restore()
        for(let j=0;j<5400;j++){
          const X=u+(grain()-.5)*w,Z=v+(grain()-.5)*d
          g.fillStyle=grain()>.5?'rgba(255,246,221,.033)':'rgba(24,29,15,.025)'
          g.fillRect(X,Z,.1+grain()*.76,.5+grain()*1.62)
        }
      }
      const map=new T.CanvasTexture(sheet)
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
      m=new T.MeshStandardMaterial({map,roughness:.64,alphaTest:.24})
      m.onBeforeCompile=shader=>{
        shader.uniforms.trackGrain={value:texture}
        shader.fragmentShader='uniform sampler2D trackGrain;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          vec2 uvPitch=vMapUv*vec2(114.,184.);
          vec3 fine=texture2D(trackGrain,uvPitch*.23).rgb;
          vec3 damp=texture2D(trackGrain,uvPitch*.00085).rgb;
          float turf=clamp((diffuseColor.g-diffuseColor.r)*14.,0.,1.);
          roughnessFactor=.58+.20*(fine.g-.45)+.32*turf-.24*smoothstep(.50,.69,damp.x);
          vec3 tufts=texture2D(trackGrain,uvPitch*.031).rgb;
          vec3 bed=texture2D(trackGrain,uvPitch*.0044+damp.xy*.011).rgb;
          float nap=dot(tufts-.427,vec3(.84,.35,-.39));
          float wear=(bed.y-.427)*.253+(damp.z-.427)*.232;
          diffuseColor.rgb*=.983+(fine.b-.427)*.52+wear+nap*(.34+.731*turf);
          diffuseColor.rgb+=turf*vec3(.009,.002,0.)*smoothstep(.48,.66,tufts.b);
        `)
      }
      stamps.set(key,m)
    }
    const o=new T.Mesh(new T.PlaneGeometry(w,d),m)
    o.rotation.x=-Math.PI/2;o.position.set(u,top,v);o.receiveShadow=true
    o.name='运动场 · '+key;add(o);ink=[]
  }
  const patch=(m,u,v,w,d,y=.006)=>ink.push({m,u,v,w,d,y})
  const line=(m,p,w=.097,y=.014)=>ink.push({m,p,w:Math.max(.105,w),y})
  function arc(x,z,r,a=0,b=pi*2,n=48) {
    return Array.from({length:n+1},(_,i)=>[x+r*Math.cos(a+i*(b-a)/n),z+r*Math.sin(a+i*(b-a)/n)])
  }
  function rectangle(m,x,z,w,d,t=.1,y=.014) {
    patch(m,x,z-d/2,w+t,t,y);patch(m,x,z+d/2,w+t,t,y)
    patch(m,x-w/2,z,t,d-t,y);patch(m,x+w/2,z,t,d-t,y)
  }
  patch(rub,x-1.2,z,113.7,183.8,-.031)
  for(let i=0;i<=8;i++){
    const r=37.77+i*1.22
    const p=[...arc(x,z-40,r,pi,2*pi,60),...arc(x,z+40,r,0,pi,60)]
    p.push(p[0]);line(white,p,i===0||i===8?.115:.069,-.004)
    if(i===8)continue
    for(const side of [-1,1]){
      const a=side<0?pi-(i*.076):i*.076
      line(white,[[x+(r+.08)*Math.cos(a),z+40+(r+.08)*Math.sin(a)],[x+(r+1.19)*Math.cos(a),z+40+(r+1.19)*Math.sin(a)]],.09,-.001)
      for(const v of [-40,40])patch(white,x+(r+.61)*side,z+v,1.22,.097,0)
      patch(white,x+(r+.61)*side,z+35,1.22,.18,0)
    }
  }
  for(const side of [-1,1]){
    for(const dz of [-33,32])patch(mat(0xe9c8a7,'rock'),x+side*52,z+dz,4.4,8.3,-.008)
    for(const dz of [-41,33])patch(white,x+side*51,z+dz,.98,.15,.012)
    for(const a of [-1,1]){
      const u=x+side*48,v=z+a*84
      ink.push({m:grass[0],y:-.017,p:[[u,v],[u-side*26,v],[u-side*11,v-a*5],[u,v-a*20]]})
      cyl(white,u,13,v,.13,.38,26,9);solid(u,v,.68,.68,0,25.9)
      box(beamGray,u,25.8,v,3.95,2.2,.18)
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)box(white,u+.76*i,25.8+.7*j,v-.19*a,.54,.46,.18,0,285,.22*a)
    }
  }
  patch(grass[0],x,z,70.2,107.3,-.009)
  for(let i=0;i<18;i++)patch(grass[i%2],x,z-53.65+(i+.5)*107.3/18,70.2,107.3/18,-.003)
  rectangle(white,x,z,68,105,.135)
  patch(white,x,z,68,.14,.014)
  line(white,arc(x,z,9.15),.128)
  patch(white,x,z,.32,.32,.015)
  for(const side of [-1,1]){
    const end=z+52.5*side
    for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){
      line(white,[[x-w/2,end],[x-w/2,end-side*d],[x+w/2,end-side*d],[x+w/2,end]],.131)
    }
    line(white,arc(x,end-side*11,9.15,-pi/2*side-.91,-pi/2*side+.91,25),.133)
    patch(white,x,end-side*11,.3,.3,.015)
    for(const a of [-1,1]){
      const cornerX=x+34*a
      line(white,arc(cornerX,end,1,a<0?0:pi,a<0?-side*pi*.5:pi+side*pi*.5,12))
      const u=x+a*3.66
      cyl(white,u,1.22,end,.067,.067,2.44,8)
      beam(white,[u,2.44,end],[u,.1,end+side*1.9],.047)
      solid(u,end,.13,.13,0,2.45)
      for(let i=0;i<11;i++)beam(white,[u,.22*i,end],[u,.22*i,end+side*1.9*(1-i/11)],.008,4,105)
    }
    beam(white,[x-3.66,2.44,end],[x+3.66,2.44,end],.06)
    for(let i=0;i<=41;i++)beam(white,[x-3.66+i*7.32/41,2.44,end],[x-3.66+i*7.32/41,.08,end+1.9*side],.011,4,110)
    for(let i=0;i<14;i++)beam(white,[x-3.66,.075+i*.165,end+side*1.9*(1-i/14)],[x+3.66,.075+i*.165,end+side*1.9*(1-i/14)],.011,4,110)
    // Training pitches across the two halves.
    const v=z+side*26.3
    rectangle(yellow,x,v,67.5,43,.082,.019)
    patch(yellow,x,v,.078,43,.019)
    line(yellow,arc(x,v,5.6),.081,.019)
    for(const d of [-1,1]){
      rectangle(yellow,x+d*28.65,v,10.2,24,.081,.019)
      const u=x+d*34.6
      for(const j of [-1,1]) {
        cyl(white,u,1,v+j*2,.043,.043,2,7,260)
        beam(white,[u,2,v+j*2],[u+d*1.55,.06,v+j*2],.042,6,180)
      }
      beam(white,[u,2,v-2],[u,2,v+2],.055,7,280)
    }
  }

  finishPaint("ground",x-1.2,z,113.7,183.8,1792,2816)
  // Western open stands, central reviewing platform and branching steel posts.
  const standX=-170.5
  for(let bay=-3;bay<=3;bay++){
    const v=z+bay*20
    if(!bay){
      box(red,standX-4,1.24,v,8,2.48,19.7)
      box(white,standX-4,2.51,v,8.5,.11,19.94)
      solid(standX-4,v,8,19.7,0,2.6)
      floor(standX-4,v,8,19.7,2.58)
    }
    for(let i=0;i<14;i++){
      const u=standX-i*.674,h=.293*(i+1)
      if(bay===0&&i<9)continue
      box(concrete,u,h/2-.041,v,.684,h+.075,19.99)
      floor(u,v,.674,20,h)
      box(blue,u-.106,h+.092,v,.337,.18,18.47,0,0)
      if(i%2===0||i===13)box(white,u+.345,h-.018,v,.026,.044,19.98,0,265)
      for(let s=-16;s<=16;s++)box(gray,u-.1,h+.186,v+s*.556,.328,.018,.529,0,95)
    }
    if(Math.abs(bay)<3){
      const u=standX-6
      box(white,u,6.75,v,.51,7.4,.51)
      solid(u,v,.52,.52,3,10.5)
      for(const s of [-1,1]){
        beam(white,[u,7.55,v],[u+3.81*s,10.77+s*.44,v],.21,7)
        beam(white,[u,8.5,v],[u+2.7,10.97,v+7.4*s],.163,7)
      }
    }
  }
  const cover=new T.BufferGeometry(),P=[],I=[]
  for(let j=0;j<=80;j++)for(let i=0;i<=6;i++){
    const l=P.length/3
    P.push(-181.25+i*2.08,10.2+i*.193-.42*Math.sin(j*pi/16)**2,z-50+j*1.25)
    if(i*j)I.push(l-8,l-1,l,l-8,l,l-7)
  }
  cover.setAttribute('position',new T.Float32BufferAttribute(P,3));cover.setIndex(I);cover.computeVertexNormals()
  const fabric=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xf3eeee,roughness:.62})
  const canopy=new T.Mesh(cover,fabric);canopy.castShadow=true;canopy.receiveShadow=true
  add(canopy)
  for(let i=0;i<7;i++)box(white,-181.25+i*2.08,9.8+i*.193,z,.087,.09,100,0,220)
  for(let i=-5;i<=5;i++)beam(white,[-181.25,10.05,z+i*10],[-168.77,11.16,z+i*10],.087,7,260)

  function court(x,z,kind='basket'){
    const tennis=kind==='tennis',mini=kind==='badminton'
    const w=tennis?10.97:mini?6.1:15,d=tennis?23.77:mini?13.4:28
    const pad=mat(0xb56050,'asphalt'),field=mat(tennis?0x477ca6:0x40816f,'asphalt')
    patch(pad,x,z,mini?14.7:18,mini?21.3:32.6,-.026)
    patch(field,x,z,w+1.1,d+1.1,-.012)
    rectangle(white,x,z,w,d,.089,0)
    patch(white,x,z,w,.092,.001)
    if(!tennis&&!mini)line(white,arc(x,z,1.8,0,2*pi,24),.082,.001)
    for(const s of [-1,1]){
      const v=z+s*(d/2-1.45)
      if(tennis||mini){
        const end=z+s*d/2
        patch(white,x+s*(w/2-(tennis?1.37:.46)),z,.073,d,.002)
        patch(white,x,(end+z)/2,.073,d/2,.001)
        patch(white,x,z+s*(tennis?6.4:2),w,.078,.002)
        cyl(gray,x+s*(w/2+.6),.72,z,.055,.064,1.54,6,240)
        if(s>0)box(white,x,mini?1.46:1,z,w+1.2,.08,.081,0,275)
        continue
      }
      const r=mat(0xaf452a,'metal')
      patch(pad,x,z+s*11.1,4.9,5.8,-.005)
      rectangle(white,x,z+s*11.1,4.9,5.8,.095,.003)
      line(white,arc(x,z+s*8.2,1.8,0,2*pi,16),.078,.004)
      line(white,arc(x,v,6.74,0,-s*pi,32),.079,.003)
      box(beamGray,x,1.5,z+s*15,.13,3,.14,0,285)
      solid(x,z+s*15,.14,.14,0,2.96)
      beam(beamGray,[x,2.52,z+s*15],[x,3.35,v],.074,6,240)
      box(white,x,3.47,v,1.8,1.05,.085,0,285)
      box(r,x,3.053,v-.22*s,.48,.063,.51,0,190)
    }
    finishPaint(kind,x,z,mini?14.7:18,mini?21.3:32.6,352,608)
  }
  for(let i=0;i<4;i++){
    court(-187.2+i*19.08,-280)
    court(-177+i*15.5,-310,'badminton')
    court(-2.8+i%2*19,-307.9+Math.floor(i/2)*51.7)
    if(i<3) court(-171.2+i*19.08,-343.3,'tennis')
  }
  // The aerial photos show a recent blue multi-sport pad to the northeast.
  patch(mat(0x69929b,'asphalt'),-45.7,-39.8,38.7,36.5,-.022)
  for(const u of [-54.7,-36.6]) {
    patch(mat(0x527da0),u,-39.8,15.4,28.3,-.01)
    rectangle(white,u,-39.8,15,28,.085,0)
    line(white,arc(u,-39.8,1.8),.084,0)
    patch(white,u,-39.8,15,.084,0)
  }
  finishPaint("hardcourt",-45.7,-39.8,38.7,36.5,672,672,-.015)
  for(const [u,v,w,d] of [[-158,-314,77.2,102],[-46,-40,39,37]]){
    for(const s of [-1,1]){
      for(let k=-8;k<=8;k++)cyl(beamGray,u+w*s/2,1.62,v+k*d/16,.042,.049,3.25,6,175)
      for(let h=0;h<2;h++)box(beamGray,u+w*s/2,h*2.95+.25,v,.06,.048,d,0,175)
    }
  }
  const poolX=-209,poolZ=-380
  for(const [w,d,v] of [[24.9,50,poolZ],[13.8,24.8,-325.5]]){
    const u=poolX+(w<20?8:0)
    patch(concrete,u,v,w+5,d+5,-.034)
    patch(mat(0x398dba,'wet'),u,v,w,d,-.008)
    solid(u,v,w,d,-1,.15)
    for(let k=1;k<w/2.5;k++)patch(white,u+k*2.5-w/2,v,.1,d,.002)
    for(let k=0;k<w/2.5;k++)patch(mat(0x27516a),u+(k+.5)*2.5-w/2,v,.22,d-2,.001)
    finishPaint("pool"+w,u,v,w+5,d+5,512,1024,-.01)
  }
}
