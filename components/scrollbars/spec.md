# 滚动条

从 [组件契约](component.json) 获取挂载结构和公开 API。挂载时视口内使用一个内容包裹层。替换包裹层会自动重新测量；替换视口或卸载组件时调用返回的清理函数。需要原生滚动条作为备用时，可在视口同时添加 `.msds-scrollbar`。

所有主题的滚动条只显示轨道与圆角滑块，垂直滚动条的上下端和水平滚动条的左右端均不得出现三角箭头按钮。原生滚动条需显式设置 `::-webkit-scrollbar-button { display: none; width: 0; height: 0; }`。Chromium 中若同时设置了非 `auto` 的 `scrollbar-width` / `scrollbar-color`，浏览器会优先采用标准属性而忽略 WebKit 部件样式；需要用 `@supports selector(::-webkit-scrollbar)` 对可见滚动区域将这两个属性改为 `auto`，再定义 8px 轨道、透明轨道底和 `--divider-strong` 圆角滑块。已使用 `scrollbar-width: none` 隐藏的滚动区域保持隐藏。自绘悬浮滚动条只绘制滑块，不增加任何箭头。

调优文档滚动区保持 `overflow: auto`，但隐藏浏览器原生滚动条：使用 `scrollbar-width: none`、`scrollbar-gutter: auto` 和 `::-webkit-scrollbar { display: none; width: 0; height: 0; }`。滚动区域的内容宽度不为滚动条预留空间，因此从无滚动到有滚动时，文档和工具栏不会横向跳动。

可见的滚动提示由 `attachOverlayScrollbar` 绘制在滚动容器的父级上，以绝对定位悬浮在右侧，不参与文档布局；不能用原生滚动条或 `scrollbar-gutter: stable` 挤占内容宽度。样式由本组件统一提供：轨道宽 `8px`、不接收指针事件；滑块宽 `6px`、左侧留 `1px`、圆角 `6px`，颜色取 `--divider-strong`，最小高度 `28px`。鼠标进入滚动区时显示，滚动时显示并在停止后约 `800ms` 淡出。

助手设置的 Skills、MCP、知识库列表与添加技能页也采用上述悬浮滚动条：原生滚动条隐藏，不预留宽度；列表的滚动提示只覆盖工具栏下方的内容显示区，分类切换及内容溢出时保持列表宽度不变。
