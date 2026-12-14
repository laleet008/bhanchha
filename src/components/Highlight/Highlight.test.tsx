import { render } from '@testing-library/react';
import { Highlight } from './Highlight';

describe('Highlight', () => {
  it('wraps matched ranges in mark elements', () => {
    const { container } = render(
      <Highlight text="Chicken Momo" ranges={[[8, 12]]} />,
    );
    expect(container.querySelector('mark')).toHaveTextContent('Momo');
    expect(container).toHaveTextContent('Chicken Momo');
  });

  it('renders plain text without ranges', () => {
    const { container } = render(<Highlight text="Dal Bhat" />);
    expect(container.querySelector('mark')).toBeNull();
    expect(container).toHaveTextContent('Dal Bhat');
  });
});
