# Checkbox 多选框

Checkbox 从卡片选择的多选样式提取。独立使用时，用 `label.msds-checkbox` 包裹一个原生 `input.msds-checkbox__input[type="checkbox"]` 和可见标签。多个输入可用同一 `name` 分别提交选中的值。使用 `checked` 设置初始选中项，使用 `disabled` 禁用。可点击标签，或用 Tab 聚焦后按空格切换。

默认边框使用强分割线 `--divider-strong`。悬浮、选中和半选时边框使用品牌色。半选通过设置输入元素的 `indeterminate` 属性表达。嵌入[卡片选择](../choice-card/spec.md)时，复选框继承卡片边框色。
