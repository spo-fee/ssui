import BigNumber from 'bignumber.js';
import lodashIsNaN from 'lodash/isNaN';
import isNil from 'lodash/isNil';
import isNull from 'lodash/isNull';
import isUndefined from 'lodash/isUndefined';
import isolateLtrText from '../isolateLtrText';
import { HALF_UP, roundingModeMap } from './const/roundingModeMap';
import { digitLength, float2Fixed, strip } from './numberPrecision';
import { divide, minus, plus, times } from './numberPrecision/calculateFunc';

type RoundingModeConfig =
  | 'up'
  | 'down'
  | 'ceil'
  | 'floor'
  | 'halfUp'
  | 'halfDown'
  | 'halfEven'
  | 'halfCeil'
  | 'halfFloor';

export interface ScientificOptions {
  /** 绝对值小于此阈值时使用科学计数法；未配置时不判断下限。 */
  min?: number | string;
  /** 绝对值大于此阈值时使用科学计数法；未配置时不判断上限。 */
  max?: number | string;
  /** e 前的固定小数位数，默认 2，独立于普通小数精度。 */
  fractionDigits?: number;
}

export interface OptionsConfig {
  useGrouping?: boolean;
  usePlus?: boolean;
  roundingMode?: RoundingModeConfig;
  minFractionDigits?: number;
  maxFractionDigits?: number;
  /** 按舍入前的绝对值切换科学计数法，0 保持普通格式。 */
  scientific?: ScientificOptions;
  /** 字符串用于默认空值占位；回调接收原始值，返回字符串时占位，undefined 时正常格式化。 */
  emptyValue?: string | ((value: Value) => string | undefined);
  /** 展示前缀，不参与计算；命中空值占位时不展示。 */
  prefix?: string;
  /** 展示后缀，所需空格由调用方提供；命中空值占位时不展示。 */
  suffix?: string;
  /** 不传时自动隔离带正负号或非空后缀的数值；false 关闭，true 强制隔离（含占位）。 */
  isolateLtr?: boolean;
}

interface DefaultOptionsConfig extends OptionsConfig {
  roundingMode: RoundingModeConfig;
  minFractionDigits: number;
  maxFractionDigits: number;
}

export type Value = BigNumber.Value | null | undefined;

const defaultOptions: DefaultOptionsConfig = {
  useGrouping: false,
  usePlus: false,
  roundingMode: HALF_UP,
  minFractionDigits: 2,
  maxFractionDigits: 2,
};

const checkValue = (value: any) => {
  if (isNull(value) || isUndefined(value) || lodashIsNaN(value)) {
    return '0';
  }

  return value;
};

const resolveEmptyValue = (value: Value, emptyValue: OptionsConfig['emptyValue']) => {
  if (typeof emptyValue === 'function') {
    return emptyValue(value);
  }

  return isNil(value) || value === '' ? emptyValue : undefined;
};

interface FormatDisplayValueProps extends OptionsConfig {
  /** 内部数值标记；占位不参与自动隔离判断。 */
  isNumeric?: boolean;
}

const formatDisplayValue = (
  value: string,
  {
    prefix = '',
    suffix = '',
    isolateLtr,
    isNumeric = false,
  }: FormatDisplayValueProps = {},
) => {
  const displayValue = `${prefix}${value}${suffix}`;
  // 占位不参与自动判断；只由格式化数值的分支传入 isNumeric。
  const shouldIsolate =
    isolateLtr ??
    (isNumeric && (/^[+-]/.test(value) || /^[+-]$/.test(prefix.trim()) || suffix !== ''));
  return shouldIsolate ? isolateLtrText(displayValue) : displayValue;
};

