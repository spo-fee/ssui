import React from 'react';
import type { ScientificNumberProps as PublicProps } from '../../index';
import ScientificNumber, { type ScientificNumberProps } from '../index';
import numberUtils, { type OptionsConfig, type Value } from 'aa-utils/lib/numberUtils';

it('组件复用数值类型和配置，提示内容由组件提供', () => {
  const value: Value = new numberUtils.BigNumber('0.001');
  const options: OptionsConfig = { scientific: { min: '0.01' } };
  const props: PublicProps = {
    value,
    options,
    tooltip: true,
    tooltipProps: { placement: 'bottom' },
  };
  expect(<ScientificNumber {...props} />).toBeTruthy();
  const invalidTitle: ScientificNumberProps['tooltipProps'] = {
    // @ts-expect-error 提示内容由组件生成。
    title: 'custom',
  };
  const invalidOverlay: ScientificNumberProps['tooltipProps'] = {
    // @ts-expect-error overlay 不能替换完整数值。
    overlay: 'custom',
  };
  const invalidChildren: ScientificNumberProps['tooltipProps'] = {
    // @ts-expect-error 触发节点由组件生成。
    children: <span>custom</span>,
  };
  expect([invalidTitle, invalidOverlay, invalidChildren]).toHaveLength(3);
});
