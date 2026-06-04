import { useState, useMemo } from 'react';
import { Search, FileText, Download, Check, Clipboard, Beaker, HelpCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { notesData } from '../data';
import { NoteItem } from '../types';

interface NotesProps {
  notes?: NoteItem[];
  noteIndices?: { types: string[]; tags: string[] };
  setCurrentPage?: (page: string) => void;
}

export default function Notes({ 
  notes = notesData,
  noteIndices,
  setCurrentPage
}: NotesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);

  // Simulation Tool State
  const [patientWeight, setPatientWeight] = useState<number>(70);
  const [prescribedDose, setPrescribedDose] = useState<number>(15); // mg/kg
  const [drugConcentration, setDrugConcentration] = useState<number>(250); // mg/5ml
  const [activeTab, setActiveTab] = useState<'resources' | 'simulator'>('resources');

  const types = useMemo(() => {
    if (noteIndices && noteIndices.types && noteIndices.types.length > 0) {
      return ['All', ...noteIndices.types];
    }
    const list = new Set(notes.map(n => n.type));
    return ['All', ...Array.from(list)];
  }, [notes, noteIndices]);

  // Filter and sort notes
  const filteredNotes = useMemo(() => {
    const parseDate = (dStr: string | undefined): number => {
      if (!dStr) return 0;
      const t = Date.parse(dStr);
      return isNaN(t) ? 0 : dStr.includes('T') ? t : new Date(dStr).getTime();
    };

    const sorted = [...notes].sort((a, b) => {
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

    return sorted.filter((note) => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.topics.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesType = selectedType === 'All' || note.type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [searchQuery, selectedType, notes]);

  // Download simulation trigger
  const handleDownload = (id: string) => {
    if (downloadingId || downloadedIds.includes(id)) return;
    setDownloadingId(id);
    
    // Simulate a multi-stage connection download sequence
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadedIds(prev => [...prev, id]);
    }, 2800);
  };

  // Clinical calculation logic
  const calculatedDoseInfo = useMemo(() => {
    const totalMgNeeded = patientWeight * prescribedDose; // mg
    const volumeNeeded = (totalMgNeeded * 5) / drugConcentration; // ml

    return {
      totalMgNeeded: totalMgNeeded.toFixed(1),
      volumeNeeded: volumeNeeded.toFixed(1)
    };
  }, [patientWeight, prescribedDose, drugConcentration]);

  return (
    <div className="relative pt-6 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <h4 className="text-xs font-mono tracking-widest text-sky-400 uppercase">Classroom Materials</h4>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Academic Lectures & Notes
              </h1>
              <p className="text-sm text-slate-400 max-w-xl leading-relaxed font-sans">
                Access pre-clinical laboratory guides, high-yield system reviews, 
                and interactive drug mechanics spreadsheets curated explicitly for pharmacology scholars.
              </p>
            </div>

            {/* Layout switch buttons */}
            <div className="inline-flex rounded-lg bg-white/5 border border-white/5 p-1 self-start sm:self-auto">
              <button
                onClick={() => setActiveTab('resources')}
                className={`px-4 py-2 rounded-md text-xs font-bold leading-normal transition-all cursor-pointer ${
                  activeTab === 'resources' 
                    ? 'bg-sky-500 text-slate-950 font-extrabold' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Lecture Resources
              </button>
              <button
                onClick={() => setActiveTab('simulator')}
                className={`px-4 py-2 rounded-md text-xs font-bold leading-normal transition-all cursor-pointer ${
                  activeTab === 'simulator' 
                    ? 'bg-sky-500 text-slate-950 font-extrabold' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Dosage Simulator
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'resources' ? (
          <>
            {/* SEARCH AND FILTERS */}
            <div className="bg-glass rounded-xl p-5 border border-white/5 space-y-4">
              <div className="flex flex-col md:flex-row gap-4 items-center">
                
                {/* Search Bar */}
                <div className="relative flex-1 w-full font-sans">
                  <Search className="absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search note by syllabus keyword, code (PHM-), or course..."
                    className="w-full rounded-lg bg-slate-900/60 border border-white/5 py-2.5 pr-4 pl-10 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20"
                  />
                </div>

                {/* Dropdown filters selector */}
                <div className="flex items-center gap-1.5 self-start md:self-auto overflow-x-auto max-w-full pb-1 md:pb-0">
                  {types.map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer border transition-all duration-150 shrink-0 ${
                        selectedType === type 
                          ? 'bg-sky-500/15 border-sky-500/30 text-sky-300' 
                          : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

              </div>

              {/* Interactive Index Tags suggestion pills */}
              {noteIndices && noteIndices.tags && noteIndices.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 items-center text-xs border-t border-white/5">
                  <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider">Search topics Index:</span>
                  {noteIndices.tags.map((word) => (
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

            {/* LECTURE NOTES LIST */}
            {filteredNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredNotes.map((note) => {
                  const isDownloading = downloadingId === note.id;
                  const isDownloaded = downloadedIds.includes(note.id);
                  
                  return (
                    <div 
                      key={note.id}
                      onClick={() => setCurrentPage?.(`/notes/${note.id}`)}
                      className="bg-glass rounded-xl border border-white/5 p-6 hover:border-sky-500/10 transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:scale-[1.005]"
                    >
                      <div className="space-y-4">
                        
                        {/* Course + Type */}
                        <div className="flex items-center justify-between gap-3 text-xs font-mono">
                          <span className="text-sky-450 text-sky-300 font-semibold tracking-wider">
                            Course: {note.course} {note.courseCode ? `(${note.courseCode})` : ''}
                          </span>
                          <span className="inline-flex items-center rounded bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-slate-400 border border-white/5">
                            Category: {note.type}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-serif font-bold text-white tracking-tight group-hover:text-sky-400 transition-colors">
                          {note.title}
                        </h3>

                        {/* Mapped Tags */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {note.topics.map(topic => (
                            <span 
                              key={topic}
                              className="inline-flex items-center rounded-md bg-sky-500/5 px-2.5 py-1 text-[10px] font-medium text-sky-400 border border-white/5"
                            >
                              #{topic}
                            </span>
                          ))}
                        </div>

                        {/* Short Description */}
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">Description Summary</span>
                          <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-2">
                            {note.description || 'Comprehensive regulatory guides, diagnostic mechanisms, and laboratory procedures.'}
                          </p>
                        </div>

                      </div>

                      {/* Download section bottom */}
                      <div className="border-t border-white/5 mt-6 pt-4 flex items-center justify-between text-xs text-slate-500 font-mono">
                        <span>{note.fileSize || 'PDF Guide'}</span>
                        
                        {note.pdfUrl ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentPage?.(`/notes/${note.id}`);
                            }}
                            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 transition-all cursor-pointer"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Open Notes</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDownload(note.id)}
                            disabled={isDownloading}
                            className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg select-none cursor-pointer transition-all ${
                              isDownloaded 
                                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                                : isDownloading
                                  ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400 px-6.5'
                                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold'
                            }`}
                          >
                            {isDownloading ? (
                              <>
                                <div className="h-3 w-3 rounded-full border border-amber-500/40 border-t-amber-400 animate-spin mr-1"></div>
                                <span>Preparing Guide</span>
                              </>
                            ) : isDownloaded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Guide Saved</span>
                              </>
                            ) : (
                              <>
                                <Download className="h-3.5 w-3.5" />
                                <span>Download PDF</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-glass rounded-xl border border-white/5">
                <FileText className="h-10 w-10 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white">No lecture notes matched</h3>
                <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto">
                  Try checking your spelling, looking for study sheets specifically, or exploring the dosage calculator tool.
                </p>
              </div>
            )}
          </>
        ) : (
          /* CLINICAL INFUSION / WEIGHT DOSAGE SIMULATOR TOOL */
          <div className="bg-glass rounded-xl border border-white/5 p-6 sm:p-8 space-y-6">
            
            {/* Title / Description */}
            <div className="space-y-1.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <Beaker className="h-5 w-5" />
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mt-4">
                Clinical Pharmacokinetics: Weight-Based Dosage Simulator
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed max-w-2xl font-sans">
                This academic training widget executes common calculations taught in <strong>PHM-301 Clinical Pharmacy</strong>. 
                Enter patient mass, targeted molecular prescription density, and local carrier concentration to solve oral dose delivery variables.
              </p>
            </div>

            {/* Main Interactive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-white/5 pt-6">
              
              {/* Form Input Columns */}
              <div className="lg:col-span-6 space-y-5">
                
                {/* Weight Input (Slider + raw number input) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-bold tracking-wide uppercase text-slate-300">
                      Patient Body Mass (kg)
                    </label>
                    <span className="text-sm font-bold text-sky-400 font-mono">{patientWeight} kg</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="150"
                    step="1"
                    value={patientWeight}
                    onChange={(e) => setPatientWeight(Number(e.target.value))}
                    className="w-full accent-sky-500 h-1 bg-slate-900 rounded-lg cursor-pointer"
                  />
                  <span className="block text-[10px] text-slate-500">
                    Typical Adult: 60 - 80kg | Pediatrics: 5 - 30kg
                  </span>
                </div>

                {/* Prescribed Dosage (Slider + numbers) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-bold tracking-wide uppercase text-slate-300">
                      Prescribed Drug Ratio (mg per kg of weight)
                    </label>
                    <span className="text-sm font-bold text-sky-400 font-mono">{prescribedDose} mg/kg</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    step="0.5"
                    value={prescribedDose}
                    onChange={(e) => setPrescribedDose(Number(e.target.value))}
                    className="w-full accent-sky-500 h-1 bg-slate-900 rounded-lg cursor-pointer"
                  />
                  <span className="block text-[10px] text-slate-500">
                    Calculated therapeutic dosing target index per dose administration cycle.
                  </span>
                </div>

                {/* Carrier concentration selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono font-bold tracking-wide uppercase text-slate-300">
                    Available Stock Solution Concentration
                  </label>
                  <select
                    value={drugConcentration}
                    onChange={(e) => setDrugConcentration(Number(e.target.value))}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 py-2.5 px-4 text-xs text-slate-300 focus:outline-none focus:border-sky-500/50 cursor-pointer"
                  >
                    <option value="125">125 mg / 5 mL (Standard Pediatric concentration)</option>
                    <option value="250">250 mg / 5 mL (Infant Moderate concentration)</option>
                    <option value="500">500 mg / 5 mL (Adult Heavy liquid concentration)</option>
                    <option value="1000">1000 mg / 5 mL (Maximum clinical solution concentrate)</option>
                  </select>
                </div>

              </div>

              {/* Simulation Output Dashboard Panel */}
              <div className="lg:col-span-6 bg-slate-900/40 border border-white/5 rounded-xl p-6 flex flex-col justify-between space-y-6">
                
                <h3 className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">
                  Calculated Pharmacology Output Matrix
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Total Mass Needed */}
                  <div className="bg-slate-950/60 rounded-lg p-4 border border-white/5 text-center sm:text-left">
                    <span className="block text-[10px] font-mono text-slate-400 uppercase">Total active dry mass (Mg)</span>
                    <span className="block text-2xl font-black text-white mt-1.5 font-mono">
                      {calculatedDoseInfo.totalMgNeeded} <span className="text-xs text-sky-400">mg</span>
                    </span>
                  </div>

                  {/* Volume conversion needed */}
                  <div className="bg-slate-950/60 rounded-lg p-4 border border-white/5 text-center sm:text-left">
                    <span className="block text-[10px] font-mono text-slate-400 uppercase">Target fluid volume (mL)</span>
                    <span className="block text-2xl font-black text-white mt-1.5 font-mono">
                      {calculatedDoseInfo.volumeNeeded} <span className="text-xs text-sky-400">mL</span>
                    </span>
                  </div>

                </div>

                {/* Mathematical proof guide */}
                <div className="bg-white/5 rounded-lg p-3 border border-white/5 space-y-1">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-loose">
                    Class syllabus lookup equation:
                  </span>
                  <code className="block text-[10.5px] text-sky-400 font-mono leading-relaxed">
                    Volume dose (mL) = [Weight ({patientWeight} kg) × Dose ({prescribedDose} mg/kg) × 5 mL] / Stock Conc ({drugConcentration} mg)
                  </code>
                </div>

                {/* Reset button controls */}
                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                  <span className="text-[10px] text-slate-500 font-mono uppercase">PHM-301 CLINICAL ACCREDITED</span>
                  
                  <button
                    onClick={() => {
                      setPatientWeight(70);
                      setPrescribedDose(15);
                      setDrugConcentration(250);
                    }}
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer py-1"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset variables</span>
                  </button>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
