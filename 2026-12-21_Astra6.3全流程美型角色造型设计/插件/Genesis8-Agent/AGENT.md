# Genesis 8 · 从 DUF 到 Blender

[离线参数表](index/参数表.html) · [源 DUF 示例](examples/联调.duf) · [配方示例](examples/联调.json) · [操作细节](DUF操作.md) · [验收与限制](验证.md)

当前以 G8 Female 为主要目标。写 DUF 和在 Blender 中读取基础网格、UV、静态形态键都可以离线完成，无需启动 DAZ Studio、Iray、Diffeomorphic 或生成 DBZ。本目录是资产索引、读写工具和联调示例。示例来自官方基础人物，用于检查工具链，未设定新角色的外观。

## 直接试用

在本目录运行命令。打开离线参数表后选择人物和部位，先筛选「实测移动」，加入目标值并下载 JSON。头和身体可以分别调整。配方中 0.25 通常表示 25%，允许的负值和上限见每条记录。

```sh
python3 scripts/find.py 8 下颌 宽度 --shape --status moved
python3 scripts/find.py 8 PHMChinWidth --exact --json
python3 scripts/duf.py 8 base 人物.duf examples/联调.json --blend 人物.blend
```

同一阶段继续改动时，可用下面的命令明确更新刚创建的工作文件。只改配方点名的通道。不要用原始内容库或之前定稿的文件作为工作文件。

```sh
python3 scripts/duf.py 8 人物.duf 人物.duf '{"PHMChinWidth":-0.15,"Aican Head":0.48}' --in-place
```

在生成的 Blender 工程中，打开「脚本」工作区，在文本编辑器选择 `同步DUF.py`，运行一次。确认效果后保存工程。脚本读取物体自定义属性 `Genesis8-Agent DUF` 指向的文件，默认路径相对当前 blend。它在运行时更新本工具管理的形态键，不在后台轮询，不写回 DUF。直接在 Blender 调过的同名键会被配方覆盖。保留用户自己的雕刻键时使用不同名称，保持 Basis 和顶点顺序不变。

## 查找与筛选

| 目标 | 参数记录 | 塑形 | 表情及姿态 | 塑形实测移动 |
|---|---|---:|---:|---:|
| 8 | [G8 Female](index/G8.jsonl) | 1,691 | 347 | 1,638 |
| 8M | [G8 Male](index/G8M.jsonl) | 1,205 | 311 | 1,160 |
| 8.1 | [G8.1 Female](index/G81.jsonl) | 48 | 111 | 23 |
| 8.1M | [G8.1 Male](index/G81M.jsonl) | 26 | 111 | 1 |

计数按目标和来源记录统计。G8F 有 1,690 个不同的塑形内部名。G8.1F 包含此前在该目标回读过的 22 个 G8 形态。其余 G8 项未直接计为 G8.1 适用。

- [汇总](index/summary.json) 按代际、产品、部位和实测状态计数。[完整定义](index/channels.jsonl) 包含附件、投射、别名、修正和隐藏通道。通过 `--all` 查询当前代际只读定义。
- 选 `mesh_status=moved`，检查 `mode` 和 `flags`。优先普通 `delta`，再按需选 `linked`。标有 `HD` 或 `rig` 时，基础网格位移只覆盖效果的一部分。`rest` 使用中立骨骼缩放近似。
- `review` 在独立试调时未测到有效位移，检查 `gates`、姿势与父项。`duf_only` 只保证静态字段可写，不能据此承诺在当前 Blender 网格看到变化。`--verified` 专指历史 DAZ 原值回读。
- 使用精确 `name` 或完整 `url` 写入。显示标签用于检索。四组 G8F 重名项包括 SCLArmsLength 和三条 pCTRLKneesUp 系列，必须使用完整 URL。参数表会自动为重名项选用 URL。
- 人物从 A 到 B 可以对同代际独立原始通道使用 `a + (b - a) * t`。先查两端实际初值，分别选头部和身体的 t。不要重复叠加控制器及其驱动的子项。

## 离线资产

本分发版不包含受版权保护的 DAZ 官方基础网格、DSF 或第三方商业资产包。使用前请先在本地安装正版 DAZ Studio 及 Genesis 8 Female 资源库，再通过环境变量指定本地路径：已解压的内容库根目录设置 `G8_LIBRARIES`（多个根目录以系统路径分隔符连接），原始资产 ZIP 目录设置 `G8_PACKS`。每次读取会核对 SHA-256。

DUF 编辑器使用 Python 3.9+ 标准库。骨骼近似的预检使用 NumPy，Blender 内置 NumPy。Blender 可执行文件通过 `BLENDER`、PATH 或 Mac 的 /Applications/Blender.app 定位。日常操作不需要连接 Windows。移动本工具目录后，已保存工程的同步文本中需要对应更新工具路径。
