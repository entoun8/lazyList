import { describe, it, expect } from 'vitest';
import { cleanAiResponse } from './utils';

describe('cleanAiResponse', () => {
  it('returns empty string for empty input', () => {
    expect(cleanAiResponse('')).toBe('');
  });

  it('returns empty string for null/undefined', () => {
    expect(cleanAiResponse(null as unknown as string)).toBe('');
    expect(cleanAiResponse(undefined as unknown as string)).toBe('');
  });

  it('trims whitespace', () => {
    expect(cleanAiResponse('  hello world  ')).toBe('hello world');
  });

  it('removes markdown bold formatting', () => {
    expect(cleanAiResponse('**bold text**')).toBe('bold text');
    expect(cleanAiResponse('__bold text__')).toBe('bold text');
  });

  it('removes markdown italic formatting', () => {
    expect(cleanAiResponse('*italic text*')).toBe('italic text');
    expect(cleanAiResponse('_italic text_')).toBe('italic text');
  });

  it('removes markdown headers', () => {
    expect(cleanAiResponse('# Header\nContent')).toBe('Header Content');
    expect(cleanAiResponse('## Subheader')).toBe('Subheader');
  });

  it('removes markdown bullet points', () => {
    expect(cleanAiResponse('- item 1\n- item 2')).toBe('item 1 item 2');
    expect(cleanAiResponse('* item 1\n* item 2')).toBe('item 1 item 2');
  });

  it('removes numbered lists', () => {
    expect(cleanAiResponse('1. first\n2. second')).toBe('first second');
  });

  it('removes code blocks', () => {
    expect(cleanAiResponse('```code here```')).toBe('');
    expect(cleanAiResponse('`inline code`')).toBe('inline code');
  });

  it('normalizes multiple newlines to single space', () => {
    expect(cleanAiResponse('line1\n\n\nline2')).toBe('line1 line2');
  });

  it('normalizes multiple spaces to single space', () => {
    expect(cleanAiResponse('word1    word2')).toBe('word1 word2');
  });

  it('truncates responses longer than 500 characters', () => {
    const longInput = 'a'.repeat(600);
    const result = cleanAiResponse(longInput);
    expect(result.length).toBe(503); // 500 + '...'
    expect(result.endsWith('...')).toBe(true);
  });

  it('does not truncate responses at exactly 500 characters', () => {
    const exactInput = 'a'.repeat(500);
    const result = cleanAiResponse(exactInput);
    expect(result.length).toBe(500);
    expect(result.endsWith('...')).toBe(false);
  });

  it('handles mixed markdown formatting', () => {
    const input = '# Title\n**Bold** and *italic*\n- bullet point';
    expect(cleanAiResponse(input)).toBe('Title Bold and italic bullet point');
  });
});
