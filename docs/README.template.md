# MS Tools Design System

面向开发工具、性能工作台与对话界面的设计系统。主题和组件采用 CSS、语义化 HTML 和少量浏览器原生 JavaScript。

[打开组件预览](https://lovebearanddonkey.github.io/MS-Tools-DesignSystem/) · [项目接入 Skill](.agents/skills/ms-tools-design-system/SKILL.md) · [InsightChat 迁移记录](docs/migration.md)

## 主题

{{themes}}

## 设计原则

{{principles}}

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

使用 Node.js 22 或更新版本，运行 `npm run preview` 启动预览。`npm run build` 生成 README、组件 CSS 入口和静态预览，`npm run check` 校验提交的生成文件。

新增组件时，在 `components/<id>/` 中提供 `component.json`、`styles.css`、`example.html` 和 `spec.md`。`component.json` 包含 `name`、`summary`、`category` 和数字 `order`。修改 README 的常设内容时编辑[模板](docs/README.template.md)。

`main` 更新后，工作流重新生成组件索引和 README，提交变化，并发布当前静态预览。首次部署使用仓库 [Pages 设置](https://github.com/LoveBearandDonkey/MS-Tools-DesignSystem/settings/pages)中的 GitHub Actions 发布源。
