import React from 'react';
import {
  formatNumberDetails,
  type OptionsConfig,
  type Value,
} from 'aa-utils/lib/numberUtils';
import Tooltip, { type TooltipProps } from 'antd/lib/tooltip';

export interface ScientificNumberProps {
  /** 原始数值。 */
  value: Value;
  /** 与 formatNumber 一致的数值格式化配置。 */
  options?: OptionsConfig;
  /** 不传时仅科学计数法启用提示；true 全部开启，false 全部关闭。 */
  tooltip?: boolean;
  /** 浮层配置；title 未传时显示完整数值，触发节点由组件提供。 */
  tooltipProps?: Omit<TooltipProps, 'overlay' | 'children'>;
}

const ScientificNumber = ({
  value,
  options,
  tooltip,
  tooltipProps,
}: ScientificNumberProps) => {
  const result = formatNumberDetails(value, options);
  const showTooltip = tooltip ?? result.isScientific;
  const focusable = showTooltip && tooltipProps?.trigger?.includes('focus');
  const textNode = <span tabIndex={focusable ? 0 : undefined}>{result.text}</span>;

  if (showTooltip) {
    const title =
      tooltipProps?.title === undefined ? result.getFullText() : tooltipProps.title;
    return (
      <Tooltip {...tooltipProps} title={title} overlay={undefined}>
        {textNode}
      </Tooltip>
    );
  }

  return textNode;
};

export default ScientificNumber;
