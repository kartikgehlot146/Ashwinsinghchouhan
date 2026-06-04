import { createClient } from '@supabase/supabase-js';

// Retrieve environment credentials with robust direct-fallback as provided by user
// @ts-ignore
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || 'https://dhtwezltxtqdkrreusyh.supabase.co').trim();
// Strip trailing rest paths if present
const cleanedUrl = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '');

// @ts-ignore
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_SaDKnLCA2Mx1Z6A8KkrFDw_YEXO4ZB2').trim();

export const supabase = createClient(cleanedUrl, SUPABASE_ANON_KEY);

// Helper state tracking for admin console to display database health
export interface SupabaseStatus {
  connected: boolean;
  tableExists: boolean;
  errorMessage: string | null;
  checked: boolean;
}

export let supabaseConnectionStatus: SupabaseStatus = {
  connected: true,
  tableExists: true,
  errorMessage: null,
  checked: false,
};

// Check if table exists & database is responsive
export async function checkSupabaseConnection(): Promise<SupabaseStatus> {
  try {
    const { error } = await supabase
      .from('website_biographical')
      .select('id')
      .limit(1);

    if (error) {
      if (error.code === 'PGRST116' || error.message?.includes('not found') || error.message?.includes('empty')) {
        supabaseConnectionStatus = {
          connected: true,
          tableExists: true,
          errorMessage: null,
          checked: true,
        };
      } else if (error.code === '42P01') {
        supabaseConnectionStatus = {
          connected: true,
          tableExists: false,
          errorMessage: 'Table "website_biographical" does not yet exist. Please run the SQL schema in your SQL editor.',
          checked: true,
        };
      } else {
        supabaseConnectionStatus = {
          connected: false,
          tableExists: false,
          errorMessage: error.message,
          checked: true,
        };
      }
    } else {
      supabaseConnectionStatus = {
        connected: true,
        tableExists: true,
        errorMessage: null,
        checked: true,
      };
    }
  } catch (err: any) {
    supabaseConnectionStatus = {
      connected: false,
      tableExists: false,
      errorMessage: err?.message || String(err),
      checked: true,
    };
  }
  return supabaseConnectionStatus;
}

