export interface Category {
  id: string;
  title: string;
  slug: string;
  icon: string | null;
  sort_order: number;
  published: boolean;
}

export interface Module {
  id: string;
  category_id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  sort_order: number;
  published: boolean;
  pdf_count?: number;
  progress_pct?: number;
  estimated_hours?: number;
  last_opened_at?: string | null;
}

export interface Pdf {
  id: string;
  module_id: string;
  title: string;
  storage_path: string;
  page_count: number | null;
  file_size_bytes: number | null;
  thumbnail_url: string | null;
  estimated_read_minutes: number | null;
  sort_order: number;
  published: boolean;
}

export interface ReadingProgress {
  id: string;
  reader_id: string;
  pdf_id: string;
  current_page: number;
  completion_pct: number;
  last_read_at: string;
}

export interface Bookmark {
  id: string;
  reader_id: string;
  pdf_id: string;
  page_number: number;
  created_at: string;
}

export interface Note {
  id: string;
  reader_id: string;
  pdf_id: string;
  page_number: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Reader {
  id: string;
  name: string;
  email: string | null;
  is_admin: boolean;
  device_id: string;
  current_streak?: number;
  longest_streak?: number;
  last_active_date?: string | null;
}

export interface PinnedModule {
  reader_id: string;
  module_id: string;
  created_at: string;
}

export interface ReadingSession {
  id: string;
  reader_id: string;
  pdf_id: string;
  session_date: string;
  minutes: number;
}
