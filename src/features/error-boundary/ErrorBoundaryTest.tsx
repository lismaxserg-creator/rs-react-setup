type ErrorBoundaryTestProps = {
  shouldThrowError: boolean;
};

export function ErrorBoundaryTest({ shouldThrowError }: ErrorBoundaryTestProps) {
  if (shouldThrowError) {
    throw new Error('Testing error');
  }

  return null;
}
