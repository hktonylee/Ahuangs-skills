import {readFile,writeFile} from 'node:fs/promises'
const json=async path=>JSON.parse(await readFile('qa/'+path+'.json','utf8'))
const [data,links,poses]=await Promise.all(['browser','plates','cameras'].map(json))
const remote=Object.fromEntries((await readFile('research/sources.tsv','utf8')).trim().split('\n').map(x=>x.split('\t')))
const fly='https://www.vjshi.com/watch/38076146.html',bv='https://www.bilibili.com/video/BV17inQzGEgB/',gafa='https://www.gzarts.edu.cn/index/xxgk/xyfg/dxcxq.htm'
const records=[
 ['东南侧看全校','001','00:01','美术馆屋顶十字采光带、低附室与东门桥构成三处定位点。西侧高架以外用简化体量表现。'],
 ['从江上看南广场','158','02:38','检查南楼架空部分、弧形台阶和美术馆的相对位置。广场树冠和外围道路仍有差异。'],
 ['从生活区望向珠江','316','05:16','天桥穿过中环西路，白色体育馆屋盖位于画面左侧。可比较天井、屋盖退进及前后遮挡。']
]
const stills=[
 ['入口柱廊','refGate','school/00.jpg','留意东端透空的柱廊与斜撑，比较挑檐下的白梁、深灰柱和各层绿植的疏密。'],
 ['校名石与榕树','refSign','bv/03.jpg','个人实拍约 00:10。核对标牌与树干比例，铺装按雨后效果处理。'],
 ['大学城美术馆','refMuseum','school/04.jpg','核对高窗、门楣、立体字与三幅展幅。海报为重新绘制的作品。'],
 ['铜牛','refBull','school/08.jpg','对照肩峰、牛角、铸铜表面的深色氧化层和浅红花岗岩接缝。肌肉轮廓与局部反光仍属近似。'],
 ['广美湖北望','refLake','school/02.jpg','原照为宽幅全景。模型用广角镜头取景，近端透视会有差异。'],
 ['湖心岛','refIsland','school/12.jpg','基座、环岛步道和树群可从水面交叉检查。石像五官与朝向仍属推定。'],
 ['西侧田径场','refField','school/20.jpg','北端向南看，教学楼在左，看台与高架在右。草皮、跑道与遮阳棚按相互比例绘制。'],
 ['生活区','refDorm','school/18.jpg','从教学区往北看宿舍和体育馆，中间开口通向生活区球场。']
]
const standalone=!process.argv.includes('--with-local-references')
const fig=(path,label)=>`<figure><a href="${path}" target="_blank"><img loading="lazy" alt="${label.split('<')[0]}" src="${path}"></a><figcaption>${label}</figcaption></figure>`
const pair=(a,b)=>`<div class="pair">${a}${b}</div>`
const photo=(id,title)=>fig('shots/'+id+'.jpg',title)
const enter=id=>`<a class="visit" href="${links[id]}" target="_blank">进入机位 ↗</a>`
const air=records.map(([title,key,time,text])=>{
 const pose=poses[key],id='matched-'+key,ref='research/fly/'+key+'.jpg'
 return `<article id="${id}"><div class="row"><h3>${title}</h3>${enter(id)}</div>
 <p>${text}</p>
 ${standalone?photo(id,'三维场景'):`<div class="slider" style="--split:50%">
 <img src="shots/${id}.jpg" alt="三维场景"><img class="original" src="${ref}" alt="网页预览帧">
 <span>实拍预览</span><span>三维场景</span><i></i>
 <input type="range" min="0" max="100" value="50" aria-label="${title}的实拍与模型叠合比例"></div>`}
 <div class="meta"><a href="${fly}" target="_blank">视频原页 · ${time} ↗</a> ${standalone?'':`<a href="${ref}" target="_blank">原帧</a>`}
 <a href="shots/${id}.jpg" target="_blank">渲染原图</a><b>${pose.n} 个取点　中位偏差 ${pose.median_px} px　最大 ${pose.max_px} px</b></div>
 </article>`
}).join('')
const detail=stills.map(([title,id,ref,note])=>{
 const url=ref.startsWith('bv/')?bv:remote[ref]||gafa
 return `<article id="${id}"><div class="row"><h3>${title}</h3>${enter(id)}</div>
 <p>${note}　<a href="${url}" target="_blank">实拍来源 ↗</a></p>
 ${standalone?photo(id,'浏览器画面'):pair(fig('research/'+ref,ref.startsWith('bv/')?'B 站个人实拍':'广州美术学院官网相册'),photo(id,'浏览器画面'))}</article>`
}).join('')
const gallery=[['canopy','榕树与雨后铺地'],['refWest','从挑廊看操场'],['refPass','跨路天桥'],['grove','林下小径'],['lake','水面与黑天鹅'],['blue-lake','亮灯后的湖岸'],['refLight','夕阳下的柱廊'],['blue-refLight','蓝色时刻的柱廊'],['gallery','从教学楼外廊掠过'],['blue-gallery','窗灯与云层'],['campus','初夏傍晚'],['dusk','蓝调时分']]
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>从江畔到广美湖 · 实景与三维复原</title>
<style>
*{box-sizing:border-box}body{background:#f5f3ee;color:#202723;margin:0;font:16px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
header{background:#23332d;color:#f3eee5;padding:54px 0 49px}main,.wrap{width:min(1180px,92%);margin:auto}
small,.meta,figcaption,nav{font-size:13px;letter-spacing:.045em}small{color:#f0b196}h1,h2,h3,p{margin:0}
h1{font-size:clamp(31px,5vw,60px);letter-spacing:.04em;font-weight:580;line-height:1.35;margin:16px 0 15px}
header p{color:#d0d7cf;max-width:740px}a{text-decoration:none;color:#a14930}nav{display:flex;gap:23px;flex-wrap:wrap;margin-top:24px}
nav a{color:#f5e9ce;border-bottom:1px solid #f5e9ce63}a:hover{text-decoration:underline}h2{font-size:27px;letter-spacing:.03em;padding-top:48px;margin-bottom:10px}
section>p{max-width:850px;color:#53615b}article{margin:33px 0 48px;border-top:1px solid #b6bbb2;padding-top:20px}article p{color:#5c645f;font-size:15px;margin:5px 0 15px}
.row,.meta{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.row{justify-content:space-between}.meta{margin-top:12px}.meta b{margin-left:auto;font-weight:500;color:#687369}.visit{font-size:14px}
h3{font-size:21px;font-weight:600}.pair,.gallery{display:grid;grid-template-columns:1fr 1fr;gap:17px}
figure{margin:0;min-width:0}figure img{width:100%;display:block}figcaption{margin-top:6px;color:#70746e}#other{margin-top:21px}.slider{position:relative;aspect-ratio:16/9;overflow:hidden;background:#1c231c}
.slider img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.slider .original{clip-path:inset(0 calc(100% - var(--split)) 0 0)}
.slider span{position:absolute;color:white;top:12px;padding:2px 12px;background:#1d251fcc;border-radius:3px;font-size:12px}
.slider span:first-of-type{left:12px}.slider span:last-of-type{right:12px}.slider i{position:absolute;top:0;bottom:0;left:var(--split);width:2px;background:white;box-shadow:0 0 5px #1115}
.slider i:after{content:'↔';font:600 21px/38px Arial;text-align:center;width:38px;height:38px;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;background:white;box-shadow:0 1px 10px #20262255}
input[type=range]{position:absolute;inset:0;width:100%;height:100%;cursor:ew-resize;opacity:0;margin:0}
.gallery{padding-bottom:53px;row-gap:25px}.gallery img{aspect-ratio:1.6;object-fit:cover}footer{padding:25px 0 45px;border-top:1px solid #cdd1c8}#plan .pair{margin-top:18px}#plan img{height:min(60vw,610px);object-fit:contain;background:#e4e7e2}
@media(max-width:660px){.pair,.gallery{grid-template-columns:1fr}h2{font-size:23px}.meta b{margin-left:0}.meta{gap:6px 16px}nav{gap:9px 17px}header{padding:32px 0}.slider span{top:5px}h3{font-size:18px}}
</style></head><body><header><div class="wrap"><small>广州美术学院　/　大学城校区</small>
<h1>从江畔广场到广美湖</h1><p>${standalone?'这里保留了模型截图、实拍来源链接和相机数据。点击“进入机位”可以在沙盘中自由移动。':'拖动航拍图的白线，对齐实景和浏览器画面。点击“进入机位”后可以自行飞行，按 H 返回校园全景。'}</p>
<nav><a href="index.html">打开沙盘 ↗</a><a href="changes.html">同机位改版对比</a><a href="#flight">航拍定位</a><a href="#school">校园实拍</a><a href="#plan">总图校准</a><a href="#other">光影与漫游</a></nav></div></header>
<main><section id="flight"><h2>01　航拍定位</h2>
<p>在三张 912 × 513 的带水印网页预览中，手工选取 50 对楼角、桥头和屋顶参照点，估算镜头的位置、方向和视场角。这里的像素偏差只反映样本内的投影吻合程度。两组画面的天气、时间和镜头畸变不同。</p>
${air}</section>
<section id="school"><h2>02　走进校园</h2><p>按建筑朝向和地标估计相近机位，未取得原相机参数。图中可检查挑檐、层高、树木遮挡和湖岸线。点击图片可看原尺寸。</p>${detail}</section>
<section id="plan"><h2>03　北向、比例与轮廓</h2>
<p>以<a href="https://ghzyj.gz.gov.cn/attachment/6/6891/6891458/7599679.jpg">公示总图</a>的 90 米比例尺建模。用跑道、跨路天桥、馆顶与教学楼对齐<a href="https://www.google.com/maps/@23.0406021,113.3765132,790m/data=!3m1!1e3">卫星影像</a>，保留道路文字与实景之间的可见差异。白模在细化前完成，图中已更新中楼和北楼两处低附室。</p>
${standalone?pair(fig('qa/white-perspective.png','白模'),photo('top','垂直俯视')):pair(fig('qa/overlay-plan.jpg','公示总图 · 半透明白模'),fig('qa/overlay-google.jpg','Google Maps · 卫星影像叠合'))}
</section>
<section><h2>04　光影与漫游</h2><p>${data.build.renderer.includes('M1 Pro')?'Apple M1 Pro，':''}Chrome 无头模式，1440 × 900。沙盘、航拍开段、步行的短时采样依次为 ${data.perf.overview.fps}、${data.perf.tour.fps}、${data.perf.walking.fps} 帧每秒。${data.fullTour?'114 秒完整航线含截图开销，平均 '+data.fullTour.fps+' 帧每秒。':''}其他设备及窗口尺寸会影响帧率。</p>
<div id="other" class="gallery">${gallery.map(([id,title])=>`<div>${photo(id,title+'　'+enter(id))}</div>`).join('')}</div></section>
<footer><a href="index.html?tour=0">从珠江开始自动航拍 ↗</a>　<a href="index.html?walk">从江畔广场开始步行 ↗</a>　<a href="index.html?blue">进入蓝色时刻 ↗</a></footer></main>
<script>for(const s of document.querySelectorAll('.slider input'))s.oninput=()=>s.parentNode.style.setProperty('--split',s.value+'%')</script>
</body></html>`
await writeFile('comparison.html',html)
