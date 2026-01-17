import { describe, it, expect, vi, beforeEach } from "vitest";
import { enhanceTask } from "./enhance";

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

describe("enhanceTask", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("input validation", () => {
    it("returns error for empty input", async () => {
      const result = await enhanceTask("");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Please enter a task to enhance");
      expect(result.data).toBeNull();
    });

    it("returns error for whitespace-only input", async () => {
      const result = await enhanceTask("   ");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Please enter a task to enhance");
    });

    it("returns error for input > 500 characters", async () => {
      const longInput = "a".repeat(501);
      const result = await enhanceTask(longInput);
      expect(result.success).toBe(false);
      expect(result.error).toBe(
        "Task too long. Please keep it under 500 characters."
      );
    });

    it("accepts input exactly 500 characters", async () => {
      const exactInput = "a".repeat(500);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ response: "Enhanced task", done: true }),
      });

      const result = await enhanceTask(exactInput);
      expect(result.success).toBe(true);
    });
  });

  describe("prompt construction", () => {
    it("constructs correct prompt format", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ response: "Enhanced task", done: true }),
      });

      await enhanceTask("buy groceries");

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const callArgs = mockFetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);

      expect(body.prompt).toContain(
        "You are a task enhancement assistant"
      );
      expect(body.prompt).toContain("User: buy groceries");
      expect(body.prompt).toContain("Assistant:");
      expect(body.prompt).toContain("plain text only");
      expect(body.stream).toBe(false);
    });
  });

  describe("successful response", () => {
    it("returns successful response with correct shape", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          response: "Buy groceries from the store including milk and bread",
          done: true,
        }),
      });

      const result = await enhanceTask("buy groceries");

      expect(result.success).toBe(true);
      expect(result.error).toBeNull();
      expect(result.data).not.toBeNull();
      expect(result.data?.originalText).toBe("buy groceries");
      expect(result.data?.enhancedText).toBe(
        "Buy groceries from the store including milk and bread"
      );
      expect(result.data?.timestamp).toBeInstanceOf(Date);
    });
  });

  describe("response cleaning", () => {
    it("cleans markdown formatting from response", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          response: "**Bold task** with *italic* formatting",
          done: true,
        }),
      });

      const result = await enhanceTask("test task");

      expect(result.success).toBe(true);
      expect(result.data?.enhancedText).toBe("Bold task with italic formatting");
    });

    it("handles empty response after cleaning", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          response: "   ",
          done: true,
        }),
      });

      const result = await enhanceTask("test task");

      expect(result.success).toBe(false);
      expect(result.error).toBe("AI returned an empty response. Please try again.");
    });

    it("normalizes whitespace in response", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          response: "Task with\n\nmultiple   spaces",
          done: true,
        }),
      });

      const result = await enhanceTask("test task");

      expect(result.success).toBe(true);
      expect(result.data?.enhancedText).toBe("Task with multiple spaces");
    });
  });

  describe("error handling", () => {
    it("handles Ollama API errors", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        text: async () => "Model not found",
      });

      const result = await enhanceTask("test task");

      expect(result.success).toBe(false);
      expect(result.error).toBe("AI enhancement failed: Model not found");
    });

    it("handles connection errors", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Connection refused"));

      const result = await enhanceTask("test task");

      expect(result.success).toBe(false);
      expect(result.error).toBe("AI service unavailable. Is Ollama running?");
    });

    it("handles timeout errors", async () => {
      const abortError = new Error("Aborted");
      abortError.name = "AbortError";
      mockFetch.mockRejectedValueOnce(abortError);

      const result = await enhanceTask("test task");

      expect(result.success).toBe(false);
      expect(result.error).toBe("Request timed out. Please try again.");
    });
  });
});
