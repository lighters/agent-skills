# 纸上飞行 V7

给 Agent 一篇文章，让它为主题设计一条航线，把重要的因果关系做成纸雕动画。技能提供六套可运行的工程、镜头和物件代码、安静配乐、渲染及验收工具。命令行负责制作已经编排的分镜，无法直接把 Markdown 自动编成正片。

> 用 $paper-flight-video 把附件做成 3 分钟中文短片。开头给一个问题，让物件的运动解释关键数字，结尾回到这个问题。声音轻一点。给我横竖封面、发布文案和可改的工程。

## 安装

从仓库根目录运行 `python3 skills.py install paper-flight-video --to ~/.agents/skills`，或使用所在 Agent 的技能父目录。进入安装后的技能目录再装依赖。需要 Node.js 22+、Python 3.10+、NumPy、本机 Chrome 或 Chromium 及中文字体。推荐宋体和苹方，其他系统可装 Noto Serif CJK SC 和 Noto Sans CJK SC。首次 npm ci 会下载 FFmpeg。

```sh
cd ~/.agents/skills/paper-flight-video
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install numpy
export PYTHON="$PWD/.venv/bin/python"
# macOS 默认使用标准路径下的 Google Chrome。其他路径请指定
# export CHROME=/usr/bin/chromium
node --test tests/*.test.mjs
```

如果已有安装好 NumPy 的 Python，直接设置 PYTHON 为该解释器路径即可。渲染器按 PYTHON、技能目录内的 .venv、系统 python3 的顺序选择。

## 运行一部片

在技能目录运行。先选 16 秒造桥练习验证工具链。把第一行换成 `name=fde` 可重建 180 秒、八个地标的 FDE 正片。选择新的输出目录，已有工程直接从预览步骤继续，渲染会更新同名输出。

```sh
name=bridge
out="$(mktemp -d)"
base="$out/$name"
work="$base-src"
node scripts/init.mjs "$work" "$name"
node scripts/render_video.mjs --work-dir "$work" --mode preview
node scripts/render_covers.mjs --work-dir "$work"
node scripts/publish.mjs "$work" "$base-发布文案.md"
# 确认工程内 previews 与两张封面的实际画面后再继续
node scripts/render_video.mjs --work-dir "$work" --mode full --workers 2 --out "$base.mp4"
node scripts/verify.mjs "$work" "$base"
echo "$out"
```

输出包括 MP4、两张 PNG、带章节的发布文案和可编辑的 `-src` 目录。用浏览器打开工程的 `scene.html` 可看首帧，网址末尾加 `#8.5` 可看 8.5 秒处。播放用 MP4。工程可以脱离技能目录查看，再次编码需要这些脚本和依赖。

## 让故事发生在同一个世界

当文章讨论几个人的选择和共同后果，用 `name=world` 运行 [32 秒港湾练习](references/world.md)。进入雪景球，跟着居民的提灯看向海面，发现两道船灯之间的小艇。用 `scene.html#14` 看三船同框，`#19` 看小艇，再到 `#31` 比较首尾。下一篇按题目重新设计世界。

> 用 $paper-flight-video 把这篇文章拍成一镜到底的微缩世界。让我先认清人物和环境，再从一个人做的选择，看到另一个人承担的后果。

## 跟着问题进入一件物品

先按[核心物件与内部运镜](references/inside.md)选物件。用 `name=inside` 运行 30 秒怀表练习。三根针拉开距离，表盘转开，镜头追踪同一份改动怎样通过两道关口，回到表面看哪根针追了上来。这个示例把长片的方法缩成一个教学案例。进入、交接、回看都能用 `scene.html#秒数` 单独检查。

> 用 $paper-flight-video 改编这篇文章。选一件一看就知道问题出在哪儿的物件，带我进入内部看它怎样工作。最后回到开头，让我看出哪里变了。

## 让镜头走完全片

微缩世界、物件剖面和纸编共用[相机与交接方法](references/continuous.md)。要练习在同一平面移动，把上面的 `name` 设为 `continuous`。24 秒纸编练习演示如何让视线从一个交点移到下一行，最后看见整片平纹。初始化后运行 `node scripts/check_motion.mjs "$work"` 查找移动、缩放和旋转最快的时刻，或用下面的命令生成交互预览。按新主题重新设计交接和轨迹。

## 试看片头

选择 `name=ridge` 可制作 28 秒的探路样片，含 21 秒连续运镜和 7 秒正文示范。初始化后运行 `node scripts/intro_preview.mjs "$work" "$out/intro.html"`，用浏览器打开生成的单文件。滚动或自动播放，左右键分段，跳过直达第一条数据。交互预览静音，视频保留配乐。见[参考拆解、换题与验收](references/intro.md)。

## 创作新题

参考[分镜与设计](references/design-system.md)和[工程接口](references/production.md)。在自己的工程里改写示例，保留适合本期的物件。脚本会执行工程中的 JavaScript，请只渲染可信工程。

- [造桥练习](examples/bridge/map.js)演示两个落点、过渡和收束。桥梁构造为动画示意。
- [FDE 长片](examples/fde/map.js)演示多场景连续运镜、从航线变成折痕的结尾。内容改编自 Colin Jarvis 的 [What FDE means at OpenAI](https://openai.com/index/forward-deployed-engineering-means/)。模型、波形和评测条均为程序绘制的叙事示意。
