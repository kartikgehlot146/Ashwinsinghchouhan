import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Beaker, FileText, Calendar, Wallet, Layers, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { researchesData } from '../data';
import { ResearchItem } from '../types';

interface ResearchesProps {
  researches?: ResearchItem[];
  researchIndices?: { categories: string[]; keywords: string[] };
  setCurrentPage?: (page: string) => void;
}

export default function Researches({ 
  researches = researchesData,
  researchIndices,
  setCurrentPage
}: ResearchesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Derive categories for filtering
  const categories = useMemo(() => {
    if (researchIndices && researchIndices.categories && researchIndices.categories.length > 0) {
      return ['All', ...researchIndices.categories];
    }
    const list = new Set(researches.map(r => r.category));
    return ['All', ...Array.from(list)];
  }, [researches, researchIndices]);

  // Filter and sort research items
  const filteredResearches = useMemo(() => {
    const sorted = [...researches].sort((a, b) => {
      if (a.createdAt && b.createdAt) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (a.createdAt) return -1;
      if (b.createdAt) return 1;

      // Extract duration start year
      const getYear = (duration: string) => {
        const match = duration.match(/(\d{4})/);
        return match ? parseInt(match[1]) : 0;
      };
      const yearA = getYear(a.duration);
      const yearB = getYear(b.duration);
      if (yearA !== yearB) {
        return yearB - yearA;
      }

      return b.id.localeCompare(a.id);
    });

    return sorted.filter((r) => {
      const matchesSearch = 
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = selectedCategory === 'All' || r.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || r.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [searchQuery, selectedCategory, selectedStatus, researches]);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div className="relative pt-6 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono tracking-widest text-sky-400 uppercase">Pre-clinical R&D</h4>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Scientific Research Projects
          </h1>
          <p className="text-sm text-slate-400 max-w-xl leading-relaxed font-sans">
            In-vivo profiling, molecular docking, and phytochemical investigations aimed at discovering 
            sustainable botanical remedies for severe neurological and endocrinological pathologies.
          </p>
        </div>

        {/* Searching & Filters Controls */}
        <div className="bg-glass rounded-xl p-5 border border-white/5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Search Bar */}
            <div className="relative md:col-span-6">
              <Search className="absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, description, or keyword..."
                className="w-full rounded-lg bg-slate-900/60 border border-white/5 py-2.5 pr-4 pl-10 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20"
              />
            </div>

            {/* Category Select */}
            <div className="relative md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-lg bg-slate-900/60 border border-white/5 py-2.5 px-4 text-sm text-slate-300 focus:outline-none focus:border-sky-500/50 cursor-pointer"
              >
                <option value="All">All Categories</option>
                {categories.filter(c => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Status Select */}
            <div className="relative md:col-span-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full rounded-lg bg-slate-900/60 border border-white/5 py-2.5 px-4 text-sm text-slate-300 focus:outline-none focus:border-sky-500/50 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active Projects</option>
                <option value="Completed">Completed Projects</option>
              </select>
            </div>

          </div>

          {/* Interactive Index Keywords suggestion pills */}
          {researchIndices && researchIndices.keywords && researchIndices.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2 items-center text-xs border-t border-white/5">
              <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider">Search Keywords Index:</span>
              {researchIndices.keywords.map((word) => (
                <button
                  key={word}
                  onClick={() => setSearchQuery(word)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-all cursor-pointer ${
                    searchQuery.toLowerCase() === word.toLowerCase()
                      ? 'bg-sky-500/15 border-sky-500/30 text-sky-400'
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

        {/* Research Grid list */}
        {filteredResearches.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {filteredResearches.map((research) => {
              return (
                <div 
                  key={research.id}
                  onClick={() => setCurrentPage?.(`/researches/${research.id}`)}
                  className="bg-glass rounded-xl border border-white/5 hover:border-sky-500/10 transition-all duration-300 overflow-hidden cursor-pointer group hover:scale-[1.005]"
                >
                  <div className="p-6 sm:p-8 space-y-4">
                    
                    {/* Upper Meta line */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-semibold border ${
                          research.status === 'Active' 
                            ? 'bg-rose-500/10 border-rose-500/20 text-highlight-500' 
                            : 'bg-slate-500/10 border-white/5 text-slate-400'
                        }`}>
                          {research.status}
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="text-sky-400 tracking-wide">{research.category}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-slate-500">
                        <Calendar className="h-4 w-4" />
                        <span>{research.duration}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h2 className="text-xl sm:text-2xl font-serif font-bold text-white leading-snug group-hover:text-sky-400 transition-colors">
                      {research.title}
                    </h2>

                    {/* Abstract brief */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Abstract / Description</span>
                      <p className="text-sm text-slate-300 leading-relaxed font-sans">
                        {research.abstract}
                      </p>
                    </div>

                    {/* Keywords tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {((research.tags && research.tags.length > 0) ? research.tags : research.keywords).map((word) => (
                        <span 
                          key={word}
                          className="inline-flex items-center rounded-md bg-white/5 px-2.5 py-1 text-[10px] font-medium text-sky-450 text-sky-300 border border-white/5 hover:border-sky-500/10 transition-colors"
                        >
                          #{word}
                        </span>
                      ))}
                    </div>

                    {/* Lower Row Controls */}
                    <div className="border-t border-white/5 pt-4 flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-mono">Role: <strong className="text-slate-450 text-slate-350 font-sans">{research.role}</strong></span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentPage?.(`/researches/${research.id}`);
                        }}
                        className="inline-flex items-center space-x-1.5 text-xs font-bold text-sky-400 hover:text-sky-350 transition-colors uppercase tracking-wider cursor-pointer py-1 px-2.5 rounded-md hover:bg-sky-500/5"
                      >
                        <span>Open Dedicated Study Page</span>
                        <Beaker className="h-4 w-4 text-pink-400 animate-pulse" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-glass rounded-xl border border-white/5">
            <Beaker className="h-10 w-10 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">No research documents matched</h3>
            <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto">
              Try adjusting your keyword query or clearing the category and status filters.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
