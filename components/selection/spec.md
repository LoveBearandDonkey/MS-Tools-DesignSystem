# 单选框 Radio

常规单选优先用[卡片选择](../choice-card/spec.md)。紧凑表单或明确需要圆点标记时使用单选框。[圆形标记参考 Ant Design Radio](https://ant.design/components/radio-cn/)。

使用 `label.msds-radio` 包裹 `input[type="radio"]` 和标签。给同组输入相同的 `name`，并用 `fieldset` 和 `legend` 或带可访问名称的 `role="radiogroup"` 标注分组。用户可点击标签，或用键盘方向键切换。用原生 `disabled` 禁用选项。

圆形标记尺寸为 16 px，标签与标记间距为 8 px，行高至少 24 px。默认用中性描边，悬浮时描边转为品牌蓝。选中时用品牌蓝实底和 6 px 白色圆点，悬浮时提亮底色。禁用时弱化标签文字。未选中时使用中性底色和描边，已选中时使用灰色实底和相同的白色圆点。键盘聚焦时显示焦点轮廓。

`.msds-select-row` 用于目录树或泳道高亮，内部的原生单选框采用透明行底。
