# 次要按钮和危险按钮

## 次要按钮

文字型次要操作使用 `.msds-button`，紧凑尺寸加 `.msds-button--compact`。默认外观由按钮 token 控制；各处可保留自身布局尺寸，不再单独指定底色、文字色或悬浮色。原型中的应用包括助手设置的“打开”按钮，以及调优笔记的“导出”和“Demo复位”按钮。迁移时将 InsightChat 的 `.btn` / `.btn-compact` 映射到本组件类。

| 状态 | 统一规则 |
|---|---|
| 默认 | 背景 `--button-secondary-bg`，边框 `--button-secondary-border`（`--divider-strong`），文字 `--button-secondary-fg`（`--foreground`），圆角 `--button-radius`；`--button-secondary-shadow: none`，不使用阴影。 |
| 悬浮、键盘聚焦、选中 | 保持原背景和位置，不向上移动；边框改为 `--brand-blue`，文字改为同主题的 `--msds-accent-ink`。键盘聚焦另外显示焦点轮廓。切换操作选中时设置 `aria-pressed="true"`。 |
| 按下 | 保持原位，背景使用 `--button-secondary-bg-press`。 |
| 禁用 | 透明度使用 `--button-disabled-opacity`，不可点击。 |

三套主题共用无阴影规则，默认、悬浮和按下均不使用投影；键盘聚焦的焦点轮廓仅用于提示当前位置。背景按主题定义，品牌蓝与文字色随当前主题切换。

## 危险按钮

助手设置 → Skills → 添加技能页的目录“更改”按钮使用 `.msds-button.msds-button--danger`。尺寸与相邻的紧凑按钮一致，描边取语义变量 `--danger`（三套主题当前均为 `#FF4B7B`）。

| 状态 | 背景 | 边框 | 文字 |
|---|---|---|---|
| 默认 | 透明 | `--danger` | `--msds-danger-ink` |
| 悬浮、键盘聚焦、按下 | `--danger` | `--danger` | `--msds-danger-on-fill` |

键盘焦点轮廓取 `--msds-danger-ink`。InsightChat 的迁移基线是在填充态使用白字；共享组件采用深色文字，改善粉红底上的可读性。
