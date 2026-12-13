import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';

import { ErrorBoundary } from '../../components/ErrorBoundary';
import { ErrorBoundaryTest } from '../../features/error-boundary/ErrorBoundaryTest';

function ErrorBoundaryHarness() {
  const [shouldThrowError, setShouldThrowError] = useState(true);

  return (
    <ErrorBoundary onReset={() => setShouldThrowError(false)}>
      <ErrorBoundaryTest shouldThrowError={shouldThrowError} />
      <p>Dashboard rendered successfully.</p>
    </ErrorBoundary>
  );
}

describe('ErrorBoundary', () => {
  it('shows the fallback, logs the error and recovers when Try again is clicked', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<ErrorBoundaryHarness />);

      expect(screen.getByRole('alert')).toHaveTextContent("The dashboard couldn't be displayed.");
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'ErrorBoundary caught an error:',
        expect.objectContaining({
          message: 'Testing error',
        }),
        expect.any(String),
      );

      fireEvent.click(screen.getByRole('button', { name: /try again/iu }));

      expect(screen.getByText('Dashboard rendered successfully.')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