export function cleanPdfUrl(url: string | undefined): string {
  if (!url) return '';
  let cleaned = url.trim();
  if (cleaned.includes('localhost:3000/uploads/')) {
    cleaned = cleaned.replace(/^https?:\/\/localhost:3000\/uploads\//, '/uploads/');
  } else if (cleaned.includes('127.0.0.1:3000/uploads/')) {
    cleaned = cleaned.replace(/^https?:\/\/127.0.0.1:3000\/uploads\//, '/uploads/');
  }
  return cleaned;
}

// Low-level fetch wrapper with direct mapping to relational schema
export async function getSupabaseValue<T>(key: string, defaultValue: T): Promise<T> {
  try {
    if (key === 'biographical') {
      const { data, error } = await supabase
        .from('website_biographical')
        .select('*')
        .eq('id', 'biographical')
        .maybeSingle();

      if (error) throw error;
      if (!data) return defaultValue;

      return {
        name: data.name,
        title: data.title,
        institution: data.institution,
        department: data.department,
        location: data.location,
        email: data.email,
        phone: data.phone,
        photoUrl: data.photo_url,
        bioHeadline: data.bio_headline,
        shortBio: data.short_bio,
        detailedBio: data.detailed_bio,
        googleScholar: data.google_scholar,
        researchGate: data.research_gate,
        linkedIn: data.linkedin,
        orcid: data.orcid,
        interests: data.interests,
        education: data.education,
        experience: data.experience,
        awards: data.awards,
        memberships: data.memberships
      } as unknown as T;
    }

        if (key === 'researches') {
      const { data, error } = await supabase
        .from('website_researches')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) return defaultValue;

      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        abstract: item.abstract,
        extendedAbstract: item.extended_abstract,
        status: item.status,
        duration: item.duration,
        funding: item.funding,
        role: item.role,
        keywords: item.keywords,
        category: item.category,
        impactFactor: item.impact_factor,
        pdfUrl: cleanPdfUrl(item.pdf_url),
        createdAt: item.created_at
      })) as unknown as T;
    }

    if (key === 'articles') {
      const { data, error } = await supabase
        .from('website_articles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) return defaultValue;

      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        content: item.content,
        category: item.category,
        readTime: item.read_time,
        date: item.date,
        views: item.views,
        tags: item.tags,
        pdfUrl: cleanPdfUrl(item.pdf_url),
        createdAt: item.created_at
      })) as unknown as T;
    }

    if (key === 'publications') {
      const { data, error } = await supabase
        .from('website_publications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) return defaultValue;

      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        authors: item.authors,
        journal: item.journal,
        year: item.year,
        doi: item.doi,
        volumeLabel: item.volume_label,
        type: item.type,
        citations: item.citations,
        link: item.link,
        abstract: item.abstract,
        category: item.category,
        date: item.date,
        coAuthors: item.co_authors,
        createdAt: item.created_at
      })) as unknown as T;
    }

    if (key === 'notes') {
      const { data, error } = await supabase
        .from('website_notes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) return defaultValue;

      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        course: item.course,
        courseCode: item.course_code,
        type: item.type,
        date: item.date,
        downloads: item.downloads,
        fileSize: item.file_size,
        topics: item.topics,
        description: item.description,
        pdfUrl: cleanPdfUrl(item.pdf_url),
        createdAt: item.created_at
      })) as unknown as T;
    }

    if (key === 'stats') {
      const { data, error } = await supabase
        .from('website_stats')
        .select('*');

      if (error) throw error;
      if (!data || data.length === 0) return defaultValue;

      return data.map((item: any) => ({
        id: item.id,
        label: item.label,
        value: item.value,
        desc: item.desc_text
      })) as unknown as T;
    }

    if (key === 'footer_settings') {
      const { data, error } = await supabase
        .from('website_footer_settings')
        .select('*')
        .eq('id', 'footer_settings')
        .maybeSingle();

      if (error) throw error;
      if (!data) return defaultValue;

      return {
        quickBio: data.quick_bio,
        email: data.email,
        socialLinks: data.social_links
      } as unknown as T;
    }

    if (key === 'contact_messages') {
      const { data, error } = await supabase
        .from('website_contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) return defaultValue;

      return data.map((item: any) => ({
        id: item.id,
        name: item.name,
        email: item.email,
        subject: item.subject,
        message: item.message,
        date: item.date,
        read: item.read,
        replies: item.replies
      })) as unknown as T;
    }

    // Default metadata key-value mapping for smaller tags / indices
    const { data: metaData, error: metaErr } = await supabase
      .from('website_metadata')
      .select('value')
      .eq('key', key)
      .maybeSingle();

    if (metaErr) throw metaErr;
    if (metaData && metaData.value !== null && metaData.value !== undefined) {
      return metaData.value as T;
    }

    return defaultValue;
  } catch (err: any) {
    console.warn(`[Supabase Fetch] Using Fallback state for key "${key}":`, err?.message || err);
    return defaultValue;
  }
}

