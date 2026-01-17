"use client";

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Header } from '@/components/Header';
import { YoutubeIcon } from '@/components/icons';
import { Loader2, FileText, Languages, AlertCircle, Clock, ClipboardCopy, Trash2, History, MessageSquare } from 'lucide-react';
import { transcribeVideo } from '@/ai/flows/transcribe-video';
import { qnaTranscript } from '@/ai/flows/qna-transcript';

type Status = 'idle' | 'processing' | 'success' | 'error';
type QnaStatus = 'idle' | 'processing' | 'success' | 'error';

type ProgressState = {
  value: number;
  message: string;
};

type VideoResult = {
  id: string;
  title: string;
  duration: string;
  transcript: string;
  wordCount: number;
  readingTime: number;
  url: string;
};

type HistoryItem = {
  id: string;
  title: string;
  url: string;
  transcript: string;
};

const getYouTubeVideoId = (url: string): string | null => {
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

export default function TranscriptionPage() {
  const [url, setUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState<ProgressState>({ value: 0, message: '' });
  const [result, setResult] = useState<VideoResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState('cs');
  const [includeTimestamps, setIncludeTimestamps] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [qnaStatus, setQnaStatus] = useState<QnaStatus>('idle');
  const [qnaError, setQnaError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('transcriptionHistory');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
    }
  }, []);

  const videoId = useMemo(() => getYouTubeVideoId(url), [url]);

  const wordCount = useMemo(() => {
    return result?.transcript.split(/\s+/).filter(Boolean).length || 0;
  }, [result]);

  const readingTime = useMemo(() => {
    if (wordCount === 0) return 0;
    return Math.ceil(wordCount / 200); // Average reading speed of 200 WPM
  }, [wordCount]);

  const handleProcessVideo = async () => {
    setError(null);
    setResult(null);
    setStatus('processing');
    setQuestion('');
    setAnswer('');
    setQnaStatus('idle');
    setQnaError(null);

    if (!videoId) {
      setError('Neplatná URL adresa YouTube videa. Zkontrolujte prosím formát.');
      setStatus('error');
      return;
    }

    try {
      setProgress({ value: 20, message: 'Odesílám požadavek na přepis...' });

      const transcriptionResult = await transcribeVideo({ url });
      
      if (!transcriptionResult || !transcriptionResult.transcript) {
        throw new Error("Přepis se nezdařil. Model nevrátil žádný text.");
      }
      
      const { transcript } = transcriptionResult;

      setProgress({ value: 90, message: 'Zpracovávám výsledek...' });

      const title = customTitle.trim() || `Přepis videa - ${videoId.slice(0, 5)}`;
      
      const newResult: VideoResult = {
        id: videoId,
        title: title,
        duration: 'N/A',
        transcript: transcript,
        wordCount: transcript.split(/\s+/).filter(Boolean).length,
        readingTime: Math.ceil(transcript.split(/\s+/).filter(Boolean).length / 200),
        url,
      };

      setResult(newResult);
      setProgress({ value: 100, message: 'Hotovo!' });
      setStatus('success');
      
      // Update history
      const newHistoryItem = { id: videoId, title: title, url, transcript: newResult.transcript };
      const updatedHistory = [newHistoryItem, ...history.filter(item => item.id !== videoId)];
      setHistory(updatedHistory);
      try {
        localStorage.setItem('transcriptionHistory', JSON.stringify(updatedHistory));
      } catch (e) {
        console.error("Failed to save history to localStorage", e);
      }
    } catch (e: any) {
        console.error(e);
        setError(e.message || 'Při přepisu videa došlo k chybě.');
        setStatus('error');
    }
  };
  
  const handleAskQuestion = async () => {
    if (!question || !result) return;
    setQnaStatus('processing');
    setAnswer('');
    setQnaError(null);
    try {
      const response = await qnaTranscript({
        transcript: result.transcript,
        question: question,
      });
      if (response && response.answer) {
        setAnswer(response.answer);
        setQnaStatus('success');
      } else {
        throw new Error('AI se nepodařilo odpovědět na otázku.');
      }
    } catch (e: any) {
      setQnaError(e.message || 'Při pokládání dotazu došlo k chybě.');
      setQnaStatus('error');
    }
  };

  const handleExport = () => {
    if (!result) return;
    const formattedTranscript = result.transcript.replace(/\n/g, '\r\n');
    const blob = new Blob([formattedTranscript], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    const date = new Date().toISOString().split('T')[0];
    link.href = URL.createObjectURL(blob);
    link.download = `transkripce_${result.id}_${date}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleCopyToClipboard = () => {
    if(!result) return;
    navigator.clipboard.writeText(result.transcript);
  };

  const handleHistoryClick = (item: HistoryItem) => {
    setUrl(item.url);
    setCustomTitle(item.title);
    const videoResultFromHistory: VideoResult = {
      id: item.id,
      title: item.title,
      url: item.url,
      transcript: item.transcript,
      duration: 'N/A', // Duration is not stored in history
      wordCount: item.transcript.split(/\s+/).filter(Boolean).length,
      readingTime: Math.ceil(item.transcript.split(/\s+/).filter(Boolean).length / 200),
    };
    setResult(videoResultFromHistory);
    setStatus('success');
    setError(null);
    setQuestion('');
    setAnswer('');
    setQnaStatus('idle');
    setQnaError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('transcriptionHistory');
    } catch (e) {
      console.error("Failed to clear history from localStorage", e);
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    try {
      localStorage.setItem('transcriptionHistory', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error("Failed to save history to localStorage", e);
    }
  };

  const isLoading = status === 'processing';

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-3xl mx-auto">
          <Card className="shadow-lg dark:shadow-2xl dark:shadow-primary/10">
            <CardHeader>
              <CardTitle className="font-headline text-3xl md:text-4xl text-center">Převod YouTube videa na text</CardTitle>
              <CardDescription className="text-center pt-2">Vložte odkaz na YouTube video a nechte umělou inteligenci vytvořit přepis.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="youtube-url">URL YouTube videa</Label>
                        <div className="relative">
                            <YoutubeIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                id="youtube-url"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                                className="pl-10"
                                disabled={isLoading}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="custom-title">Vlastní název (volitelné)</Label>
                        <Input
                            id="custom-title"
                            value={customTitle}
                            onChange={(e) => setCustomTitle(e.target.value)}
                            placeholder="Např. Moje prezentace o AI"
                            disabled={isLoading}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="language">Jazyk</Label>
                        <Select value={language} onValueChange={setLanguage} disabled={isLoading}>
                            <SelectTrigger className="w-full sm:w-[180px]" id="language">
                                <Languages className="mr-2" />
                                <SelectValue placeholder="Vyberte jazyk" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="cs">Čeština</SelectItem>
                                <SelectItem value="en">Angličtina</SelectItem>
                                <SelectItem value="sk">Slovenština</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {videoId && (
                  <div className="mt-4 aspect-video overflow-hidden rounded-lg border shadow-sm">
                    <iframe
                      key={videoId}
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${videoId}`}
                      title="Přehrávač videa YouTube"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    ></iframe>
                  </div>
                )}

                <Button onClick={handleProcessVideo} disabled={isLoading || !url} className="w-full">
                  {isLoading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Probíhá zpracování...</>
                  ) : 'Zpracovat video'}
                </Button>
              </div>

              {status === 'processing' && (
                <div className="space-y-2">
                  <Label>{progress.message}</Label>
                  <Progress value={progress.value} className="w-full" />
                </div>
              )}

              {status === 'error' && error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Chyba</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {status === 'success' && result && (
                <div className="space-y-6 animate-in fade-in-50 duration-500">
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-headline">{result.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4" /> Délka: {result.duration}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="relative">
                        <Textarea
                          value={result.transcript}
                          readOnly
                          className="h-64 text-base"
                          aria-label="Přepis videa"
                        />
                         <TooltipProvider>
                           <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={handleCopyToClipboard}>
                                  <ClipboardCopy className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Kopírovat do schránky</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                      </div>
                      <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
                        <span>Počet slov: {wordCount}</span>
                        <span>Odhadovaný čas čtení: {readingTime} min.</span>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-4 rounded-lg border">
                    <div className="flex items-center space-x-2">
                      <Switch id="timestamps" checked={includeTimestamps} onCheckedChange={setIncludeTimestamps} />
                      <Label htmlFor="timestamps">Zahrnout časové značky (funkce nedostupná)</Label>
                    </div>
                    <Button onClick={handleExport}><FileText className="mr-2" /> Exportovat do TXT</Button>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 font-headline"><MessageSquare className="h-6 w-6 text-primary"/> Zeptejte se na obsah textu</CardTitle>
                      <CardDescription>Položte AI otázku týkající se přepsaného textu.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="question-input">Vaše otázka</Label>
                        <Input
                          id="question-input"
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder="Např. Jaké jsou hlavní body videa?"
                          disabled={qnaStatus === 'processing'}
                        />
                      </div>
                      <Button onClick={handleAskQuestion} disabled={qnaStatus === 'processing' || !question}>
                        {qnaStatus === 'processing' ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Ptám se...</>
                        ) : 'Položit otázku'}
                      </Button>

                      {qnaStatus === 'processing' && (
                        <div className="flex items-center space-x-2 pt-4">
                           <Loader2 className="h-4 w-4 animate-spin text-primary" />
                           <p className="text-sm text-muted-foreground">AI přemýšlí...</p>
                        </div>
                      )}

                      {qnaStatus === 'error' && qnaError && (
                        <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Chyba v odpovědi</AlertTitle>
                          <AlertDescription>{qnaError}</AlertDescription>
                        </Alert>
                      )}

                      {qnaStatus === 'success' && answer && (
                         <Card className="bg-muted/50 mt-4">
                            <CardHeader>
                                <CardTitle className="text-lg">Odpověď AI</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm whitespace-pre-wrap">{answer}</p>
                            </CardContent>
                         </Card>
                      )}
                    </CardContent>
                  </Card>

                </div>
              )}
            </CardContent>
          </Card>
          
          {history.length > 0 && (
            <Card className="mt-8 shadow-lg dark:shadow-2xl dark:shadow-primary/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <History className="h-6 w-6 text-primary" />
                  <CardTitle className="font-headline text-2xl">Historie</CardTitle>
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={handleClearHistory} disabled={isLoading}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Vymazat historii</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {history.map(item => (
                    <li key={item.id} className="flex items-center justify-between p-2 rounded-md hover:bg-accent/10 transition-colors">
                      <button onClick={() => handleHistoryClick(item)} disabled={isLoading} className="text-left flex-grow truncate pr-4">
                        <p className="font-medium truncate">{item.title}</p>
                        <p className="text-sm text-muted-foreground truncate">{item.url}</p>
                      </button>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteHistoryItem(item.id)} disabled={isLoading} className="h-8 w-8 flex-shrink-0">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Smazat položku</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

        </div>
      </main>
      <footer className="text-center p-4 text-sm text-muted-foreground">
        Vytvořeno s ❤️ pomocí Next.js & Firebase Studio.
      </footer>
    </div>
  );
}
