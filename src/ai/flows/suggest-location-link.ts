'use server';

/**
 * @fileOverview A flow that suggests a Google Maps link for a task based on its text content.
 *
 * - suggestLocationLink - A function that suggests a Google Maps link for a task.
 * - SuggestLocationLinkInput - The input type for the suggestLocationLink function.
 * - SuggestLocationLinkOutput - The return type for the suggestLocationLink function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLocationLinkInputSchema = z.object({
  taskText: z
    .string()
    .describe('The text content of the task to analyze for location mentions.'),
});
export type SuggestLocationLinkInput = z.infer<typeof SuggestLocationLinkInputSchema>;

const SuggestLocationLinkOutputSchema = z.object({
  suggestedMapLink: z
    .string()
    .optional()
    .describe(
      'A suggested Google Maps link if a location is found in the task text.  Should be a valid URL.'
    ),
});
export type SuggestLocationLinkOutput = z.infer<typeof SuggestLocationLinkOutputSchema>;

export async function suggestLocationLink(
  input: SuggestLocationLinkInput
): Promise<SuggestLocationLinkOutput> {
  return suggestLocationLinkFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestLocationLinkPrompt',
  input: {schema: SuggestLocationLinkInputSchema},
  output: {schema: SuggestLocationLinkOutputSchema},
  prompt: `You are a helpful assistant that analyzes task text and suggests a Google Maps link if a location is mentioned.

Task Text: {{{taskText}}}

If a location is mentioned, provide a Google Maps link for that location. If no location is mentioned, return null.  The link should be a valid URL.

Respond only with the link or null.`,
});

const suggestLocationLinkFlow = ai.defineFlow(
  {
    name: 'suggestLocationLinkFlow',
    inputSchema: SuggestLocationLinkInputSchema,
    outputSchema: SuggestLocationLinkOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
