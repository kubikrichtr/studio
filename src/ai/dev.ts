import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-transcript.ts';
import '@/ai/flows/improve-transcript-quality.ts';
import '@/ai/flows/transcribe-video.ts';
import '@/ai/flows/qna-transcript.ts';
