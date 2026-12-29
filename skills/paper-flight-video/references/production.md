# 工程接口与验收

## 工程结构

从技能目录按 [README](../README.md) 初始化到独立目录。多角色与共同处境用 [world](world.md)，随主体进入内部用 [inside](inside.md)，其他连续空间用 [continuous](continuous.md)。用短片 bridge 快速验证工具链。fde 是完整参考。连续开场和离线滚动预览见 [ridge](intro.md)。每个工程由公共模板与一套示例文件组成，复制后可直接编辑。

| 文件 | 职责 | 换题时要改 |
| --- | --- | --- |
| [paper.js](../templates/paper.js)、[frame.js](../templates/frame.js) | 纸面绘制工具与 window.seekTo(t) | 色板、需要的字体、最终合成顺序 |
| [models.js](../examples/bridge/models.js) | 物件局部时间，单位秒 | 每件物品的初态、机械约束、完成状态和动作持续时间 |
| [map.js](../examples/bridge/map.js)、[camera.js](../templates/camera.js) | 世界坐标、关键帧、纸飞机和尾迹 | 布局 P、进入时间 starts、镜头与全景揭示 |
| [hud.js](../examples/fde/hud.js)、[labels.js](../templates/labels.js) | 独立的屏幕文字 | 语句、主次、停留时长、来源、页眉、页脚 |
| [timeline.js](../examples/fde/timeline.js) | 总长、章节和音效 | 按实际换场更新，和镜头、字幕同步 |
| [identity.js](../examples/bridge/identity.js) | 两张封面及长片角标共用的署名 | 换成指定署名，留空字符串可去掉 |
| [poster.js](../examples/fde/poster.js) | 两张封面的文字和主物件 | 选动作最好辨认的一帧，横竖分别构图 |
| [copy.json](../examples/bridge/copy.json) | 发布文案原料 | 3 个各不超过 16 字的标题、带来源的简介、1–5 个不带井号的标签 |

在 scene.html 中按依赖顺序用普通 script 加载本地 JS。额外物件也这样引入。封面调用的物件要同时在两张封面 HTML 中加载。保留工程内的 package.json 使 Node 能识别 timeline.js 导出。不要把私人路径、依赖目录和缓存放进源包。

## 按秒调度

1. [world](../examples/world/map.js)、[inside](../examples/inside/map.js) 和 [continuous](../examples/continuous/map.js) 各自在 map.js 中用 [motion.js](../templates/motion.js) 定义连续轨迹，按[连续运镜](continuous.md)调度。bridge 和 fde 用 P 存地标中心，从零起编号。starts 每处一个进入时刻，再加一个结束或拉远时刻。viewpoint(秒, 地标编号, 屏幕中心横坐标, 纵坐标, 缩放, 弧度) 返回相机关键帧。例如 viewpoint(5,0,960,551,1.13,.01) 在第 5 秒把第一处地标放到画面中央。关键帧时间严格递增，首尾覆盖整片。bridge 和 fde 的地标模型使用 t 减去地标开始时间。world 的各处居民与船只、inside 的表面和内部共用绝对时间，切换章节时不重置。
2. world、inside、continuous 和 ridge 用 flightStory 的 at 和 read 区分进场与停留。bridge 和 fde 用 label(t,beat) 安排文字。左右分栏的 beat 为 [开始,结束,侧别,首行,次行,解释,主字号,大数字字号,强调色]，侧别 0 左、1 右，大数字字号为零时沿用主字号，强调色可选 green。侧别 2 用 [开始,结束,2,上标题,下解释]。主次行错开，解释约在 2.2 秒时完全出现。避免在落字前切走。
3. 所有帧由绝对秒数、固定种子和局部函数决定，禁止逐帧累加速度或临时取随机数。使用旧版飞机时，尾流取 14 个相隔 0.048 秒的历史姿态。测试跳到同一秒两次，画面应相同。分块首帧不能依赖前一个进程的状态。
4. timeline.js 导出 FPS、TOTAL_DURATION、TOTAL_FRAMES、SCENES、CHAPTERS 和 buildAudioTimeline。分镜和章节各自连续覆盖全片。章节从整秒开始。修改片长要同步模型、镜头、字幕与预览采样。改 FDE 地标数量时还要重画 folds 和 flyout 的顶点、连线、冻结姿态、进度条和编号。需要不同结构时从短例重排更快。

## 安静的声音

[V7 合成器](../scripts/generate_audio.py)按绝对相位叠加长音，约 18 秒换一次和声，交叠 6 秒。开场约 3 秒淡入，结尾约 6 秒退到静音。三幕通过高音比例和空间变化来区分。不要逐帧逐字配声。

- duration 为全片秒数，acts 是两个介于 0 和 1 的递增分界比例。其他事件用秒。transitions 是气流中心，whooshes 是其中的大转场子集，folds 是轻柔纸声，chimes 为 [秒数,频率] 对。空事件传空数组。
- 默认音轨由脚本生成，键入、铃声、齿轮动作仅保留视觉。FDE 实测约 −24.8 LUFS，是无旁白参考值。逐段试听，尤其注意安静处是否突然冒出一声。旁白版需另做混音。
- 脚本会按合成器和时间表的哈希更新 audio.wav。只在独立工程使用，手工配乐另存并单独混流。需要重新合成时加 --force-audio。Python 环境由 PYTHON 指定，浏览器由 CHROME 或 --chrome 指定。

## 出片检查

- preview-shots.json 各项提供唯一的 PNG 文件名 name 与秒数 t，范围为 0 到片尾前。细查扇形指针、数字出现、纸页最高点、换场尾迹、拉远边缘和折面交接。检查 0 秒也有内容。可用 --shots 指向一组临时采样，或 --mode bench 对渲染耗时做小规模估计。
- 逐张看两版封面。渲染器能拦截标题溢出和部分裁切问题，但不能判断主物件是否被截。缩图后确认只剩一个主视觉和两行完整标题。
- publish.mjs 用 CHAPTERS 生成时间戳，自动在简介末尾和话题段落重复同一组标签。保留纯文本，来源用裸链接。核对近似数、范围、百分比与百分点。
- verify.mjs 对交付 MP4 完整解码，核对帧数、编码、尺寸、MP4 章节、发布文案与封面尺寸，输出综合响度和黑场、冻结提示。静止阅读帧需人工区分。检查分块交接时刻，特别是两进程时的片长中点。失败先修对应工程文件，重跑受影响的输出，再检查整套文件。
