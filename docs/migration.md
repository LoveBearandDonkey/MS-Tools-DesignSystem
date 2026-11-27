# InsightChat 迁移记录

InsightChat 的《主题表.md》原先汇总颜色、组件规范和界面经验。迁移以工作区中的完整文档为准，包含当时尚未提交的文档更新。此仓库提供共享设计资产，宿主可以固定版本并独立升级。

旧仓库已提交的《主题表.md》可核对基础色、派生色、分割线及图标换色。界面文案和字体的迁移对应关系记录在下表，当前规则以本仓库的规范为准。

| 原表内容 | 新位置 |
| --- | --- |
| 三套主题、基础色、透明档、语义色、分隔线和边框 | [主题配置](../themes/manifest.json)、[主题 CSS](../themes/index.css)、[语义色规范](../principles/semantic-tokens.md) |
| 代码字体、图标与界面文案 | [字体](../principles/typography.md)、[图标](../principles/icons.md)、[界面文案](../principles/interface-copy.md) |
| 主窗口和弹窗背板、滚动条 | [窗口背板](../components/shell/spec.md)、[滚动条](../components/scrollbars/spec.md) |
| 次要按钮、危险按钮、文档卡片、智能炫彩边框 | [按钮](../components/buttons/spec.md)、[文档卡片](../components/document-card/spec.md)、[智慧能力修饰卡片](../components/capability-card/spec.md) |
| 助手输入框、问题气泡、欢迎引导、品牌标签与目录单选 | [智能对话输入框](../components/composer/spec.md)、[问题气泡](../components/question-bubble/spec.md)、[引导卡](../components/guide-card/spec.md)、[标签](../components/tags/spec.md)、[Radio 单选框](../components/selection/spec.md) |
| 时间线、图表与内存色板 | [色板规范](../components/palettes/spec.md)、[色板样式](../themes/palettes.css)、[内存图迁移基线](memory-palette-baseline.md) |

## 依赖边界

- InsightChat 的运行时 token 和行为来自自己的 `app/chat.css`、`app/timeline-swim.css`、`app/memory-viz/host.css`、滚动条脚本及 `demo/agent-themes.css`。Demo 的内嵌两页仍经由原有生成和指纹校验流程交付。
- MindSpeed 的 Constraint Lens 原型和 Profiler 实验台有指向旧主题表的文档或注释。旧路径保留迁移索引；它们的运行时继续从自己的文件取样式。
- 历史实现链接用于理解设计来源。本仓库的 npm 包和静态预览仅从本仓库取 CSS、示例和模块。

## 兼容映射

| 主题 | 旧 `data-theme` | 旧 `data-brand` | 共享主题 `data-ms-theme` |
| --- | --- | --- | --- |
| 计算（默认） | `light` | `calc` | `calc` |
| 新无限 | `light` | 缺省 | `infinite` |
| 追光 | `dark` | 缺省 | `chase` |

旧的主题顺序为计算、新无限、追光。计算和新无限使用太阳图标，追光使用月亮图标。预览链接接受 `?theme=calc|infinite|chase`，并将旧值 `light` 和 `dark` 映射至计算与追光。

共享组件使用 `.msds-*` 类名；宿主旧选择器记录在相应组件规范中。可交互文字额外使用可读性更高的文字 token，主题原始品牌色和危险色仍用于描边、色板与派生配方。
