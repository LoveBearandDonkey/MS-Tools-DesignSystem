# 面板

容器用 `.msds-panel`，头部用 `header.msds-panel__header`，标题用 `.msds-panel-title`。头部默认高 56 px，标题默认 16 px、700 字重。将头部下方的内容放在 `.msds-panel__body` 内，顶部内边距为 4 px，左右和底部为 16 px，默认正文字号为 14 px。宿主选择与页面结构相符的标题元素，并用 `aria-labelledby` 将区域关联到可见标题。

默认样式和标题结构见[面板规范](../../principles/panels.md)。添加 `.msds-panel--borderless` 可取消外侧边框。两种用法见 [HTML 示例](example.html)。
