---
mobile: false
title: useUrlQuery
nav:
  title: hooks
  path: /hooks
  order: 1
group:
  title: hooks
  path: /hooks
  order: 1
---

# useUrlQuery

读取和更新 URL 查询参数。React Router 6 与 Next.js Pages Router 使用相同的解析规则，分别从对应入口导入。路径参数由各框架的路由 API 读取。

## 1. 代码演示

各示例使用独立的内存路由。修改查询参数后点击「测试」，不会改变文档地址。带引号的值为字符串。普通模式保留空字符串，解析器模式用 `undefined` 表示缺失或空串，用 `null` 表示解析失败。

### 1.1. 基础读取

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/index.tsx" ></code>

### 1.2. 约束字段名

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/queryKeys.tsx" ></code>

### 1.3. 默认值

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/defaultValue.tsx" ></code>

### 1.4. 类型转换

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/convert.tsx" ></code>

### 1.5. 枚举校验

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/enum.tsx" ></code>

### 1.6. 自定义解析器

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/customParser.tsx" ></code>

### 1.7. 更新与删除

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/updateQuery.tsx" ></code>

### 1.8. 替换历史记录

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/replace.tsx" ></code>

### 1.9. 路由跳转参数

<code hideActions='["CSB", "EXTERNAL"]' src="./demo/ruleQuery.tsx" ></code>

## 2. API

### 2.1. useUrlQuery(config?, options?)

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| config | 字符串默认值或字段解析器，不可混用 | `Record<string, string> \| QuerySchema` | 不传时读取全部查询参数 |
| options.navigateMode | 新增或替换历史记录 | `'push' \| 'replace'` | `'push'` |
| options.shallow | Next.js 同页跳转时保留当前数据 | `boolean` | `true` |
| options.scroll | Next.js 导航时滚动到顶部 | `boolean` | `false` |

返回 `[query, setQuery]`。两个入口都只提供具名导出，请使用 `import { useUrlQuery }`。重复参数取首值。

**普通模式** 支持无参调用、泛型约束字段名、字符串默认值。泛型只约束字段名，读取类型始终是 `string | undefined`。写入可传字符串、数值、布尔值或 `undefined`。

```tsx | pure
import { useUrlQuery } from 'ec-hooks/react-router';

interface RuleUrlQuery {
  id?: string;
  active?: string;
}

const [query] = useUrlQuery();
const [{ id, active }] = useUrlQuery<RuleUrlQuery>({ active: '1' });
const [, setQuery] = useUrlQuery(undefined, { navigateMode: 'replace' });
```

**解析器模式** 只读取已配置的字段。读取结果为 `ParsedQuery<typeof schema>`，路由跳转和写入参数使用 `QueryInput<typeof schema>`。解构默认值只对 `undefined` 生效。

| URL | 普通模式 `{ active: '1' }` | 解析器模式 `{ active: parseAsEnum(['1', '2', '3']) }` | 解析后解构 `active = '1'` |
| --- | --- | --- | --- |
| 无参数 | `'1'` | `undefined` | `'1'` |
| `?active` | `undefined` | `undefined` | `'1'` |
| `?active=` | `''` | `undefined` | `'1'` |
| `?active=2` | `'2'` | `'2'` | `'2'` |
| `?active=4` | `'4'` | `null` | `null` |

### 2.2. 字段解析

| 配置 | 非空输入 | 结果 |
| --- | --- | --- |
| `String` | `007` | 字符串 `'007'` |
| `Number` | `0`、`-1.5` | 十进制整数或小数（如 `0.5`），不接受科学计数法、`.5` 或 `1.`，绝对值不超过安全整数上限 |
| `Boolean` | `true`、`1`、`false`、`0` | 布尔值 |
| `parseAsEnum(['1', '2', '3'])` | `2` | 字符串 `'2'`，类型保留字面量联合 |
| `parseAsEnum([0, 1])` | `0` | 数字 `0` |
| 自定义解析器 | 非空字符串 | 返回字符串、数字或布尔值，返回 null 或 undefined 表示非法 |

缺失或空字符串读作 `undefined`，非空但解析失败读作 `null`。例如 `?id=abc` 不应触发新建流程。只读声明过的字段，重复键取首值。编号需要保留前导零时用 `String`。若要求非负整数，请单独校验，避免把小数当成 ID。

### 2.3. 更新参数

`setQuery` 局部合并参数，写入 `undefined` 删除该字段并恢复其默认值，不接受 `null`，未指定的重复参数和 hash 保留。React Router 还保留 location.state。要一起更新多个字段，在一次调用中传入。默认新增历史记录，传入 `{ navigateMode: 'replace' }` 可替换当前记录。

### 2.4. Next.js Pages Router

```tsx | pure
import { parseAsEnum, useUrlQuery } from 'ec-hooks/next';

const fields = { active: parseAsEnum(['1', '2', '3']), enabled: Boolean };

const useSettings = () => {
  return useUrlQuery(fields, { navigateMode: 'replace', shallow: true, scroll: false });
};
```

此入口使用 `next/router`。服务端渲染、客户端首次挂载前及路由未就绪时返回空查询对象，此时不应用普通模式的默认值，写入无效。依赖查询参数的请求应等路由就绪并校验参数后再发起。仅读取 `asPath` 中的查询部分，不混入动态路径字段。默认浅导航且不滚动，导航发起后返回 Next.js 的 Promise。需要重新执行页面数据获取时传 `shallow: false`。不适用于 App Router。
