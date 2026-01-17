import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TaskInputForm } from './task-input-form';

// Mock the Server Action module
vi.mock('@/actions/enhance', () => ({
  enhanceTask: vi.fn(),
}));

import { enhanceTask } from '@/actions/enhance';

describe('TaskInputForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Magic Enhance Button', () => {
    it('should render the Magic Enhance button', () => {
      render(<TaskInputForm />);
      const button = screen.getByRole('button', { name: /magic enhance/i });
      expect(button).toBeDefined();
    });

    it('should be disabled when textarea is empty', () => {
      render(<TaskInputForm />);
      const button = screen.getByRole('button', { name: /magic enhance/i });
      expect(button).toHaveProperty('disabled', true);
    });

    it('should be disabled when textarea contains only whitespace', () => {
      render(<TaskInputForm />);
      const textarea = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /magic enhance/i });

      fireEvent.change(textarea, { target: { value: '   ' } });
      expect(button).toHaveProperty('disabled', true);
    });

    it('should be enabled when textarea has non-whitespace content', () => {
      render(<TaskInputForm />);
      const textarea = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /magic enhance/i });

      fireEvent.change(textarea, { target: { value: 'gym chest' } });
      expect(button).toHaveProperty('disabled', false);
    });
  });

  describe('Server Action Integration', () => {
    it('calls enhanceTask with input text on submit', async () => {
      (enhanceTask as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
        data: {
          originalText: 'gym chest',
          enhancedText: 'Detailed workout...',
          timestamp: new Date(),
        },
        error: null,
      });

      render(<TaskInputForm />);

      const textarea = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /magic enhance/i });

      fireEvent.change(textarea, { target: { value: 'gym chest' } });
      fireEvent.click(button);

      await waitFor(() => {
        expect(enhanceTask).toHaveBeenCalledWith('gym chest');
      });
    });

    it('displays result when Server Action returns success', async () => {
      (enhanceTask as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
        data: {
          originalText: 'gym chest',
          enhancedText: 'Chest Workout: Bench press 4x8, Incline dumbbell press 3x10',
          timestamp: new Date(),
        },
        error: null,
      });

      render(<TaskInputForm />);

      const textarea = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /magic enhance/i });

      fireEvent.change(textarea, { target: { value: 'gym chest' } });
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText('Enhanced Task')).toBeDefined();
        expect(
          screen.getByText('Chest Workout: Bench press 4x8, Incline dumbbell press 3x10')
        ).toBeDefined();
      });
    });

    it('displays error when Server Action returns error', async () => {
      (enhanceTask as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: false,
        data: null,
        error: 'AI service unavailable. Is Ollama running?',
      });

      render(<TaskInputForm />);

      const textarea = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /magic enhance/i });

      fireEvent.change(textarea, { target: { value: 'gym chest' } });
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeDefined();
        expect(screen.getByText('AI service unavailable. Is Ollama running?')).toBeDefined();
      });
    });
  });

  describe('Loading State', () => {
    it('should show "Enhancing..." text during loading state', async () => {
      // Create a promise that we control to keep the action pending
      let resolveAction: (value: unknown) => void;
      const pendingPromise = new Promise((resolve) => {
        resolveAction = resolve;
      });
      (enhanceTask as ReturnType<typeof vi.fn>).mockReturnValue(pendingPromise);

      render(<TaskInputForm />);
      const textarea = screen.getByRole('textbox');

      fireEvent.change(textarea, { target: { value: 'gym chest' } });

      const button = screen.getByRole('button', { name: /magic enhance/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /enhancing/i })).toBeDefined();
      });

      // Clean up by resolving the promise
      resolveAction!({
        success: true,
        data: { originalText: 'gym chest', enhancedText: 'test', timestamp: new Date() },
        error: null,
      });
    });

    it('should disable button during loading state', async () => {
      // Create a promise that we control to keep the action pending
      let resolveAction: (value: unknown) => void;
      const pendingPromise = new Promise((resolve) => {
        resolveAction = resolve;
      });
      (enhanceTask as ReturnType<typeof vi.fn>).mockReturnValue(pendingPromise);

      render(<TaskInputForm />);
      const textarea = screen.getByRole('textbox');

      fireEvent.change(textarea, { target: { value: 'gym chest' } });

      const button = screen.getByRole('button', { name: /magic enhance/i });
      fireEvent.click(button);

      await waitFor(() => {
        const loadingButton = screen.getByRole('button', { name: /enhancing/i });
        expect(loadingButton).toHaveProperty('disabled', true);
      });

      // Clean up by resolving the promise
      resolveAction!({
        success: true,
        data: { originalText: 'gym chest', enhancedText: 'test', timestamp: new Date() },
        error: null,
      });
    });
  });

  describe('Error State', () => {
    it('should clear error when dismiss is clicked', async () => {
      (enhanceTask as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: false,
        data: null,
        error: 'Unable to enhance task. Please try again.',
      });

      render(<TaskInputForm />);
      const textarea = screen.getByRole('textbox');

      fireEvent.change(textarea, { target: { value: 'test input' } });

      const button = screen.getByRole('button', { name: /magic enhance/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeDefined();
      });

      const dismissButton = screen.getByRole('button', { name: /dismiss/i });
      fireEvent.click(dismissButton);

      await waitFor(() => {
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });

    it('should allow retry after dismissing error', async () => {
      // First call returns error
      (enhanceTask as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce({
          success: false,
          data: null,
          error: 'Unable to enhance task. Please try again.',
        })
        // Second call returns success
        .mockResolvedValueOnce({
          success: true,
          data: {
            originalText: 'gym chest',
            enhancedText: 'Detailed workout...',
            timestamp: new Date(),
          },
          error: null,
        });

      render(<TaskInputForm />);
      const textarea = screen.getByRole('textbox');

      // First: trigger error
      fireEvent.change(textarea, { target: { value: 'test input' } });
      fireEvent.click(screen.getByRole('button', { name: /magic enhance/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeDefined();
      });

      // Dismiss error
      fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));

      await waitFor(() => {
        expect(screen.queryByRole('alert')).toBeNull();
      });

      // Change input and retry
      fireEvent.change(textarea, { target: { value: 'gym chest' } });

      const retryButton = screen.getByRole('button', { name: /magic enhance/i });
      expect(retryButton).toHaveProperty('disabled', false);

      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(screen.getByText('Enhanced Task')).toBeDefined();
      });
    });
  });

  describe('Result Display', () => {
    it('should not show result display before button click', () => {
      render(<TaskInputForm />);

      expect(screen.queryByText('Enhanced Task')).toBeNull();
    });

    it('should keep original input visible after showing result', async () => {
      (enhanceTask as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
        data: {
          originalText: 'gym chest',
          enhancedText: 'Detailed workout...',
          timestamp: new Date(),
        },
        error: null,
      });

      render(<TaskInputForm />);
      const textarea = screen.getByRole('textbox');
      const button = screen.getByRole('button', { name: /magic enhance/i });

      fireEvent.change(textarea, { target: { value: 'gym chest' } });
      fireEvent.click(button);

      await waitFor(() => {
        // Textarea should still be visible
        expect(screen.getByRole('textbox')).toBeDefined();
        // Result should also be visible
        expect(screen.getByText('Enhanced Task')).toBeDefined();
      });
    });
  });
});
