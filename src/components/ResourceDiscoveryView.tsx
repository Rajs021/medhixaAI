import React, { useState } from 'react';
import { BookmarkPlus, ExternalLink, Globe, Search } from 'lucide-react';
import { resourcesApi } from '../services/backend';

interface ResourceDiscoveryViewProps {
  onToast: (msg: string) => void;
}

export const ResourceDiscoveryView: React.FC<ResourceDiscoveryViewProps> = ({ onToast }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<
    Array<{ id: string; title: string; publisher: string; url: string; snippet: string; sourceType: string }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await resourcesApi.discover(query.trim());
      setResults(res.results);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to search external resources.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">External Resource Discovery</h1>
        <p className="text-sm text-slate-600">
          Search verified external educational sources (Wikipedia, MDN Web Docs) with full source attribution.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a concept (e.g., Binary Search, TCP/IP, React Hooks, Photosynthesis)..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? 'Searching...' : 'Discover'}
        </button>
      </form>

      {!searched ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Globe className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">Search Reputable Educational Sources</h3>
          <p className="text-sm text-slate-500 mt-1">
            Enter any topic above to retrieve live articles and documentation with direct links.
          </p>
        </div>
      ) : loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Searching external knowledge bases...</div>
      ) : results.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No external resources found for "{query}". Try a broader term.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                    {item.publisher}
                  </span>
                  <span className="text-[11px] uppercase text-slate-400">{item.sourceType}</span>
                </div>
                <h3 className="font-bold text-slate-900 mb-1.5">{item.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-3">{item.snippet}</p>
              </div>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  Open Original Source <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={() => onToast(`Bookmarked "${item.title}" from ${item.publisher}.`)}
                  className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" /> Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
