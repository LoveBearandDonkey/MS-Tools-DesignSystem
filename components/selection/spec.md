# Radio 单选框

常规单选优先用[卡片选择](../choice-card/spec.md)。紧凑表单或明确需要圆点标记时使用 Radio 单选框。默认圆形描边使用 `--divider-strong`，在计算主题中为 `#DFE5EF`。选中时，描边与内部圆点均使用主题的 `--brand-blue`。标签文字沿用正文颜色，标签区域在默认、选中和悬浮时均保持透明。

使用 `label.msds-radio` 包裹 `input[type="radio"]` 和标签。给同组输入相同的 `name`，并用 `fieldset` 和 `legend` 或带可访问名称的 `role="radiogroup"` 标注分组。用户可点击标签，或用键盘方向键切换。用原生 `disabled` 禁用选项。

圆形标记尺寸为 16 px，标签与标记间距为 8 px，行高至少 24 px。键盘聚焦时显示焦点轮廓。原有 `.msds-select-row` 可继续用于目录树或泳道高亮，内部的原生单选框采用透明行底。
