/**
 * title: 更新与删除
 * desc: 切换步骤只修改 active，传入 undefined 删除该字段，保留 id、重复参数和锚点。
 */
import { useUrlQuery } from 'ec-hooks/react-router';
import { Button, Descriptions, Space } from 'antd';

import { withQueryDemo } from './withQueryDemo';

const Demo = () => {
  const [{ id, active }, setQuery] = useUrlQuery();
  return (
    <>
      <Descriptions column={1}>
        <Descriptions.Item label="id">
          <code>{JSON.stringify(id) ?? 'undefined'}</code>
        </Descriptions.Item>
        <Descriptions.Item label="active">
          <code>{JSON.stringify(active) ?? 'undefined'}</code>
        </Descriptions.Item>
      </Descriptions>
      <Space wrap>
        <Button
          onClick={() => {
            setQuery({ active: '2' });
          }}
        >
          切换到第二步
        </Button>
        <Button
          onClick={() => {
            setQuery({ active: undefined });
          }}
        >
          删除步骤
        </Button>
      </Space>
    </>
  );
};
export default withQueryDemo(Demo, 'id=7&active=1&tag=a&tag=b#detail');
