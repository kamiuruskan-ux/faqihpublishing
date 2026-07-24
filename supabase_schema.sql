-- Create Users Table (Optional, for Auth)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'guest' NOT NULL,
  author_name TEXT,
  project_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create CMS Config Table
CREATE TABLE site_cms_config (
  id SERIAL PRIMARY KEY,
  brand_name TEXT NOT NULL DEFAULT 'Faqih Publishing',
  company_legal_name TEXT NOT NULL DEFAULT 'CV. Faqih Karya Publishing',
  tagline TEXT NOT NULL DEFAULT 'Penerbit Buku Berkualitas',
  hero_headline TEXT NOT NULL DEFAULT 'Mewujudkan Karyamu',
  hero_subheadline TEXT NOT NULL DEFAULT 'Bersama kami',
  cta_headline TEXT NOT NULL DEFAULT 'Siap Menerbitkan?',
  cta_subheadline TEXT NOT NULL DEFAULT 'Hubungi kami',
  phone TEXT NOT NULL DEFAULT '08123456789',
  whatsapp_number TEXT NOT NULL DEFAULT '08123456789',
  email TEXT NOT NULL DEFAULT 'admin@faqihpublishing.com',
  address TEXT NOT NULL DEFAULT 'Indonesia',
  footer_description TEXT,
  footer_address TEXT,
  footer_phone TEXT,
  footer_email TEXT,
  footer_copyright TEXT,
  template_statement_url TEXT,
  template_manuscript_url TEXT,
  logo_url TEXT,
  favicon_url TEXT,
  workflow_title TEXT,
  workflow_description TEXT,
  workflow_steps JSONB DEFAULT '[]',
  enable_prd_menu BOOLEAN DEFAULT false,
  nav_menu_visibility JSONB DEFAULT '{}',
  nav_menu_items JSONB DEFAULT '[]',
  features_list JSONB DEFAULT '[]'
);

-- Insert a default row for CMS
INSERT INTO site_cms_config (id) VALUES (1);

-- Create Book Projects Table
CREATE TABLE book_projects (
  id TEXT PRIMARY KEY,
  project_number TEXT NOT NULL,
  title TEXT NOT NULL,
  genre TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_email TEXT NOT NULL,
  author_phone TEXT NOT NULL,
  status TEXT NOT NULL,
  selected_package TEXT NOT NULL,
  publishing_type TEXT,
  estimated_page_count INTEGER NOT NULL,
  actual_page_count INTEGER,
  isbn_number TEXT,
  target_copies INTEGER NOT NULL,
  editor_assigned TEXT,
  designer_assigned TEXT,
  progress_percent INTEGER NOT NULL,
  manuscript_file_url TEXT,
  cover_draft_url TEXT,
  layout_draft_url TEXT,
  start_date TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  estimated_completion_date TEXT NOT NULL,
  shopee_link TEXT,
  tokopedia_link TEXT,
  vendor_name TEXT,
  notes TEXT
);

-- Create Books Table
CREATE TABLE books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  slug TEXT NOT NULL,
  author_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_avatar TEXT,
  cover_image TEXT NOT NULL,
  gallery_images JSONB DEFAULT '[]',
  synopsis TEXT NOT NULL,
  table_of_contents JSONB DEFAULT '[]',
  sample_chapter_text TEXT,
  isbn TEXT NOT NULL,
  publishing_type TEXT,
  categories JSONB DEFAULT '[]',
  page_count INTEGER NOT NULL,
  book_size TEXT NOT NULL,
  paper_type TEXT,
  cover_type TEXT,
  publish_year INTEGER NOT NULL,
  price REAL NOT NULL,
  discount_price REAL,
  rating REAL NOT NULL,
  review_count INTEGER NOT NULL,
  is_best_seller BOOLEAN DEFAULT false,
  is_new_release BOOLEAN DEFAULT false,
  shopee_url TEXT,
  tokopedia_url TEXT,
  whatsapp_buy_url TEXT,
  google_play_books_url TEXT,
  official_website_buy_url TEXT,
  sales_channels JSONB DEFAULT '[]',
  direct_buy_available BOOLEAN DEFAULT false,
  stock_count INTEGER NOT NULL,
  sold_count INTEGER NOT NULL
);

-- Create Publishing Packages Table
CREATE TABLE publishing_packages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  price REAL NOT NULL,
  original_price REAL,
  popular BOOLEAN DEFAULT false,
  target_author TEXT NOT NULL,
  features JSONB DEFAULT '[]',
  included_copies INTEGER NOT NULL,
  royalty_percentage TEXT NOT NULL,
  turnaround_time TEXT NOT NULL
);

-- Create Royalty Records Table
CREATE TABLE royalty_records (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  author_name TEXT NOT NULL,
  author_email TEXT NOT NULL,
  book_title TEXT NOT NULL,
  channel TEXT NOT NULL,
  copies_sold INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  total_gross_revenue REAL NOT NULL,
  author_royalty_amount REAL NOT NULL,
  publisher_net_profit REAL NOT NULL,
  payout_status TEXT NOT NULL,
  payout_date TEXT,
  bank_account_details TEXT
);
