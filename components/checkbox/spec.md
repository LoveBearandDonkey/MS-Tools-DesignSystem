# 多选框 Checkbox

用 `label.msds-checkbox` 包裹一个原生 `input.msds-checkbox__input[type="checkbox"]` 和可见标签。多个输入可用同一 `name` 分别提交选中的值。使用 `checked` 设置初始选中项，使用 `disabled` 禁用。可点击标签，或用 Tab 聚焦后按空格切换。

标记为 16 px 方框，圆角为 4 px。默认采用中性描边，悬浮时描边转为品牌蓝。选中时采用品牌蓝实底和白色勾，悬浮时提亮底色。半选使用中性方框配 8 px 品牌蓝方块，设置输入元素的 `indeterminate` DOM 属性即可显示。键盘聚焦时显示焦点轮廓。[基础标记样式参考 Ant Design Checkbox](https://ant-design.antgroup.com/components/checkbox-cn/)。

禁用且选中时沿用选中态的白色勾和实底方框，实底和描边改用灰色 `--foreground-disabled`。禁用且未选中时使用中性底色，禁用且半选时在中性底色上显示灰色方块。

嵌入[卡片选择](../choice-card/spec.md)时，以卡片轮廓表示键盘焦点。复选框描边随卡片边框色同步，选中且禁用时使用灰色描边。
