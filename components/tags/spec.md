# 标签 Tag

| 变体 | 类名 | 底色 | 描边 | 文字 |
| --- | --- | --- | --- | --- |
| 品牌色标签 | `.msds-tag` | `--brand-fill-strong` | 透明 | `--msds-accent-ink` |
| 描边标签 | `.msds-tag.msds-tag--outline` | `--brand-fill` | `--brand-outline` | `--foreground` |

品牌色标签的默认底色随主题变化。

| 主题 | 底色 |
|---|---|
| 新无限 | `rgba(10, 89, 247, .12)` |
| 计算 | `rgba(0, 119, 255, .12)` |
| 追光 | `rgba(49, 122, 247, .26)` |

## InsightChat 迁移基线

原界面以下位置也使用这套透明档。

| 选择器 | 是什么 | 文字色 |
|---|---|---|
| `.wzh-chat-input-chip` | 输入框里 `#` 上下文 / `/` 指令的标签 | 品牌蓝 |
| `.wzh-chat-qcard-anchor` | 问题气泡上的锚点行 | `--foreground` |
| `.wzh-chat-qref` | 提问里被 `#` 引用的上下文 | 品牌蓝 |
| `.wzh-chat-locate` | 回答里的「定位」按钮 | 品牌蓝 |
| `.wzh-chat-locate.is-hit` | 定位点击回执动画的终态 | 品牌蓝 |
| `.wzh-chat-answer-action.is-active` | 回答工具条按钮的激活态 | 继承 |
