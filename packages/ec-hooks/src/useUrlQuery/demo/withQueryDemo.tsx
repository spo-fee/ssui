import { Input, Space, Typography } from 'antd';
import type { ComponentType, Context, ContextType } from 'react';
import {
  MemoryRouter,
  UNSAFE_LocationContext,
  useLocation,
  useNavigate,
} from 'react-router-dom';

// Dumi 自身可能已挂载路由。只在演示区隔离上下文，让各例拥有独立的历史记录。
const DemoLocation = UNSAFE_LocationContext as Context<ContextType<
  typeof UNSAFE_LocationContext
> | null>;

function QueryEditor() {
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <Input.Search
        key={search}
        addonBefore="?"
        aria-label="查询参数"
        defaultValue={search.slice(1)}
        enterButton="测试"
        onSearch={(value) => {
          navigate({ search: value.trim(), hash });
        }}
      />
      <Typography.Text code>{search + hash || '无查询参数'}</Typography.Text>
    </>
  );
}

export const withQueryDemo = (Demo: ComponentType, initialQuery: string) => {
  return function Example() {
    return (
      <DemoLocation.Provider value={null}>
        <MemoryRouter
          initialEntries={['/rules' + (initialQuery ? '?' + initialQuery : '')]}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <QueryEditor />
            <Demo />
          </Space>
        </MemoryRouter>
      </DemoLocation.Provider>
    );
  };
};
