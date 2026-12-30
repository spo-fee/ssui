/**
 * title: 默认值
 * desc: 分别测试 active、active= 和 active=4，比较两种默认值的行为。
 */
import { parseAsEnum, useUrlQuery } from 'ec-hooks/react-router';
import { Descriptions } from 'antd';

import { withQueryDemo } from './withQueryDemo';

const Demo = () => {
  const [{ active: raw }] = useUrlQuery({ active: '1' });
  const [{ active = '1' }] = useUrlQuery({
    active: parseAsEnum(['1', '2', '3']),
  });
  return (
    <Descriptions column={1}>
      <Descriptions.Item label="普通模式（配置默认值）">
        <code>{JSON.stringify(raw) ?? 'undefined'}</code>
      </Descriptions.Item>
      <Descriptions.Item label="解析器模式（解构默认值）">
        <code>{JSON.stringify(active) ?? 'undefined'}</code>
      </Descriptions.Item>
    </Descriptions>
  );
};
export default withQueryDemo(Demo, '');
