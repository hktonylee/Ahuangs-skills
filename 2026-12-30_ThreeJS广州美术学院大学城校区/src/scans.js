// These maps are channel data. Keep the crop, patina and mineral structure,
// but make the campus palette independent of the captured colour.
import * as T from 'three'
import exposed from '../assets/concrete_wall_009.jpg'
import grain from '../assets/concrete_wall_009_nor_gl.jpg'
import castRough from '../assets/concrete_wall_009_Rough.jpg'
import granite from '../assets/granite_tile_03.jpg'
import graniteN from '../assets/granite_tile_03_nor_gl.jpg'
import graniteR from '../assets/granite_tile_03_Rough.jpg'
import wear from '../assets/grey_tiles.jpg'
import bitumen from '../assets/asphalt_floor.jpg'
import lawn from '../assets/leafy_grass.jpg'
export async function mineralMaps(){
 const load=async data=>{
   const bmp=await createImageBitmap(new Blob([data],{type:'image/jpeg'}),{colorSpaceConversion:'none',imageOrientation:'flipY'})
   const tex=new T.Texture(bmp)
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=4;tex.needsUpdate=true
   return tex
 }
 const [cast,castNormal,castR,tile,tileNormal,tileR,dust,road,sward]=await Promise.all(
   [exposed,grain,castRough,granite,graniteN,graniteR,wear,bitumen,lawn].map(load))
 return {cast,castNormal,castR,tile,tileNormal,tileR,dust,road,sward}
}
