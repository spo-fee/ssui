import numberUtils, { formatNumberDetails, type OptionsConfig } from '../index';

const { formatNumber, formatFixedFraction, formatPercent, BigNumber } = numberUtils;
const scientific = { min: '0.01', max: '1000000' };

it.each([undefined, {}, { fractionDigits: 4 }])(
  '未配置阈值时保持普通格式：%j',
  (config) => {
    for (const value of [
      '0.000012345',
      '1234567.89',
      0,
      -0,
      null,
      undefined,
      '',
      NaN,
      Infinity,
    ]) {
      expect(formatNumber(value, { scientific: config })).toBe(formatNumber(value));
      expect(formatNumberDetails(value, { scientific: config }).isScientific).toBe(false);
    }
  },
);

it.each([
  ['0.001', { min: 0.01 }, '1.00e-3', true],
  ['0.01', { min: 0.01 }, '0.01', false],
  ['1000000', { min: 0.01 }, '1000000.00', false],
  ['0.001', { max: 1000000 }, '0.00', false],
  ['1000000', { max: 1000000 }, '1000000.00', false],
  ['1000001', { max: 1000000 }, '1.00e+6', true],
  ['-0.001', scientific, '-1.00e-3', true],
  ['-0.01', scientific, '-0.01', false],
  ['-1000000', scientific, '-1000000.00', false],
  ['-1000001', scientific, '-1.00e+6', true],
  ['12.5', scientific, '12.50', false],
  ['0.001', { min: 0 }, '0.00', false],
  ['1', { max: 0 }, '1.00e+0', true],
] as const)('按舍入前绝对值严格比较：%s，%j', (value, config, text, expected) => {
  const result = formatNumberDetails(value, { scientific: config, isolateLtr: false });
  expect(result.text).toBe(text);
  expect(result.isScientific).toBe(expected);
});

it('先判断阈值再舍入尾数，完整文本保留原值', () => {
  const result = formatNumberDetails('0.009999', { scientific });
  expect(result.text).toBe('1.00e-2');
  expect(result.isScientific).toBe(true);
  expect(result.getFullText()).toBe('0.009999');
});

it.each([
  [undefined, '1.00e+8'],
  [0, '1e+8'],
  [3, '1.000e+8'],
])('科学计数法固定精度 %s', (fractionDigits, text) => {
  expect(
    formatNumber('100000000', { scientific: { ...scientific, fractionDigits } }),
  ).toBe(text);
});

it.each([
  ['halfUp', '1.24e-3', '-1.24e-3'],
  ['down', '1.23e-3', '-1.23e-3'],
  ['up', '1.24e-3', '-1.24e-3'],
  ['ceil', '1.24e-3', '-1.23e-3'],
  ['floor', '1.23e-3', '-1.24e-3'],
  ['halfDown', '1.23e-3', '-1.23e-3'],
  ['halfEven', '1.24e-3', '-1.24e-3'],
  ['halfCeil', '1.24e-3', '-1.23e-3'],
  ['halfFloor', '1.23e-3', '-1.24e-3'],
] as const)('复用舍入方式 %s', (roundingMode, positive, negative) => {
  const before = BigNumber.config({});
  const options = { scientific, roundingMode, isolateLtr: false };
  expect(formatNumber('0.001235', options)).toBe(positive);
  expect(formatNumber('-0.001235', options)).toBe(negative);
  expect(BigNumber.config({})).toEqual(before);
});

it('固定小数封装独立控制普通精度和科学精度', () => {
  expect(formatFixedFraction('12.5', { scientific })).toBe('12.50000000');
  expect(formatFixedFraction('0.001', { scientific })).toBe('1.00e-3');
  expect(
    formatFixedFraction('0.001', {
      fractionDigits: 8,
      scientific: { ...scientific, fractionDigits: 0 },
    }),
  ).toBe('1e-3');
});

it.each([0, -0, '0', '-0', null, undefined, '', NaN, Infinity, -Infinity, 'NaN'])(
  '零、空值及非有限值沿用原结果：%s',
  (value) => {
    const result = formatNumberDetails(value, { scientific });
    expect(result.text).toBe(formatNumber(value));
    expect(result.isScientific).toBe(false);
  },
);

it('数字字符串精确比较，完整文本展开原始科学计数法输入', () => {
  const result = formatNumberDetails('9007199254740993.123456789', {
    scientific: { max: '9007199254740993.123456788' },
  });
  expect(result.isScientific).toBe(true);
  expect(result.text).toBe('9.01e+15');
  expect(result.getFullText()).toBe('9007199254740993.123456789');
  expect(formatNumberDetails('1.2345e-25', { scientific }).getFullText()).toBe(
    '0.00000000000000000000000012345',
  );
});

