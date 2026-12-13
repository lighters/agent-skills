# 示例：导出能力审查

这是合成示例，不是任何客户项目的实际验收。基线为 [requirements.md](case/requirements.md) 中确认的 R1–R4；源码范围为完整的示例 [export.py](case/source/export.py)，未执行真实服务调用。

| ID | 实现判断 | 证据与解释 | 运行验证 | 部署／验收 | 下一步 |
| --- | --- | --- | --- | --- | --- |
| [R1](case/requirements.md#L3) | 已实现（仅源码检查） | [E1](case/source/export.py#L6-L11) 使用 csv.writer 写入指定表头与用户行，并编码为 UTF-8 | 未执行 | 均未验证 | 用含中文、逗号和换行的样本回读 UTF-8 CSV，核对表头与各字段逐项一致 |
| [R2](case/requirements.md#L4) | 缺失 | [E1](case/source/export.py#L6-L11) 直接写入字段原值，[E2](case/source/export.py#L14-L19) 从取数到调用导出也未处理前缀 | 未执行，仅源码判断 | 均未验证 | 验证四种指定前缀均补单引号，普通值保持不变 |
| [R3](case/requirements.md#L5) | 缺失 | [E2](case/source/export.py#L14-L19) 中 export_directory 调用 directory_users，后者仅返回内嵌 Demo 行，无真实服务路径 | 真实集成未验证 | 均未验证 | 在已授权环境用可核对的目录记录比对导出结果并覆盖错误路径 |
| [R4](case/requirements.md#L6) | 无法验证 | [E3](case/delivery-notes.md#L3-L5) 只有无版本的演示声明，没有部署或客户验收记录 | 演示声明不可作为本次实测 | 部署未知；验收未知 | 获取目标环境的版本回执及对应范围的验收记录，分别核对版本与日期 |

源码实现不能证明生产部署。缺少部署记录时保留未知。[未批准的路线图](case/delivery-notes.md#L7-L9)未改变[已确认范围](case/requirements.md#L8)，R2 仍需检查，XLSX 不计入缺口。

本示例为精简格式。正式交付应记录实际审查日期、revision／工作区状态及已核实的行号；不从这个示例复制虚构的运行结果。
