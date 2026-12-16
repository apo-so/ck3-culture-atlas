# CK3 文化图鉴

查一项传统要满足什么条件，换一种文化能多拿多少收益，或者一项地域革新还差多少伯爵领。

| 下载 v0.1.2 | 大小 | 适合 |
| --- | ---: | --- |
| **[轻量版 HTML](https://github.com/apo-so/ck3-culture-atlas/releases/download/v0.1.2/CK3-Culture-Atlas.html)** | 3.16 MiB | 日常查阅，图片经过压缩 |
| [完整版 HTML](https://github.com/apo-so/ck3-culture-atlas/releases/download/v0.1.2/CK3-Culture-Atlas-full.html) | 15.83 MiB | 保留较高画质，便于检查内嵌数据 |
| [工程源码 ZIP](https://github.com/apo-so/ck3-culture-atlas/archive/refs/tags/v0.1.2.zip) | | 修改界面、重建双版、从本机游戏更新数据 |

下载任意一份 HTML，双击后用近期版本的 Edge 或 Chrome 打开。两版的条目、条件、悬浮提示与试算功能相同，均可断网使用，无需安装模组或启动游戏。两版都不含实机截图。

[发行页](https://github.com/apo-so/ck3-culture-atlas/releases/tag/v0.1.2) · [文件校验值](https://github.com/apo-so/ck3-culture-atlas/releases/download/v0.1.2/SHA256SUMS.txt) · [构建清单](https://github.com/apo-so/ck3-culture-atlas/releases/download/v0.1.2/build-manifest.json) · [保留的 v0.1.0](https://github.com/apo-so/ck3-culture-atlas/releases/tag/v0.1.0)

收录 255 种文化、163 项文化支柱、208 项传统和 134 项革新。支持按开局年份查阅，试选传统、对照文化和反查效果。

## v0.1.2 更新内容

建筑供货从 1,230 条增至 1,250 条。娱乐区划 I–IV 新增橄榄油、茶叶、水果、蜂蜜和奶酪五类需求，按文化参数分开触发。占文化和越文化的三个开局均补入「象兵」革新。

## 可以这样查

- 在「法兰克」传承下试算橄榄油。同样供给 1 份，娱乐区划 I 用 10 单位，民众好感 +1。庄园宅邸区 I 用 5 单位，每月农业税 +0.1。
- **丘陵居民**　至少一个本文化伯爵领含丘陵地形，和丘陵伯爵领占比不足 30% 触发加价，是两个不同的判断。勾选加价后可再调整探索文化折扣，查看确立花费。
- **部落公国**　当地本文化伯爵领填 20，地区总数填 400，本文化总数填 50。地区占比只有 5%，文化占比已达 40%，可以通过地域门槛。
- **阿拉伯传承**　在建筑供货中选择曼荼罗寺庙群 IV。投入 20 单位熏香可得民众好感 +4。改动份数可直接看到用量和效果。

## 资料范围

适用《十字军之王 III》简体中文原版 **1.21.2 Florin（Build 27406151）**。图鉴不读取或修改存档。文化采用、确立费用与开放研究的条件分别判断。期初历史没有列出某项革新时，仍可能通过事件或其他途径得到。没有写明供货重复次数的条目按单份试算。

## 接手开发

解压工程源码，在仓库根目录运行 `python build.py`，Windows 用户也可以双击 `build.cmd`。`dist/` 内会生成两份 HTML、构建清单和 SHA-256 校验值。使用仓库自带的数据重建只需要 Python 3.10 或更高版本。

- [工程结构、构建、压缩与回归测试](BUILDING.md)
- [读取本机游戏、检查差异和升级数据](DATA-UPDATES.md)

[查看上一版 v0.1.1](https://github.com/apo-so/ck3-culture-atlas/releases/tag/v0.1.1)

[反馈问题](https://github.com/apo-so/ck3-culture-atlas/issues)时，请附上条目名称、游戏版本、所选条件以及实际与预期的差异。请勿附带隐私信息或完整存档。

## 相关图鉴

[特质图鉴](https://github.com/apo-so/ck3-trait-atlas) · [宗教与信仰图鉴](https://github.com/apo-so/ck3-faith-atlas) · [领地工作台 · 区划与建筑](https://github.com/apo-so/ck3-domain-workbench)

本项目为非官方玩家工具。游戏名称、图像和相关文本的权利归相应权利人所有。
