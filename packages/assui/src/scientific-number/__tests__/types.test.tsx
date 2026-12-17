import React from 'react';
import type { ScientificNumberProps as PublicProps } from '../../index';
import ScientificNumber, { type ScientificNumberProps } from '../index';
import numberUtils, { type OptionsConfig, type Value } from 'aa-utils/lib/numberUtils';

it('组件复用数值配置和原生标题类型，触发节点由组件提供', () => {
  const value: Value = new numberUtils.BigNumber('0.001');
  const options: OptionsConfig = { scientific: { min: '0.01' } };
  const props: PublicProps = {
    value,
    options,
    tooltip: true,
    tooltipProps: { placement: 'bottom', title: 'custom' },
  };
  expect(<ScientificNumber {...props} />).toBeTruthy();
  const customTitles: ScientificNumberProps['tooltipProps'][] = [
    { title: <span>custom</span> },
    {
      title: () => {
        return <span>custom</span>;
      },
    },
    { title: 0 },
    { title: null },
  ];
  expect(customTitles).toHaveLength(4);
  const invalidOverlay: ScientificNumberProps['tooltipProps'] = {
    // @ts-expect-error 自定义内容统一通过 title 提供。
    overlay: 'custom',
  };
  const invalidChildren: ScientificNumberProps['tooltipProps'] = {
    // @ts-expect-error 触发节点由组件生成。
    children: <span>custom</span>,
  };
  expect([invalidOverlay, invalidChildren]).toHaveLength(2);
});
