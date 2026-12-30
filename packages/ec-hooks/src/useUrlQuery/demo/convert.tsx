/**
 * title: 类型转换
 * desc: 试试 id=abc&enabled=no&name=007，比较非法值和字符串编号。
 */
import { useUrlQuery } from 'ec-hooks/react-router';
import { Descriptions } from 'antd';

import { withQueryDemo } from './withQueryDemo';

const Demo = () => {
  const [{ id, enabled, name }] = useUrlQuery({
    id: Number,
    enabled: Boolean,
    name: String,
  });
  return (
    <Descriptions column={1}>
      <Descriptions.Item label="id">
        <code>{JSON.stringify(id) ?? 'undefined'}</code>
      </Descriptions.Item>
      <Descriptions.Item label="enabled">
        <code>{JSON.stringify(enabled) ?? 'undefined'}</code>
      </Descriptions.Item>
      <Descriptions.Item label="name">
        <code>{JSON.stringify(name) ?? 'undefined'}</code>
      </Descriptions.Item>
    </Descriptions>
  );
};
export default withQueryDemo(Demo, 'id=0&enabled=false&name=007');
