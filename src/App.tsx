import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, Lock, User, ShieldAlert, LogIn, ChevronRight, X } from 'lucide-react';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
import Researches from './components/Researches';
import Articles from './components/Articles';
import Publications from './components/Publications';
import Notes from './components/Notes';
import AboutUs from './components/AboutUs';
import Contact from './components/Contact';
import AdminDashboard from './components/AdminDashboard';
import DedicatedDetailedView from './components/DedicatedDetailedView';
import { getSupabaseValue, setSupabaseValue, checkSupabaseConnection } from './supabaseClient';

// Import initial fallback data
import { biographicalData, researchesData, articlesData, publicationsData, notesData } from './data';
import { ResearchItem, ArticleItem, PublicationItem, NoteItem } from './types';

function ensureGithubLink(settings: any) {
  if (!settings) return settings;
  const copy = { ...settings };
  if (!copy.socialLinks) {
    copy.socialLinks = [
      { id: "linkedin", icon: "Linkedin", label: "LinkedIn Profile", link: "https://www.linkedin.com/in/dr-ashwin-singh-chouhan-81a17926/", checked: true },
      { id: "youtube", icon: "Youtube", label: "YouTube Channel", link: "https://www.youtube.com/@DrAshwinSinghChouhan", checked: true },
      { id: "slideshare", icon: "Presentation", label: "SlideShare Presentations", link: "https://www.slideshare.net/search?q=Ashwin+Singh+Chouhan", checked: true }
    ];
  } else {
    copy.socialLinks = [...copy.socialLinks];
  }
  const hasGithub = copy.socialLinks.some((item: any) => item.icon?.toLowerCase() === 'github' || item.id === 'github');
  if (!hasGithub) {
    copy.socialLinks.push({
      id: "github",
      icon: "Github",
      label: "GitHub Profile",
      link: "https://github.com/kartikgehlot146",
      checked: true
    });
  } else {
    // Ensure the link matches user's specific account
    copy.socialLinks = copy.socialLinks.map((item: any) => {
      if (item.icon?.toLowerCase() === 'github' || item.id === 'github') {
        return { ...item, link: "https://github.com/kartikgehlot146" };
      }
      return item;
    });
  }
  return copy;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname;
  });

  const [currentPage, setCurrentPage] = useState<string>(() => {
    const path = window.location.pathname;
    if (path === '/' || path === '') return 'home';
    const firstSegment = path.split('/')[1];
    return firstSegment || 'home';
  });

  const handleSetCurrentPage = (page: string) => {
    let path = page;
    if (!page.startsWith('/')) {
      path = '/' + page;
      if (page === 'home') path = '/';
    }
    
    let extractedTab = page;
    if (page.startsWith('/')) {
      const parts = page.split('/');
      extractedTab = parts[1] || 'home';
    } else if (page === 'home') {
      extractedTab = 'home';
    }

    window.history.pushState(null, '', path);
    setCurrentPath(path);
    setCurrentPage(extractedTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setCurrentPath(path);
      if (path === '/' || path === '') {
        setCurrentPage('home');
      } else {
        const firstSegment = path.split('/')[1];
        setCurrentPage(firstSegment || 'home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Synchronously load most recent values from Supabase in the background on startup (hybrid sync)
  React.useEffect(() => {
    let active = true;
    const synchronizeWithSupabase = async () => {
      try {
        console.log('[Supabase] Initializing connection diagnostics...');
        await checkSupabaseConnection();
        
        // Parallel retrieval
        const [
          dbBio, dbRes, dbArt, dbPub, dbNts, dbStats, dbFooter, dbResIdx, dbArtIdx, dbNtsIdx
        ] = await Promise.all([
          getSupabaseValue('biographical', null),
          getSupabaseValue('researches', null),
          getSupabaseValue('articles', null),
          getSupabaseValue('publications', null),
          getSupabaseValue('notes', null),
          getSupabaseValue('stats', null),
          getSupabaseValue('footer_settings', null),
          getSupabaseValue('research_indices', null),
          getSupabaseValue('article_indices', null),
          getSupabaseValue('note_indices', null)
        ]);

        if (active) {
          if (dbBio) {
            setBiographical(dbBio);
            localStorage.setItem('jnvu_biographical', JSON.stringify(dbBio));
          } else {
            // Seed Supabase with default/local state if database is empty but initialized
            await setSupabaseValue('biographical', biographical);
          }

          if (dbRes) {
            setResearches(dbRes);
            localStorage.setItem('jnvu_researches', JSON.stringify(dbRes));
          } else {
            await setSupabaseValue('researches', researches);
          }

          if (dbArt) {
            setArticles(dbArt);
            localStorage.setItem('jnvu_articles', JSON.stringify(dbArt));
          } else {
            await setSupabaseValue('articles', articles);
          }

          if (dbPub) {
            setPublications(dbPub);
            localStorage.setItem('jnvu_publications', JSON.stringify(dbPub));
          } else {
            await setSupabaseValue('publications', publications);
          }

          if (dbNts) {
            setNotes(dbNts);
            localStorage.setItem('jnvu_notes', JSON.stringify(dbNts));
          } else {
            await setSupabaseValue('notes', notes);
          }

          if (dbStats) {
            setStatsList(dbStats);
            localStorage.setItem('jnvu_stats', JSON.stringify(dbStats));
          } else {
            await setSupabaseValue('stats', statsList);
          }

          if (dbFooter) {
            const migratedFooter = ensureGithubLink(dbFooter);
            setFooterSettings(migratedFooter);
            localStorage.setItem('jnvu_footer_settings', JSON.stringify(migratedFooter));
            
            // Sync backward to Supabase if it didn't have GitHub
            const hasGithub = dbFooter.socialLinks && dbFooter.socialLinks.some((item: any) => item.icon?.toLowerCase() === 'github' || item.id === 'github');
            if (!hasGithub) {
              await setSupabaseValue('footer_settings', migratedFooter);
            }
          } else {
            const migratedLocal = ensureGithubLink(footerSettings);
            setFooterSettings(migratedLocal);
            localStorage.setItem('jnvu_footer_settings', JSON.stringify(migratedLocal));
            await setSupabaseValue('footer_settings', migratedLocal);
          }

          if (dbResIdx) {
            setResearchIndices(dbResIdx);
            localStorage.setItem('jnvu_research_indices', JSON.stringify(dbResIdx));
          } else {
            await setSupabaseValue('research_indices', researchIndices);
          }

          if (dbArtIdx) {
            setArticleIndices(dbArtIdx);
            localStorage.setItem('jnvu_article_indices', JSON.stringify(dbArtIdx));
          } else {
            await setSupabaseValue('article_indices', articleIndices);
          }

          if (dbNtsIdx) {
            setNoteIndices(dbNtsIdx);
            localStorage.setItem('jnvu_note_indices', JSON.stringify(dbNtsIdx));
          } else {
            await setSupabaseValue('note_indices', noteIndices);
          }
          console.log('[Supabase] Successfully synchronized website cache with live Cloud Database.');
        }
      } catch (err) {
        console.warn('[Supabase] Background sync failed or table schema does not exist yet:', err);
      }
    };

    synchronizeWithSupabase();
    return () => {
      active = false;
    };
  }, []);

  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [loginUsername, setLoginUsername] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Persistent States synced with localStorage
  const [biographical, setBiographical] = useState(() => {
    const saved = localStorage.getItem('jnvu_biographical');
    return saved ? JSON.parse(saved) : biographicalData;
  });

  const [researches, setResearches] = useState<ResearchItem[]>(() => {
    const saved = localStorage.getItem('jnvu_researches');
    return saved ? JSON.parse(saved) : researchesData;
  });

  const [articles, setArticles] = useState<ArticleItem[]>(() => {
    const saved = localStorage.getItem('jnvu_articles');
    return saved ? JSON.parse(saved) : articlesData;
  });

  const [publications, setPublications] = useState<PublicationItem[]>(() => {
    const saved = localStorage.getItem('jnvu_publications');
    return saved ? JSON.parse(saved) : publicationsData;
  });

  const [notes, setNotes] = useState<NoteItem[]>(() => {
    const saved = localStorage.getItem('jnvu_notes');
    return saved ? JSON.parse(saved) : notesData;
  });

  const [statsList, setStatsList] = useState<any[]>(() => {
    const saved = localStorage.getItem('jnvu_stats');
    if (saved) return JSON.parse(saved);
    return [
      { label: "Citations", value: "150+", desc: "Google Scholar & Scopus Indexed" },
      { label: "Research Papers", value: "35+", desc: "Peer-reviewed SCI Journals" },
      { label: "Academic Lectures", value: "12+", desc: "Specialist Courses Taught" },
      { label: "Active Project Grants", value: "₹1.2M", desc: "S&T, UGC and Institutional" }
    ];
  });

  const [footerSettings, setFooterSettings] = useState(() => {
    const saved = localStorage.getItem('jnvu_footer_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const migrated = ensureGithubLink(parsed);
        // Remove backupEmail if present to keep cleanliness
        if ('backupEmail' in migrated) {
          delete migrated.backupEmail;
        }
        return migrated;
      } catch (e) {
        // Fallback below on parse error
      }
    }
    return {
      quickBio: `Assistant Professor of Pharmacology at Jai Narain Vyas University. Dedicated to clinical research in neuropharmacology, molecular diabetes pathways, and ethnobotanical pharmacology of arid-zone Indian flora.`,
      email: "ashwinsinghchouhan@jnvu.edu.in",
      socialLinks: [
        { id: "linkedin", icon: "Linkedin", label: "LinkedIn Profile", link: "https://www.linkedin.com/in/dr-ashwin-singh-chouhan-81a17926/", checked: true },
        { id: "youtube", icon: "Youtube", label: "YouTube Channel", link: "https://www.youtube.com/@DrAshwinSinghChouhan", checked: true },
        { id: "slideshare", icon: "Presentation", label: "SlideShare Presentations", link: "https://www.slideshare.net/search?q=Ashwin+Singh+Chouhan", checked: true },
        { id: "github", icon: "Github", label: "GitHub Profile", link: "https://github.com/kartikgehlot146", checked: true }
      ]
    };
  });

  const [researchIndices, setResearchIndices] = useState(() => {
    const saved = localStorage.getItem('jnvu_research_indices');
    if (saved) return JSON.parse(saved);
    return {
      categories: ["Neuropharmacology", "Endocrinology", "Toxicology & Formulation"],
      keywords: ["Neuroinflammation", "Tecomella undulata", "Alzheimer's Disease", "Phytochemistry", "Hippocampus", "Type-2 Diabetes", "Calotropis procera", "GLUT4 Translocation", "Rheumatoid Arthritis", "Polyherbal Synergy", "Anti-inflammatory"]
    };
  });

  const [articleIndices, setArticleIndices] = useState(() => {
    const saved = localStorage.getItem('jnvu_article_indices');
    if (saved) return JSON.parse(saved);
    return {
      categories: ["Phytochemistry", "Neuroscience", "Pharmacology", "Endocrinology"],
      keywords: ["Thar Desert", "Secondary Metabolites", "Neuroinflammation", "Microglia", "Herbal Synergy", "Topical Gels"]
    };
  });

  const [noteIndices, setNoteIndices] = useState(() => {
    const saved = localStorage.getItem('jnvu_note_indices');
    if (saved) return JSON.parse(saved);
    return {
      types: ["Lecture Guide", "Study Sheet", "Laboratory Manual", "Case Study"],
      tags: ["Cholinergic Agonists & Blockers", "Adrenergic Synaptic Pathways", "Sympatholytics", "Glaucoma Therapeutics", "Animal Handling & Ethics", "Morris Water Maze setup", "Analgesiometers", "Elevated Plus Maze", "Insulin Secretagogues", "SGLT-2 Inhibitors", "GLP-1 Receptor Agonists", "Therapeutic Resistance Factors", "Loop Diuretics", "Thiazides", "Aldosterone Antagonists", "Electrolyte Balancing Kinetics"]
    };
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return sessionStorage.getItem('jnvu_is_admin_logged_in') === 'true';
  });

  // State update handlers
  const handleUpdateBiographical = async (data: any) => {
    setBiographical(data);
    localStorage.setItem('jnvu_biographical', JSON.stringify(data));
    await setSupabaseValue('biographical', data);
  };

  const handleUpdateResearches = async (data: ResearchItem[]) => {
    setResearches(data);
    localStorage.setItem('jnvu_researches', JSON.stringify(data));
    await setSupabaseValue('researches', data);
  };

  const handleUpdateArticles = async (data: ArticleItem[]) => {
    setArticles(data);
    localStorage.setItem('jnvu_articles', JSON.stringify(data));
    await setSupabaseValue('articles', data);
  };

  const handleUpdatePublications = async (data: PublicationItem[]) => {
    setPublications(data);
    localStorage.setItem('jnvu_publications', JSON.stringify(data));
    await setSupabaseValue('publications', data);
  };

  const handleUpdateNotes = async (data: NoteItem[]) => {
    setNotes(data);
    localStorage.setItem('jnvu_notes', JSON.stringify(data));
    await setSupabaseValue('notes', data);
  };

  const handleUpdateStatsList = async (data: any[]) => {
    setStatsList(data);
    localStorage.setItem('jnvu_stats', JSON.stringify(data));
    await setSupabaseValue('stats', data);
  };

  const handleUpdateFooterSettings = async (data: any) => {
    setFooterSettings(data);
    localStorage.setItem('jnvu_footer_settings', JSON.stringify(data));
    await setSupabaseValue('footer_settings', data);
  };

  const handleSendMessage = async (newMsg: any) => {
    const saved = localStorage.getItem('jnvu_contact_messages');
    const existing = saved ? JSON.parse(saved) : [];
    const updated = [newMsg, ...existing];
    localStorage.setItem('jnvu_contact_messages', JSON.stringify(updated));
    await setSupabaseValue('contact_messages', updated);
  };

  // Auth Operations
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const validUser = "PHARMACYGUIDE";
    const validPass = "Ashwin@pharmtech";

    if (loginUsername === validUser && loginPassword === validPass) {
      sessionStorage.setItem('jnvu_is_admin_logged_in', 'true');
      setIsAdminLoggedIn(true);
      setShowLoginModal(false);
      setLoginUsername('');
      setLoginPassword('');
      setLoginError(null);
      setCurrentPage('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setLoginError("Invalid credentials. Access Denied.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('jnvu_is_admin_logged_in');
    setIsAdminLoggedIn(false);
    setCurrentPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateResearchIndices = async (data: { categories: string[]; keywords: string[] }) => {
    setResearchIndices(data);
    localStorage.setItem('jnvu_research_indices', JSON.stringify(data));
    await setSupabaseValue('research_indices', data);
  };

  const handleUpdateArticleIndices = async (data: { categories: string[]; keywords: string[] }) => {
    setArticleIndices(data);
    localStorage.setItem('jnvu_article_indices', JSON.stringify(data));
    await setSupabaseValue('article_indices', data);
  };

  const handleUpdateNoteIndices = async (data: { types: string[]; tags: string[] }) => {
    setNoteIndices(data);
    localStorage.setItem('jnvu_note_indices', JSON.stringify(data));
    await setSupabaseValue('note_indices', data);
  };

  const renderPage = () => {
    const detailMatch = currentPath.match(/^\/(researches|articles|notes)\/([a-zA-Z0-9_-]+)$/);
    if (detailMatch) {
      const type = detailMatch[1] as 'researches' | 'articles' | 'notes';
      const id = detailMatch[2];
      
      let foundItem: any = null;
      if (type === 'researches') {
         foundItem = researches.find(r => r.id === id);
      } else if (type === 'articles') {
         foundItem = articles.find(a => a.id === id);
      } else if (type === 'notes') {
         foundItem = notes.find(n => n.id === id);
      }

      if (foundItem) {
        return (
          <DedicatedDetailedView 
            type={type}
            item={foundItem}
            onBack={() => {
              handleSetCurrentPage(type);
            }}
          />
        );
      }
    }

    switch (currentPage) {
      case 'home':
        return (
          <Home 
            setCurrentPage={handleSetCurrentPage} 
            biographical={biographical}
            researches={researches}
            articles={articles}
            notes={notes}
            statsList={statsList}
          />
        );
      case 'researches':
        return <Researches researches={researches} researchIndices={researchIndices} setCurrentPage={handleSetCurrentPage} />;
      case 'articles':
        return <Articles articles={articles} articleIndices={articleIndices} setCurrentPage={handleSetCurrentPage} />;
      case 'publications':
        return <Publications publications={publications} />;
      case 'notes':
        return <Notes notes={notes} noteIndices={noteIndices} setCurrentPage={handleSetCurrentPage} />;
      case 'about':
        return <AboutUs biographical={biographical} />;
      case 'contact':
        return <Contact biographical={biographical} onSendMessage={handleSendMessage} />;
      case 'admin':
        if (!isAdminLoggedIn) {
          return (
            <div className="py-20 flex items-center justify-center text-center">
              <div className="bg-glass border border-red-500/20 p-8 rounded-xl max-w-md space-y-4">
                <ShieldAlert className="h-12 w-12 text-red-500 mx-auto" />
                <h2 className="text-xl font-bold text-white">Administrative Portal Access Required</h2>
                <p className="text-xs text-slate-400">You must unlock security permissions from the bottom hidden portal first.</p>
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="rounded-lg bg-sky-500 text-slate-950 px-4 py-2 text-xs font-bold font-mono tracking-wider cursor-pointer"
                >
                  TRIGGER BIOMETRICS LOG IN
                </button>
              </div>
            </div>
          );
        }
        return (
          <AdminDashboard
            onLogout={handleLogout}
            biographical={biographical}
            onUpdateBiographical={handleUpdateBiographical}
            researches={researches}
            onUpdateResearches={handleUpdateResearches}
            articles={articles}
            onUpdateArticles={handleUpdateArticles}
            publications={publications}
            onUpdatePublications={handleUpdatePublications}
            notes={notes}
            onUpdateNotes={handleUpdateNotes}
            statsList={statsList}
            onUpdateStatsList={handleUpdateStatsList}
            footerSettings={footerSettings}
            onUpdateFooterSettings={handleUpdateFooterSettings}
            researchIndices={researchIndices}
            onUpdateResearchIndices={handleUpdateResearchIndices}
            articleIndices={articleIndices}
            onUpdateArticleIndices={handleUpdateArticleIndices}
            noteIndices={noteIndices}
            onUpdateNoteIndices={handleUpdateNoteIndices}
          />
        );
      default:
        return (
          <Home 
            setCurrentPage={setCurrentPage} 
            biographical={biographical}
            researches={researches}
            articles={articles}
            notes={notes}
            statsList={statsList}
          />
        );
    }
  };

  return (
    <div className="relative min-h-screen font-sans flex flex-col justify-between overflow-x-hidden selection:bg-sky-500/20 selection:text-sky-300">
      {/* High-performance Floating Particles Layer */}
      <ParticleBackground />

      {/* Persistent Academic Sticky Navigation Menu */}
      <Navbar currentPage={currentPage} setCurrentPage={handleSetCurrentPage} />

      {/* Main Page Layout Frame with staggered slide-up animation */}
      <main className="flex-grow z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="w-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Consistent Portfolio Footer */}
      {currentPage !== 'admin' && (
        <Footer 
          setCurrentPage={handleSetCurrentPage} 
          biographical={biographical}
          footerSettings={footerSettings}
        />
      )}

      {/* Hidden Admin Login Hover Trigger Area */}
      <div 
        id="hidden-admin-trigger"
        className="fixed bottom-0 right-0 w-16 h-16 z-50 group flex items-end justify-end p-2 cursor-pointer"
      >
        <button
          onClick={() => {
            if (isAdminLoggedIn) {
              handleSetCurrentPage('admin');
            } else {
              setShowLoginModal(true);
            }
          }}
          className="opacity-0 group-hover:opacity-100 transition-all duration-300 bg-sky-500/10 border border-sky-400/30 text-sky-400 p-2.5 rounded-full shadow-lg shadow-sky-500/20 hover:bg-sky-500 hover:text-slate-950 flex items-center justify-center cursor-pointer scale-90 hover:scale-100"
          title="Admin Portal"
        >
          <Lock className="h-4 w-4" />
        </button>
      </div>

      {/* Animated Biometrics Login Portal Overlay */}
      <AnimatePresence>
        {showLoginModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full max-w-md bg-slate-900/90 border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-sky-500/5 overflow-hidden"
            >
              {/* Decorative Glow Ring */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                    <Lock className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono tracking-wider">ADMIN PORTAL UNLOCK</h3>
                    <p className="text-[10px] text-slate-500 font-mono">SECURE PHARMTECH CORE</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setLoginError(null);
                    setLoginUsername('');
                    setLoginPassword('');
                  }}
                  className="rounded-md p-1 hover:bg-white/5 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {loginError && (
                <div className="bg-red-500/10 border border-red-500/25 rounded-lg p-3 text-xs text-red-400/90 font-medium flex items-center gap-2.5 mb-5 font-mono">
                  <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4 font-mono">
                {/* Username Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Username Code</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="ENTER PHARMACY ID"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="w-full bg-slate-950/60 border border-white/5 hover:border-white/10 focus:border-sky-500/40 focus:ring-1 focus:ring-sky-500/20 rounded-lg py-2.5 pl-10 pr-4 text-xs font-semibold text-white placeholder-slate-600 outline-none transition-all tracking-wider font-sans"
                    />
                  </div>
                </div>

                {/* Password Input with Visibility Toggle */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Security Signature</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="ENTER SECURE PASSWORD"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-950/60 border border-white/5 hover:border-white/10 focus:border-sky-500/40 focus:ring-1 focus:ring-sky-500/20 rounded-lg py-2.5 pl-10 pr-10 text-xs font-semibold text-white placeholder-slate-600 outline-none transition-all tracking-wider font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-500 hover:text-slate-300 cursor-pointer"
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 font-sans">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLoginModal(false);
                      setLoginError(null);
                      setLoginUsername('');
                      setLoginPassword('');
                    }}
                    className="rounded-lg border border-white/5 hover:bg-white/5 text-xs font-bold text-slate-450 px-5 py-3 transition-colors cursor-pointer"
                  >
                    Abort
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold px-5 py-3 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/35 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Authorize</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
