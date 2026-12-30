/**
 * title: 路由跳转参数
 * desc: 根据同一份规则配置推导读写类型。点击编辑按钮同时写入规则 ID 和步骤。
 */
import { parseAsEnum, type QueryInput, useUrlQuery } from 'ec-hooks/react-router';
import { Button, Descriptions, Space } from 'antd';

import { withQueryDemo } from './withQueryDemo';

const ruleQuery = { id: Number, active: parseAsEnum(['1', '2', '3']) };
type RuleUrlQuery = QueryInput<typeof ruleQuery>;
const Demo = () => {
  const [{ id, active }, setQuery] = useUrlQuery(ruleQuery);
  const target: RuleUrlQuery = { id: 7, active: '2' };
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
            setQuery(target);
          }}
        >
          编辑规则 7
        </Button>
        <Button
          onClick={() => {
            setQuery({ id: undefined, active: undefined });
          }}
        >
          新建规则
        </Button>
      </Space>
    </>
  );
};
export default withQueryDemo(Demo, 'source=list');
