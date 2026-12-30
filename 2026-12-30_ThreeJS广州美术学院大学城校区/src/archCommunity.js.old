import {atrium} from './archLibrary.js'
// Library interior, the freestanding metal-roofed sports hall, dining hall
// and northeast workrooms have different structures from the teaching bars.
export function community(k,B){
  const {box,side,red,brick,darkRed,ivory,gray,stone,pillar,rail,steel,glass,light,windows,mat,
    railing,deck,column,solid,floor}=k
  const b=B.library
  const a=-8.85,r=39.82,t=28.9,c=45.34,x=(a+r)/2,z=(t+c)/2
  const w=r-a,d=c-t
  box(brick,x,2.36,z,w,4.7,d)
  solid(x,z,w,d,0,4.8)
  // The reading-room galleries encircle a skylit lobby. Leave a wide central
  // portal open beneath the sign instead of sealing the entrance with glass.
  for(const X of [a,r]){
    box(red,X,11.7,z,.42,13.8,d)
    solid(X,z,.42,d,4.8,18.9)
    for(const Z of [t,c])column(X,Z,4.8,18.8,.36,gray)
  }
  for(let j=0;j<3;j++){
    const y=4.8+j*4.66
    for(const Z of [t,c]){
      const entrance=j===0
      for(let l=0;l<7;l++){
        const X=a+(l+.5)*w/7
        if(entrance&&l===3)continue
        box(windows[j===0?3:1],X,y+2.04,Z,w/7-.16,3.8,.19)
        solid(X,Z,w/7,.19,y,y+4.66)
        box(brick,X-w/14,y+2.05,Z,.24,4.2,.32)
      }
      box(brick,x,y+4.24,Z,w,1.24,.42)
    }
    if(j>0){
      deck(a,a+6,t,c,y,ivory)
      deck(r-6,r,t,c,y,ivory)
      deck(a+6,r-6,t,t+3,y,ivory)
      deck(a+6,r-6,c-3,c,y,ivory)
      for(const X of [a+5.89,r-5.89])railing(X,t+3,X,c-3,y)
      for(const Z of [t+2.91,c-2.91])railing(a+6,Z,r-6,Z,y)
    }
    for(const Z of [t+1.55,c-1.55])for(let l=0;l<7;l++){
      box(light,a+(l+.5)*w/7,y+4.04,Z,1.07,.12,.33)
    }
  }
  atrium(k,x,z)
  for(let i=0;i<19;i++)box(ivory,a+i*w/18,18.88,z,.29,.84,d)
  for(const Z of [t,c])box(rail,x,18.95,Z,w,.52,.15)
  k.textPlane('图 书 馆    LIBRARY',8.2,.87,x,8.96,c+.245)
  for(const X of [x-3.4,x+3.4])box(k.chrome,X,6.26,c+.06,.143,2.91,.324)
  // Over the indoor arena a pale hipped roof sits above the stepped fan plan.
  for(const b of Object.values(B)){
    const {id,type,x,z,w,d,h,floors}=b
    if(!['canteen','clinic','gym','lab'].includes(type))continue
    const isLab=type==='lab', isGym=type==='gym',eating=type==='canteen'
    const paint=id==='pool'?ivory:isLab?brick:red
    const roof=k.roof
    const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2
    const inset=isLab?.49:2.46
    const height=id==='gym'?10.9:h
    box(paint,x,height*.49,z,w-2*inset,height*.99,d-2*inset)
    solid(x,z,w-2*inset,d-2*inset,0,height)
    for(let i=0;i<(id==='gym'?2:floors);i++){
      const H=height/(id==='gym'?2:floors),y=i*H
      if(!isLab||id==='sculpt')for(const s of side){
        const Z=z+s*(d*.5-inset+.03)
        const X=x+s*(w*.5-inset+.03)
        const nc=Math.ceil(w/7.9),nr=Math.ceil(d/7.9)
        for(let j=0;j<nc;j++)box(windows[(j+2*i)%5],x0+w*(j+.5)/nc,y+H*.54,Z,(w-2*inset)/nc-.44,H*(isLab?.18:.59),.11)
        if(isLab&&id==='sculpt')continue
        for(let j=0;j<nr;j++)box(windows[(i+j)%5],X,y+H*.53,z0+d*(j+.5)/nr,.12,H*.62,(d-2*inset)/nr-.42)
        if(i===0){
          for(let j=0;j<=nc;j++)column(x0+.42+j*(w-.84)/nc,z+s*(d/2-.62),0,height-.45,.265,gray,8)
          for(let j=1;j<nr;j++)column(x+s*(w/2-.62),z0+.42+j*(d-.84)/nr,0,height-.45,.265,gray,8)
        }
      }
      if(!isLab&&i>0){
        deck(x0,x1,z0,z1,y,ivory)
        for(const s of side){
          box(red,x,y-.34,z+s*d*.5,w,.46,.13)
          if(eating){
            railing(x0,z+s*(d/2-.15),x1,z+s*(d/2-.15),y)
            railing(x+s*(w/2-.15),z0,x+s*(w/2-.15),z1,y)
          }
        }
      }
    }
    deck(x0,x1,z0,z1,height,roof,.59)
    for(const s of side){
      box(paint,x,height,z+s*d*.5,w,.55,.24)
      box(paint,x+s*w*.5,height,z,.24,.55,d)
    }
    if(isLab&&['sculpt','labE'].includes(id)){
      for(let i=0;i<4;i++)for(let j=0;j<Math.floor(d/7);j++){
        const X=x0+(i+.5)*w/4,Z=z0+3.9+j*7
        box(paint,X,h+.76,Z,w/4-1.15,1.61,4.5)
        box(glass,X,h+1.61,Z-1.92,w/4-1.46,1.52,.2)
        box(roof,X,h+1.45,Z,w/4-1.05,.21,5.04,0,0,.33)
      }
    }
    if(id==='midEast'||id==='northEast'){
      const face=x1-.41
      for(const s of side)box(gray,x,h+.105,z+s*(d/2-.1),w,.21,.26)
      for(let i=0;i<3;i++) {
        const u=z0+3.1+i*6.25
        box(steel,face,h*.63,u,.25,h*.39,3.8)
        for(let n=0;n<6;n++)box(k.chrome,face+.16,h*.477+.061*n*h,u,.16,.069,3.68,0,127)
        box(k.roofGray,x,h+.237,u,w*.63,.512,2.84)
        box(glass,x,h+.524,u,w*.6,.083,2.79)
      }
    }
    if(eating){
      box(red,x-9,h+1.32,z,19,2.7,16)
      box(k.roofGray,x-9,h+2.84,z,20,.35,17)
      for(let i=0;i<4;i++)box(k.roofGray,x+10,h+.66,z0+6+i*8,4.56,1.29,5.12)
    }
    if(id==='gym'){
      // The 05:16 north shot distinguishes the recessed white sports roof
      // from the surrounding lower red terrace within the plan footprint.
      const W=w-.86,L=45.1,CX=x+.22,CZ=z-.6
      box(rail,CX,12.73,CZ,W-.58,3.7,L-.49)
      solid(CX,CZ,W,L,10.9,15.24)
      for(const s of side){
        const end=CZ+s*L*.5
        box(glass,CX,12.75,end,W-.61,3.27,.185)
        box(gray,CX,14.49,end,W,.357,.56)
        for(let j=0;j<=14;j++)box(ivory,CX+W*(j/14-.5),12.8,end,.176,3.94,.311)
        box(rail,CX+s*W*.5,12.7,CZ,.34,3.8,L)
        for(let j=0;j<=19;j++)box(steel,CX+s*W*.5,12.77,CZ-L/2+j*L/19,.548,3.87,.144)
        box(ivory,CX+s*W*.25,14.97,CZ,W*.504,.37,L+1.08,0,0,0,-s*.038)
        for(let j=0;j<=23;j++)box(k.roofGray,CX+s*W*.25,15.18,CZ-L/2+j*L/23,W*.502,.061,.092,0,300,0,-s*.038)
        for(let i=0;i<2;i++)box(gray,CX+W*(.13+.168*i),11.33,z+s*30.6,4.44,.94,3.57)
      }
      box(ivory,CX,15.44,CZ,.596,.156,L+1.11)
      floor(CX,CZ,W,L,15.3)
      k.textPlane('多功能体育馆',8,.98,x,9.8,z1+.15)
      // Elliptical rim above the western pedestrian access.
      for(const sideZ of side)for(let j=0;j<18;j++){
        const start=(j/18-.5)*Math.PI,stop=start+Math.PI/18
        const pt=a=>[x0+.02-5.96*Math.cos(a),z+sideZ*22+Math.sin(a)*11.6]
        const [a,b]=pt(start),[c,d]=pt(stop)
        const angle=Math.atan2(b-d,c-a)
        const len=Math.hypot(c-a,d-b)
        box(brick,(a+c)/2,10.41,(b+d)/2,len+.15,1.1,.38,angle)
        box(k.roof,((a+c)/2+x0+.4)*.5,10.65,(b+d)/2,x0+.56-(a+c)*.5,.54,Math.abs(d-b)+.144)
        if(j%3===2)column(a,b,0,9.92,.27,gray)
        railing(a,b,c,d,10.88,{metal:steel,blocked:false})
      }
    }
  }
}
