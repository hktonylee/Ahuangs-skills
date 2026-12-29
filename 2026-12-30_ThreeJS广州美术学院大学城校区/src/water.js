import * as T from 'three'
import {sunlight} from './atmosphere.js'

const vs=`
varying vec3 world;
#include <common>
#include <fog_pars_vertex>
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 vec4 mvPosition=viewMatrix*vec4(world,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}
`
const fs=`
uniform sampler2D gStone,gMirror,gFoot;
uniform mat4 gMirrorVP;
uniform float gTime,gNight,gReflect,gMirrorY,river;
uniform vec3 sun;
uniform vec4 birds[5];
varying vec3 world;
#include <fog_pars_fragment>
void main(){
 vec2 uv=world.xz;
 float t=gTime;
 vec2 a=texture2D(gStone,uv*vec2(.026,.073)+t*vec2(.003,-.009)).rg-.5;
 vec2 b=texture2D(gStone,uv.yx*vec2(.034,.017)+t*vec2(.005,.003)).gr-.5;
 vec2 c=texture2D(gStone,uv*.002+vec2(-.001*t,.001*t)).rg-.5;
 float reach=distance(cameraPosition,world);
 vec2 chop=texture2D(gStone,uv*vec2(.007,.052)+vec2(t*.0023,-t*.008)).rg-.5;
 float gust=.25+.75*smoothstep(.15,.63,texture2D(gStone,uv*.012+t*vec2(-.003,.00071)).a);
 vec2 ripples=(a*.132+b*.153+c*.125+chop*.21)*gust;
 float wake=0.;
 for(int i=0;i<5;i++){
   vec2 dif=uv-birds[i].xy;
   float d=length(dif);
   if(d<6.){
     float phase=fract(gTime*.42+float(i)*.289);
     float r=(d-4.1*phase+.07*a.y)*9.;
     float n=exp(-abs(r))*(1.-phase)*(.82+.36*chop.x);
     float behind=-dot(dif,birds[i].zw);
     n+=.68*exp(-abs(d-behind*1.078-.12)*12.)*(1.-smoothstep(.1,4.,d));
     wake+=n;
     ripples+=.111*n*cos(2.3*r)*normalize(dif+.0001);
   }
 }
 vec3 N=normalize(vec3(ripples.x,1.,ripples.y));
 vec3 V=normalize(cameraPosition-world);
 vec3 R=reflect(-V,N);
 float fresnel=pow(1.-max(dot(V,N),0.),3.85);
 float highlight=pow(max(0.,dot(R,sun)),580.);
 vec4 clip=gMirrorVP*vec4(world.x,gMirrorY,world.z,1.);
 vec2 st=clip.xy/clip.w*.5+.5;
 vec2 border=min(st,1.-st);
 float mask=smoothstep(.002,.051,min(border.x,border.y))*gReflect;
 vec2 bend=ripples*vec2(.121,.393)*(.36+.64*exp(-reach*.009));
 vec3 env=mix(vec3(.53,.69,.73),vec3(.068,.132,.224),gNight);
 vec3 mirror=mix(env,texture2D(gMirror,clamp(st+bend,.002,.998)).rgb,mask);
 float s=texture2D(gStone,world.xz*.006).a;
 // Suspended particles give the overhead view an olive cast. Looking
 // along the bank, reflected sky and foliage dominate the shorter path.
 float shore=texture2D(gFoot,(uv+vec2(256.,500.))/vec2(512.,768.)).b*(1.-river);
 float clarity=clamp(.26+.56*s+.19*texture2D(gStone,.018*uv).b-.79*shore,0.,1.);
 vec3 body=mix(vec3(.054,.073,.027),vec3(.337,.343,.112),clarity);
 body=mix(body,vec3(.196,.216,.15),river)*mix(1.,.13,gNight);
 vec3 tint=mix(vec3(.929,.913,.578),vec3(.893,.94,.845),fresnel);
 mirror*=mix(tint,vec3(.954,1.,1.),gNight);
 float reflected=mix(.123,.795,fresnel)+.158*gNight+.023*gust;
 vec3 color=mix(body,mirror,reflected)*(1.-.27*shore);
 float glints=pow(max(0.,dot(R,sun)),97.);
 color+=vec3(1.,.624,.336)*glints*.24*(1.-gNight);
 color+=vec3(1.,.75,.41)*(1.-gNight)*highlight*4.+wake*(.27*color+.028*(1.-gNight));
 gl_FragColor=vec4(color,1.);
 #include <fog_fragment>
}
`
export function waters(ctx,shared){
 const {renderer,scene,camera}=ctx
 const mirror=new T.PerspectiveCamera(),dir=new T.Vector3(),normal=new T.Vector3(0,1,0)
 const plane=new T.Plane(),c=new T.Vector4(),q=new T.Vector4()
 const target=new T.WebGLRenderTarget(720,432,{type:T.HalfFloatType,depthBuffer:true})
 const waterSurfaces=[],birds=Array.from({length:5},()=>new T.Vector4(9999,9999,0,0))
 ctx.birds=birds
 ctx.water=(geometry,y,river=false)=>{
   const material=new T.ShaderMaterial({
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...shared,river:{value:river?1:0},sun:{value:sunlight},birds:{value:birds}},
     vertexShader:vs,fragmentShader:fs,fog:true,side:T.DoubleSide
   })
   const mesh=new T.Mesh(geometry,material)
   mesh.name=river?'珠江后航道':'广美湖'
   mesh.position.y=y
   waterSurfaces.push(mesh)
   ctx.add(mesh)
   return mesh
 }
 let last=-1,prevY=-1,oldNight=-1
 const oldPos=new T.Vector3(),oldRot=new T.Quaternion()
 function reflect(time,night,quality){
   const eye=camera.position
   const high=eye.y>66
   const y=eye.z>303&&eye.y<66?-2.4:(eye.x>89&&eye.z>-127&&eye.z<160||high)?-.72:-.025
   if(eye.y<.50)return
   if(last>=0&&prevY===y&&time-last<(eye.x>89&&eye.x<217&&eye.z>-75&&eye.z<148?.094:.38)&&Math.abs(night-oldNight)<.075&&
     (time-last<(high?.105:.05)/quality||oldPos.distanceToSquared(eye)<.005&&oldRot.angleTo(camera.quaternion)<.002))return
   oldPos.copy(eye);oldRot.copy(camera.quaternion);oldNight=night
   last=time;prevY=y
   mirror.position.set(eye.x,2*y-eye.y,eye.z)
   camera.getWorldDirection(dir).reflect(normal)
   mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal)
   mirror.lookAt(dir.add(mirror.position))
   mirror.near=camera.near;mirror.far=camera.far
   mirror.projectionMatrix.copy(camera.projectionMatrix)
   // Overscan keeps the reflected image behind the whole viewport even
   // after ripple distortion and during the interval between updates.
   mirror.projectionMatrix.elements[0]*=.805
   mirror.projectionMatrix.elements[5]*=.805
   mirror.updateMatrixWorld()
   shared.gMirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   // Lengyel oblique near-plane clipping removes everything below the waterline.
   plane.set(normal,-y-.004).applyMatrix4(mirror.matrixWorldInverse)
   c.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
   const p=mirror.projectionMatrix.elements
   q.set((Math.sign(c.x)+p[8])/p[0],(Math.sign(c.y)+p[9])/p[5],-1,(1+p[10])/p[14])
   c.multiplyScalar(2/c.dot(q))
   p[2]=c.x;p[6]=c.y;p[10]=c.z+1;p[14]=c.w
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
   shared.gMirrorY.value=y;shared.gMirror.value=null;shared.gReflect.value=0
   const saved=renderer.getRenderTarget()
   for(const surface of waterSurfaces)surface.visible=false
   renderer.setRenderTarget(target)
   renderer.render(scene,mirror)
   renderer.setRenderTarget(saved)
   for(const surface of waterSurfaces)surface.visible=true
   shared.gReflect.value=1;shared.gMirror.value=target.texture
 }
 return {reflect}
}