it('科学计数法正文不分组，完整文本沿用装饰和千分位', () => {
  const result = formatNumberDetails('1234567.890123', {
    scientific,
    prefix: '余额：',
    suffix: ' USD',
    usePlus: true,
    useGrouping: true,
  });
  expect(result.text).toBe('\u2066余额：+1.23e+6 USD\u2069');
  expect(result.getFullText()).toBe('\u2066余额：+1,234,567.890123 USD\u2069');
});

it('极小正数的正号不会因转换为 number 下溢而丢失', () => {
  const result = formatNumberDetails('1e-400', {
    scientific,
    usePlus: true,
    isolateLtr: false,
  });
  expect(result.text).toBe('+1.00e-400');
  expect(result.getFullText()).toBe(`+0.${'0'.repeat(399)}1`);
});

it.each([undefined, false, true])(
  '正文与完整文本分别遵循 isolateLtr=%s',
  (isolateLtr) => {
    const result = formatNumberDetails('-0.000012345', { scientific, isolateLtr });
    expect(result.text).toBe(isolateLtr === false ? '-1.23e-5' : '\u2066-1.23e-5\u2069');
    expect(result.getFullText()).toBe(
      isolateLtr === false ? '-0.000012345' : '\u2066-0.000012345\u2069',
    );
    expect(formatNumber('0.001', { scientific, isolateLtr })).toBe(
      isolateLtr ? '\u20661.00e-3\u2069' : '1.00e-3',
    );
  },
);

it.each([
  ['-', '\u2066-\u2069'],
  ['', ''],
  [undefined, '\u2066[1.23e-5]\u2069'],
])('正文与完整文本共用一次 emptyValue 回调：%s', (placeholder, expectedText) => {
  const emptyValue = jest.fn(() => {
    return placeholder;
  });
  const result = formatNumberDetails('0.000012345', {
    scientific,
    emptyValue,
    prefix: '[',
    suffix: ']',
    isolateLtr: true,
  });
  expect(result.text).toBe(expectedText);
  expect(result.getFullText()).toBe(
    placeholder === undefined ? '\u2066[0.000012345]\u2069' : result.text,
  );
  result.getFullText();
  expect(emptyValue).toHaveBeenCalledTimes(1);
  expect(emptyValue).toHaveBeenCalledWith('0.000012345');
});

it('占位优先于数值判定，原始零可自定义占位', () => {
  expect(
    formatNumber(0, {
      scientific,
      emptyValue: (value) => {
        return value === 0 ? '-' : undefined;
      },
    }),
  ).toBe('-');
  const result = formatNumberDetails(null, { scientific, emptyValue: '1.23e-5' });
  expect(result.isScientific).toBe(false);
  expect(result.getFullText()).toBe('1.23e-5');
});

it('普通数值强制提示所用完整文本不受正文精度影响', () => {
  const result = formatNumberDetails('12.345');
  expect(result.text).toBe('12.35');
  expect(result.getFullText()).toBe('12.345');
});

it('仅格式化正文时不提前生成完整文本', () => {
  const toFixed = jest.spyOn(BigNumber.prototype, 'toFixed');
  try {
    expect(formatNumber('1e-25', { scientific })).toBe('1.00e-25');
    expect(toFixed).not.toHaveBeenCalled();
    const result = formatNumberDetails('1e-25', { scientific });
    result.getFullText();
    expect(toFixed).toHaveBeenCalledTimes(1);
    expect(toFixed).toHaveBeenCalledWith();
  } finally {
    toFixed.mockRestore();
  }
});

it('百分比封装自然透传配置，按乘百后数值判断，原始回调仍只执行一次', () => {
  const emptyValue = jest.fn(() => {
    return undefined;
  });
  const options: OptionsConfig = { scientific, emptyValue, isolateLtr: false };
  expect(formatPercent('0.000001', options)).toBe('1.00e-4%');
  expect(emptyValue).toHaveBeenCalledTimes(1);
  expect(emptyValue).toHaveBeenCalledWith('0.000001');
  expect(formatPercent('0.000001', { scientific, useUnit: false })).toBe('1.00e-4');
  expect(formatPercent('0.0001', { scientific, isolateLtr: false })).toBe('0.01%');
  expect(formatPercent('0.000001', { isolateLtr: false })).toBe('0.00%');
  expect(formatPercent(null, { scientific, emptyValue: '-', suffix: ' /年' })).toBe('-');
});
