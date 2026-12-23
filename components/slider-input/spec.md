# 滑动输入条 Slider

数字输入变体源自 Constraint Lens 原型的 Control 区域，支持用数字框与加减按钮精确录入。仅显示当前值的变体源自 msModeling 部署方案评估的 Prefix Cache 命中率控件，拖动和键盘操作都会实时更新结果。两种变体共用主题、轨道和可选状态。

## 结构与配置

在 [示例](example.html) 中查看完整 HTML。通过包入口 `ms-tools-design-system/slider-input` 导入 `mountSliderInput` 并在元素就绪后调用。静态接入可导入本目录的 `slider-input.js`。

| 配置 | 用法 | 默认 |
| --- | --- | --- |
| 变体 | 根元素加 `data-variant="value-only"`，在 `.msds-slider-input__controls` 中放置 `output.msds-slider-input__output`，省略数字框和加减按钮。 | 数字输入。 |
| 布局 | 根元素加 `data-layout="inline"`，把数字框或结果和锁按钮放到滑动条右侧，标签独占上方一行。 | 标签及数值在上，滑动条在下。 |
| 锁定 | 在控件组内放入 `.msds-slider-input__lock`。可用 `aria-pressed="true"` 指定初始锁定。 | 解锁。省略锁按钮即可隐藏锁定功能。 |
| 分段步进 | 挂载时传入 `stepSegments`，每段由 `{ max, step }` 描述。 | 滑动条使用基础步长。 |
| 告警 | 根元素加 `data-state="warning"`，使用语义红高亮数字框或结果及轨道进度。可提供 `.msds-slider-input__message` 并让输入用 `aria-describedby` 关联。动态告警可在消息元素上设置 `aria-live="polite"`。 | 常态。移除属性并清空消息即可恢复。 |

滑轨高 4 px，未填充段使用 `--divider-strong`。滑块默认直径 16 px，描边宽 2 px，随滑块一起缩放。滑动条悬浮时滑块放大到 18 px，按下或拖动时放大到 20 px，两种状态都显示 4 px 宽、8% 不透明度的外圈。滑轨填充段、滑块描边和外圈共用同一色值，常态用 `--brand-blue`，告警态用 `--danger`。状态过渡为 150 ms，开启系统的减少动态效果设置时直接切换状态。

在数字框或仅显示当前值变体的滑动条上配置有限数值的 `min` 和 `max`，以及正数 `step`（省略时为 1）。范围长度须为步长的整数倍。初始 `value` 省略时取最小值。用可见标签为输入提供可访问名称。加减与锁按钮用 `type="button"` 和可访问名称。

仅显示当前值时，用 `output[for]` 关联滑动条的 ID。可用 `formatValue(value)` 补充单位，例如 `value => value + '%'`。默认显示数字。滑动条通过 `aria-valuetext` 提供相同的格式化结果，示例中的 `output` 使用 `aria-hidden="true"` 避免重复播报。

```js
import { mountSliderInput } from 'ms-tools-design-system/slider-input';

const control = mountSliderInput(element, {
  stepSegments: [
    { max: 16, step: 1 },
    { max: 64, step: 4 },
    { max: 128, step: 16 }
  ]
});
```

每段在轨道中占等宽，起点为 `min` 或上一段的终点。段终点必须落在该段步进上，最后一段终点须等于 `max`，段步长须是基础步长的整数倍。分段作用于拖动和滑动条的键盘操作。数字框保留精确值，滑块指向最近的档位。仅显示当前值时，外部设置的值也会对齐到最近的档位。

## 交互与状态

- 给数字框或仅显示当前值的滑动条设置 `name`，表单会提交实际数值。监听对应输入冒泡的 `input` 和 `change` 事件，读取实例的 `control.value`。直接录入时浏览器会派发原生的 `input`，提交编辑时组件将值对齐到有效范围和步长，空值恢复到上一个有效值。
- 锁定后仍可提交表单和查看当前值。点击锁按钮时，根元素派发 `msds-slider-input-lock-change`，携带 `detail.locked`。锁按钮保留同一可访问名称，由 `aria-pressed` 表达是否锁定。
- 使用原生 `fieldset[disabled]` 禁用整个控件。键盘可用 Tab 聚焦，方向键调整滑动条，Home 和 End 跳到端点，按钮可用 Enter 或空格激活。
- `control.setValue(value)` 同步外部数值，`control.setLocked(locked)` 同步外部锁定状态。两者均为静默更新。分段配置在挂载时读取，实例卸载时调用 `control.destroy()` 移除监听器。
