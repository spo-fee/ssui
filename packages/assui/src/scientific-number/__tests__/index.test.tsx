import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ScientificNumber, { type ScientificNumberProps } from '../index';

const scientific = { min: '0.01', max: '1000000' };
const tooltipProps = {
  mouseEnterDelay: 0,
  mouseLeaveDelay: 0,
  destroyTooltipOnHide: true,
};

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
});

const hover = (node: Element) => {
  fireEvent.mouseEnter(node);
  act(() => {
    jest.runOnlyPendingTimers();
  });
};

it.each<NonNullable<ScientificNumberProps['tooltipProps']>>([
  { trigger: 'focus' },
  { trigger: ['hover', 'focus'] },
])('焦点触发可通过 Tab 进入并在失焦后隐藏：%j', async (focusProps) => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <ScientificNumber
        value="0.000012345"
        options={{ scientific }}
        tooltipProps={{ ...tooltipProps, ...focusProps }}
      />
      <button type="button">下一个</button>
    </>,
  );
  const node = screen.getByText('1.23e-5');
  await user.tab();
  expect(document.activeElement).toBe(node);
  act(() => {
    jest.runOnlyPendingTimers();
  });
  expect(screen.getByRole('tooltip').textContent).toBe('0.000012345');
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '下一个' }));
  act(() => {
    jest.runOnlyPendingTimers();
  });
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it.each<ScientificNumberProps>([
  { value: '0.000012345' },
  { value: '0.000012345', tooltipProps: { trigger: 'click' } },
  { value: '0.000012345', tooltip: false, tooltipProps: { trigger: 'focus' } },
  { value: '12.345', tooltipProps: { trigger: 'focus' } },
])('未启用焦点提示的数值不占用 Tab 顺序：%j', (props) => {
  const { container } = render(<ScientificNumber options={{ scientific }} {...props} />);
  expect(container.firstElementChild?.hasAttribute('tabindex')).toBe(false);
});

