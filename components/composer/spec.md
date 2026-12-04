# 智能对话输入框

基线为 InsightChat 助手的 `app/pages/chat.html` 输入框，以及 `app/chat.css` 和 `app/assistant.js` 的对应实现。

## 输入与激活态

- 容器使用 24 px 圆角、8 px 内边距和 1 px 中性边框。输入区或工具栏获得焦点时，用独立的 1.5 px 品牌渐变描边和 3 px 品牌蓝淡影提示焦点，容器尺寸保持稳定。
- 输入区在容器内顶端留 4 px、左侧留 8 px，右侧合计留 4 px。文字和引用高亮层使用同一排版，字号 14 px，行高 21 px。输入区初始至少 44 px，随内容增高到 126 px（6 行），超出后内部滚动。
- Enter 发送，Shift+Enter 换行。输入法组字期间的 Enter 留给输入法。

## 底部操作栏

- 左侧依次为「上传附件」、模式和模型。加号按钮向上打开「上传」浮窗，从「图片或文件」添加附件。模式与模型浮窗显示当前选项，可用方向键选择、Enter 确认、Esc 关闭。需要直接展示选项的宿主仍可使用 `aria-pressed` 按钮组。
- 工具栏左侧按钮连续排列。上传、模式和模型浮窗内边距为 8 px，选项内边距为上下 8 px、左右 10 px。引用浮窗内边距为 4 px，选项内边距为上下 8 px、左右 12 px。
- 右侧是清空输入、语音和发送。圆形叉号在草稿有文字或附件时显示，清空后二者一并移除，焦点回到输入区。空闲时无文字和附件则禁用发送。语音由宿主接入，未提供回调时禁用该按钮。
- 正在回答且草稿为空时，发送键切换为「停止回答」。输入下一条消息后，发送键切换为「排队发送」。回答停止后，空输入时支持「继续回答」。

## 思考走马灯

回答开始后，两束流光以 2.1 秒每圈沿描边等速移动。用户开始输入下一条消息时，本轮流光熄灭，下一轮回答开始时恢复。追光主题降低流光强度。启用减少动态效果时，用按钮状态和可访问的状态文字传达回答状态。

## 上下文

任务锚点和项目目录放在输入框下方。用 `.msds-chat-composer-group` 包裹表单和紧随其后的 `.msds-chat-composer__context`，上下文行支持移除锚点、绑定或移除目录，以及查看已绑定目录的路径。预览使用预置记录演示 `#` 性能上下文、`/` 指令和绑定目录后的 `@` 文件浮窗。继续输入可筛选，方向键移动选项，Enter 或 Tab 插入引用，Esc 关闭浮窗。

鼠标悬浮在任务或目录标签上，或用键盘聚焦标签内的控件时，关闭按钮出现，名称尾部同时渐隐。触屏上关闭按钮占用独立空间。

## 文件附件

附件在输入区上方横向排列，卡片间距为 8 px。滚动区顶部和右侧各留 12 px 给移除按钮，底部和左侧各留 4 px。图片使用 80 × 80 px 缩略图，普通文件使用 160 × 80 px 卡片。文件名最多显示三行，过长时省略末尾的一部分名称并保留扩展名，例如 `profile….sh`。附件超出可用宽度时横向滚动，仍藏有内容的一侧渐隐。每次添加附件后自动滚到末尾，显示最新添加的卡片。

悬浮卡片或聚焦移除按钮时，卡片叠加 30% 黑色蒙版，右上角显示圆形移除按钮，卡片上方显示完整文件名。触屏上移除按钮始终可用。可以只发送附件。默认每条消息最多添加 8 个文件，可通过 `maxAttachments` 调整，超限时保留容量内的文件并显示提示。

启用附件时，复用 [HTML 示例](example.html) 中的 `data-composer-files`、`data-composer-pick`、`data-composer-attachments` 和 `data-composer-attachment-template`。到达上限后，「图片或文件」变为禁用，悬停该选项或用键盘打开浮窗时可查看上限提示。超限反馈显示在输入区上方。实际上传由宿主处理。

