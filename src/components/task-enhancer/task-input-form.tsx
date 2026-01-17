'use client';

import { useState, useTransition } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ResultDisplay } from './result-display';
import { ErrorAlert } from './error-alert';
import { enhanceTask } from '@/actions/enhance';
import type { EnhancedTask } from '@/types';

export function TaskInputForm() {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<EnhancedTask | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    setError(null);
    setResult(null);
    startTransition(async () => {
      const response = await enhanceTask(inputText);
      if (response.success) {
        setResult(response.data);
      } else {
        setError(response.error);
      }
    });
  };

  return (
    <div className="space-y-4">
      <Textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="gym chest"
        className="min-h-[100px]"
      />
      <div className="text-sm text-muted-foreground">
        {inputText.length} characters
      </div>
      <Button
        onClick={handleSubmit}
        disabled={inputText.trim() === '' || isPending}
      >
        {isPending ? 'Enhancing...' : '✨ Magic Enhance'}
      </Button>
      <ErrorAlert error={error} onDismiss={() => setError(null)} />
      <ResultDisplay result={result} />
    </div>
  );
}
