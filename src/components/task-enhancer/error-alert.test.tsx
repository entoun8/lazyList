import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorAlert } from './error-alert';

describe('ErrorAlert', () => {
  it('should render nothing when error is null', () => {
    const onDismiss = vi.fn();
    const { container } = render(<ErrorAlert error={null} onDismiss={onDismiss} />);
    expect(container.firstChild).toBeNull();
  });

  it('should render Alert with error message when error is provided', () => {
    const onDismiss = vi.fn();
    render(<ErrorAlert error="Unable to enhance task. Please try again." onDismiss={onDismiss} />);

    expect(screen.getByRole('alert')).toBeDefined();
    expect(screen.getByText('Unable to enhance task. Please try again.')).toBeDefined();
  });

  it('should call onDismiss when dismiss button is clicked', () => {
    const onDismiss = vi.fn();
    render(<ErrorAlert error="Test error" onDismiss={onDismiss} />);

    const dismissButton = screen.getByRole('button', { name: /dismiss/i });
    fireEvent.click(dismissButton);

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
