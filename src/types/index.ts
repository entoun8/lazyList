export interface TaskInput {
  text: string;
}

export interface EnhancedTask {
  originalText: string;
  enhancedText: string;
  timestamp: Date;
}

export interface ServerActionResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface OllamaRequest {
  model: string;
  prompt: string;
  stream: false;
}

export interface OllamaResponse {
  response: string;
  done: boolean;
}
