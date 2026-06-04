import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, BookOpen, GraduationCap, Award, Mail, ChevronRight, FileText } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
}

export default function Navbar({ currentPage, setCurrentPage }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'researches', label: 'Researches' },
    { id: 'articles', label: 'Articles' },
    { id: 'publications', label: 'Publications' },
    { id: 'notes', label: 'Notes' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (id: string) => {
    setCurrentPage(id);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo Brand / Name */}
          <div 
            onClick={() => handleNavClick('home')}
            className="group flex cursor-pointer items-center space-x-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 transition-all duration-300 group-hover:bg-sky-500/20 group-hover:border-sky-500/40">
              <GraduationCap className="h-5.5 w-5.5" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-wide text-white transition-colors duration-200 group-hover:text-sky-400">
                Dr. Ashwin S. Chouhan
              </span>
              <span className="block text-[10px] font-mono tracking-wider text-slate-400">
                PHARMACOLOGIST AND RESEARCHER
              </span>
            </div>
          </div>

          {/* Desktop Navigation Link Menu */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                   key={item.id}
                   onClick={() => handleNavClick(item.id)}
                   className={`relative px-3.5 py-2 text-sm font-medium tracking-wide rounded-md transition-all duration-200 select-none cursor-pointer ${
                     isActive ? 'text-sky-300 font-semibold' : 'text-slate-300 hover:text-white hover:bg-white/5'
                   }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavBackground"
                      className="absolute inset-0 z-0 rounded-md bg-sky-500/10 border border-sky-500/20"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Navigation Toggle Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white focus:outline-none cursor-pointer"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-white/5 bg-slate-950/95 backdrop-blur-lg"
          >
            <div className="space-y-1.5 px-4 py-4">
              {navItems.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-4 py-3 text-base font-medium transition-all duration-150 cursor-pointer ${
                      isActive 
                        ? 'bg-sky-500/10 border border-sky-500/20 text-sky-300' 
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className={`h-4 w-4 text-slate-500 transition-transform ${isActive ? 'rotate-90 text-sky-400' : ''}`} />
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
