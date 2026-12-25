# 在项目里使用组件库

将 `.agents/skills/ms-tools-design-system/` 复制到目标项目的 `.agents/skills/`，打开目标项目后可用 `$ms-tools-design-system` 调用接入流程。也可以直接按下文操作。

## 获取固定版本

有打包工具的项目可在设计系统仓库执行 `npm run build` 和 `npm pack`，将生成的 `ms-tools-design-system-<version>.tgz` 作为固定依赖安装。如需工作台模式，按其规范按需加载模式 CSS 和模块。包导出 `ms-tools-design-system/styles.css`、`ms-tools-design-system/themes.css`、`ms-tools-design-system/components.css`、`ms-tools-design-system/scrollbars` 和 `ms-tools-design-system/palettes`。

静态项目可从同一个 Git 提交取 `styles.css`、`themes/` 和 `components/`，保持相对目录结构。发布时带上入口引用的 CSS 和实际使用的 JS。主题只查找本机字体，无需随页面复制字体文件。

## 选择模式还是组件

需要目录、运行记录和详情联动时，先看 [调优工作台](../patterns/tuning-workbench/spec.md)。其 `pattern.json` 描述组件依赖、状态和公开 API。单个控件或卡片可直接查对应的 `component.json`，核对结构要求、宿主职责和状态，再看示例。

在计算浅色的页面容器上设置 `background: var(--page-bg)`。窗口、设置弹窗和其他主题的页面容器默认使用 `background: var(--surface-1)`。用户明确指定渐变或磨砂背板时，使用[窗口与设置背板](../components/shell/spec.md)。表单单选优先使用[卡片选择](../components/choice-card/spec.md)。

工作台的导航、详情和设置区按[面板规范](../principles/panels.md)组织。使用 `.msds-panel` 接入默认样式，使用 `.msds-panel--borderless` 取消外侧边框。

## 新项目

1. 从页面入口加载共享样式，在根元素或应用容器上设置 `data-ms-theme="calc"`。如需主题切换，写入 `calc`、`calc-dark`、`infinite`、`chase` 中的一个值。
2. 从[组件目录](../components/)中选择对应的 `example.html` 和 `spec.md`。接入宿主自己的事件处理和数据源，保留原生表单、链接和按钮语义。示例中无 `msds-` 前缀的类供预览排版使用，可由应用提供布局。
3. 在四套主题和窄屏宽度下检查文字、键盘焦点、禁用态和动态效果。使用滚动组件时也检查键盘滚动和溢出。
4. 记录使用的包版本或 Git 提交。新控件应从语义 token 派生状态，组件专题规范见 [README](../README.md#组件库)。

## 存量项目

1. 盘点现有入口、主题属性、CSS 加载顺序、组件 DOM、事件委托、表单行为和回归基线。
2. 先把共享主题加载到一块试点区域。通过宿主现有切换逻辑同步 `data-ms-theme`，保持原主题状态的默认值、链接和持久化策略。下游选择器同名时检查计算样式和覆盖顺序。
3. 一次替换一组组件。用新类承接视觉，保留宿主依赖的事件、焦点、ID、ARIA、业务属性和键盘操作。移除旧样式前确认其所有调用方都已迁移。保留范围明确的兼容样式与回退提交。
4. 用四套主题、桌面和窄屏逐项验收，复查悬浮、按下、聚焦、禁用、互斥选择、溢出和减少动态效果。对有嵌入或静态发布流程的宿主运行其构建校验。

## 可选的浏览器模块

`attachOverlayScrollbar(viewport)` 接收 `.msds-overlay-scrollbar` 下的直接子元素 `.msds-overlay-scrollbar__viewport`。给视口设定高度，使用单一内容包裹层，传入可键盘聚焦的节点。替换内容包裹层时会重新测量，替换视口或卸载时调用返回的清理函数。

`traceColorForName(operatorName)` 返回 `{ bg, fg }`，用于时间线、任务链和详情。将 `bg` 赋予任务条的 `--msds-trace-bg`。内存图由宿主为地址及版本选择稳定的色槽；`.msds-memory-block` 用在 SVG 填充元素。

`mountSliderInput(element, options)` 同步滑动条与数字框或只读结果。传入 `stepSegments` 可配置分段步进。接入方式见[滑动输入条 Slider](../components/slider-input/spec.md)。

`mountNumberInput(element)` 为独立数字框绑定按步长加减，并同步按钮边界状态。接入方式见[数字输入框 InputNumber](../components/number-input/spec.md)。
