import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const json=async file=>JSON.parse(await readFile('qa/'+file+'.json','utf8'))
const [links,before,after,previous,current]=await Promise.all(['plates','poses-before','poses-after','flicker-before','flicker-after'].map(json))
assert.deepEqual(before,after)
const shots=[
 ['refGate','江畔广场','校方照片里，最东端能透过柱列看到后排楼体。打开被红墙封住的转角，补齐斜撑和梁底，收窄廊边绿植的连续色块。'],
 ['matched-001','东南航拍','对照航拍 00:01。旧版远楼和天空偏黄，馆顶过于平整。新版能辨认采光带的框架、屋顶机房与不同距离的树冠。'],
 ['refSign','校名石','个人实拍里，榕树气根垂在字标之后。比较树干分叉、石面分缝、树影，以及水洼中的字标反射。'],
 ['test-apron','美术馆前铺装','旧版两块铺装占用同一高度，移动时出现条带。新版撤掉重复面，将伸缩缝直接画进花岗岩材质。这里取自微移测试的第 5 帧。'],
 ['refBull','架空层铜牛','对照校方照片，旧版背脊出现等距压痕。新版收紧肩峰，调整牛角和前腿，用局部氧化和抛光差异打散高光，并补出石材接缝。'],
 ['refField','田径场','对照球场实拍，调整深浅草带的明度差。留意白线以外的草丝、门前磨损、内道和球门投影。'],
 ['gallery','教学外廊','从航拍的第 32 秒观察外廊。比较背光玻璃、窗帘开合、消防设施和白色梁格在阴影里的色差。'],
 ['grove','湖边林下','对照树皮、树脚与草地的交界。低层灌丛和枝叶间隙让光穿到地面，树底保留暗部层次。'],
 ['refMuseum','美术馆正门','实拍立面横向凹槽很密。将墙面、外露楼梯与门厅玻璃分层，调整展幅支架及雨后石板反光。画面中的海报为原创。'],
 ['matched-158','南侧航拍','对照航拍 02:38，重点看挑廊两端、柱列间的空隙和前后几排楼顶。远处云雾改为偏冷的天空散射色。'],
 ['matched-316','北侧回望','对照航拍 05:16，从宿舍庭院沿跨路天桥望向珠江。留意间歇穿过屋面的天井、体育馆和对岸轮廓。'],
 ['test-road','环路积水','旧路面大片发黑，倒影边界过硬。新版按湿度改变沥青粗糙度，保留标线和树冠反射。取自微移测试第 5 帧。'],
 ['refDorm','北侧生活区','从教学区往北看。比较宿舍楼面、晾晒细节和体育馆浅色屋面，天井和室内空间仍有简化。'],
 ['refLake','广美湖北望','对照校方宽幅相片，观察岸线、湖水底色和沿湖教学楼的高低关系。相机按广角透视估计。'],
 ['refIsland','湖心石雕','从南岸望向湖心。水体在近岸加深，岛上树冠形成连续树带，石雕形态按照片估算。'],
 ['refPass','中环西路天桥','检查连廊下的阴影、天光、铺装接缝和消失点附近的细线。'],
 ['refWest','操场边外廊','低角度侧光下的栏杆、廊边植物和塑胶跑道。'],
 ['refLight','柱廊侧光','看柱脚附近的暗部、柱身分模线和层层梁底的间接光。'],
 ['canopy','大榕树下','比较树根、枝干末梢、林下地面的接触阴影和湿石倒影。'],
 ['terrace','大台阶','圆柱与栏杆的投影沿台阶折叠，横向梁格在石阶尽头露出。'],
 ['courtyard','架空层向南','重点看灰柱、铺装和梁下阴影。阳光变暖，背阴处保留偏蓝的天光。'],
 ['lake','广美湖水面','低机位检查倒影。远处水面映出树冠，近处能见水体底色，尾迹以波面变形为主。'],
 ['aerial','湖面上空','航拍第 19 秒。相同朝向比较乔木冠层、楼体遮挡、湖岸色差。'],
 ['hill','全校远景','观察主楼、河堤、高架与城市远景之间的明暗和空气透视。'],
 ['campus','沙盘起始视角','从东南上空看整个校区。比较树冠阴影、广美湖和教学楼屋顶的材质变化。'],
 ['dusk','蓝调全景','同一片校园在蓝色时刻的建筑窗光、道路和景观照明。'],
 ['blue-museum','蓝调 · 美术馆','门厅、展幅和行人之间的亮度关系。比较地面接缝和明暗过渡。'],
 ['blue-lake','蓝调 · 湖水','林下暖光在湖面上破碎，减弱旧版水鸟周围发白的光圈。'],
 ['blue-island','蓝调 · 湖心岛','观察石雕投光、湖岸点光源与水面反射。'],
 ['blue-gallery','蓝调 · 外廊','从航拍第 32 秒检查廊灯、窗格和天空之间的明暗差。'],
 ['blue-refLight','蓝调 · 柱廊','检查灯光在柱面、石材和红墙上的不同响应。'],
 ['blue-aerial','蓝调 · 航拍','从湖面上方沿教学楼观察疏密不一的窗光和树冠。']
]
const tests={'test-apron':[95.002,2,171,124.002,-.1,171,62],'test-road':[18.002,2.8,219,122.002,.42,243,58]}
const references=new Set(['refGate','refMuseum','refSign','refBull','refField','refLake','refIsland','refDorm','matched-001','matched-158','matched-316'])
assert.deepEqual(new Set(shots.map(s=>s[0])),new Set([...Object.keys(links),...Object.keys(tests)]))
const captions=shots.map(([id,title,note])=>({
 id,title,note,ref:references.has(id),visit:links[id]||'index.html?view='+tests[id].join(','),
 dims:after[id]?.viewport||[1120,700]
}))
const cases={plaza:'南广场',apron:'美术馆门前',platform:'架空层平台',road:'环路',track:'跑道',raised:'广场斜俯视',field:'足球场上空',south:'南侧航拍',path:'跨湖桥面'}
const rows=Object.keys(cases).map(k=>{
 const a=previous.normal[k],b=current.normal[k]
 assert(b.still.rms<.2 && !b.still.error && !b.glide.error,k)
 const values=[a.still.rms,b.still.rms,a.glide.over12,b.glide.over12]
 return '<tr><th scope="row">'+cases[k]+'</th>'+values.map((v,i)=>'<td>'+v.toFixed(4)+(i>1?'%':'')+'</td>').join('')+'</tr>'
}).join('')
const [moving,isolated]=await Promise.all(['animated-after','animated-site'].map(json))
const live=k=>moving.normal[k].animated.rms.toFixed(4)
const site=k=>isolated.normal[k].animated.rms.toFixed(4)
const html=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>广州美术学院 · 同机位对比</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f3ee;color:#162821;font:15px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
a{color:#93442a;text-underline-offset:.22em;text-decoration:none}a:hover{text-decoration:underline}button,select{font:inherit;cursor:pointer;color:inherit;background:none;border:1px solid #b9beb6;border-radius:4px;padding:.36rem .74rem}button:hover,button.on{background:#25463c;color:white}main,.top{max-width:1430px;width:94%;margin:auto}
header{border-bottom:1px solid #c9cdc6}.top,.controls,.group,.info,.rows{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}.top{min-height:58px;padding:10px 0;font-size:14px}.top strong{letter-spacing:.12em;font-weight:600}.group{gap:18px}
.controls{margin:20px auto 14px}.controls .group{gap:6px}select{max-width:60vw;font-weight:550;padding-inline:10px 20px}h1,h2,p,figure{margin:0}h1{font-weight:550;font-size:clamp(22px,2.35vw,34px);letter-spacing:.06em}h2{font-size:22px;font-weight:550}
#canvas{--s:50%;position:relative;width:100%;max-width:calc(73vh * var(--r));margin:auto;aspect-ratio:var(--r);background:#14221f;overflow:hidden}
#canvas img{display:block;position:absolute;inset:0;width:100%;height:100%;user-select:none;pointer-events:none}
#first{clip-path:inset(0 calc(100% - var(--s)) 0 0)}#canvas b{position:absolute;top:16px;font-size:13px;color:#fff;font-weight:500;padding:4px 11px;background:#12221dd9;letter-spacing:.1em;border-radius:3px}
#old{left:16px}#new{right:16px}#canvas i{position:absolute;top:0;bottom:0;left:var(--s);width:2px;background:white;box-shadow:0 0 5px #101b16a6}
#canvas i:after{content:'↔';font:600 21px/40px Arial;text-align:center;width:40px;height:40px;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;color:#24352e;background:#fff;box-shadow:0 1px 12px #2224}
input{opacity:0;position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;touch-action:pan-y}#canvas:focus-within{outline:2px solid #507062;outline-offset:3px}
figure{background:#14221f}.info{padding:13px 0 15px}.info p{flex:1;min-width:min(370px,100%);color:#445149}.info a,.info small{white-space:nowrap;font-size:14px}
#film{display:flex;overflow-x:auto;gap:9px;padding:2px 0 10px;scrollbar-width:thin}#film button{flex:none;width:125px;font-size:13px;padding:3px;border:1px solid transparent}#film img{display:block;width:100%;height:66px;object-fit:cover;margin-bottom:3px}
section{border-top:1px solid #bcc7bd;padding:30px 0;margin-top:20px}section p{max-width:850px;margin:12px 0;color:#49574e}
.diagnostic{display:grid;gap:10px;grid-template-columns:1fr 1fr;max-width:950px;margin:20px 0}
.diagnostic div{min-width:0}.diagnostic a{display:block;position:relative;overflow:hidden;aspect-ratio:1.63;background:#242d21}
.diagnostic img{display:block;width:344%;max-width:none;position:absolute;top:-174%;left:-175%}
.diagnostic span{font-size:13px;display:block;margin-top:6px;letter-spacing:.05em}
#check h3{font-size:18px;font-weight:550;margin:27px 0 7px}
table{border-collapse:collapse;font:14px/1.5 ui-monospace,"PingFang SC",monospace;width:100%;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}th,td{font-weight:400;padding:.55em .7em;border-bottom:1px solid #d2d7d0}tr>:first-child{text-align:left}td:nth-child(odd){background:#e5ebe3;color:#214833}thead{background:#2a463b;color:white}.table{overflow:auto;max-width:900px}footer{margin:12px 0 50px;color:#69746d;font-size:13px}
@media(max-width:810px){.controls,.top,.group{gap:8px 12px}.top,.info,.top strong{font-size:13px}.top{padding:12px 0}.controls{margin:12px 0}.controls h1{width:100%}.info{gap:7px}#canvas b{top:7px;font-size:11px}#old{left:7px}#new{right:7px}#canvas i:after{width:30px;height:30px;line-height:30px}table{font-size:12px}th,td{padding:.5em .4em}.controls button,.controls select{font-size:14px}}
</style></head>`

const body=`<body>
<header><div class="top"><strong>广州美术学院　/　大学城校区</strong><nav class="group"><a href="#check">闪烁检查</a><a href="comparison.html">对照实拍</a><a href="index.html">进入校园 ↗</a></nav></div></header>
<main>
<div class="controls"><h1>同机位对比</h1>
<div class="group"><button id="prev" aria-label="上一个机位">←</button><select id="choose" aria-label="选择机位">${captions.map(({id,title},i)=>'<option value="'+id+'">'+String(i+1).padStart(2,'0')+'　'+title+'</option>').join('')}</select><button id="next" aria-label="下一个机位">→</button></div>
<div class="group"><button data-v="100">优化前</button><button data-v="50">拖动对比</button><button data-v="0">优化后</button></div></div>
<figure><div id="canvas" style="--r:1.6"><img id="last" alt="优化后"><img id="first" alt="优化前"><b id="old">优化前</b><b id="new">优化后</b><i></i>
<input type="range" id="split" min="0" max="100" value="50" aria-label="向左拖动查看新版"></div></figure>
<div class="info"><p id="note" aria-live="polite"></p><div class="group"><small id="dims"></small><a id="left" target="_blank">旧版原图</a><a id="right" target="_blank">新版原图</a><a id="source">实拍对照</a><a id="visit" target="_blank">进入机位 ↗</a></div></div>
<div id="film" aria-label="机位缩略图">${captions.map(({id,title})=>'<button data-id="'+id+'"><img loading="lazy" alt="" src="shots/'+id+'.jpg">'+title+'</button>').join('')}</div>
<section id="check"><h2>地面闪烁与暗纹</h2>
<p>旧版静止时仍在逐帧偏移相机，并混入前一帧。栏杆、树梢和铺装缝在相邻帧间错位，容易看到残影。美术馆前还有两层同高铺装，镜头移动时交替露出。新版移除相机抖动与前帧混合，按设备能力使用单帧多重采样，拆除重叠铺装，并按深度分开道路、标线和草地。</p>
<h3>车轮两侧的半透明轮廓</h3>
<p>镜头停在桥头，一辆单车经过时，轮子旁边出现了几道重复的暗弧。单独关闭屏幕空间环境遮蔽，暗弧消失。旧算法把前景轮胎当成了远处地面的遮挡物。新版按真实深度差排除远离地面的样本，同时保留轮胎落地处的阴影。</p>
<div class="diagnostic" id="wheel">
<div><a href="before/occlusion.jpg" target="_blank"><img src="before/occlusion.jpg" alt="车轮两侧出现淡黑色重影"></a><span>调整前　轮胎边缘有重复的暗弧</span></div>
<div><a href="shots/occlusion.jpg" target="_blank"><img src="shots/occlusion.jpg" alt="深度限制后的轮胎边缘"></a><span>调整后　只保留近处的遮蔽</span></div></div>
<p>这两张局部图使用同一个开发版本和动画时刻，只切换遮蔽算法。点击图片查看完整画幅，另有<a href="before/occlusion-off.jpg" target="_blank">关闭遮蔽的控制图</a>可核对。</p>
<h3>九个机位的连续帧测试</h3>
<p>每个机位固定动画时间和光照，在 1120 × 700 的 WebGL 画面中读取下方中央一块 761 × 231 的区域。静止和横移各渲染 12 帧，分别比较后 10 对相邻帧。静止列是绿色通道差值的均方根，取值 0 到 255。微移列是相机每帧平移 0.5 毫米时，绿色通道变化超过 12 级的像素占比。正常的轮廓移动也会计入。</p>
<div class="table"><table><thead><tr><th>取景位置</th><th>静止 · 前</th><th>静止 · 后</th><th>微移 · 前</th><th>微移 · 后</th></tr></thead><tbody>${rows}</tbody></table></div>
<p>在相同镜头下按每秒 60 帧继续播放动画，测量连续一秒的变化。车辆和单车穿过取样区时，环路和桥头的帧差均方根为 ${live('road')} 和 ${live('path')}。单独隐藏人车，保留风、水波与倒影后，分别降到 ${site('road')} 和 ${site('path')}。微移时少量边缘仍会变化，以上结果只覆盖本机的测试机位。</p></section>
<footer>30 组固定机位使用相同的眼点、相机四元数、视场角、画幅和昼夜状态。美术馆前铺装和环路积水另取自动画冻结后的微移测试。两侧均为浏览器实渲，未使用实拍图覆盖场景。</footer></main>
<script>
const list=${JSON.stringify(captions)}
const get=id=>document.getElementById(id)
const s=get('split'),box=get('canvas'),select=get('choose'),strip=get('film')
let at=0
function slide(x){
 s.value=x;box.style.setProperty('--s',x+'%')
 get('old').hidden=x<13;get('new').hidden=x>87;box.querySelector('i').hidden=x==0||x==100
 for(const b of document.querySelectorAll('[data-v]'))b.classList.toggle('on',b.dataset.v==x)
}
function show(idx,update=true){
 at=(idx+list.length)%list.length
 const p=list[at]
 select.value=p.id
 box.style.setProperty('--r',p.dims[0]/p.dims[1])
 get('left').href=get('first').src='before/'+p.id+'.jpg'
 get('right').href=get('last').src='shots/'+p.id+'.jpg'
 get('note').textContent=p.note
 get('dims').textContent=p.dims.join(' × ')
 get('source').hidden=!p.ref;get('source').href='comparison.html#'+p.id
 get('visit').href=p.visit
 for(const b of strip.children)b.classList.toggle('on',b.dataset.id===p.id)
 const b=strip.children[at]
 strip.scrollLeft+=b.getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-b.offsetWidth)/2
 if(update)history.replaceState(null,'','#'+p.id)
}
function jump(){const i=list.findIndex(x=>x.id===location.hash.slice(1));if(i>=0)show(i,false)}
s.oninput=()=>slide(+s.value)
select.onchange=()=>show(select.selectedIndex)
get('prev').onclick=()=>show(at-1)
get('next').onclick=()=>show(at+1)
for(const b of document.querySelectorAll('[data-v]'))b.onclick=()=>slide(+b.dataset.v)
for(const [i,b] of Array.from(strip.children).entries())b.onclick=()=>show(i)
window.addEventListener('hashchange',jump)
window.addEventListener('keydown',e=>{
 if(e.target===s||e.target===select||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='ArrowLeft')show(at-1)
 if(e.key==='ArrowRight')show(at+1)
})
show(0,false);jump();slide(50)
</script></body></html>`
await writeFile('changes.html',html+body)
console.log('Compared',Object.keys(links).length,'camera records and',Object.keys(tests).length,'surface samples')
