# 卡片选择

单选优先使用卡片选择，任务场景、框架和采集目标也可按需使用多选卡片。名称与描述均左对齐，名称默认使用 400 字重。选中时名称和描边均使用 `--brand-blue`，底色在卡片表面叠加 `--brand-fill`。

卡片描边宽度为 1 px。默认使用 `--divider-strong`，在计算主题中为 `#DFE5EF`。悬浮或选中时使用品牌蓝。

卡片内的描述在默认和选中状态下均使用三级文字色 `--msds-ink-tertiary`。

| 布局 | 结构 |
| --- | --- |
| 图标、名称与描述 | 给 `.msds-choice-card` 加上 `.msds-choice-card--stacked`，在 `__body` 中从上到下排列 `__icon` 和包裹 `__name`、`__description` 的文字块。 |
| 图标与名称 | 在 `__body` 中水平排列 `__icon` 和 `__name`。 |
| 仅名称 | 在 `__body` 中放置 `__name`。 |

上表的元素 class 均使用 `msds-choice-card` 前缀。装饰性 SVG 使用 `aria-hidden="true"`，装饰性图片使用空 `alt`。带描述时可通过 `aria-labelledby` 和 `aria-describedby` 指向名称与描述。

用 `label.msds-choice-card` 包裹内容和一个原生输入，外层由宿主用 `fieldset` 与 `legend` 标注选项组。单选组内的 `radio` 使用同一 `name`，圆点隐藏，卡片描边与底色显示选中状态，方向键在组内切换。多选将[多选框 Checkbox](../checkbox/spec.md) 的 `input.msds-checkbox__input` 放在 `__body` 之后，复选框显示在卡片右侧。描边随卡片描边色同步，选中且禁用时采用灰色描边。两种卡片均可点击整张卡片，也可用空格键操作。使用原生 `disabled` 表达禁用态。
