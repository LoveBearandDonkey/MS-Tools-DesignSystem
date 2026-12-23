# 开关 Switch

源自 InsightChat 助手设置中的通用开关。控件为 36 × 20 px，关闭时轨道使用 `--divider-strong`，开启时使用品牌色轨道。滑块指示开关位置。减少动态效果的设置会关闭切换动画。

使用 `<button type="button" class="msds-switch" role="switch">`，配合关联的 `label`、`aria-label` 或 `aria-labelledby` 提供稳定名称。添加 `aria-checked="true"` 或 `aria-checked="false"` 表达状态。宿主响应按钮的 `click` 事件并更新属性，原生按钮可用 Enter 或空格键激活。不可操作时使用原生 `disabled`。
