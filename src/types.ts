/**
 * Types and interfaces for Dr. Ashwin Singh Chouhan's portfolio
 */

export interface ResearchItem {
  id: string;
  title: string;
  abstract: string;
  extendedAbstract?: string;
  status: 'Active' | 'Completed';
  duration: string;
  funding: string;
  role: string;
  keywords: string[];
  category: string;
  impactFactor?: string;
  pdfUrl?: string;
  createdAt?: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  summary: string;
  content: string; // Markdown or long text
  category: string;
  readTime: string;
  date: string;
  views: number;
  tags?: string[];
  pdfUrl?: string;
  createdAt?: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  doi?: string;
  volumeLabel?: string;
  type: 'Journal Paper' | 'Book Chapter' | 'Review Article' | 'Patent';
  citations: number;
  link?: string;
  abstract: string;
  category?: string;
  date?: string;
  coAuthors?: string;
  createdAt?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  course: string;
  courseCode: string;
  type: 'Lecture Guide' | 'Study Sheet' | 'Laboratory Manual' | 'Case Study';
  date: string;
  downloads: number;
  fileSize: string;
  topics: string[];
  description?: string;
  pdfUrl?: string;
  createdAt?: string;
}

export interface ReviewRating {
  id: string;
  author: string;
  role: string;
  content: string;
  rating: number;
  date: string;
}
