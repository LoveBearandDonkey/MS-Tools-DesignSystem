# MS Tools Design System

面向开发工具、性能工作台与对话界面的设计系统。主题和组件采用 CSS、语义化 HTML 和少量浏览器原生 JavaScript。

[打开组件预览](https://lovebearanddonkey.github.io/MS-Tools-DesignSystem/) · [项目接入 Skill](.agents/skills/ms-tools-design-system/SKILL.md) · [InsightChat 迁移记录](docs/migration.md)

## 主题

| 主题 | 属性值 | 样式 |
| --- | --- | --- |
| 计算（默认） · 浅色 | `calc` | [calculate.css](themes/calculate.css) |
| 新无限 · 浅色 | `infinite` | [tokens.css](themes/tokens.css) |
| 追光 · 深色 | `chase` | [chase.css](themes/chase.css) |

## 设计原则

- [语义先行](principles/semantic-tokens.md)。共用一套品牌色、文字、表面和分隔线，让交互状态随主题一起切换。
- [让内容服务当前任务](principles/interface-copy.md)。主流程保留字段、结果与必要反馈。设计依据和参数原理放在帮助中。
- [让代码与中文各用合适的字体](principles/typography.md)。英文和数字使用等宽字体，中文按系统字形回退。
- [让图标随表面换色](principles/icons.md)。描边图标跟随前景色，彩色图标保留自身颜色。

## 组件库

| 分类 | 组件 | 用途 |
| --- | --- | --- |
| 操作与输入 | [次要按钮与危险按钮](components/buttons/spec.md) | 操作分级由描边、文字和状态表达。 |
| 操作与输入 | [渐变输入框](components/composer/spec.md) | 柔和的双色描边，聚焦时显示品牌淡影。 |
| 操作与输入 | [品牌标签](components/tags/spec.md) | 透明档统一应用于参数、上下文和引用。 |
| 操作与输入 | [目录与泳道选中态](components/selection/spec.md) | 共享底色规则，宿主决定选择语义。 |
| 卡片与消息 | [问题气泡](components/question-bubble/spec.md) | 品牌色与主题表面混合，形成稳定的不透明底色。 |
| 卡片与消息 | [欢迎引导卡片](components/guide-card/spec.md) | 中性默认态与品牌渐变悬浮态。 |
| 卡片与消息 | [文档卡片](components/document-card/spec.md) | 可读的文件信息与右下角错位纸面。 |
| 卡片与消息 | [智能能力卡片](components/capability-card/spec.md) | 以五色渐变勾勒边缘，表面使用主题色。 |
| 容器与数据 | [窗口与设置背板](components/shell/spec.md) | 主窗口和弹窗共用渐变与模糊半径。 |
| 容器与数据 | [滚动条](components/scrollbars/spec.md) | 原生滚动条与悬浮提示共用圆角滑块。 |
| 容器与数据 | [时间线与内存图色板](components/palettes/spec.md) | 18 个时间线色槽与 18 个内存色槽。 |

## 接入

新项目可安装本仓库生成的版本包，或随应用构建固定版本的 CSS 与模块。存量项目可先在局部挂载主题，再逐个替换组件。[查看接入与验收流程](docs/adoption.md)

```html
<link rel="stylesheet" href="./vendor/msds/styles.css">
<main data-ms-theme="calc">
  <button class="msds-button" type="button">导出记录</button>
</main>
```

## 本地预览与更新

使用 Node.js 22 或更新版本，运行 `npm run preview` 启动预览。`npm run build` 生成 README、组件 CSS 入口和静态预览，`npm run check` 校验提交的生成文件。

新增组件时，在 `components/<id>/` 中提供 `component.json`、`styles.css`、`example.html` 和 `spec.md`。`component.json` 包含 `name`、`summary`、`category` 和数字 `order`。修改 README 的常设内容时编辑[模板](docs/README.template.md)。

`main` 更新后，工作流重新生成组件索引和 README，提交变化，并发布当前静态预览。首次部署使用仓库 [Pages 设置](https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem/settings/pages)中的 GitHub Actions 发布源。
