'use server';

/**
 * @fileOverview An AI agent that suggests item descriptions and rates based on keywords.
 *
 * - suggestInvoiceItems - A function that suggests item descriptions and rates.
 * - SuggestInvoiceItemsInput - The input type for the suggestInvoiceItems function.
 * - SuggestInvoiceItemsOutput - The return type for the suggestInvoiceItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestInvoiceItemsInputSchema = z.object({
  keywords: z
    .string()
    .describe('Keywords describing the item for which suggestions are needed.'),
});

export type SuggestInvoiceItemsInput = z.infer<typeof SuggestInvoiceItemsInputSchema>;

const SuggestInvoiceItemsOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      description: z.string().describe('Suggested item description.'),
      rate: z.number().describe('Suggested rate for the item.'),
    })
  ).describe('An array of suggested item descriptions and rates.')
});

export type SuggestInvoiceItemsOutput = z.infer<typeof SuggestInvoiceItemsOutputSchema>;

export async function suggestInvoiceItems(input: SuggestInvoiceItemsInput): Promise<SuggestInvoiceItemsOutput> {
  return suggestInvoiceItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestInvoiceItemsPrompt',
  input: {schema: SuggestInvoiceItemsInputSchema},
  output: {schema: SuggestInvoiceItemsOutputSchema},
  prompt: `You are an invoicing assistant. Based on the provided keywords, suggest item descriptions and rates.

Keywords: {{{keywords}}}

Suggest 3 different item descriptions and rates.`, 
});

const suggestInvoiceItemsFlow = ai.defineFlow(
  {
    name: 'suggestInvoiceItemsFlow',
    inputSchema: SuggestInvoiceItemsInputSchema,
    outputSchema: SuggestInvoiceItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
