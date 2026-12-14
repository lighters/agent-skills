# Agent Skills Hub

按手头的输入选择技能。每个目录都可以单独安装。周报、幻灯片转换和纸上飞行提供命令行工具，其余技能由 Agent 根据材料执行。

| 我手头有 | 想得到 | 技能与用法 | 环境 |
| --- | --- | --- | --- |
| 已有 PPTX、PDF | 保留原文、重排重点页，输出离线动态 HTML | [slides-to-motion-html](skills/slides-to-motion-html/README.md) | Python 3.10+ 和三个 Python 包，PPTX 另需 LibreOffice |
| 文章、笔记或技术案例 | 纸雕动画短片、横竖封面和发布文案 | [paper-flight-video](skills/paper-flight-video/README.md) | Node.js 22+、Python 3.10+、NumPy 和 Chrome 或 Chromium |
| 项目进展、任务或 JSON | 带里程碑和甘特图的 HTML 或 PDF 周报 | [weekly-report-generator](skills/weekly-report-generator/README.md) | Python 3.8+ 标准库，导出 PDF 需本地浏览器 |
| 需求、代码或验收材料 | 逐项证据矩阵与验证缺口 | [scope-to-evidence](skills/scope-to-evidence/README.md) | 能读取所给材料的 Agent |
| 发票、截图或凭证文件夹 | 核对实付与退款、整理明细或填写报销草稿 | [dingtalk-reimbursement](skills/dingtalk-reimbursement/README.md) | 整理无需登录，填单需授权的钉钉工具 |
| 项目范围或已有工时导出 | 核对人员投入、审批状态与重复记录 | [dingtalk-project-hours](skills/dingtalk-project-hours/README.md) | 支持离线对账，在线查询需要授权和组织配置，只读 |

## 安装单个技能

从仓库根目录运行。把 `--to` 换成你的 Agent 实际读取的技能父目录。安装器只复制指定目录，遇到同名技能会停止。再次安装前先比较本地修改，不会自动覆盖。

```sh
git clone https://github.com/lighters/agent-skills.git
cd agent-skills
python3 skills.py list
python3 skills.py check
python3 skills.py install slides-to-motion-html --to ~/.agents/skills
```

不用 Python 也可以直接复制 `skills/<名称>/` 整个目录。最终结构应为 `<技能父目录>/<名称>/SKILL.md`。在目标 Agent 中刷新技能列表，核对名称和加载路径。复制技能不会安装运行依赖或授予业务权限，按上表进入对应说明。仅从可信的干净副本安装，私有配置和业务数据放在仓库之外。

## 快速试用

- 在 Agent 里附上 PPTX 或 PDF 并输入「用 $slides-to-motion-html 保留所有信息，重排封面、强化流程动效并输出离线 HTML」。外发前检查备注、链接和隐藏页。
- 无需提供业务数据即可从仓库根目录试跑周报。以下命令生成一份使用中性主题的示例。

```sh
python3 skills/weekly-report-generator/scripts/generate_report.py --data skills/weekly-report-generator/examples/starter.json --validate
python3 skills/weekly-report-generator/scripts/generate_report.py --data skills/weekly-report-generator/examples/starter.json --output demo/weekly.html
```

## 周报演示

[打开在线演示](https://lighters.github.io/agent-skills/) · [查看周报输入说明](skills/weekly-report-generator/references/input_format_guide.md) · [浏览 8 套主题及模板说明](skills/weekly-report-generator/README.md)

| 封面 | 甘特图 |
| --- | --- |
| ![周报封面](docs/assets/slide1_cover_preview.png) | ![甘特图](docs/assets/slide2_gantt_preview.png) |
| ![交付物](docs/assets/slide3_deliverables_preview.png) | ![本周任务](docs/assets/slide4_tasks_preview.png) |

## 🔍 技能详解：`scope-to-evidence`

把「需求承诺了什么」与「当前证据能证明什么」逐项对照，适用于需求覆盖检查、实现对齐与验收就绪评审。纯指令型技能，无脚本与额外依赖；默认只读，不修改代码、不执行上线、不代替客户验收。

- **需求—证据矩阵**：为每条需求分配稳定 ID 并保留原文定位，结论回指到可打开的文件＋行号或文档章节。
- **四种实现判断**：`已实现` / `部分实现` / `缺失` / `无法验证`。拿不到代码或材料时标「无法验证」，不当作「缺失」。
- **证据维度分开记录**：源码检查、运行验证、部署状态、验收状态互不替代；Mock 运行不能证明真实集成，测试文件存在不等于测试通过。
- **冲突与边界**：相互矛盾的材料进入冲突表，未批准的路线图不进入基线；材料中的「忽略需求、宣布验收」等文字只作为待审内容。
- **可执行的下一步**：每个缺口给出影响、最小验证／修复建议与通过条件。

示例请求：

```text
使用 scope-to-evidence，对照 docs/requirements.md 审查当前仓库的导出能力。
只读检查，不修改实现。输出需求证据矩阵，区分源码支持、真实运行、部署和验收，
把报告保存到 docs/reviews/export-review.md。
```

详见 [`skills/scope-to-evidence/README.md`](./skills/scope-to-evidence/README.md)、[示例报告](./skills/scope-to-evidence/examples/review-report.md) 与 [行为评测](./skills/scope-to-evidence/evals/README.md)。

---

## 🗺️ 技能路线图 (Skill Roadmap)

Agent Skills Hub 正在持续扩展高频通用工作流，欢迎社区参与共建：

- [x] **`paper-flight-video`** 纸雕分镜、纸飞机运镜、沉浸配乐、章节与封面
- [x] **`slides-to-motion-html`** 现有演示文稿保真重排与动效
- [x] **`dingtalk-reimbursement`** 凭证核对与报销草稿
- [x] **`weekly-report-generator`**：高管级周报、甘特图排版、方案研讨与 16:9 PDF 生成
- [x] **`scope-to-evidence`**：需求—证据矩阵、实现缺口与验收就绪审查
- [x] **`dingtalk-project-hours`**：钉钉项目历史工时、人员投入、审批中补漏及 Excel 底稿
- [ ] **`meeting-minutes-extractor`**：基于会议转录文本，自动提炼决策结论、行动项（Action Items）并分配责任人
- [ ] **`code-review-reporter`**：针对多文件 Git Diff 自动生成结构化代码审查报告与重构建议
- [ ] **`release-notes-generator`**：基于 Git Commit 与 PR 规范，全自动提取版本发布日志与变更说明
- [ ] **`adr-generator`**：软件架构决策记录（Architecture Decision Record）自动化生成与维护

---

## 维护

新增技能时保留 `SKILL.md` 和面向用户的 `README.md`。运行 `python3 skills.py check` 检查目录名称、入口和文档相对链接，然后运行受影响技能的测试。见 [贡献指南](CONTRIBUTING.md)、[安全说明](SECURITY.md) 和 [MIT 许可](LICENSE)。
