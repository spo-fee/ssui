/**
 * title: 枚举校验
 * desc: active 允许字符串 1、2、3，status 允许数字 0、1。输入 active=4&status=2 查看非法值。
 */
import { parseAsEnum, useUrlQuery } from 'ec-hooks/react-router';
import { Descriptions } from 'antd';

import { withQueryDemo } from './withQueryDemo';

const Demo = () => {
  const [{ active, status }] = useUrlQuery({
    active: parseAsEnum(['1', '2', '3']),
    status: parseAsEnum([0, 1]),
  });
  return (
    <Descriptions column={1}>
      <Descriptions.Item label="active">
        <code>{JSON.stringify(active) ?? 'undefined'}</code>
      </Descriptions.Item>
      <Descriptions.Item label="status">
        <code>{JSON.stringify(status) ?? 'undefined'}</code>
      </Descriptions.Item>
    </Descriptions>
  );
};
export default withQueryDemo(Demo, 'active=2&status=0');
