import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ResultDisplay } from './result-display';
import type { EnhancedTask } from '@/types';

// Mock clipboard API
const mockWriteText = vi.fn().mockResolvedValue(undefined);

beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(navigator, {
    clipboard: {
      writeText: mockWriteText,
    },
  });
});

describe('ResultDisplay', () => {
  it('should render nothing when result is null', () => {
    const { container } = render(<ResultDisplay result={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('should render Card with enhanced text when result is provided', () => {
    const mockResult: EnhancedTask = {
      originalText: 'gym chest',
      enhancedText: 'Chest Workout: Bench press 4x8, Incline dumbbell press 3x10, Cable flys 3x12',
      timestamp: new Date(),
    };

    render(<ResultDisplay result={mockResult} />);

    expect(screen.getByText('Enhanced Task')).toBeDefined();
    expect(screen.getByText(mockResult.enhancedText)).toBeDefined();
  });

  it('should display the enhancedText content correctly', () => {
    const mockResult: EnhancedTask = {
      originalText: 'test input',
      enhancedText: 'This is the enhanced version of the task',
      timestamp: new Date(),
    };

    render(<ResultDisplay result={mockResult} />);

    const enhancedText = screen.getByText('This is the enhanced version of the task');
    expect(enhancedText).toBeDefined();
  });

  describe('Copy button', () => {
    const mockResult: EnhancedTask = {
      originalText: 'test input',
      enhancedText: 'Enhanced task text to copy',
      timestamp: new Date(),
    };

    it('should render Copy button when result is provided', () => {
      render(<ResultDisplay result={mockResult} />);

      const copyButton = screen.getByRole('button', { name: /copy/i });
      expect(copyButton).toBeDefined();
      expect(copyButton.textContent).toBe('Copy');
    });

    it('should call clipboard.writeText when Copy button is clicked', async () => {
      render(<ResultDisplay result={mockResult} />);

      const copyButton = screen.getByRole('button', { name: /copy/i });
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(mockWriteText).toHaveBeenCalledWith('Enhanced task text to copy');
      });
    });

    it('should change button text to "Copied!" after successful copy', async () => {
      render(<ResultDisplay result={mockResult} />);

      const copyButton = screen.getByRole('button', { name: /copy/i });
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(screen.getByText('Copied!')).toBeDefined();
      });
    });

    it('should have correct aria-label when copied', async () => {
      render(<ResultDisplay result={mockResult} />);

      const copyButton = screen.getByRole('button', { name: /copy/i });
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Copied' })).toBeDefined();
      });
    });

    it('should handle clipboard API not available gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      // Temporarily remove clipboard
      const originalClipboard = navigator.clipboard;
      Object.defineProperty(navigator, 'clipboard', {
        value: undefined,
        writable: true,
        configurable: true,
      });

      render(<ResultDisplay result={mockResult} />);

      const copyButton = screen.getByRole('button', { name: /copy/i });
      fireEvent.click(copyButton);

      expect(consoleSpy).toHaveBeenCalledWith('Clipboard API not available');

      // Restore clipboard
      Object.defineProperty(navigator, 'clipboard', {
        value: originalClipboard,
        writable: true,
        configurable: true,
      });
      consoleSpy.mockRestore();
    });

    it('should handle clipboard write failure gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const failingMock = vi.fn().mockRejectedValue(new Error('Permission denied'));
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: failingMock },
        writable: true,
        configurable: true,
      });

      render(<ResultDisplay result={mockResult} />);

      const copyButton = screen.getByRole('button', { name: /copy/i });
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      consoleSpy.mockRestore();
    });
  });
});
