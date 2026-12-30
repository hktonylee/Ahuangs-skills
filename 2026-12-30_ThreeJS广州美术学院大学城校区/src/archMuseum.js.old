import * as T from 'three'
import { canvasMap } from './archKit.js'

// Original exhibition graphics. The three printed sheets are separate from
// the building: the entrance glazing, canopy, truss and text have real depth.
function sheet(k,variant){
  const map=canvasMap(512,variant===1?632:1600,(g,w,h)=>{
    const base=['#ece5dc','#33333a','#283747'][variant]
    g.fillStyle=base;g.fillRect(0,0,w,h)
    g.lineJoin='round';g.lineCap='round'
    const inks=['#ffc94b','#4ab9ae','#f8f4e8','#ec4f4d','#6785dd','#c591c0']
    if(variant===1){
      for(let i=0;i<68;i++){
        g.lineWidth=k.random()*5+2;g.strokeStyle=inks[i%inks.length]
        const x=k.random()*w,y=k.random()*h
        g.beginPath();g.moveTo(x,y)
        g.bezierCurveTo(x-104,y-56,x+110,y-106,x-44,y-130)
        g.stroke()
      }
      g.fillStyle='#19181cce';g.fillRect(0,0,w,140)
      g.fillStyle='#fff8e6';g.font='bold 42px sans-serif';g.fillText('夏 日 练 习',31,66)
      g.font='22px sans-serif';g.fillText('STUDIES IN SUMMER',34,106)
    }else{
      g.save();g.translate(256,h/2);g.rotate(variant===2?-.59:.65)
      for(let i=0;i<8;i++){
        g.lineWidth=25+18*(i%2);g.strokeStyle=inks[(i+variant)%6]
        g.beginPath()
        const x=-236+i*63
        g.moveTo(x,-1100)
        g.bezierCurveTo(x-700,-650,x+760,-445,x-22,-104)
        g.bezierCurveTo(x-568,181,x+512,364,x+80,974)
        g.stroke()
      }
      g.fillStyle=variant===2?'#e5e3db':'#343645'
      g.fillRect(-150,-408,330,140);g.fillRect(-77,323,260,72)
      g.restore()
      g.fillStyle=variant===2?'#323948':'#eae5da';g.fillRect(0,0,w,238)
      g.fillStyle=variant===2?'#fffbee':'#262636'
      g.font='600 57px sans-serif'
      g.fillText(variant===2?'广美毕业展':'广州美术学院',32,83)
      g.font='600 34px Arial';g.fillText(variant===2?'GRADUATION SHOW':'GAFA   /   美术馆',33,148)
      g.font='22px Arial';g.fillText('Guangzhou Academy of Fine Arts',35,202)
      g.fillStyle='#272830';g.fillRect(0,h-105,512,105)
      g.fillStyle='#fff';g.font='bold 38px Arial';g.fillText('05.24    —    06.29',31,h-39)
    }
    for(let i=0;i<3200;i++){
      g.fillStyle=i%2?'#ffffff10':'#2115100b';g.fillRect(k.random()*w,k.random()*h,1,2)
    }
  })
  const a=new T.MeshStandardMaterial({map,roughness:.77,emissive:0xfff1db,emissiveMap:map,emissiveIntensity:0})
  k.lights.push([a,.54])
  return a
}

