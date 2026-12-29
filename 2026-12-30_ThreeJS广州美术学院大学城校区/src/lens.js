import * as T from 'three'
import { sunlight } from './atmosphere.js'

const vertex=`varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`
const post=`
#include <packing>
uniform mat4 solarView, worldFromClip;
uniform sampler2D solarDepth;
uniform vec3 sun,eye;

varying vec2 st;
uniform sampler2D hdrFrame,depth;
uniform vec2 pixel,clip,solar;
uniform float focal,t,lowSun,walk,blue,aoStrength;
// Aperiodic screen noise, kept still during travel and on pauses.
float ditherAt(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float rangeAt(vec2 uv){
 float z=texture2D(depth,uv).x;
 return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
}
vec3 rgb(vec2 uv){return texture2D(hdrFrame,uv).rgb;}
float Y(vec3 c){return dot(c,vec3(.27,.61,.12));}
// Opposed samples cancel on a sloped plane. Reject foreground objects
// well outside the world-space contact radius. Otherwise a thin wheel or
// railing prints a displaced copy of itself on the pavement behind it.
float horizon(vec2 uv,float z){
 float accum=0.;
 float phase=ditherAt(gl_FragCoord.yx+vec2(11.,41.));
 float theta=.22+.47*phase;
 vec2 dir=vec2(cos(theta),sin(theta));
 float span=clamp(1.7*focal/z,2.35,15.5);
 for(int i=0;i<8;i++){
   float u=(float(i)+phase)*.125;
   float px=1.+span*u*u;
   vec2 v=dir*pixel*px;
   float a=z-rangeAt(uv+v),b=z-rangeAt(uv-v);
   float r=px*z/focal;
   float sa=a*inversesqrt(a*a+r*r),sb=b*inversesqrt(b*b+r*r);
   float support=min(3.85,.15+2.8*r+.016*z);
   float limit=1.-smoothstep(.22*support,support,max(a,b));
   accum+=max(0.,(sa+sb)*.78-.083)*limit*(1.-.53*u);
   dir=mat2(.374,.927,-.927,.374)*dir;
 }
 return 1.-min(.47,accum*.126)*aoStrength;
}
vec3 soften(vec2 uv){
 vec3 C=rgb(uv),N=rgb(uv+vec2(0.,pixel.y)),S=rgb(uv-vec2(0.,pixel.y));
 vec3 E=rgb(uv+vec2(pixel.x,0.)),W=rgb(uv-vec2(pixel.x,0.));
 vec4 l=vec4(Y(N),Y(S),Y(E),Y(W));
 float hi=max(max(l.x,l.y),max(l.z,l.w)),lo=min(min(l.x,l.y),min(l.z,l.w));
 vec2 dir=vec2(l.x-l.y,l.w-l.z);
 vec2 delta=dir/(.034+max(abs(dir.x),abs(dir.y)))*pixel*.82;
 vec3 smoothed=.5*(rgb(uv+delta)+rgb(uv-delta));
 vec3 aa=mix(C,mix((N+S+E+W)*.25,smoothed,.79),.61);
 return mix(C,aa,smoothstep(.075,.28,(hi-lo)/(.28+hi)));
}
void main(){
 vec2 p=st-.5;
 float R=dot(p,p);
 vec2 uv=.5+p*(1.+walk*.021*(R-.5));
 vec3 col=soften(uv);
 float z=rangeAt(uv);
 if(z<780.)col*=horizon(uv,z);
 // Integrate light in the humid layer, with visibility along the view
 // ray from the actual campus sun map. Jitter hides depth-slice boundaries.
 // Unproject a ray in view space, avoiding
 // cancellation from subtracting two distant world-space points.
 vec3 delta=(worldFromClip*vec4(uv*2.-1.,1.,1.)).xyz*z;
 float dist=length(delta);
 vec3 ray=delta/max(.0001,dist);
 float shine=pow(max(dot(ray,sun),0.),5.);
 float haze=0.;
 float total=min(540.,dist);
 float offset=ditherAt(gl_FragCoord.xy);
 if(blue<.995){
   vec3 o=(solarView*vec4(eye,1.)).xyz;
   vec3 d=(solarView*vec4(ray*total,0.)).xyz;
   for(int i=0;i<8;i++){
     float f=(float(i)+offset)*.125;
     vec3 p=o+f*d;
     float y=eye.y+ray.y*total*f;
     float vis=1.;
     if(max(abs(p.x-.5),abs(p.y-.5))<.499)
       vis=step(p.z-.00011,unpackRGBAToDepth(texture2D(solarDepth,p.xy)));
     haze+=vis*exp(-max(0.,y)*.018)*.125;
   }
   col+=(1.-blue)*vec3(1.,.652,.346)*haze*total*(.000072+shine*.00061);
 }
 float deep=smoothstep(460.,2020.,dist-abs(ray.y)*max(0.,eye.y-270.))*(1.-smoothstep(3100.,5200.,dist));
 vec3 air=mix(vec3(.388,.579,.815)+vec3(.61,.225,.004)*shine,vec3(.052,.089,.166),blue);
 col=mix(col,air,deep*(.256+.155*shine));
 // Let geometry at the end of the terrain card merge into the same
 // atmospheric horizon as the sky, including elevated portrait views.
 if(ray.y<.022){
   vec3 limit=mix(vec3(.508,.688,.869)+vec3(.649,.284,.092)*shine,vec3(.076,.125,.242),blue);
   float veil=smoothstep(2180.,3200.,dist)*(1.-smoothstep(-.014,.022,ray.y));
   col=mix(col,limit,veil*.96);
 }
 // Low sun scattering is masked by the linear camera depth.
 float glow=0.;
 if(lowSun>.001){
   vec2 v=solar-uv;
   for(int i=0;i<10;i++){
     vec2 s=uv+v*(.032+.051*float(i));
     glow+=smoothstep(140.,570.,rangeAt(s))*.10;
   }
   col+=vec3(1.,.623,.31)*lowSun*glow*exp(-length(v)*4.7)*.235;
 }
 vec3 aura=vec3(0.);
 for(int i=0;i<8;i++){
   float angle=float(i)*2.39996;
   vec2 a=uv+vec2(cos(angle),sin(angle))*pixel*(2.+1.17*float(i));
   aura+=min(vec3(3.),max(vec3(0.),rgb(a)-1.28));
 }
 col+=aura*.009;
 col*=1.036-.297*R;
 gl_FragColor=vec4(max(vec3(0.),col),1.);
 #include <tonemapping_fragment>
 vec3 tone=gl_FragColor.rgb;
 tone=mix(vec3(Y(tone)),tone,mix(.906,.973,blue));
 float density=1.-smoothstep(.14,.76,Y(tone));
 tone=mix(tone,pow(max(tone,vec3(0.)),vec3(1.097,1.043,1.022)),density*(1.-blue*.7));
 tone=tone*vec3(1.013,1.012,.988)+vec3(.0025,.0033,.0055)*(1.-tone);
 gl_FragColor.rgb=tone;
 #include <colorspace_fragment>
 float grain=ditherAt(gl_FragCoord.yx+17.);
 gl_FragColor.rgb+=(grain-.5)*(.004+.002*walk);

}
`

