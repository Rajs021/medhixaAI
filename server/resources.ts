import { Request, Response, Router } from 'express';

export const resourcesRouter = Router();

export interface ExternalResourceItem {
  id: string;
  title: string;
  publisher: string;
  url: string;
  snippet: string;
  sourceType: 'encyclopedia' | 'documentation';
}

resourcesRouter.get('/discover', async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q) {
    return res.status(400).json({ error: 'MISSING_QUERY', message: 'Search query q is required.' });
  }

  const results: ExternalResourceItem[] = [];

  // 1. Wikipedia Public API
  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      q
    )}&srlimit=4&format=json&origin=*`;
    const wikiRes = await fetch(wikiUrl, { headers: { 'User-Agent': 'MEDHIXA-Edu/1.0' } });
    if (wikiRes.ok) {
      const data = (await wikiRes.json()) as {
        query?: { search?: Array<{ pageid: number; title: string; snippet: string }> };
      };
      for (const item of data.query?.search || []) {
        const cleanSnippet = item.snippet.replace(/<[^>]+>/g, '');
        results.push({
          id: `wiki-${item.pageid}`,
          title: item.title,
          publisher: 'Wikipedia',
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
          snippet: cleanSnippet,
          sourceType: 'encyclopedia',
        });
      }
    }
  } catch {
    // Non-fatal if Wikipedia is unreachable
  }

  // 2. MDN Web Docs Public Search API
  try {
    const mdnUrl = `https://developer.mozilla.org/api/v1/search?q=${encodeURIComponent(q)}&locale=en-US&size=4`;
    const mdnRes = await fetch(mdnUrl, { headers: { 'User-Agent': 'MEDHIXA-Edu/1.0' } });
    if (mdnRes.ok) {
      const data = (await mdnRes.json()) as {
        documents?: Array<{ mdn_url: string; title: string; summary: string }>;
      };
      for (const doc of data.documents || []) {
        results.push({
          id: `mdn-${doc.mdn_url}`,
          title: doc.title,
          publisher: 'MDN Web Docs',
          url: `https://developer.mozilla.org${doc.mdn_url}`,
          snippet: doc.summary || 'Official MDN Web Docs reference.',
          sourceType: 'documentation',
        });
      }
    }
  } catch {
    // Non-fatal if MDN is unreachable
  }

  return res.json({ query: q, results });
});
