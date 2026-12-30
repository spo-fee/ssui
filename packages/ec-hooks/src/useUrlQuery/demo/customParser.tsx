/**
 * title: 自定义解析器
 * desc: 规则 ID 只接受非负安全整数。试试 id=-1、id=1.5 和 id=。
 */
import { useUrlQuery } from 'ec-hooks/react-router';
import { Descriptions } from 'antd';

import { withQueryDemo } from './withQueryDemo';

const Demo = () => {
  const [{ id }] = useUrlQuery({
    id: (value) => {
      const n = Number(value);
      return /^\d+$/.test(value) && Number.isSafeInteger(n) ? n : undefined;
    },
  });
  return (
    <Descriptions column={1}>
      <Descriptions.Item label="id">
        <code>{JSON.stringify(id) ?? 'undefined'}</code>
      </Descriptions.Item>
    </Descriptions>
  );
};
export default withQueryDemo(Demo, 'id=123');
