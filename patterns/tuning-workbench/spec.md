# 调优工作台

用于目录、运行记录和详情联动的工具页面。模式复用面板、卡片选择、品牌标签和原生滚动条。桌面并排呈现三个区域，窄屏顺序堆叠。目录和记录用卡片显示选项，保留原生单选组和方向键切换。

工作台三个区域共用 `--surface-1` 背景，浅色主题为白色。各区域沿用[面板规范](../../principles/panels.md)的圆角、内边距、头部和边框。选中的卡片以品牌色描边和浅底突出。用户明确指定渐变或磨砂背板时，可在工作台外层添加 `.msds-shell`。详见[窗口与设置背板](../../components/shell/spec.md)。

## 接入

1. 加载共享 CSS 与 `ms-tools-design-system/patterns/tuning-workbench.css`。静态项目取本目录的 `styles.css`，以及共享 `styles.css` 和它的依赖。
2. 从 [example.html](example.html) 复制工作台结构，保留 `data-*-list`、`data-run-*` 和状态槽位。在主题范围内挂载工作台。
3. 在数据就绪时调用 `mountTuningWorkbench(root, directories, { onSelect })`，并在卸载、替换视图或重新获取数据时调用返回的 `cleanup()`。每次挂载先选择第一个目录及其首条记录。`onSelect` 只在用户更改选择时触发，回调收到 `{ directoryId, runId }`。空目录的 `runId` 为 `null`。

```js
import { mountTuningWorkbench } from 'ms-tools-design-system/patterns/tuning-workbench';

const cleanup = mountTuningWorkbench(document.querySelector('[data-msds-workbench]'), [
  {
    id: 'capture',
    name: '训练采集',
    runs: [{
      id: 'run-01',
      name: '基线配置',
      status: '已完成',
      metrics: [{ label: 'Step 耗时', value: '2.81 s' }]
    }]
  }
], { onSelect: ({ directoryId, runId }) => console.log(directoryId, runId) });
```

目录 ID 在工作台内唯一，运行 ID 在当前目录内唯一，均为字符串。`name`、`status`、`label` 和 `value` 以文本渲染。请求数据、权限、指标定义及下一步操作由宿主负责。模式的状态和使用边界见 [pattern.json](pattern.json)。

独立预览从 `demo.js` 读取预置运行记录。接入后，宿主向 `mountTuningWorkbench` 传入自己的记录和指标。
