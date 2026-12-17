import React, { useState } from 'react';
import { numberUtils } from 'aa-utils';
import { Input, Select, Space, Table } from 'antd';

const ScientificDemo = () => {
  const [value, setValue] = useState('0.000012345');
  const [min, setMin] = useState('0.01');
  const [max, setMax] = useState('1000000');
  const [fractionDigits, setFractionDigits] = useState(2);
  const scientific = { min: min || undefined, max: max || undefined, fractionDigits };
  const options = { scientific, isolateLtr: false };
  const rows = [
    { method: 'formatNumber', text: numberUtils.formatNumber(value, options) },
    {
      method: 'formatFixedFraction（普通精度 8 位）',
      text: numberUtils.formatFixedFraction(value, { ...options, fractionDigits: 8 }),
    },
    {
      method: 'formatPercent（乘以 100 后判断）',
      text: numberUtils.formatPercent(value, options),
    },
  ];

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <label>
        原始数值
        <Input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
          }}
        />
      </label>
      <Space wrap>
        <label>
          下限（留空不启用）
          <Input
            value={min}
            onChange={(event) => {
              setMin(event.target.value);
            }}
          />
        </label>
        <label>
          上限（留空不启用）
          <Input
            value={max}
            onChange={(event) => {
              setMax(event.target.value);
            }}
          />
        </label>
        <label>
          科学计数法小数位{' '}
          <Select
            value={fractionDigits}
            onChange={setFractionDigits}
            options={[0, 2, 3, 8].map((digits) => {
              return {
                value: digits,
                label: `${digits} 位`,
              };
            })}
          />
        </label>
      </Space>
      <Table
        rowKey="method"
        pagination={false}
        dataSource={rows}
        columns={[
          { title: '格式化入口', dataIndex: 'method' },
          {
            title: '输出',
            dataIndex: 'text',
            render: (text: string) => {
              return <code>{text}</code>;
            },
          },
        ]}
      />
    </Space>
  );
};

export default ScientificDemo;
