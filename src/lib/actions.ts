"use server";

import { suggestInvoiceItems, type SuggestInvoiceItemsInput, type SuggestInvoiceItemsOutput } from '@/ai/flows/suggest-invoice-items';

export async function getAiSuggestions(keywords: string): Promise<SuggestInvoiceItemsOutput | { error: string }> {
  try {
    if (!keywords.trim()) {
      // Return empty suggestions if keywords are empty, instead of an error
      return { suggestions: [] };
    }
    const input: SuggestInvoiceItemsInput = { keywords };
    const result = await suggestInvoiceItems(input);
    return result;
  } catch (error) {
    console.error('Error fetching AI suggestions:', error);
    // Ensure the error object structure is consistent if needed by client
    // For now, a simple error message string is fine for toast
    return { error: 'Failed to fetch AI suggestions. Please try again.' };
  }
}
