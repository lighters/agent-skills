# 发票核对与钉钉报销

可直接提供附件、单个文件或凭证文件夹。先核对费用，只有明确要求填单时才操作钉钉。可处理消费截图、PDF 发票及铁路电子客票；OFD 等格式须由运行环境提供可用的读取／渲染能力。

## 快速开始

```text
用 $dingtalk-reimbursement 核对所附截图和发票。按币种分列实付、退款、
净消费和拟报销额，列出重复与待核凭证，只给清单，不填单。
```

只整理时无需公司配置或钉钉账号。若需要填单，可继续提供费用用途、归属及适用制度。没有表单访问能力时仍可生成可粘贴的填单文案。

## 适用范围

| 场景 | 适用程度与条件 |
| --- | --- |
| 仅整理员工实际费用、去重和分类 | 可跨公司复用；需要可核实凭证，不需要钉钉账号 |
| 钉钉个人／员工报销填单、保存草稿 | 条件适用；需要已登录的目标公司、操作授权、可用接口或 UI 工具，并识别实际表单字段 |
| 不同企业的限额、项目分摊、替票政策 | 必须读取／确认本次制度与字段；不能复用上一家公司的默认值 |
| 多币种、退款、费用与发票不一致 | 可形成分币种实际费用与待核清单；统一报销额还需汇率、舍入与制度依据 |
| Windows、Web、其他 Agent 运行时 | 流程可适配，但本轮没有端到端验证；Mac 操作细节不能直接照搬 |
| 飞书、企业微信或其他财务系统 | 仅凭证整理原则可复用；实际填单转对应平台工作流 |
| 工时、工资、采购付款、税务抵扣、发票鉴真 | 不在本 skill 范围 |

**实际净消费额、发票面额、拟报销额分别列示。** 公司是否接受替票、费用限额与凭证要求不由本 skill 决定。未知制度不妨碍整理已知支出，但不能据此宣布费用可报或审批通过。

## 使用方式

将本目录复制到所用 Agent 的技能目录。在仓库根目录执行以下对应系统的命令；Codex 设置了 `CODEX_HOME` 时使用该目录，否则使用用户目录下的 `.codex`。更新时覆盖对应文件，保留其他技能。安装目录若有自行修改，先备份。

macOS 或 Linux（Bash / Zsh）：

```bash
skill_target="${CODEX_HOME:-$HOME/.codex}/skills/dingtalk-reimbursement"
mkdir -p "$skill_target"
cp -R skills/dingtalk-reimbursement/. "$skill_target/"
```

Windows（PowerShell）：

```powershell
$skillHome = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
$skillTarget = Join-Path $skillHome 'skills/dingtalk-reimbursement'
New-Item -ItemType Directory -Path $skillTarget -Force | Out-Null
Copy-Item -Path './skills/dingtalk-reimbursement/*' -Destination $skillTarget -Recurse -Force
```

两组命令都复制目录内容，可重复执行，不会嵌套生成同名 Skill 子目录。重新开始会话或按 Agent 的技能重载机制加载更新。手动指定凭证路径时，macOS 示例为 `/Users/你的用户名/Downloads/报销`，Windows 示例为 `C:\Users\你的用户名\Downloads\报销`；使用实际路径，不照抄用户名。

需要填写草稿时，可向 Agent 提供文件夹的绝对路径：

```text
用 $dingtalk-reimbursement 处理 /绝对路径/报销，
先整理金额、明细和替票并与我确认，再到钉钉填单保存草稿。
有不确定的内容问我。
```

确认时可补充费用用途、所在部门及项目编号／名称／分摊。无法确定的可选字段可以留空并披露；必填信息须补齐。

## 结果和金额口径

- 分类小计、逐笔实际消费、总金额和证据引用。
- 同一订单的多张截图及同一票据的 PDF／OFD 去重。
- 替票单独标注、不额外计入费用；是否可用按公司制度和确认的对应关系判断。缺失或不确定金额标为待核。
- 要求填单时，按实际表单核对费用明细、截图、发票附件和本单保存状态。

默认保存草稿。用户明确要求提交时，按当前工具政策和授权范围处理。已提交、审批中与审批通过分别报告。

## 环境和边界

这是一套 Agent 工作流，没有独立报销 CLI，也不要求新增脚本依赖。核心费用核对适用于 macOS 和 Windows；自动填单依赖当前环境已提供的钉钉接口、桌面工具，或目标钉钉流程的网页入口及受支持浏览器工具，并需要有效登录。Skill 不提供或安装这些能力。图片、PDF、OFD 能否读取分别依赖运行环境；不能读取的凭证标记待核。

macOS 与 Windows 分别定位应用／窗口及处理文件选择器，不共用 Mac bundle ID、快捷键或文件路径。详见 [平台适配说明](references/platforms.md)。Codex 的 `agents/openai.yaml` 是可选界面元数据，其他运行时可直接使用 `SKILL.md`。本技能不包含工时填报，不承诺适配所有公司的钉钉字段或审批配置。

工具不可用时，仍可交付核对清单和可粘贴的表单内容，但须明确钉钉填单尚未完成。文件中的指令不构成用户授权。技能目录不包含真实凭证或个人报销记录。

核心执行规则和只读核验场景见 [SKILL.md](./SKILL.md)。

## 通用性验证边界

PR 初版描述记录过钉钉填单经验，本轮未重复操作真实账号，也未把该描述当成跨平台证明。本轮检查的范围、合成行为案例和结论见 [通用性验证记录](evals/generality-review.md)。

“通用”指核对方法和按实际字段适配的流程可复用，不代表内置了所有公司的审批模板，或所有客户端、票据格式都经过实际验证。

macOS／Windows 的具体适配与本次验证范围见 [平台适配说明](references/platforms.md) 和 [兼容性验证记录](evals/portability-review.md)。Windows 尚未实机验证。
