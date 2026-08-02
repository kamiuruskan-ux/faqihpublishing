-- SQL Migration Script for Supabase
-- Copy and run this script in your Supabase SQL Editor (https://supabase.com)
-- Ensure that you enable real-time replication for these tables if real-time updates are desired.

-- 1. Create table: site_cms_config
CREATE TABLE IF NOT EXISTS site_cms_config (
  "id" TEXT PRIMARY KEY,
  "brandName" TEXT NOT NULL DEFAULT 'Faqih Publishing',
  "companyLegalName" TEXT NOT NULL DEFAULT 'CV. Faqih Karya Publishing',
  "tagline" TEXT NOT NULL DEFAULT 'Penerbit Buku Berkualitas',
  "heroHeadline" TEXT NOT NULL DEFAULT 'Mewujudkan Karyamu',
  "heroSubheadline" TEXT NOT NULL DEFAULT 'Bersama kami',
  "ctaHeadline" TEXT NOT NULL DEFAULT 'Siap Menerbitkan?',
  "ctaSubheadline" TEXT NOT NULL DEFAULT 'Hubungi kami',
  "phone" TEXT NOT NULL DEFAULT '08123456789',
  "whatsappNumber" TEXT NOT NULL DEFAULT '08123456789',
  "email" TEXT NOT NULL DEFAULT 'admin@faqihpublishing.com',
  "address" TEXT NOT NULL DEFAULT 'Indonesia',
  "footerDescription" TEXT,
  "footerAddress" TEXT,
  "footerPhone" TEXT,
  "footerEmail" TEXT,
  "footerCopyright" TEXT,
  "templateStatementUrl" TEXT,
  "templateManuscriptUrl" TEXT,
  "logoUrl" TEXT,
  "faviconUrl" TEXT,
  "workflowTitle" TEXT,
  "workflowDescription" TEXT,
  "workflowSteps" JSONB DEFAULT '[]'::jsonb,
  "enablePRDMenu" BOOLEAN DEFAULT false,
  "navMenuVisibility" JSONB DEFAULT '{}'::jsonb,
  "navMenuItems" JSONB DEFAULT '[]'::jsonb,
  "featuresList" JSONB DEFAULT '[]'::jsonb
);

-- 2. Create table: book_projects
CREATE TABLE IF NOT EXISTS book_projects (
  "id" TEXT PRIMARY KEY,
  "projectNumber" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "genre" TEXT NOT NULL,
  "authorName" TEXT NOT NULL,
  "authorEmail" TEXT NOT NULL,
  "authorPhone" TEXT NOT NULL,
  "authorAddress" TEXT,
  "authorPassword" TEXT,
  "authorAvatarUrl" TEXT,
  "status" TEXT NOT NULL,
  "selectedPackage" TEXT NOT NULL,
  "publishingType" TEXT,
  "estimatedPageCount" INTEGER NOT NULL,
  "actualPageCount" INTEGER,
  "isbnNumber" TEXT,
  "targetCopies" INTEGER NOT NULL,
  "retailPrice" NUMERIC,
  "editorAssigned" TEXT,
  "designerAssigned" TEXT,
  "progressPercent" INTEGER NOT NULL,
  "manuscriptFileUrl" TEXT,
  "coverDraftUrl" TEXT,
  "layoutDraftUrl" TEXT,
  "isbnProofUrl" TEXT,
  "finalProofUrl" TEXT,
  "coverApprovalStatus" TEXT,
  "coverApprovalNote" TEXT,
  "layoutApprovalStatus" TEXT,
  "layoutApprovalNote" TEXT,
  "stageDeadlines" JSONB DEFAULT '{}'::jsonb,
  "currentStageDeadline" TEXT,
  "deadlineCover" TEXT,
  "deadlineLayout" TEXT,
  "startDate" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  "estimatedCompletionDate" TEXT NOT NULL,
  "shopeeLink" TEXT,
  "tokopediaLink" TEXT,
  "vendorName" TEXT,
  "notes" TEXT,
  "statusHistory" JSONB DEFAULT '[]'::jsonb,
  "chatMessages" JSONB DEFAULT '[]'::jsonb,
  "publishingFeeAmount" NUMERIC,
  "publishingFeeStatus" TEXT,
  "publishingFeeReceiptUrl" TEXT,
  "publishingFeeNote" TEXT,
  "authorPrintPricePerCopy" NUMERIC,
  "authorPrintOrderCopies" INTEGER,
  "authorPrintOrderTotalAmount" NUMERIC,
  "authorPrintOrderStatus" TEXT,
  "authorPrintOrderReceiptUrl" TEXT,
  "authorPrintOrderAddress" TEXT,
  "statementFileUrl" TEXT
);

-- Safely add missing columns to book_projects if table already exists
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorAddress" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorPassword" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorAvatarUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "retailPrice" NUMERIC;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "manuscriptFileUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "coverDraftUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "layoutDraftUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "isbnProofUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "finalProofUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "coverApprovalStatus" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "coverApprovalNote" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "layoutApprovalStatus" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "layoutApprovalNote" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "stageDeadlines" JSONB DEFAULT '{}'::jsonb;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "currentStageDeadline" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "deadlineCover" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "deadlineLayout" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "statusHistory" JSONB DEFAULT '[]'::jsonb;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "chatMessages" JSONB DEFAULT '[]'::jsonb;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "publishingFeeAmount" NUMERIC;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "publishingFeeStatus" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "publishingFeeReceiptUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "publishingFeeNote" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorPrintPricePerCopy" NUMERIC;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorPrintOrderCopies" INTEGER;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorPrintOrderTotalAmount" NUMERIC;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorPrintOrderStatus" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorPrintOrderReceiptUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "authorPrintOrderAddress" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "statementFileUrl" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "shopeeLink" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "tokopediaLink" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "vendorName" TEXT;
ALTER TABLE book_projects ADD COLUMN IF NOT EXISTS "notes" TEXT;

-- 3. Create table: books
CREATE TABLE IF NOT EXISTS books (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "subtitle" TEXT,
  "slug" TEXT NOT NULL,
  "authorId" TEXT NOT NULL,
  "authorName" TEXT NOT NULL,
  "authorAvatar" TEXT,
  "authorPhotoUrl" TEXT,
  "authorBio" TEXT,
  "samplePdfUrl" TEXT,
  "coverImage" TEXT NOT NULL,
  "galleryImages" JSONB DEFAULT '[]'::jsonb,
  "synopsis" TEXT NOT NULL,
  "tableOfContents" JSONB DEFAULT '[]'::jsonb,
  "tableOfContentsText" TEXT,
  "sampleChapterText" TEXT,
  "isbn" TEXT NOT NULL,
  "publishingType" TEXT,
  "categories" JSONB DEFAULT '[]'::jsonb,
  "category" TEXT,
  "pageCount" INTEGER NOT NULL,
  "bookSize" TEXT NOT NULL,
  "paperType" TEXT,
  "coverType" TEXT,
  "weightGrams" NUMERIC,
  "publishYear" INTEGER NOT NULL,
  "price" NUMERIC NOT NULL,
  "discountPrice" NUMERIC,
  "rating" NUMERIC NOT NULL,
  "reviewCount" INTEGER NOT NULL,
  "reviews" JSONB DEFAULT '[]'::jsonb,
  "isBestSeller" BOOLEAN DEFAULT false,
  "isNewRelease" BOOLEAN DEFAULT false,
  "shopeeUrl" TEXT,
  "tokopediaUrl" TEXT,
  "whatsappBuyUrl" TEXT,
  "googlePlayBooksUrl" TEXT,
  "officialWebsiteBuyUrl" TEXT,
  "salesChannels" JSONB DEFAULT '[]'::jsonb,
  "directBuyAvailable" BOOLEAN DEFAULT false,
  "stockCount" INTEGER NOT NULL,
  "soldCount" INTEGER NOT NULL,
  "authorEmail" TEXT,
  "projectId" TEXT
);

-- Safely add missing columns to books if table already exists
ALTER TABLE books ADD COLUMN IF NOT EXISTS "authorPhotoUrl" TEXT;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "authorBio" TEXT;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "samplePdfUrl" TEXT;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "tableOfContentsText" TEXT;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "category" TEXT;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "weightGrams" NUMERIC;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "reviews" JSONB DEFAULT '[]'::jsonb;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "authorEmail" TEXT;
ALTER TABLE books ADD COLUMN IF NOT EXISTS "projectId" TEXT;

-- 4. Create table: publishing_packages
CREATE TABLE IF NOT EXISTS publishing_packages (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "tagline" TEXT NOT NULL,
  "price" NUMERIC NOT NULL,
  "originalPrice" NUMERIC,
  "popular" BOOLEAN DEFAULT false,
  "targetAuthor" TEXT NOT NULL,
  "features" JSONB DEFAULT '[]'::jsonb,
  "includedCopies" INTEGER NOT NULL,
  "royaltyPercentage" TEXT NOT NULL,
  "turnaroundTime" TEXT NOT NULL,
  "order" INTEGER DEFAULT 0
);

-- 5. Create table: royalty_records
CREATE TABLE IF NOT EXISTS royalty_records (
  "id" TEXT PRIMARY KEY,
  "projectId" TEXT,
  "authorName" TEXT NOT NULL,
  "authorEmail" TEXT NOT NULL,
  "bookTitle" TEXT NOT NULL,
  "channel" TEXT NOT NULL,
  "copiesSold" INTEGER NOT NULL,
  "unitPrice" NUMERIC NOT NULL,
  "totalGrossRevenue" NUMERIC NOT NULL,
  "authorRoyaltyAmount" NUMERIC NOT NULL,
  "publisherNetProfit" NUMERIC NOT NULL,
  "payoutStatus" TEXT NOT NULL,
  "payoutDate" TEXT,
  "bankAccountDetails" TEXT
);

-- 6. Create table: articles
CREATE TABLE IF NOT EXISTS articles (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "author" TEXT NOT NULL,
  "authorRole" TEXT NOT NULL,
  "date" TEXT NOT NULL,
  "readTime" TEXT NOT NULL,
  "coverImage" TEXT NOT NULL,
  "excerpt" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "tags" JSONB DEFAULT '[]'::jsonb
);

-- 7. Create table: book_orders
CREATE TABLE IF NOT EXISTS book_orders (
  "id" TEXT PRIMARY KEY,
  "invoiceNumber" TEXT NOT NULL,
  "items" JSONB DEFAULT '[]'::jsonb,
  "customerName" TEXT NOT NULL,
  "customerEmail" TEXT NOT NULL,
  "customerPhone" TEXT NOT NULL,
  "shippingAddress" TEXT NOT NULL,
  "kelurahan" TEXT,
  "province" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "postalCode" TEXT NOT NULL,
  "courier" TEXT NOT NULL,
  "courierCost" NUMERIC NOT NULL,
  "shippingCost" NUMERIC,
  "subtotal" NUMERIC NOT NULL,
  "totalAmount" NUMERIC NOT NULL,
  "grandTotal" NUMERIC,
  "paymentMethod" TEXT NOT NULL,
  "paymentStatus" TEXT NOT NULL,
  "orderStatus" TEXT,
  "transferReceiptUrl" TEXT,
  "paymentProofUrl" TEXT,
  "notes" TEXT,
  "createdAt" TEXT NOT NULL
);

ALTER TABLE book_orders ADD COLUMN IF NOT EXISTS "notes" TEXT;
ALTER TABLE book_orders ADD COLUMN IF NOT EXISTS "kelurahan" TEXT;
ALTER TABLE book_orders ADD COLUMN IF NOT EXISTS "shippingCost" NUMERIC;
ALTER TABLE book_orders ADD COLUMN IF NOT EXISTS "grandTotal" NUMERIC;
ALTER TABLE book_orders ADD COLUMN IF NOT EXISTS "orderStatus" TEXT;
ALTER TABLE book_orders ADD COLUMN IF NOT EXISTS "transferReceiptUrl" TEXT;
ALTER TABLE book_orders ADD COLUMN IF NOT EXISTS "paymentProofUrl" TEXT;

-- 8. Create table: users
CREATE TABLE IF NOT EXISTS users (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'author',
  "authorName" TEXT,
  "projectNumber" TEXT,
  "authorPassword" TEXT,
  "phone" TEXT,
  "avatarUrl" TEXT,
  "createdAt" TEXT
);

-- 9. Create table: authors
CREATE TABLE IF NOT EXISTS authors (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "bio" TEXT,
  "avatar" TEXT,
  "totalBooksPublished" INTEGER DEFAULT 0,
  "joinedDate" TEXT
);

-- Enable Realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE site_cms_config;
ALTER PUBLICATION supabase_realtime ADD TABLE book_projects;
ALTER PUBLICATION supabase_realtime ADD TABLE books;
ALTER PUBLICATION supabase_realtime ADD TABLE publishing_packages;
ALTER PUBLICATION supabase_realtime ADD TABLE royalty_records;
ALTER PUBLICATION supabase_realtime ADD TABLE articles;
ALTER PUBLICATION supabase_realtime ADD TABLE book_orders;
ALTER PUBLICATION supabase_realtime ADD TABLE users;
ALTER PUBLICATION supabase_realtime ADD TABLE authors;

