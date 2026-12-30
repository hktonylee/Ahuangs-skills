import { dormDetails } from './archDorm.js'
import { roofscape } from './archRooftops.js'
import * as T from 'three'
import { canvasMap } from './archKit.js'

// Building sections are punched for the podium and the two streets below it.
// There is no damper collision over the entire building footprint.
export function school(k,byId){
  const {box,cyl,beam,side,red,brick,darkRed,ivory,gray,stone,pillar,rail,steel,chrome,glass,light,roof,roofGray,shadow,windows,
    mat,random,railing,strips,deck,column,solid,floor}=k
  const residential=dormDetails(k)
  const terra=mat(0xb37860,'wall')
  const hydrant=mat(0xbb3224,'metal')
  const plane=new T.PlaneGeometry(1,1)
  const leafGeo=new T.BufferGeometry()
  const pp=[],col=[]
  for(let j=0;j<74;j++){
    const a=random()*6.2832,r=Math.sqrt(random()),v=random()
    const x=r*Math.cos(a),z=r*Math.sin(a),y=.65+v*.35-.34*r*r
    const c=new T.Color([0x689743,0x5a772e,0x749b4e,0x3c5928,0xb4b964][Math.floor(random()*5)])
    const dx=Math.cos(a)*.228,dz=Math.sin(a)*.228
    pp.push(x-dx,y-.04,z-dz,x-dz*.32,y+.06,z+dx*.32,x+dx,y-.09,z+dz)
    for(let q=0;q<3;q++)col.push(c.r,c.g,c.b)
  }
  leafGeo.setAttribute('position',new T.Float32BufferAttribute(pp,3))
  leafGeo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  leafGeo.computeVertexNormals()
  const leaves=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.79})
  k.shrubs=(x,y,z,u,v,w)=>{
    k.instance(leafGeo,leaves,x,y,z,u,v,w,random()*6.28,162)
    for(let j=0;j<3;j++)k.instance(plane,plants,x,y+v*.47,z,u*1.84,v*1.25,1,j*1.04+random()*.6,136)
  }
  const plantMap=canvasMap(256,198,(g,w,h)=>{
    for(let i=0;i<72;i++){
      let x=w*.52,y=h*.98,dx=(random()-.5)*195,dy=-47-random()*131
      g.strokeStyle='#382c1f';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.2,y+dy*.9,x+dx,y+dy);g.stroke()
      for(let j=1;j<8;j++){
        let f=j/7
        g.fillStyle=['#42622e','#507338','#709642','#88a549','#3b5225'][Math.floor(random()*5)]
        g.beginPath();g.ellipse(x+dx*f+(j%2?1:-1)*7,y+dy*Math.sqrt(f),6,6+random()*8,(j%2?1:-1)*random()*1.5,0,Math.PI*2);g.fill()
      }
    }
  })
  const plants=new T.MeshStandardMaterial({map:plantMap,color:0xc9d7bf,side:T.DoubleSide,alphaTest:.46,roughness:.86})
  // The south facade is planted continuously except for the recessed slot.
  // Dense leaves hang over the rail, with the lower shoots visible in profile.
  const trailing=canvasMap(512,256,(g,w,h)=>{
    let n=52
    const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
    for(let j=0;j<88;j++){
      const a=w*r(),len=22+211*r()
      g.strokeStyle='#453e2e';g.lineWidth=1.3
      g.beginPath();g.moveTo(a,0);g.lineTo(a+6,len);g.stroke()
      for(let i=0;i<len;i+=9+r()*7){
        g.fillStyle=['#4f7332','#768636','#48622a','#a5b45e','#617f39'][r()*5|0]
        g.beginPath();g.ellipse(a+Math.sin(i*.26)*6+i/12,i,6,10,(i%2-.9)*1.2,0,Math.PI*2);g.fill()
      }
    }
  })
  const creeper=new T.MeshStandardMaterial({map:trailing,color:0xc1ccaf,side:T.DoubleSide,alphaTest:.46,roughness:.84})
  function greenery(x,height,z,w,full=false){
    box(terra,x,height+.24,z,w,.48,.56)
    solid(x,z,w,.56,height,height+.48)
    box(k.mat(0x4d412d),x,height+.486,z,w-.07,.02,.55,0,120)
    if(full){
      const n=Math.ceil(w/2.5)
      for(let i=0;i<n;i++){
        const cx=x+w*((i+.4+random()*.2)/n-.5),scale=.91+random()*.38+.093*Math.sin(height*3+x*.86)
        k.instance(plane,plants,cx,height+1.39*scale,z+.32,w/n*1.52,scale*2.45,1,random()*.36-.18)
        k.instance(plane,creeper,cx,height+.98,z+.725,w/n*(1.08+random()*.43),(.887+random()*.97)*scale,1,random()*.103-.05,0,-.089)
        k.instance(leafGeo,leaves,cx,height+.38,z+.53,1.06,1.3*scale,.61,0,205)
      }
    }
    for(let i=.52;i<w;i+=(full?.82:1.05)+random()*.43){
      const h=full?1.57+random()*1.84:1.08+random()*1.66
      const X=x-w/2+i
      k.instance(leafGeo,leaves,X,height+.4,z,.76,h,.58,random()*6.28,153)
      k.instance(plane,plants,X,height+h*.38+.39,z-.28,1.96,h*.79,1,random()*1.9-.92,190,.26)
      k.instance(plane,plants,X+.3,height+h*.39+.35,z+.27,1.77,h*.77,1,random()*1.9-.95,165,-.27)
      k.instance(plane,plants,X,height+h*.5+.4,z,1.75,h,1,random()*.81-.4)
      k.instance(plane,plants,X,height+h*.44+.4,z+.12,1.49,h*.92,1,Math.PI*.33+random()*.8,160)
    }
  }
  function plantBox(x,y,z,s){
    box(roofGray,x,y+.37,z+s*.24,1.03,.74,.44,0,164)
    cyl(shadow,x+.13,y+.37,z+s*.472,.283,.283,.04,10,153,Math.PI/2)
    cyl(chrome,x+.13,y+.37,z+s*.5,.064,.064,.04,8,78,Math.PI/2)
    for(let j=-2;j<=2;j++)box(steel,x+.13,y+.37+j*.089,z+s*.498,.54,.018,.025,0,58)
    beam(steel,[x-.29,y+.24,z+s*.48],[x-.29,y+.25,z+s*.84],.035,5,55)
    beam(steel,[x-.29,y+.25,z+s*.84],[x-.29,y-.14,z+s*.84],.035,5,55)
  }
  function balcony(b,dorm=false){
    const {id,x,z,w,d,h,floors}=b
    const main=id==='main',courts=dorm&&id!=='guest'
    const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2
    const ys=[0,4.8]
    for(let i=2;i<=floors;i++)ys.push(main&&i===4?17.96:4.8+(h-4.8)*(i-1)/(floors-1))
    const breaks=dorm?[]:[[-30,-23.8],[10.1,21.1],[43,50.2]]
    const through=dorm?[]:[[-30,-23.8],[-17.2,-8.9],[10.1,21.1],[43,50.2]]
    const color=dorm?gray:brick, edge=dorm?ivory:red
    const depth=dorm?2.1:2.76
    // The dormitories are pierced by two parallel rooms of open air. Splitting
    // each plate keeps these light wells open all the way to the ground.
    function plate(end,y,m,thickness){
      if(!courts){deck(x0,end,z0,z1,y,m,thickness);return}
      deck(x0,end,z0,z-d*.16,y,m,thickness)
      deck(x0,end,z+d*.16,z1,y,m,thickness)
      for(const [l,r] of [[x0,x0+w*.06],[x-w*.06,x+w*.06],[x1-w*.06,x1]])
        deck(l,r,z-d*.16,z+d*.16,y,m,thickness)
    }
    for(let i=0;i<floors;i++){
      const y=ys[i],top=ys[i+1],H=top-y
      const end=main&&i<4?-16.47:x1
      // 00.jpg and 00:51 show daylight through the entrance's last
      // structural bay, and a through-slot behind the central planters.
      const grade=(i===0?breaks:(i===1?through:(main&&i>=4&&i!==6?[[18.4,24.7]]:[])))
      const shade=main&&i>=4
      const L=x0+depth,R=shade?76.86:end-depth
      // Horizontal floor plates wrap around the exposed end bays.
      const e=main&&(i===1||i>=4)?x1:end
      if(i>0){
        const surf=i===1?stone:ivory
        plate(e,y,surf,.42)
        if(main&&i===1)deck(x0,-15.7,z1,130.67,y)
        for(const s of side){
          const Z=z+s*d/2
          box(edge,(e+x0)/2,y-.278,Z,e-x0,.548,.3)
          // Drip edge and a soffit reveal below every balcony. The cap is
          // slender enough to keep the stack readable against bright skies.
          box(dorm?chrome:terra,(e+x0)/2,y-.051,Z+s*.153,e-x0,.089,.056,0,270)
          box(dorm?gray:darkRed,(e+x0)/2,y-.547,Z-s*.105,e-x0,.115,.163,0,205)
          const gaps=[]

          if(main&&s===1&&i===1)continue
          if(main&&s===-1&&i===1)gaps.push([-28.3,-23.4],[-16.5,60])
          if((main&&s<0||id==='middle'||id==='north'&&s===1)&&i<=3)
            gaps.push([-64.3,-59.35])
          if(i===1){
            if(id==='middle')gaps.push(...(s>0?[[-28.3,-23.4],[-16.5,60]]:[[-16.4,47.32]]))
            if(id==='north'||id==='studioS'||id==='studioN'&&s>0)gaps.push([-16.4,47.4])
            if(id==='studioN'&&s<0)gaps.push([-1.45,31.94])
          }
          if((i===2||i===3)&&((id==='north'&&s<0)||id==='studioS'||(id==='studioN'&&s>0)))
            gaps.push([-15.5,-10.88],[41.63,46.25])
          if(/^d[1234]$/.test(id)&&!(id==='d1'&&s>0)&&!(id==='d4'&&s<0))
            gaps.push([-103,-97],[-65,-59],[-27,-22])
          if(id==='d4'&&i===1&&s<0)gaps.push([-27.04,-23.24])
          if(id==='guest'&&i===1&&s>0)gaps.push([-27.04,-23.24])
          if((id==='middle'||id==='studioN')&&s===1&&i>0)gaps.push([x0+6,x0+9.1])
          gaps.sort((u,v)=>u[0]-v[0])
          strips(x0+.14,e-.14,gaps,(a,c)=>railing(a,Z-s*.224,c,Z-s*.224,y,{tube:!dorm,metal:dorm?steel:rail}))
        }
        for(const s of side){
          const X=s===1?e:x0
          box(edge,X,y-.257,z,.3,.51,d)
          if(i===1&&main&&s===1)continue
          if(i===1&&dorm)continue
          railing(X-s*.18,z0+.18,X-s*.18,z1-.18,y,{metal:dorm?steel:rail})
        }
      }
      if(main&&i===0){
        for(let j=0;j<=12;j++)for(const z0 of [110.5,125.5])column(-15.2+j*8.4,z0,0,4.7,.59)
      }
      if(i===0){
        for(let j=x0+1;j<end;j+=8.4)for(const Z of [z0+1.05,z1-1.05])column(j,Z,0,4.61,.38,dorm?gray:pillar,8)
        if(!dorm&&id!=='lecture'){
          if(main||id==='middle'||id==='north'){
            const u=x0+3.8,v=-35
            if(v-u>4){
              box(darkRed,(u+v)/2,2.25,z,v-u,4.5,d-6.9)
              solid((u+v)/2,z,v-u,d-6.9,0,4.5)
              for(const s of side)for(let n=u+3.6;n<v-2.95;n+=7.35){
                box(windows[Math.floor(random()*6)],n,2.12,z+s*(d/2-3.37),6.9,3.11,.15)
              }
            }
          }
          continue
        }
      }
      // Horizontal ribbons of windows are inset behind gallery columns. A
      // separate opening aligns with each ground road and podium route.
      strips(L,R,grade,(a,b)=>{
        const center=(a+b)/2,len=b-a
        if(len<.24)return
        if(courts){
          for(const s of side){
            const face=z+s*d*.16,band=d*.34-depth
            box(color,center,(y+top)/2,face+s*band/2,len,H-.06,band)
            for(let j=0;j<2;j++)box(windows[3],x0+w*(.25+j*.5),y+H*.57,face-s*.063,w*.368,H*.51,.13)
          }
          for(const [left,right] of [[L,x0+w*.06],[x-w*.06,x+w*.06],[x1-w*.06,R]]){
            box(shadow,(right+left)/2,(y+top)/2,z,right-left,H,d*.32)
          }
        }else box(color,center,(y+top)/2,z,len,H-.06,d-2*depth)
        solid(center,z,len,d-2*depth,y,top)
        // End bays have a recessed strip of glazing and an open return
        // corridor. The difference is most apparent seen from across the lake.
        if(!dorm){
          for(const s of side){
            const X=s<0?a:b
            if(s<0&&X!==L||s>0&&X!==R)continue
            const offset=shade?0:(id==='middle'||id==='studioS'?-2.1:1.2)
            const aperture=shade?8.74:(i===2||i===4?6.45:4.28)
            box(darkRed,X+s*.045,y+H*.522,z+offset,.154,H*.736,aperture+.55)
            box(windows[shade?3:(i%2===0?5:2)],X+s*.12,y+H*.522,z+offset,aperture,H*.624,.063,Math.PI*.5)
            box(rail,X+s*.24,y+H*.217,z+offset,.37,.13,aperture+.39,0,250)
            for(const p of side)box(steel,X+s*.202,y+H*.52,z+offset+p*aperture*.5,.19,H*.659,.107,0,165)
            if(!shade){
              const short=s===1&&i>1&&id!=='lecture'
              if(short)box(red,X+s*.42,y+H*.58,z+offset-3.89,.89,H*.96,1.51)
            }
          }
        }
        if(len<2)return
        const panes=Math.max(1,Math.round(len/(dorm?3.97:8.3))),bay=len/panes
        for(const s of side){
          const tall=!dorm&&(i===floors-1||i===3||id==='studioN'&&i===2)
          const Z=z+s*(d/2-depth),fh=H-(dorm?1.28:tall?.93:1.37),cy=y+(dorm?.63:tall?.33:.72)+fh*.5
          for(let j=0;j<panes;j++){
            const X=a+bay*(j+.5)
            const W=bay-(dorm?.45:.66)
            const value=random()
            const pane=windows[value<.27?(random()<.5?0:1):dorm&&value<.74?4:value<.5?5:value<.66?2:value<.87?3:6]
            box(pane,X,cy,Z+s*.047,W,fh,.125)
            if(!dorm){
              // The glazing varies by studio. Quiet plaster bays alternate
              // with tall studio lights and the filter screens of the offices.
              const endRoom=shade&&X>56&&s>0
              const shut=(endRoom&&i===6&&X<69)||(!shade&&j%8===5&&i===floors-1)
              if(shut){
                box(ivory,X,cy,Z+s*.177,W*.993,fh,.062)
                for(let n=0;n<6;n++)box(chrome,X+W*(n/6-.5),cy,Z+s*.228,.058,fh,.079,0,225)
              } else if((i*9+j*7+(s+1)*6)%19===2&&!shade) {
                box(brick,X,cy,Z+s*.211,W*.79,fh+.1,.255)
                box(windows[5],X,cy+.66,Z+s*.36,W*.645,.69,.078)
              } else if(tall){
                box(steel,X,cy-fh*.17,Z+s*.156,W,.073,.105,0,225)
                for(const p of side)box(steel,X+p*W/6,cy,Z+s*.157,.079,fh,.104,0,225)
              }
              if(endRoom&&i===6&&X>69){
                for(let n=0;n<28;n++)box(rail,X+W*(n/27-.5),top-1.12,Z+s*2.211,.097,1.43,.238)
              }
            }
            box(shadow,X,cy-fh/2,Z+s*.084,W+.076,.082,.184,0,138)
            const bars=dorm?4:6
            for(let l=0;l<=bars;l++)box(rail,X+W*(l/bars-.5),cy,Z+s*.124,.054,fh,.053,0,79)
            if(!dorm){
              box(rail,X,cy+fh*.23,Z+s*.128,W,.055,.071,0,87)
              if(j%3===0){
                const door=X-bay*.38
                box(steel,door,y+1.23,Z+s*.16,1.22,2.46,.12,0,84)
                box(glass,door,y+1.71,Z+s*.225,.92,1.14,.033,0,76)
                box(chrome,door+.47,y+1.1,Z+s*.28,.048,.48,.066,0,53)
                box(light,door,y+2.81,Z+s*.174,.81,.097,.096,0,148)
              }
              if(j%6===4){
                box(hydrant,X+bay*.451,y+1.19,Z+s*.16,.635,.83,.21,0,110)
                box(k.ivory,X+bay*.451,y+1.29,Z+s*.28,.4,.13,.044,0,54)
              }
              
              // Opening transoms disturb the even reflections of the corridor.
              if(random()<.34){
                const Xp=X+.084*W*(random()>.5?1:-1)
                box(rail,Xp,cy+fh*.36,Z+s*.28,W/6,.72,.07,0,127,-s*.39)
                box(glass,Xp,cy+fh*.36,Z+s*.331,W/6-.093,.61,.038,0,118,-s*.39)
              }
              if((i*7+j)%5===2){
                const Xp=X+bay*.33
                plantBox(Xp,y+.27,Z+s*1.89,s)
                solid(Xp,Z+s*2.13,1.03,.44,y,y+1.01)
                box(steel,Xp,y+.218,Z+s*2.13,1.15,.09,.69,0,145)
                box(steel,Xp,y+.126,Z+s*2.13,.96,.24,.47,0,122)
                beam(ivory,[Xp-.58,y+.47,Z+s*2.13],[Xp-.58,y+.09,Z+s*.22],.052,6,147)
                beam(ivory,[Xp-.58,y+.46,Z+s*.22],[Xp-.58,y+1.54,Z+s*.22],.052,6,147)
              }
            }
            if(shade&&s>0&&X>-41&&X<(i===6?52:77)){
              greenery(X,y,z1-.65,bay-.27,true)
            }else if(!dorm&&random()<.075&&!shade){
              greenery(X,y,z+s*(d/2-.68),W*.87)
            }
            if(dorm)residential(id,i,j,X,y,H,Z,bay,s,plantBox)
          }
          if(!dorm){
            for(let j=0;j<=panes;j++){
              let X=a+j*bay
              const v=shade&&X>=-16.47
              if(v&&X>55)cyl(i===6?ivory:gray,X,(y+top)/2,Z+s*2.17,.292,.292,H,10)
              else box(v?ivory:brick,X,(y+top)/2,Z+s*2.17,.43,H,.47)
              solid(X,Z+s*2.17,.43,.47,y,top)
              box(ivory,X,top-.59,Z+s*1.29,.31,.35,2.75,0,142)
              if(j%4===1) {
                cyl(k.roofGray,X-.19,y+H/2,Z+s*.31,.092,.092,H,7,179)
                cyl(steel,X-.19,y+1.8,Z+s*.31,.111,.111,.13,7,139)
                beam(k.gray,[X-.19,top-.85,Z+s*.31],[X-.19,top-.73,Z+s*2.32],.061,6,122)
                box(steel,X-.19,y+1.8,Z+s*.17,.21,.11,.33,0,127)
              }
            }
          }
        }
      })
    }
    if(main){
      for(let i=4;i<=6;i++){
        const y=ys[i],Y=ys[i+1]
        for(const Z of [110.4,118.05,125.65]){
          const X=85.53
          column(X,Z,y,Y-.35,.451,i===6?ivory:pillar,14)
          box(ivory,82.1,Y-.604,Z,10.72,.469,.321)
        }
        for(const X of [79.3,82.4,85.53])box(ivory,X,Y-.598,z,.277,.425,d-.4)
        if(i<6)greenery(81.58,y,z1-.7,8.71,false)
      }
      for(const s of side)box(red,85.53,16.46,118.05+3.027*s,.61,.63,6.49,0,0,-s*.3)
      cyl(ivory,85.53,h+1,125.65,.118,.118,2,8)
    }
    const c=dorm?roofGray:roof
    plate(x1,h,c,.46)
    for(const s of side){
      box(edge,x,h-.185,z+s*d*.5,w,.53,.3)
      box(edge,x+s*w*.5,h-.185,z,.3,.53,d)
      const X=x+s*(w*.5-1.11)
      if(!main||s<0)for(const Z of [z0+1.25,z1-1.25])box(dorm?ivory:red,X,(h+4.8)*.5,Z,.5,h-4.8,.5)
    }
    roofscape(k,b,dorm)
  }
  for(const b of Object.values(byId)){
    if(['teaching','lecture'].includes(b.type))balcony(b)
    if(b.type==='dorm')balcony(b,true)
  }
  // External staircases step out from the long teaching wings at the pitch
  // and the north studio court. Each storey has an intermediate landing.
  for(const b of [byId.middle,byId.studioN]){
    const x=b.x-b.w/2+6.02,z=b.z+b.d/2
    for(let f=0;f<b.floors;f++){
      const y=f===0?0:4.8+(b.h-4.8)*(f-1)/(b.floors-1),Y=4.8+(b.h-4.8)*f/(b.floors-1)
      const mid=(y+Y)/2
      if(f>0)deck(x,x+3,z,z+4.75,y)
      k.stairs(x+3,z+1.22,y,x+8.62,z+1.22,mid,2.2)
      deck(x+8.62,x+11.28,z,z+4.75,mid)
      k.stairs(x+8.62,z+3.54,mid,x+3,z+3.54,Y,2.2)
      railing(x+11.2,z,x+11.2,z+4.68,mid)
      railing(x+8.62,z+4.68,x+11.2,z+4.68,mid)
      railing(x,z+4.68,x+3,z+4.68,Y)
      railing(x+.08,z,x+.08,z+4.68,Y)
    }
    deck(x,x+3,z,z+4.75,b.h)
    for(const X of [x+.3,x+10.95])for(const Z of [z+.23,z+4.48])column(X,Z,0,b.h,.2,gray,8)
  }
}
