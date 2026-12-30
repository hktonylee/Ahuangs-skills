import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import skyRGBE from '../assets/storm.hdr'

// Two concentric, stable light-space cascades. Both shadow cameras use one
// emitter. The far cascade remains cached as you move around the campus.
function splitShadow(){
 const chunk=T.ShaderChunk.lights_fragment_begin
 const start=chunk.indexOf('directionalLightShadow = directionalLightShadows')
 const end=chunk.indexOf('#endif',start)
 T.ShaderChunk.lights_fragment_begin=chunk.slice(0,start)+`
 #if NUM_DIR_LIGHT_SHADOWS == 2
   #if UNROLLED_LOOP_INDEX == 0
    if(receiveShadow && directLight.visible){
      vec3 uv0=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
      float w=1.-smoothstep(.417,.49,max(abs(uv0.x-.5),abs(uv0.y-.5)));
      float visNear=1.,visFar=1.;
      if(w>.001){
        directionalLightShadow=directionalLightShadows[0];
        visNear=getShadow(directionalShadowMap[0],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[0]);
      }
      if(w<.999){
        directionalLightShadow=directionalLightShadows[1];
        visFar=getShadow(directionalShadowMap[1],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[1]);
      }
      directLight.color*=mix(visFar,visNear,w);
    }
   #else
    directLight.color=vec3(0.);
   #endif
 #else
 `+chunk.slice(start,end)+'\n#endif\n'+chunk.slice(end)
}
export const sunlight=new T.Vector3(-.788,.341,.513).normalize()
export function atmosphere(ctx,uniforms){
 const {scene,camera,renderer}=ctx
 splitShadow()
 const parsed=new HDRLoader().setDataType(T.FloatType).parse(skyRGBE.buffer.slice(skyRGBE.byteOffset,skyRGBE.byteOffset+skyRGBE.byteLength))
 const {width,height,data}=parsed
 const pixels=new Uint16Array(data.length)
 for(let i=0;i<data.length;i+=4){
   const bottom=i/(width*4)>height*.5
   for(let k=0;k<3;k++)pixels[i+k]=T.DataUtils.toHalfFloat(Math.min(data[i+k],bottom?.20:9.5)*(bottom?.57:1))
   pixels[i+3]=15360
 }
 const hdr=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.HalfFloatType)
 hdr.flipY=true;hdr.colorSpace=T.LinearSRGBColorSpace
 hdr.minFilter=T.LinearFilter;hdr.magFilter=T.LinearFilter;hdr.wrapS=T.RepeatWrapping
 hdr.mapping=T.EquirectangularReflectionMapping;hdr.needsUpdate=true
 const pmrem=new T.PMREMGenerator(renderer)
 const env=pmrem.fromEquirectangular(hdr)
 scene.environment=env.texture
 const rotate=.137*2*Math.PI-Math.atan2(sunlight.z,sunlight.x)
 scene.environmentRotation.y=rotate
 pmrem.dispose()
 const sky=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,depthTest:true,
   uniforms:{texSky:{value:hdr},gCloud:uniforms.gCloud,gNight:uniforms.gNight,gTime:uniforms.gTime,dir:{value:sunlight},rot:{value:rotate}},
   vertexShader:`varying vec3 ray;void main(){
     ray=position;
     gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
   }`,
   fragmentShader:`
   varying vec3 ray;
   uniform sampler2D texSky,gCloud;
   uniform vec3 dir;
   uniform float gTime,gNight,rot;
   void main(){
     vec3 n=normalize(ray);
     float alignment=max(0.,dot(n,dir));
     float y=max(.001,n.y);
     float zenith=asin(min(y,1.))*.318309886;
     vec2 uv=vec2((atan(n.z,n.x)+rot)*.15915494+.5,.5+zenith*(.656+.244*smoothstep(.36,.88,y)));
     uv.x+=sin(gTime*.009+n.z*1.3)*.008*(1.-pow(alignment,14.));
     vec3 hdr=texture2D(texSky,uv).rgb;
     float fog=exp(-y*12.);
     vec3 ceiling=mix(vec3(.168,.441,.91),vec3(.122,.29,.623),y);
     vec3 gold=vec3(1.,.467,.13);
     vec3 cloud=mix(hdr,vec3(dot(hdr,vec3(.25,.65,.1))),.14)*1.50;
     cloud*=mix(vec3(.781,.965,1.12),vec3(1.52,.958,.519),pow(alignment,6.));
     vec3 c=cloud+ceiling*.374+gold*(pow(alignment,11.)*.68+pow(alignment,114.)*1.48);
     c=mix(c,vec3(.519,.719,.933)+vec3(1.,.415,.14)*pow(alignment,9.),fog*.525);
     c+=vec3(18.,12.,6.)*smoothstep(.99994,.99999,alignment);
     vec3 dusk=vec3(.046,.11,.263)*(.62+.48*fog)+min(cloud,vec3(.59))*vec3(.095,.102,.196);
     dusk+=vec3(.36,.15,.099)*(.32+pow(alignment,6.))*exp(-y*9.);
     // A slowly advected, integrated volume above the photographic sky.
     // R holds one minus transmittance. G is in-scattered solar radiance.
     vec3 w=normalize(n+vec3(.065*sin(gTime*.0091+n.x*.4),0.,.039*sin(gTime*.0082))*y);
     vec2 skyUv=vec2(.5+atan(w.z,w.x)*.15915494,asin(clamp(w.y,0.,1.))*.63661977);
     vec2 layer=texture2D(gCloud,skyUv).rg;
     float base=layer.g/max(.001,layer.r);
     float wrap=pow(alignment,4.);
     vec3 shadow=mix(vec3(.187,.224,.293),vec3(.335,.264,.254),wrap);
     vec3 lit=mix(vec3(.87,.784,.739),vec3(2.12,1.204,.529),wrap);
     vec3 bank=shadow+lit*base*(.72+.95*pow(alignment,9.));
     bank+=pow(alignment,64.)*vec3(1.03,.67,.42);
     vec3 cool=bank*vec3(.084,.099,.182)+vec3(.014,.018,.036);
     float weight=smoothstep(.073,.216,y)*layer.r*(1.-smoothstep(.949,.999,alignment)*.785);
     vec3 finalSky=mix(mix(c,dusk,gNight),mix(bank,cool,gNight),weight*(.31+smoothstep(.38,.82,y)*.31));
     gl_FragColor=vec4(finalSky,1.);
   }`
 }))
 sky.frustumCulled=false;sky.renderOrder=900;sky.name='雨歇 · 天空'
 scene.add(sky)
 const hemi=new T.HemisphereLight(0xc0dfff,0x99786a,.78)
 scene.add(hemi)
 scene.fog=new T.FogExp2(0xd6d7df,.00091)
 function light(res,size,near) {
   const l=new T.DirectionalLight(new T.Color(1,.68,.37),near?3.8:0)
   const s=l.shadow
   s.camera.left=s.camera.bottom=-size/2
   s.camera.top=s.camera.right=size/2
   s.camera.near=5;s.camera.far=near?620:1990
   s.camera.updateProjectionMatrix()
   s.mapSize.set(res,res);s.autoUpdate=false;s.needsUpdate=true
   s.bias=near?-.000046:-.00010
   s.normalBias=near?.042:.17
   s.radius=1.12
   l.castShadow=true
   scene.add(l,l.target)
   return l
 }
 const large=renderer.capabilities.maxTextureSize>=4096
 const close=light(large?2048:1024,94,true),far=light(large?4096:2048,855,false)
 far.target.position.set(0,11,-124)
 far.position.copy(far.target.position).addScaledVector(sunlight,985)
 const warmSky=new T.Color(.464,.638,.869),blueSky=new T.Color(.062,.108,.209)
 const dayHemi=new T.Color(.47,.684,1.),blueHemi=new T.Color(.22,.38,.8)
 const sunDay=new T.Color(1,.622,.354),sunNight=new T.Color(.19,.33,.66)
 let last=-10,previousSize=0
 const look=new T.Vector3(),center=new T.Vector3()
 // Move the close shadow frustum in whole texels on the light's axes.
 // Rounding in world space makes narrow railing shadows swim on stairs.
 const horizontal=new T.Vector3(sunlight.z,0,-sunlight.x).normalize()
 const vertical=new T.Vector3().crossVectors(sunlight,horizontal)
 const snap=(axis,unit)=>{
   const v=center.dot(axis)
   center.addScaledVector(axis,Math.round(v/unit)*unit-v)
 }
 function update(t,night,quality){
   const height=camera.position.y
   const span=height>120?452:height>52?236:height>18?134:68
   camera.getWorldDirection(look)
   center.copy(camera.position).addScaledVector(look,Math.min(span*.31,Math.max(13,height*.77)))
   center.y=9
   if(height>120)center.set(0,12,-26)
   const needs=span!==previousSize || center.distanceToSquared(close.target.position)>span*span*.002
   if(span!==previousSize||needs||t-last>(height>120?4:quality>.78?.117:.38)){
     const sh=close.shadow
     sh.bias=-.000043*span/90
     sh.normalBias=.035*span/90
     if(span!==previousSize){
       sh.camera.left=sh.camera.bottom=-span/2;sh.camera.right=sh.camera.top=span/2
       sh.camera.updateProjectionMatrix()
       previousSize=span
     }
     if(needs || last<0){
       snap(horizontal,span/sh.mapSize.x)
       snap(vertical,span/sh.mapSize.y)
       close.target.position.copy(center)
       close.position.copy(close.target.position).addScaledVector(sunlight,318)
     }
     sh.needsUpdate=true;last=t
   }
   close.color.copy(sunDay).lerp(sunNight,night*night)
   close.intensity=6.34*(1-night)+.11*night
   hemi.color.copy(dayHemi).lerp(blueHemi,night)
   hemi.intensity=.72-.29*night
   scene.environmentIntensity=1.48-.901*night
   scene.fog.color.copy(warmSky).lerp(blueSky,night)
   scene.fog.density= .000505-.000243*Math.min(1,height/240)-.00014*Math.min(1,Math.max(0,height-315)/590)+night*.00024
   uniforms.gNight.value=night;uniforms.gTime.value=t
 }
 return {update,sky,hdr,far,close}
}
