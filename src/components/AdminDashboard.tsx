import React, { useState, useMemo } from 'react';
import { 
  motion, AnimatePresence 
} from 'motion/react';
import { 
  Lock, Search, Shield, LogOut, CheckCircle2, ArrowRight, Eye, EyeOff, Save, Plus, Trash2, Edit2, 
  MessageSquare, User, Home as HomeIcon, BookOpen, FileText, Award, Layers, Clock, Mail, Info, Compass, 
  Globe, Share2, PlusCircle, ArrowLeft, RefreshCw, Send, Check, X, ChevronRight,
  Linkedin, Youtube, Twitter, Instagram, Facebook, Github, Presentation
} from 'lucide-react';
import { ResearchItem, ArticleItem, PublicationItem, NoteItem } from '../types';
import { RichTextEditor, TagsInput, PdfUploadOrLink } from './FormHelpers';
import { 
  getSupabaseValue, 
  setSupabaseValue, 
  checkSupabaseConnection, 
  supabaseConnectionStatus, 
  SUPABASE_SQL_SETUP_CODE 
} from '../supabaseClient';

interface AdminDashboardProps {
  onLogout: () => void;
  biographical: any;
  onUpdateBiographical: (data: any) => void;
  researches: ResearchItem[];
  onUpdateResearches: (data: ResearchItem[]) => void;
  articles: ArticleItem[];
  onUpdateArticles: (data: ArticleItem[]) => void;
  publications: PublicationItem[];
  onUpdatePublications: (data: PublicationItem[]) => void;
  notes: NoteItem[];
  onUpdateNotes: (data: NoteItem[]) => void;
  statsList: any[];
  onUpdateStatsList: (data: any[]) => void;
  footerSettings: any;
  onUpdateFooterSettings: (data: any) => void;
  researchIndices: { categories: string[]; keywords: string[] };
  onUpdateResearchIndices: (data: { categories: string[]; keywords: string[] }) => void;
  articleIndices: { categories: string[]; keywords: string[] };
  onUpdateArticleIndices: (data: { categories: string[]; keywords: string[] }) => void;
  noteIndices: { types: string[]; tags: string[] };
  onUpdateNoteIndices: (data: { types: string[]; tags: string[] }) => void;
}

const SocialIconPreview = ({ name }: { name: string }) => {
  switch (name) {
    case 'Linkedin': return <Linkedin className="h-4 w-4" />;
    case 'Youtube': return <Youtube className="h-4 w-4" />;
    case 'Presentation': return <Presentation className="h-4 w-4" />;
    case 'Twitter': return <Twitter className="h-4 w-4" />;
    case 'Instagram': return <Instagram className="h-4 w-4" />;
    case 'Facebook': return <Facebook className="h-4 w-4" />;
    case 'Github': return <Github className="h-4 w-4" />;
    case 'Mail': return <Mail className="h-4 w-4" />;
    case 'Globe': return <Globe className="h-4 w-4" />;
    case 'Award': return <Award className="h-4 w-4" />;
    default: return <Globe className="h-4 w-4" />;
  }
};

