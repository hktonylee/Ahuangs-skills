import * as T from 'three'

// Two locally projected reflection probes. The sky PMREM is still used by the
// BRDF for broad highlights. These add low-roughness architectural reflections.
export function windowProbes(ctx){
 const {renderer,scene}=ctx
 const stations=[[20,12,92],[119,11,45]]
 const cubes=stations.map(p=>{
   const target=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter})
   const camera=new T.CubeCamera(.3,615,target)
   camera.position.fromArray(p)
   return {camera,target,last:-1}
 })
 const maps=[{value:null},{value:null}],strength={value:0}
 function prepare(m){
   m.customProgramCacheKey=()=>'courtyard-glass-v1'
   m.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{arcadeEnv:maps[0],lakeEnv:maps[1],weightProbe:strength})
     shader.fragmentShader=`
       uniform samplerCube arcadeEnv,lakeEnv;
       uniform float weightProbe;
       vec3 roomRay(vec3 p,vec3 ray,vec3 anchor,vec3 boxSize){
         vec3 d=p-anchor;
         vec3 t=(sign(ray)*boxSize-d)/(ray+.000001);
         return d+ray*max(.02,min(t.x,min(t.y,t.z)));
       }
     `+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 V=transpose(mat3(viewMatrix))*vViewPosition;
       vec3 P=cameraPosition-V;
       vec3 N=inverseTransformDirection(normal,viewMatrix);
       vec3 R=reflect(-normalize(V),N);
       float graz=pow(1.-max(0.,dot(normalize(V),N)),3.);
       vec3 d0=vec3(20.,12.,92.),d1=vec3(119.,11.,45.);
       vec3 bounds=vec3(86.,34.,18.);
       float s=1.-smoothstep(.94,1.43,length((P-d0)/bounds));
       float l=1.-smoothstep(.78,1.57,length((P-d1)/vec3(73.,41.,129.)));
       if(weightProbe>.01 && s+l>.01){
         vec3 skyGlass;
         if(s>l) skyGlass=textureLod(arcadeEnv,roomRay(P,R,d0,bounds),roughnessFactor*4.3).rgb;
         else skyGlass=textureLod(lakeEnv,roomRay(P,R,d1,vec3(92.,37.,142.)),roughnessFactor*4.3).rgb;
         float w=max(s,l)*weightProbe*(.119+.362*graz);
         outgoingLight=mix(outgoingLight,min(skyGlass,vec3(2.9)),w);
       }
       #include <opaque_fragment>
     `)
   }
 }
 ctx.glaze=prepare
 function update(night){
   // Capture a single station per frame at each stable lighting endpoint.
   // Unbind the target while drawing to it to prevent texture feedback.
   const i=cubes.findIndex(o=>o.last<0||Math.abs(night-o.last)>.95)
   if(i>=0){
     maps[i].value=null
     strength.value=0
     cubes[i].camera.update(renderer,scene)
     cubes[i].last=night
     maps[i].value=cubes[i].target.texture
   }
   const d=Math.abs(night-cubes[0].last)
   strength.value=cubes[1].last<0?0:Math.max(.105,1-1.21*d)
 }
 return {update}
}
