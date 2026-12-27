# 千禧少女 · Blender 单镜头角色动画

[Agent 教程](guide/README.md) · [48 个阶段](guide/01-阶段操作.md) · [222 条技术决策](guide/04-决策记录.md) · [工程下载](https://github.com/ruibin666/Ahuangs-skills/releases/tag/millennium-girl-v1.0.0)

本案例制作车厢内阅读、入睡、惊醒和回落的竖幅动画。只阅读教程时无需下载工程。Agent 可从 [阶段映射](meta/stage_map.json) 匹配 [工作流](guide/workflow.json)，结合 [场景清单](meta/scenes.json) 和 [对象数据](meta/inventory.json) 定位工程。映射中的工程路径以解压后的 `ShotLite/` 为根目录。

## 下载精简版

**常规使用只下载 [01-Shot-Lite.zip](https://github.com/ruibin666/Ahuangs-skills/releases/download/millennium-girl-v1.0.0/01-Shot-Lite.zip)**。主包包括可编辑的彩色主镜、声音工程、可还原的白模前奏、60 fps 成片与完整 Agent 教程。追溯 S03–S41 的中间版本时再下载历史包。两包合计 **980.62 MB**。下表使用十进制单位。

|下载文件|下载量|解压后|适用范围|
|---|---:|---:|---|
|[01-Shot-Lite.zip](https://github.com/ruibin666/Ahuangs-skills/releases/download/millennium-girl-v1.0.0/01-Shot-Lite.zip)|618.79 MB|865.15 MB|独立使用。S42 和 S44 直接打开，S46 按需还原|
|[02-History-Lite.zip](https://github.com/ruibin666/Ahuangs-skills/releases/download/millennium-girl-v1.0.0/02-History-Lite.zip)|361.83 MB|884.70 MB|依赖同版主包，增加 46 个历史工程|

## 工程接入

1. 解压得到 `ShotLite/`。如下载了历史包，将解压得到的 `ShotHistory/` 与其并列放置。请保留两个目录各自的内容。
2. Agent 从 `ShotLite/README.md` 和 `ShotLite/meta/stage_map.json` 进入。用 `ShotLite/guide/index.html` 检索 48 个阶段和 222 条脱敏技术决策。`ShotLite/工程索引.md` 列出全部 49 个工程的用途及还原命令。
3. 用 Blender 5.3.1 打开 `ShotLite/scenes/S42_Main.blend` 或 `ShotLite/scenes/S44_Audio.blend`。**修改前在同一目录另存新文件。** S42 保存还原其他阶段所需的公共数据。
4. 在 `ShotLite/` 内按需运行以下命令。需要带 `lzma` 的 Python 3.9 或更新版本，Windows 可使用 `py -3`。还原命令按编号生成普通 `.blend` 文件，保留外部音频引用，拒绝覆盖已修改的同名文件。

```sh
python3 verify.py
python3 guide/check.py
python3 restore.py --list
python3 restore.py S46
```

安装历史包后，例如对照两次衣物解算，运行 `python3 restore.py S12 S15`。用 `python3 restore.py --check-all` 验证所有已安装工程，不会批量写出文件。只装主包应通过 3 个，加装历史包应通过 49 个。每个新还原工程最多约 725 MB，所有工程全部展开约 17.82 GB。

## 精简范围

- 主镜直接保存完整 Blender 数据。白模和历史工程按数据块复用相同内容，部分连续数组使用无损差分。两段视频、13 份 WAV 和教程与完整版逐文件一致。
- 省去外置布料交换文件与试穿缓存、三组多层 EXR 和 PNG 对照样本、192 帧精修 PNG、独立混音和中间视频。完整后期复算和外部布料研究仍需完整版。场景内的贴图、几何、毛发、动画和服装形态键均保留。
- [SHA256SUMS](SHA256SUMS) 记录两个 ZIP 的校验值。[核验记录](verification.json) 记录逐场景的复开和抽帧结果。校验覆盖实际分发内容，未重新渲染或解算全部帧。
- 分发副本沿用脱敏工程，保留第三方资源标识和原有来源标记。可提取源资产的再分发许可尚未核验。
