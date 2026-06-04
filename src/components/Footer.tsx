import { 
  Mail, 
  GraduationCap, 
  Youtube, 
  Linkedin, 
  Presentation, 
  Twitter, 
  Instagram, 
  Facebook, 
  Github, 
  Globe, 
  Award, 
  BookOpen, 
  Link as LinkIcon 
} from 'lucide-react';
import { biographicalData } from '../data';

const IconMap: Record<string, any> = {
  Linkedin,
  Youtube,
  Presentation,
  Twitter,
  Instagram,
  Facebook,
  Github,
  Mail,
  Globe,
  Award,
  BookOpen,
  Link: LinkIcon
};

const getIconHoverClass = (iconName: string) => {
  switch (iconName) {
    case 'Linkedin': return 'hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/20';
    case 'Youtube': return 'hover:bg-red-550/10 hover:text-red-400 hover:border-red-550/20';
    case 'Twitter': return 'hover:bg-sky-500/10 hover:text-sky-400 hover:border-sky-500/20';
    case 'Instagram': return 'hover:bg-pink-500/10 hover:text-pink-400 hover:border-pink-500/20';
    case 'Facebook': return 'hover:bg-blue-600/10 hover:text-blue-500 hover:border-blue-600/20';
    case 'Github': return 'hover:bg-slate-550/10 hover:text-slate-200 hover:border-slate-500/20';
    case 'Mail': return 'hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/20';
    case 'Presentation': return 'hover:bg-purple-500/10 hover:text-purple-400 hover:border-purple-500/20';
    case 'Globe': return 'hover:bg-teal-500/10 hover:text-teal-400 hover:border-teal-500/20';
    case 'Award': return 'hover:bg-amber-550/10 hover:text-amber-400 hover:border-amber-550/20';
    case 'BookOpen': return 'hover:bg-indigo-550/10 hover:text-indigo-400 hover:border-indigo-550/20';
    default: return 'hover:bg-sky-500/10 hover:text-sky-400 hover:border-sky-500/20';
  }
};

const formatExternalLink = (url: string): string => {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^(mailto:|tel:|sms:)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

interface FooterProps {
  setCurrentPage: (page: string) => void;
  biographical?: typeof biographicalData & { youtube?: string; slideShare?: string };
  footerSettings?: {
    quickBio?: string;
    email?: string;
    backupEmail?: string;
    linkedIn?: string;
    youtubeLink?: string;
    slideShareLink?: string;
    socialLinks?: Array<{
      id: string;
      icon: string;
      label: string;
      link: string;
      checked: boolean;
    }>;
  };
}

export default function Footer({ setCurrentPage, biographical = biographicalData, footerSettings }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (pageId: string) => {
    setCurrentPage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative mt-20 border-t border-white/5 bg-slate-950/80 backdrop-blur-md text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          
          {/* Brand/Biographical brief */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-base font-bold tracking-wide text-white">
                {biographical.name}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-normal leading-relaxed max-w-md">
              {footerSettings?.quickBio || `Assistant Professor of Pharmacology at ${biographical.institution}. Dedicated to clinical research in neuropharmacology, molecular diabetes pathways, and ethnobotanical pharmacology of arid-zone Indian flora.`}
            </p>
          </div>

          {/* Quick Navigation of all pages */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono font-bold tracking-wider text-white uppercase">Quick Navigation</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <li>
                <button 
                  onClick={() => handleLinkClick('home')} 
                  className="hover:text-sky-400 transition-colors duration-150 text-left cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleLinkClick('about')} 
                  className="hover:text-sky-400 transition-colors duration-150 text-left cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleLinkClick('researches')} 
                  className="hover:text-sky-400 transition-colors duration-150 text-left cursor-pointer"
                >
                  Researches
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleLinkClick('articles')} 
                  className="hover:text-sky-400 transition-colors duration-150 text-left cursor-pointer"
                >
                  Articles
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleLinkClick('publications')} 
                  className="hover:text-sky-400 transition-colors duration-150 text-left cursor-pointer"
                >
                  Publications
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleLinkClick('notes')} 
                  className="hover:text-sky-400 transition-colors duration-150 text-left cursor-pointer"
                >
                  Notes
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleLinkClick('contact')} 
                  className="hover:text-sky-400 transition-colors duration-150 text-left cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Social info (No department address) */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono font-bold tracking-wider text-white uppercase">Connect Directly</h3>
            <div className="space-y-4 text-xs text-slate-400">
              <div className="flex items-center space-x-2.5">
                <Mail className="h-4 w-4 text-sky-400 shrink-0" />
                <a href={`mailto:${footerSettings?.email || biographical.email}`} className="hover:text-sky-300 transition-colors font-sans text-xs">
                  {footerSettings?.email || biographical.email}
                </a>
              </div>
              
              {/* Professional Channels */}
              {footerSettings?.socialLinks && footerSettings.socialLinks.filter(item => item.checked).length > 0 && (
                <div className="pt-1">
                  <span className="block text-[10px] font-mono tracking-wider text-slate-500 uppercase mb-2">Professional Channels</span>
                  <div className="flex flex-wrap items-center gap-3">
                    {footerSettings.socialLinks.filter(item => item.checked).map((item) => {
                      const IconComp = IconMap[item.icon] || LinkIcon;
                      const hoverClasses = getIconHoverClass(item.icon);
                      const hasLink = item.link && item.link.trim() !== '';

                      if (hasLink) {
                        return (
                          <a
                            key={item.id}
                            href={formatExternalLink(item.link)}
                            target="_blank"
                            rel="noopener noreferrer"
                            referrerPolicy="no-referrer"
                            title={item.label}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400 border border-white/5 transition-all duration-200 ${hoverClasses}`}
                          >
                            <IconComp className="h-4 w-4" />
                          </a>
                        );
                      } else {
                        return (
                          <span
                            key={item.id}
                            title={`${item.label} (Offline)`}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400 border border-white/5 transition-all duration-200 cursor-default ${hoverClasses}`}
                          >
                            <IconComp className="h-4 w-4" />
                          </span>
                        );
                      }
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Legal and system details */}
        <div className="mt-12 border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {currentYear} {biographical.name}. All rights reserved.</p>
          <div className="flex items-center space-x-4">
            <span className="hover:text-slate-400 transition-colors">Academic Portfolio</span>
            <span className="text-slate-700">•</span>
            <span className="hover:text-slate-400 transition-colors">Pre-clinical Drug Screening</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
