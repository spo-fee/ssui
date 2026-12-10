import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import TextArea from '../index';

describe('TextArea', () => {
  it('There should be no spaces before', () => {
    const Demo = () => {
      const [val, setVal] = React.useState('');
      return <TextArea value={val} onChange={(value) => setVal(value)} />;
    };

    const { getByRole } = render(<Demo />);
    const textArea = getByRole('textbox') as HTMLInputElement;
    fireEvent.change(textArea, { target: { value: '    light' } });
    expect(textArea.value).toBe('light');
  });

  it('has formatter', () => {
    const Demo = () => {
      const [val, setVal] = React.useState('');
      return (
        <TextArea
          value={val}
          onChange={(value) => setVal(value)}
          formatter={(value) => value.toUpperCase()}
        />
      );
    };

    const { getByRole } = render(<Demo />);
    const textArea = getByRole('textbox') as HTMLInputElement;
    fireEvent.change(textArea, { target: { value: '    light' } });
    expect(textArea.value).toBe('LIGHT');
  });

  it('stays empty when the parent sets a cleared value back to undefined', () => {
    const Demo = () => {
      const [value, setValue] = React.useState<string>();
      return (
        <>
          <TextArea value={value} onChange={setValue} />
          <button type="button" onClick={() => setValue(undefined)}>
            Reset
          </button>
        </>
      );
    };

    const { getByRole } = render(<Demo />);
    const textArea = getByRole('textbox');
    fireEvent.change(textArea, { target: { value: 'draft.example' } });
    expect(textArea).toHaveProperty('value', 'draft.example');
    fireEvent.change(textArea, { target: { value: '' } });
    expect(textArea).toHaveProperty('value', '');
    fireEvent.click(getByRole('button', { name: 'Reset' }));
    expect(textArea).toHaveProperty('value', '');
  });

  it('uncontrolled', () => {
    const { getByRole } = render(<TextArea />);
    const textArea = getByRole('textbox') as HTMLInputElement;
    fireEvent.change(textArea, { target: { value: '    light' } });
    expect(textArea.value).toBe('light');
  });
});
