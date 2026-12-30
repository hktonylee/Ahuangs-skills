import * as T from 'three'
import {lake,island} from './landPlan.js'

// Horizontal visibility at the two main walking levels. Accumulate broad sky
// occlusion below crowns and narrow penumbrae at bases independently of the
// sun map. RG are the lower plaza and elevated gallery, B is waterline shade.
export function nearGround(ctx){
 const W=1536,H=2304,S=3,offX=256,offZ=500
 const buffer=new Uint8Array(W*H*4)
 function stamp(x,z,w,d,ry,spread,opacity,layer,softness=1){
   const c=Math.cos(ry),s=Math.sin(ry)
   const reachX=Math.abs(c)*w+Math.abs(s)*d+spread,reachZ=Math.abs(s)*w+Math.abs(c)*d+spread
   const x0=(x+offX)*S-.5,z0=(z+offZ)*S-.5
   const l=Math.max(0,Math.floor(x0-reachX*S)),r=Math.min(W-1,Math.ceil(x0+reachX*S))
   const low=Math.max(0,Math.floor(z0-reachZ*S)),hi=Math.min(H-1,Math.ceil(z0+reachZ*S))
   for(let j=low;j<=hi;j++)for(let i=l;i<=r;i++){
     const a=(i-x0)/S,b=(j-z0)/S
     const u=Math.max(0,Math.abs(a*c-b*s)-w),v=Math.max(0,Math.abs(a*s+b*c)-d)
     const f=(u*u+v*v)/(spread*spread)
     if(f>=1)continue
     const k=(i+W*j)*4+layer
     const shade=opacity*(1-f)*(1-f)/(1+f*softness)
     buffer[k]+=Math.round(shade*(255-buffer[k]))
   }
 }
 for(const {x,z,w,d,bottom,top,ry} of ctx.obstacles){
   if(top<=.06||w<.075||d<.075||top-bottom<.135||w*d>450)continue
   const level=bottom<.21?0:(bottom<5.03&&top>4.87?1:-1)
   if(level<0)continue
   const height=top-bottom,half=Math.min(w,d)*.5
   const strength=Math.min(1,.29+half*1.45)
   const fade=height<.6?.24:.47
   const q=Math.min(1,half+.54)
   stamp(x,z,w*.49,d*.49,ry||0,.44+Math.min(2.9,Math.sqrt(height)*q*.79),strength*fade,level,5)
   if(half>.23)stamp(x,z,w*.49,d*.49,ry||0,.45,.39,level,2)
 }
 for(const {x,z,h,species} of ctx.plantSites||[]){
   const crown=species>=6?1.38:species===5?.30:species===4?.36:species===2?.733:.565
   stamp(x,z,0,0,0,h*crown+.33,species>=6?.32:.38,0,.67)
   if(h>4)stamp(x,z,0,0,0,h*crown*1.25,.39,2,1.35)
 }
 for(const ring of [lake,island]){
   ring.forEach(([x,z],i)=>{
     const [a,b]=ring[(i+1)%ring.length]
     stamp((x+a)/2,(z+b)/2,Math.hypot(x-a,z-b)*.5,.082,Math.atan2(z-b,a-x),1.47,.78,2,2)
   })
 }
 const tex=new T.DataTexture(buffer,W,H,T.RGBAFormat)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}