// Low-level write wrapper mapping back directly to target table
export async function setSupabaseValue<T>(key: string, value: any): Promise<boolean> {
  try {
    if (!value) return false;

    if (key === 'biographical') {
      const toSave = {
        id: 'biographical',
        name: value.name || '',
        title: value.title || '',
        institution: value.institution || '',
        department: value.department || '',
        location: value.location || '',
        email: value.email || '',
        phone: value.phone || '',
        photo_url: value.photoUrl || '',
        bio_headline: value.bioHeadline || '',
        short_bio: value.shortBio || '',
        detailed_bio: value.detailedBio || [],
        google_scholar: value.googleScholar || '',
        research_gate: value.researchGate || '',
        linkedin: value.linkedIn || '',
        orcid: value.orcid || '',
        interests: value.interests || [],
        education: value.education || [],
        experience: value.experience || [],
        awards: value.awards || [],
        memberships: value.memberships || [],
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('website_biographical')
        .upsert(toSave, { onConflict: 'id' });

      if (error) throw error;
      return true;
    }

    if (key === 'researches') {
      // Clean delete existing researches beforehand
      await supabase.from('website_researches').delete().neq('id', 'dummy_id');

      if (Array.isArray(value) && value.length > 0) {
        const rows = value.map((item: any, idx: number) => {
          const defaultCreatedAt = new Date(Date.now() - idx * 1000).toISOString();
          return {
            id: item.id,
            title: item.title || '',
            abstract: item.abstract || '',
            extended_abstract: item.extendedAbstract || '',
            status: item.status || 'Active',
            duration: item.duration || '',
            funding: item.funding || '',
            role: item.role || '',
            keywords: item.keywords || [],
            category: item.category || '',
            impact_factor: item.impactFactor || '',
            pdf_url: item.pdfUrl || '',
            created_at: item.createdAt || defaultCreatedAt,
            updated_at: new Date().toISOString()
          };
        });

        const { error } = await supabase.from('website_researches').insert(rows);
        if (error) throw error;
      }
      return true;
    }

    if (key === 'articles') {
      await supabase.from('website_articles').delete().neq('id', 'dummy_id');

      if (Array.isArray(value) && value.length > 0) {
        const rows = value.map((item: any, idx: number) => {
          const defaultCreatedAt = new Date(Date.now() - idx * 1000).toISOString();
          return {
            id: item.id,
            title: item.title || '',
            summary: item.summary || '',
            content: item.content || '',
            category: item.category || '',
            read_time: item.readTime || '5 min read',
            date: item.date || '',
            views: item.views || 0,
            tags: item.tags || [],
            pdf_url: item.pdfUrl || '',
            created_at: item.createdAt || defaultCreatedAt,
            updated_at: new Date().toISOString()
          };
        });

        const { error } = await supabase.from('website_articles').insert(rows);
        if (error) throw error;
      }
      return true;
    }

    if (key === 'publications') {
      await supabase.from('website_publications').delete().neq('id', 'dummy_id');

      if (Array.isArray(value) && value.length > 0) {
        const rows = value.map((item: any, idx: number) => {
          const defaultCreatedAt = new Date(Date.now() - idx * 1000).toISOString();
          return {
            id: item.id,
            title: item.title || '',
            authors: item.authors || '',
            journal: item.journal || '',
            year: parseInt(item.year) || 2026,
            doi: item.doi || '',
            volume_label: item.volumeLabel || '',
            type: item.type || 'Journal Paper',
            citations: parseInt(item.citations) || 0,
            link: item.link || '',
            abstract: item.abstract || '',
            category: item.category || '',
            date: item.date || '',
            co_authors: item.coAuthors || '',
            created_at: item.createdAt || defaultCreatedAt,
            updated_at: new Date().toISOString()
          };
        });

        const { error } = await supabase.from('website_publications').insert(rows);
        if (error) throw error;
      }
      return true;
    }

    if (key === 'notes') {
      await supabase.from('website_notes').delete().neq('id', 'dummy_id');

      if (Array.isArray(value) && value.length > 0) {
        const rows = value.map((item: any, idx: number) => {
          const defaultCreatedAt = new Date(Date.now() - idx * 1000).toISOString();
          return {
            id: item.id,
            title: item.title || '',
            course: item.course || '',
            course_code: item.courseCode || '',
            type: item.type || 'Lecture Guide',
            date: item.date || '',
            downloads: parseInt(item.downloads) || 0,
            file_size: item.fileSize || '',
            topics: item.topics || [],
            description: item.description || '',
            pdf_url: item.pdfUrl || '',
            created_at: item.createdAt || defaultCreatedAt,
            updated_at: new Date().toISOString()
          };
        });

        const { error } = await supabase.from('website_notes').insert(rows);
        if (error) throw error;
      }
      return true;
    }

    if (key === 'stats') {
      await supabase.from('website_stats').delete().neq('id', 'dummy_id');

      if (Array.isArray(value) && value.length > 0) {
        const rows = value.map((item: any, idx: number) => ({
          id: item.id || `stat-${idx}`,
          label: item.label || '',
          value: item.value || '',
          desc_text: item.desc || '',
        }));

        const { error } = await supabase.from('website_stats').insert(rows);
        if (error) throw error;
      }
      return true;
    }

    if (key === 'footer_settings') {
      const toSave = {
        id: 'footer_settings',
        quick_bio: value.quickBio || '',
        email: value.email || '',
        social_links: value.socialLinks || [],
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('website_footer_settings')
        .upsert(toSave, { onConflict: 'id' });

      if (error) throw error;
      return true;
    }

    if (key === 'contact_messages') {
      await supabase.from('website_contact_messages').delete().neq('id', 'dummy_id');

      if (Array.isArray(value) && value.length > 0) {
        const rows = value.map((item: any) => ({
          id: item.id,
          name: item.name || '',
          email: item.email || '',
          subject: item.subject || '',
          message: item.message || '',
          date: item.date || '',
          read: !!item.read,
          replies: item.replies || [],
        }));

        const { error } = await supabase.from('website_contact_messages').insert(rows);
        if (error) throw error;
      }
      return true;
    }

    // fallback metadata saving
    const { error } = await supabase
      .from('website_metadata')
      .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });

    if (error) throw error;
    return true;
  } catch (err: any) {
    console.warn(`[Supabase Save] Failed writing key "${key}" to target table:`, err?.message || err);
    return false;
  }
}

