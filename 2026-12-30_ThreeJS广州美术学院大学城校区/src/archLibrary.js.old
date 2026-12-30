import * as T from 'three'
import { canvasMap } from './archKit.js'

// The atrium is visible from the shared route. The two abstract studies are
// original pieces, not attempts to identify individual catalogue works.
export function atrium(k,x,z){
  const {box,cyl,side,mat,steel,solid,rail,red,windows}=k
  const floorY=4.8
  const skylight=new T.MeshStandardMaterial({
    color:0xbacfd5,emissive:0xd4e6ff,emissiveIntensity:.55,roughness:.34,
    transparent:true,opacity:.48,metalness:.18,depthWrite:false,side:T.DoubleSide
  })
  const plaster=new T.MeshStandardMaterial({color:0xdfdbd0,roughness:.83,emissive:0xfff3dc,emissiveIntensity:.11})
  const lamp=new T.MeshStandardMaterial({color:0xfff2d4,emissive:0xfff2d4,emissiveIntensity:.87})
  const marble=new T.MeshStandardMaterial({color:0xbab5a8,roughness:.28,emissive:0xf8f1e6,emissiveIntensity:.16})
  const court=canvasMap(1536,512,(g,w,h)=>{
    g.fillStyle='#8a8781';g.fillRect(0,0,w,h)
    for(let i=0;i<48;i++)for(let j=0;j<16;j++){
      const q=211+Math.floor(k.random()*18)
      g.fillStyle='rgb('+q+','+q+','+(q-4)+')'
      g.fillRect(i*32+.7,j*32+.7,30.6,30.6)
    }
    for(const t of [32,49]){
      g.strokeStyle=t===32?'#9e674e':'#8c978c'
      g.lineWidth=t===32?12:5
      g.strokeRect(t,t,w-2*t,h-2*t)
    }
    const light=g.createRadialGradient(w*.5,h*.5,24,w*.5,h*.5,w*.61)
    light.addColorStop(0,'#fff7ec26');light.addColorStop(1,'#171b2a9b')
    g.fillStyle=light;g.fillRect(0,0,w,h)
  })
  const terrazzo=new T.MeshStandardMaterial({color:0xe8e6e1,roughness:.32,map:court,emissive:0xfff6ec,emissiveMap:court,emissiveIntensity:.23})
  k.tick((_,__,night)=>{
    skylight.emissiveIntensity=.61-.52*night
    plaster.emissiveIntensity=.147-.039*night
    lamp.emissiveIntensity=.95+night*.85
    terrazzo.emissiveIntensity=.29-night*.117
  })
  box(skylight,x,18.84,z,48.65,.21,16.44)
  k.floor(x,z,48.65,16.44,18.95)
  box(terrazzo,x,floorY-.018,z,48.33,.058,16.45)
  for(let n=0;n<=6;n++)box(plaster,x,18.64,z-8.16+n*2.72,48.6,.35,.166)
  for(const s of side){
    for(let level=1;level<3;level++){
      const y=4.8+4.66*level
      box(plaster,x,y-.365,z+s*5.206,36.64,.74,.092)
      box(plaster,x+s*18.30,y-.365,z,.092,.74,10.65)
      box(rail,x,y-.69,z+s*5.17,36.65,.06,.12)
      for(let i=-7;i<=7;i++)
        box(lamp,x+i*2.45,y-.536,z+s*6.24,.15,.14,.15,0,90)
      // The upper stacks remain behind the balustrades.
      for(let j=0;j<7;j++){
        const X=x+s*21.15,Z=z-6.5+2.13*j
        box(steel,X,y+1.12,Z,4.86,2.24,.62,0,118)
        for(let t=0;t<5;t++)box(windows[(t+j)%5],X,y+.26+t*.414,Z,4.66,.299,.72,0,90)
      }
    }
    for(let i=-1;i<=1;i++){
      const X=x+s*18.32,Z=z+i*4.77
      cyl(plaster,X,11.6,Z,.31,.31,13.6,14)
      solid(X,Z,.62,.62,4.8,18.4)
    }
    const bookcase=canvasMap(768,512,(g,w,h)=>{
      g.fillStyle='#50473c';g.fillRect(0,0,w,h)
      const colors=['#f2e9d6','#cbcad4','#b06459','#788779','#738795','#8b5a4e','#a1794c','#b9b6ab']
      for(let j=0;j<6;j++){
        let p=6
        while(p<w-12){
          const bw=4+Math.floor(k.random()*10),bh=52+Math.floor(k.random()*26)
          g.fillStyle=colors[Math.floor(k.random()*colors.length)]
          g.fillRect(p,80+85*j-bh,bw,bh)
          g.fillStyle='#231e2377';g.fillRect(p,85*j+50,bw,7)
          g.fillStyle='#ffffffab';g.fillRect(p+1,85*j+68,bw-2,5)
          p+=bw+1
        }
        g.fillStyle='#b6a495';g.fillRect(0,80+j*85,w,5)
      }
    })
    const volumes=new T.MeshStandardMaterial({map:bookcase,roughness:.85,emissiveMap:bookcase,emissive:0xf7ded0,emissiveIntensity:.215})
    for(let j=0;j<5;j++){
      const X=x+s*(11.8+j*2.66),Z=z-2.94
      box(volumes,X,floorY+1.32,Z,.75,2.64,4.45,0,92)
      box(plaster,X,floorY+2.66,Z,.82,.067,4.55,0,92)
      solid(X,Z,.78,4.45,4.8,7.53)
    }
  }
  const basalt=mat(0x4c4b4d,'rock'),cord=mat(0x9c3035,'plain')
  for(const s of side){
    const X=x+s*5.54,Z=z+.14*s
    const finish=s===1?marble:new T.MeshStandardMaterial({color:0xb8906a,emissive:0xbd7856,emissiveIntensity:.18,roughness:.25,metalness:.57})
    box(basalt,X,floorY+.076,Z,3.68,.15,3.68)
    box(plaster,X,floorY+.514,Z,1.84,.782,1.84)
    box(basalt,X,floorY+.92,Z,1.68,.081,1.68)
    solid(X,Z,3.8,3.8,floorY,floorY+4.03)
    const path=[]
    for(let j=0;j<48;j++){
      const a=Math.PI*2*j/48
      const tx=Math.sin(2*a)*(.81+.185*Math.cos(3*a))
      const ty=.954*Math.cos(2*a)+.182*Math.sin(3*a)
      const tz=.52*Math.sin(3*a)
      path.push(new T.Vector3(tx,ty,tz))
    }
    const geometry=s>0?new T.TubeGeometry(new T.CatmullRomCurve3(path,true),104,.174,10,true):
      new T.TorusKnotGeometry(.71,.21,96,10,2,3)
    geometry.rotateY(s*.614)
    geometry.computeBoundingBox()
    k.instance(geometry,finish,X,floorY+.96-geometry.boundingBox.min.y,Z)
    for(const u of side)for(const v of side){
      const A=X+1.86*u,B=Z+1.86*v
      cyl(steel,A,floorY+.46,B,.029,.035,.92,8,155)
      cyl(steel,A,floorY+.034,B,.18,.18,.064,10,121)
      if(u===1)box(cord,X,floorY+.86,B,3.73,.072,.025,0,119)
      if(v===1)box(cord,A,floorY+.86,Z,.025,.072,3.73,0,119)
    }
    box(rail,X,floorY+.6,Z+1.55,.08,1.15,.074,0,97)
    box(plaster,X,floorY+1.22,Z+1.58,.58,.32,.067,0,97,-.43)
  }
  for(const s of side){
    for(const i of [1,2,3])box(lamp,x+s*i*2.32,8.95,z+7.23,1.4,.082,.24)
  }
}
