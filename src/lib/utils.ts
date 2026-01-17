import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const MAX_RESPONSE_LENGTH = 500;

/**
 * Clean AI response by removing markdown artifacts and normalizing whitespace
 */
export function cleanAiResponse(response: string): string {
  if (!response) return "";

  let cleaned = response
    // Remove markdown bold/italic
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    // Remove markdown headers
    .replace(/^#+\s*/gm, "")
    // Remove markdown bullet points
    .replace(/^[-*]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`(.+?)`/g, "$1")
    // Normalize whitespace
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Truncate if too long
  if (cleaned.length > MAX_RESPONSE_LENGTH) {
    cleaned = cleaned.substring(0, MAX_RESPONSE_LENGTH).trim() + "...";
  }

  return cleaned;
}
