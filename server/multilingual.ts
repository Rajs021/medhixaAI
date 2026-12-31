import { Request, Response, Router } from 'express';
import { routeAiTask } from './ai-orchestrator.ts';

export const multilingualRouter = Router();

multilingualRouter.get('/capabilities', (_req: Request, res: Response) => {
  res.json({
    supportedLanguages: [
      'English',
      'Telugu',
      'Hindi',
      'Tamil',
      'Kannada',
      'Malayalam',
      'Bengali',
      'Marathi',
      'Gujarati',
      'Punjabi',
      'Odia',
      'Urdu',
    ],
    speechProviders: {
      sarvam: Boolean(process.env.SARVAM_API_KEY?.trim()),
      elevenlabs: Boolean(process.env.ELEVENLABS_API_KEY?.trim()),
      bhashini: Boolean(process.env.BHASHINI_API_KEY?.trim()),
      browserWebSpeech: true,
    },
  });
});

multilingualRouter.post('/translate', async (req: Request, res: Response) => {
  const text = String(req.body?.text || '').trim();
  const targetLanguage = String(req.body?.targetLanguage || 'Telugu').trim();
  if (!text) {
    return res.status(400).json({ error: 'MISSING_TEXT', message: 'Text to translate is required.' });
  }
  try {
    const result = await routeAiTask({
      prompt: `Translate the following educational text accurately into ${targetLanguage}, preserving technical terms in English where helpful:\n\n${text}`,
      taskCategory: 'multilingual',
      language: targetLanguage,
    });
    return res.json({
      translatedText: result.text,
      provider: result.provider,
      model: result.model,
    });
  } catch (err) {
    return res.status(502).json({
      error: 'TRANSLATION_FAILED',
      message: err instanceof Error ? err.message : 'Translation failed.',
    });
  }
});
