# ec-hooks

React 18 查询参数 Hook。两个路由入口都使用具名导出。按项目使用的路由框架选择入口，无需同时安装两个路由框架。

- `ec-hooks/react-router` 提供 React Router 6 的 `useUrlQuery`。
- `ec-hooks/next` 提供 Next.js 14 Pages Router 的 `useUrlQuery`。
- `ec-hooks` 导出 `parseAsEnum`、`parseQuery`、`updateQuery` 及公共类型，不加载路由框架。

两个路由入口均支持 `useUrlQuery()`、`useUrlQuery<T>({ active: '1' })` 和解析器配置。普通模式按字符串读取。解析器模式使用 `QueryInput<typeof schema>` 约束写入与跳转参数。

在 ssui 根目录按贡献指南安装依赖并 bootstrap，运行 `yarn --cwd packages/ec-hooks build`、`yarn --cwd packages/ec-hooks test`。使用 `yarn dev` 查看 Dumi 的 hooks 分类。

```tsx
import { parseAsEnum, useUrlQuery } from 'ec-hooks/react-router';

const fields = { id: Number, active: parseAsEnum(['1', '2', '3']) };

export function useRuleQuery() {
  return useUrlQuery(fields);
}
```

[调用方式、解析规则和 Demo](https://github.com/spo-fee/ssui/blob/dev/packages/ec-hooks/src/useUrlQuery/index.md)

## 模块解析与验证

业务代码通过包名和路由子路径导入，无需拼接 `es/` 或 `lib/`。三个入口的 `import` 条件指向 `es/`，`require` 条件指向 `lib/`。两种入口分别提供匹配的类型声明。旧版 TypeScript 的 `moduleResolution: node` 通过 `typesVersions` 读取 `lib/` 下的声明。

构建会在 `es/` 中生成标记模块格式的 `package.json`，并补全相对导入的文件名。Umi 4 的依赖扫描会忽略 `exports`，因此也要保留 `react-router/package.json`，让扫描阶段能找到同一份构建产物。

在 ssui 根目录运行 `yarn --cwd packages/ec-hooks test:exports`，重新构建并验证原生 ESM、CommonJS、NodeNext 类型解析和 Umi 入口。
