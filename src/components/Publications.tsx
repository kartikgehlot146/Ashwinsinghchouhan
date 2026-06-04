import { useState, useMemo, MouseEvent } from 'react';
import { Search, FileText, Globe, Copy, Check, Filter, SortAsc, SortDesc, Library } from 'lucide-react';
import { publicationsData } from '../data';
import { PublicationItem } from '../types';

interface PublicationsProps {
  publications?: PublicationItem[];
}

export default function Publications({ publications = publicationsData }: PublicationsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sortByYear, setSortByYear] = useState<'desc' | 'asc'>('desc');

  // Filter and sort publications
  const processedPublications = useMemo(() => {
    const parseDate = (dStr: string | undefined): number => {
      if (!dStr) return 0;
      const t = Date.parse(dStr);
      return isNaN(t) ? 0 : dStr.includes('T') ? t : new Date(dStr).getTime();
    };

    let result = publications.filter((p) => {
      const matchesSearch = 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.journal.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.authors.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesSearch;
    });

    // Sort by year
    result.sort((a, b) => {
      if (sortByYear === 'desc') {
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (a.createdAt) return -1;
        if (b.createdAt) return 1;

        if (a.year !== b.year) {
          return b.year - a.year;
        }

        const dateA = parseDate(a.date);
        const dateB = parseDate(b.date);
        if (dateA !== dateB) return dateB - dateA;

        return b.id.localeCompare(a.id);
      } else {
        if (a.createdAt && b.createdAt) {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (a.createdAt) return 1;
        if (b.createdAt) return -1;

        if (a.year !== b.year) {
          return a.year - b.year;
        }

        const dateA = parseDate(a.date);
        const dateB = parseDate(b.date);
        if (dateA !== dateB) return dateA - dateB;

        return a.id.localeCompare(b.id);
      }
    });

    return result;
  }, [searchQuery, sortByYear, publications]);

  // Copy standard APA Academic Reference to Clipboard
  const handleCopyCitation = (pub: PublicationItem, e: MouseEvent) => {
    e.stopPropagation();
    const apaFormat = `${pub.authors} (${pub.year}). ${pub.title}. *${pub.journal}*, ${pub.volumeLabel || ''}. ${pub.doi ? `https://doi.org/${pub.doi}` : ''}`;
    
    navigator.clipboard.writeText(apaFormat);
    setCopiedId(pub.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="relative pt-6 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono tracking-widest text-sky-400 uppercase">Scholarly Works</h4>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Academic Research Publications
          </h1>
          <p className="text-sm text-slate-400 max-w-xl leading-relaxed font-sans">
            A comprehensive, peer-reviewed collection of journal papers, specialized treatise chapters, 
            and extensive pharmacotherapy reviews published in high-impact medical and life science indexing bodies.
          </p>
        </div>

        {/* Search, Filter, and Sort Toolbar */}
        <div className="bg-glass rounded-xl p-5 border border-white/5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            
            {/* Search Box */}
            <div className="relative md:col-span-10">
              <Search className="absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by publication title, journal name, or author..."
                className="w-full rounded-lg bg-slate-900/60 border border-white/5 py-2.5 pr-4 pl-10 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20"
              />
            </div>

            {/* Sort Order Toggles */}
            <div className="md:col-span-2 flex justify-end">
              <button
                onClick={() => setSortByYear(prev => prev === 'desc' ? 'asc' : 'desc')}
                className="inline-flex w-full md:w-auto items-center justify-center space-x-2 px-3.5 py-2.5 rounded-lg border border-white/5 bg-slate-900/60 text-xs font-semibold text-slate-300 hover:text-white hover:border-sky-500/20 select-none cursor-pointer"
              >
                {sortByYear === 'desc' ? (
                  <>
                    <SortDesc className="h-4 w-4 text-sky-400" />
                    <span>Year: Dec</span>
                  </>
                ) : (
                  <>
                    <SortAsc className="h-4 w-4 text-sky-400" />
                    <span>Year: Asc</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Publications List */}
        {processedPublications.length > 0 ? (
          <div className="space-y-6">
            {processedPublications.map((pub) => {
              const displayCoAuthors = pub.coAuthors || pub.authors;
              return (
                <div 
                  key={pub.id}
                  className="bg-glass rounded-xl border border-white/5 hover:border-sky-500/10 transition-all duration-300 p-6 sm:p-8 space-y-4"
                >
                  
                  {/* Header tag and metrics row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                    <span className="inline-flex items-center rounded bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-400">
                      Category: {pub.category || pub.type}
                    </span>
                    <span className="text-slate-400 font-bold">Date: {pub.date || pub.year}</span>
                  </div>

                  {/* Document Information content */}
                  <div className="space-y-2">
                    <h3 className="text-lg sm:text-xl font-serif font-bold text-white tracking-tight leading-snug">
                      {pub.title}
                    </h3>
                  </div>

                  {/* Co-authors Credit */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-505 text-slate-500 uppercase tracking-wider block">Co-authors Signature & Credits</span>
                    <p className="text-xs text-slate-350 font-medium">
                      {displayCoAuthors}
                    </p>
                  </div>

                  {/* Short Abstract */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Abstract Summary</span>
                    <p className="text-xs text-slate-400 leading-relaxed italic border-l border-sky-500/25 pl-3">
                      "{pub.abstract}"
                    </p>
                  </div>

                  {/* Outer direct URL link */}
                  <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-[10px] font-mono text-slate-500 select-all self-start sm:self-auto uppercase">
                      {pub.doi ? `DOI: ${pub.doi}` : 'N/A DOI'}
                    </div>

                    {pub.doi && (
                      <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                        <a
                          href={pub.doi.trim().startsWith('http') ? pub.doi.trim() : `https://doi.org/${pub.doi.trim()}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 px-3 py-1.5 text-xs font-medium text-sky-400 hover:bg-sky-500 hover:text-slate-950 transition-all font-sans"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          <span>View DOI Link</span>
                        </a>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-glass rounded-xl border border-white/5">
            <Library className="h-10 w-10 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">No publications matched</h3>
            <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto">
              Please try adjusting your search parameter or checking another citation type from the dropdown selector.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
