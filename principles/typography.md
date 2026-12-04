# 字体规范（Windows / macOS）

## 界面字体

正文、标签和常规界面控件使用 `--font-sans`，优先使用本机已安装且浏览器可访问的 HarmonyOS Sans。字体或字形不可用时，按顺序回退到苹方、微软雅黑和系统界面字体。组件可以按自身层级设置字号、行高和字重。

界面正文使用 400，界面标题和卡片标题使用真实的 Medium 字重 `--font-weight-medium`（500）。[面板标题](panels.md)和下划线页签的选中项使用 Bold（700）。保留字体原生字距，主题范围禁用浏览器合成加粗。

主题的 `@font-face` 仅通过 `local()` 查找 HarmonyOS Sans SC Regular、Medium 和 Bold。接入或复制字体声明时沿用本机查找和系统回退，页面无需下载或内嵌字体文件。

## 代码字体

代码块、命令行、命令输入框、文件路径及采用代码风格的产品标题统一使用代码字体 token `--font-mono`。英文、数字使用等宽字体，中文使用系统界面字体。三套主题共用相同字体序列；字号、行高和字重按具体组件设置，加粗标题使用 `font-weight: 700`。

字体按字符从左到右查找可用字形：先列出具名代码字体，再列出中文界面字体，最后才使用 `monospace`。中文绕过不含中文字形的代码字体，在 macOS 使用苹方（`PingFang SC`），在 Windows 使用微软雅黑（`Microsoft YaHei`）。混排场景不将 `ui-monospace` 放在序列首位，避免浏览器提前采用通用等宽字体的中文回退，影响中文观感。

| 平台 | 代码字体序列（CSS `font-family`） |
|---|---|
| Windows | `"Cascadia Mono", Consolas, "Microsoft YaHei", monospace` |
| macOS | `"SFMono-Regular", "SF Mono", Menlo, Monaco, "PingFang SC", monospace` |

跨平台页面统一使用下面的完整序列，无需通过脚本判断操作系统：

```css
:root {
  --font-mono: "Cascadia Mono", "SFMono-Regular", "SF Mono", Menlo,
    Consolas, Monaco, "PingFang SC", "Microsoft YaHei", monospace;
}

code, pre, .command-editor, .code-title {
  font-family: var(--font-mono);
}
```

同一工具栏中的英文产品名、中文页签和按钮可继承这套序列，无需通过脚本逐字拆分。字体选择按字形覆盖范围回退；新增代码字体时需确认其中文字形不会抢先覆盖中文界面字体。验收时检查浏览器实际渲染字体，例如 Windows 下英文标题使用 `Cascadia Mono`，中文页签与“复原”按钮使用 `Microsoft YaHei`。

代码字体使用系统或本机已安装版本。字体名准确写作 `Consolas`。Windows Terminal 默认字体为 `Cascadia Mono`，不可用时回退到 `Consolas`；Apple 的现代代码字体为 `SF Mono`，`Menlo`、`Monaco` 保留为兼容回退。浏览器能否使用某个具名字体取决于本机安装与字体访问情况。

依据（2026-11-19 核对）：[Windows Terminal 字体设置](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/profile-appearance)、[Apple 字体说明 · SF Mono](https://developer.apple.com/fonts/)。

## 英文修饰字体

英文标题和需要衬线字形的强调文字可使用 `--font-serif`。优先使用本机的 Times New Roman，缺少该字体时回退到浏览器的通用 `serif`。三套主题共用 `"Times New Roman", serif` 字体序列。

## 小尺寸控件字号

按钮和页签使用 28 px 规格时，标签统一使用 `--font-size-control-sm`（12 px），单行行高为 16 px。

## 搜索框字号

搜索框的输入文字和占位文字统一为 14 px，由共享主题的 `--font-size-search` 定义。主题范围内，原生 `input[type="search"]` 和带 `role="searchbox"` 的输入框自动应用该字号。
