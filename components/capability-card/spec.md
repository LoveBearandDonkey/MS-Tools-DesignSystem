# 智能炫彩边框

以助手设置中“我的助手官方技能”徽章卡片的当前边框为标准，用于智能能力卡片。颜色取自助手头像 msinsightbotAvatar.png 的典型颜色，三套主题共用同一渐变。

| 色标位置 | 颜色 | HEX |
|---|---|---|
| `0%` | 珊瑚橙 | `#FF9275` |
| `28%` | 紫罗兰 | `#C477E9` |
| `52%` | 靛蓝 | `#6268F3` |
| `76%` | 天蓝 | `#35BCE9` |
| `100%` | 薄荷青 | `#64DBD3` |

```css
linear-gradient(115deg, #ff9275, #c477e9 28%, #6268f3 52%, #35bce9 76%, #64dbd3)
```

| 参数 | 标准值 |
|---|---|
| 边框宽度 | `1px` |
| 边框层不透明度 | `70%`（`opacity: .7`，仅作用于边框绘制层） |
| 圆角 | 继承容器圆角；当前徽章卡片为 `16px` |
| 卡片填充 | 独立使用主题表面色 `var(--surface-1)` |

组件使用 `.msds-capability-card::before` 绘制边框。容器设置 `position: relative` 和 `1px solid transparent` 边框；伪元素使用 `position: absolute; inset: -1px; padding: 1px; border-radius: inherit`，以 `mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)` 配合 `mask-composite: exclude` 裁出渐变描边，并设置 `pointer-events: none`。
