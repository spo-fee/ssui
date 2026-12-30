/**
 * title: 基础读取
 * desc: 无参读取全部查询参数，编号按字符串返回，保留前导零。重复参数只取第一个值。
 */
import { useUrlQuery } from 'ec-hooks/react-router';
import { Descriptions } from 'antd';

import { withQueryDemo } from './withQueryDemo';

const Demo = () => {
  const [{ id, active }] = useUrlQuery();
  return (
    <Descriptions column={1}>
      <Descriptions.Item label="id">
        <code>{JSON.stringify(id) ?? 'undefined'}</code>
      </Descriptions.Item>
      <Descriptions.Item label="active">
        <code>{JSON.stringify(active) ?? 'undefined'}</code>
      </Descriptions.Item>
    </Descriptions>
  );
};
export default withQueryDemo(Demo, 'id=007&id=12&active=2');
