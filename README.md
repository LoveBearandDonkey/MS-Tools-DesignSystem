# MS Tools Design System

[![版本 v0.1.2](https://img.shields.io/badge/version-v0.1.2-0077FF)](package.json)

面向开发工具、性能工作台与对话界面的设计系统。主题和组件采用 CSS、语义化 HTML 和少量浏览器原生 JavaScript。

[打开组件预览](https://lovebearanddonkey.github.io/MS-Tools-DesignSystem/) · [项目接入 Skill](.agents/skills/ms-tools-design-system/SKILL.md)

## 主题

| 主题 | 属性值 | 样式 |
| --- | --- | --- |
| 计算（默认） · 浅色 | `calc` | [calculate.css](themes/calculate.css) |
| 新无限 · 浅色 | `infinite` | [tokens.css](themes/tokens.css) |
| 追光 · 深色 | `chase` | [chase.css](themes/chase.css) |

[比较三套主题色板](preview/index.html#theme-palette)

## 设计原则

- [无意识驱动](principles/interface-copy.md)
  - 减少解释性文字，让页面信息和元素自己体现使用方法。
  - 按真实工具设计页面，避免出现“样例”“非真实数据”“非实测”等提示。
- [高效交互](principles/efficient-interaction.md)
  - 4 项或以下的选择直接展示选项，避免使用下拉框。
  - 代码片段右上角必须提供纯图标的复制按钮。
- [视觉简洁](principles/visual-simplicity.md)
  - 组间间距至少是组内间距的 2 倍。
  - 间距和尺寸使用 4 px 的倍数。
  - 利用组间留白呈现分区，默认省去分割线。
- [语义先行](principles/semantic-tokens.md)。共用一套品牌色、文字、表面和分隔线，让交互状态随主题一起切换。

## 字体

界面正文、标签和常规控件使用 `--font-sans`，首选 HarmonyOS Sans。代码、命令、路径和采用代码风格的标题使用 `--font-mono`，中文按系统界面字体回退。英文修饰字体使用 `--font-serif`，首选 Times New Roman。[查看字体规范](principles/typography.md)

## 组合模式

- [调优工作台](patterns/tuning-workbench/spec.md)。选择采集目录和运行记录，在同一视图查看结果与指标。 [本地演示](preview/patterns/tuning-workbench.html)

## 组件库

| 分类 | 组件 | 用途 |
| --- | --- | --- |
| 操作与输入 | [按钮](components/buttons/spec.md) · [契约](components/buttons/component.json) | 主按钮用品牌色实底突出主要操作，次要按钮与危险按钮用不同描边区分。 |
| 操作与输入 | [品牌标签](components/tags/spec.md) · [契约](components/tags/component.json) | 透明档统一应用于参数、上下文和引用。 |
| 操作与输入 | [Radio 单选框](components/selection/spec.md) · [契约](components/selection/component.json) | 原生单选框通过圆点显示选中状态，标签区域保持透明。 |
| 操作与输入 | [胶囊页签](components/capsule-tabs/spec.md) · [契约](components/capsule-tabs/component.json) | 默认 32 px，可用 40 px 大尺寸。选中块使用品牌色实底和同心圆角。 |
| 操作与输入 | [下划线页签](components/underline-tabs/spec.md) · [契约](components/underline-tabs/component.json) | 当前页签的文字和圆角下划线均使用品牌色。 |
| 操作与输入 | [开关](components/switch/spec.md) · [契约](components/switch/component.json) | 在设置中独立开启或关闭一项功能。 |
| 操作与输入 | [卡片选择](components/choice-card/spec.md) · [契约](components/choice-card/component.json) | 左对齐的单选与多选卡片，支持三种内容布局。 |
| 操作与输入 | [滑动数字输入](components/slider-input/spec.md) · [契约](components/slider-input/component.json) | 通过滑动条调整数值，可搭配数字框或仅显示当前值，支持锁定、分段步进和告警。 |
| 操作与输入 | [Mini页签](components/mini-tabs/spec.md) · [契约](components/mini-tabs/component.json) | 嵌套页签时最次级页签，或当筛选用 |
| 操作与输入 | [选块表单](components/choice-block/spec.md) · [契约](components/choice-block/component.json) | 在一组可见选块中单选，选中文字使用品牌色，支持等宽铺满。 |
| 操作与输入 | [数字输入框](components/number-input/spec.md) · [契约](components/number-input/component.json) | 可直接输入数字，或用居中的加减按钮按步长调整。 |
| 操作与输入 | [Checkbox 多选框](components/checkbox/spec.md) · [契约](components/checkbox/component.json) | 支持独立多选，也可嵌入卡片并与卡片描边同步。 |
| 智慧组件 | [问题气泡](components/question-bubble/spec.md) · [契约](components/question-bubble/component.json) | 品牌色与主题表面混合，形成稳定的不透明底色。 |
| 智慧组件 | [智能对话输入框](components/composer/spec.md) · [契约](components/composer/component.json) | 任务与目录锚点、模式与模型下拉、输入引用浮窗，以及随回答状态切换的发送操作。 |
| 智慧组件 | [欢迎引导卡片](components/guide-card/spec.md) · [契约](components/guide-card/component.json) | 中性默认态与品牌渐变悬浮态。 |
| 智慧组件 | [智慧能力修饰卡片](components/capability-card/spec.md) · [契约](components/capability-card/component.json) | 以五色渐变勾勒边缘，表面使用主题色。 |
| 容器与数据展示 | [窗口与设置背板](components/shell/spec.md) · [契约](components/shell/component.json) | 主窗口和弹窗共用渐变与模糊半径。 |
| 容器与数据展示 | [文档卡片](components/document-card/spec.md) · [契约](components/document-card/component.json) | 可读的文件信息与右下角错位纸面。 |
| 容器与数据展示 | [滚动条](components/scrollbars/spec.md) · [契约](components/scrollbars/component.json) | 原生滚动条与悬浮提示共用圆角滑块。 |
| 容器与数据展示 | [时间线与内存图色板](components/palettes/spec.md) · [契约](components/palettes/component.json) | 18 个时间线色槽与 18 个内存色槽。 |

## 接入

按场景复制下面的提示词发给 Agent。

> [!IMPORTANT]
> **【替换成设计系统仓库在你电脑本地的完整路径】** 是留给你填写的。已有本地副本时，请把整段占位文字替换为设计系统仓库的实际路径，例如 `D:\Design\MS-Tools-DesignSystem`。只用 GitHub 时，可直接复制，Agent 会把占位文字视为未填写。

### Agent 会从哪里取设计系统

- **项目已经接入**。先查项目固定的包或 Git 提交，按该版本读取规范和组件。
- **已经下载过设计系统**。填入本地路径后，Agent 会读取那份副本并核对版本。新建或规范化页面时，按项目已固定的版本工作。项目尚未固定版本时，可以使用你指定的本地版本。
- **只提供 GitHub 地址**。Agent 会先查目标项目里可复用的版本。需要远端内容时，先读取 README 和相关规范，再按需获取对应版本的组件文件。需要构建版本包时，再克隆仓库。
- **明确要升级**。Agent 会把现用版本与 GitHub 默认分支的最新提交或指定目标版本对照，在独立目录准备新版，再更新目标项目的设计系统依赖。

### 新建页面

> 请按 https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem 或 **【替换成设计系统仓库在你电脑本地的完整路径】** 这个仓库的设计系统规范，新建页面。页面需求是【填写页面用途和主要内容】。先使用项目固定的版本，其次读取已填写的本地副本，需要时再从 GitHub 获取规范和组件。优先复用主题、组件和组合模式，并给我一个可运行的预览和实际使用的版本。

### 规范化已有页面

> 请按 https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem 或 **【替换成设计系统仓库在你电脑本地的完整路径】** 这个仓库的设计系统规范，改造我提供的现有页面。先使用项目固定的版本，其次读取已填写的本地副本，需要时从 GitHub 获取对应版本。统一配色、字体、间距和控件，保留原有内容、业务逻辑和交互，并验证修改后的页面。

### 跟随组件库更新

> 请按 https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem 或 **【替换成设计系统仓库在你电脑本地的完整路径】** 这个仓库的设计系统规范，升级当前项目。先查项目现用版本，有本地副本时核对其 Git 提交。再从 GitHub 获取默认分支的最新提交或我指定的版本，在独立目录准备新版。更新项目已接入的主题和组件，验证页面，并告诉我更新前后的版本与 Git 提交。

### 用 Skill 接入

如果同一个项目会反复新建、规范化或更新页面，可以把 [MS Tools 设计系统 Skill](.agents/skills/ms-tools-design-system/SKILL.md) 放进项目。这个 Skill 指导 Agent 查规范、复用组件和验收页面，实际样式由项目接入的 CSS 和组件资源提供。

**首次添加到项目**

> 请按 https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem 或 **【替换成设计系统仓库在你电脑本地的完整路径】** 这个仓库提供的方式，先从已填写的本地副本获取 Skill，需要时从 GitHub 读取。把 `.agents/skills/ms-tools-design-system/` 整个目录放到当前设计项目根目录的 `.agents/skills/` 下，并告诉我 Skill 的文件路径。

**每次使用**

在 Codex 里打开目标项目，用 `$ms-tools-design-system` 加上具体任务。团队可以把 Skill 随设计项目一起版本化，其他人拉取项目后即可使用。

> 请按 https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem 或 **【替换成设计系统仓库在你电脑本地的完整路径】** 这个仓库的设计系统规范，使用 `$ms-tools-design-system` 完成【填写页面和具体需求】。先确认项目固定的版本或我提供的本地副本，按需从 GitHub 获取缺少的文件，并给出可运行的预览和实际使用的版本。

其他 Agent 如果没有 `$` 调用方式，可以把「使用 `$ms-tools-design-system`」换成「先读取项目里的 `.agents/skills/ms-tools-design-system/SKILL.md`，再按里面的步骤执行」。

### 手动接入

新项目可安装本仓库生成的版本包，或随应用构建固定版本的 CSS 与模块。存量项目可先在局部挂载主题，再逐个替换组件。[查看接入与验收流程](docs/adoption.md)

```html
<link rel="stylesheet" href="./vendor/msds/styles.css">
<main data-ms-theme="calc">
  <button class="msds-button" type="button">导出记录</button>
</main>
```

## 版本

徽标读取 [package.json](package.json) 的版本号。每次推送到 `main` 后，GitHub Actions 自动增加一个补丁版本（如 `0.1.0` → `0.1.1`），提交版本号和生成文件，再发布预览。

同一次运行重跑时沿用已经写回的版本。手动触发工作流时，直接构建当前版本。继续推送前，先同步 `main` 上由 Actions 写回的版本提交。

## 本地预览与更新

在 VS Code 中打开仓库根目录，右键 [preview/index.html](preview/index.html) 并选择 **Open with Live Server**，即可预览三套主题、设计原则和组件，无需先构建。也可以使用 Node.js 22 或更新版本，运行 `npm run preview`。

修改组件示例、主题清单或[预览模板](scripts/preview.template.html)后，运行 `npm run build` 刷新 `preview/index.html`、README、组件 CSS 入口和 Pages 发布目录 `dist/`。`npm run check` 校验提交的生成文件。

设计系统、[symbol](preview/symbol.html) 和业务案例共用[页头模板](scripts/site-header.template.html)与[样式](preview/site-header.css)。修改页头后，若两个仓库放在同一目录，运行 `npm run build -- --catalog-dir=../AI-Development-Toolchain` 同步三个页面，运行 `npm run check -- --catalog-dir=../AI-Development-Toolchain` 校验。

新增组件时，在 `components/<id>/` 中提供 `component.json`、`styles.css`、`example.html` 和 `spec.md`。`component.json` 包含名称、简介、分类、排序和接入契约。新增组合模式时在 `patterns/<id>/` 提供 `pattern.json`、样式、示例、演示脚本和规范。构建会检查组件依赖、契约所声明的包导出及生成的目录和预览文件。修改 README 的常设内容时编辑[模板](docs/README.template.md)。

`main` 更新后，工作流刷新并提交生成文件，然后将 `dist/` 发布到 GitHub Pages。发布后可从站点首页或 `/MS-Tools-DesignSystem/preview/index.html` 打开预览。首次部署使用仓库 [Pages 设置](https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem/settings/pages)中的 GitHub Actions 发布源。
