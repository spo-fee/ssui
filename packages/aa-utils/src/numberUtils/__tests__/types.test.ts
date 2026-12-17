import numberUtils, { type ScientificOptions, type Value } from '../index';

it('三个入口接受共用科学计数法配置与现有数值类型', () => {
  const value: Value = new numberUtils.BigNumber('0.001');
  const scientific: ScientificOptions = { min: '0.01', max: 1000000, fractionDigits: 3 };
  const results: string[] = [
    numberUtils.formatNumber(value, { scientific }),
    numberUtils.formatFixedFraction(value, { scientific, fractionDigits: 8 }),
    numberUtils.formatPercent(value, { scientific, useUnit: false }),
  ];
  expect(results).toEqual(['1.000e-3', '1.000e-3', '0.10']);
});
