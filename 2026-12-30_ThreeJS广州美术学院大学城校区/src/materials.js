import * as T from 'three'
import {mineralMaps} from './scans.js'
import clouds from '../assets/cloud.gz'
import probes from '../assets/probes.gz'
import mineral from '../assets/stone.gz'

async function unzip(bytes){
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
export async function fields(){
 const [arr,map,sky,samples]=await Promise.all([unzip(probes),unzip(mineral),unzip(clouds),mineralMaps()])
 const cloud=new T.DataTexture(sky,2048,512,T.RGFormat)
 cloud.minFilter=cloud.magFilter=T.LinearFilter;cloud.wrapS=T.RepeatWrapping
 cloud.needsUpdate=true
 const gi=new T.Data3DTexture(arr,192,300,32)
 gi.format=T.RGBAFormat;gi.type=T.UnsignedByteType
 gi.minFilter=gi.magFilter=T.LinearFilter;gi.unpackAlignment=1;gi.needsUpdate=true
 const stone=new T.DataTexture(map,512,512,T.RGBAFormat)
 stone.wrapS=stone.wrapT=T.RepeatWrapping
 stone.generateMipmaps=true;stone.minFilter=T.LinearMipMapLinearFilter;stone.magFilter=T.LinearFilter
 stone.anisotropy=4;stone.needsUpdate=true
 return {
   gFoot:{value:null},samples:{value:samples},gCloud:{value:cloud},gField:{value:gi},gStone:{value:stone},gNight:{value:0},gTime:{value:0},
   gMirror:{value:null},gMirrorVP:{value:new T.Matrix4()},gReflect:{value:0},gMirrorY:{value:0}
 }
}

const input=`
 varying vec3 vPlace;
 varying vec4 vMaterialUV;
 varying vec2 vSpan;
 uniform sampler2D gFoot,gScan,gNorm,gRough,gDust,gClast;
 uniform highp sampler3D gField;
 uniform sampler2D gStone, gMirror;
 uniform mat4 gMirrorVP;
 uniform float gStyle,gNight,gTime,gReflect,gMirrorY;
 float cellSeed(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
`
const finish=`
 // Project in metres (separate rain streak, stone-grain and weather scales).
 vec3 wn=inverseTransformDirection(normal,viewMatrix);
 vec3 an=abs(wn);
 vec2 uv=an.y>.62?vPlace.xz:vec2(an.x>an.z?vPlace.z:vPlace.x,vPlace.y);
 float distToEye=length(vViewPosition);
 vec3 site=(vPlace+wn*1.23+vec3(240.,1.25,495.)).xzy/vec3(480.,750.,40.);
 vec4 field=texture(gField,site);
 float inside=1.-smoothstep(.47,.502,max(max(abs(site.x-.5),abs(site.y-.5)),site.z-.5));
 field=mix(vec4(.105,.117,.119,1.),field,inside);
 float openness=field.a;
 vec2 groundUV=(vPlace.xz+vec2(256.,500.))/vec2(512.,768.);
 float shade=0.;
 if(vPlace.y<5.25 && max(abs(groundUV.x-.5),abs(groundUV.y-.5))<.5){
   vec2 occluded=texture2D(gFoot,groundUV).rg;
   float vertical=an.y>.62?1.:.58;
   shade=vertical*dot(occluded,1.-smoothstep(vec2(.035),vec2(.45,.34),abs(vPlace.y-vec2(0.,4.8))));
 }
 float damp=0.;
 vec2 slope=vec2(0.);
 if(gStyle>0.5 && gStyle<13.5){
    float fade=1.-smoothstep(36.,160.,distToEye);
    vec4 fine=texture2D(gStone,uv*.46);
    vec4 noise=texture2D(gStone,uv*.067);
    float weather=texture2D(gStone,uv*.012+vec2(.125,.39)).a;
    float luminance=.96+.35*(fine.b-.6)+.115*(weather-.5)+.086*(noise.a-.5);
    slope=fine.rg-.5;
    float bump=.13;
    vec2 texel=clamp(vMaterialUV.xy,.0,1.);
    vec2 nearestEdge=min(texel,1.-texel)*vSpan.xy;
    float edgeGap=min(nearestEdge.x,nearestEdge.y);
    float castEdge=vMaterialUV.z;
    float pixelSize=max(length(dFdx(vPlace)),length(dFdy(vPlace)));
    float chamfer=castEdge*(1.-smoothstep(.002,.013+pixelSize*.38,edgeGap))*(1.-smoothstep(.01,.11,pixelSize));
    float slatEdge=castEdge*(1.-smoothstep(.04,.12,edgeGap));
    float stepFade=1.-smoothstep(.06,.25,pixelSize);
    if(gStyle==1. || gStyle==2. || gStyle==4. || gStyle==5.){
       // Granite vs tarmac. Roofed open space remains dry.
       float over=(smoothstep(.48,.9,openness));
       if(gStyle==5.)over*=.5;
       float puddleBed=texture2D(gStone,uv*.161+vec2(.174,.893)).a;
       float pool=noise.a*.64+weather*.31+fine.a*.072+puddleBed*.177;
       float water=smoothstep(.641,.768,pool)*over*(1.-.74*smoothstep(32.,211.,distToEye));
       damp=(.073+.684*water)*over*max(0.,wn.y);
       roughnessFactor=mix(.746+.29*(fine.a-.5),.16,water);
       bump=mix(.52,.038,water);
       luminance*=1.-over*(.062+.203*water);
       if(gStyle==4.){
          float bleaching=texture2D(gDust,uv*.047).g-.37;
          luminance*=1.095+.29*(noise.a-.5)+.44*(weather-.5)+1.61*bleaching;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.415,.356,.306),clamp(.095+bleaching*1.3,0.,.31));
       }
       if(gStyle!=2.){
          vec2 st=uv/(gStyle==4.?vec2(1.85,1.25):vec2(1.08,.74));
          vec2 d=fract(st),joints=min(d,1.-d),filterWidth=fwidth(st);
          vec2 joint=1.-smoothstep(vec2(.001),vec2(.006)+filterWidth,joints);
          float edge=max(joint.x,joint.y)*(1.-smoothstep(0.,.105,max(filterWidth.x,filterWidth.y)));
          float slabTone=cellSeed(floor(st));
          luminance*=1.+(.14+fade*.07)*(slabTone-.5)*(1.-smoothstep(110.,235.,distToEye));
          luminance*=1.-edge*.47;
          // Offset by whole slabs to vary cut and colour. Derivatives use
          // continuous coordinates to keep the mip level stable at joints.
          vec2 sampleUV=(st+floor(vec2(2.997*slabTone,1.997*cellSeed(floor(st)+17.5))))/vec2(3.,2.);
          vec2 gx=dFdx(st)/vec2(3.,2.),gy=dFdy(st)/vec2(3.,2.);
          vec3 quartz=textureGrad(gScan,sampleUV,gx,gy).rgb;
          float pitted=textureGrad(gRough,sampleUV,gx,gy).r-.9;
          vec2 cut=textureGrad(gNorm,sampleUV,gx,gy).rg-.5;
          float grit=dot(quartz,vec3(.31,.54,.15))-.362;
          float worn=texture2D(gDust,st/4.).g-.376;
          float groove=min(joints.x,joints.y);
          float rim=(1.-smoothstep(.001,.048+.055*puddleBed,groove))*stepFade;
          float stain=smoothstep(.3,.78,noise.a*.5+fine.a*.5);
          luminance*=1.+clamp(grit*1.86+2.06*worn,-.48,.57)*fade-.22*rim*stain;
          luminance*=1.+.127*(puddleBed-.5)+.18*(weather-.5);
          diffuseColor.rgb*=mix(vec3(.982,1.,1.039),vec3(1.046,1.,.904),slabTone);
          slope=mix(slope*.61+cut*4.3,slope*.35,water)+.41*joint*sign(d-.5)*fade;
          roughnessFactor+=.192*edge+1.2*pitted+.35*rim*stain-.025;
          damp*=1.-.87*edge;
          if(gStyle==1. && uv.x>-13. && uv.x<121. && uv.y>141. && uv.y<min(199.,188.+uv.x*.272)){
            vec2 grid=abs(fract((uv-vec2(-13.,145.))/6.+.5)-.5)*6.;
            vec2 w=max(fwidth(uv),.0001);
            vec2 line=clamp((.023+.5*w-grid)/w,vec2(0.),min(vec2(1.),.046/w));
            float joint6=max(line.x,line.y);
            luminance*=1.-.329*joint6;
            damp*=1.-.681*joint6;
            roughnessFactor+=.17*joint6;
          }
       }else{
          float chips=texture2D(gClast,uv*.50).g-.497;
          luminance*=1.14+.18*fine.b-.19*smoothstep(.61,.78,noise.a)+chips*2.95;
          roughnessFactor+=.18*chips;
          diffuseColor.rgb*=vec3(1.207,1.178,1.115);
       }
    }else if(gStyle==3. || gStyle==6. || gStyle==7.){
       float streak=texture2D(gStone,uv*vec2(.41,.022)).a;
       float run=smoothstep(.47,.76,streak+noise.a*.08);
       float moss=(1.-smoothstep(.01,.38+weather*.26,vPlace.y))*smoothstep(.26,.63,noise.a);
       // Cylindrical supports use arc length around each concrete form.
       bool drum=vMaterialUV.w>.5 && an.y<.16;
       vec2 face=drum?vec2(vMaterialUV.x*vSpan.x*6.283185,vPlace.y-4.8):uv;
       vec2 raw=face*(drum?vec2(.463,.318):vec2(.412,.415));
       vec3 ab=texture2D(gScan,raw).rgb;
       float plaster=ab.g-.599;
       float patina=texture2D(gRough,raw).r-.799;
       float course=drum?abs(fract(face.y/1.054+.5)-.5):1.;
       float seam=(1.-smoothstep(.002,.009+pixelSize*.64,course))*stepFade;
       float dry=texture2D(gStone,uv*vec2(.18,.011)+noise.rg*.08).a;
       float below=castEdge*(1.-smoothstep(.003,.62,vSpan.y*(1.-texel.y)));
       float drip=pow(run,1.8)*(.35+.65*dry);
       float tide=.53*slatEdge+.45*below;
       luminance*=1.-drip*(.157+.283*tide)-.048*(1.-openness)-seam*.32;
       luminance*=1.+(plaster*2.83+patina*.21)*fade+.115*(dry-.5)+chamfer*.22;
       slope+=3.35*(texture2D(gNorm,raw).rg-.5);
       bump=.294;
       roughnessFactor+=.51*patina-.072;
       if(gStyle==3.||gStyle==7.){
         float clay=smoothstep(.037,.22,diffuseColor.r-diffuseColor.g);
         vec3 washed=vec3(.375,.307,.25);
         float chalk=clamp(.037+.092*weather+.062*(dry-.4),.052,.244)*clay;
         diffuseColor.rgb=mix(diffuseColor.rgb,washed,chalk);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.92,.907,1.044),clay);
         float grouted=1.-smoothstep(.001,.006+pixelSize*.64,abs(fract((uv.x+.334)/1.216)-.5));
         luminance*=1.-grouted*.135*stepFade;
       }else{
         luminance*=1.024+.24*(fine.b-.61)+.165*(dry-.5)+.127*(noise.a-.4);
         if(drum)luminance*=1.17;
       }
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.076,.091,.029),moss*.64);
       roughnessFactor+=.2*(fine.b-.6)-run*.095;
       if(gStyle==7.){
         float y=uv.y/.085;
         vec2 p=vec2(uv.x/.27+mod(floor(y),2.)*.5,y);
         float joint=min(abs(fract(p.y)-.5),3.*abs(fract(p.x)-.5));
         luminance*=mix(.7,1.,smoothstep(.012,.056+fwidth(y),joint))*.12+.88;
       }
    }else if(gStyle==8.){
       bump=.55;
       vec4 clumps=texture2D(gStone,uv*.0019);
       noise=texture2D(gStone,mat2(.044,.025,-.025,.044)*uv+1.76*clumps.ag+.39*clumps.rb);
       weather=texture2D(gStone,uv*.0081+clumps.ba*.322).a;
       float sward=(texture2D(gScan,.264*uv).g-.515)*fade;
       float thatch=texture2D(gScan,mat2(.086,.029,-.029,.086)*uv+.276*noise.rg).r-.59;
       luminance*=max(.3,1.037+1.85*sward+1.27*thatch);
       luminance*=.89+.42*(noise.a-.5)+.29*(weather-.4)+.35*(clumps.a-.45)+.59*(fine.b-.58);
       diffuseColor.rgb*=mix(vec3(.72,.82,.78),vec3(1.06,.95,.76),noise.a);
    }else if(gStyle==9.){
       bump=.09;
       luminance*=.8+.45*texture2D(gStone,uv*vec2(.13,1.8)).a;
    }else if(gStyle==10.){
       bump=.098;
       luminance+=.265*chamfer+.185*(noise.a-.46);
       roughnessFactor-=.21*chamfer;
       roughnessFactor+=.24*(fine.a-.5);
       luminance+=.17*smoothstep(.70,.85,fine.b);
    }else if(gStyle==11.){
       float quartz=texture2D(gClast,uv*vec2(.97,.82)).g-.494;
       float streak=texture2D(gStone,uv*vec2(.53,.026)).a;
       float belly=texture2D(gDust,uv*vec2(.15,.19)).g-.376;
       bump=.457;
       luminance+=.22*(noise.a-.44)+.225*(streak-.54)+.23*chamfer+1.15*belly;
       luminance*=clamp(1.+quartz*3.4,.48,1.74);
       roughnessFactor+=.71*quartz-.114;
    }
    else if(gStyle==13.){
       // Continuous casting patina, with local variation in burnishing
       // and fine striations along overlapping strokes.
       vec2 tool=vec2(vPlace.x+.381*vPlace.z,vPlace.y-.465*vPlace.z);
       vec4 hammer=texture2D(gStone,tool*.867);
       vec2 line=mat2(.768,.64,-.64,.768)*tool;
       vec4 cut=texture2D(gStone,line*vec2(.918,4.73)+hammer.ag*.079);
       vec3 patina=texture2D(gScan,tool*.736).rgb;
       float oxid=smoothstep(.39,.68,hammer.a*.46+patina.g*.54);
       diffuseColor.rgb*=mix(vec3(1.18,1.016,.916),vec3(.519,.711,.79),oxid);
       roughnessFactor=clamp(.26+.215*oxid+.26*(cut.a-.55),.211,.533);
       luminance=clamp(1.+(patina.r-.49)*1.24+.57*(cut.b-.58),.45,1.62);
       slope=mat2(.768,-.64,.64,.768)*(cut.rg-.5)+.65*(hammer.rg-.5);
       bump=.44;
    }
    else {bump=.004;luminance=1.;}
    diffuseColor.rgb*=max(.24,luminance);
    roughnessFactor=clamp(roughnessFactor,.074,.997);
    vec3 perturb=an.y>.62?vec3(slope.x,0.,slope.y):an.x>an.z?vec3(0.,slope.y,slope.x):vec3(slope,0.);
    normal=normalize(normal+mat3(viewMatrix)*perturb*bump*fade);
 }
`
const lighting=`
 vec2 fieldUv=vPlace.xz-vPlace.y*vec2(-2.31,1.504);
 float patchLight=texture2D(gStone,fieldUv*.00084+vec2(.11+gTime*.00049,.41)).a;
 float cover=.35+.65*smoothstep(.239,.637,patchLight);
 reflectedLight.directDiffuse*=cover*(1.-.154*shade);
 reflectedLight.directSpecular*=cover;
 float enclosure=(.173+.827*openness)*(1.-.85*shade);
 iblIrradiance*=enclosure;
 irradiance*=enclosure;
 radiance*=(.378+.622*openness)*(1.-.625*shade);
 irradiance+=field.rgb*(1.-.82*shade)*mix(vec3(1.71,1.657,1.58),vec3(.34,.39,.55),gNight);
 // The balcony light is localised below each ceiling and falls off into open air.
 float gallery=(1.-openness)*smoothstep(-.2,3.1,vPlace.y);
 float lampFalloff=.25+.75*pow(.5+.5*cos(vPlace.x*.84),4.);
 irradiance+=gNight*gallery*lampFalloff*vec3(1.26,.66,.219);
 if(gNight>.002){
    vec2 relative=abs(vPlace.xz-vec2(152.17,170.84));
    float nearGallery=1.-smoothstep(29.,38.,max(relative.x,relative.y));
    float cells=.12+.88*pow(.5+.5*cos((relative.x+relative.y)*.738),4.);
    float spot=nearGallery*exp(-abs(vPlace.y-2.2)*.152)*cells;
    irradiance+=gNight*vec3(2.73,1.18,.36)*spot;
    float islandGlow=1.-smoothstep(3.4,8.7,length(vPlace.xz-vec2(149.,37.)));
    irradiance+=gNight*islandGlow*vec3(1.7,1.12,.44);
    if(gStyle==12.&&vPlace.y<14.6)totalEmissiveRadiance+=nearGallery*gNight*vec3(.47,.246,.084);
 }
`
const reflection=`
 if(damp>.01 && gReflect>.01 && abs(vPlace.y-gMirrorY)<1.1){
   vec4 p=gMirrorVP*vec4(vPlace.x,gMirrorY,vPlace.z,1.);
   vec2 st=p.xy/max(.01,p.w)*.5+.5;
   vec2 pad=min(st,1.-st);
   float falloff=smoothstep(.0,.075,min(pad.x,pad.y));
   vec2 warp=(texture2D(gStone,uv*.046).rg-.5)*(.017+.03*shade);
   vec2 refUV=clamp(st+warp+slope*(.015+roughnessFactor*.096),0.,1.);
   vec2 blur=vec2(.0017,.011)*roughnessFactor;
   vec3 reflected=texture2D(gMirror,refUV).rgb*.50+
      .25*(texture2D(gMirror,refUV-blur).rgb+texture2D(gMirror,refUV+blur).rgb);
   float grazing=1.-max(dot(normal,normalize(vViewPosition)),0.);
   float ratio=clamp(.16+.8*pow(grazing,3.),0.,.82);
   outgoingLight=mix(outgoingLight,reflected,ratio*damp*falloff*gReflect);
 }
`
export function palette(uniforms){
 const cache=new Map(), groups=new Map(),lamps=[]
 const traits={
  plain:[0,.73,0],wet:[1,.38,.02],asphalt:[2,.64,0],wall:[3,.74,.01],roof:[4,.69,.025],tile:[5,.57,.01],
  concrete:[6,.79,0],brick:[7,.85,0],grass:[8,.99,0],wood:[9,.6,0],metal:[10,.38,.59],rock:[11,.72,0],bronze:[13,.322,.835],
  glass:[12,.15,.55],glow:[0,.37,.04],window:[12,.21,.4]
 }
 function make(color,kind){
   const [style,roughness,metalness]=traits[kind]||traits.plain
   const m=new T.MeshStandardMaterial({color,roughness,metalness})
   m.userData.kind=kind
   m.name=kind
   if(kind==='glow'||kind==='window'){
     m.emissive.set(kind==='window'?0xffb166:color)
     m.emissiveIntensity=0
     lamps.push(m)
   }else m.userData.pool=true
   const t=uniforms.samples.value
   const slab=[1,4,5].includes(style)
   m.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{
       gScan:{value:slab?t.tile:style===8?t.sward:t.cast},
       gNorm:{value:slab?t.tileNormal:t.castNormal},gRough:{value:slab?t.tileR:t.castR},
       gDust:{value:t.dust},gClast:{value:t.road}
     })
     Object.assign(shader.uniforms,uniforms,{gStyle:{value:style}})
     shader.vertexShader='varying vec3 vPlace; varying vec4 vMaterialUV; varying vec2 vSpan;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`
       #include <worldpos_vertex>
       vPlace=worldPosition.xyz;
       vMaterialUV=vec4(uv,0.,0.);
       vSpan=vec2(10.);
       #ifdef USE_INSTANCING
         vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
         bool block=all(lessThan(abs(abs(position)-.5),vec3(.0001)));
         vMaterialUV.zw=block?vec2(1.,0.):vec2(0.,1.);
         vSpan=block?(abs(normal.x)>.9?s.zy:abs(normal.y)>.9?s.xz:s.xy):s.xy;
       #endif
     `)
     shader.fragmentShader=input+shader.fragmentShader
       .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+finish)
       .replace('#include <lights_fragment_end>',lighting+'\n#include <lights_fragment_end>')
       .replace('#include <opaque_fragment>',reflection+'\n#include <opaque_fragment>')
   }
   m.customProgramCacheKey=()=> 'gafa-pbr-v5'
   return m
 }
 function mat(color,kind='plain'){
   const key=color+'/'+kind
   if(!cache.has(key))cache.set(key,make(color,kind))
   return cache.get(key)
 }
 function group(m){
   const key=m.userData.kind
   if(!groups.has(key))groups.set(key,make(0xffffff,key))
   return groups.get(key)
 }
 function light(t){for(const m of lamps)m.emissiveIntensity=t*(m.name==='glow'?2.53:.97)}
 return {mat,group,light}
}