// Build the actual sides of each glyph from its alpha contour. The front face
// retains antialiasing and the 11 cm sidewalls cast attached lettering shadows.
function raisedLetters(k,x,y,z){
  const W=8.74,H=.83
  const label=canvasMap(1050,94,(g,w,h)=>{
    g.font='bold 85px "PingFang SC","Noto Sans CJK SC",Arial,sans-serif'
    g.textBaseline='middle';g.fillStyle='white'
    g.fillText('美 术 馆  ART MUSEUM',5,h/2,w-10)
  })
  const c=label.image,w=c.width,h=c.height,p=c.getContext('2d').getImageData(0,0,w,h).data
  const hit=(i,j)=>i>=0&&i<w&&j>=0&&j<h&&p[4*(i+j*w)+3]>127
  const positions=[],indices=[]
  function quad(u,v,U,V){
    const n=positions.length/3
    for(const [i,j,a] of [[u,v,0],[U,V,0],[U,V,.111],[u,v,.111]])positions.push((i/w-.5)*W,(.5-j/h)*H,a)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(hit(i,j)){
    if(!hit(i-1,j))quad(i,j,i,j+1)
    if(!hit(i+1,j))quad(i+1,j+1,i+1,j)
    if(!hit(i,j-1))quad(i+1,j,i,j)
    if(!hit(i,j+1))quad(i,j+1,i+1,j+1)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals()
  const body=new T.Mesh(g,new T.MeshStandardMaterial({color:0xc1b9aa,side:T.DoubleSide}))
  body.rotation.y=-Math.PI/2;body.position.set(x,y,z);body.castShadow=true;body.receiveShadow=true;k.add(body,100)
  const face=new T.MeshStandardMaterial({map:label,alphaTest:.45,color:0xfffcf0,roughness:.6,emissive:0xfff2de,emissiveMap:label})
  k.lights.push([face,1.42])
  k.instance(new T.PlaneGeometry(1,1),face,x-.112,y,z,W,H,1,-Math.PI/2)
}

export function artMuseum(k,b){
  const {x,z,w,d,h}=b
  const {box,cyl,side,brick,red,ivory,gray,stone,rail,steel,chrome,glass,light,roof,shadow,mat,windows,solid,floor,deck,railing}=k
  const W=x-w/2,E=x+w/2,N=z-d/2,S=z+d/2
  const seam=mat(0x914330,'wall'),panel=mat(0xaa503b,'wall'),internal=mat(0x672f2a,'wall')
  // Walls behind the stair voids, and the two pairs of setbacks along each face.
  box(internal,x,h*.48,z,w-9.3,h*.98,d-9.3)
  solid(x,z,w-9.3,d-9.3,0,h)
  for(const s of side){
    const X=x+s*(w/2-2.46),Z=z+s*(d/2-2.46)
    if(s<0) {
      for(const v of side){
        const center=z+v*(d*.25-1.55)
        box(internal,X,h*.5,center,4.85,h-.45,d*.5-10.5)
        solid(X,center,4.85,d*.5-10.5,0,h)
      }
      box(internal,X,10.02,z,4.85,10.21,7.41)
    } else {
      box(internal,X,h*.5,z,4.85,h-.45,d-13.6)
      solid(X,z,4.85,d-13.6,0,h)
    }
    box(internal,x,h*.5,Z,w-13.6,h-.45,4.85)
    solid(x,Z,w-13.6,4.85,0,h)
    for(const p of side){
      const cx=x+p*((w/2-6.85+3.7)*.5),cz=z+p*((d/2-6.85+3.7)*.5)
      const aw=w/2-6.85-3.7,ad=d/2-6.85-3.7
      box(panel,X+s*2.22,7.61,cz,.54,15.22,ad)
      box(panel,cx,7.61,Z+s*2.22,aw,15.22,.54)
      // 40 pressed horizontal courses. The reveals are physical, so they
      // catch the grazing sunlight on the south and west elevations.
      for(let i=0;i<40;i++){
        const y=.47+i*.366
        box(seam,X+s*2.5,y,cz,.117,.058,ad)
        box(seam,cx,y,Z+s*2.5,aw,.058,.117)
      }
    }
    for(const [A,B,axis] of [[x+s*w/2,z,1],[x,z+s*d/2,0]]){
      function skin(m,l,y,off,width,height,depth,dist=0){
        if(axis)box(m,A+s*off,y,B+l,depth,height,width,0,dist)
        else box(m,A+l,y,B+s*off,width,height,depth,0,dist)
      }

      const lobby=axis&&s<0
      skin(glass,0,lobby?9.62:7.33,-.017,7.42,lobby?9.82:14.45,.16)
      for(let i=-3;i<=3;i++){
        const overDoor=lobby&&i===0
        skin(steel,i*1.22,overDoor?9.12:7.53,.114,.089,overDoor?11.04:14.23,.15)
      }
      for(let i=lobby?2:0;i<=6;i++)skin(steel,0,.55+i*2.3,.128,7.42,.077,.14)
      skin(panel,0,14.98,.024,7.47,1.09,.58)
      skin(shadow,0,14.33,.22,7.56,.18,.75)
      skin(red,0,5.29,1.15,9.38,.54,2.64)
      skin(ivory,0,5,1.15,9.03,.089,2.52)
      for(const p of side){
        skin(chrome,1.03*p,2.04,.167,.053,2.89,.067)
        skin(chrome,(lobby?.90:.16)*p,1.85,.223,.067,1.26,.092)
        skin(light,2.18*p,4.93,1.9,1.18,.08,.31)
      }
      skin(chrome,0,3.53,.18,4.14,.113,.129)
      if(axis)railing(A+s*2.4,B-4.52,A+s*2.4,B+4.52,5.56,{tube:true})
      else railing(A-4.52,B+s*2.4,A+4.52,B+s*2.4,5.56,{tube:true})
    }
  }

  // Recessed entrance vestibule, aluminium storefront frame and glass sliders.
  const entranceGlass=new T.MeshStandardMaterial({
    color:0x8da6ab,metalness:.48,roughness:.082,transparent:true,opacity:.37,
    envMapIntensity:.68,depthWrite:false
  })
  const amber=mat(0xf7dc99,'glow')
  const warmSign=mat(0xceb483,'window')
  const matting=mat(0x46474a,'plain')
  deck(W-.12,W+4.78,z-3.7,z+3.7,.555,gray,.62)
  box(steel,W+2.25,4.85,z,4.89,.27,7.35)
  box(windows[5],W+4.58,2.6,z,.19,4.1,7.38)
  box(matting,W+.28,.569,z,2.68,.026,3.46,0,115)
  box(entranceGlass,W-.028,4.12,z,.031,1.18,7.32)
  for(const v of side){
    box(entranceGlass,W-.04,2.02,z+2.42*v,.036,2.96,2.38)
    box(entranceGlass,W-.117,2.02,z+1.13*v,.04,2.96,.72)
    solid(W-.03,z+v*2.24,.11,2.91,.55,3.55)
    box(k.chrome,W-.145,1.99,z+v*.78,.096,2.86,.074)
    for(const y of [.63,1.63,3.39]){
      box(k.chrome,W-.13,y,z+2.24*v,.09,.056,2.92)
    }
    box(k.chrome,W+2.04,4.58,z+v*2.47,3.91,.15,.24)
    box(amber,W+2.04,4.49,z+v*2.47,3.85,.076,.11)
    box(warmSign,W+4.43,2.58,z+v*2.53,.12,1.74,1.1)
    box(steel,W+4.42,1.76,z+v*2.53,.14,.14,1.12)
    box(rail,W+2.1,.99,z+v*2.12,1.56,.79,.54)
    box(k.ivory,W+2.1,1.42,z+v*2.12,1.66,.14,.59)
    for(let j=0;j<3;j++){
      const cx=W+1.02+j*1.32
      cyl(rail,cx,4.54,z+1.58*v,.104,.144,.31,10)
      cyl(amber,cx,4.368,z+1.58*v,.115,.115,.065,10)
    }
    // Small turnstile signs and removable cordon by the entrance.
    for(const j of [0,1,2]){
      const X=W-1.14-j*1.58,Z=z+v*2.44
      cyl(k.chrome,X,1.07,Z,.034,.039,1.035,9,132)
      cyl(k.chrome,X,.59,Z,.128,.21,.062,10,135)
      k.ball(k.chrome,X,1.58,Z,.055,.055,.055,104)
      if(j!==2)box(k.rail,X-.79,1.51,Z,1.58,.068,.023,0,133)
    }
    box(k.chrome,W-2.54,1.54,z+v*3.21,.112,1.96,.106)
    box(k.rail,W-2.54,.63,z+v*3.21,.65,.15,.75)
    box(shadow,W-2.54,2.16,z+v*3.21,.122,.65,.83)
    box(v===1?k.ivory:amber,W-2.61,2.16,z+v*3.21,.049,.57,.75)
    k.textPlane(v===1?'出 口':'入 口',.61,.215,W-2.65,2.16,z+v*3.21,-Math.PI/2,'bold 128px sans-serif','#282c2c',69)
  }
  k.textPlane('广州美术学院大学城美术馆',3.43,.312,W-.278,4.1,z,-Math.PI/2,'bold 125px sans-serif','#fff0c9',105)
  // External stairs at the four cropped corners.
  for(const sx of side)for(const sz of side){
    const A=x+sx*(w/2-2.76),C=z+sz*d/2
    box(internal,A-sx*2.13,7.6,C-sz*3.56,.47,15.2,6.9)
    solid(A-sx*2.13,C-sz*3.56,.47,6.9,0,15.2)
    for(let i=0;i<3;i++){
      const y=h*i/3,Y=h*(i+1)/3,m=(y+Y)*.5
      const z0=C-sz*5.5,z1=C-sz*1.5
      const x0=A+sx*.96,x1=A-sx*.96
      k.stairs(x0,z0,y,x0,z1,m,1.8,shadow)
      k.stairs(x1,z1,m,x1,z0,Y,1.8,shadow)
      deck(A-1.9,A+1.9,C-sz*.75-.76,C-sz*.75+.76,m,rail,.21)
      deck(A-1.9,A+1.9,C-sz*6.23-.76,C-sz*6.23+.76,Y,rail,.21)
      railing(A-1.88,C,A+1.88,C,m)
      railing(A+sx*1.84,C,A+sx*1.84,z1,m)
      railing(A+sx*1.84,C-sz*6.91,A+sx*1.84,z0,Y)
    }
  }
  // The glazing on the lake side looks onto a shaded equipment canopy.
  // Its end faces and grilles can be seen at 07:40 in the aerial footage.
  const plant=mat(0xb7b2a7,'metal')
  for(let i=0;i<9;i++){
    const Z=z+5.79+1.69*i
    box(gray,E+.61,.83,Z,1.41,1.57,1.54)
    box(steel,E+1.332,.84,Z,.082,1.45,1.44)
    box(plant,E+.77,1.72,Z,1.68,.143,1.59)
    for(let j=0;j<6;j++) box(chrome,E+1.38,.29+.214*j,Z,.058,.071,1.35,0,127)
  }
  solid(E+.7,z+12.55,1.49,15.28,0,1.79)
  // Printed banners on tubular frames and the set-back centre print.
  const flat=new T.PlaneGeometry(1,1)
  for(const i of [-1,0,1]){
    const Z=z+i*9.28,aw=i===0?7.18:4.62,ah=i===0?8.23:13.17,y=i===0?10.12:8.27
    const X=W-(i===0?.245:.54)
    k.instance(flat,sheet(k,i+1),X,y,Z,aw,ah,1,-Math.PI/2)
    for(const s of side){
      const a=Z+s*(aw/2+.085)
      box(steel,X+.04,y,a,.132,ah+.28,.074)
      box(steel,X+.04,y+s*(ah/2+.1),Z,.132,.085,aw+.21)
      if(i!==0)for(let j=-5;j<=5;j++){
        box(steel,X+.24,y+j*1.18,a,.53,.062,.067,0,132)
        k.beam(steel,[X+.02,y+j*1.18,a],[X+.48,y+j*1.18-.44,a],.022,5,98)
      }
    }
  }
  raisedLetters(k,W-.129,13.83,z+16.64)
  // Two sculptures are visible on the 04 and BV-12 entrance photographs.
  // Their cast bronze silhouettes are original studies at the observed scale.
  entryCasts(k,W,z)
  for(const p of side){
    const Z=z+p*3.28
    cyl(ivory,W+.48,2.74,Z,.19,.21,4.31,12)
    for(const s of side){
      const X=W-.729,A=z+p*9.28+s*2.393
      for(let j=0;j<13;j++){
        const y=1.63+j*1.01
        k.beam(steel,[X,y,A],[X+.21,y+.51,A+s*.127],.021,5,131)
        k.beam(steel,[X+.21,y+.51,A+s*.127],[X,y+1.01,A],.021,5,131)
      }
    }
    for(const i of [0,1]){
      const pts=[]
      for(let j=0;j<=18;j++){
        const u=j/18
        pts.push([W-.344,3.08+i*.253+.256*Math.cos(u*Math.PI*2),z+p*u*3.42])
      }
      for(let j=0;j<18;j++)k.beam(chrome,pts[j],pts[j+1],.015,4,57)
    }
  }
  // West entrance and open flanking ramps
  deck(W-4.75,W-.08,z-9.3,z+9.3,.555,stone,.61)
  k.stairs(W-6.55,z,0,W-4.75,z,.555,18.6,stone,false)
  for(const s of side){
    const A=z+s*9.3,C=z+s*13
    box(stone,W-2.4,.101,(A+C)/2,2.85,.36,3.75,0,0,s*.149)
    k.ramp(W-2.4,C,0,W-2.4,A,.555,2.85)
    for(const p of side)railing(W-2.4+1.37*p,A,W-2.4+1.37*p,C,.555,{end:0})
  }
  // The drone footage shows a cruciform skylight, a raised coping, and eight
  // paired white ventilation caps around it.
  // Cut the last flights through the slab. The dark corners on the
  // aerials are open stair wells, not painted rectangles.
  deck(W+4.77,E-4.77,N,S,h,roof,1.08)
  for(const p of side){
    const outer=x+p*(w/2-.48)
    deck(outer-.48,outer+.48,N,S,h,roof,1.08)
    const X=x+p*(w/2-2.85)
    deck(X-1.91,X+1.91,N+6.92,S-6.92,h,roof,1.08)
    for(const q of side){
      const A=z+q*(d/2-.48)
      deck(X-1.91,X+1.91,A-.48,A+.48,h,roof,1.08)
      const Z=z+q*(d/2-.93)
      for(const u of side)railing(X+u*1.911,Z,X+u*1.911,Z-q*5.97,h)
      railing(X-1.911,Z,X+1.911,Z,h)
    }
  }
  for(const s of side){
    box(red,x,h-.62,z+s*d/2,w+.2,1.21,.38)
    box(red,x+s*w/2,h-.62,z,.38,1.21,d+.3)
    railing(W,z+s*d/2,E,z+s*d/2,h)
    railing(x+s*w/2,N,x+s*w/2,S,h)
    box(seam,x,h+.082,z+s*10.54,w-.38,.165,.22)
    box(seam,x+s*10.54,h+.082,z,.22,.165,d-.38)
    for(const p of side){
      const VF=x+s*(w/2-7.12),VZ=z+p*(d/2-7.63)
      box(seam,VF,h+.36,VZ,2.02,.746,2.08)
      box(steel,VF,h+.772,VZ,2.21,.096,2.21)
      cyl(rail,VF,h+.877,VZ,.718,.718,.181,10)
      cyl(steel,VF,h+.981,VZ,.21,.21,.105,8,225)
      solid(VF,VZ,2.11,2.11,h,h+1)
      for(let j=0;j<5;j++)box(chrome,VF+(j-2)*.21,h+.987,VZ,.051,.054,1.176,0,225)
      for(const q of side)for(const r of side){
        const X=x+s*(q===1?18:11)+r*1.19,Z=z+p*(q===1?11:18)
        box(steel,X,h+.39,Z,2.18,.89,4.35)
        box(ivory,X,h+.91,Z,2.27,.2,4.44)
        box(rail,X,h+1.016,Z,2.25,.045,.08)
        box(steel,X+r*1.071,h+1.012,Z,.083,.069,4.47)
        box(ivory,X,h+.44,Z+p*2.218,2.05,.33,.16)
        solid(X,Z,2.19,4.36,h,h+1)
      }
    }
  }
  // A single folded-glass cross. Its ridges meet on four diagonal
  // valleys over the centre, in lieu of a line of overlapping gable caps.
  const frost=new T.MeshStandardMaterial({color:0xa9d2cc,roughness:.37,metalness:.29,
    emissive:0x91c3bc,emissiveIntensity:.29,side:T.DoubleSide})
  k.lights.push([frost,.76])
  box(shadow,x,h+.195,z,38,.39,7.2)
  solid(x,z,38,7.2,h,h+1.36)
  for(const p of side){
    box(shadow,x,h+.195,z+p*11.31,7.2,.39,15.42)
    solid(x,z+p*11.31,7.2,15.42,h,h+1.36)
  }
  const panes=[],mullion=mat(0x688081,'metal')
  for(const flip of [true,false])for(const s of side)for(const p of side){
    const pt=(u,v,extra=0)=>[x+(flip?s*u:p*v),h+1.37-v*.272+extra,z+(flip?p*v:s*u)]
    const a=pt(0,0),b=pt(19,0),c=pt(19,3.6),d=pt(3.6,3.6)
    panes.push(...a,...b,...d,...d,...b,...c,...b,...pt(19,0,-.98),...c)
    k.beam(mullion,pt(3.6,3.6,.03),pt(19,3.6,.03),.07,6)
    if(flip)k.beam(chrome,pt(0,0,.04),pt(3.6,3.6,.04),.084,6)
    if(p===1)k.beam(chrome,pt(0,0,.04),pt(19,0,.04),.096,6)
    for(let i=1;i<=12;i++){
      const t=i*19/12
      k.beam(mullion,pt(t,0,.053),pt(t,Math.min(t,3.6),.053),.052,5)
    }
    for(let j=1;j<=2;j++)k.beam(mullion,pt(j*1.2,j*1.2,.043),pt(19,j*1.2,.043),.045,5)
  }
  const skin=new T.BufferGeometry()
  skin.setAttribute('position',new T.Float32BufferAttribute(panes,3))
  skin.computeVertexNormals()
  const pane=new T.Mesh(skin,frost)
  pane.castShadow=pane.receiveShadow=true
  k.add(pane)
  // Roof light protection and grounding rods are visible from the south.
  cyl(steel,x,h+4.6,z,.054,.118,6.53,7)
  for(const p of side){
    for(let i=0;i<3;i++)cyl(ivory,x+p*22,h+.762,z+(i-1)*3.38,.099,.119,1.527,8,298)
    box(chrome,x+p*22,h+.178,z,.153,.12,7.05,0,208)
  }
  // Rounded upper terrace extending over the lake, visible behind the gallery.
  const cx=170,cz=139
  for(const [y,r] of [[.22,15.2],[4.8,12.9]]){
    cyl(stone,cx,y-.28,cz,r,r,.56,48)
    cyl(red,cx,y-.56,cz,r+.05,r+.05,.29,48)
    for(let i=-Math.floor(r)+1;i<=r-1;i++)floor(cx,cz+i,2*Math.sqrt(r*r-i*i),1.1,y)
    if(y>2){
      for(let i=0;i<20;i++){
        const a=-2.24+i*.126,b=a+.126
        const ax=cx+Math.cos(a)*(r-.13),az=cz+Math.sin(a)*(r-.13)
        const bx=cx+Math.cos(b)*(r-.13),bz=cz+Math.sin(b)*(r-.13)
        railing(ax,az,bx,bz,y)
        if(i%4===0)k.column(ax,az,.22,4.5,.34)
      }
    }
  }
}

// Bronze fragments on staggered plinths. Rough facets break up highlights on
// the cast surface without adding meshes to distant shots.
function entryCasts(k,W,z){
  const {box,solid,instance,mat,beam}=k
  const bronze=mat(0x574d3d,'metal'),edge=mat(0x6a604e,'metal')
  const stone=mat(0xae8070,'rock')
  const g=new T.IcosahedronGeometry(1,1)
  const plinthX=W-1.42
  for(const s of k.side){
    const X=plinthX,Z=z+s*15.48,h=s>0?1.03:.26
    box(stone,X,h*.5,Z,1.91,h,3.12)
    box(stone,X,h+.043,Z,1.99,.087,3.21)
    solid(X,Z,1.99,3.21,0,h+2.21)
    const point=(a,b,c)=>[X+c,h+.087+b,Z+a]
    const piece=(a,b,c,U,V,R,rx=0,m=bronze)=>instance(g,m,...point(a,b,c),R,V,U,0,178,rx)
    piece(0,.053,0,1.36,.095,.71)
    for(let j=0;j<(s>0?3:1);j++){
      const A=(j-1)*(s>0?.67:0),B=s<0?1.39:1-.37*Math.abs(A),C=j===1?.32:-.11
      piece(A*.93,B,C,.277,.48,.224,-.38)
      piece(A*.93-.116,B+.451,C,.157,.226,.173,-.36)
      piece(A*.93-.161,B+.696,C,.16,.201,.182,.07,edge)
      piece(A*.93-.13,B+.787,C,.189,.121,.198,.18)
      piece(A*.93-.18,B+.675,C-.17,.047,.043,.045)
      for(const u of [-1,1]){
        const z0=A+u*.191,z1=A+u*.318-.17,z2=A+u*.482-.374
        const P=point(z0,B+.291,C)
        const Q=point(z1,B+.126,C-.29)
        const R=point(z2,B+(j===1?.27:-.03),C-.46)
        beam(bronze,P,Q,.103,7,178);beam(edge,Q,R,.082,7,178)
        piece(z1,B+.126,C-.29,.123,.122,.116)
        piece(z2,B+(j===1?.27:-.03),C-.46,.094,.117,.079)
        const knee=A+u*.21+.09
        piece(knee,B*.528,C-.118,.164,.38,.208,u*.47)
        const toe=A+u*.398+.188
        beam(bronze,point(knee,B*.47,C-.116),point(toe,.088,C-.251),.11,7,178)
        piece(toe,.12,C-.279,.148,.113,.218)
      }
    }
    for(let j=0;j<(s>0?12:4);j++){
      const u=Math.sin(4.8*j)
      piece(u*.88,.248+.128*u,.39*Math.cos(4.8*j),.177,.391,.23,.4*u,j%2?bronze:edge)
    }
  }
}
