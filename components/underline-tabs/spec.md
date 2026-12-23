# 下划线页签 Underline Tabs

源自 InsightChat 的分析视图页签。当前页签的文字使用 700 字重，其他页签使用 400 字重。当前页签的文字和 2 px 高的下划线统一使用 `--brand-blue`，下划线四角均为 2 px 圆角。

在 `.msds-underline-tabs` 上设置 `role="tablist"` 和可访问名称。每个 `.msds-underline-tabs__tab` 是 `type="button"`、`role="tab"` 的按钮，用 `aria-controls` 指向面板，面板用 `aria-labelledby` 引用页签。宿主管理 `aria-selected`、面板的 `hidden` 和页签的 `tabindex`。左右方向键在可用页签间移动，Home 和 End 跳到首末可用页签。预览采用焦点移动时激活的方式。

跨页导航使用 `nav.msds-underline-tabs` 和带 `href` 的 `a.msds-underline-tabs__tab`。当前页链接用 `aria-current="page"` 标记。导航链接使用浏览器原生的 Tab 聚焦和 Enter 跳转。
