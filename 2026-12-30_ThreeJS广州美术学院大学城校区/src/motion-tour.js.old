// Camera path measured in seconds and metres. Position, unwrapped gimbal
// angles and focal length have their own continuous speed at each key.
const keys = [
  // t     eye x,y,z         look x,y,z      vertical field of view
  [  0,  135, 54, 528,      143, 18,  78,     37],
  [  7,  158, 46, 345,      134, 17, 143,     40],
  [ 12,  160, 41, 226,      106, 21, 121,     43],
  [ 16,  149, 36, 158,       85, 18,  66,     46],
  [ 20,  150, 25, 101,       67, 16,  44,     47],
  [ 24,  126, 20,  72,       53, 15,  62,     47],
  [ 28,   88, 18,  88,       27, 16,  73,     49],
  [ 33,   39, 17,  90,      -23, 16,  71,     52],
  [ 37,  -12, 18,  90,      -70, 16,  70,     52],
  [ 41,  -54, 23,  87,     -103, 11,  48,     49],
  [ 46, -112, 31,  76,     -127,  7,  -4,     50],
  [ 52, -142, 38,  18,      -53, 13, -46,     49],
  [ 57, -103, 47, -44,       32, 22, -75,     45],
  [ 61,  -49, 50, -82,       46, 14,-133,     43],
  [ 65,    0, 45,-101,       24,  7,-161,     49],
  [ 70,   16, 24,-137,       11,  9,-202,     46],
  [ 75,   15, 16,-188,        9,  8,-235,     45],
  [ 80,   10, 23,-224,      -35, 16,-259,     47],
  [ 86,   18, 47,-273,      -99, 19,-263,     43],
  [ 92,   52, 80,-311,      -62, 15,-190,     42],
  [ 98,  103,132,-396,        1,  5, -53,     41],
  [108,  165,270,-602,       -5, 10, -21,     39],
  [114,  180,310,-686,        0, 11, -31,     38]
]
export const tourDuration=keys[keys.length-1][0]
export const shortest=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))
export function angles(x,y,z,prev=0) {
  return [Math.hypot(x,z)<1e-6?prev:shortest(prev,Math.atan2(-x,-z)),Math.atan2(y,Math.hypot(x,z))]
}
let yaw=0
const data=keys.map(([time,x,y,z,u,v,w,fov])=>{
  const [a,b]=angles(u-x,v-y,w-z,yaw)
  yaw=a
  return [time,x,y,z,a,b,fov]
})
// Shape-preserving Hermite tangents avert the overshoot that could carry a
// drone through the lip of a roof when slowing down at the next waypoint.
const tangent=data.map((e,i)=>e.map((q,j)=>{
  if(!i || i===data.length-1) return 0
  const before=data[i-1], after=data[i+1]
  const a=(q-before[j])/(e[0]-before[0]), b=(after[j]-q)/(after[0]-e[0])
  return a*b<=0?0:2*a*b/(a+b)
}))
export function tourPose(t) {
  let i=0
  while(i+2<data.length && t>data[i+1][0]) i++
  const row=data[i], next=data[i+1], dt=next[0]-row[0]
  const s=Math.max(0,Math.min(1,(t-row[0])/dt)), q=1-s
  const at=j=>(1+2*s)*q*q*row[j]+(1+2*q)*s*s*next[j]+dt*s*q*(q*tangent[i][j]-s*tangent[i+1][j])
  return {x:at(1),y:at(2),z:at(3),yaw:at(4),pitch:at(5),fov:at(6)}
}
