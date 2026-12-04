# 面板规范

面板用于组织工作台中的导航、详情、设置等独立区域。

- **容器**使用 `.msds-panel`。默认圆角为 16 px，外侧边框为 1 px，颜色使用 `--divider-strong`。添加 `.msds-panel--borderless` 可取消外侧边框。
- **背景**默认使用 `--surface-1`，浅色主题为白色。相邻面板用标题和留白分组。用户明确指定渐变或磨砂背板时，使用[窗口与设置背板](../components/shell/spec.md)。
- **头部与标题**使用 `.msds-panel__header`，默认高 56 px，标题垂直居中，左右各留 16 px 与内容对齐。标题换行需要更多空间时，头部随内容增高。标题使用与页面结构相符的元素并添加 `.msds-panel-title`，默认字号为 16 px、字重为 700。
- **内容区**使用 `.msds-panel__body`，紧接在头部下方。顶部内边距为 4 px，左右和底部为 16 px。正文默认字号为 14 px。
- **语义**按面板职责使用 `section`、`aside` 或 `nav`。通过 `aria-labelledby` 将区域与可见标题关联。

```html
<aside class="msds-panel" aria-labelledby="details-title">
  <header class="msds-panel__header">
    <h2 class="msds-panel-title" id="details-title">运行详情</h2>
  </header>
  <div class="msds-panel__body">Step 耗时 2.39 s</div>
</aside>
```
