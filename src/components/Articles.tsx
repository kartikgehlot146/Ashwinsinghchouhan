import { useState, useMemo, MouseEvent } from 'react';
import { Search, Calendar, ChevronLeft, Eye, Clock, Bookmark, Share2, Check } from 'lucide-react';
import { articlesData } from '../data';
import { ArticleItem } from '../types';

interface ArticlesProps {
  articles?: ArticleItem[];
  articleIndices?: { categories: string[]; keywords: string[] };
  setCurrentPage?: (page: string) => void;
}

export default function Articles({ 
  articles = articlesData,
  articleIndices,
  setCurrentPage
}: ArticlesProps) {
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Derive categories
  const categories = useMemo(() => {
    if (articleIndices && articleIndices.categories && articleIndices.categories.length > 0) {
      return ['All', ...articleIndices.categories];
    }
    const list = new Set(articles.map(a => a.category));
    return ['All', ...Array.from(list)];
  }, [articles, articleIndices]);

  // Filter and sort articles
  const filteredArticles = useMemo(() => {
    const parseDate = (dStr: string | undefined): number => {
      if (!dStr) return 0;
      const t = Date.parse(dStr);
      return isNaN(t) ? 0 : dStr.includes('T') ? t : new Date(dStr).getTime();
    };

    const sorted = [...articles].sort((a, b) => {
      if (a.createdAt && b.createdAt) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (a.createdAt) return -1;
      if (b.createdAt) return 1;

      const timeA = parseDate(a.date);
      const timeB = parseDate(b.date);
      if (timeA !== timeB) {
        return timeB - timeA;
      }

      return b.id.localeCompare(a.id);
    });

    return sorted.filter((art) => {
      const matchesSearch = 
        art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.summary.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || art.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory, articles]);

  const handleCopyLink = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}/articles/${id}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleReadArticle = (article: ArticleItem) => {
    if (setCurrentPage) {
      setCurrentPage(`/articles/${article.id}`);
    } else {
      setSelectedArticle(article);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleGoBack = () => {
    setSelectedArticle(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (selectedArticle) {
    return (
      <div className="relative pt-6 pb-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Back button and sharing controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleGoBack}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back to Articles</span>
            </button>
            
            <button
              onClick={(e) => handleCopyLink(selectedArticle.id, e)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-xs font-medium text-slate-400 hover:text-sky-400 hover:border-sky-400/20 transition-all cursor-pointer"
            >
              {copiedId === selectedArticle.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share Article</span>
                </>
              )}
            </button>
          </div>

          {/* Article Header */}
          <div className="space-y-4">
            <span className="inline-flex items-center rounded-md bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 text-xs font-semibold text-sky-400 font-mono tracking-wider uppercase">
              {selectedArticle.category}
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-white leading-tight">
              {selectedArticle.title}
            </h1>

            {/* Author / meta line */}
            <div className="border-y border-white/5 py-4 flex flex-wrap items-center gap-6 text-xs text-slate-400 font-mono">
              <div className="flex items-center space-x-2">
                <span className="h-2 w-2 rounded-full bg-sky-500"></span>
                <span className="font-sans text-slate-200">Category: {selectedArticle.category}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>Date: {selectedArticle.date}</span>
              </div>
            </div>
          </div>

          {/* Brief Summary / Description */}
          <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Short Description Summary</span>
            <p className="text-sm text-slate-200 leading-relaxed font-sans">{selectedArticle.summary}</p>
          </div>

          {/* Article Content */}
          <article className="prose prose-invert max-w-none text-slate-300 space-y-6 leading-relaxed">
            {selectedArticle.content.trim().startsWith('<') ? (
              <div 
                className="space-y-4 text-xs sm:text-sm text-slate-300 font-sans"
                dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
              />
            ) : (
              selectedArticle.content.split('\n\n').map((paragraph, index) => {
                if (paragraph.startsWith('### ')) {
                  return (
                    <h3 key={index} className="text-xl sm:text-2xl font-serif font-bold text-white pt-4 tracking-tight">
                      {paragraph.replace('### ', '')}
                    </h3>
                  );
                }
                if (paragraph.startsWith('#### ')) {
                  return (
                    <h4 key={index} className="text-lg font-bold text-sky-400 pt-2 tracking-tight">
                      {paragraph.replace('#### ', '')}
                    </h4>
                  );
                }
                return (
                  <p key={index} className="text-sm sm:text-base text-slate-305 text-slate-300 leading-relaxed font-normal">
                    {paragraph}
                  </p>
                );
              })
            )}
          </article>

          {/* Tags and PDF Attachment */}
          {selectedArticle.tags && selectedArticle.tags.length > 0 && (
            <div className="space-y-2 pt-4 border-t border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Tags</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedArticle.tags.map(tag => (
                  <span key={tag} className="px-2.5 py-1 rounded-md text-[11px] bg-white/5 border border-white/5 text-slate-300">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {selectedArticle.pdfUrl && (
            <div className="pt-4 border-t border-white/5">
              <a
                href={selectedArticle.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2 px-4 py-2.5 bg-sky-500/15 border border-sky-500/25 text-sky-400 hover:bg-sky-500 hover:text-white rounded-lg text-xs font-bold transition-all"
              >
                <span>View Full Article PDF</span>
              </a>
            </div>
          )}

          {/* Reader Footer banner */}
          <div className="mt-12 bg-slate-900/40 border border-white/5 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="block text-xs font-mono text-slate-500 uppercase">SUGGEST FEEDBACK</span>
              <span className="block text-sm text-slate-300 mt-1 max-w-sm font-normal">
                Have scientific comments or want to reference this article in your study materials?
              </span>
            </div>
            <button
              onClick={() => {
                // Route to contact
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center space-x-1 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-lg text-xs tracking-wider transition-all cursor-pointer"
            >
              <span>Discuss Article</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="relative pt-6 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono tracking-widest text-sky-400 uppercase">Science & Society</h4>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Scientific Articles & Insights
          </h1>
          <p className="text-sm text-slate-400 max-w-xl leading-relaxed font-sans">
            Accessible papers exploring core bio-physiological mechanisms, clinical pharmacology trends, 
            and the fascinating biological chemistry behind plant-mediated cell defenses.
          </p>
        </div>

        {/* Searching & Filter Selection */}
        <div className="bg-glass rounded-xl p-5 border border-white/5 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            
            {/* Search Bar */}
            <div className="relative flex-1 w-full">
              <Search className="absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by title or snippet..."
                className="w-full rounded-lg bg-slate-900/60 border border-white/5 py-2.5 pr-4 pl-10 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20"
              />
            </div>

            {/* Category selection bar */}
            <div className="flex items-center gap-1.5 self-start md:self-auto overflow-x-auto max-w-full no-scrollbar pb-1 md:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer border selection-none transition-all duration-150 shrink-0 ${
                    selectedCategory === cat 
                      ? 'bg-sky-500/15 border-sky-500/30 text-sky-300' 
                      : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

          </div>

          {/* Interactive Index Keywords suggestion pills */}
          {articleIndices && articleIndices.keywords && articleIndices.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2 items-center text-xs border-t border-white/5">
              <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider">Search Keywords Index:</span>
              {articleIndices.keywords.map((word) => (
                <button
                  key={word}
                  onClick={() => setSearchQuery(word)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-all cursor-pointer ${
                    searchQuery.toLowerCase() === word.toLowerCase()
                      ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                      : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white hover:border-white/10'
                  }`}
                >
                  {word}
                </button>
              ))}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-red-400 hover:text-red-300 ml-1.5 font-bold hover:underline py-0.5 text-[10.5px]"
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>

        {/* Articles List rendering */}
        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <div 
                key={article.id}
                onClick={() => handleReadArticle(article)}
                className="bg-glass rounded-xl border border-white/5 hover:border-sky-500/20 transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between cursor-pointer group"
              >
                <div className="space-y-4">
                  
                  {/* Meta tag */}
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {article.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-sky-400" />
                      {article.readTime}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-serif font-bold text-white group-hover:text-sky-400 transition-colors duration-200 line-clamp-2">
                    {article.title}
                  </h3>

                  {/* Summary */}
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed font-sans">
                    {article.summary}
                  </p>

                </div>

                <div className="border-t border-white/5 mt-6 pt-4 flex items-center justify-between">
                  <span className="text-[11px] font-mono font-semibold text-sky-400 uppercase tracking-wider bg-sky-500/5 px-2 py-0.5 rounded border border-sky-500/10">
                    {article.category}
                  </span>
                  
                  <button 
                    onClick={(e) => handleCopyLink(article.id, e)}
                    className="h-8 w-8 rounded-lg bg-white/5 hover:bg-sky-500/15 border border-white/5 hover:border-sky-500/20 flex items-center justify-center text-slate-400 hover:text-sky-300 transition-colors"
                    title="Copy Link Address"
                  >
                    {copiedId === article.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-glass rounded-xl border border-white/5">
            <Bookmark className="h-10 w-10 text-slate-500 mx-auto mb-4 animate-bounce" />
            <h3 className="text-lg font-bold text-white">No articles matched</h3>
            <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto">
              We couldn't find any articles matching your search query. Try another term or reset filters.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
