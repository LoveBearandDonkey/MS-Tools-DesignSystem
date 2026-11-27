# MS Tools Design System

面向开发工具、性能工作台与对话界面的设计系统。主题和组件采用 CSS、语义化 HTML 和少量浏览器原生 JavaScript。

[打开组件预览](https://lovebearanddonkey.github.io/MS-Tools-DesignSystem/) · [项目接入 Skill](.agents/skills/ms-tools-design-system/SKILL.md) · [InsightChat 迁移记录](docs/migration.md)

## 主题

{{themes}}

## 设计原则

语义色与图标规则源自 InsightChat 的《主题表.md》，界面文案规范随设计系统迁入。[查看迁移记录](docs/migration.md)

{{principles}}

## 字体

界面正文、标签和常规控件使用 `--font-sans`，首选 HarmonyOS Sans。代码、命令、路径和采用代码风格的标题使用 `--font-mono`，中文按系统界面字体回退。英文修饰字体使用 `--font-serif`，首选 Times New Roman。[查看字体规范](principles/typography.md)

## 组合模式

{{patterns}}

## 组件库

{{components}}

## 接入

新项目可安装本仓库生成的版本包，或随应用构建固定版本的 CSS 与模块。存量项目可先在局部挂载主题，再逐个替换组件。[查看接入与验收流程](docs/adoption.md)

```html
<link rel="stylesheet" href="./vendor/msds/styles.css">
<main data-ms-theme="calc">
  <button class="msds-button" type="button">导出记录</button>
</main>
```

## 本地预览与更新

在 VS Code 中打开仓库根目录，右键 [preview/index.html](preview/index.html) 并选择 **Open with Live Server**，即可预览三套主题、设计原则和组件，无需先构建。也可以使用 Node.js 22 或更新版本，运行 `npm run preview`。

修改组件示例、主题清单或[预览模板](scripts/preview.template.html)后，运行 `npm run build` 刷新 `preview/index.html`、README、组件 CSS 入口和 Pages 发布目录 `dist/`。`npm run check` 校验提交的生成文件。

设计系统、[symbol](preview/symbol.html) 和业务案例共用[页头模板](scripts/site-header.template.html)与[样式](preview/site-header.css)。修改页头后，若两个仓库放在同一目录，运行 `npm run build -- --catalog-dir=../AI-Development-Toolchain` 同步三个页面，运行 `npm run check -- --catalog-dir=../AI-Development-Toolchain` 校验。

新增组件时，在 `components/<id>/` 中提供 `component.json`、`styles.css`、`example.html` 和 `spec.md`。`component.json` 包含名称、简介、分类、排序和接入契约。新增组合模式时在 `patterns/<id>/` 提供 `pattern.json`、样式、示例、演示脚本和规范。构建会检查组件依赖、契约所声明的包导出及生成的目录和预览文件。修改 README 的常设内容时编辑[模板](docs/README.template.md)。

`main` 更新后，工作流刷新并提交生成文件，然后将 `dist/` 发布到 GitHub Pages。发布后可从站点首页或 `/MS-Tools-DesignSystem/preview/index.html` 打开预览。首次部署使用仓库 [Pages 设置](https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem/settings/pages)中的 GitHub Actions 发布源。
