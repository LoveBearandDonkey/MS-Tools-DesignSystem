# 数字输入框 InputNumber

源自 Constraint Lens 的 `factor-stepper`。可直接填写数字，或用左右两个按钮按步长调整。加减号居中于 28 × 28 px 的按钮内，悬浮底色四边内缩 2 px。数字或加减按钮聚焦时，描边贴合整个数字框，外侧叠加 4 px、8% 不透明度的品牌色。告警时框体描边沿用告警色。组件和[滑动输入条 Slider](../slider-input/spec.md)共用数字框样式。

在 `.msds-number-input` 内用可见 `label` 关联 `input.msds-number-input__field[type="number"]`。将输入和两个 `type="button"` 的加减按钮放进 `.msds-number-input__control`。使用 `__decrement`、`__increment` 子类，并为按钮提供可访问名称。完整结构见[示例](example.html)。

通过 `ms-tools-design-system/number-input` 导入 `mountNumberInput`，传入根元素。静态项目可加载共享 CSS 并导入本目录的 `number-input.js`。

- 用 `min`、`max`、`step` 和 `value` 设置范围、步长与初始值。默认步长为 1。达到边界时相应按钮禁用，`step="any"` 时可直接录入任意小数。
- 输入可用方向键调整，按钮可用 Enter 或空格激活。按钮改变数值时，在数字框上派发冒泡的 `input` 和 `change`。直接填写时沿用浏览器的数值校验与表单提交行为。
- 用 `readonly` 设为只读，当前值仍可提交。可以用 `fieldset[disabled]` 禁用整个字段。用 `data-state="warning"` 开启告警样式，按需通过 `aria-describedby` 关联宿主提供的告警信息。
- 给 `--msds-number-input-field-width` 设置宽度可容纳较长数字，默认 48 px。宿主通过脚本修改输入值、范围或只读状态后，调用实例的 `sync()` 刷新按钮状态。卸载时调用 `destroy()`。