export function lens(ctx,light){
 const {renderer,camera,scene,floors}=ctx
 // Resolve all sub-pixels in this frame. No history buffer, camera
 // offsets or previous-frame silhouettes on glass and wet paving.
 const gl=renderer.getContext()
 const counts=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 const msaa=Array.from(counts).filter(n=>n<=4).sort((a,b)=>b-a)[0]||0
 const target=new T.WebGLRenderTarget(2,2,{samples:msaa,type:T.HalfFloatType,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)})
 const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,.1,10)
 const uniforms={
   solarView:{value:light.far.shadow.matrix},solarDepth:{value:null},sun:{value:sunlight},
   worldFromClip:{value:new T.Matrix4()},eye:{value:camera.position},

   hdrFrame:{value:target.texture},depth:{value:target.depthTexture},
   pixel:{value:new T.Vector2()},clip:{value:new T.Vector2()},solar:{value:new T.Vector2()},
   lowSun:{value:0},focal:{value:1},walk:{value:0},blue:{value:0},t:{value:0},aoStrength:{value:1}
 }
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   depthTest:false,depthWrite:false,uniforms,vertexShader:vertex,fragmentShader:post
 }))
 quad.frustumCulled=false
 screen.add(quad)
 let exposure=.96,ratio=0
 const s=new T.Vector3()
 function resize(quality){
   ratio=quality
   const k=Math.min(devicePixelRatio,Math.sqrt(2550000/(innerWidth*innerHeight)))*quality
   const w=Math.round(innerWidth*k),h=Math.round(innerHeight*k)
   renderer.setSize(w,h,false)
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
   target.setSize(w,h);uniforms.pixel.value.set(1/w,1/h)
 }
 function render(dt,t,night,walk){
   const {x,y,z}=camera.position
   let covered=false
   if(y<34)for(const f of floors){
     if(f.y>y+.14&&f.y<y+14&&Math.abs(x-f.x)<f.w/2&&Math.abs(z-f.z)<f.d/2){
       covered=true;break
     }
   }
   exposure=T.MathUtils.damp(exposure,(1.015+night*.26)*(covered?1.28:1),1.7,dt)
   renderer.toneMappingExposure=exposure
   uniforms.walk.value=T.MathUtils.damp(uniforms.walk.value,walk?1:0,4,dt)
   uniforms.t.value=t;uniforms.blue.value=night
   uniforms.clip.value.set(camera.near,camera.far)
   uniforms.focal.value=target.height/(2*Math.tan(camera.fov*Math.PI/360))
   s.copy(sunlight).multiplyScalar(1000).add(camera.position).project(camera)
   uniforms.solar.value.set(.5+.5*s.x,.5+.5*s.y)
   uniforms.lowSun.value=s.z<1.&&s.z>0.&&Math.abs(s.x)<1.7&&Math.abs(s.y)<1.7?1-night:0
   uniforms.worldFromClip.value.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrixInverse)
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   const stats={...renderer.info.render}
   renderer.setRenderTarget(null)
   uniforms.solarDepth.value=light.far.shadow.map.texture
   renderer.render(screen,ortho)
   return stats
 }
 return {render,resize,msaa,get ratio(){return ratio}}
}
