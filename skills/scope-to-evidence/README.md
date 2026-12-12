# Scope to Evidence：需求与实现对照审查

面向产品、交付、研发与验收协作，把需求／方案与代码、测试、部署和验收证据逐项对齐。无需额外 Python 依赖或固定办公平台。

## 先试一条需求

将本目录安装到所用 Agent 的 skills 目录，或让 Agent 读取本目录 `SKILL.md`。

在当前项目中安装后，可用随附的合成材料试跑，无需外部服务或业务数据。

> 使用 scope-to-evidence。以技能目录下 examples/case/requirements.md 为基线，只审 R1。只读检查 examples/case/source/export.py，不运行项目。直接在对话给出一行矩阵和一个验证步骤。

预期结果是 R1 有源码支持，运行、部署与验收都未验证。每个判断应能定位到文件和具体行。可与[示例报告](examples/review-report.md)的 R1 对照。

## 审查自己的项目

提供需求原文、条目编号或文档位置，再附能取得的代码、测试结果或交付记录。指定版本、审查范围和交付形式，可以减少来回确认。

> 使用 scope-to-evidence，对照 docs/requirements.md 审查当前仓库的导出能力。只读检查，不修改实现。输出需求证据矩阵，区分源码支持、真实运行、部署和验收，把报告保存到 docs/reviews/export-review.md。

仅有文档时也可使用。

> 对照附件中的已批准方案和测试报告，核对验收条款 3–5。标出哪些条件有测试结果、哪些仅有计划、哪些需要补证。只在对话输出，不写文件。

复杂 Word／PDF 等材料由环境已有的读取能力解析，本 skill 不提供格式转换器。若某页无法读取，可补充该页截图或粘贴原文并注明页码。

## 交付

- 可定位到原始需求与证据的矩阵。
- 已实现／部分实现／缺失／无法验证的明确判断。
- 来源冲突、验证边界和下一步通过条件。

主流程见 [SKILL.md](SKILL.md)，示例见 [examples/review-report.md](examples/review-report.md)，行为评测方法见 [evals/README.md](evals/README.md)。本 skill 不自动修代码、提交、发布或代替客户验收。
