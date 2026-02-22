import { screen, render } from '@testing-library/react';
import App from '../App';

describe('<App />', () => {
  it('renders', async () => {
    render(<App />);

    await expect(
      screen.findByText('Care Planner'),
    ).resolves.toBeInTheDocument();
  });
});
