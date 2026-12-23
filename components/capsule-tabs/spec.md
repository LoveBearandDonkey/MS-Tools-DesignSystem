# 胶囊页签 Capsule Tabs

源自 FSDP Turbo「重计算与 Swap · 激活生命周期」的页面页签。外框沿用次要按钮的默认描边 `--button-secondary-border`，选中项使用 `--brand-blue` 实底，三套主题的选中文字均使用白色（`--msds-brand-on-fill`，`#fff`）。

| 规格 | 单行外框高度 | 选中块高度 | 附加 class |
| --- | --- | --- | --- |
| 常规（默认） | 32 px | 26 px | 省略尺寸 class |
| 大尺寸 | 40 px | 34 px | `.msds-capsule-tabs--large` |

两种规格的相邻页签间距均为 2 px。外框圆角半径为 8 px。选中块与外框之间留白 2 px，含 1 px 描边的内缩量为 3 px。选中块圆角半径为 8 px 减去 3 px 内缩量，即 5 px。外框和贴边选中块的圆角同心。窄容器中的长标签可换行并撑高控件，同组页签等高。

容器使用 `role="tablist"` 和可访问名称。每个 `.msds-capsule-tabs__tab` 是 `type="button"`、`role="tab"` 的按钮，用 `aria-controls` 指向面板，面板用 `aria-labelledby` 引用页签。宿主同步 `aria-selected`、面板的 `hidden` 和页签的 `tabindex`。左右方向键在可用页签间移动，Home 和 End 跳到首末可用页签。预览采用焦点移动时激活的方式。
