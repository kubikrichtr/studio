# **App Name**: MluvioPrepis

## Core Features:

- URL Extraction: Extract video ID from the YouTube URL entered by the user.
- Audio Extraction & Handling: Extract audio from the YouTube video (using ytdl-core) and convert it to MP3 or WAV for processing. Limit video length to 30 minutes. Delete files after processing.
- Speech-to-Text Transcription: Use the Google Cloud Speech-to-Text API to transcribe the audio to text, offering Czech, English, and Slovak as initial language options.
- Transcript Display: Display the transcription in a scrollable text area with word count and estimated reading time. Offer dark/light mode.
- Text File Export: Enable export of the transcript to a TXT file, with options for including timestamps and formatting paragraphs for readability.
- Progress Indicator: Provide realtime updates using a progress bar, showing steps like 'Downloading audio...', 'Transcribing...', and 'Done!'
- Error Handling and Notifications: Display user-friendly error messages in Czech for common issues like invalid URL, unavailable video, or transcription errors.

## Style Guidelines:

- Primary color: Deep indigo (#3F51B5) for a professional yet modern feel, hinting at audio processing. 
- Background color: Light gray (#F5F5F5), providing a clean and neutral backdrop.
- Accent color: Soft teal (#4DB6AC) to complement the indigo, creating a fresh and technological vibe. 
- Body text: 'PT Sans' sans-serif, offering a blend of modern design and legibility for comfortable reading.
- Headline font: 'Space Grotesk', a clean modern font appropriate for headlines. Note: currently only Google Fonts are supported.
- Use clear, material design icons for actions like processing, exporting, and language selection.
- Implement a responsive, Material Design layout to adapt to different screen sizes.
- Use subtle, non-intrusive animations during the transcription process to provide visual feedback.