// Executable SQL code snippet to configure clean separate relational tables in Supabase
export const SUPABASE_SQL_SETUP_CODE = `-- =========================================================================
--    DR. ASHWIN SINGH CHOUHAN - PORTFOLIO MULTI-TABLE DATABASE SCHEMA (CLEAN DDL)
-- =========================================================================
-- Copy and paste this script directly into your Supabase SQL Editor and Click "Run"

-- DROP PREVIOUS SCHEMAS TO BUILD FRESH CLEAN SEPARATE TABLES
DROP TABLE IF EXISTS website_biographical;
DROP TABLE IF EXISTS website_researches;
DROP TABLE IF EXISTS website_articles;
DROP TABLE IF EXISTS website_publications;
DROP TABLE IF EXISTS website_notes;
DROP TABLE IF EXISTS website_contact_messages;
DROP TABLE IF EXISTS website_footer_settings;
DROP TABLE IF EXISTS website_stats;
DROP TABLE IF EXISTS website_metadata;

-- 1. HOME SECTION & BIOGRAPHY TABLE
CREATE TABLE website_biographical (
  id text PRIMARY KEY DEFAULT 'biographical',
  name text,
  title text,
  institution text,
  department text,
  location text,
  email text,
  phone text,
  google_scholar text,
  research_gate text,
  linkedin text,
  orcid text,
  bio_headline text,
  short_bio text,
  photo_url text,
  detailed_bio jsonb,   -- array of paragraphs
  interests jsonb,      -- array of strings
  education jsonb,      -- array of degrees: {year, degree, major, details}
  experience jsonb,     -- array of jobs: {period, role, institution, description}
  awards jsonb,         -- array of awards: {title, organization, year, description}
  memberships jsonb,    -- array of strings
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. RESEARCHES TABLE (INDIVIDUAL COLUMNS)
CREATE TABLE website_researches (
  id text PRIMARY KEY,
  title text NOT NULL,
  abstract text NOT NULL,
  extended_abstract text,
  status text NOT NULL, -- 'Active' | 'Completed'
  duration text,
  funding text,
  role text,
  keywords jsonb,       -- list of keywords
  category text,
  impact_factor text,
  pdf_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. ARTICLES TABLE (INDIVIDUAL COLUMNS)
CREATE TABLE website_articles (
  id text PRIMARY KEY,
  title text NOT NULL,
  summary text NOT NULL,
  content text NOT NULL, -- Markdown contents
  category text NOT NULL,
  read_time text NOT NULL,
  date text NOT NULL,
  views integer DEFAULT 0,
  tags jsonb, -- list of tags
  pdf_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. PUBLICATIONS TABLE (INDIVIDUAL COLUMNS)
CREATE TABLE website_publications (
  id text PRIMARY KEY,
  title text NOT NULL,
  authors text NOT NULL,
  journal text NOT NULL,
  year integer NOT NULL,
  doi text,
  volume_label text,
  type text NOT NULL, -- 'Journal Paper' | 'Book Chapter' | 'Review Paper', etc.
  citations integer DEFAULT 0,
  link text,
  abstract text NOT NULL,
  category text,
  date text,
  co_authors text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. LECTURE NOTES TABLE (INDIVIDUAL COLUMNS)
CREATE TABLE website_notes (
  id text PRIMARY KEY,
  title text NOT NULL,
  course text NOT NULL,
  course_code text NOT NULL,
  type text NOT NULL, -- 'Lecture Guide' | 'Study Sheet' | 'Laboratory Manual', etc.
  date text NOT NULL,
  downloads integer DEFAULT 0,
  file_size text NOT NULL,
  topics jsonb, -- list of strings
  description text,
  pdf_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. CONTACT MESSAGES TABLE (PUBLIC INBOX SUBMISSIONS)
CREATE TABLE website_contact_messages (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  date text NOT NULL,
  read boolean DEFAULT false,
  replies jsonb DEFAULT '[]'::jsonb, -- replies array
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. FOOTER SETTINGS KEY STORE
CREATE TABLE website_footer_settings (
  id text PRIMARY KEY DEFAULT 'footer_settings',
  quick_bio text,
  email text,
  social_links jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. HIGHLIGHT STATISTICS TABLE
CREATE TABLE website_stats (
  id text PRIMARY KEY,
  label text NOT NULL,
  value text NOT NULL,
  desc_text text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. METADATA HELPER KEY VALUE
CREATE TABLE website_metadata (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. ENABLE ROW LEVEL SECURITY (RLS) FOR SAFE PUBLIC INTERACTIONS
ALTER TABLE website_biographical ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_researches ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_footer_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_metadata ENABLE ROW LEVEL SECURITY;

-- 11. DEFINE SELECT / WRITE BYPASS RULES FOR ANONYMOUS USERS & AMDINS
CREATE POLICY "Public read biographical" ON website_biographical FOR SELECT USING (true);
CREATE POLICY "Public write biographical" ON website_biographical FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read researches" ON website_researches FOR SELECT USING (true);
CREATE POLICY "Public write researches" ON website_researches FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read articles" ON website_articles FOR SELECT USING (true);
CREATE POLICY "Public write articles" ON website_articles FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read publications" ON website_publications FOR SELECT USING (true);
CREATE POLICY "Public write publications" ON website_publications FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read notes" ON website_notes FOR SELECT USING (true);
CREATE POLICY "Public write notes" ON website_notes FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read messages" ON website_contact_messages FOR SELECT USING (true);
CREATE POLICY "Public write messages" ON website_contact_messages FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read settings" ON website_footer_settings FOR SELECT USING (true);
CREATE POLICY "Public write settings" ON website_footer_settings FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read stats" ON website_stats FOR SELECT USING (true);
CREATE POLICY "Public write stats" ON website_stats FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public read meta" ON website_metadata FOR SELECT USING (true);
CREATE POLICY "Public write meta" ON website_metadata FOR ALL USING (true) WITH CHECK (true);

-- 12. CREATE PDF STORAGE BUCKETS AND CONFIGURATION POLICIES (STORAGE SCHEMAS)
-- Ensure bucket 'pdfs' is inserted in the storage.buckets table with public access enabled
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('pdfs', 'pdfs', true, 52428800, '{"application/pdf"}')
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Allow Public Uploads to pdfs bucket" ON storage.objects;
CREATE POLICY "Allow Public Uploads to pdfs bucket"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'pdfs');

DROP POLICY IF EXISTS "Allow Public Read to pdfs bucket" ON storage.objects;
CREATE POLICY "Allow Public Read to pdfs bucket"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'pdfs');

DROP POLICY IF EXISTS "Allow Public Update to pdfs bucket" ON storage.objects;
CREATE POLICY "Allow Public Update to pdfs bucket"
ON storage.objects FOR UPDATE
TO public
USING (bucket_id = 'pdfs')
WITH CHECK (bucket_id = 'pdfs');

DROP POLICY IF EXISTS "Allow Public Delete to pdfs bucket" ON storage.objects;
CREATE POLICY "Allow Public Delete to pdfs bucket"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'pdfs');
`;
