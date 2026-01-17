'use server';

/**
 * @fileOverview This file defines a Genkit flow for answering questions based on a transcript.
 *
 * It takes a transcript and a question as input and returns an answer.
 *
 * @fileOverview
 * qnaTranscript - A function that answers a question about a transcript.
 * QnaTranscriptInput - The input type for the qnaTranscript function.
 * QnaTranscriptOutput - The return type for the qnaTranscript function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QnaTranscriptInputSchema = z.object({
  transcript: z
    .string()
    .describe('The transcript to be queried.'),
  question: z
    .string()
    .describe(
      'The question to be answered based on the transcript.'
    ),
});
export type QnaTranscriptInput = z.infer<
  typeof QnaTranscriptInputSchema
>;

const QnaTranscriptOutputSchema = z.object({
  answer: z
    .string()
    .describe('The answer to the question based on the transcript.'),
});
export type QnaTranscriptOutput = z.infer<
  typeof QnaTranscriptOutputSchema
>;

export async function qnaTranscript(
  input: QnaTranscriptInput
): Promise<QnaTranscriptOutput> {
  return qnaTranscriptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'qnaTranscriptPrompt',
  input: {schema: QnaTranscriptInputSchema},
  output: {schema: QnaTranscriptOutputSchema},
  prompt: `Jste expert na odpovídání otázek na základě poskytnutého textu.
  Analyzujte následující přepis a odpovězte na otázku uživatele.
  Používejte pouze informace z přepisu. Pokud odpověď v přepisu není, uveďte to.

  Přepis:
  {{{transcript}}}

  Otázka:
  {{{question}}}
  `,
});

const qnaTranscriptFlow = ai.defineFlow(
  {
    name: 'qnaTranscriptFlow',
    inputSchema: QnaTranscriptInputSchema,
    outputSchema: QnaTranscriptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
