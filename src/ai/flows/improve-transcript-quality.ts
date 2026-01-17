'use server';

/**
 * @fileOverview This file defines a Genkit flow to improve the quality of a transcript.
 *
 * It takes an initial transcript and a request for improvements as input.
 * It returns the improved transcript.
 *
 * @fileOverview
 * improveTranscriptQuality - A function that improves the quality of a transcript.
 * ImproveTranscriptQualityInput - The input type for the improveTranscriptQuality function.
 * ImproveTranscriptQualityOutput - The return type for the improveTranscriptQuality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveTranscriptQualityInputSchema = z.object({
  transcript: z
    .string()
    .describe('The initial transcript to be improved.'),
  improvementRequest: z
    .string()
    .describe(
      'The request for improvements to the transcript. Be as specific as possible about what needs to be changed.'
    ),
});
export type ImproveTranscriptQualityInput = z.infer<
  typeof ImproveTranscriptQualityInputSchema
>;

const ImproveTranscriptQualityOutputSchema = z.object({
  improvedTranscript: z
    .string()
    .describe('The improved transcript after applying the requested changes.'),
});
export type ImproveTranscriptQualityOutput = z.infer<
  typeof ImproveTranscriptQualityOutputSchema
>;

export async function improveTranscriptQuality(
  input: ImproveTranscriptQualityInput
): Promise<ImproveTranscriptQualityOutput> {
  return improveTranscriptQualityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'improveTranscriptQualityPrompt',
  input: {schema: ImproveTranscriptQualityInputSchema},
  output: {schema: ImproveTranscriptQualityOutputSchema},
  prompt: `You are a skilled editor tasked with improving the quality of a transcript.

  Here is the initial transcript:
  {{transcript}}

  Here is a request for improvements:
  {{improvementRequest}}

  Please apply the requested improvements to the transcript and return the improved transcript.
  Make sure the improved transcript is accurate and well-formatted.
  `,
});

const improveTranscriptQualityFlow = ai.defineFlow(
  {
    name: 'improveTranscriptQualityFlow',
    inputSchema: ImproveTranscriptQualityInputSchema,
    outputSchema: ImproveTranscriptQualityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
