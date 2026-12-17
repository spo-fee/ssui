---
mobile: false
title: ScientificNumber
nav:
  title: assui
  path: /assui
group:
  title: 数据展示
  path: /data-display
---

# ScientificNumber 科学计数法数字

使用与 `numberUtils.formatNumber` 相同的配置展示数值。默认仅在正文使用科学计数法时提供 Tooltip，提示原始数值完整展开的十进制。

## 代码演示

切换数值、提示模式和展示配置，悬停查看完整值。普通小数显示 `12.35` 时，强制开启提示可查看原值 `12.345`。清空输入会使用占位；RTL 区域展示同一数值与单位的方向隔离效果。

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/Base.tsx"></code>

## 导入与用法

```tsx | pure
import { ScientificNumber } from 'assui';
import type { ScientificNumberProps } from 'assui';
// 也可按路径导入：import ScientificNumber from 'assui/es/scientific-number';

<ScientificNumber
  value="0.000012345"
  options={{ scientific: { min: '0.01', max: '1000000', fractionDigits: 2 } }}
  tooltipProps={{ placement: 'top' }}
/>
```

正文为 `1.23e-5`，Tooltip 为 `0.000012345`。

通过 `tooltipProps.title` 自定义提示内容，支持文本、React 节点或无参渲染函数：

```tsx | pure
<ScientificNumber
  value="0.000012345"
  options={{ scientific: { min: '0.01' } }}
  tooltipProps={{ title: <span>原始金额：0.000012345 USD</span> }}
/>
```

## API

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value | 原始数值，支持数字、数字字符串、BigNumber、null、undefined | numberUtils 的 Value | 必填 |
| options | 与 formatNumber 一致，包含 scientific、普通精度、舍入、前后缀、正号、千分位、空值和 LTR 配置 | OptionsConfig | 沿用 formatNumber 默认值 |
| tooltip | 不传时仅科学计数法启用；true 对所有结果启用；false 全部关闭 | boolean | 自动判断 |
| tooltipProps | Ant Design Tooltip 的浮层属性，支持通过 title 自定义内容；overlay、children 由组件控制 | Omit&lt;TooltipProps, 'overlay' \| 'children'&gt; | — |

`scientific.min` 和 `scientific.max` 分别可选，支持数字或数字字符串。使用舍入前绝对值严格比较；等于阈值或数值为 0 时保持普通展示。两侧均未配置时不启用科学计数法。`scientific.fractionDigits` 默认 2，独立于普通精度，支持 0 位。

`tooltipProps.title` 未传或为 `undefined` 时，Tooltip 显示完整数值，不按正文精度舍入或截断，沿用正文的前后缀、正号、千分位和 LTR 配置；科学计数法正文不分组。命中空值占位时，自动模式不启用提示，强制开启时默认提示使用同一占位，不附加前后缀。`emptyValue` 回调在一次格式化中仅接收一次原始值。

传入自定义 `title` 时直接使用该内容，不再附加数值格式配置。`0`、`null`、空字符串等值沿用 Ant Design Tooltip 的原生处理，不回退到完整数值。自定义内容不改变 `tooltip` 的三态规则；普通数值需要显示自定义提示时，设置 `tooltip={true}`。

`tooltip=false` 时直接展示正文，即使 `tooltipProps.open=true` 也不会启用浮层。空字符串占位保持为空，未增加可见文本或额外触发区域。组件只在 assui 提供。
