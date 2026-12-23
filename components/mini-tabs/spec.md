# 迷你页签 Mini Tabs

嵌套页签时最次级页签，或当筛选用

样式源自组件预览右上角的主题切换器。按钮高 32 px，圆角 6 px。未选中项悬浮时使用中性浅底。选中使用 `--brand-fill` 品牌浅底和 `--brand-blue` 品牌文字色，选中项悬浮时使用 `--brand-fill-strong`。

- **切换面板**。容器使用 `.msds-mini-tabs`、`role="tablist"` 和可访问名称。按钮使用 `.msds-mini-tabs__tab`、`role="tab"` 和 `aria-selected`。用 `aria-controls` 和 `aria-labelledby` 连接页签与面板。宿主同步面板显隐和页签焦点。左右方向键切换，Home 和 End 跳到首末可用页签。
- **筛选**。容器使用 `.msds-mini-tabs`、`role="group"` 和可访问名称。各 `.msds-mini-tabs__tab` 按钮通过 `aria-pressed` 表达筛选是否应用。宿主更新筛选状态和结果。

按钮使用 `type="button"`，禁用时设置 `disabled`。
