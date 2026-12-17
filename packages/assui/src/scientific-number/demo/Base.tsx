import React, { useState } from 'react';
import { Input, Select, Space, Switch } from 'antd';
import { ScientificNumber } from 'assui';

const MODE_VALUE_MAP = {
  /** 根据格式化结果自动判断。 */
  auto: undefined,
  /** 强制开启。 */
  on: true,
  /** 强制关闭。 */
  off: false,
} as const;

type Mode = keyof typeof MODE_VALUE_MAP;

const Base = () => {
  const [value, setValue] = useState('0.000012345');
  const [tooltipMode, setTooltipMode] = useState<Mode>('auto');
  const [ltrMode, setLtrMode] = useState<Mode>('auto');
  const [useGrouping, setUseGrouping] = useState(true);
  const [usePlus, setUsePlus] = useState(false);
  const [suffix, setSuffix] = useState(' USD');
  const [prefix, setPrefix] = useState('');
  const [emptyValue, setEmptyValue] = useState('-');
  const options = {
    scientific: { min: '0.01', max: '1000000' },
    useGrouping,
    usePlus,
    prefix,
    suffix,
    emptyValue,
    isolateLtr: MODE_VALUE_MAP[ltrMode],
  };
  const tooltip = MODE_VALUE_MAP[tooltipMode];
  const modes = [
    { value: 'auto', label: '自动' },
    { value: 'on', label: '开启' },
    { value: 'off', label: '关闭' },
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
      <label>
        示例数值{' '}
        <Select
          style={{ width: 240 }}
          value={value}
          onChange={setValue}
          options={[
            { value: '0.000012345', label: '正极小值' },
            { value: '-0.000012345', label: '负极小值' },
            { value: '1234567.890123', label: '大数' },
            { value: '9007199254740993.123456789', label: '超安全整数的数字字符串' },
            { value: '12.345', label: '普通数值' },
            { value: '0', label: '零' },
            { value: '', label: '空值' },
          ]}
        />
      </label>
      <Space wrap>
        <label>
          Tooltip <Select value={tooltipMode} onChange={setTooltipMode} options={modes} />
        </label>
        <label>
          LTR <Select value={ltrMode} onChange={setLtrMode} options={modes} />
        </label>
        <label>
          千分位 <Switch checked={useGrouping} onChange={setUseGrouping} />
        </label>
        <label>
          正号 <Switch checked={usePlus} onChange={setUsePlus} />
        </label>
      </Space>
      <Space wrap>
        <label>
          前缀
          <Input
            value={prefix}
            onChange={(event) => {
              setPrefix(event.target.value);
            }}
          />
        </label>
        <label>
          后缀
          <Input
            value={suffix}
            onChange={(event) => {
              setSuffix(event.target.value);
            }}
          />
        </label>
        <label>
          空值占位
          <Input
            value={emptyValue}
            onChange={(event) => {
              setEmptyValue(event.target.value);
            }}
          />
        </label>
      </Space>
      <div>
        数值：
        <ScientificNumber
          value={value}
          options={options}
          tooltip={tooltip}
          tooltipProps={{ placement: 'top' }}
        />
      </div>
      <div dir="rtl" style={{ width: '100%', border: '1px solid #ddd', padding: 12 }}>
        الرصيد:{' '}
        <ScientificNumber
          value={value}
          options={options}
          tooltip={tooltip}
          tooltipProps={{ placement: 'bottom' }}
        />{' '}
        متاح
      </div>
    </Space>
  );
};

export default Base;
