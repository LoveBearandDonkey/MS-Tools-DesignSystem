# 按钮 Button

## 尺寸

主按钮与次要按钮共用以下三档。高度为单行标签下的外框高度，包含描边。

| 规格 | 高度 | 附加 class |
| --- | --- | --- |
| 大尺寸 | 40 px | `.msds-button--large` |
| 常规（默认） | 32 px | 省略尺寸 class |
| 小尺寸 | 28 px | `.msds-button--compact` |

各规格的文字居中排列。28 px 规格（含使用该尺寸的危险按钮）使用 12 px 字号与 16 px 行高。

## 主按钮

主要操作使用 `.msds-button.msds-button--primary`，文字为常规字重（400）。默认底色使用 `--button-primary-bg`，悬浮、按下和禁用分别使用 `--button-primary-bg-hover`、`--button-primary-bg-press`、`--button-primary-bg-disabled`。文字使用 `--button-primary-fg`，禁用时使用 `--button-primary-fg-disabled`。键盘聚焦显示品牌蓝轮廓。

执行操作使用原生 `button`，无表单提交时声明 `type="button"`。导航使用带 `href` 的链接，如预览首页的「浏览组件」。

## 次要按钮

文字型次要操作使用 `.msds-button`。底色、文字色与交互状态由按钮 token 控制。原型中的应用包括助手设置的“打开”按钮，以及调优笔记的“导出”和“Demo复位”按钮。迁移时将 InsightChat 的 `.btn` / `.btn-compact` 映射到本组件类。

| 状态 | 统一规则 |
|---|---|
| 默认 | 背景 `--button-secondary-bg`，边框 `--button-secondary-border`（`--divider-strong`），文字 `--button-secondary-fg`（`--foreground`），圆角 8 px（`--button-radius`）；`--button-secondary-shadow: none`，不使用阴影。 |
| 悬浮、键盘聚焦、选中 | 保持原背景和位置，边框和文字均使用 `--brand-blue`。键盘聚焦另外显示焦点轮廓。切换操作选中时设置 `aria-pressed="true"`。 |
| 按下 | 保持原位，背景使用 `--button-secondary-bg-press`。 |
| 禁用 | 透明度使用 `--button-disabled-opacity`，不可点击。 |

四套主题共用无阴影规则，键盘聚焦时显示焦点轮廓。背景、品牌蓝和文字色按当前主题取值。

## 文字按钮

用 `.msds-button.msds-button--text` 呈现低强调度的操作。颜色按默认、悬浮、按下和禁用状态取自 `--button-text-fg*`。组件放在深色底板上时，可加 `data-msds-button-surface="dark"` 使用对应的默认前景色。

## 危险按钮

助手设置 → Skills → 添加技能页的目录“更改”按钮使用 `.msds-button.msds-button--danger`。尺寸与相邻的紧凑按钮一致。描边引用危险色，透明底上的文字引用危险文字色。

| 状态 | 背景 | 边框 | 文字 |
|---|---|---|---|
| 默认 | 透明 | `--danger` | `--msds-danger-ink` |
| 悬浮、键盘聚焦 | `--button-danger-bg-hover` | 同背景 | `--msds-danger-on-fill` |
| 按下、选中 | `--button-danger-bg-press` | 同背景 | `--msds-danger-on-fill` |

键盘焦点轮廓取 `--danger`。
