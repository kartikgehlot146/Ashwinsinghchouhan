import { motion } from 'motion/react';
import { 
  ArrowUpRight, FileText, GraduationCap, Award, 
  ChevronRight, Calendar, Eye, Beaker, Quote, Sparkles, HeartPulse, Send
} from 'lucide-react';
import { biographicalData, researchesData, articlesData, notesData } from '../data';

interface HomeProps {
  setCurrentPage: (page: string) => void;
  biographical?: typeof biographicalData;
  researches?: typeof researchesData;
  articles?: typeof articlesData;
  notes?: typeof notesData;
  statsList?: any[];
}

export default function Home({ 
  setCurrentPage, 
  biographical = biographicalData, 
  researches = researchesData, 
  articles = articlesData, 
  notes = notesData,
  statsList
}: HomeProps) {
  // Parsing helper for dates
  const parseDate = (dStr: string | undefined): number => {
    if (!dStr) return 0;
    const t = Date.parse(dStr);
    return isNaN(t) ? 0 : dStr.includes('T') ? t : new Date(dStr).getTime();
  };

  // Sort researches with newest first
  const sortedResearches = [...researches].sort((a, b) => {
    if (a.createdAt && b.createdAt) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (a.createdAt) return -1;
    if (b.createdAt) return 1;

    // Fallback to extracting start year from duration block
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

  // Sort articles with newest first
  const sortedArticles = [...articles].sort((a, b) => {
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

  // Sort notes with newest first
  const sortedNotes = [...notes].sort((a, b) => {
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

  const stats = [
    { 
      label: statsList?.[0]?.label || "Citations", 
      value: statsList?.[0]?.value || "150+", 
      desc: statsList?.[0]?.desc || "Google Scholar & Scopus Indexed", 
      icon: Quote,
      color: "from-blue-500/20 via-sky-650/5 to-transparent",
      iconBg: "bg-blue-500/15 text-blue-400 border-blue-500/30",
      textColor: "from-blue-400 to-sky-300",
      accentBorder: "border-blue-500/20 hover:border-blue-500/50"
    },
    { 
      label: statsList?.[1]?.label || "Research Papers", 
      value: statsList?.[1]?.value || "35+", 
      desc: statsList?.[1]?.desc || "Peer-reviewed SCI Journals", 
      icon: FileText,
      color: "from-emerald-500/20 via-teal-650/5 to-transparent",
      iconBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
      textColor: "from-emerald-400 to-teal-300",
      accentBorder: "border-emerald-500/20 hover:border-emerald-500/50"
    },
    { 
      label: statsList?.[2]?.label || "Academic Lectures", 
      value: statsList?.[2]?.value || "12+", 
      desc: statsList?.[2]?.desc || "Specialist Courses Taught", 
      icon: GraduationCap,
      color: "from-purple-500/20 via-indigo-650/5 to-transparent",
      iconBg: "bg-purple-500/15 text-purple-400 border-purple-500/30",
      textColor: "from-purple-400 to-indigo-300",
      accentBorder: "border-purple-500/20 hover:border-purple-500/50"
    },
    { 
      label: statsList?.[3]?.label || "Active Project Grants", 
      value: statsList?.[3]?.value || "₹1.2M", 
      desc: statsList?.[3]?.desc || "S&T, UGC and Institutional", 
      icon: Beaker,
      color: "from-rose-500/20 via-pink-650/5 to-transparent",
      iconBg: "bg-rose-500/15 text-pink-400 border-pink-500/35",
      textColor: "from-rose-400 via-pink-400 to-rose-300",
      accentBorder: "border-rose-500/20 hover:border-rose-500/50"
    },
  ];

  const handleExploreResearch = () => {
    setCurrentPage('researches');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReadAbout = () => {
    setCurrentPage('about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative overflow-hidden pt-12 pb-24 sm:pt-16">
      {/* Absolute Ambient Background Glows */}
      <div className="absolute top-0 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[130px] opacity-70" />
      <div className="absolute top-1/3 right-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-purple-500/5 blur-[120px]" />
      <div className="absolute bottom-1/4 left-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-pink-500/5 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-32">
        
        {/* ================= HERO SECTION (Centered, Fade-In Scroll Look) ================= */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="text-center max-w-4xl mx-auto space-y-8 pt-4 sm:pt-8"
        >
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 rounded-full bg-sky-500/10 border border-sky-500/20 px-4 py-1.5 text-xs font-semibold text-sky-400 select-none">
            <Award className="h-4 w-4 animate-pulse text-pink-400" />
            <span>JNVU Pharmacy Department (Assistant Professor)</span>
          </div>
          
          {/* Main Headings */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight">
              Dr. Ashwin <br className="sm:hidden" />
              <span className="text-gradient-premium">Singh Chouhan</span>
            </h1>
            <p className="text-lg sm:text-2xl font-bold tracking-wide text-sky-450 text-sky-300 font-mono uppercase">
              Pharmacologist and Researcher
            </p>
          </div>

          {/* Subtitle / Bio Headline */}
          <p className="text-base sm:text-lg text-slate-300 font-medium max-w-2xl mx-auto leading-relaxed">
            {biographical.bioHeadline}
          </p>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl mx-auto">
            {biographical.shortBio}
          </p>

          {/* Center Column Action CTAs */}
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <button
              onClick={handleExploreResearch}
              className="inline-flex items-center justify-center space-x-2 rounded-lg bg-sky-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-sky-400 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-lg shadow-sky-500/20 cursor-pointer"
            >
              <span>View My Researches</span>
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={handleReadAbout}
              className="inline-flex items-center justify-center space-x-2 rounded-lg bg-white/5 border border-white/10 px-6 py-3 text-sm font-bold text-slate-200 hover:bg-white/10 hover:text-white hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              <span>Full Academic CV</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>



        {/* ================= GLANCE SECTION (Colorful, Attractive, 3D-Animated cards) ================= */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="space-y-8"
        >
          <div className="text-center space-y-2">
            <span className="inline-flex items-center space-x-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 px-3.5 py-1 text-[11px] font-mono font-bold tracking-wider text-sky-400 uppercase select-none">
              <Sparkles className="h-3 w-3 text-pink-400 animate-spin" />
              <span>Quantitative footprint</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
              At a Glance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" style={{ perspective: "1000px" }}>
            {stats.map((stat, idx) => {
              const IconComponent = stat.icon;
              return (
                <motion.div 
                  key={idx}
                  whileHover={{ 
                    y: -12, 
                    scale: 1.04, 
                    rotateX: 6, 
                    rotateY: -4,
                    transition: { duration: 0.25, ease: "easeOut" }
                  }}
                  whileTap={{ scale: 0.98 }}
                  className={`group relative overflow-hidden bg-[#0b101c]/90 p-7 rounded-2xl border ${stat.accentBorder} transition-all duration-300 flex flex-col justify-between h-48 cursor-pointer select-none`}
                  style={{
                    boxShadow: `0 4px 30px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.05)`,
                    transformStyle: "preserve-3d"
                  }}
                >
                  {/* Colorful dynamic background glows on hover */}
                  <div className={`absolute -inset-2 bg-gradient-to-b ${stat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`} />
                  
                  {/* Colorful glass gradient inside */}
                  <div className="flex justify-between items-start mb-4" style={{ transform: "translateZ(20px)" }}>
                    <span className={`text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r ${stat.textColor} bg-clip-text text-transparent`}>
                      {stat.value}
                    </span>
                    <div className={`p-2.5 rounded-xl ${stat.iconBg} border transition-all duration-300 group-hover:scale-110 group-hover:rotate-6`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                  </div>

                  <div style={{ transform: "translateZ(10px)" }}>
                    <h4 className="text-xs font-mono font-black tracking-wider text-slate-300 group-hover:text-white uppercase transition-colors">
                      {stat.label}
                    </h4>
                    <p className="text-[11px] text-slate-400 group-hover:text-slate-200 mt-2 leading-relaxed transition-colors">
                      {stat.desc}
                    </p>
                  </div>

                  {/* 3D Reflection linear gradient layer */}
                  <div className="absolute top-0 right-0 left-0 h-[2px] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </motion.div>
              );
            })}
          </div>
        </motion.div>



        {/* ================= ABOUT US (Me Teaser & Biography Redirect) ================= */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-900/40 p-6 sm:p-10 rounded-2xl border border-white/5 relative overflow-hidden"
        >
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-purple-500/5 blur-2xl pointer-events-none" />
          
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center space-x-2 text-sky-400 font-mono text-xs uppercase font-bold tracking-wider">
              <Sparkles className="h-4 w-4 text-pink-400" />
              <span>Biographical Profile</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">About Me</h2>
            <p className="text-xs text-slate-500 font-mono uppercase">Assoc. JNVU Jodhpur</p>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-4 text-sm text-slate-300 leading-relaxed font-sans">
              <p>
                Dr. Ashwin Singh Chouhan received his Doctor of Philosophy (Ph.D.) in Pharmaceutical Sciences and works deeply in mapping traditional Ayurvedic phytomolecules with molecular cellular models of neuroprotection.
              </p>
              <p className="text-xs text-slate-400">
                Operating within the Department of Pharmacology at Jai Narain Vyas University, his research interests include pre-clinical screening techniques and modeling drug delivery carrier formulations.
              </p>
            </div>
            
            <div className="pt-2">
              <button 
                onClick={handleReadAbout}
                className="inline-flex items-center space-x-2 text-xs font-bold text-sky-450 text-sky-400 hover:text-sky-300 hover:underline transition-colors cursor-pointer"
              >
                <span>Read More Personal History & Experience</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>


        {/* ================= RESEARCH WORK SECTION ================= */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">Scientific Focus</span>
              <h2 className="text-3xl font-extrabold text-white mt-1">Research Work</h2>
            </div>
            <button 
              onClick={handleExploreResearch}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <span>Explore all research work</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedResearches.slice(0, 3).map((research) => (
              <div 
                key={research.id}
                onClick={() => setCurrentPage(`/researches/${research.id}`)}
                className="bg-glass p-6 sm:p-8 rounded-xl border border-white/5 hover:border-sky-500/20 transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:scale-[1.01]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium border ${
                      research.status === 'Active' 
                        ? 'bg-rose-500/10 border-rose-500/20 text-highlight-500' 
                        : 'bg-slate-500/10 border-white/5 text-slate-400'
                    }`}>
                      {research.status} Project
                    </span>
                    <span className="text-xs text-slate-500 font-mono">{research.duration}</span>
                  </div>
                  <h3 className="text-lg font-serif font-bold text-white group-hover:text-sky-400 transition-colors leading-snug">
                    {research.title}
                  </h3>
                  <p className="text-xs line-clamp-3 text-slate-400 leading-relaxed font-sans">
                    {research.abstract}
                  </p>
                </div>
                
                <div className="border-t border-white/5 mt-6 pt-4 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Role: <strong className="text-slate-300">{research.role}</strong></span>
                  <span className="text-sky-400 font-mono group-hover:text-sky-350">{research.category}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>


        {/* ================= ARTICLES & ANALYSIS SECTION ================= */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">Science Outreach</span>
              <h2 className="text-3xl font-extrabold text-white mt-1">Articles and Analysis</h2>
            </div>
            <button 
              onClick={() => setCurrentPage('articles')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <span>See full analysis articles</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedArticles.slice(0, 3).map((article) => (
              <div 
                key={article.id}
                className="bg-glass rounded-xl border border-white/5 hover:border-sky-500/20 transition-all duration-300 p-6 flex flex-col justify-between cursor-pointer group hover:scale-[1.01]"
                onClick={() => setCurrentPage(`/articles/${article.id}`)}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 text-slate-500 text-[10px] font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {article.date}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-sky-400 transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-sans mt-1">
                    {article.summary}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-sky-400">
                  <span>{article.category}</span>
                  <span className="text-slate-500">{article.readTime}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>


        {/* ================= NOTES & LEARN SECTION ================= */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">Classroom Materials</span>
              <h2 className="text-3xl font-extrabold text-white mt-1">Notes and Learn</h2>
            </div>
            <button 
              onClick={() => setCurrentPage('notes')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <span>View lecture study guides</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedNotes.slice(0, 3).map((note) => (
              <div 
                key={note.id}
                onClick={() => setCurrentPage(`/notes/${note.id}`)}
                className="bg-glass rounded-xl border border-white/5 p-6 hover:border-sky-500/15 transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:scale-[1.01]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 text-xs font-mono">
                    <span className="text-sky-400 font-semibold tracking-wider">
                      {note.courseCode}
                    </span>
                    <span className="inline-flex items-center rounded bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400 border border-white/5">
                      {note.type}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-white group-hover:text-sky-400 transition-colors">
                      {note.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono leading-none">
                      Focus Course: {note.course}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    {note.topics.slice(0, 3).map(topic => (
                      <span 
                        key={topic}
                        className="inline-flex items-center rounded-md bg-sky-500/5 px-2 py-1 text-[10px] text-slate-400 border border-white/5"
                      >
                        • {topic}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Size: {note.fileSize}</span>
                  <span className="text-sky-400">Downloads: {note.downloads}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>


        {/* ================= INTERACTIVE GLOWING CONTACT TEASER COMPONENT ================= */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative max-w-2xl mx-auto rounded-2xl p-0.5"
        >
          {/* Animated/Glowing outer borders */}
          <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-sky-400 via-purple-600 to-pink-500 opacity-70 blur-md animate-pulse" />
          
          <div className="relative bg-[#0b0f19] rounded-2xl p-8 sm:p-12 border border-white/10 text-center space-y-6 shadow-[0_0_50px_-5px_rgba(56,189,248,0.4)]">
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 mb-3 block mx-auto">
                <HeartPulse className="h-6 w-6 animate-pulse text-pink-400" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Contact Us
              </h2>
              <p className="text-xs font-bold tracking-wider text-sky-400 font-mono uppercase bg-sky-500/5 px-4 py-1.5 rounded-full inline-block">
                Connect Directly & Quick Inquiry
              </p>
            </div>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans max-w-lg mx-auto">
              Have a clinical trial inquiry, pharmacological advisory requirement, or guest lecture offer? Fill this mini contact slot to establish communication instantly with Dr. Ashwin's desk.
            </p>

            <div className="pt-4">
              <button
                onClick={() => {
                  setCurrentPage('contact');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="relative inline-flex items-center justify-center group cursor-pointer"
              >
                {/* Glowing glow effect behind button */}
                <div className="absolute -inset-1 rounded-lg bg-gradient-to-r from-sky-400 to-pink-500 opacity-70 blur-md group-hover:opacity-100 transition-opacity duration-300 animate-pulse" />
                <span className="relative inline-flex items-center space-x-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black px-8 py-4 rounded-lg text-xs tracking-widest uppercase transition-all duration-300 group-hover:scale-105 active:scale-95 shadow-xl shadow-sky-500/20">
                  <span>Contact Us Now</span>
                  <Send className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