默认使用原生文件选择器。宿主可提供 `onPickFiles` 直接返回附件。组件库预览通过此回调交替添加 `example.png` 和 `ascend_mindspeed_deepseek_v4_flash_pretrain.profile_20250816123317.sh`。普通文件沿用 InsightChat 演示中的文件名和类型。

## 排队卡片

将 `.msds-chat-queue` 放在 `.msds-chat-composer-group` 之前，由宿主调用 `mountChatQueue`。卡片显示排队数量、每条消息正文及附件名，支持折叠和全部清除。收起时只显示卡片头部，卡片下沿叠到输入框后方。每条消息提供立即发送、编辑和删除。多条消息可拖拽把手排序，也可聚焦把手后按上下方向键。队列为空时隐藏卡片。

宿主维护消息顺序并调用 `setItems(items)` 刷新，条目包含唯一 `id`、`message` 和可选的 `attachments`。`onAction(action, id)` 接收 `send`、`edit` 或 `remove`，`onMove(id, index)` 的目标位置从 0 开始，`onClear()` 请求清空队列。可通过 `focusFallback` 指定队列消失时接收焦点的元素。编辑时可用 `setValue` 和 `setAttachments` 恢复草稿。

## 接入

复制 [example.html](example.html) 的表单结构。加载共享样式并通过 `ms-tools-design-system/composer` 导入 `mountChatComposer` 和 `mountChatQueue`。静态项目保留 `composer.js`、`attachments.js` 和 `queue.js` 的同目录结构，从 `composer.js` 导入。表单须包含带 `data-composer-input` 的 `textarea` 和 `data-composer-submit` 的提交按钮。按钮栏和状态槽位按实际能力配置。

下拉组使用 `data-composer-menu` 容器，内含 `data-composer-trigger` 按钮、`data-composer-label` 当前值，以及 `data-composer-popup` 浮窗。列表项使用 `role="option"`、`aria-selected`、`data-composer-choice` 和 `value`，首个 `span` 提供选项文字。上下文标签和引用浮窗的交互由宿主绑定。

| 接口 | 用途 |
| --- | --- |
| `onSend({ message, queued, mode, model, attachments })` | 接收去掉首尾空白的消息与已选配置。启用附件时，`attachments` 为浏览器 `File` 数组。宿主可以同步返回 `false` 保留草稿。 |
| `onStop()` / `onResume()` | 宿主停止或继续当前回答，并同步界面状态。 |
| `onVoice()` | 启动宿主的语音输入。 |
| `onPickFiles({ signal })` | 可选的附件来源。返回 `File` 数组或解析为该数组的 Promise。组件销毁时中止 `signal`。 |
| `onChoice(group, value)` | 接收模式或模型切换。 |
| `setState('idle' \| 'responding' \| 'paused')` | 同步空闲、回答中或暂停状态。每次开始新一轮回答时传入 `responding`。 |
| `setValue(text)` | 更新草稿并重新计算输入高度。 |
| `setAttachments(files)` | 替换草稿附件，接收 `File` 数组。 |
| `destroy()` | 卸载时移除事件监听和尺寸观察。 |

宿主负责实际请求、队列、上下文与指令、语音识别及错误反馈。组件库预览在本地演示回答生命周期与队列状态。已有单行 `.msds-composer` 控件可沿用原有接入方式。

## 主题色值

聚焦渐变为 `linear-gradient(90deg, --brand-blue → --brand-purple)`，粗细为 `--composer-border-width`（1.5 px）。
追光下整条渐变往面板底色（`--surface-1`）里兑到 60%，避免深底上太扎眼。

| 主题 | 左端 | 右端 |
|---|---|---|
| 新无限 | `#0A59F7` | `#8A21BC` |
| 计算 | `#0077FF` | `#6D47F5` |
| 追光 | 品牌蓝 60% + `#161616` 40% | 渐变紫 60% + `#161616` 40% |

### 激活后的淡影

`box-shadow: 0 0 0 3px 品牌蓝 @ 8%`，三套主题同一条规则、同一个比例。

| 主题 | 色值 |
|---|---|
| 新无限 | `rgba(10, 89, 247, .08)` |
| 计算 | `rgba(0, 119, 255, .08)` |
| 追光 | `rgba(49, 122, 247, .08)` |
