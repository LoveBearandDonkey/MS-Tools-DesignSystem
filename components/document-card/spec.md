# 文档卡片

由文字信息与两张错位倾斜的缩略文档组成，适合展示已导入的文件、任务或配置。文字承载信息，文档作为装饰；文档可显示与当前内容对应的缩略代码，例如 `sh` 和 `python`，不作为额外操作入口。

| 部分 | 组件规范 |
|---|---|
| 外层卡片 | 背景 `--surface-1`，`1px solid var(--divider-strong)` 描边，圆角 `10px`，内边距 `14px`；使用 `position: relative`、`isolation: isolate` 和 `overflow: hidden`，裁切右侧与底部溢出的文档。 |
| 标题与操作 | 顶部左侧标题 `14px`。右侧「移除」使用 `.msds-document-card__action` 原生按钮，透明背景、无边框，文字颜色取 `--msds-accent-ink`。悬浮时显示下划线，键盘聚焦时显示焦点轮廓；操作位于装饰文档之上。 |
| 文字信息 | 左侧采用 key 换行 value，两个字段共四行；key、value 均为 `12px / 20px`，字重均为 `400`。key 使用 `--foreground-secondary`，value 使用 `--foreground`；不加灰底、独立描边或卡片阴影。 |
| 文档布局 | 两张文档放在右下方，错位叠放，后页向左倾斜、前页向右倾斜；预留文字区域，不遮挡字段或操作。桌面参照尺寸每张 `111px × 139px`，窄屏可缩至 `98px × 128px`，更紧凑时为 `82px × 113px`。 |
| 文档外观 | 文档圆角 `8px`，细描边、轻投影；浅色纸面参照为 `#fff → #f8fafc`，描边 `#e1e6ec`。缩略代码使用 `--font-mono`，参照字号 `5.5px`，带淡色行号与文件类型标题；切换任务或参数时同步更新内容。 |
| 默认姿态 | 后页旋转 `-14deg`，前页旋转 `8deg`，旋转中心 `50% 85%`。 |
| 移入展开 | 鼠标进入外层卡片时，后页位移 `(-2px, -2px)`、旋转至 `-17deg`；前页位移 `(2px, -4px)`、旋转至 `10deg`。只感应移入、移出，不监听鼠标在卡片中的坐标，不做跟随或视差缓动。 |
| 展开与归位 | 两个方向统一使用 `transform 325ms cubic-bezier(.2, .7, .2, 1)`，鼠标移出时恢复默认姿态。 |
| 悬浮微动 | 仅在悬浮期间，后页以 `4.8s` 周期微动至 `(-1px, -2px)`、额外旋转 `-.5deg`；前页以 `3.9s` 周期微动至 `(1px, -3px)`、额外旋转 `.6deg`，相位错开 `.8s`；均使用 `ease-in-out`，与外层展开变换分层实现。 |
| 无障碍与触屏 | 装饰区域设置 `aria-hidden="true"`、`pointer-events: none`；悬浮态仅在 `(hover: hover)` 且 `(prefers-reduced-motion: no-preference)` 时启用。减少动态效果时关闭过渡与微动；触屏保持默认姿态。 |

背景、正文和描边接入共享的主题 token；纸面与代码颜色随表面亮度调整，保持柔和层次。参考实现位于 Profiler 的浅色页面；纸面与代码颜色随浅色或深色主题切换。

参考实现：[卡片结构与缩略内容](https://github.com/LoveBearandDonkey/AI-Development-Toolchain/blob/HEAD/msProf/launch-script-workbench.js)、[文档卡片样式与动效](https://github.com/LoveBearandDonkey/AI-Development-Toolchain/blob/HEAD/msProf/launch-script-workbench.css)，使用位置为[性能采集实验台](https://github.com/LoveBearandDonkey/AI-Development-Toolchain/blob/HEAD/msProf/性能采集实验台.html)导入后的任务卡片。
