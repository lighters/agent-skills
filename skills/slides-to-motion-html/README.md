# Slides to Motion HTML

一份 PPTX 或 PDF 即可开始。保留页序和原稿对照，生成能直接用浏览器打开的单文件 HTML。可做逐页动效，也可以重排选定页面。输入大纲、从零制作周报或编辑 PowerPoint 母版不属于这个技能的用途。

## 用 Agent

> 用 $slides-to-motion-html 把附件做成离线动态 HTML。保留每页全部信息，重排封面，流程按原箭头讲解，表格可以局部放大。

只需提供源稿。Agent 负责生成计划、核对差异和检查放映画面。普通转换可直接运行命令行。

## 命令行

使用 Python 3.10+。进入本技能目录，在独立环境中安装依赖。示例用 POSIX shell，Windows 可用 `.venv\Scripts\python.exe` 代替 `.venv/bin/python`。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r scripts/requirements.txt
.venv/bin/python scripts/convert.py "/path/to/deck.pdf"
.venv/bin/python scripts/verify.py "/path/to/deck.pdf" "/path/to/deck.motion.html"
```

同目录产生 `deck.motion.html` 和 `deck.motion.audit.json`。后者用于本地核对，放映时只需 HTML。原目录只读时，添加 `-o "/writable/demo.html"` 并用该路径验证。已有输出默认保留，换名或确认后用 `--force`。

- PDF 直接渲染。PPTX 另需 LibreOffice，确保能运行 `soffice`，或把环境变量 `SOFFICE` 设为可执行文件完整路径。缺字体、带宏、外部依赖或复杂动画时，请检查原稿，必要时使用原软件导出的全页 PDF。
- `--inspect 空目录` 生成逐页图与 `paragraphs.json`。PPTX 按段落、PDF 按提取行编号。根据原文编号编写 [重排计划](examples/plan.json)，用 `--plan plan.json` 生成新文件。示例针对第一页恰有三段文字的稿件。不同原稿需要替换编号和位置。详见 [编排规范](references/motion.md)。
- `--omit-notes` 可显式去掉备注。默认 HTML **会携带演讲备注、原图、原文、隐藏页和链接**。跳过放映或视觉遮盖不能脱敏。外发前检查 HTML、核对文件和临时预览。
- `verify.py` 核验输入输出哈希、页序、原文、备注与渲染底图。请阅读全部警告。底图来自转换器，字体和交互效果需对照原软件。复杂图表按静态画面保留，原有宏、音视频和动画不会在 HTML 中执行。
- 可选的 `node scripts/browser-check.cjs demo.html empty-directory` 使用 Playwright 和 Chromium 逐页离线检查。已有 Chrome 时可设 `CHROME_CHANNEL=chrome`。播放无需安装 Node。

## 放映

左右键翻页，F 全屏，G 总览，O 原稿对照，D 分区聚焦，Esc 返回，Z 放大，M 切换动效，R 重播。T 和 P 会在当前屏幕显示原文与备注，投屏时观众也能看到。
