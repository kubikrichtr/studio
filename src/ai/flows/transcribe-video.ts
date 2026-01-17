'use server';

/**
 * @fileOverview A video transcription AI agent.
 *
 * - transcribeVideo - A function that handles the video transcription process.
 * - TranscribeVideoInput - The input type for the transcribeVideo function.
 * - TranscribeVideoOutput - The return type for the transcribeVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranscribeVideoInputSchema = z.object({
  url: z.string().describe('The URL of the YouTube video to transcribe.'),
});
export type TranscribeVideoInput = z.infer<typeof TranscribeVideoInputSchema>;

const TranscribeVideoOutputSchema = z.object({
  transcript: z
    .string()
    .describe('The transcript of the video. If transcription fails, this will be empty.'),
});
export type TranscribeVideoOutput = z.infer<typeof TranscribeVideoOutputSchema>;

export async function transcribeVideo(input: TranscribeVideoInput): Promise<TranscribeVideoOutput> {
  return transcribeVideoFlow(input);
}

const transcribeVideoFlow = ai.defineFlow(
  {
    name: 'transcribeVideoFlow',
    inputSchema: TranscribeVideoInputSchema,
    outputSchema: TranscribeVideoOutputSchema,
  },
  async input => {
    const response = await ai.generate({
      prompt: [
        {
          text: `You are an expert video transcriber. Your task is to provide a clean and accurate transcription of the audio from the provided YouTube video.

Please provide only the transcribed text. Do not include any additional commentary or formatting other than paragraphs for readability. If you are unable to access the video or transcribe it, your output for the transcript should reflect that it was not possible.`,
        },
        {media: {url: input.url, contentType: 'video/mp4'}},
      ],
      output: {
        schema: TranscribeVideoOutputSchema,
      },
    });

    const output = response.output;
    if (!output?.transcript) {
      throw new Error(
        'Transcription failed. The model did not return a transcript.'
      );
    }
    return output;
  }
);
