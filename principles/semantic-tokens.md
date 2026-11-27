# 语义色与品牌色

按用途选择 token，共用基础色和透明档来派生交互状态。下表记录 InsightChat 积累的使用场景，当前值由 [主题 CSS](../themes/) 维护。

## 基础色

| # | 颜色 | token | 用在哪 |
| --- | --- | --- | --- |
| 1 | 品牌蓝 | `--brand-blue`<br>（面板内别名 `--mi-brand-blue`） | 发送按钮底色 · 发送按钮 hover（本色 84% 兑黑）· 输入框渐变描边左端 · 输入框聚焦淡影 · 问题气泡底 · 标签底色 · 标签描边 · 「导入」主按钮胶囊 |
| 2 | 蓝色禁用 | `--brand-blue-disabled` | 发送按钮空输入 / 回答中的禁用态 |
| 3 | 绿色 | `--brand-green` | 复制成功的文字与描边 · 思考链「已完成」节点圆点 · 状态点 |
| 4 | 目录/图表主色 | `--brand-accent`<br>（下游别名 `--msi-accent`） | 目录选中底色 · 目录选中文字 · 泳道行选中底色 · 泳道选中标签文字 · 顶部 tab 激活文字与下划线 · 泳道定位闪烁描边 |
| 5 | 渐变紫 | `--brand-purple` | 输入框渐变描边右端 · 引导卡片悬浮渐变左端 |
| 6 | 一级文字 | `--foreground`<br>（别名 `--text-primary`） | 正文 · 引导卡片标题 · 标签文字 · 目录未选中行 · 树箭头描边 · IDE 外壳图标描边（`--ide-frame-icon-stroke`）· 输入光标 |
| 7 | 二级文字 | `--foreground-secondary` / `--foreground-muted`<br>（别名 `--text-secondary` / `--text-label`） | 引导卡片描述 · 表格表头与单元格 · 搜索框图标 · 各类次要说明 |
| 8 | 占位文字 | `--foreground-placeholder` | 对话输入框 placeholder · 顶部搜索框 placeholder |
| 9 | 禁用文字 | `--foreground-disabled` | 禁用态文字 |

## 透明档

浅色底和深色底吃得住的透明量不一样，所以按主题整体提一档，而不是每条规则各写各的百分比。

| token | 用在哪 |
| --- | --- |
| `--brand-tint` | 问题气泡底 · 标签底 · 目录选中底 · 泳道行选中底 |
| `--brand-tint-border` | 标签描边 |
| `--brand-tint-strong` | [蓝底小标签](../components/tags/spec.md)· 泳道行 hover 且选中 · 引导卡片悬浮渐变两端 |

## 分割线

分割线分为弱、强两档，不随品牌色变化。普通边框使用 `--border-line`。

| 层级 | token | 用在哪 |
| --- | --- | --- |
| 弱分割线 | `--divider-weak` | 泳道行分隔 · 表格网格 · 面板内部弱边界 |
| 强分割线 | `--divider-strong` | 面板分栏 · 标题区分隔 · 局部强调分隔 |

## 通用语义色

这些语义色用于通用控件与状态提示。

| token | 用在哪 |
| --- | --- |
| `--primary` | 通用主色按钮 / `--severity-info` / `--accent-blue` |
| `--success` | `--accent-green` 等语义绿 |
| `--accent` | 表格表头底色（8% 兑透明）· 分组计数 |
| `--warning` | 语义橙 |
| `--danger` | 语义红 |

普通边框使用 `--border-line`，分隔线使用 `--divider-weak` 或 `--divider-strong`。渐变描边见[智能能力卡片](../components/capability-card/spec.md)。
