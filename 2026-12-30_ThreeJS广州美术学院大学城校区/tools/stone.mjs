// RG tangent-space slope, B mineral reflectance, A low-frequency moisture.
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const size=512,total=size*size
let seed=72844
const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32)
function noise(freqX,freqY=freqX){
 const lattice=Float32Array.from({length:freqX*freqY},()=>rand())
 const f=(i,j)=>lattice[i%freqX+j%freqY*freqX]
 const fade=x=>x*x*(3-2*x)
 return (x,y)=>{
   const u=x*freqX/size,v=y*freqY/size
   const i=u|0,j=v|0,a=fade(u-i),b=fade(v-j)
   return (f(i,j)*(1-a)+f(i+1,j)*a)*(1-b)+(f(i,j+1)*(1-a)+f(i+1,j+1)*a)*b
 }
}
const layers=[3,6,12,24,48,96,192,384].map(f=>noise(f))
const height=new Float32Array(total),pack=new Uint8ClampedArray(4*total)
for(let i=0;i<total;i++){
 const x=i%size,y=i>>9
 const [a,b,c,d,e,f,g,h]=layers.map(fn=>fn(x,y)-.5)
 const grit=rand()-.5
 const flake=Math.max(0,.24-Math.abs(.7*h+.3*g+.7*grit))
 const pits=Math.max(0,.17+grit+.2*e)*Math.max(0,g-.085)
 height[i]=a*5+b*2+c+d*.8+e*.45+f*.35+g*.29+h*.24+grit*.21-pits*1.2
 pack[4*i+2]=158+grit*63+(g+h)*46+(e+f)*35+(a+b+c+d)*27-150*pits+flake*72
 pack[4*i+3]=128+200*(a*.86+b*.63+c*.42+d*.26+e*.18+f*.11+g*.07+h*.035)
}
function sample(i,j){return height[(i&511)+((j&511)<<9)]}
for(let i=0;i<total;i++){
 const x=i&511,y=i>>9
 pack[i*4]=128+105*(sample(x-1,y)-sample(x+1,y))
 pack[i*4+1]=128+105*(sample(x,y-1)-sample(x,y+1))
}
writeFileSync('assets/stone.gz',gzipSync(pack,{level:9}))
