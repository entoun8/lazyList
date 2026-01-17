"use server";

import type {
  ServerActionResponse,
  EnhancedTask,
  OllamaRequest,
  OllamaResponse,
} from "@/types";
import { cleanAiResponse } from "@/lib/utils";

export async function enhanceTask(
  taskText: string
): Promise<ServerActionResponse<EnhancedTask>> {
  // Task 3: Input Validation
  const trimmedText = taskText.trim();

  if (!trimmedText) {
    return {
      success: false,
      data: null,
      error: "Please enter a task to enhance",
    };
  }

  if (trimmedText.length > 500) {
    return {
      success: false,
      data: null,
      error: "Task too long. Please keep it under 500 characters.",
    };
  }

  // Task 4: Prompt Construction
  const model = process.env.OLLAMA_MODEL || "llama3.2";
  const systemPrompt = `You are a task enhancement assistant. Take brief, lazy task notes and expand them into clear, actionable task descriptions.

Rules:
- Respond with plain text only (no markdown, no bullet points, no formatting)
- Keep response to 1-2 sentences maximum
- Be specific and actionable

Example:
User: gym chest
Assistant: Chest workout - bench press 4x8, incline dumbbell press 3x10, cable flys 3x12.`;
  const fullPrompt = `${systemPrompt}\n\nUser: ${trimmedText}\nAssistant:`;

  const ollamaRequest: OllamaRequest = {
    model,
    prompt: fullPrompt,
    stream: false,
  };

  // Task 5: Ollama API Call
  const baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  const timeout = parseInt(process.env.OLLAMA_TIMEOUT || "30000", 10);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ollamaRequest),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    // Task 6: Response Parsing and Error Handling
    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        data: null,
        error: `AI enhancement failed: ${errorText}`,
      };
    }

    const ollamaResponse: OllamaResponse = await response.json();
    const cleanedResponse = cleanAiResponse(ollamaResponse.response);

    // Handle empty response after cleaning
    if (!cleanedResponse) {
      return {
        success: false,
        data: null,
        error: "AI returned an empty response. Please try again.",
      };
    }

    return {
      success: true,
      data: {
        originalText: trimmedText,
        enhancedText: cleanedResponse,
        timestamp: new Date(),
      },
      error: null,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error && error.name === "AbortError") {
      return {
        success: false,
        data: null,
        error: "Request timed out. Please try again.",
      };
    }

    return {
      success: false,
      data: null,
      error: "AI service unavailable. Is Ollama running?",
    };
  }
}
