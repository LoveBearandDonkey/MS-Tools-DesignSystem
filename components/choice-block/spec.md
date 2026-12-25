# 分段控制器 Segmented

源自 Constraint Lens 的 `choice` 与 `ep-mode-choice`，用于在表单中展示少量互斥选项。组底色在浅色主题使用 `--divider-weak`，追光使用白色 5% 的 `--card-neutral-border`。单个选块悬浮时使用 `--divider-strong`。未选中文字使用二级文字色 `--foreground-secondary`。选中文字加粗，浅色主题使用品牌蓝 `--brand-blue`，深色主题使用一级文字色 `--foreground`，并以表面色和轻阴影凸显。每项至少 28 px 高，默认随选项内容确定整组宽度。

使用 `fieldset.msds-choice-block` 和 `legend` 命名选项组。把 `label.msds-choice-block__option` 放进 `.msds-choice-block__options`，每个标签包裹一个原生 `input[type="radio"]`。同组输入使用相同的 `name`，提交时返回选中输入的 `value`。

给组添加 `msds-choice-block--full-width` 可铺满容器，各选块等宽。可点击整块，Tab 聚焦选项组，方向键在组内切换。用 `checked` 设置初始选项，用原生 `disabled` 禁用单个选项或整个选项组。宿主可以监听原生 `change`。参见 [示例](example.html)。
