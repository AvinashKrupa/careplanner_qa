import { screen } from '@testing-library/react';
import HomePage from '../HomePage';
import renderWithProviders from '@/__tests__/test-utils';
describe('<App />', () => {
  it('renders', async () => {
    renderWithProviders(<HomePage />, true);
    await expect(
      screen.findByText('From Home page'),
    ).resolves.toBeInTheDocument();
  });
});
