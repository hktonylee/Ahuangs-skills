# DUF 数据与 Blender 刷新

[入口与示例](AGENT.md) · [离线参数表](index/参数表.html) · [脚本](scripts/duf.py)

## 人物文件

使用 `python3 scripts/duf.py 8 base 新人物.duf 配方.json` 从基础人物建立工作 DUF。也可以把 base 换成已有 DUF 的路径。默认独占创建输出，保持输入的 gzip 或明文形式，序列化后重新解码核对。只有输入输出为同一工作文件且指定 `--in-place` 时才原子替换。输出文件名和内容库的资产标识各自独立，请勿把多个相同标识的工作副本当作独立产品安装。

1. 根据 `scene.nodes` 中根 URL 的片段区分 Genesis8Female、Genesis8Male、Genesis8_1Female、Genesis8_1Male。只接受单人物的 character、scene、scene_subset，遇到多个同类根就停止。
2. 在目标的 `scene.modifiers` 查询人物根和其几何节点。现有引用按解码后的完整 URL 查找。新增引用按 DSF 中的 parent 区分人物和几何节点，使用当前场景的实例 ID。G8.1 复用 G8 的记录时仍指向原来的 DSF。
3. `name`、`id`、`label` 可能彼此不同。示例 Cranium Height 的 URL 尾部是 Cranium Hieght，Aichan 的通道名是 Aican Head。工具使用索引的 URL 并保留已有文件的引用形式。
4. 外部 DSF 通道修改实例的 `channel.value` 和 `current_value`。文件已内嵌的形态只在定义及实例引用唯一对应时修改内嵌通道，保留顶点和公式。锁定、越界、非有限数、同一配方重复键、动画冲突和不能消歧的同名来源会报错。
5. 已有 preset_shape 支持 `scene.animations` 中唯一的零秒键。地址使用 `name://@selection#Aican%20Head:?value/value` 这类形式。预设需要人物上下文，生成 Blender 工程时请用带基础人物的 DUF。

## 几何与联动

DUF 记录引用和目标值，基础网格、UV、顶点增量及公式由 DSF 提供。人物首选 `base` 起步。G8F 中三个睫毛默认值为 1，不能把未出现的控制器统一清零。

| mode | 当前处理方式 |
|---|---|
| delta | 按原顶点索引加载基础分辨率 XYZ 位移，以厘米到米的比例转为 Blender 坐标 (X, −Z, Y) |
| linked | 解析线性通道、权重和乘法条件，计算子项的有效值与初值差。控制器可驱动多个形态键 |
| rest | 通过节点中心、朝向、层级和皮肤权重生成静态比例近似，组合中改变其他形态后应重新同步 |
| duf | 可设置并保存原始值，当前 Blender 导入器不处理这类参数 |
| reference | 保留供追踪来源及依赖，不开放普通写入 |

从已编辑的静态人物 DUF 单独创建一个新工程，可在本目录执行以下命令。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P scripts/blender.py -- 8 人物.duf 人物.blend
```

联调工程在「脚本」工作区有 `同步DUF.py`。刷新以官方基础坐标重新计算所属形态键，移除的权重归零。使用 Blender 直接调参与 DUF 同步并行时，以 DUF 为该组形态键的来源。工程不做自动保存，不导出材质、全骨架、发型、眼睫毛网格、服装或动画。

## 更新内容库后重建

日常无需刷新索引。首次从远端 Windows 主机重新核对内容库时，使用确认过的当前地址并沿用对应的 SSH 主机配置（如 `<WIN_SSH_HOST>`）。采集只读取注册表映射和指定内容，标准输出传输压缩数据，不会打开、切换或关闭 DAZ Studio 实例。

```sh
python3 scripts/fetch.py --address <WIN_HOST_IP>
python3 scripts/build.py
python3 validation/test_catalog.py
python3 validation/verify.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P validation/blender.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P validation/sweep.py
python3 scripts/build.py
```

第二次构建将本轮 mesh.jsonl 的实测状态写入目标索引与离线参数表。改变求值逻辑后也应重新执行扫测。直接在解压库运行时，build.py 接受全部内容库根目录作为位置参数。缺源、同路径异内容或历史已回读文件的哈希变更需要人工核对。旧版 DSA 只保留作历史验证依据。
