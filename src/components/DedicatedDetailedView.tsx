import { useState, useEffect } from 'react';
import { ArrowLeft, Download, FileText, Calendar, Hash, BookOpen, Layers, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { ResearchItem, ArticleItem, NoteItem } from '../types';

interface DedicatedDetailedViewProps {
  type: 'researches' | 'articles' | 'notes';
  item: ResearchItem | ArticleItem | NoteItem;
  onBack: () => void;
}

export default function DedicatedDetailedView({ type, item, onBack }: DedicatedDetailedViewProps) {
  const [isVerifyingLink, setIsVerifyingLink] = useState(false);
  const [isValidatingLink, setIsValidatingLink] = useState(false);
  const [linkValidationError, setLinkValidationError] = useState<string | null>(null);
  const [isLinkValid, setIsLinkValid] = useState<boolean | null>(null);

  // Extract specific details depending on the item type
  const isResearch = type === 'researches';
  const isArticle = type === 'articles';
  const isNote = type === 'notes';

  // Cast appropriately
  const resItem = item as ResearchItem;
  const artItem = item as ArticleItem;
  const noteItem = item as NoteItem;

  // 1. Research specifications mapping
  const title = item.title;
  const pdfUrl = item.pdfUrl;

  const tags = isResearch 
    ? (resItem.keywords || [])
    : isArticle 
      ? (artItem.tags || [])
      : (noteItem.topics || []);

  const description = isResearch
    ? resItem.abstract
    : isArticle
      ? artItem.summary
      : noteItem.description || '';

  const fullContent = isResearch
    ? resItem.extendedAbstract
    : isArticle
      ? artItem.content
      : null; // Lecture notes show description, topics, title and PDF

  const categoryLabel = isResearch
    ? resItem.category
    : isArticle
      ? artItem.category
      : noteItem.type;

  const dateLabel = isArticle ? artItem.date : isNote ? noteItem.date : resItem.duration;

  // Check link validity on load
  useEffect(() => {
    const validatePdfLink = async () => {
      if (!pdfUrl) return;
      setIsValidatingLink(true);
      setLinkValidationError(null);
      setIsLinkValid(null);
      try {
        const response = await fetch('/api/check-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: pdfUrl })
        });
        if (!response.ok) {
          throw new Error(`validation status: ${response.status}`);
        }
        const data = await response.json();
        if (data.valid) {
          setIsLinkValid(true);
        } else {
          setIsLinkValid(false);
          setLinkValidationError(data.error || 'The supplementary file is unreachable from the public site.');
        }
      } catch (err: any) {
        setIsLinkValid(false);
        setLinkValidationError(err.message || 'Unable to establish validation check for the attached PDF.');
      } finally {
        setIsValidatingLink(false);
      }
    };
    validatePdfLink();
  }, [pdfUrl]);

  // View PDF in browser viewer (new tab) directly
  const handleViewPdf = () => {
    if (!pdfUrl) return;
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

  // Direct download PDF
  const handleDownloadPdf = async () => {
    if (!pdfUrl) return;
    
    const isLocalUpload = pdfUrl.startsWith('/uploads/') || pdfUrl.includes(window.location.host) || pdfUrl.startsWith(window.location.origin);
    
    if (!isLocalUpload) {
      // For external documents, open immediately to trigger the browser's download prompt or viewer
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setIsVerifyingLink(true);
    try {
      const response = await fetch(pdfUrl);
      if (!response.ok) throw new Error('Download request rejected or file unreachable.');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      const filenameMatch = pdfUrl.match(/[^/]+$/);
      let cleanFilename = filenameMatch ? filenameMatch[0] : 'document.pdf';
      if (cleanFilename.includes('?')) {
        cleanFilename = cleanFilename.split('?')[0];
      }
      a.download = cleanFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: any) {
      // Safe fallback to native click behavior if the blob generation is blocked
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setIsVerifyingLink(false);
    }
  };

  return (
    <div className="relative pt-6 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
        
        {/* Navigation Back Button Control */}
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 rounded-lg bg-white/5 border border-white/10 px-4 py-2 text-xs font-mono font-bold text-slate-350 hover:bg-white/10 hover:text-white transition-all cursor-pointer group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Catalog</span>
        </button>

        {/* Dedicated Main Content Card */}
        <div className="bg-[#0b101c]/90 rounded-2xl border border-white/5 p-6 sm:p-10 space-y-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-sky-500/5 blur-3xl pointer-events-none" />

          {/* Type Header Tag */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4 text-xs font-mono">
            <span className="inline-flex items-center rounded-md bg-sky-500/10 border border-sky-500/20 px-3 py-1 text-[11px] font-bold text-sky-400 capitalize">
              {type.slice(0, -1)} Record
            </span>

            <div className="flex items-center space-x-4 text-slate-400">
              {categoryLabel && (
                <span className="flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5 text-sky-400/80" />
                  <span>Category: {categoryLabel}</span>
                </span>
              )}
              {dateLabel && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-sky-400/80" />
                  <span>{isResearch ? 'Duration' : 'Published'}: {dateLabel}</span>
                </span>
              )}
            </div>
          </div>

          {/* Title Area */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight leading-snug">
            {title}
          </h1>

          {/* Metadata for Note specific items (Course specifications) */}
          {isNote && (
            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-2 mt-4 font-mono text-xs">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-sky-400" />
                <span className="text-slate-300 font-sans">
                  Course Assignment: <strong className="text-white">{noteItem.course}</strong>
                </span>
              </div>
              {noteItem.courseCode && (
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4 text-sky-450 text-sky-450" />
                  <span className="text-slate-300 font-sans">
                    Course Code: <strong className="text-white">{noteItem.courseCode}</strong>
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Description Summary Block */}
          {description && (
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                Description Summary
              </span>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans font-normal italic border-l-2 border-sky-500/50 pl-4">
                "{description}"
              </p>
            </div>
          )}

          {/* Rich Full Content Block */}
          {fullContent && (
            <div className="space-y-4 pt-4 border-t border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                Full Document Content
              </span>
              <article className="prose prose-invert max-w-none text-slate-350 leading-relaxed text-sm sm:text-base font-sans">
                {fullContent.trim().startsWith('<') ? (
                  <div 
                    className="space-y-4"
                    dangerouslySetInnerHTML={{ __html: fullContent }}
                  />
                ) : (
                  fullContent.split('\n\n').map((paragraph, index) => {
                    if (paragraph.startsWith('### ')) {
                      return (
                        <h3 key={index} className="text-xl font-serif font-bold text-white pt-4 tracking-tight">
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
                      <p key={index} className="leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  })
                )}
              </article>
            </div>
          )}

          {/* Mapped Keywords Tags */}
          {tags.length > 0 && (
            <div className="space-y-2 pt-6 border-t border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                Resource Keywords
              </span>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-lg bg-sky-500/5 border border-sky-500/10 px-3 py-1 text-xs font-medium text-sky-400 hover:bg-sky-500/10 transition-colors"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Document Download and View Block */}
          {pdfUrl ? (
            <div className="pt-6 border-t border-white/5 space-y-3.5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center space-x-2 text-slate-400 font-mono text-xs">
                  <FileText className="h-4 w-4 text-sky-400" />
                  <span className="font-sans">Attached Reference Document Available ({isNote && noteItem.fileSize ? noteItem.fileSize : 'PDF Document'})</span>
                </div>
                {isValidatingLink && (
                  <div className="flex items-center space-x-1.5 text-slate-500 font-mono text-[10px]">
                    <Loader2 className="h-3 w-3 animate-spin text-sky-400" />
                    <span>Checking live availability...</span>
                  </div>
                )}
                {isLinkValid === true && (
                  <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Accessible
                  </span>
                )}
              </div>

              {isLinkValid === false && (
                <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 text-xs text-red-400 font-sans flex items-start gap-2.5 shadow-md">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400 animate-pulse" />
                  <div className="space-y-1">
                    <span className="font-bold block text-white/90">Document Access Error</span>
                    <span>{linkValidationError || 'The attached PDF file is unreachable or cannot be resolved publicly at this moment.'}</span>
                  </div>
                </div>
              )}
              
              <div className="flex flex-wrap gap-4">
                {/* View PDF Button */}
                <button
                  onClick={handleViewPdf}
                  disabled={isVerifyingLink || isValidatingLink || isLinkValid === false}
                  className="inline-flex items-center space-x-2 px-5 py-3 bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 hover:text-white rounded-lg text-xs font-bold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifyingLink ? (
                    <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                  ) : null}
                  <span>View PDF in Browser Tab</span>
                </button>

                {/* Download PDF Button */}
                <button
                  onClick={handleDownloadPdf}
                  disabled={isVerifyingLink || isValidatingLink || isLinkValid === false}
                  className="inline-flex items-center space-x-2 px-5 py-3 bg-sky-500 text-slate-950 hover:bg-sky-400 font-extrabold rounded-lg text-xs transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifyingLink ? (
                    <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>{isVerifyingLink ? 'Downloading File...' : 'Download PDF Document'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-6 border-t border-white/5 text-xs text-slate-500 italic">
              No supplementary PDF document remains attached to this file entry.
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