it('自动模式悬停显示原始完整十进制，离开后隐藏', () => {
  render(
    <ScientificNumber
      value="0.000012345"
      options={{ scientific }}
      tooltipProps={tooltipProps}
    />,
  );
  const node = screen.getByText('1.23e-5');
  expect(screen.queryByRole('tooltip')).toBeNull();
  hover(node);
  expect(screen.getByRole('tooltip').textContent).toBe('0.000012345');
  fireEvent.mouseLeave(node);
  act(() => {
    jest.runOnlyPendingTimers();
  });
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it.each([
  { title: <strong>自定义节点</strong>, expected: '自定义节点' },
  {
    title: () => {
      return <span>函数内容</span>;
    },
    expected: '函数内容',
  },
  { title: 0, expected: '0' },
])('使用原生 title 内容：$expected', ({ title, expected }) => {
  const { container } = render(
    <ScientificNumber
      value="0.000012345"
      options={{ scientific }}
      tooltipProps={{ ...tooltipProps, title }}
    />,
  );
  expect(container.textContent).toBe('1.23e-5');
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe(expected);
});

it.each([null, '', false])('显式空标题遵循 Tooltip 原生行为：%s', (title) => {
  const { container } = render(
    <ScientificNumber
      value="0.000012345"
      options={{ scientific }}
      tooltipProps={{ ...tooltipProps, title }}
    />,
  );
  hover(container.firstElementChild!);
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it('标题更新为 undefined 时恢复完整数值', () => {
  const { container, rerender } = render(
    <ScientificNumber
      value="0.000012345"
      options={{ scientific }}
      tooltipProps={{ ...tooltipProps, title: '自定义内容' }}
    />,
  );
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe('自定义内容');
  rerender(
    <ScientificNumber
      value="0.000012345"
      options={{ scientific }}
      tooltipProps={{ ...tooltipProps, title: undefined }}
    />,
  );
  expect(screen.getByRole('tooltip').textContent).toBe('0.000012345');
});

it.each<ScientificNumberProps>([
  { value: '12.345' },
  { value: '0.000012345', tooltip: false },
])('自定义标题不会绕过 Tooltip 开关：%j', (props) => {
  const title = jest.fn(() => {
    return '自定义内容';
  });
  const { container } = render(
    <ScientificNumber
      options={{ scientific }}
      {...props}
      tooltipProps={{ ...tooltipProps, title, open: true }}
    />,
  );
  hover(container.firstElementChild!);
  expect(screen.queryByRole('tooltip')).toBeNull();
  expect(title).not.toHaveBeenCalled();
});

it.each(['12.345', null])('普通数值和占位在自动模式下不挂载提示：%s', (value) => {
  const { container } = render(
    <ScientificNumber
      value={value}
      options={{ scientific, emptyValue: '1.23e-5' }}
      tooltipProps={{ open: true }}
    />,
  );
  hover(container.firstElementChild!);
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it.each([
  ['12.345', '12.35', '12.345'],
  ['0.000012345', '1.23e-5', '0.000012345'],
  [null, '-', '-'],
] as const)('强制开启显示普通、科学计数法及占位提示：%s', (value, text, full) => {
  const { container } = render(
    <ScientificNumber
      value={value}
      options={{ scientific, emptyValue: '-' }}
      tooltip
      tooltipProps={tooltipProps}
    />,
  );
  expect(container.textContent).toBe(text);
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe(full);
});

it.each(['12.345', '0.000012345', null])('强制关闭优先于浮层 open：%s', (value) => {
  const { container } = render(
    <ScientificNumber
      value={value}
      options={{ scientific, emptyValue: '-' }}
      tooltip={false}
      tooltipProps={{ open: true }}
    />,
  );
  hover(container.firstElementChild!);
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it('更新数值和三态配置后按当前结果显示，无旧提示', () => {
  const options = { scientific };
  const { container, rerender } = render(
    <ScientificNumber value="0.0012345" options={options} tooltipProps={tooltipProps} />,
  );
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe('0.0012345');
  rerender(
    <ScientificNumber value="12.345" options={options} tooltipProps={tooltipProps} />,
  );
  expect(container.textContent).toBe('12.35');
  expect(screen.queryByRole('tooltip')).toBeNull();
  rerender(
    <ScientificNumber value="0.00006789" options={options} tooltipProps={tooltipProps} />,
  );
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe('0.00006789');
  rerender(<ScientificNumber value="0.00006789" options={options} tooltip={false} />);
  expect(screen.queryByRole('tooltip')).toBeNull();
  rerender(
    <ScientificNumber
      value="12.345"
      options={options}
      tooltip
      tooltipProps={tooltipProps}
    />,
  );
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe('12.345');
});

it('options 更新能切换科学计数法状态', () => {
  const { container, rerender } = render(
    <ScientificNumber
      value="0.0012345"
      options={{ scientific }}
      tooltipProps={tooltipProps}
    />,
  );
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe('0.0012345');
  rerender(
    <ScientificNumber
      value="0.0012345"
      options={{ minFractionDigits: 8, maxFractionDigits: 8 }}
      tooltipProps={tooltipProps}
    />,
  );
  expect(container.textContent).toBe('0.00123450');
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it('正文与完整提示继承前后缀、正号、千分位及 LTR', () => {
  const { container } = render(
    <ScientificNumber
      value="1234567.890123"
      options={{
        scientific,
        prefix: '[',
        suffix: ' USD]',
        usePlus: true,
        useGrouping: true,
      }}
      tooltipProps={tooltipProps}
    />,
  );
  expect(container.textContent).toBe('\u2066[+1.23e+6 USD]\u2069');
  hover(container.firstElementChild!);
  expect(screen.getByRole('tooltip').textContent).toBe(
    '\u2066[+1,234,567.890123 USD]\u2069',
  );
});

it.each(['-', '', undefined])(
  '提示内容复用判空结果，不重复调用 emptyValue：%s',
  (placeholder) => {
    const emptyValue = jest.fn(() => {
      return placeholder;
    });
    const { container } = render(
      <ScientificNumber
        value="0.000012345"
        options={{ scientific, emptyValue, prefix: '[', suffix: ']', isolateLtr: false }}
        tooltip
        tooltipProps={tooltipProps}
      />,
    );
    hover(container.firstElementChild!);
    expect(emptyValue).toHaveBeenCalledTimes(1);
    expect(emptyValue).toHaveBeenCalledWith('0.000012345');
    if (placeholder === '') {
      expect(container.textContent).toBe('');
      expect(screen.queryByRole('tooltip')).toBeNull();
    } else {
      expect(screen.getByRole('tooltip').textContent).toBe(
        placeholder ?? '[0.000012345]',
      );
    }
  },
);

it('透传自定义标题、触发方式、位置和样式，组件持有触发节点', () => {
  const extraProps = {
    ...tooltipProps,
    trigger: 'click' as const,
    placement: 'bottom' as const,
    overlayClassName: 'scientific-tooltip',
    overlayInnerStyle: { color: 'red' },
    title: '替换标题',
    overlay: '替换内容',
    children: <button type="button">替换节点</button>,
  };
  const { container } = render(
    <ScientificNumber
      value="0.000012345"
      options={{ scientific }}
      tooltipProps={extraProps}
    />,
  );
  expect(container.firstElementChild?.tagName).toBe('SPAN');
  expect(container.textContent).toBe('1.23e-5');
  hover(container.firstElementChild!);
  expect(screen.queryByRole('tooltip')).toBeNull();
  fireEvent.click(container.firstElementChild!);
  act(() => {
    jest.runOnlyPendingTimers();
  });
  const tip = screen.getByRole('tooltip');
  expect(tip.textContent).toBe('替换标题');
  expect(tip.style.color).toBe('red');
  expect(tip.closest('.scientific-tooltip')).not.toBeNull();
});
