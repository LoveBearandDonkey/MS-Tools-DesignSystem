# 语义色与品牌色

按用途选择 token，共用基础色和透明档来派生交互状态。下表记录 InsightChat 积累的使用场景，当前值由 [主题 CSS](../themes/) 维护。

## 品牌蓝与选中态

当前主题的 `--brand-blue` 用于选中描边、选中文字、下划线、焦点轮廓和原生选择标记。计算浅色和计算深色为 `#0077FF`，新无限为 `#0A59F7`，追光为 `#317AF7`。主按钮的实底和文字分别取自 `--button-primary-bg` 和 `--button-primary-fg`。

| 用途 | Token | 规则 |
| --- | --- | --- |
| 浅底选中态 | `--brand-fill` | Mini 页签、卡片选择、目录行和对话输入框选项直接取品牌浅底档。 |
| 加强的浅底选中态 | `--brand-fill-strong` | Mini 页签、目录行和输入框选项选中后悬浮。 |
| 品牌实底悬浮 | `--brand-blue-hover` | 发送按钮直接取对应主题的蓝色档。 |
| 品牌实底禁用 | `--brand-blue-disabled` | 发送按钮直接取对应主题的禁用蓝色档。 |
| 主按钮交互状态 | `--button-primary-bg-*` | 悬浮、按下和禁用按主按钮的专用色取值。 |

时间线与内存图的数据色和智慧能力修饰卡片的五色渐变由对应的组件规范定义。

## 基础色

| # | 颜色 | token | 用在哪 |
| --- | --- | --- | --- |
| 1 | 品牌蓝 | `--brand-blue`<br>（面板内别名 `--mi-brand-blue`） | 主按钮实底 · 选中描边和文字 · 输入框描边左端 · 问题气泡和标签的混色基准 |
| 2 | 蓝色禁用 | `--brand-blue-disabled` | 主按钮与发送按钮的禁用底色 |
| 3 | 绿色 | `--brand-green` | 复制成功的文字与描边 · 思考链「已完成」节点圆点 · 状态点 |
| 4 | 品牌蓝别名 | `--brand-accent`、`--msds-accent-ink` | 兼容引用，取当前主题的 `--brand-blue` |
| 5 | 渐变紫 | `--brand-purple` | 输入框渐变描边右端 · 引导卡片悬浮渐变左端 |
| 6 | 一级文字 | `--foreground`<br>（别名 `--text-primary`） | 正文 · 引导卡片标题 · 标签文字 · 目录未选中行 · 树箭头描边 · IDE 外壳图标描边（`--ide-frame-icon-stroke`）· 输入光标 |
| 7 | 二级文字 | `--foreground-secondary` / `--foreground-muted`<br>（别名 `--text-secondary` / `--text-label`） | 引导卡片描述 · 表格表头与单元格 · 搜索框图标 · 各类次要说明 |
| 8 | 三级文字 | `--msds-ink-tertiary` | 卡片选项名称下方的辅助描述 · 随主题适配常态和选中底色 |
| 9 | 占位文字 | `--foreground-placeholder` | 对话输入框 placeholder · 顶部搜索框 placeholder |
| 10 | 禁用文字 | `--foreground-disabled` | 禁用态文字 |

## 透明档

浅色底和深色底吃得住的透明量不一样，所以按主题整体提一档，而不是每条规则各写各的百分比。

| token | 用在哪 |
| --- | --- |
| `--brand-tint` | 问题气泡底 · 标签底 · 目录选中底 · 泳道行选中底 |
| `--brand-tint-border` | 标签描边 |
| `--brand-tint-strong` | [蓝底小标签](../components/tags/spec.md)· 泳道行 hover 且选中 · 引导卡片悬浮渐变两端 |

## 背景

通用背景 `--common-bg` 使用当前主题的 G00，浅色主题为 `#FFFFFF`，深色主题为 `#000000`。

计算浅色的页面背景使用 `--page-bg`，对应 G05 `#F4F6FA`。计算浅色的主窗口和设置弹窗使用白色 `--surface-1`。其他主题的页面、主窗口和设置弹窗默认使用 `--surface-1`。用户明确指定渐变或磨砂背板时，使用[窗口与设置背板](../components/shell/spec.md)。

## 蒙板

模态弹窗、抽屉等浮层共用 `--modal-backdrop`。蒙板位于页面内容之上、浮层面板之下，背景色包含不透明度。

| 主题 | 颜色 | 不透明度 |
| --- | --- | --- |
| 计算、新无限 | `#000000` | 30% |
| 追光 | `#000000` | 60% |

将 token 用作原生弹窗 `::backdrop` 或自定义蒙板元素的背景色。弹窗和抽屉应位于当前 `data-ms-theme` 的作用域内。

```css
.app-modal::backdrop,
.app-drawer-backdrop {
  background-color: var(--modal-backdrop);
}
```

## 分割线

分割线分为弱、强两档，不随品牌色变化。普通边框使用 `--border-line`。

| 层级 | token | 用在哪 |
| --- | --- | --- |
| 弱分割线 | `--divider-weak` | 泳道行分隔 · 表格网格 · 面板内部弱边界 |
| 强分割线 | `--divider-strong` | 面板外侧边框 · 面板分栏 · 标题区分隔 · 局部强调分隔 |

滑动条的未填充轨道、关闭态开关和单个选块的悬浮底色使用 `--divider-strong`。

## 通用语义色

这些语义色用于通用控件与状态提示。

| token | 用在哪 |
| --- | --- |
| `--primary` | 通用主色按钮 / `--severity-info` / `--accent-blue` |
| `--success` | `--accent-green` 等语义绿 |
| `--accent` | 表格表头底色（8% 兑透明）· 分组计数 |
| `--warning` | 语义橙 |
| `--danger` | 危险色。计算为 `#e32020`，新无限为 `#e02128`，追光为 `#d94838`。 |
| `--msds-danger-ink` | 危险文字。计算浅色引用 R70，计算深色引用 R30，新无限和追光引用各自的危险色。 |

普通边框使用 `--border-line`，分隔线使用 `--divider-weak` 或 `--divider-strong`。渐变描边见[智慧能力修饰卡片](../components/capability-card/spec.md)。
