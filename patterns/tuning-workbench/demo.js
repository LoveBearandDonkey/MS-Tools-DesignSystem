import { mountTuningWorkbench } from './workbench.js';

const directories = [
  { id: 'baseline', name: '训练采集', runs: [
    { id: 'baseline-01', name: '基线配置', status: '已完成', metrics: [
      { label: 'Step 耗时', value: '2.81 s' },
      { label: '通信耗时', value: '614 ms' }
    ] },
    { id: 'baseline-02', name: '通信融合', status: '已完成', metrics: [
      { label: 'Step 耗时', value: '2.39 s' },
      { label: '通信耗时', value: '416 ms' }
    ] }
  ] },
  { id: 'validation', name: '回归验证', runs: [
    { id: 'validation-01', name: '稳定性验证', status: '采集中', metrics: [
      { label: '已采集步数', value: '16 / 24' }
    ] }
  ] },
  { id: 'new', name: '待采集目录', runs: [] }
];

mountTuningWorkbench(document.querySelector('[data-msds-workbench]'), directories);
