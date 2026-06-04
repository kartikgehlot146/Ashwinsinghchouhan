import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { 
  Bold, Italic, Underline, List, ListOrdered, UploadCloud, Link, 
  FileText, Check, AlertCircle, X, Trash2, RefreshCw 
} from 'lucide-react';
import { supabase } from '../supabaseClient';

// ==========================================
// 1. RICH TEXT EDITOR (MS WORD-LIKE)
// ==========================================
interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder = "Type content here..." }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  // Sync value with contentEditable on mount and when it changes externally
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCmd = (command: string, arg: string = '') => {
    document.execCommand(command, false, arg);
    handleInput();
  };

  return (
    <div className="border border-white/10 rounded-xl overflow-hidden bg-slate-950/80 transition-all focus-within:border-sky-500/30">
      {/* Visual Menu Ribbon */}
      <div className="flex flex-wrap items-center gap-1 bg-slate-900 border-b border-white/10 p-2 text-slate-400">
        <button
          type="button"
          onClick={() => execCmd('bold')}
          className="p-1.5 rounded hover:bg-white/5 hover:text-white transition-all"
          title="Bold (Ctrl+B)"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd('italic')}
          className="p-1.5 rounded hover:bg-white/5 hover:text-white transition-all"
          title="Italic (Ctrl+I)"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd('underline')}
          className="p-1.5 rounded hover:bg-white/5 hover:text-white transition-all"
          title="Underline (Ctrl+U)"
        >
          <Underline className="h-3.5 w-3.5" />
        </button>
        
        <div className="h-4 w-[1px] bg-white/10 mx-1"></div>
        
        <button
          type="button"
          onClick={() => execCmd('formatBlock', '<h1>')}
          className="px-2 py-0.5 rounded text-[10px] hover:bg-white/5 hover:text-white transition-all font-bold font-mono"
          title="Heading 1"
        >
          H1
        </button>
        <button
          type="button"
          onClick={() => execCmd('formatBlock', '<h2>')}
          className="px-2 py-0.5 rounded text-[10px] hover:bg-white/5 hover:text-white transition-all font-bold font-mono"
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => execCmd('formatBlock', '<h3>')}
          className="px-2 py-0.5 rounded text-[10px] hover:bg-white/5 hover:text-white transition-all font-bold font-mono"
          title="Heading 3"
        >
          H3
        </button>
        <button
          type="button"
          onClick={() => execCmd('formatBlock', '<p>')}
          className="px-2 py-0.5 rounded text-[10px] hover:bg-white/5 hover:text-white transition-all font-mono"
          title="Paragraph text"
        >
          P
        </button>

        <div className="h-4 w-[1px] bg-white/10 mx-1"></div>

        <button
          type="button"
          onClick={() => execCmd('insertUnorderedList')}
          className="p-1.5 rounded hover:bg-white/5 hover:text-white transition-all"
          title="Bullet List"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd('insertOrderedList')}
          className="p-1.5 rounded hover:bg-white/5 hover:text-white transition-all"
          title="Numbered List"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>

        <div className="h-4 w-[1px] bg-white/10 mx-1"></div>

        <button
          type="button"
          onClick={() => execCmd('removeFormat')}
          className="px-2 py-0.5 rounded text-[10px] hover:bg-white/5 hover:text-red-400 font-mono transition-all"
          title="Clear formatting"
        >
          Clear
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="relative">
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          className="min-h-[180px] max-h-[400px] p-4 text-xs font-sans text-slate-200 outline-none focus:ring-0 bg-transparent leading-relaxed overflow-y-auto prose prose-invert prose-xs max-w-none"
          style={{ direction: 'ltr' }}
        />
        {(!value || value === '<br>' || value === '') && (
          <div className="absolute top-4 left-4 text-xs text-slate-500 pointer-events-none font-sans">
            {placeholder}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 2. TAGS INPUT (COMMA / ENTER REGISTER)
// ==========================================
interface TagsInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export function TagsInput({ tags = [], onChange, placeholder = "Type tag and press comma (,) or Enter..." }: TagsInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addTag = (val: string) => {
    const trimmed = val.trim().replace(/,/g, '');
    if (!trimmed) return;
    if (tags.map(t => t.toLowerCase()).includes(trimmed.toLowerCase())) {
      setInputValue('');
      return;
    }
    const updated = [...tags, trimmed];
    onChange(updated);
    setInputValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ',' || e.key === 'Enter') {
      e.preventDefault();
      addTag(inputValue);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.includes(',')) {
      const parts = value.split(',');
      const toAdd = parts.slice(0, -1);
      const remaining = parts[parts.length - 1];
      
      let updated = [...tags];
      toAdd.forEach(p => {
        const tr = p.trim();
        if (tr && !updated.map(t => t.toLowerCase()).includes(tr.toLowerCase())) {
          updated.push(tr);
        }
      });
      onChange(updated);
      setInputValue(remaining);
    } else {
      setInputValue(value);
    }
  };

  const removeTag = (indexToRemove: number) => {
    const updated = tags.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-950/80 border border-white/10 rounded-xl min-h-[42px] items-center transition-all focus-within:border-sky-500/30">
        {tags.map((tag, idx) => (
          <span 
            key={idx}
            className="inline-flex items-center gap-1 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-md px-2.5 py-0.5 text-[10.5px] text-slate-300 transition-colors"
          >
            <span>#{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(idx)}
              className="text-slate-500 hover:text-red-400 transition-colors p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onKeyDown={handleKeyDown}
          onChange={handleInputChange}
          placeholder={tags.length === 0 ? placeholder : "Add more..."}
          className="flex-grow text-xs bg-transparent border-none outline-none p-1 text-white min-w-[120px] placeholder-slate-500 font-sans"
        />
      </div>
      <p className="text-[10px] text-slate-500 font-mono">
        Accepts commas (typing a comma from the keyboard automatically saves the tag).
      </p>
    </div>
  );
}

// ==========================================
// 3. PDF UPLOAD AND LINK COMPONENT
// ==========================================
interface PdfUploadOrLinkProps {
  value: string; // The URL/Data-URI of the PDF
  onChange: (val: string) => void;
  fileName?: string;
  onFileNameChange?: (name: string) => void;
}

export function PdfUploadOrLink({ value, onChange, fileName = '', onFileNameChange }: PdfUploadOrLinkProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'link'>(value && value.startsWith('http') ? 'link' : 'upload');
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [linkInput, setLinkInput] = useState(value && value.startsWith('http') ? value : '');
  const [checkState, setCheckState] = useState<'idle' | 'checking' | 'valid' | 'invalid'>(
    value && value.startsWith('http') ? 'valid' : 'idle'
  );
  const [checkError, setCheckError] = useState('');
  const [detectedPlatform, setDetectedPlatform] = useState<string>(() => {
    if (!value) return '';
    if (value.includes('drive.google.com')) return 'Google Drive';
    if (value.includes('dropbox.com')) return 'Dropbox';
    if (value.includes('onedrive.live.com') || value.includes('1drv.ms')) return 'OneDrive';
    if (value.includes('box.com')) return 'Box';
    return '';
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Only PDF documents remain compatible.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 15;
      });
    }, 100);

    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

    try {
      // Try direct upload to Supabase storage bucket from the user client side first
      console.log('Attempting direct storage bucket upload from frontend client:', file.name);
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('pdfs')
        .upload(safeName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: urlData } = supabase.storage.from('pdfs').getPublicUrl(safeName);
      if (!urlData || !urlData.publicUrl) {
        throw new Error('Supabase did not return a valid public URL for the uploaded PDF.');
      }

      console.log('Successfully uploaded PDF via Direct client:', urlData.publicUrl);

      clearInterval(interval);
      setUploadProgress(100);
      setTimeout(() => {
        setIsUploading(false);
        onChange(urlData.publicUrl);
        if (onFileNameChange) {
          onFileNameChange(`${file.name} (${formatBytes(file.size)})`);
        }
      }, 300);

    } catch (sbErr: any) {
      console.warn('Frontend client direct storage upload failed, falling back to local backend upload endpoint. Details:', sbErr.message || sbErr);
      
      // Fallback system: client base64 reader to the backend API endpoint
      const reader = new FileReader();
      reader.onload = async () => {
        const result = reader.result as string;
        try {
          const response = await fetch('/api/upload-pdf', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              fileName: file.name,
              fileData: result,
            }),
          });

          clearInterval(interval);

          if (!response.ok) {
            throw new Error('Upload server failed to process resource.');
          }

          const data = await response.json();
          setUploadProgress(100);
          setTimeout(() => {
            setIsUploading(false);
            onChange(data.url);
            if (onFileNameChange) {
              onFileNameChange(`${file.name} (${formatBytes(file.size)})`);
            }
          }, 300);
        } catch (err: any) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadProgress(0);
          alert(err.message || 'Connecting to backend or file upload failed.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleCheckLink = async () => {
    const rawVal = linkInput.trim();
    if (!rawVal) {
      setCheckState('invalid');
      setCheckError('Please paste a connection link first.');
      return;
    }
    
    const isUrl = rawVal.startsWith('http://') || rawVal.startsWith('https://') || (rawVal.includes('.') && rawVal.length > 4);
    if (!isUrl) {
      setCheckState('invalid');
      setCheckError('Invalid URL formatted string.');
      return;
    }

    setCheckState('checking');
    try {
      let normalizedUrl = rawVal.startsWith('http') ? rawVal : `https://${rawVal}`;
      let platform = '';

      // Google Drive shared files link conversion for direct public reads
      if (normalizedUrl.includes('drive.google.com')) {
        platform = 'Google Drive';
        const fileIdMatch = normalizedUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (fileIdMatch && fileIdMatch[1]) {
          normalizedUrl = `https://drive.google.com/uc?export=download&id=${fileIdMatch[1]}`;
        }
      } else if (normalizedUrl.includes('dropbox.com')) {
        platform = 'Dropbox';
        if (normalizedUrl.includes('?dl=0')) {
          normalizedUrl = normalizedUrl.replace('?dl=0', '?raw=1');
        } else if (!normalizedUrl.includes('?raw=1')) {
          normalizedUrl = normalizedUrl + (normalizedUrl.includes('?') ? '&raw=1' : '?raw=1');
        }
      } else if (normalizedUrl.includes('onedrive.live.com') || normalizedUrl.includes('1drv.ms')) {
        platform = 'OneDrive';
      } else if (normalizedUrl.includes('box.com')) {
        platform = 'Box';
      }

      const response = await fetch('/api/check-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      if (!response.ok) {
        throw new Error('Verification network check failed.');
      }

      const resData = await response.json();
      if (resData.valid) {
        setCheckState('valid');
        setLinkInput(normalizedUrl);
        setDetectedPlatform(platform);
        onChange(normalizedUrl);
        if (onFileNameChange) {
          onFileNameChange(platform ? `${platform} Cloud Document` : 'Validated Remote PDF Link');
        }
      } else {
        setCheckState('invalid');
        setCheckError(resData.error || 'Server rejected URL connection.');
      }
    } catch (err: any) {
      setCheckState('invalid');
      setCheckError(err.message || 'Check connection aborted.');
    }
  };

  const clearFile = () => {
    onChange('');
    if (onFileNameChange) {
      onFileNameChange('');
    }
    setLinkInput('');
    setCheckState('idle');
    setDetectedPlatform('');
  };

  return (
    <div className="space-y-4 bg-slate-950/30 p-4 rounded-xl border border-white/5">
      <div className="flex justify-between items-center border-b border-white/5 pb-2">
        <span className="text-[10px] font-mono tracking-wider text-slate-400 font-bold uppercase">PDF Document Attachment</span>
        <div className="flex rounded bg-slate-900 p-0.5 border border-white/5">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-3 py-1 rounded text-[10px] font-bold tracking-wide transition-all ${
              activeTab === 'upload' ? 'bg-sky-500 text-slate-950 font-extrabold' : 'text-slate-400 hover:text-white'
            }`}
          >
            File Upload
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('link')}
            className={`px-3 py-1 rounded text-[10px] font-bold tracking-wide transition-all ${
              activeTab === 'link' ? 'bg-sky-500 text-slate-950 font-extrabold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Paste Link
          </button>
        </div>
      </div>

      {value ? (
        <div className="flex flex-col gap-3 p-4 bg-sky-500/5 rounded-xl border border-sky-500/10 animate-scaleUp">
          <div className="flex items-center justify-between min-w-0">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="h-9 w-9 rounded-lg bg-sky-500/15 border border-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                {fileName ? (
                  <span className="block text-xs font-bold text-white truncate font-sans">{fileName}</span>
                ) : (
                  <span className="block text-xs font-bold text-white truncate font-sans">Attached PDF Document</span>
                )}
                <span className="block text-[10px] text-emerald-400 font-mono mt-0.5 uppercase tracking-wider font-bold flex items-center gap-1">
                  <Check className="h-3 w-3" /> Publicly Accessible URL Verified
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={clearFile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              title="Remove attachment"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          {/* Display the public absolute URL */}
          <div className="text-[10px] bg-slate-950/80 p-2.5 rounded-lg border border-white/5 font-mono text-slate-400 break-all select-all select-text selection:bg-sky-500/25 cursor-text leading-relaxed">
            <span className="text-sky-400 font-bold block mb-1">Public URL:</span>
            {value}
          </div>
        </div>
      ) : activeTab === 'upload' ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            dragOver 
              ? 'border-sky-400 bg-sky-500/5' 
              : 'border-white/10 hover:border-sky-500/20 bg-slate-950/40 hover:bg-slate-950/80'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
            accept="application/pdf"
            className="hidden"
          />

          {isUploading ? (
            <div className="space-y-3 py-2 animate-pulse">
              <RefreshCw className="h-8 w-8 text-sky-400 mx-auto animate-spin" />
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-300">Uploading Document...</span>
                <div className="w-32 h-1 bg-white/15 rounded-full mx-auto overflow-hidden">
                  <div 
                    className="h-full bg-sky-400 transition-all duration-150" 
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <UploadCloud className="h-8 w-8 text-slate-500 mx-auto" />
              <div>
                <span className="block text-xs font-semibold text-slate-200">Drag & Drop PDF document here</span>
                <span className="block text-[10px] text-slate-500 mt-1">or click to browse local files (PDF format only)</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-grow">
              <Link className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Paste direct document URL (Google Drive, Dropbox, OneDrive, etc.)"
                value={linkInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setLinkInput(val);
                  if (val.trim() === value.trim()) {
                    setCheckState('valid');
                  } else {
                    setCheckState('idle');
                  }
                }}
                className="w-full text-xs bg-slate-900 border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-white outline-none focus:border-sky-500/50"
              />
            </div>
            <button
              type="button"
              onClick={handleCheckLink}
              disabled={checkState === 'checking'}
              className="px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
            >
              {checkState === 'checking' && <RefreshCw className="h-3 w-3 animate-spin text-slate-950" />}
              <span>Check Link</span>
            </button>
          </div>

          {checkState === 'idle' && linkInput.trim().length > 0 && (
            <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10 flex items-center gap-2 text-amber-400 text-[11px] font-sans animate-fadeIn">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
              <span>Unverified Change: Please click <strong>"Check Link"</strong> above to validate accessibility.</span>
            </div>
          )}

          {checkState === 'checking' && (
            <div className="p-3 bg-white/5 rounded-lg border border-white/5 flex items-center gap-2 animate-fadeIn">
              <RefreshCw className="h-3 w-3 text-sky-400 animate-spin shrink-0" />
              <span className="text-[11px] text-slate-400 font-sans">Querying remote server and validating connection...</span>
            </div>
          )}

          {checkState === 'valid' && (
            <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10 flex flex-col gap-1.5 text-emerald-400 text-[11px] font-sans animate-scaleUp">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Link verified successfully. Ready to record.</span>
              </div>
              {detectedPlatform && (
                <div className="text-[10px] bg-emerald-400/10 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-400/20 w-fit">
                  Detected Service: {detectedPlatform} Direct Stream
                </div>
              )}
            </div>
          )}

          {checkState === 'invalid' && (
            <div className="p-3 bg-rose-500/5 rounded-lg border border-rose-500/10 flex items-center gap-2 text-rose-400 text-[11px] font-sans animate-scaleUp">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{checkError}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
