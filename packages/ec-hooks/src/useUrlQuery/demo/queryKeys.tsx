/**
 * title: 约束字段名
 * desc: 泛型只约束可读写的字段名，运行时不会过滤 source 或转换字段值。
 */
import { useUrlQuery } from 'ec-hooks/react-router';
import { Descriptions } from 'antd';

import { withQueryDemo } from './withQueryDemo';

interface AgentAccountLinkQueryType {
  chainId?: string;
  accountId?: string;
}

const Demo = () => {
  const [urlQuery] = useUrlQuery<AgentAccountLinkQueryType>();
  return (
    <Descriptions column={1}>
      <Descriptions.Item label="urlQuery.chainId">
        <code>{JSON.stringify(urlQuery.chainId) ?? 'undefined'}</code>
      </Descriptions.Item>
      <Descriptions.Item label="urlQuery.accountId">
        <code>{JSON.stringify(urlQuery.accountId) ?? 'undefined'}</code>
      </Descriptions.Item>
    </Descriptions>
  );
};
export default withQueryDemo(Demo, 'chainId=007&accountId=1024&source=list');
