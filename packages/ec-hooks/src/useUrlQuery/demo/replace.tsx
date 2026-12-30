/**
 * title: 替换历史记录
 * desc: 先新增一条记录，再替换它。点击后退会直接回到最初的 id=7。
 */
import { useUrlQuery } from 'ec-hooks/react-router';
import { Button, Descriptions, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { withQueryDemo } from './withQueryDemo';

const Demo = () => {
  const [{ id }, pushQuery] = useUrlQuery({ id: Number });
  const [, replaceQuery] = useUrlQuery(undefined, { navigateMode: 'replace' });
  const navigate = useNavigate();
  return (
    <>
      <Descriptions column={1}>
        <Descriptions.Item label="id">
          <code>{JSON.stringify(id) ?? 'undefined'}</code>
        </Descriptions.Item>
      </Descriptions>
      <Space wrap>
        <Button
          onClick={() => {
            pushQuery({ id: 8 });
          }}
        >
          新增 id=8
        </Button>
        <Button
          onClick={() => {
            replaceQuery({ id: 9 });
          }}
        >
          替换为 id=9
        </Button>
        <Button
          onClick={() => {
            navigate(-1);
          }}
        >
          后退
        </Button>
      </Space>
    </>
  );
};
export default withQueryDemo(Demo, 'id=7');