export default function AdminDashboard({
  onLogout,
  biographical,
  onUpdateBiographical,
  researches,
  onUpdateResearches,
  articles,
  onUpdateArticles,
  publications,
  onUpdatePublications,
  notes,
  onUpdateNotes,
  statsList,
  onUpdateStatsList,
  footerSettings,
  onUpdateFooterSettings,
  researchIndices,
  onUpdateResearchIndices,
  articleIndices,
  onUpdateArticleIndices,
  noteIndices,
  onUpdateNoteIndices
}: AdminDashboardProps) {
  
  // Navigation tabs for Dashboard
  const [activeTab, setActiveTab] = useState<'global_search' | 'home_stats' | 'about' | 'researches' | 'articles' | 'publications' | 'notes' | 'inbox' | 'footer'>('global_search');
  
  // Search state across different sections
  const [dashboardQuery, setDashboardQuery] = useState('');

  // Search Index Editor States
  const [newResearchCat, setNewResearchCat] = useState('');
  const [newResearchKeyword, setNewResearchKeyword] = useState('');
  const [editingResearchIndex, setEditingResearchIndex] = useState<{ type: 'category' | 'keyword', index: number, value: string } | null>(null);

  const [newArticleCat, setNewArticleCat] = useState('');
  const [newArticleKeyword, setNewArticleKeyword] = useState('');
  const [editingArticleIndex, setEditingArticleIndex] = useState<{ type: 'category' | 'keyword', index: number, value: string } | null>(null);

  const [newNoteType, setNewNoteType] = useState('');
  const [newNoteTag, setNewNoteTag] = useState('');
  const [editingNoteIndex, setEditingNoteIndex] = useState<{ type: 'type' | 'tag', index: number, value: string } | null>(null);

  // Contact messages state read directly from localStorage
  const [messages, setMessages] = useState<any[]>(() => {
    const saved = localStorage.getItem('jnvu_contact_messages');
    return saved ? JSON.parse(saved) : [];
  });

  const saveMessages = async (newMsgs: any[]) => {
    setMessages(newMsgs);
    localStorage.setItem('jnvu_contact_messages', JSON.stringify(newMsgs));
    await setSupabaseValue('contact_messages', newMsgs);
  };

  // Reply tracking state
  const [replyText, setReplyText] = useState('');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyIsSending, setReplyIsSending] = useState(false);
  const [replyFormOpen, setReplyFormOpen] = useState(false);
  const [replyErrorMsg, setReplyErrorMsg] = useState<string | null>(null);

  // Archive reply history
  const [replyHistory, setReplyHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('jnvu_admin_replies');
    return saved ? JSON.parse(saved) : [];
  });

  const saveReplyHistory = async (newHistory: any[]) => {
    setReplyHistory(newHistory);
    localStorage.setItem('jnvu_admin_replies', JSON.stringify(newHistory));
    await setSupabaseValue('admin_replies', newHistory);
  };

  const [dbStatus, setDbStatus] = useState(supabaseConnectionStatus);
  const [checkingDb, setCheckingDb] = useState(false);
  const [showSqlGuide, setShowSqlGuide] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  React.useEffect(() => {
    let active = true;
    const loadSupabaseData = async () => {
      setCheckingDb(true);
      try {
        const status = await checkSupabaseConnection();
        if (active) {
          setDbStatus({ ...status });
        }
        
        const [dbMsgs, dbReplies] = await Promise.all([
          getSupabaseValue<any[]>('contact_messages', null),
          getSupabaseValue<any[]>('admin_replies', null),
        ]);

        if (active) {
          if (dbMsgs) {
            setMessages(dbMsgs);
            localStorage.setItem('jnvu_contact_messages', JSON.stringify(dbMsgs));
          }
          if (dbReplies) {
            setReplyHistory(dbReplies);
            localStorage.setItem('jnvu_admin_replies', JSON.stringify(dbReplies));
          }
        }
      } catch (err) {
        console.warn('Could not sync contact/reply logs with Supabase', err);
      } finally {
        if (active) {
          setCheckingDb(false);
        }
      }
    };
    loadSupabaseData();
    return () => {
      active = false;
    };
  }, []);

  // Editing historical reply entries state
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [editHistorySubject, setEditHistorySubject] = useState('');
  const [editHistoryBody, setEditHistoryBody] = useState('');
  const [editHistoryRecipient, setEditHistoryRecipient] = useState('');

  // Edit/Add Forms trigger tracking
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  React.useEffect(() => {
    setDeleteConfirmId(null);
  }, [activeTab]);

  // Form Field temporary buffers
  const [researchForm, setResearchForm] = useState<Partial<ResearchItem>>({});
  const [articleForm, setArticleForm] = useState<Partial<ArticleItem>>({});
  const [publicationForm, setPublicationForm] = useState<Partial<PublicationItem>>({});
  const [noteForm, setNoteForm] = useState<Partial<NoteItem>>({});

  const [researchPdfName, setResearchPdfName] = useState('');
  const [articlePdfName, setArticlePdfName] = useState('');
  const [notePdfName, setNotePdfName] = useState('');

  // Home details state buffers
  const [bioForm, setBioForm] = useState(() => ({ ...biographical }));
  const [savedSuccessMsg, setSavedSuccessMsg] = useState<string | null>(null);

  // Stats cards editor buffers
  const [statsForm, setStatsForm] = useState(() => [...statsList]);

  // Footer visual configuration buffers
  const [footerForm, setFooterForm] = useState(() => ({ ...footerSettings }));

  // Dynamic social media link custom CRUD states
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [socialIcon, setSocialIcon] = useState<string>("Linkedin");
  const [socialLabel, setSocialLabel] = useState<string>("");
  const [socialLink, setSocialLink] = useState<string>("");
  const [socialChecked, setSocialChecked] = useState<boolean>(true);

  const showSuccess = (msg: string) => {
    setSavedSuccessMsg(msg);
    setTimeout(() => setSavedSuccessMsg(null), 3000);
  };

  // Global search compiler
  const searchResults = useMemo(() => {
    if (!dashboardQuery.trim()) return [];
    
    const results: Array<{ title: string; section: typeof activeTab; id: string; desc: string }> = [];
    const query = dashboardQuery.toLowerCase();

    // Search matches in Researches
    researches.forEach(r => {
      if (r.title.toLowerCase().includes(query) || r.abstract.toLowerCase().includes(query)) {
        results.push({ id: r.id, title: r.title, section: 'researches', desc: `Research under "${r.category}" - ${r.status}` });
      }
    });

    // Search matches in Articles
    articles.forEach(a => {
      if (a.title.toLowerCase().includes(query) || a.summary.toLowerCase().includes(query)) {
        results.push({ id: a.id, title: a.title, section: 'articles', desc: `Academic Article readTime ${a.readTime}` });
      }
    });

    // Search matches in Publications
    publications.forEach(p => {
      if (p.title.toLowerCase().includes(query) || p.journal.toLowerCase().includes(query)) {
        results.push({ id: p.id, title: p.title, section: 'publications', desc: `Journal Publication (${p.year}) - ${p.authors}` });
      }
    });

    // Search matches in Notes
    notes.forEach(n => {
      if (n.title.toLowerCase().includes(query) || n.course.toLowerCase().includes(query)) {
        results.push({ id: n.id, title: n.title, section: 'notes', desc: `Class Lecture Notes: ${n.courseCode} (${n.type})` });
      }
    });

    return results;
  }, [dashboardQuery, researches, articles, publications, notes]);

  // ================= GENERAL BIOGRAPHICAL UPDATE ACTIONS =================
  const handleSaveBioInfo = () => {
    onUpdateBiographical(bioForm);
    showSuccess("Biographical Core Information successfully updated.");
  };

  const handleAddFieldItem = (field: 'interests' | 'memberships', value: string) => {
    if (!value.trim()) return;
    const list = [...(bioForm[field] || [])];
    list.push(value.trim());
    const updated = { ...bioForm, [field]: list };
    setBioForm(updated);
  };

  const handleRemoveFieldItem = (field: 'interests' | 'memberships', index: number) => {
    const list = [...(bioForm[field] || [])];
    list.splice(index, 1);
    const updated = { ...bioForm, [field]: list };
    setBioForm(updated);
  };

  const handleAddTimeline = (type: 'education' | 'experience') => {
    const updated = { ...bioForm };
    if (type === 'education') {
      updated.education = [
        ...updated.education,
        { degree: "New Educational Title", major: "Subject Focus", institution: "Institution Affiliation", year: "2026", details: "Write thesis details or outcomes here." }
      ];
    } else {
      updated.experience = [
        ...updated.experience,
        { role: "New Institutional Role", institution: "Affiliated JNVU Department", period: "2026 - Present", description: "Duties performed, advising metrics, or curricula taught." }
      ];
    }
    setBioForm(updated);
  };

  const handleUpdateTimeline = (type: 'education' | 'experience', index: number, fieldName: string, val: string) => {
    const updated = { ...bioForm };
    if (type === 'education') {
      const list = [...updated.education];
      list[index] = { ...list[index], [fieldName]: val };
      updated.education = list;
    } else {
      const list = [...updated.experience];
      list[index] = { ...list[index], [fieldName]: val };
      updated.experience = list;
    }
    setBioForm(updated);
  };

  const handleRemoveTimeline = (type: 'education' | 'experience', index: number) => {
    const updated = { ...bioForm };
    if (type === 'education') {
      const list = [...updated.education];
      list.splice(index, 1);
      updated.education = list;
    } else {
      const list = [...updated.experience];
      list.splice(index, 1);
      updated.experience = list;
    }
    setBioForm(updated);
  };

  const handleAddDetailedBioPara = () => {
    const list = [...bioForm.detailedBio];
    list.push("New biography paragraph content.");
    setBioForm({ ...bioForm, detailedBio: list });
  };

  const handleUpdateDetailedBioPara = (index: number, val: string) => {
    const list = [...bioForm.detailedBio];
    list[index] = val;
    setBioForm({ ...bioForm, detailedBio: list });
  };

  const handleRemoveDetailedBioPara = (index: number) => {
    const list = [...bioForm.detailedBio];
    list.splice(index, 1);
    setBioForm({ ...bioForm, detailedBio: list });
  };

  // Awards Actions
  const handleAddAward = () => {
    const list = [...(bioForm.awards || [])];
    list.push({ title: "New Award Title", organization: "Awarding Society", year: "2026", description: "Description details." });
    setBioForm({ ...bioForm, awards: list });
  };

  const handleUpdateAward = (index: number, subfield: string, val: string) => {
    const list = [...(bioForm.awards || [])];
    list[index] = { ...list[index], [subfield]: val };
    setBioForm({ ...bioForm, awards: list });
  };

  const handleRemoveAward = (index: number) => {
    const list = [...(bioForm.awards || [])];
    list.splice(index, 1);
    setBioForm({ ...bioForm, awards: list });
  };

  // ================= HOME STATS CARD ACTIONS =================
  const handleSaveStats = () => {
    onUpdateStatsList(statsForm);
    showSuccess("Landing Footprint Stats updated and synchronized.");
  };

  // ================= FOOTER SETTINGS ACTIONS =================
  const handleSaveFooter = () => {
    onUpdateFooterSettings(footerForm);
    
    // Also sync the biographical email in parallel
    const updatedBio = {
      ...biographical,
      email: footerForm.email || biographical.email
    };
    onUpdateBiographical(updatedBio);
    setBioForm(updatedBio);

    showSuccess("Footer social channels & quick profile summaries updated.");
  };

  const handleAddOrUpdateSocial = (e: React.FormEvent) => {
    e.preventDefault();
    const currentLinks = footerForm.socialLinks ? [...footerForm.socialLinks] : [];
    
    if (editingSocialId) {
      // Edit mode
      const updated = currentLinks.map(item => {
        if (item.id === editingSocialId) {
          return {
            ...item,
            icon: socialIcon,
            label: socialLabel.trim() || `${socialIcon} Link`,
            link: socialLink.trim(),
            checked: socialChecked
          };
        }
        return item;
      });
      setFooterForm({ ...footerForm, socialLinks: updated });
      setEditingSocialId(null);
    } else {
      // Add mode
      const newSocial = {
        id: Date.now().toString(),
        icon: socialIcon,
        label: socialLabel.trim() || `${socialIcon} Link`,
        link: socialLink.trim(),
        checked: socialChecked
      };
      setFooterForm({ ...footerForm, socialLinks: [...currentLinks, newSocial] });
    }
    
    // Reset form
    setSocialIcon("Linkedin");
    setSocialLabel("");
    setSocialLink("");
    setSocialChecked(true);
  };

  const handleStartEditSocial = (item: any) => {
    setEditingSocialId(item.id);
    setSocialIcon(item.icon);
    setSocialLabel(item.label);
    setSocialLink(item.link);
    setSocialChecked(item.checked);
  };

  const handleDeleteSocial = (id: string) => {
    const currentLinks = footerForm.socialLinks ? [...footerForm.socialLinks] : [];
    const filtered = currentLinks.filter(item => item.id !== id);
    setFooterForm({ ...footerForm, socialLinks: filtered });
    if (editingSocialId === id) {
      setEditingSocialId(null);
      setSocialIcon("Linkedin");
      setSocialLabel("");
      setSocialLink("");
      setSocialChecked(true);
    }
  };

  const handleToggleSocialChecked = (id: string) => {
    const currentLinks = footerForm.socialLinks ? [...footerForm.socialLinks] : [];
    const updated = currentLinks.map(item => {
      if (item.id === id) {
        return { ...item, checked: !item.checked };
      }
      return item;
    });
    setFooterForm({ ...footerForm, socialLinks: updated });
  };

  // ================= RESEARCH CRUD ACTIONS =================
  const handleStartAddResearch = () => {
    setIsAddingNew(true);
    setEditingItemId(null);
    setResearchPdfName('');
    setResearchForm({
      id: "res-" + Date.now(),
      title: "",
      abstract: "",
      extendedAbstract: "",
      keywords: [],
      status: "Active",
      duration: "2026 - 2028",
      funding: "Departmental S&T Funding Schemes",
      role: "Lead Investigator",
      category: "Neuropharmacology",
      impactFactor: "3.5",
      pdfUrl: ""
    });
    setActiveTab('researches');
  };

  const handleStartEditResearch = (r: ResearchItem) => {
    setEditingItemId(r.id);
    setIsAddingNew(false);
    setResearchPdfName(r.pdfUrl ? (r.pdfUrl.startsWith('data:') ? 'Attached PDF Document' : 'Remote PDF Link') : '');
    setResearchForm({ ...r });
    setActiveTab('researches');
  };

  const handleSaveResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!researchForm.title || !researchForm.abstract || !researchForm.extendedAbstract) {
      alert("Please fill out all required fields: Study Title, Abstract, and Full Content.");
      return;
    }

    if (researchForm.pdfUrl) {
      try {
        const response = await fetch('/api/check-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: researchForm.pdfUrl })
        });
        if (!response.ok) {
          throw new Error(`Failed to contact validation server: ${response.statusText}`);
        }
        const data = await response.json();
        if (!data.valid) {
          alert(`Verification Check Failed: The attached file/link is not accessible from the public site.\nError: ${data.error || 'unreachable'}\n\nPlease fix the source link or re-upload the PDF file before saving.`);
          return;
        }
      } catch (err: any) {
        alert(`Validation failed: ${err.message || 'connection aborted'}. Please double check the attachment URL.`);
        return;
      }
    }

    if (isAddingNew) {
      onUpdateResearches([researchForm as ResearchItem, ...researches]);
      showSuccess("Content uploaded successfully and placed at the top.");
    } else {
      onUpdateResearches(researches.map(r => r.id === editingItemId ? (researchForm as ResearchItem) : r));
      showSuccess("Research specification updated successfully.");
    }
    setIsAddingNew(false);
    setEditingItemId(null);
  };

  const handleDeleteResearch = (id: string) => {
    onUpdateResearches(researches.filter(r => r.id !== id));
    showSuccess("Research project decommissioned.");
  };

  // ================= RESEARCH SEARCH INDEX CRUD ACTIONS =================
  const handleAddResearchCat = () => {
    if (!newResearchCat.trim()) return;
    const trim = newResearchCat.trim();
    if (researchIndices.categories.includes(trim)) {
      showSuccess("Category already exists in search index.");
      return;
    }
    const updated = {
      ...researchIndices,
      categories: [...researchIndices.categories, trim]
    };
    onUpdateResearchIndices(updated);
    setNewResearchCat('');
    showSuccess(`Category "${trim}" added to research index.`);
  };

  const handleAddResearchKeyword = () => {
    if (!newResearchKeyword.trim()) return;
    const trim = newResearchKeyword.trim();
    if (researchIndices.keywords.includes(trim)) {
      showSuccess("Keyword already exists in search index.");
      return;
    }
    const updated = {
      ...researchIndices,
      keywords: [...researchIndices.keywords, trim]
    };
    onUpdateResearchIndices(updated);
    setNewResearchKeyword('');
    showSuccess(`Keyword "${trim}" added to research index.`);
  };

  const handleSaveEditResearchIndex = () => {
    if (!editingResearchIndex || !editingResearchIndex.value.trim()) return;
    const oldVal = editingResearchIndex.type === 'category' 
      ? researchIndices.categories[editingResearchIndex.index] 
      : researchIndices.keywords[editingResearchIndex.index];
    const newVal = editingResearchIndex.value.trim();

    if (oldVal === newVal) {
      setEditingResearchIndex(null);
      return;
    }

    if (editingResearchIndex.type === 'category') {
      const updatedCats = [...researchIndices.categories];
      updatedCats[editingResearchIndex.index] = newVal;
      onUpdateResearchIndices({ ...researchIndices, categories: updatedCats });

      // Clean in researches as well
      const updatedRes = researches.map(r => r.category === oldVal ? { ...r, category: newVal } : r);
      onUpdateResearches(updatedRes);
      showSuccess(`Category renamed from "${oldVal}" to "${newVal}" successfully.`);
    } else {
      const updatedKeys = [...researchIndices.keywords];
      updatedKeys[editingResearchIndex.index] = newVal;
      onUpdateResearchIndices({ ...researchIndices, keywords: updatedKeys });

      // Clean in researches keywords
      const updatedRes = researches.map(r => {
        if (r.keywords.includes(oldVal)) {
          return {
            ...r,
            keywords: r.keywords.map(k => k === oldVal ? newVal : k)
          };
        }
        return r;
      });
      onUpdateResearches(updatedRes);
      showSuccess(`Keyword renamed from "${oldVal}" to "${newVal}" successfully.`);
    }
    setEditingResearchIndex(null);
  };

  const handleDeleteResearchIndex = (type: 'category' | 'keyword', idx: number) => {
    const val = type === 'category' ? researchIndices.categories[idx] : researchIndices.keywords[idx];
    if (type === 'category') {
      const updatedCats = researchIndices.categories.filter((_, i) => i !== idx);
      onUpdateResearchIndices({ ...researchIndices, categories: updatedCats });
      showSuccess(`Category "${val}" dropped from index suggestions.`);
    } else {
      const updatedKeys = researchIndices.keywords.filter((_, i) => i !== idx);
      onUpdateResearchIndices({ ...researchIndices, keywords: updatedKeys });
      
      // Clean in researches keywords
      const updatedRes = researches.map(r => {
        if (r.keywords.includes(val)) {
          return {
            ...r,
            keywords: r.keywords.filter(k => k !== val)
          };
        }
        return r;
      });
      onUpdateResearches(updatedRes);
      showSuccess(`Keyword "${val}" purged from index registry.`);
    }
  };

  // ================= ARTICLES SEARCH INDEX CRUD ACTIONS =================
  const handleAddArticleCat = () => {
    if (!newArticleCat.trim()) return;
    const trim = newArticleCat.trim();
    if (articleIndices.categories.includes(trim)) {
      showSuccess("Category already exists.");
      return;
    }
    onUpdateArticleIndices({
      ...articleIndices,
      categories: [...articleIndices.categories, trim]
    });
    setNewArticleCat('');
    showSuccess(`Article Category "${trim}" added.`);
  };

  const handleAddArticleKeyword = () => {
    if (!newArticleKeyword.trim()) return;
    const trim = newArticleKeyword.trim();
    if (articleIndices.keywords.includes(trim)) {
      showSuccess("Keyword already exists.");
      return;
    }
    onUpdateArticleIndices({
      ...articleIndices,
      keywords: [...articleIndices.keywords, trim]
    });
    setNewArticleKeyword('');
    showSuccess(`Article Keyword "${trim}" added.`);
  };

  const handleSaveEditArticleIndex = () => {
    if (!editingArticleIndex || !editingArticleIndex.value.trim()) return;
    const oldVal = editingArticleIndex.type === 'category' 
      ? articleIndices.categories[editingArticleIndex.index] 
      : articleIndices.keywords[editingArticleIndex.index];
    const newVal = editingArticleIndex.value.trim();

    if (oldVal === newVal) {
      setEditingArticleIndex(null);
      return;
    }

    if (editingArticleIndex.type === 'category') {
      const updated = [...articleIndices.categories];
      updated[editingArticleIndex.index] = newVal;
      onUpdateArticleIndices({ ...articleIndices, categories: updated });

      // Update articles
      onUpdateArticles(articles.map(a => a.category === oldVal ? { ...a, category: newVal } : a));
      showSuccess(`Category renamed: "${oldVal}" to "${newVal}"`);
    } else {
      const updated = [...articleIndices.keywords];
      updated[editingArticleIndex.index] = newVal;
      onUpdateArticleIndices({ ...articleIndices, keywords: updated });
      showSuccess(`Keyword renamed: "${oldVal}" to "${newVal}"`);
    }
    setEditingArticleIndex(null);
  };

  const handleDeleteArticleIndex = (type: 'category' | 'keyword', idx: number) => {
    const val = type === 'category' ? articleIndices.categories[idx] : articleIndices.keywords[idx];
    if (type === 'category') {
      onUpdateArticleIndices({
        ...articleIndices,
        categories: articleIndices.categories.filter((_, i) => i !== idx)
      });
      showSuccess(`Article category "${val}" dropped.`);
    } else {
      onUpdateArticleIndices({
        ...articleIndices,
        keywords: articleIndices.keywords.filter((_, i) => i !== idx)
      });
      showSuccess(`Article keyword "${val}" purged.`);
    }
  };

  // ================= NOTES SEARCH INDEX CRUD ACTIONS =================
  const handleAddNoteType = () => {
    if (!newNoteType.trim()) return;
    const trim = newNoteType.trim();
    if (noteIndices.types.includes(trim)) {
      showSuccess("Resource Type option already exists.");
      return;
    }
    onUpdateNoteIndices({
      ...noteIndices,
      types: [...noteIndices.types, trim]
    });
    setNewNoteType('');
    showSuccess(`Class Resource Type "${trim}" added.`);
  };

  const handleAddNoteTag = () => {
    if (!newNoteTag.trim()) return;
    const trim = newNoteTag.trim();
    if (noteIndices.tags.includes(trim)) {
      showSuccess("Tag already exists.");
      return;
    }
    onUpdateNoteIndices({
      ...noteIndices,
      tags: [...noteIndices.tags, trim]
    });
    setNewNoteTag('');
    showSuccess(`Class index tag "${trim}" added.`);
  };

  const handleSaveEditNoteIndex = () => {
    if (!editingNoteIndex || !editingNoteIndex.value.trim()) return;
    const oldVal = editingNoteIndex.type === 'type' 
      ? noteIndices.types[editingNoteIndex.index] 
      : noteIndices.tags[editingNoteIndex.index];
    const newVal = editingNoteIndex.value.trim();

    if (oldVal === newVal) {
      setEditingNoteIndex(null);
      return;
    }

    if (editingNoteIndex.type === 'type') {
      const updated = [...noteIndices.types];
      updated[editingNoteIndex.index] = newVal;
      onUpdateNoteIndices({ ...noteIndices, types: updated });

      onUpdateNotes(notes.map(n => n.type === oldVal ? { ...n, type: newVal as any } : n));
      showSuccess(`Resource Type renamed to "${newVal}".`);
    } else {
      const updated = [...noteIndices.tags];
      updated[editingNoteIndex.index] = newVal;
      onUpdateNoteIndices({ ...noteIndices, tags: updated });

      onUpdateNotes(notes.map(n => {
        if (n.topics.includes(oldVal)) {
          return {
            ...n,
            topics: n.topics.map(t => t === oldVal ? newVal : t)
          };
        }
        return n;
      }));
      showSuccess(`Index topic tag renamed to "${newVal}".`);
    }
    setEditingNoteIndex(null);
  };

  const handleDeleteNoteIndex = (type: 'type' | 'tag', idx: number) => {
    const val = type === 'type' ? noteIndices.types[idx] : noteIndices.tags[idx];
    if (type === 'type') {
      onUpdateNoteIndices({
        ...noteIndices,
        types: noteIndices.types.filter((_, i) => i !== idx)
      });
      showSuccess(`Resource option "${val}" dropped.`);
    } else {
      onUpdateNoteIndices({
        ...noteIndices,
        tags: noteIndices.tags.filter((_, i) => i !== idx)
      });
      onUpdateNotes(notes.map(n => {
        if (n.topics.includes(val)) {
          return {
            ...n,
            topics: n.topics.filter(t => t !== val)
          };
        }
        return n;
      }));
      showSuccess(`Tag "${val}" deleted from notes search index.`);
    }
  };

  // ================= ARTICLES CRUD ACTIONS =================
  const handleStartAddArticle = () => {
    setIsAddingNew(true);
    setEditingItemId(null);
    setArticlePdfName('');
    setArticleForm({
      id: "art-" + Date.now(),
      title: "",
      summary: "",
      content: "",
      category: "Phytochemistry",
      readTime: "5 min read",
      date: new Date().toISOString().split('T')[0],
      views: 120,
      tags: [],
      pdfUrl: ""
    });
    setActiveTab('articles');
  };

  const handleStartEditArticle = (a: ArticleItem) => {
    setEditingItemId(a.id);
    setIsAddingNew(false);
    setArticlePdfName(a.pdfUrl ? (a.pdfUrl.startsWith('data:') ? 'Attached PDF Document' : 'Remote PDF Link') : '');
    setArticleForm({ ...a });
    setActiveTab('articles');
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm.title || !articleForm.content || !articleForm.summary || !articleForm.category || !articleForm.date) {
      alert("Please fill out all required fields: Article Title, Category, Date, Short Description, and Full Content.");
      return;
    }

    if (articleForm.pdfUrl) {
      try {
        const response = await fetch('/api/check-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: articleForm.pdfUrl })
        });
        if (!response.ok) {
          throw new Error(`Failed to contact validation server: ${response.statusText}`);
        }
        const data = await response.json();
        if (!data.valid) {
          alert(`Verification Check Failed: The attached file/link is not accessible from the public site.\nError: ${data.error || 'unreachable'}\n\nPlease fix the source link or re-upload the PDF file before saving.`);
          return;
        }
      } catch (err: any) {
        alert(`Validation failed: ${err.message || 'connection aborted'}. Please double check the attachment URL.`);
        return;
      }
    }

    if (isAddingNew) {
      onUpdateArticles([articleForm as ArticleItem, ...articles]);
      showSuccess("Content uploaded successfully and placed at the top.");
    } else {
      onUpdateArticles(articles.map(a => a.id === editingItemId ? (articleForm as ArticleItem) : a));
      showSuccess("Article content changes saved.");
    }
    setIsAddingNew(false);
    setEditingItemId(null);
  };

  const handleDeleteArticle = (id: string) => {
    onUpdateArticles(articles.filter(a => a.id !== id));
    showSuccess("Article removed from publishing collection.");
  };

  // ================= PUBLICATIONS CRUD ACTIONS =================
  const handleStartAddPublication = () => {
    setIsAddingNew(true);
    setEditingItemId(null);
    setPublicationForm({
      id: "pub-" + Date.now(),
      title: "",
      authors: biographical.name + ", ...",
      journal: "Indian Journal of Pharmaceutical Sciences",
      year: new Date().getFullYear(),
      date: new Date().toISOString().split('T')[0],
      doi: "",
      volumeLabel: "Vol. 12, pp. 31-40",
      type: "Journal Paper",
      category: "Select/Describe Category",
      citations: 0,
      link: "",
      abstract: "",
      coAuthors: ""
    });
    setActiveTab('publications');
  };

  const handleStartEditPublication = (p: PublicationItem) => {
    setEditingItemId(p.id);
    setIsAddingNew(false);
    setPublicationForm({ ...p });
    setActiveTab('publications');
  };

  const handleSavePublication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicationForm.title || !publicationForm.category || !publicationForm.date || !publicationForm.abstract) {
      alert("Please fill out all required fields: Title, Category, Publication Date, and Abstract Summary.");
      return;
    }

    let pubYear = publicationForm.year || new Date().getFullYear();
    if (publicationForm.date) {
      const parsedYear = new Date(publicationForm.date).getFullYear();
      if (!isNaN(parsedYear)) {
        pubYear = parsedYear;
      }
    }

    const updated = {
      ...publicationForm,
      year: pubYear,
      link: publicationForm.doi?.startsWith('http') ? publicationForm.doi : (publicationForm.doi ? `https://doi.org/${publicationForm.doi}` : '')
    };

    if (isAddingNew) {
      onUpdatePublications([updated as PublicationItem, ...publications]);
      showSuccess("Content uploaded successfully and placed at the top.");
    } else {
      onUpdatePublications(publications.map(p => p.id === editingItemId ? (updated as PublicationItem) : p));
      showSuccess("Publication citation details updated.");
    }
    setIsAddingNew(false);
    setEditingItemId(null);
  };

  const handleDeletePublication = (id: string) => {
    onUpdatePublications(publications.filter(p => p.id !== id));
    showSuccess("Publication record dropped.");
  };

  // ================= LECTURE NOTES CRUD ACTIONS =================
  const handleStartAddNote = () => {
    setIsAddingNew(true);
    setEditingItemId(null);
    setNotePdfName('');
    setNoteForm({
      id: "note-" + Date.now(),
      title: "",
      course: "",
      courseCode: "PHM-" + (Math.floor(Math.random() * 300) + 200),
      type: "Lecture Guide",
      date: new Date().toISOString().split('T')[0],
      downloads: 0,
      fileSize: "1.2 MB",
      topics: [],
      description: "",
      pdfUrl: ""
    });
    setActiveTab('notes');
  };

  const handleStartEditNote = (n: NoteItem) => {
    setEditingItemId(n.id);
    setIsAddingNew(false);
    setNotePdfName(n.pdfUrl ? (n.pdfUrl.startsWith('data:') ? 'Attached PDF Document' : 'Remote PDF Link') : '');
    setNoteForm({ ...n });
    setActiveTab('notes');
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.title || !noteForm.course || !noteForm.type || !noteForm.description) {
      alert("Please fill out all required fields: Class Resource Title, Course Name, Category, and Short Description.");
      return;
    }

    if (noteForm.pdfUrl) {
      try {
        const response = await fetch('/api/check-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: noteForm.pdfUrl })
        });
        if (!response.ok) {
          throw new Error(`Failed to contact validation server: ${response.statusText}`);
        }
        const data = await response.json();
        if (!data.valid) {
          alert(`Verification Check Failed: The attached file/link is not accessible from the public site.\nError: ${data.error || 'unreachable'}\n\nPlease fix the source link or re-upload the PDF file before saving.`);
          return;
        }
      } catch (err: any) {
        alert(`Validation failed: ${err.message || 'connection aborted'}. Please double check the attachment URL.`);
        return;
      }
    }

    if (isAddingNew) {
      onUpdateNotes([noteForm as NoteItem, ...notes]);
      showSuccess("Content uploaded successfully and placed at the top.");
    } else {
      onUpdateNotes(notes.map(n => n.id === editingItemId ? (noteForm as NoteItem) : n));
      showSuccess("Note reference coordinates updated.");
    }
    setIsAddingNew(false);
    setEditingItemId(null);
  };

  const handleDeleteNote = (id: string) => {
    onUpdateNotes(notes.filter(n => n.id !== id));
    showSuccess("Resource dropped from classroom repository.");
  };

  // ================= INBOX REPLY ACTIONS =================
  const handleSendMessageReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedMessageId) return;

    const originalMessage = messages.find(m => m.id === selectedMessageId);
    if (!originalMessage) return;

    const recipientEmail = originalMessage.email;
    const finalSubject = replySubject.trim() || `Re: ${originalMessage.subject || 'Research Inquiry'}`;

    setReplyIsSending(true);
    setReplyErrorMsg(null);

    try {
      const response = await fetch('/api/send-reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: recipientEmail,
          subject: finalSubject,
          body: replyText.trim()
        })
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Server rejected secure email transmission.');
      }

      // 1. Update original inquiry message with reply reference
      const list = messages.map(msg => {
        if (msg.id === selectedMessageId) {
          return {
            ...msg,
            replied: true,
            replies: [...(msg.replies || []), {
              replySubject: finalSubject,
              replyText: replyText.trim(),
              replyDate: new Date().toISOString()
            }]
          };
        }
        return msg;
      });
      saveMessages(list);

      // 2. Archive to live Reply History Tracking logs
      const newReplyArchive = {
        id: `REP-${Math.floor(100000 + Math.random() * 900000)}`,
        messageId: selectedMessageId,
        recipient: recipientEmail,
        subject: finalSubject,
        body: replyText.trim(),
        date: new Date().toISOString()
      };
      saveReplyHistory([newReplyArchive, ...replyHistory]);

      // 3. Reset form states
      setReplyText('');
      setReplySubject('');
      setReplyFormOpen(false);
      showSuccess(`Email dispatched securely to ${recipientEmail}`);
    } catch (err: any) {
      console.error('SMTP Dispatch failure:', err);
      setReplyErrorMsg(err.message || 'Fatal exception during secure link transmission.');
    } finally {
      setReplyIsSending(false);
    }
  };

  const handleEditReplyHistory = (id: string, updatedSubject: string, updatedBody: string) => {
    const updated = replyHistory.map(r => {
      if (r.id === id) {
        return {
          ...r,
          subject: updatedSubject,
          body: updatedBody,
          editedAt: new Date().toISOString()
        };
      }
      return r;
    });
    saveReplyHistory(updated);
    showSuccess("Historical reply updated successfully.");
    setEditingReplyId(null);
  };

  const handleDeleteReplyHistory = (id: string) => {
    const updated = replyHistory.filter(r => r.id !== id);
    saveReplyHistory(updated);
    showSuccess("Historical entry purged from tracking archive.");
  };

  const handleDeleteMessage = (id: string) => {
    saveMessages(messages.filter(msg => msg.id !== id));
    showSuccess("Inquiry message purged.");
    if (selectedMessageId === id) setSelectedMessageId(null);
  };

  const incomingUnreadCount = useMemo(() => {
    return messages.filter(m => !m.replied).length;
  }, [messages]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 font-sans">
      
      {/* ================= GORGEOUS GLOWING WELCOME HEADLINE ================= */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/80 rounded-2xl p-6 border border-sky-500/20 shadow-lg shadow-sky-500/5 relative overflow-hidden backdrop-blur-md">
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-sky-400 via-teal-400 to-purple-500" />
        <div className="flex items-center space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400 shadow-inner">
            <Shield className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              Faculty Admin Portal
              <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">SECURE</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Administrator Console for Dr. Ashwin Singh Chouhan's Department Portal
            </p>
          </div>
        </div>
        
        <button
          onClick={onLogout}
          className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-red-400 hover:text-white bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg transition-all shadow-md cursor-pointer select-none"
        >
          <LogOut className="h-4 w-4" />
          <span>Exit Safe Session</span>
        </button>
      </div>

      {/* SUCCESS BANNER */}
      <AnimatePresence>
        {savedSuccessMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs font-bold text-emerald-400 flex items-center space-x-2.5 shadow-lg shadow-emerald-500/5"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedSuccessMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= MAIN DASHBOARD BODY LAYOUT ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ================= SIDEBAR NAIVGATION MENUS ================= */}
        <div className="lg:col-span-3 space-y-3 bg-slate-950/40 p-4 rounded-2xl border border-white/5">
          <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase px-2 mb-2 font-bold select-none">Web Sections</p>
          
          <button
            onClick={() => { setActiveTab('global_search'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'global_search' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <Search className="h-4 w-4" />
              <span>Full-Text Search</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveTab('home_stats'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'home_stats' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <HomeIcon className="h-4 w-4" />
              <span>Home & Footprint</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveTab('about'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'about' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <User className="h-4 w-4" />
              <span>About Us Profile</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveTab('researches'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'researches' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <Layers className="h-4 w-4" />
              <span>Researches ({researches.length})</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveTab('articles'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'articles' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <FileText className="h-4 w-4" />
              <span>Articles ({articles.length})</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveTab('publications'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'publications' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <BookOpen className="h-4 w-4" />
              <span>Publications ({publications.length})</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveTab('notes'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'notes' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <Compass className="h-4 w-4" />
              <span>Notes ({notes.length})</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveTab('inbox'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'inbox' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <MessageSquare className="h-4 w-4" />
              <span>Contact Messages</span>
            </div>
            {incomingUnreadCount > 0 && (
              <span className="bg-red-500 text-white min-w-[20px] h-5 rounded-full px-1.5 flex items-center justify-center text-[10px] font-bold font-mono border border-white/10 animate-pulse">
                {incomingUnreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab('footer'); setIsAddingNew(false); setEditingItemId(null); }}
            className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-wide transition-all ${activeTab === 'footer' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
          >
            <div className="flex items-center space-x-2.5">
              <Globe className="h-4 w-4" />
              <span>Footer Controls</span>
            </div>
          </button>

          {/* ================= SUPABASE DATABASE CONNECTOR WIDGET ================= */}
          <div className="pt-4 mt-2 border-t border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dbStatus.connected && dbStatus.tableExists ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                  <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dbStatus.connected && dbStatus.tableExists ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                </span>
                <span className="text-[9px] font-mono font-bold text-slate-400 tracking-widest uppercase">SUPABASE STATUS</span>
              </div>
              
              <button
                onClick={async () => {
                  setCheckingDb(true);
                  const status = await checkSupabaseConnection();
                  setDbStatus({ ...status });
                  setCheckingDb(false);
                  showSuccess("Supabase diagnostics updated.");
                }}
                disabled={checkingDb}
                className="p-1 rounded hover:bg-white/5 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                title="Run connection check"
              >
                <RefreshCw className={`h-2.5 w-2.5 ${checkingDb ? 'animate-spin text-sky-400' : ''}`} />
              </button>
            </div>

            <div className="bg-slate-950/40 p-3 rounded-lg border border-white/5 space-y-2.5">
              {dbStatus.connected && dbStatus.tableExists ? (
                <>
                  <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1.5 font-sans">
                    <Check className="h-3 w-3 shrink-0" />
                    <span>Connected & Synced</span>
                  </p>
                  <p className="text-[9.5px] text-slate-500 leading-normal font-sans">
                    Active on project <span className="text-slate-300 font-mono">ashwin</span>. Changes automatically sync to Supabase clouds.
                  </p>
                  <div className="pt-2 border-t border-white/5">
                    <button
                      onClick={async () => {
                        setCheckingDb(true);
                        try {
                          const confirmSync = window.confirm("Do you want to upload all current website data (Home page, Researches, Articles, Publications, Notes, Stats, Footer) to your Supabase cloud tables? This will populate your rows and columns instantly.");
                          if (!confirmSync) return;
                          
                          // Push every single section state to Supabase in parallel
                          const results = await Promise.all([
                            setSupabaseValue('biographical', biographical),
                            setSupabaseValue('researches', researches),
                            setSupabaseValue('articles', articles),
                            setSupabaseValue('publications', publications),
                            setSupabaseValue('notes', notes),
                            setSupabaseValue('stats', statsList),
                            setSupabaseValue('footer_settings', footerSettings),
                            setSupabaseValue('research_indices', researchIndices),
                            setSupabaseValue('article_indices', articleIndices),
                            setSupabaseValue('note_indices', noteIndices),
                          ]);

                          if (results.every(r => r === true)) {
                            showSuccess("Successfully pushed and seeded all website data to Supabase Tables!");
                            const status = await checkSupabaseConnection();
                            setDbStatus({ ...status });
                          } else {
                            alert("Some sessions failed to sync. Please ensure the 'jnvu_website_data' table exists and your connection key is correct.");
                          }
                        } catch (err: any) {
                          alert("Seeding failed: " + (err?.message || err));
                        } finally {
                          setCheckingDb(false);
                        }
                      }}
                      disabled={checkingDb}
                      className="w-full py-1.5 px-2 bg-sky-500/10 hover:bg-sky-500/20 active:bg-sky-500/30 text-sky-400 hover:text-sky-300 border border-sky-500/20 hover:border-sky-500/30 rounded text-[9px] font-mono tracking-wider font-bold transition-all cursor-pointer flex items-center justify-center gap-1 select-none"
                      title="Saves all existing local database items into cloud"
                    >
                      <Share2 className="h-3 w-3 text-sky-400 shrink-0" />
                      <span>PUSH PORTFOLIO DATA</span>
                    </button>
                  </div>
                </>
              ) : !dbStatus.connected ? (
                <>
                  <p className="text-[10px] text-red-400 font-bold flex items-center gap-1.5 font-sans">
                    <X className="h-3 w-3 shrink-0" />
                    <span>Database Offline</span>
                  </p>
                  <p className="text-[9.5px] text-slate-500 leading-normal font-sans">
                    Could not resolve cloud connection. Error: {dbStatus.errorMessage}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[10px] text-amber-400 font-bold flex items-center gap-1.5 font-sans border-b border-white/5 pb-1 select-none">
                    <Info className="h-3 w-3 shrink-0 text-amber-500" />
                    <span>Create Table Required</span>
                  </p>
                  <p className="text-[9.5px] text-slate-500 leading-normal">
                    Successfully connected to Supabase URL, but the table <span className="font-mono text-amber-400 text-[9px]">jnvu_website_data</span> does not exist yet.
                  </p>
                </>
              )}
            </div>

            {/* Expander to review setup instructions */}
            <div className="space-y-2">
              <button
                onClick={() => setShowSqlGuide(!showSqlGuide)}
                className="w-full text-left text-[9px] font-mono text-sky-400 hover:text-sky-300 tracking-wider font-bold hover:underline flex items-center justify-between cursor-pointer select-none"
              >
                <span>{showSqlGuide ? '[-] Hide SQL schema code' : '[+] Grab Table SQL code'}</span>
              </button>

              <AnimatePresence>
                {showSqlGuide && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden space-y-1.5"
                  >
                    <p className="text-[9px] text-slate-500 leading-relaxed font-sans mt-1">
                      Go to your Supabase SQL editor, paste then run this script:
                    </p>
                    <div className="relative">
                      <pre className="text-[8.5px] font-mono bg-slate-950 p-2 rounded border border-white/10 text-slate-400 overflow-x-auto max-h-24 select-all leading-relaxed">
                        {SUPABASE_SQL_SETUP_CODE}
                      </pre>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(SUPABASE_SQL_SETUP_CODE);
                          setCopiedSql(true);
                          setTimeout(() => setCopiedSql(false), 2000);
                        }}
                        className="absolute bottom-1 right-1 px-1.5 py-0.5 text-[8px] font-mono font-bold bg-sky-500 text-slate-950 hover:bg-sky-400 rounded flex items-center gap-1 cursor-pointer select-none"
                      >
                        {copiedSql ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ================= CORE CONTENT PANEL ================= */}
        <div className="lg:col-span-9 bg-glass-medium bg-slate-950/30 p-6 rounded-2xl border border-white/5 min-h-[500px]">
          
          {/* ================= TAB 0: GLOBAL SEARCH AND QUICK ACCESS ================= */}
          {activeTab === 'global_search' && (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-black">AI Global Search Index</span>
                <h2 className="text-xl font-bold text-white font-serif">Quick Lookup & Editor Launch</h2>
                <p className="text-xs text-slate-405 text-slate-450 leading-relaxed font-normal">
                  Search keywords across classes, research publications, general pages, or articles to launch editors directly.
                </p>
              </div>

              {/* Dynamic search input */}
              <div className="relative">
                <Search className="absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={dashboardQuery}
                  onChange={(e) => setDashboardQuery(e.target.value)}
                  placeholder="Type any keywords to search (e.g. Tecomella, Autonomic, Diabetes, Ph.D, etc.)..."
                  className="w-full rounded-xl bg-slate-900/80 border border-white/5 py-3 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/50"
                />
              </div>

              {/* Search result list */}
              <div className="space-y-3.5">
                {searchResults.length > 0 ? (
                  searchResults.map((result, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center justify-between p-4 bg-slate-900/40 rounded-xl border border-white/5 hover:border-sky-500/20 transition-all font-sans"
                    >
                      <div>
                        <span className="text-[9px] font-mono bg-sky-500/10 border border-sky-500/20 text-sky-400 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-extrabold select-none">
                          {result.section}
                        </span>
                        <h4 className="text-sm font-semibold text-white mt-2 leading-relaxed">{result.title}</h4>
                        <p className="text-xs text-slate-505 text-slate-500 font-mono tracking-normal mt-1">{result.desc}</p>
                      </div>

                      <button
                        onClick={() => {
                          if (result.section === 'researches') {
                            const item = researches.find(r => r.id === result.id);
                            if (item) handleStartEditResearch(item);
                          } else if (result.section === 'articles') {
                            const item = articles.find(a => a.id === result.id);
                            if (item) handleStartEditArticle(item);
                          } else if (result.section === 'publications') {
                            const item = publications.find(p => p.id === result.id);
                            if (item) handleStartEditPublication(item);
                          } else if (result.section === 'notes') {
                            const item = notes.find(n => n.id === result.id);
                            if (item) handleStartEditNote(item);
                          }
                        }}
                        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/25 text-sky-400 hover:text-white hover:bg-sky-400 hover:border-sky-400/30 text-xs font-bold transition-all cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        <span>Launch Editor</span>
                      </button>
                    </div>
                  ))
                ) : dashboardQuery.trim() ? (
                  <div className="text-center py-10 bg-slate-900/20 rounded-xl border border-dashed border-white/5">
                    <p className="text-xs text-slate-500">No content items matching your search query have been indexed.</p>
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-slate-900/10 border border-white/5 space-y-3.5">
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase">Quick Shortcuts</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={handleStartAddResearch} className="flex items-center gap-2 p-3 bg-white/5 hover:bg-sky-500/10 border border-white/5 rounded-lg text-xs font-bold text-slate-300 hover:text-sky-400 text-left transition-all cursor-pointer">
                        <Plus className="h-4 w-4" /> Add Research Project
                      </button>
                      <button onClick={handleStartAddArticle} className="flex items-center gap-2 p-3 bg-white/5 hover:bg-emerald-500/10 border border-white/5 rounded-lg text-xs font-bold text-slate-300 hover:text-emerald-400 text-left transition-all cursor-pointer">
                        <Plus className="h-4 w-4" /> Publish New Article
                      </button>
                      <button onClick={handleStartAddPublication} className="flex items-center gap-2 p-3 bg-white/5 hover:bg-purple-500/10 border border-white/5 rounded-lg text-xs font-bold text-slate-300 hover:text-purple-400 text-left transition-all cursor-pointer">
                        <Plus className="h-4 w-4" /> Add Scholarly Publication
                      </button>
                      <button onClick={handleStartAddNote} className="flex items-center gap-2 p-3 bg-white/5 hover:bg-rose-500/10 border border-white/5 rounded-lg text-xs font-bold text-slate-300 hover:text-rose-400 text-left transition-all cursor-pointer">
                        <Plus className="h-4 w-4" /> Upload Study Material
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 1: HOME HEADER & METRIC FOOTPRINT ================= */}
          {activeTab === 'home_stats' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="space-y-1.5 border-b border-white/5 pb-4">
                <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">Landing Configuration</span>
                <h2 className="text-xl font-bold text-white font-serif">Home Headings & Stats</h2>
              </div>

              {/* Bio details form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 block font-mono">Academic Name</label>
                  <input
                    type="text"
                    value={bioForm.name}
                    onChange={(e) => setBioForm({ ...bioForm, name: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 block font-mono">Academic Title Position</label>
                  <input
                    type="text"
                    value={bioForm.title}
                    onChange={(e) => setBioForm({ ...bioForm, title: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 block font-mono">Affiliated Institution</label>
                  <input
                    type="text"
                    value={bioForm.institution}
                    onChange={(e) => setBioForm({ ...bioForm, institution: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 block font-mono">Division / Department Wing</label>
                  <input
                    type="text"
                    value={bioForm.department}
                    onChange={(e) => setBioForm({ ...bioForm, department: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-slate-400 block font-mono">Bio Headline Hook</label>
                  <input
                    type="text"
                    value={bioForm.bioHeadline}
                    onChange={(e) => setBioForm({ ...bioForm, bioHeadline: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-slate-400 block font-mono">Brief Bio Summary</label>
                  <textarea
                    rows={3}
                    value={bioForm.shortBio}
                    onChange={(e) => setBioForm({ ...bioForm, shortBio: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveBioInfo}
                className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
              >
                <Save className="h-4 w-4" /> Save Core Headers
              </button>

              {/* Home Stats editor */}
              <div className="border-t border-white/5 pt-6 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white block">Quantitative Counters (The 4 Stats)</h3>
                  <p className="text-[11px] text-slate-450 text-slate-500">Edit values and descriptors featured in the Home screen card slots.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {statsForm.map((stat, index) => (
                    <div key={index} className="bg-slate-900/60 p-4 rounded-xl border border-white/5 space-y-2.5">
                      <span className="text-[9.5px] font-mono text-sky-400 font-bold block uppercase">STAT COUNTER #{index + 1}</span>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-405 text-slate-450 block font-mono">Label Title</label>
                          <input
                            type="text"
                            value={stat.label}
                            onChange={(e) => {
                              const list = [...statsForm];
                              list[index].label = e.target.value;
                              setStatsForm(list);
                            }}
                            className="w-full rounded bg-slate-950 border border-white/5 p-1.5 text-xs text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-405 text-slate-450 block font-mono">Display Value</label>
                          <input
                            type="text"
                            value={stat.value}
                            onChange={(e) => {
                              const list = [...statsForm];
                              list[index].value = e.target.value;
                              setStatsForm(list);
                            }}
                            className="w-full rounded bg-slate-950 border border-white/5 p-1.5 text-xs text-white font-bold"
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label className="text-[10px] text-slate-455 text-slate-450 block font-mono">Description Detail</label>
                          <input
                            type="text"
                            value={stat.desc}
                            onChange={(e) => {
                              const list = [...statsForm];
                              list[index].desc = e.target.value;
                              setStatsForm(list);
                            }}
                            className="w-full rounded bg-slate-950 border border-white/5 p-1.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSaveStats}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-teal-500/20 transition-all cursor-pointer"
                >
                  <Save className="h-4 w-4" /> Save Land Footprints
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB 2: ABOUT US TIMELINE & PROFILE INTERESTS ================= */}
          {activeTab === 'about' && (
            <div className="space-y-8 animate-fadeIn font-sans">
              <div className="space-y-1.5 border-b border-white/5 pb-4">
                <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-black">Academic profile detailed biography</span>
                <h2 className="text-xl font-bold text-white font-serif font-serif">About Us Detailed Specifications</h2>
              </div>

              {/* Biography Paragraphs builder */}
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-lg border border-white/5">
                  <span className="text-xs font-bold text-white font-mono">Detailed Biography Paragraphs ({bioForm.detailedBio?.length})</span>
                  <button 
                    onClick={handleAddDetailedBioPara} 
                    className="flex items-center space-x-1 text-xs font-bold text-sky-400 hover:text-sky-300"
                  >
                    <Plus className="h-3 w-3" /> <span>Add Paragraph</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {bioForm.detailedBio?.map((para: string, idx: number) => (
                    <div key={idx} className="relative group p-3 bg-slate-900/20 rounded-xl border border-white/5">
                      <textarea
                        rows={4}
                        value={para}
                        onChange={(e) => handleUpdateDetailedBioPara(idx, e.target.value)}
                        className="w-full text-xs bg-transparent border-0 focus:ring-0 p-0 text-slate-300 leading-relaxed"
                      />
                      <button
                        onClick={() => handleRemoveDetailedBioPara(idx)}
                        className="absolute bottom-2 right-2 text-red-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete paragraph"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Educational timelines */}
              <div className="space-y-4 border-t border-white/5 pt-6">
                <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-lg border border-white/5">
                  <span className="text-xs font-bold text-white font-mono">Educational Timeline Events ({bioForm.education?.length})</span>
                  <button 
                    onClick={() => handleAddTimeline('education')} 
                    className="flex items-center space-x-1 text-xs font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> <span>Add Qualification</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {bioForm.education?.map((edu: any, index: number) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-900/30 p-4 rounded-xl border border-white/5 relative group">
                      <input
                        type="text"
                        placeholder="Year"
                        value={edu.year}
                        onChange={(e) => handleUpdateTimeline('education', index, 'year', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 font-bold text-sky-400"
                      />
                      <input
                        type="text"
                        placeholder="Degree Title"
                        value={edu.degree}
                        onChange={(e) => handleUpdateTimeline('education', index, 'degree', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-white md:col-span-3 font-semibold"
                      />
                      <input
                        type="text"
                        placeholder="Major Subject"
                        value={edu.major}
                        onChange={(e) => handleUpdateTimeline('education', index, 'major', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-slate-300 md:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Description Thesis specifics"
                        value={edu.details}
                        onChange={(e) => handleUpdateTimeline('education', index, 'details', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-slate-400 md:col-span-2"
                      />
                      <button
                        onClick={() => handleRemoveTimeline('education', index)}
                        className="absolute top-2 right-2 text-red-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Career Path Deployments */}
              <div className="space-y-4 border-t border-white/5 pt-6">
                <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-lg border border-white/5">
                  <span className="text-xs font-bold text-white font-mono">Academic Deployments Timeline ({bioForm.experience?.length})</span>
                  <button 
                    onClick={() => handleAddTimeline('experience')} 
                    className="flex items-center space-x-1 text-xs font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> <span>Add Assignment</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {bioForm.experience?.map((work: any, index: number) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-900/30 p-4 rounded-xl border border-white/5 relative group">
                      <input
                        type="text"
                        placeholder="Period e.g., 2018 - Present"
                        value={work.period}
                        onChange={(e) => handleUpdateTimeline('experience', index, 'period', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 font-bold text-purple-400"
                      />
                      <input
                        type="text"
                        placeholder="Role / Title"
                        value={work.role}
                        onChange={(e) => handleUpdateTimeline('experience', index, 'role', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-white md:col-span-3 font-semibold"
                      />
                      <input
                        type="text"
                        placeholder="Institution / Wing"
                        value={work.institution}
                        onChange={(e) => handleUpdateTimeline('experience', index, 'institution', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-slate-300 md:col-span-4"
                      />
                      <textarea
                        rows={2}
                        placeholder="Brief summary of duties and academic outcomes"
                        value={work.description}
                        onChange={(e) => handleUpdateTimeline('experience', index, 'description', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-slate-400 md:col-span-4"
                      />
                      <button
                        onClick={() => handleRemoveTimeline('experience', index)}
                        className="absolute top-2 right-2 text-red-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* National Accomplishments Awards */}
              <div className="space-y-4 border-t border-white/5 pt-6">
                <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-lg border border-white/5">
                  <span className="text-xs font-bold text-white font-mono">Academic Awards ({bioForm.awards?.length})</span>
                  <button 
                    onClick={handleAddAward} 
                    className="flex items-center space-x-1 text-xs font-bold text-amber-500 hover:text-amber-400 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> <span>Add Award</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {bioForm.awards?.map((award: any, index: number) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-900/30 p-4 rounded-xl border border-white/5 relative group">
                      <input
                        type="text"
                        placeholder="Title"
                        value={award.title}
                        onChange={(e) => handleUpdateAward(index, 'title', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 font-bold text-white md:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Year"
                        value={award.year}
                        onChange={(e) => handleUpdateAward(index, 'year', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-amber-400 font-mono font-bold"
                      />
                      <input
                        type="text"
                        placeholder="Organization Name"
                        value={award.organization}
                        onChange={(e) => handleUpdateAward(index, 'organization', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-slate-300 md:col-span-4"
                      />
                      <textarea
                        rows={2}
                        placeholder="Brief award citation or summary"
                        value={award.description}
                        onChange={(e) => handleUpdateAward(index, 'description', e.target.value)}
                        className="bg-slate-950 border border-white/5 rounded text-xs p-1.5 text-slate-450 md:col-span-4"
                      />
                      <button
                        onClick={() => handleRemoveAward(index)}
                        className="absolute top-2 right-2 text-red-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Memberships and Interests Bullet lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/5 pt-6">
                
                {/* Interests Bullet builders */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-white font-mono block">Core Investigations / Interests ({bioForm.interests?.length})</span>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      id="newInterestInput"
                      placeholder="e.g. Brain signaling pathways"
                      className="bg-slate-900 border border-white/5 rounded text-xs p-2 flex-grow text-white"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleAddFieldItem('interests', e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById('newInterestInput') as HTMLInputElement;
                        if (input) {
                          handleAddFieldItem('interests', input.value);
                          input.value = '';
                        }
                      }}
                      className="px-3 bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold rounded cursor-pointer"
                    >
                      Add
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {bioForm.interests?.map((item: string, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-xs p-2 bg-slate-900/60 rounded border border-white/5">
                        <span className="text-slate-350">{item}</span>
                        <button onClick={() => handleRemoveFieldItem('interests', idx)} className="text-red-400 hover:text-red-300">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Memberships bullet builder */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-white font-mono block">Scientific Memberships ({bioForm.memberships?.length})</span>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      id="newMemberInput"
                      placeholder="e.g. Life Member, APTI"
                      className="bg-slate-900 border border-white/5 rounded text-xs p-2 flex-grow text-white"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleAddFieldItem('memberships', e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById('newMemberInput') as HTMLInputElement;
                        if (input) {
                          handleAddFieldItem('memberships', input.value);
                          input.value = '';
                        }
                      }}
                      className="px-3 bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold rounded cursor-pointer"
                    >
                      Add
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {bioForm.memberships?.map((item: string, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-xs p-2 bg-slate-900/60 rounded border border-white/5">
                        <span className="text-slate-350">{item}</span>
                        <button onClick={() => handleRemoveFieldItem('memberships', idx)} className="text-red-400 hover:text-red-300">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-6">
                <button
                  onClick={handleSaveBioInfo}
                  className="w-full flex justify-center items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-sky-400 to-teal-400 hover:opacity-90 text-slate-950 font-bold text-xs rounded-lg shadow-lg transition-all cursor-pointer"
                >
                  <Save className="h-4 w-4" /> Save Profile and Timeline Content Changes
                </button>
              </div>

            </div>
          )}

          {/* ================= TAB 3: RESEARCH ITEMS CRUD ================= */}
          {activeTab === 'researches' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">SPECIFICATIONS LAB</span>
                  <h2 className="text-xl font-bold text-white font-serif">Manage Pre-clinical Research Projects</h2>
                </div>
                {!isAddingNew && !editingItemId && (
                  <button
                    onClick={handleStartAddResearch}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/20 text-sky-400 hover:text-white hover:bg-sky-500 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Launch New Project</span>
                  </button>
                )}
              </div>

              {/* Editing/Adding Modal Inline */}
              {(isAddingNew || editingItemId) ? (
                <form onSubmit={handleSaveResearch} className="space-y-5 bg-slate-900/40 p-5 rounded-2xl border border-white/5 animate-fadeIn">
                  <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">
                    {isAddingNew ? "Launch New Pre-clinical R&D Project Record" : `Refine Project Specification`}
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Study Title <span className="text-red-400">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="Enter the comprehensive study title..."
                        value={researchForm.title || ''}
                        onChange={(e) => setResearchForm({ ...researchForm, title: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white font-semibold outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Tags (Comma separated) <span className="text-red-400">*</span></label>
                      <TagsInput
                        tags={researchForm.keywords || []}
                        onChange={(tags) => setResearchForm({ ...researchForm, keywords: tags })}
                        placeholder="Type keywords (e.g., Neuroscience, Phytotherapy) and press comma..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Study Abstract/Description <span className="text-red-400">*</span></label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Provide a concise abstract summarizing the pre-clinical goals..."
                        value={researchForm.abstract || ''}
                        onChange={(e) => setResearchForm({ ...researchForm, abstract: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Full Content <span className="text-red-400">*</span></label>
                      <RichTextEditor
                        value={researchForm.extendedAbstract || ''}
                        onChange={(val) => setResearchForm({ ...researchForm, extendedAbstract: val })}
                        placeholder="Write or format the comprehensive full-content specifications here..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <PdfUploadOrLink
                        value={researchForm.pdfUrl || ''}
                        onChange={(val) => setResearchForm({ ...researchForm, pdfUrl: val })}
                        fileName={researchPdfName}
                        onFileNameChange={setResearchPdfName}
                      />
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-3">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-sky-400 to-teal-400 hover:opacity-95 text-slate-950 text-xs font-bold rounded-lg shadow cursor-pointer"
                    >
                      Save Research Specifications
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsAddingNew(false); setEditingItemId(null); }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {researches.map((r) => (
                    <div key={r.id} className="p-4 bg-slate-900/35 rounded-xl border border-white/5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${r.status === 'Active' ? 'bg-sky-500/10 text-sky-300 border border-sky-500/20' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                            {r.status}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">{r.duration}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-2 font-serif">{r.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">{r.abstract}</p>
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        <button
                          onClick={() => handleStartEditResearch(r)}
                          className="p-2 rounded bg-slate-800 hover:bg-sky-500/10 hover:text-sky-400 text-slate-400 transition-all cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {deleteConfirmId === r.id ? (
                          <div className="flex items-center space-x-1 animate-fadeIn shrink-0">
                            <button
                              onClick={() => {
                                handleDeleteResearch(r.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(r.id)}
                            className="p-2 rounded bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-all cursor-pointer"
                            title="Delete research project"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ================= RESEARCH SEARCH INDEX MANAGER ================= */}
              {!isAddingNew && !editingItemId && (
                <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">INDEX REGISTRY</span>
                    <h3 className="text-md text-sm font-bold text-white font-serif">Research Search Bar Indexes & Categories</h3>
                    <p className="text-xs text-slate-400 mt-1">Manage the index categories and tag keywords that power the public researches search engine.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/40 p-5 rounded-2xl border border-white/5">
                    {/* Categories segment */}
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-2">
                        <h4 className="text-xs font-bold text-white tracking-wide uppercase">Index Categories</h4>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add new index category..."
                          value={newResearchCat}
                          onChange={(e) => setNewResearchCat(e.target.value)}
                          className="flex-grow text-xs bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-sky-500/50"
                        />
                        <button
                          type="button"
                          onClick={handleAddResearchCat}
                          className="px-3 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {researchIndices.categories.map((cat, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg border border-white/5">
                            {editingResearchIndex?.type === 'category' && editingResearchIndex.index === idx ? (
                              <div className="flex items-center gap-1.5 w-full">
                                <input
                                  type="text"
                                  value={editingResearchIndex.value}
                                  onChange={(e) => setEditingResearchIndex({ ...editingResearchIndex, value: e.target.value })}
                                  className="w-full text-xs bg-slate-950 border border-sky-500/40 rounded px-2 py-1 text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={handleSaveEditResearchIndex}
                                  className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded"
                                >
                                  <Check className="h-4.5 w-4.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingResearchIndex(null)}
                                  className="p-1 text-slate-400 hover:bg-slate-800 rounded"
                                >
                                  <X className="h-4.5 w-4.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="text-xs text-slate-300">{cat}</span>
                                <div className="flex items-center space-x-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingResearchIndex({ type: 'category', index: idx, value: cat })}
                                    className="p-1 hover:text-sky-400 text-slate-400 hover:bg-slate-800 rounded transition-colors"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteResearchIndex('category', idx)}
                                    className="p-1 hover:text-red-400 text-slate-400 hover:bg-slate-800 rounded transition-colors"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Keywords segment */}
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-2">
                        <h4 className="text-xs font-bold text-white tracking-wide uppercase">Index Keywords / Tags</h4>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add new search keyword..."
                          value={newResearchKeyword}
                          onChange={(e) => setNewResearchKeyword(e.target.value)}
                          className="flex-grow text-xs bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-sky-500/50"
                        />
                        <button
                          type="button"
                          onClick={handleAddResearchKeyword}
                          className="px-3 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {researchIndices.keywords.map((kw, idx) => (
                          <div key={idx} className="flex items-center gap-1 px-2.5 py-1 bg-slate-900/60 hover:bg-slate-900 duration-150 rounded-full border border-white/5 text-[11px] text-slate-300">
                            {editingResearchIndex?.type === 'keyword' && editingResearchIndex.index === idx ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={editingResearchIndex.value}
                                  onChange={(e) => setEditingResearchIndex({ ...editingResearchIndex, value: e.target.value })}
                                  className="w-24 text-[10.5px] bg-slate-950 border border-sky-500/40 rounded px-1 py-0.5 text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={handleSaveEditResearchIndex}
                                  className="text-emerald-400 hover:text-white"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span>{kw}</span>
                                <button
                                  type="button"
                                  onClick={() => setEditingResearchIndex({ type: 'keyword', index: idx, value: kw })}
                                  className="hover:text-sky-400 text-slate-400 hover:bg-slate-800 rounded p-0.5"
                                >
                                  <Edit2 className="h-2 w-2" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteResearchIndex('keyword', idx)}
                                  className="hover:text-red-400 text-slate-400 hover:bg-slate-800 rounded p-0.5"
                                >
                                  ×
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 4: PUBLISHING ARTICLES CRUD ================= */}
          {activeTab === 'articles' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">EDITORIAL CORNER</span>
                  <h2 className="text-xl font-bold text-white font-serif">Scientific Articles Publication Management</h2>
                </div>
                {!isAddingNew && !editingItemId && (
                  <button
                    onClick={handleStartAddArticle}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 hover:text-white hover:bg-emerald-500 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Publish New Article</span>
                  </button>
                )}
              </div>

              {(isAddingNew || editingItemId) ? (
                <form onSubmit={handleSaveArticle} className="space-y-5 bg-slate-900/40 p-5 rounded-2xl border border-white/5 animate-fadeIn">
                  <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">
                    {isAddingNew ? "Compose New Article Column" : "Rewrite Article Specifications"}
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Article Title <span className="text-red-400">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="Enter the article headline..."
                        value={articleForm.title || ''}
                        onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white font-semibold outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Category Tag <span className="text-red-400">*</span></label>
                        <div className="flex gap-2">
                          <select
                            value={articleForm.category || ''}
                            onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                            className="text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50 flex-grow"
                          >
                            <option value="">-- Dropdown Selector --</option>
                            {articleIndices.categories.map((c, i) => (
                              <option key={i} value={c}>{c}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Or type manual..."
                            value={articleForm.category || ''}
                            onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                            className="w-1/2 text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Publication Date <span className="text-red-400">*</span></label>
                        <input
                          type="date"
                          required
                          value={articleForm.date || ''}
                          onChange={(e) => setArticleForm({ ...articleForm, date: e.target.value })}
                          className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Tags (Comma separated)</label>
                      <TagsInput
                        tags={articleForm.tags || []}
                        onChange={(tags) => setArticleForm({ ...articleForm, tags: tags })}
                        placeholder="Type tags (e.g., Clinical trial, Pharmaceutics) and press comma..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 font-bold">Short Description Summary <span className="text-red-400">*</span></label>
                      <textarea
                        rows={2}
                        required
                        placeholder="Provide a brief introductory summary..."
                        value={articleForm.summary || ''}
                        onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 font-bold">Full Content <span className="text-red-400">*</span></label>
                      <RichTextEditor
                        value={articleForm.content || ''}
                        onChange={(val) => setArticleForm({ ...articleForm, content: val })}
                        placeholder="Draft the complete scientific article body here..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <PdfUploadOrLink
                        value={articleForm.pdfUrl || ''}
                        onChange={(val) => setArticleForm({ ...articleForm, pdfUrl: val })}
                        fileName={articlePdfName}
                        onFileNameChange={setArticlePdfName}
                      />
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-emerald-450 from-emerald-400 to-teal-400 hover:opacity-95 text-slate-950 text-xs font-bold rounded-lg shadow cursor-pointer"
                    >
                      Publish and Save Column
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsAddingNew(false); setEditingItemId(null); }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {articles.map((a) => (
                    <div key={a.id} className="p-4 bg-slate-900/35 rounded-xl border border-white/5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded">
                            {a.category}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">{a.date}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-2 font-serif">{a.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">{a.summary}</p>
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        <button
                          onClick={() => handleStartEditArticle(a)}
                          className="p-2 rounded bg-slate-800 hover:bg-emerald-500/10 hover:text-emerald-400 text-slate-400 transition-all cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {deleteConfirmId === a.id ? (
                          <div className="flex items-center space-x-1 animate-fadeIn shrink-0">
                            <button
                              onClick={() => {
                                handleDeleteArticle(a.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(a.id)}
                            className="p-2 rounded bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-all cursor-pointer"
                            title="Delete article"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ================= ARTICLES SEARCH INDEX MANAGER ================= */}
              {!isAddingNew && !editingItemId && (
                <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-bold">EDITORIAL STANDARDS</span>
                    <h3 className="text-sm font-bold text-white font-serif">Articles Index and Category Registrar</h3>
                    <p className="text-xs text-slate-400 mt-1">Manage categories and core keywords that help visitors search scientific insights and columns.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/40 p-5 rounded-2xl border border-white/5">
                    {/* Categories segment */}
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-2">
                        <h4 className="text-xs font-bold text-white tracking-wide uppercase">Editorial Categories</h4>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add new article category..."
                          value={newArticleCat}
                          onChange={(e) => setNewArticleCat(e.target.value)}
                          className="flex-grow text-xs bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-emerald-500/50"
                        />
                        <button
                          type="button"
                          onClick={handleAddArticleCat}
                          className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {articleIndices.categories.map((cat, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg border border-white/5">
                            {editingArticleIndex?.type === 'category' && editingArticleIndex.index === idx ? (
                              <div className="flex items-center gap-1.5 w-full">
                                <input
                                  type="text"
                                  value={editingArticleIndex.value}
                                  onChange={(e) => setEditingArticleIndex({ ...editingArticleIndex, value: e.target.value })}
                                  className="w-full text-xs bg-slate-950 border border-emerald-500/40 rounded px-2 py-1 text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={handleSaveEditArticleIndex}
                                  className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded"
                                >
                                  <Check className="h-4.5 w-4.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingArticleIndex(null)}
                                  className="p-1 text-slate-400 hover:bg-slate-800 rounded"
                                >
                                  <X className="h-4.5 w-4.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="text-xs text-slate-300">{cat}</span>
                                <div className="flex items-center space-x-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingArticleIndex({ type: 'category', index: idx, value: cat })}
                                    className="p-1 hover:text-emerald-400 text-emerald-400 hover:bg-slate-800 rounded transition-colors"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteArticleIndex('category', idx)}
                                    className="p-1 hover:text-red-400 text-slate-450 hover:bg-slate-800 rounded transition-colors"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Keywords segment */}
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-2">
                        <h4 className="text-xs font-bold text-white tracking-wide uppercase">Article Keywords / Tags</h4>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add new keyword..."
                          value={newArticleKeyword}
                          onChange={(e) => setNewArticleKeyword(e.target.value)}
                          className="flex-grow text-xs bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-emerald-500/50"
                        />
                        <button
                          type="button"
                          onClick={handleAddArticleKeyword}
                          className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {articleIndices.keywords.map((kw, idx) => (
                          <div key={idx} className="flex items-center gap-1 px-2.5 py-1 bg-slate-900/60 hover:bg-slate-900 duration-150 rounded-full border border-white/5 text-[11px] text-slate-300">
                            {editingArticleIndex?.type === 'keyword' && editingArticleIndex.index === idx ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={editingArticleIndex.value}
                                  onChange={(e) => setEditingArticleIndex({ ...editingArticleIndex, value: e.target.value })}
                                  className="w-24 text-[10.5px] bg-slate-950 border border-emerald-500/40 rounded px-1 py-0.5 text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={handleSaveEditArticleIndex}
                                  className="text-emerald-400 hover:text-white"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span>{kw}</span>
                                <button
                                  type="button"
                                  onClick={() => setEditingArticleIndex({ type: 'keyword', index: idx, value: kw })}
                                  className="hover:text-emerald-400 text-emerald-450 hover:bg-slate-800 rounded p-0.5"
                                >
                                  <Edit2 className="h-2 w-2" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticleIndex('keyword', idx)}
                                  className="hover:text-red-400 text-slate-400 hover:bg-slate-800 rounded p-0.5"
                                >
                                  ×
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 5: SCHOLARLY PUBLICATIONS CRUD ================= */}
          {activeTab === 'publications' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">CITATIONS REFERENCE</span>
                  <h2 className="text-xl font-bold text-white font-serif">Academic Publications index Records</h2>
                </div>
                {!isAddingNew && !editingItemId && (
                  <button
                    onClick={handleStartAddPublication}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-purple-500/15 border border-purple-500/20 text-purple-400 hover:text-white hover:bg-purple-500 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>File Index Record</span>
                  </button>
                )}
              </div>

              {(isAddingNew || editingItemId) ? (
                <form onSubmit={handleSavePublication} className="space-y-4 bg-slate-900/40 p-5 rounded-2xl border border-white/5 animate-fadeIn">
                  <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">
                    {isAddingNew ? "File Scholarly Index Entry" : "Rewrite Publication details"}
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Title <span className="text-red-400">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="Enter the comprehensive paper or scholarly title..."
                        value={publicationForm.title || ''}
                        onChange={(e) => setPublicationForm({ ...publicationForm, title: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white font-semibold outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Category / Type <span className="text-red-400">*</span></label>
                        <div className="flex gap-2">
                          <select
                            value={publicationForm.category || ''}
                            onChange={(e) => setPublicationForm({ ...publicationForm, category: e.target.value })}
                            className="text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50 flex-grow animate-none"
                          >
                            <option value="">-- Choose Category --</option>
                            <option value="Journal Paper">Journal Paper</option>
                            <option value="Book Chapter">Book Chapter</option>
                            <option value="Review Article">Review Article</option>
                            <option value="Patent">Patent</option>
                            <option value="Neuropharmacology">Neuropharmacology</option>
                            <option value="Toxicology">Toxicology</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Or type manual category..."
                            value={publicationForm.category || ''}
                            onChange={(e) => setPublicationForm({ ...publicationForm, category: e.target.value })}
                            className="w-1/2 text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Publication Date <span className="text-red-400">*</span></label>
                        <input
                          type="date"
                          required
                          value={publicationForm.date || ''}
                          onChange={(e) => setPublicationForm({ ...publicationForm, date: e.target.value })}
                          className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">DOI Number and Link</label>
                      <input
                        type="text"
                        placeholder="Enter DOI number (e.g., 10.1016/j.jep.2024) or direct DOI URL..."
                        value={publicationForm.doi || ''}
                        onChange={(e) => setPublicationForm({ ...publicationForm, doi: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white font-mono outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Co-authors Signature & Credit <span className="text-red-400">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Chouhan, A. S., Sharma, R. K., Kumar, D. (Or upload signed document below)"
                        value={publicationForm.coAuthors || ''}
                        onChange={(e) => setPublicationForm({ ...publicationForm, coAuthors: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-sky-500/50"
                      />
                      {/* Integrated signature or signed credit file drop slot */}
                      <div className="mt-2 text-[10.5px] text-slate-500 bg-white/5 p-2 rounded-lg border border-white/5 flex items-center justify-between">
                        <span>Attach signed authorization / signature references:</span>
                        <input
                          type="file"
                          id="signature-file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              const name = e.target.files[0].name;
                              setPublicationForm(prev => ({ ...prev, coAuthors: `${prev.coAuthors || ''} [Attached Signature File: ${name}]`.trim() }));
                            }
                          }}
                        />
                        <label htmlFor="signature-file" className="cursor-pointer text-sky-400 hover:text-white transition-colors uppercase font-mono text-[9px] font-bold">
                          [Browse Local File]
                        </label>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Abstract Summary <span className="text-red-400">*</span></label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Draft the summary abstract of the scholarly publication..."
                        value={publicationForm.abstract || ''}
                        onChange={(e) => setPublicationForm({ ...publicationForm, abstract: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-sky-500/50 leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-purple-400 to-indigo-400 hover:opacity-95 text-slate-950 text-xs font-bold rounded-lg shadow cursor-pointer"
                    >
                      Synchronize Reference Record
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsAddingNew(false); setEditingItemId(null); }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {publications.map((p) => (
                    <div key={p.id} className="p-4 bg-slate-900/35 rounded-xl border border-white/5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[9px] font-mono font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded">
                            {p.type}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">Year: {p.year}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-2 font-serif">{p.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">{p.authors} — <span className="italic">{p.journal}</span></p>
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        <button
                          onClick={() => handleStartEditPublication(p)}
                          className="p-2 rounded bg-slate-800 hover:bg-purple-500/10 hover:text-purple-400 text-slate-400 transition-all cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {deleteConfirmId === p.id ? (
                          <div className="flex items-center space-x-1 animate-fadeIn shrink-0">
                            <button
                              onClick={() => {
                                handleDeletePublication(p.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(p.id)}
                            className="p-2 rounded bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-all cursor-pointer"
                            title="Delete publication"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 6: LECTURE FILE NOTES CRUD ================= */}
          {activeTab === 'notes' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">COURSE RESOURCES</span>
                  <h2 className="text-xl font-bold text-white font-serif">Manage Classroom Notes & Lecture Guides</h2>
                </div>
                {!isAddingNew && !editingItemId && (
                  <button
                    onClick={handleStartAddNote}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/20 text-rose-400 hover:text-white hover:bg-rose-500 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Register New File Reference</span>
                  </button>
                )}
              </div>

              {(isAddingNew || editingItemId) ? (
                <form onSubmit={handleSaveNote} className="space-y-4 bg-slate-900/40 p-5 rounded-2xl border border-white/5 animate-fadeIn">
                  <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">
                    {isAddingNew ? "Register New Study Resource" : "Rewrite Note details"}
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Class Resource Title <span className="text-red-400">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="Enter the title of the lecture guide or study sheet..."
                        value={noteForm.title || ''}
                        onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white font-semibold outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Course Name <span className="text-red-400">*</span></label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Advanced Pharmacokinetics"
                          value={noteForm.course || ''}
                          onChange={(e) => setNoteForm({ ...noteForm, course: e.target.value })}
                          className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Resource Category <span className="text-red-400">*</span></label>
                        <div className="flex gap-2">
                          <select
                            value={noteForm.type || 'Lecture Guide'}
                            onChange={(e) => setNoteForm({ ...noteForm, type: e.target.value as any })}
                            className="text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50 flex-grow"
                          >
                            <option value="Lecture Guide">Lecture Guide</option>
                            <option value="Study Sheet">Study Sheet</option>
                            <option value="Laboratory Manual">Laboratory Manual</option>
                            <option value="Case Study">Case Study</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Other category..."
                            value={noteForm.type || ''}
                            onChange={(e) => setNoteForm({ ...noteForm, type: e.target.value as any })}
                            className="w-1/3 text-xs bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-sky-500/50"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Tags (Comma separated) <span className="text-red-400">*</span></label>
                      <TagsInput
                        tags={noteForm.topics || []}
                        onChange={(tags) => setNoteForm({ ...noteForm, topics: tags })}
                        placeholder="Type tags (e.g. Toxicology, Dosage, Assays) and press comma..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Short Description Summary <span className="text-red-400">*</span></label>
                      <textarea
                        rows={2}
                        required
                        placeholder="Provide a high-level summary description of this student file..."
                        value={noteForm.description || ''}
                        onChange={(e) => setNoteForm({ ...noteForm, description: e.target.value })}
                        className="w-full text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <PdfUploadOrLink
                        value={noteForm.pdfUrl || ''}
                        onChange={(val) => setNoteForm({ ...noteForm, pdfUrl: val })}
                        fileName={notePdfName}
                        onFileNameChange={setNotePdfName}
                      />
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-rose-400 to-pink-400 hover:opacity-95 text-slate-950 text-xs font-bold rounded-lg shadow cursor-pointer"
                    >
                      Launch File Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsAddingNew(false); setEditingItemId(null); }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {notes.map((n) => (
                    <div key={n.id} className="p-4 bg-slate-900/35 rounded-xl border border-white/5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[9px] font-mono font-bold bg-rose-500/10 text-rose-300 border border-rose-500/20 px-2 py-0.5 rounded">
                            {n.type}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">Code: {n.courseCode}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-2 font-serif">{n.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">Course: {n.course} — size {n.fileSize}</p>
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        <button
                          onClick={() => handleStartEditNote(n)}
                          className="p-2 rounded bg-slate-800 hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 transition-all cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {deleteConfirmId === n.id ? (
                          <div className="flex items-center space-x-1 animate-fadeIn shrink-0">
                            <button
                              onClick={() => {
                                handleDeleteNote(n.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(n.id)}
                            className="p-2 rounded bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-all cursor-pointer"
                            title="Delete note"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ================= NOTES SEARCH INDEX MANAGER ================= */}
              {!isAddingNew && !editingItemId && (
                <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-rose-450 uppercase font-bold text-rose-400 font-bold">ACADEMIC SUGGESTIONS</span>
                    <h3 className="text-sm font-bold text-white font-serif">Classroom Notes Search Bar Index & Tags</h3>
                    <p className="text-xs text-slate-400 mt-1 font-sans">Manage classroom material resource categories (types) and lecture topics index tags.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/40 p-5 rounded-2xl border border-white/5">
                    {/* Types segment */}
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-2">
                        <h4 className="text-xs font-bold text-white tracking-wide uppercase">Resource Categories (Types)</h4>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add new resource type option..."
                          value={newNoteType}
                          onChange={(e) => setNewNoteType(e.target.value)}
                          className="flex-grow text-xs bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-rose-500/50"
                        />
                        <button
                          type="button"
                          onClick={handleAddNoteType}
                          className="px-3 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {noteIndices.types.map((tp, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg border border-white/5">
                            {editingNoteIndex?.type === 'type' && editingNoteIndex.index === idx ? (
                              <div className="flex items-center gap-1.5 w-full">
                                <input
                                  type="text"
                                  value={editingNoteIndex.value}
                                  onChange={(e) => setEditingNoteIndex({ ...editingNoteIndex, value: e.target.value })}
                                  className="w-full text-xs bg-slate-950 border border-rose-500/40 rounded px-2 py-1 text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={handleSaveEditNoteIndex}
                                  className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded"
                                >
                                  <Check className="h-4.5 w-4.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingNoteIndex(null)}
                                  className="p-1 text-slate-400 hover:bg-slate-800 rounded"
                                >
                                  <X className="h-4.5 w-4.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="text-xs text-slate-300">{tp}</span>
                                <div className="flex items-center space-x-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingNoteIndex({ type: 'type', index: idx, value: tp })}
                                    className="p-1 hover:text-rose-400 text-rose-450 hover:bg-slate-800 rounded transition-colors"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteNoteIndex('type', idx)}
                                    className="p-1 hover:text-red-400 text-rose-455 hover:bg-slate-800 rounded transition-colors"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tags / Topics segment */}
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-2">
                        <h4 className="text-xs font-bold text-white tracking-wide uppercase">Core Topics Tag Index</h4>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add new topic tag..."
                          value={newNoteTag}
                          onChange={(e) => setNewNoteTag(e.target.value)}
                          className="flex-grow text-xs bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-rose-500/50"
                        />
                        <button
                          type="button"
                          onClick={handleAddNoteTag}
                          className="px-3 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {noteIndices.tags.map((tg, idx) => (
                          <div key={idx} className="flex items-center gap-1 px-2.5 py-1 bg-slate-900/60 hover:bg-slate-900 duration-150 rounded-full border border-white/5 text-[11px] text-slate-300">
                            {editingNoteIndex?.type === 'tag' && editingNoteIndex.index === idx ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={editingNoteIndex.value}
                                  onChange={(e) => setEditingNoteIndex({ ...editingNoteIndex, value: e.target.value })}
                                  className="w-24 text-[10.5px] bg-slate-950 border border-rose-500/40 rounded px-1 py-0.5 text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={handleSaveEditNoteIndex}
                                  className="text-emerald-400 hover:text-white"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span>{tg}</span>
                                <button
                                  type="button"
                                  onClick={() => setEditingNoteIndex({ type: 'tag', index: idx, value: tg })}
                                  className="hover:text-rose-400 text-rose-455 hover:bg-slate-800 rounded p-0.5"
                                >
                                  <Edit2 className="h-2 w-2" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteNoteIndex('tag', idx)}
                                  className="hover:text-red-400 text-slate-400 hover:bg-slate-800 rounded p-0.5"
                                >
                                  ×
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 7: CONTACT MESSAGES / CORRESPONDENCE INBOX ================= */}
          {activeTab === 'inbox' && (
            <div className="space-y-6 animate-fadeIn font-sans">
              
              {/* Header section with dual tab controllers */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-4 gap-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">COMMUNICATIONS DESK</span>
                  <h2 className="text-xl font-bold text-white font-serif">Correspondence & Secure Outreach</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Review incoming inquiries from the public Contact portal and dispatch encrypted, rich-text responses.
                  </p>
                </div>
                
                {/* Secondary navigation for Inbound vs Outbound tracking */}
                <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-white/5 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setReplyFormOpen(false);
                      setEditingHistoryId(null);
                    }}
                    className={`px-3 py-1.5 rounded-md text-[11px] font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${!replyFormOpen ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                  >
                    <MessageSquare className="h-3 w-3" />
                    <span>Inbound Inbox ({messages.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplyFormOpen(true);
                    }}
                    className={`px-3 py-1.5 rounded-md text-[11px] font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${replyFormOpen ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                  >
                    <Clock className="h-3 w-3" />
                    <span>Outbound Replies Archive ({replyHistory.length})</span>
                  </button>
                </div>
              </div>

              {/* Layout depending on Toggle Option (replyFormOpen acts here as view selector for reply archive vs inbound review) */}
              {!replyFormOpen ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Messages list - LEFT COLUMN */}
                  <div className="lg:col-span-12 xl:col-span-5 space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Unresolved inquiries ({incomingUnreadCount})</span>
                      {messages.length > 0 && (
                        <span className="text-[9px] text-slate-500 font-mono">Click to read & reply</span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-1 gap-3 max-h-[500px] overflow-y-auto pr-1">
                      {messages.length > 0 ? (
                        messages.map((msg) => (
                          <div
                            key={msg.id}
                            onClick={() => {
                              setSelectedMessageId(msg.id);
                              setReplySubject(`Re: Response regarding JNVU Pharmacology inquiry on "${msg.subject || 'Research'}"`);
                              setReplyText('');
                              setReplyErrorMsg(null);
                            }}
                            className={`p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer relative group ${
                              selectedMessageId === msg.id 
                                ? 'bg-sky-500/10 border-sky-500/40 shadow-sm shadow-sky-500/5' 
                                : 'bg-slate-900/60 border-white/5 hover:border-white/10 hover:bg-slate-900'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-xs font-bold text-white tracking-tight truncate max-w-[150px]">{msg.name}</span>
                              <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                                msg.replied 
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                  : 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse'
                              }`}>
                                {msg.replied ? 'REPLIED' : 'UNREAD'}
                              </span>
                            </div>
                            
                            <span className="block text-[9px] text-slate-500 mt-1 uppercase font-mono tracking-wider truncate">
                              {msg.subject === 'collaboration' && '🤝 Research Collaboration'}
                              {msg.subject === 'mentoring' && '🎓 Mentorship Seeking'}
                              {msg.subject === 'slides' && '📝 Lecture Resource Code'}
                              {msg.subject === 'review' && '🔬 Peer Review Request'}
                              {msg.subject === 'general' && '✉️ General Inquiry'}
                              {!['collaboration', 'mentoring', 'slides', 'review', 'general'].includes(msg.subject) && `💬 ${msg.subject}`}
                            </span>
                            
                            <p className="text-xs text-slate-400 leading-relaxed truncate mt-2 font-sans">{msg.message}</p>
                            
                            <div className="flex justify-between items-center mt-3 pt-2 border-t border-white/5 text-[9px] font-mono text-slate-500">
                              <div className="flex items-center gap-1.5">
                                <span>ID: {msg.id}</span>
                                <span>•</span>
                                <span>{msg.date || 'Lately'}</span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedMessageId(msg.id);
                                  setReplySubject(`Re: Response regarding JNVU Pharmacology inquiry on "${msg.subject || 'Research'}"`);
                                  setReplyText('');
                                  setReplyErrorMsg(null);
                                }}
                                className="flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 hover:bg-sky-500 hover:text-slate-950 transition-all font-mono font-bold text-[9px] cursor-pointer"
                              >
                                <Send className="h-2 w-2" />
                                <span>Reply</span>
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="md:col-span-2 p-10 text-center bg-slate-950/30 border border-dashed border-white/5 rounded-xl space-y-2">
                          <MessageSquare className="h-6 w-6 mx-auto text-slate-600" />
                          <p className="text-xs text-slate-500">Your secure inbound inquiry box is empty.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Message Thread Reader & Interactive Reply Form - RIGHT COLUMN */}
                  <div className="lg:col-span-12 xl:col-span-7 space-y-4">
                    {selectedMessageId ? (
                      (() => {
                        const msg = messages.find(m => m.id === selectedMessageId);
                        if (!msg) return null;

                        return (
                          <div className="bg-slate-900/40 rounded-xl p-5 border border-white/5 space-y-5 animate-fadeIn">
                            
                            {/* Message Heading Meta */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/5 gap-3">
                              <div className="space-y-1">
                                <span className="text-[10px] bg-sky-500/15 text-sky-400 px-2 py-0.5 rounded font-mono font-semibold tracking-wider">
                                  RECEIPT ID: {msg.id}
                                </span>
                                <h3 className="text-base font-bold text-white font-serif tracking-tight mt-1">{msg.name}</h3>
                                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                  <span className="font-mono">Sender Email:</span>
                                  <a href={`mailto:${msg.email}`} className="text-sky-400 hover:underline font-mono">{msg.email}</a>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 self-start sm:self-auto">
                                <span className="text-[10px] text-slate-500 font-mono">{msg.date}</span>
                                {deleteConfirmId === msg.id ? (
                                  <div className="flex items-center gap-1 animate-fadeIn bg-rose-500/5 px-2 py-1 rounded border border-rose-500/10">
                                    <span className="text-[9px] text-rose-300 font-mono">Purge?</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleDeleteMessage(msg.id);
                                        setDeleteConfirmId(null);
                                      }}
                                      className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-rose-600 hover:bg-rose-700 text-white transition-all cursor-pointer"
                                    >
                                      Yes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-slate-800 hover:bg-slate-755 text-slate-300 transition-all cursor-pointer"
                                    >
                                      No
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(msg.id)}
                                    className="text-rose-450 hover:text-rose-350 p-1.5 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 rounded transition-all cursor-pointer"
                                    title="Delete this message"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Inquiry Message content cards */}
                            <div className="space-y-2">
                              <span className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Inbound Message Body:</span>
                              <div className="bg-slate-950 p-4 rounded-xl border border-white/5 relative">
                                <p className="text-xs text-slate-350 leading-relaxed font-normal whitespace-pre-wrap font-sans">{msg.message}</p>
                              </div>
                            </div>

                            {/* Previous Responses Sent details if exists */}
                            {msg.replies && msg.replies.length > 0 && (
                              <div className="space-y-2.5">
                                <span className="block text-[10px] font-bold text-emerald-400 font-mono uppercase tracking-wider">Response dispatch log ({msg.replies.length}):</span>
                                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                                  {msg.replies.map((rep: any, idx: number) => (
                                    <div key={idx} className="bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10 text-xs text-slate-300 space-y-1.5">
                                      <div className="flex justify-between items-center border-b border-white/5 pb-1">
                                        <span className="text-[10px] font-bold text-white font-serif truncate max-w-[200px]">Subject: {rep.replySubject || 'No Subject'}</span>
                                        <span className="text-[9px] text-slate-500 font-mono shrink-0">{new Date(rep.replyDate).toLocaleString()}</span>
                                      </div>
                                      <div 
                                        className="text-[11px] leading-relaxed text-slate-400 font-sans whitespace-pre-wrap"
                                        dangerouslySetInnerHTML={{ __html: rep.replyText }} 
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Interactive Reply/Feedback Form */}
                            <div className="border-t border-white/5 pt-4 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="text-xs font-mono font-bold text-white tracking-wider flex items-center gap-1">
                                  <Send className="h-3 w-3 text-sky-400" />
                                  <span>Draft Response Reply Message</span>
                                </h4>
                                <span className="text-[9px] text-slate-500 font-mono">Rich Layout Support</span>
                              </div>

                              <form onSubmit={handleSendMessageReply} className="space-y-3.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                  
                                  {/* Recipient Email Info (Prefilled lock) */}
                                  <div className="space-y-1">
                                    <label className="text-[9px] font-bold text-slate-400 block font-mono">SMTP Recipient *</label>
                                    <input
                                      type="text"
                                      readOnly
                                      value={msg.email}
                                      className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-slate-400 font-mono outline-none cursor-not-allowed"
                                    />
                                  </div>

                                  {/* Subject Editable */}
                                  <div className="space-y-1">
                                    <label className="text-[9px] font-bold text-slate-400 block font-mono">Subject Line *</label>
                                    <input
                                      type="text"
                                      required
                                      value={replySubject}
                                      onChange={(e) => setReplySubject(e.target.value)}
                                      placeholder="Re: Inquiries proposal"
                                      className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none focus:border-sky-500/50"
                                    />
                                  </div>
                                </div>

                                {/* Rich Text Options Toolbar bar */}
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <label className="text-[9px] font-bold text-slate-400 block font-mono">Message Contents (HTML Supported) *</label>
                                    
                                    {/* Action items toolbar buttons */}
                                    <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded border border-white/5 text-[10px]">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const textarea = document.getElementById('reply-textarea') as HTMLTextAreaElement;
                                          if (!textarea) return;
                                          const start = textarea.selectionStart;
                                          const end = textarea.selectionEnd;
                                          const selected = replyText.substring(start, end);
                                          const inserted = `<b>${selected || 'bold text'}</b>`;
                                          setReplyText(prev => prev.substring(0, start) + inserted + prev.substring(end));
                                        }}
                                        title="Make selected text Bold"
                                        className="p-1 px-1.5 hover:bg-white/10 hover:text-white text-slate-400 rounded font-bold cursor-pointer"
                                      >
                                        B
                                      </button>
                                      <span className="text-slate-700 text-[8px]">|</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const textarea = document.getElementById('reply-textarea') as HTMLTextAreaElement;
                                          if (!textarea) return;
                                          const start = textarea.selectionStart;
                                          const end = textarea.selectionEnd;
                                          const selected = replyText.substring(start, end);
                                          const inserted = `<i>${selected || 'italic text'}</i>`;
                                          setReplyText(prev => prev.substring(0, start) + inserted + prev.substring(end));
                                        }}
                                        title="Make selected text Italic"
                                        className="p-1 px-1.5 hover:bg-white/10 hover:text-white text-slate-400 rounded italic cursor-pointer"
                                      >
                                        I
                                      </button>
                                      <span className="text-slate-700 text-[8px]">|</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const textarea = document.getElementById('reply-textarea') as HTMLTextAreaElement;
                                          if (!textarea) return;
                                          const start = textarea.selectionStart;
                                          const end = textarea.selectionEnd;
                                          const selected = replyText.substring(start, end);
                                          const inserted = `<u>${selected || 'underlined text'}</u>`;
                                          setReplyText(prev => prev.substring(0, start) + inserted + prev.substring(end));
                                        }}
                                        title="Underline selected text"
                                        className="p-1 px-1.5 hover:bg-white/10 hover:text-white text-slate-400 rounded underline cursor-pointer"
                                      >
                                        U
                                      </button>
                                      <span className="text-slate-700 text-[8px]">|</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const textarea = document.getElementById('reply-textarea') as HTMLTextAreaElement;
                                          if (!textarea) return;
                                          const start = textarea.selectionStart;
                                          const end = textarea.selectionEnd;
                                          const selected = replyText.substring(start, end);
                                          const inserted = `<ul>\n  <li>${selected || 'List item 1'}</li>\n  <li>List item 2</li>\n</ul>`;
                                          setReplyText(prev => prev.substring(0, start) + inserted + prev.substring(end));
                                        }}
                                        title="Insert Bullet List"
                                        className="p-1 px-1.5 hover:bg-white/10 hover:text-white text-slate-400 rounded cursor-pointer"
                                      >
                                        • List
                                      </button>
                                      <span className="text-slate-700 text-[8px]">|</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const textarea = document.getElementById('reply-textarea') as HTMLTextAreaElement;
                                          if (!textarea) return;
                                          const start = textarea.selectionStart;
                                          const end = textarea.selectionEnd;
                                          const selected = replyText.substring(start, end);
                                          const inserted = `<blockquote style="border-left:2px solid #38bdf8; padding-left: 8px; color: #94a3b8;">${selected || 'quoted text'}</blockquote>`;
                                          setReplyText(prev => prev.substring(0, start) + inserted + prev.substring(end));
                                        }}
                                        title="Insert Quote Block"
                                        className="p-1 px-1.5 hover:bg-white/10 hover:text-white text-slate-400 rounded font-serif cursor-pointer"
                                      >
                                        &rdquo; Quote
                                      </button>
                                    </div>
                                  </div>

                                  <textarea
                                    id="reply-textarea"
                                    rows={5}
                                    required
                                    placeholder="Thank you for your feedback... We are pleased to report that..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 resize-y font-mono"
                                  />
                                </div>

                                {/* Live dynamic formatted Email Preview panel */}
                                {replyText.trim() && (
                                  <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1.5">
                                    <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                                      <span>🖥️ LIVE DISPATCH PREVIEW</span>
                                      <span>HTML Parsed Output</span>
                                    </div>
                                    <div 
                                      className="text-[11px] leading-relaxed text-slate-350 p-2.5 rounded bg-slate-950 font-sans border border-slate-900 overflow-x-auto select-none"
                                      dangerouslySetInnerHTML={{ __html: replyText }}
                                    />
                                  </div>
                                )}

                                {/* Error log channel */}
                                {replyErrorMsg && (
                                  <div className="text-rose-400 text-xs px-3 py-2 bg-rose-500/5 border border-rose-500/10 rounded-lg font-mono">
                                    ⚠️ Dispatch Error: {replyErrorMsg}
                                  </div>
                                )}

                                {/* Form triggering buttons */}
                                <div className="flex justify-end pt-2">
                                  <button
                                    type="submit"
                                    disabled={replyIsSending || !replyText.trim()}
                                    className={`flex items-center space-x-2 px-5 h-10 rounded-lg text-xs font-bold transition-all ${
                                      replyIsSending 
                                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                        : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-md shadow-sky-500/10 active:scale-95 cursor-pointer'
                                    }`}
                                  >
                                    {replyIsSending ? (
                                      <>
                                        <div className="h-3 w-3 rounded-full border border-slate-500 border-t-sky-400 animate-spin mr-1"></div>
                                        <span>SMTP Dispatched Sending...</span>
                                      </>
                                    ) : (
                                      <>
                                        <Send className="h-3.5 w-3.5" />
                                        <span>Dispatch Encrypted Reply</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </form>
                            </div>

                          </div>
                        );
                      })()
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center p-12 bg-slate-900/10 border border-white/5 rounded-xl min-h-[350px]">
                        <MessageSquare className="h-8 w-8 mb-3 text-slate-600" />
                        <h4 className="text-sm font-serif text-slate-300">Correspondence Viewer Area</h4>
                        <p className="text-[11px] text-slate-500 max-w-sm mt-1 leading-relaxed">
                          No conversation active. Select a citizen inquiry from the list on the left to verify credentials, investigate context, and reply with custom rich layout controls.
                        </p>
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                
                /* Outbound Sent Replies Archive section - TAB MODE HISTORY TRACKING */
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="text-sm font-bold text-white font-serif">Dispatched Outreach Logging Archive</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">Edit or purge secure response transaction logs from this directory.</p>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 font-bold">
                      {replyHistory.length} Total Logs
                    </span>
                  </div>

                  <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-1">
                    {replyHistory.length > 0 ? (
                      replyHistory.map((historyItem) => {
                        const isEditingThis = editingHistoryId === historyItem.id;
                        
                        return (
                          <div 
                            key={historyItem.id} 
                            className={`p-4 rounded-xl border transition-all text-xs space-y-3 ${
                              isEditingThis 
                                ? 'bg-sky-500/5 border-sky-500/30' 
                                : 'bg-slate-900/40 border-white/5'
                            }`}
                          >
                            
                            {/* History Header section */}
                            {isEditingThis ? (
                              <div className="space-y-3.5">
                                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                  <span className="text-[10px] font-bold text-sky-400 font-mono">✏️ EDIT CORRESPONDENCE DISPATCH LOG</span>
                                  <span className="text-[10px] font-mono text-slate-500">ID: {historyItem.id}</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[9px] font-bold text-slate-400 block font-mono">Recipient Email</label>
                                    <input
                                      type="text"
                                      value={editHistoryRecipient}
                                      onChange={(e) => setEditHistoryRecipient(e.target.value)}
                                      className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white font-mono outline-none"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[9px] font-bold text-slate-400 block font-mono">Subject Line</label>
                                    <input
                                      type="text"
                                      value={editHistorySubject}
                                      onChange={(e) => setEditHistorySubject(e.target.value)}
                                      className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[9px] font-bold text-slate-400 block font-mono">Response Body (HTML Supported)</label>
                                  <textarea
                                    rows={5}
                                    value={editHistoryBody}
                                    onChange={(e) => setEditHistoryBody(e.target.value)}
                                    className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white font-mono outline-none resize-y"
                                  />
                                </div>

                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingHistoryId(null)}
                                    className="px-3 py-1.5 rounded bg-slate-950 hover:bg-slate-900 text-slate-400 text-[10px] uppercase font-mono tracking-wider transition-colors cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleEditReplyHistory(historyItem.id, editHistorySubject, editHistoryBody)}
                                    className="px-3.5 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[10px] uppercase font-mono tracking-wider transition-colors cursor-pointer"
                                  >
                                    Save Updates
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-white/5 gap-2">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-[10px] text-slate-500">To:</span>
                                      <span className="font-bold text-sky-400 font-mono">{historyItem.recipient}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-[10px] text-slate-500">Subject:</span>
                                      <span className="font-semibold text-white">{historyItem.subject}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 self-end sm:self-auto">
                                    <span className="text-[9px] text-slate-500 font-mono flex items-center gap-1 shrink-0">
                                      <Clock className="h-3 w-3 text-slate-600" />
                                      {new Date(historyItem.date).toLocaleString()}
                                    </span>

                                    {/* Action items logs buttons */}
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingHistoryId(historyItem.id);
                                          setEditHistoryRecipient(historyItem.recipient);
                                          setEditHistorySubject(historyItem.subject);
                                          setEditHistoryBody(historyItem.body);
                                        }}
                                        className="p-1 px-2 text-[9px] rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 transition-all cursor-pointer inline-flex items-center gap-1"
                                      >
                                        <Edit2 className="h-2.5 w-2.5" /> Edit
                                      </button>
                                      
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (confirm("Are you sure you want to delete this historical reply entry from secure logs?")) {
                                            handleDeleteReplyHistory(historyItem.id);
                                          }
                                        }}
                                        className="p-1 px-2 text-[9px] rounded bg-rose-500/5 hover:bg-rose-500/10 text-rose-350 hover:text-rose-450 border border-rose-500/10 transition-all cursor-pointer inline-flex items-center gap-1"
                                      >
                                        <Trash2 className="h-2.5 w-2.5" /> Delete
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <span className="block text-[8px] font-mono text-slate-500 tracking-wider uppercase">Transmitted Outbound Contents:</span>
                                  <div 
                                    className="bg-slate-950 p-3.5 rounded-lg border border-slate-900 text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-wrap overflow-x-auto"
                                    dangerouslySetInnerHTML={{ __html: historyItem.body }}
                                  />
                                </div>
                              </div>
                            )}

                          </div>
                        );
                      })
                    ) : (
                      <div className="p-12 text-center bg-slate-900/10 border border-dashed border-white/5 rounded-xl space-y-2">
                        <Clock className="h-7 w-7 mx-auto text-slate-600" />
                        <h4 className="text-sm font-serif text-slate-400">Reply History log Empty</h4>
                        <p className="text-[11px] text-slate-500 max-w-sm mx-auto leading-relaxed">
                          No replies have been recorded yet during this session. Send a reply to an inbound inquiry message above to log transaction records.
                        </p>
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>
          )}

          {/* ================= TAB 8: FOOTER CONTROLS ================= */}
          {activeTab === 'footer' && (
            <div className="space-y-6 animate-fadeIn font-sans">
              <div className="space-y-1.5 border-b border-white/5 pb-4">
                <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-bold">SYSTEM MAP CONFIG</span>
                <h2 className="text-xl font-bold text-white font-serif">Configure social Channels & Footer Layout</h2>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 block font-mono">Footer Brand Summary Paragraph</label>
                  <textarea
                    rows={3}
                    value={footerForm.quickBio}
                    onChange={(e) => setFooterForm({ ...footerForm, quickBio: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 block font-mono">Official JNVU Email Address</label>
                    <input
                      type="text"
                      value={footerForm.email || bioForm.email}
                      onChange={(e) => setFooterForm({ ...footerForm, email: e.target.value })}
                      className="w-full rounded-lg bg-slate-900 border border-white/5 p-2.5 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div>
                    <h3 className="text-sm font-bold text-white font-serif">Social Media Channels & Core Connections</h3>
                    <p className="text-[11px] text-slate-500">Configure, add, toggle visibility or perform CRUD on professional and social links that show in the public footer page.</p>
                  </div>

                  {/* List of active social connections with full quick-toggle support */}
                  <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                    {(!footerForm.socialLinks || footerForm.socialLinks.length === 0) ? (
                      <div className="text-center py-6 bg-slate-950/40 rounded-xl border border-dashed border-white/5 text-slate-500 text-xs font-mono">
                        No custom social channels registered. Add your first connection below!
                      </div>
                    ) : (
                      footerForm.socialLinks.map((item: any) => {
                        const hasLink = item.link && item.link.trim() !== '';
                        return (
                          <div 
                            key={item.id} 
                            className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border text-xs gap-3 transition-all ${
                              editingSocialId === item.id 
                                ? 'bg-sky-500/5 border-sky-500/20 shadow shadow-sky-500/5' 
                                : item.checked 
                                  ? 'bg-slate-900/60 border-white/5' 
                                  : 'bg-slate-950/40 border-white/5 opacity-60'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              {/* Icon component preview */}
                              <div className={`p-1.5 rounded-md ${
                                item.checked ? 'bg-white/5 text-sky-400' : 'bg-slate-950 text-slate-500'
                              }`}>
                                <SocialIconPreview name={item.icon} />
                              </div>
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-white">{item.label}</span>
                                  <span className="text-[9px] font-mono text-slate-500 uppercase">({item.icon})</span>
                                </div>
                                <div className="text-[10px] text-slate-400 max-w-[250px] sm:max-w-[400px] truncate font-mono">
                                  {hasLink ? (
                                    <span className="text-slate-450">{item.link}</span>
                                  ) : (
                                    <span className="text-emerald-400 bg-emerald-400/5 px-1.5 py-0.5 rounded border border-emerald-400/10 font-sans tracking-wide">
                                      Icon-Only Presentation (No Link)
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 self-end sm:self-auto">
                              {/* Checkbox toggle controls */}
                              <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={item.checked}
                                  onChange={() => handleToggleSocialChecked(item.id)}
                                  className="rounded border-white/10 bg-slate-950 text-sky-500 focus:ring-sky-500/20 h-3.5 w-3.5 cursor-pointer"
                                />
                                <span className={`text-[11px] font-medium font-mono ${item.checked ? 'text-sky-400' : 'text-slate-500'}`}>
                                  {item.checked ? 'Enabled' : 'Disabled'}
                                </span>
                              </label>

                              {/* CRUD action buttons */}
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditSocial(item)}
                                  className="p-1 px-2 rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 transition-all text-[10px] cursor-pointer"
                                >
                                  <Edit2 className="h-3 w-3 inline mr-1" /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSocial(item.id)}
                                  className="p-1 px-2 rounded bg-rose-500/5 hover:bg-rose-500/10 text-rose-350 hover:text-rose-450 border border-rose-500/10 transition-all text-[10px] cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3 inline mr-1" /> Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add / Edit Channel Form */}
                  <div className="p-4 rounded-xl bg-slate-900/40 border border-white/5 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <span className="text-xs font-mono font-bold text-white tracking-wider">
                        {editingSocialId ? "✏️ Edit Connection Platform details" : "➕ Add New Connection Link / Icon"}
                      </span>
                      {editingSocialId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSocialId(null);
                            setSocialIcon("Linkedin");
                            setSocialLabel("");
                            setSocialLink("");
                            setSocialChecked(true);
                          }}
                          className="text-[10px] text-slate-400 hover:text-white font-mono bg-white/5 px-2 py-0.5 rounded transition-colors"
                        >
                          Cancel Editor
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block font-mono">Platform Icon</label>
                        <select
                          value={socialIcon}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSocialIcon(val);
                            // Auto fill label suggestion if it is empty
                            if (!socialLabel.trim() || socialLabel === `${socialIcon} Profile` || socialLabel === `${socialIcon} Channel`) {
                              setSocialLabel(`${val} Profile`);
                            }
                          }}
                          className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none focus:border-sky-500/50"
                        >
                          <option value="Linkedin">LinkedIn</option>
                          <option value="Youtube">YouTube</option>
                          <option value="Presentation">SlideShare (Presentation)</option>
                          <option value="Twitter">Twitter / X</option>
                          <option value="Instagram">Instagram</option>
                          <option value="Facebook">Facebook</option>
                          <option value="Github">GitHub</option>
                          <option value="Mail">Mail / Contact</option>
                          <option value="Globe">Website (Globe)</option>
                          <option value="Award">Accreditation (Award)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block font-mono">Display Title Label</label>
                        <input
                          type="text"
                          value={socialLabel}
                          onChange={(e) => setSocialLabel(e.target.value)}
                          placeholder="e.g., My LinkedIn Profile"
                          className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none focus:border-sky-500/50"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block font-mono">Live Visibility</label>
                        <div className="flex items-center h-10 select-none">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={socialChecked}
                              onChange={(e) => setSocialChecked(e.target.checked)}
                              className="rounded border-white/10 bg-slate-950 text-sky-500 focus:ring-sky-500/20 h-4 w-4 cursor-pointer"
                            />
                            <span className="text-xs text-slate-350">Show on public site</span>
                          </label>
                        </div>
                      </div>

                      <div className="space-y-1 sm:col-span-3">
                        <label className="text-[10px] font-bold text-slate-400 block font-mono">
                          Platform Link / Connection URL (Optional) <span className="text-slate-500 font-sans">(leave blank for Icon-Only mode)</span>
                        </label>
                        <input
                          type="text"
                          value={socialLink}
                          onChange={(e) => setSocialLink(e.target.value)}
                          placeholder="https://... (or empty to show only static icon)"
                          className="w-full text-xs bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none focus:border-sky-500/50 font-mono"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleAddOrUpdateSocial(e as any)}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 hover:bg-opacity-90 font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs transition-all rounded-lg shadow-sm cursor-pointer"
                    >
                      {editingSocialId ? "💾 Update & Save Connection" : "➕ Add Connection Platform"}
                    </button>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-6 flex justify-end">
                  <button
                    onClick={handleSaveFooter}
                    className="flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
                  >
                    <Save className="h-4 w-4" /> Save Footer Navigation channels
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