/** 共用一次判空与数值解析，完整文本按需生成且不受展示精度限制。 */
export const formatNumberDetails = (value: Value, options?: OptionsConfig) => {
  const emptyValue = resolveEmptyValue(value, options?.emptyValue);
  if (emptyValue !== undefined) {
    const text = formatDisplayValue(emptyValue, { isolateLtr: options?.isolateLtr });
    return {
      text,
      isScientific: false,
      getFullText: () => {
        return text;
      },
    };
  }

  const val = checkValue(value);
  const {
    useGrouping,
    minFractionDigits,
    maxFractionDigits,
    usePlus,
    roundingMode,
    scientific,
  } = {
    ...defaultOptions,
    ...options,
  };

  const formatMethod = useGrouping ? 'toFormat' : 'toFixed';
  const numList = `${val}`.split('.');
  const decimalPart = numList[1] || '';
  const decimalPartLength = decimalPart.length;

  let resultFractionDigits: number = minFractionDigits;

  if (minFractionDigits !== maxFractionDigits) {
    if (decimalPartLength > maxFractionDigits) {
      resultFractionDigits = maxFractionDigits;
    } else if (decimalPartLength > minFractionDigits) {
      resultFractionDigits = decimalPartLength;
    } else {
      resultFractionDigits = minFractionDigits;
    }
  }

  const numberObj = new BigNumber(val);
  const absoluteValue = numberObj.abs();
  const isScientific =
    !!scientific &&
    numberObj.isFinite() &&
    !numberObj.isZero() &&
    ((scientific.min !== undefined && absoluteValue.lt(scientific.min)) ||
      (scientific.max !== undefined && absoluteValue.gt(scientific.max)));
  const formatValue = isScientific
    ? numberObj.toExponential(
        scientific.fractionDigits ?? 2,
        roundingModeMap[roundingMode],
      )
    : numberObj[formatMethod](resultFractionDigits, roundingModeMap[roundingMode]);
  const withPlus = usePlus && (isScientific ? numberObj.gt(0) : +val > 0);
  const displayOptions = { ...options, isNumeric: numberObj.isFinite() };

  return {
    text: formatDisplayValue(`${withPlus ? '+' : ''}${formatValue}`, displayOptions),
    isScientific,
    getFullText: () => {
      const fullValue = numberObj[formatMethod]();
      return formatDisplayValue(
        `${usePlus && numberObj.gt(0) ? '+' : ''}${fullValue}`,
        displayOptions,
      );
    },
  };
};

const formatNumber = (value: Value, options?: OptionsConfig): string => {
  return formatNumberDetails(value, options).text;
};

export interface FormatFixedFractionOptions
  extends Omit<OptionsConfig, 'minFractionDigits' | 'maxFractionDigits'> {
  fractionDigits?: number;
}

const formatFixedFraction = (value: Value, options?: FormatFixedFractionOptions) => {
  const { fractionDigits = 8, ...restOptions } = options || {};
  const resultOptions = {
    minFractionDigits: fractionDigits,
    maxFractionDigits: fractionDigits,
    ...restOptions,
  };
  return formatNumber(value, resultOptions);
};

export interface formatPercentOptions extends OptionsConfig {
  useUnit?: boolean;
}

const defaultPercentOptions = {
  useUnit: true,
};

const formatPercent = (value: Value, options?: formatPercentOptions) => {
  const val = checkValue(value);

  const { useUnit, emptyValue, ...restFormatNumberOptions } = {
    ...defaultPercentOptions,
    ...options,
  };

  // 使用换算前的原始值判断，后续 formatNumber 不再接收判空选项，避免重复调用回调。
  const emptyDisplayValue = resolveEmptyValue(value, emptyValue);
  if (emptyDisplayValue !== undefined) {
    return formatDisplayValue(emptyDisplayValue, {
      isolateLtr: restFormatNumberOptions.isolateLtr,
    });
  }

  const resultValue = times(val, 100);
  return formatNumber(resultValue, {
    ...restFormatNumberOptions,
    suffix: `${useUnit ? '%' : ''}${restFormatNumberOptions.suffix ?? ''}`,
  });
};

const isGreaterThan = (value: BigNumber.Value, base: BigNumber.Value) => {
  const numberObj = new BigNumber(value);
  return numberObj.isGreaterThan(base);
};

const isGreaterThanOrEqualTo = (value: BigNumber.Value, base: BigNumber.Value) => {
  const numberObj = new BigNumber(value);
  return numberObj.isGreaterThanOrEqualTo(base);
};

const isLessThan = (value: BigNumber.Value, base: BigNumber.Value) => {
  const numberObj = new BigNumber(value);
  return numberObj.isLessThan(base);
};

const isLessThanOrEqualTo = (value: BigNumber.Value, base: BigNumber.Value) => {
  const numberObj = new BigNumber(value);
  return numberObj.isLessThanOrEqualTo(base);
};

export default {
  formatNumber,
  formatPercent,
  formatFixedFraction,
  BigNumber,
  strip,
  plus,
  minus,
  times,
  divide,
  float2Fixed,
  digitLength,
  isLessThan,
  isLessThanOrEqualTo,
  isGreaterThan,
  isGreaterThanOrEqualTo,
};
