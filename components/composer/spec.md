# 智能对话输入框

基线为 InsightChat 助手的 `app/pages/chat.html` 输入框，以及 `app/chat.css` 和 `app/assistant.js` 的对应实现。

## 输入与激活态

- 容器使用 24 px 圆角、8 px 内边距和双色渐变描边。输入区或工具栏获得焦点时，描边保持原色，外侧增加 3 px 的品牌蓝淡影。
- 输入区使用界面字体，字号 14 px，行高 21 px，初始至少 44 px。随内容增高到 126 px（6 行），超出后在输入区内部滚动，按钮栏保持可用。
- Enter 发送，Shift+Enter 换行。输入法组字期间的 Enter 留给输入法。

## 底部操作栏

- 左侧示例沿用 InsightChat 的模式与模型下拉。触发按钮显示当前值，浮窗向上展开，当前选项显示勾选，可用方向键选择、Enter 确认、Esc 关闭。需要直接展示选项的宿主仍可使用 `aria-pressed` 按钮组。
- 右侧是清空输入、语音和发送。清空按钮在有草稿时出现，空闲时空白输入禁用发送。语音由宿主接入，未提供回调时禁用该按钮。
- 正在回答且草稿为空时，发送键切换为「停止回答」。输入下一条消息后，发送键切换为「排队发送」。回答停止后，空输入时支持「继续回答」。

## 思考走马灯

回答开始后，两束流光以 2.1 秒每圈沿描边等速移动。用户开始输入下一条消息时，本轮流光熄灭，下一轮回答开始时恢复。追光主题降低流光强度。启用减少动态效果时，用按钮状态和可访问的状态文字传达回答状态。

## 上下文

输入区上方可放任务锚点和项目目录，支持移除锚点、绑定或移除目录，以及查看已绑定目录的路径。预览使用预置记录演示 `#` 性能上下文、`/` 指令和绑定目录后的 `@` 文件浮窗。继续输入可筛选，方向键移动选项，Enter 或 Tab 插入引用，Esc 关闭浮窗。

## 接入

复制 [example.html](example.html) 的表单结构。加载共享样式并通过 `ms-tools-design-system/composer` 导入 `mountChatComposer`，静态项目可直接导入同目录的 `composer.js`。表单须包含带 `data-composer-input` 的 `textarea` 和 `data-composer-submit` 的提交按钮。按钮栏和状态槽位按实际能力配置。

下拉组使用 `data-composer-menu` 容器，内含 `data-composer-trigger` 按钮、`data-composer-label` 当前值，以及 `data-composer-popup` 浮窗。列表项使用 `role="option"`、`aria-selected`、`data-composer-choice` 和 `value`，首个 `span` 提供选项文字。上下文标签和引用浮窗的交互由宿主绑定。

| 接口 | 用途 |
| --- | --- |
| `onSend({ message, queued, mode, model })` | 接收去掉首尾空白的消息与已选配置。宿主可以同步返回 `false` 保留草稿。 |
| `onStop()` / `onResume()` | 宿主停止或继续当前回答，并同步界面状态。 |
| `onVoice()` | 启动宿主的语音输入。 |
| `onChoice(group, value)` | 接收模式或模型切换。 |
| `setState('idle' \| 'responding' \| 'paused')` | 同步空闲、回答中或暂停状态。每次开始新一轮回答时传入 `responding`。 |
| `setValue(text)` | 更新草稿并重新计算输入高度。 |
| `destroy()` | 卸载时移除事件监听和尺寸观察。 |

宿主负责实际请求、队列、上下文与指令、语音识别及错误反馈。组件库预览在本地演示回答生命周期与队列状态。已有单行 `.msds-composer` 控件可沿用原有接入方式。

## 主题色值

`linear-gradient(90deg, --brand-blue → --brand-purple)`，粗细 `--composer-border-width: 1.5px`。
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
