# MS Tools Design System

[![版本 v{{version}}](https://img.shields.io/badge/version-v{{badgeVersion}}-0077FF)](package.json)

面向开发工具、性能工作台与对话界面的设计系统。主题和组件采用 CSS、语义化 HTML 和少量浏览器原生 JavaScript。

[打开组件预览](https://lovebearanddonkey.github.io/MS-Tools-DesignSystem/) · [项目接入 Skill](.agents/skills/ms-tools-design-system/SKILL.md)

## 主题

{{themes}}

[比较三套主题色板](preview/index.html#theme-palette)

## 设计原则

{{principles}}

## 字体

界面正文、标签和常规控件使用 `--font-sans`，首选 HarmonyOS Sans。代码、命令、路径和采用代码风格的标题使用 `--font-mono`，中文按系统界面字体回退。英文修饰字体使用 `--font-serif`，首选 Times New Roman。[查看字体规范](principles/typography.md)

## 组合模式

{{patterns}}

## 组件库

{{components}}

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
