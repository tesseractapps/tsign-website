import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_product_pages_blocks_hero_variant" AS ENUM('split', 'navy', 'statement', 'showcase');
  CREATE TYPE "public"."enum_product_pages_blocks_hero_preview" AS ENUM('upload', 'choice', 'sent', 'fields', 'signature', 'sign-here', 'recipients', 'signing-order', 'parallel', 'status', 'reminders', 'audit', 'certificate', 'templates', 'contacts');
  CREATE TYPE "public"."enum_product_pages_blocks_hero_secondary" AS ENUM('pricing', 'signin', 'none');
  CREATE TYPE "public"."enum_product_pages_blocks_features_items_icon" AS ENUM('badge-check', 'bell', 'building', 'clock', 'file-signature', 'file-text', 'fingerprint', 'handshake', 'home', 'layers', 'leaf', 'lock', 'shield-check', 'smartphone', 'users', 'workflow', 'zap', 'award', 'briefcase', 'calculator', 'eye', 'factory', 'graduation-cap', 'hand-heart', 'hard-hat', 'heart-handshake', 'infinity', 'landmark', 'list-ordered', 'mail', 'pen-line', 'scale', 'send', 'stethoscope', 'store', 'umbrella', 'upload', 'utensils');
  CREATE TYPE "public"."enum_product_pages_blocks_features_items_preview" AS ENUM('upload', 'choice', 'sent', 'fields', 'signature', 'sign-here', 'recipients', 'signing-order', 'parallel', 'status', 'reminders', 'audit', 'certificate', 'templates', 'contacts');
  CREATE TYPE "public"."enum_product_pages_blocks_features_variant" AS ENUM('bento', 'rows', 'list');
  CREATE TYPE "public"."enum_product_pages_blocks_sections_variant" AS ENUM('editorial', 'stacked', 'grid');
  CREATE TYPE "public"."enum_product_pages_blocks_steps_variant" AS ENUM('row', 'timeline');
  CREATE TYPE "public"."enum_product_pages_blocks_documents_variant" AS ENUM('grouped', 'chips');
  CREATE TYPE "public"."enum_product_pages_blocks_workflow_participants_action" AS ENUM('signs', 'copy');
  CREATE TYPE "public"."enum_product_pages_blocks_workflow_variant" AS ENUM('sequential', 'parallel');
  CREATE TYPE "public"."enum_product_pages_blocks_statement_variant" AS ENUM('navy', 'tint', 'plain');
  CREATE TYPE "public"."enum_product_pages_blocks_links_variant" AS ENUM('industries', 'products');
  CREATE TYPE "public"."enum_product_pages_blocks_cta_variant" AS ENUM('navy', 'light');
  CREATE TYPE "public"."enum_product_pages_icon" AS ENUM('badge-check', 'bell', 'building', 'clock', 'file-signature', 'file-text', 'fingerprint', 'handshake', 'home', 'layers', 'leaf', 'lock', 'shield-check', 'smartphone', 'users', 'workflow', 'zap', 'award', 'briefcase', 'calculator', 'eye', 'factory', 'graduation-cap', 'hand-heart', 'hard-hat', 'heart-handshake', 'infinity', 'landmark', 'list-ordered', 'mail', 'pen-line', 'scale', 'send', 'stethoscope', 'store', 'umbrella', 'upload', 'utensils');
  CREATE TYPE "public"."enum_industries_blocks_hero_variant" AS ENUM('split', 'navy', 'statement', 'showcase');
  CREATE TYPE "public"."enum_industries_blocks_hero_preview" AS ENUM('upload', 'choice', 'sent', 'fields', 'signature', 'sign-here', 'recipients', 'signing-order', 'parallel', 'status', 'reminders', 'audit', 'certificate', 'templates', 'contacts');
  CREATE TYPE "public"."enum_industries_blocks_hero_secondary" AS ENUM('pricing', 'signin', 'none');
  CREATE TYPE "public"."enum_industries_blocks_features_items_icon" AS ENUM('badge-check', 'bell', 'building', 'clock', 'file-signature', 'file-text', 'fingerprint', 'handshake', 'home', 'layers', 'leaf', 'lock', 'shield-check', 'smartphone', 'users', 'workflow', 'zap', 'award', 'briefcase', 'calculator', 'eye', 'factory', 'graduation-cap', 'hand-heart', 'hard-hat', 'heart-handshake', 'infinity', 'landmark', 'list-ordered', 'mail', 'pen-line', 'scale', 'send', 'stethoscope', 'store', 'umbrella', 'upload', 'utensils');
  CREATE TYPE "public"."enum_industries_blocks_features_items_preview" AS ENUM('upload', 'choice', 'sent', 'fields', 'signature', 'sign-here', 'recipients', 'signing-order', 'parallel', 'status', 'reminders', 'audit', 'certificate', 'templates', 'contacts');
  CREATE TYPE "public"."enum_industries_blocks_features_variant" AS ENUM('bento', 'rows', 'list');
  CREATE TYPE "public"."enum_industries_blocks_sections_variant" AS ENUM('editorial', 'stacked', 'grid');
  CREATE TYPE "public"."enum_industries_blocks_steps_variant" AS ENUM('row', 'timeline');
  CREATE TYPE "public"."enum_industries_blocks_documents_variant" AS ENUM('grouped', 'chips');
  CREATE TYPE "public"."enum_industries_blocks_workflow_participants_action" AS ENUM('signs', 'copy');
  CREATE TYPE "public"."enum_industries_blocks_workflow_variant" AS ENUM('sequential', 'parallel');
  CREATE TYPE "public"."enum_industries_blocks_statement_variant" AS ENUM('navy', 'tint', 'plain');
  CREATE TYPE "public"."enum_industries_blocks_links_variant" AS ENUM('industries', 'products');
  CREATE TYPE "public"."enum_industries_blocks_cta_variant" AS ENUM('navy', 'light');
  CREATE TYPE "public"."enum_industries_icon" AS ENUM('badge-check', 'bell', 'building', 'clock', 'file-signature', 'file-text', 'fingerprint', 'handshake', 'home', 'layers', 'leaf', 'lock', 'shield-check', 'smartphone', 'users', 'workflow', 'zap', 'award', 'briefcase', 'calculator', 'eye', 'factory', 'graduation-cap', 'hand-heart', 'hard-hat', 'heart-handshake', 'infinity', 'landmark', 'list-ordered', 'mail', 'pen-line', 'scale', 'send', 'stethoscope', 'store', 'umbrella', 'upload', 'utensils');
  CREATE TYPE "public"."enum_countries_country" AS ENUM('AF', 'AX', 'AL', 'DZ', 'AS', 'AD', 'AO', 'AI', 'AG', 'AR', 'AM', 'AW', 'AU', 'AT', 'AZ', 'BS', 'BH', 'BD', 'BB', 'BY', 'BE', 'BZ', 'BJ', 'BM', 'BT', 'BO', 'BA', 'BW', 'BR', 'VG', 'BN', 'BG', 'BF', 'BI', 'KH', 'CM', 'CA', 'CV', 'BQ', 'KY', 'CF', 'TD', 'CL', 'CN', 'CO', 'KM', 'CG', 'CD', 'CK', 'CR', 'CI', 'HR', 'CW', 'CY', 'CZ', 'DK', 'DJ', 'DM', 'DO', 'EC', 'EG', 'SV', 'GQ', 'ER', 'EE', 'SZ', 'ET', 'FK', 'FO', 'FJ', 'FI', 'FR', 'GF', 'PF', 'GA', 'GM', 'GE', 'DE', 'GH', 'GI', 'GR', 'GL', 'GD', 'GP', 'GU', 'GT', 'GG', 'GN', 'GW', 'GY', 'HT', 'HN', 'HK', 'HU', 'IS', 'IN', 'ID', 'IQ', 'IE', 'IM', 'IL', 'IT', 'JM', 'JP', 'JE', 'JO', 'KZ', 'KE', 'KI', 'XK', 'KW', 'KG', 'LA', 'LV', 'LB', 'LS', 'LR', 'LY', 'LI', 'LT', 'LU', 'MO', 'MG', 'MW', 'MY', 'MV', 'ML', 'MT', 'MH', 'MQ', 'MR', 'MU', 'YT', 'MX', 'FM', 'MD', 'MC', 'MN', 'ME', 'MS', 'MA', 'MZ', 'MM', 'NA', 'NR', 'NP', 'NL', 'NC', 'NZ', 'NI', 'NE', 'NG', 'NU', 'MK', 'MP', 'NO', 'OM', 'PK', 'PW', 'PS', 'PA', 'PG', 'PY', 'PE', 'PH', 'PL', 'PT', 'PR', 'QA', 'RE', 'RO', 'RW', 'WS', 'SM', 'ST', 'SA', 'SN', 'RS', 'SC', 'SL', 'SG', 'SX', 'SK', 'SI', 'SB', 'SO', 'ZA', 'KR', 'SS', 'ES', 'LK', 'BL', 'SH', 'KN', 'LC', 'MF', 'PM', 'VC', 'SR', 'SE', 'CH', 'TW', 'TJ', 'TZ', 'TH', 'TL', 'TG', 'TO', 'TT', 'TN', 'TR', 'TM', 'TC', 'TV', 'VI', 'UG', 'UA', 'AE', 'GB', 'US', 'UY', 'UZ', 'VU', 'VA', 'VE', 'VN', 'YE', 'ZM', 'ZW');
  CREATE TYPE "public"."enum_currencies_code" AS ENUM('AED', 'AFN', 'ALL', 'AMD', 'AOA', 'ARS', 'AUD', 'AWG', 'AZN', 'BAM', 'BBD', 'BDT', 'BGN', 'BIF', 'BMD', 'BND', 'BOB', 'BRL', 'BSD', 'BWP', 'BYN', 'BZD', 'CAD', 'CDF', 'CHF', 'CLP', 'CNY', 'COP', 'CRC', 'CVE', 'CZK', 'DJF', 'DKK', 'DOP', 'DZD', 'EGP', 'ETB', 'EUR', 'FJD', 'FKP', 'GBP', 'GEL', 'GIP', 'GMD', 'GNF', 'GTQ', 'GYD', 'HKD', 'HNL', 'HTG', 'HUF', 'IDR', 'ILS', 'INR', 'ISK', 'JMD', 'JPY', 'KES', 'KGS', 'KHR', 'KMF', 'KRW', 'KYD', 'KZT', 'LAK', 'LBP', 'LKR', 'LRD', 'LSL', 'MAD', 'MDL', 'MGA', 'MKD', 'MMK', 'MNT', 'MOP', 'MUR', 'MVR', 'MWK', 'MXN', 'MYR', 'MZN', 'NAD', 'NGN', 'NIO', 'NOK', 'NPR', 'NZD', 'PAB', 'PEN', 'PGK', 'PHP', 'PKR', 'PLN', 'PYG', 'QAR', 'RON', 'RSD', 'RUB', 'RWF', 'SAR', 'SBD', 'SCR', 'SEK', 'SGD', 'SHP', 'SLE', 'SOS', 'SRD', 'SZL', 'THB', 'TJS', 'TOP', 'TRY', 'TTD', 'TWD', 'TZS', 'UAH', 'UGX', 'USD', 'UYU', 'UZS', 'VND', 'VUV', 'WST', 'XAF', 'XCD', 'XOF', 'XPF', 'YER', 'ZAR', 'ZMW');
  CREATE TYPE "public"."enum_customers_account_type" AS ENUM('individual', 'organisation');
  CREATE TYPE "public"."enum_customers_interval" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_customers_status" AS ENUM('trialing', 'active', 'past_due', 'unpaid', 'canceled', 'incomplete', 'incomplete_expired', 'paused');
  CREATE TYPE "public"."enum_checkout_requests_account_type" AS ENUM('individual', 'organisation');
  CREATE TYPE "public"."enum_checkout_requests_business_type" AS ENUM('Sole trader', 'Partnership', 'Company', 'Trust', 'Non-profit or charity', 'Government body', 'Other');
  CREATE TYPE "public"."enum_checkout_requests_interval" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_checkout_requests_status" AS ENUM('pending', 'processing', 'completed', 'failed', 'expired');
  CREATE TYPE "public"."enum_contact_submissions_enquiry_type" AS ENUM('General Enquiry', 'Product', 'Pricing', 'Account Support', 'Partnership', 'Other');
  CREATE TYPE "public"."enum_email_templates_purpose" AS ENUM('contactAlert', 'contactConfirmation', 'verificationCode');
  CREATE TYPE "public"."enum_users_role" AS ENUM('developer', 'admin', 'editor', 'billingEditor', 'billingTester');
  CREATE TYPE "public"."enum_home_page_blocks_hero_variant" AS ENUM('split', 'navy', 'statement', 'showcase');
  CREATE TYPE "public"."enum_home_page_blocks_hero_preview" AS ENUM('upload', 'choice', 'sent', 'fields', 'signature', 'sign-here', 'recipients', 'signing-order', 'parallel', 'status', 'reminders', 'audit', 'certificate', 'templates', 'contacts');
  CREATE TYPE "public"."enum_home_page_blocks_hero_secondary" AS ENUM('pricing', 'signin', 'none');
  CREATE TYPE "public"."enum_home_page_blocks_trust_badges_icon" AS ENUM('badge-check', 'bell', 'building', 'clock', 'file-signature', 'file-text', 'fingerprint', 'handshake', 'home', 'layers', 'leaf', 'lock', 'shield-check', 'smartphone', 'users', 'workflow', 'zap', 'award', 'briefcase', 'calculator', 'eye', 'factory', 'graduation-cap', 'hand-heart', 'hard-hat', 'heart-handshake', 'infinity', 'landmark', 'list-ordered', 'mail', 'pen-line', 'scale', 'send', 'stethoscope', 'store', 'umbrella', 'upload', 'utensils');
  CREATE TYPE "public"."enum_home_page_blocks_journey_steps_preview" AS ENUM('upload', 'choice', 'sent', 'fields', 'signature', 'sign-here', 'recipients', 'signing-order', 'parallel', 'status', 'reminders', 'audit', 'certificate', 'templates', 'contacts');
  CREATE TYPE "public"."enum_home_page_blocks_features_items_icon" AS ENUM('badge-check', 'bell', 'building', 'clock', 'file-signature', 'file-text', 'fingerprint', 'handshake', 'home', 'layers', 'leaf', 'lock', 'shield-check', 'smartphone', 'users', 'workflow', 'zap', 'award', 'briefcase', 'calculator', 'eye', 'factory', 'graduation-cap', 'hand-heart', 'hard-hat', 'heart-handshake', 'infinity', 'landmark', 'list-ordered', 'mail', 'pen-line', 'scale', 'send', 'stethoscope', 'store', 'umbrella', 'upload', 'utensils');
  CREATE TYPE "public"."enum_home_page_blocks_features_items_preview" AS ENUM('upload', 'choice', 'sent', 'fields', 'signature', 'sign-here', 'recipients', 'signing-order', 'parallel', 'status', 'reminders', 'audit', 'certificate', 'templates', 'contacts');
  CREATE TYPE "public"."enum_home_page_blocks_features_variant" AS ENUM('bento', 'rows', 'list');
  CREATE TYPE "public"."enum_home_page_blocks_sections_variant" AS ENUM('editorial', 'stacked', 'grid');
  CREATE TYPE "public"."enum_home_page_blocks_statement_variant" AS ENUM('navy', 'tint', 'plain');
  CREATE TYPE "public"."enum_home_page_blocks_steps_variant" AS ENUM('row', 'timeline');
  CREATE TYPE "public"."enum_home_page_blocks_documents_variant" AS ENUM('grouped', 'chips');
  CREATE TYPE "public"."enum_home_page_blocks_workflow_participants_action" AS ENUM('signs', 'copy');
  CREATE TYPE "public"."enum_home_page_blocks_workflow_variant" AS ENUM('sequential', 'parallel');
  CREATE TYPE "public"."enum_home_page_blocks_links_variant" AS ENUM('industries', 'products');
  CREATE TYPE "public"."enum_home_page_blocks_cta_variant" AS ENUM('navy', 'light');
  CREATE TYPE "public"."enum_footer_socials_platform" AS ENUM('linkedin', 'x', 'youtube', 'facebook');
  CREATE TABLE "product_pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_hero_variant" DEFAULT 'split' NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar NOT NULL,
  	"subheading" varchar,
  	"preview" "enum_product_pages_blocks_hero_preview",
  	"secondary" "enum_product_pages_blocks_hero_secondary" DEFAULT 'pricing',
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_features_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_product_pages_blocks_features_items_icon",
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"preview" "enum_product_pages_blocks_features_items_preview"
  );
  
  CREATE TABLE "product_pages_blocks_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_features_variant" DEFAULT 'bento' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_sections_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "product_pages_blocks_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_sections_variant" DEFAULT 'editorial' NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar
  );
  
  CREATE TABLE "product_pages_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_steps_variant" DEFAULT 'row' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_documents_groups_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "product_pages_blocks_documents_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "product_pages_blocks_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_documents_variant" DEFAULT 'grouped' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_workflow_participants" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"action" "enum_product_pages_blocks_workflow_participants_action" DEFAULT 'signs' NOT NULL
  );
  
  CREATE TABLE "product_pages_blocks_workflow_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "product_pages_blocks_workflow" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_workflow_variant" DEFAULT 'sequential' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"document_name" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_statement_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "product_pages_blocks_statement" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_statement_variant" DEFAULT 'navy' NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_links_variant" DEFAULT 'industries' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_note" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"body" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "product_pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_product_pages_blocks_cta_variant" DEFAULT 'navy' NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar,
  	"mascot" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "product_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"summary" varchar NOT NULL,
  	"slug" varchar,
  	"hidden" boolean DEFAULT false,
  	"icon" "enum_product_pages_icon",
  	"order" numeric DEFAULT 0,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_noindex" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "product_pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"industries_id" integer,
  	"product_pages_id" integer
  );
  
  CREATE TABLE "industries_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_hero_variant" DEFAULT 'split' NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar NOT NULL,
  	"subheading" varchar,
  	"preview" "enum_industries_blocks_hero_preview",
  	"secondary" "enum_industries_blocks_hero_secondary" DEFAULT 'pricing',
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_features_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_industries_blocks_features_items_icon",
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"preview" "enum_industries_blocks_features_items_preview"
  );
  
  CREATE TABLE "industries_blocks_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_features_variant" DEFAULT 'bento' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_sections_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "industries_blocks_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_sections_variant" DEFAULT 'editorial' NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar
  );
  
  CREATE TABLE "industries_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_steps_variant" DEFAULT 'row' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_documents_groups_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "industries_blocks_documents_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "industries_blocks_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_documents_variant" DEFAULT 'grouped' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_workflow_participants" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"action" "enum_industries_blocks_workflow_participants_action" DEFAULT 'signs' NOT NULL
  );
  
  CREATE TABLE "industries_blocks_workflow_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "industries_blocks_workflow" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_workflow_variant" DEFAULT 'sequential' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"document_name" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_statement_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "industries_blocks_statement" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_statement_variant" DEFAULT 'navy' NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_links_variant" DEFAULT 'industries' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_note" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"body" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "industries_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_industries_blocks_cta_variant" DEFAULT 'navy' NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar,
  	"mascot" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "industries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"summary" varchar NOT NULL,
  	"slug" varchar,
  	"hidden" boolean DEFAULT false,
  	"icon" "enum_industries_icon",
  	"order" numeric DEFAULT 0,
  	"featured" boolean DEFAULT false,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_noindex" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "industries_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"industries_id" integer,
  	"product_pages_id" integer
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"summary" varchar,
  	"content" jsonb,
  	"slug" varchar,
  	"hidden" boolean DEFAULT false,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_noindex" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "plans_currency_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"currency_id" integer NOT NULL,
  	"monthly" numeric NOT NULL,
  	"yearly" numeric NOT NULL,
  	"active" boolean DEFAULT true
  );
  
  CREATE TABLE "plans_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"feature" varchar NOT NULL
  );
  
  CREATE TABLE "plans" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"active" boolean DEFAULT true,
  	"tagline" varchar,
  	"monthly_price" numeric NOT NULL,
  	"yearly_price" numeric NOT NULL,
  	"per_user" boolean DEFAULT false,
  	"min_users" numeric DEFAULT 2,
  	"max_users" numeric DEFAULT 500,
  	"highlighted" boolean DEFAULT false,
  	"order" numeric DEFAULT 0,
  	"trial_days" numeric DEFAULT 7,
  	"stripe_monthly_price_id" varchar,
  	"stripe_yearly_price_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "countries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"country" "enum_countries_country" NOT NULL,
  	"currency_id" integer NOT NULL,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "currencies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"code" "enum_currencies_code" NOT NULL,
  	"locale" varchar DEFAULT 'en-US' NOT NULL,
  	"tax_inclusive" boolean DEFAULT false,
  	"tax_note" varchar,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "customers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"name" varchar,
  	"account_type" "enum_customers_account_type",
  	"company" varchar,
  	"phone" varchar,
  	"stripe_customer_id" varchar NOT NULL,
  	"stripe_subscription_id" varchar,
  	"plan_id" integer,
  	"interval" "enum_customers_interval",
  	"seats" numeric,
  	"currency" varchar,
  	"country" varchar,
  	"status" "enum_customers_status",
  	"trial_ends_at" timestamp(3) with time zone,
  	"current_period_end" timestamp(3) with time zone,
  	"cancel_at_period_end" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "checkout_requests_identifiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" varchar NOT NULL,
  	"label" varchar,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "checkout_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"account_type" "enum_checkout_requests_account_type" DEFAULT 'individual' NOT NULL,
  	"organisation_name" varchar,
  	"trading_name" varchar,
  	"business_type" "enum_checkout_requests_business_type",
  	"first_name" varchar NOT NULL,
  	"last_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"address_line1" varchar NOT NULL,
  	"address_line2" varchar,
  	"address_city" varchar NOT NULL,
  	"address_state" varchar,
  	"address_postal_code" varchar,
  	"address_country" varchar NOT NULL,
  	"accepted_terms_at" timestamp(3) with time zone,
  	"plan_id" integer,
  	"interval" "enum_checkout_requests_interval",
  	"currency" varchar,
  	"trial" boolean DEFAULT false,
  	"team_size" numeric,
  	"status" "enum_checkout_requests_status" DEFAULT 'pending' NOT NULL,
  	"failure_reason" varchar,
  	"stripe_session_id" varchar,
  	"stripe_customer_id" varchar,
  	"stripe_subscription_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "contact_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"company" varchar,
  	"enquiry_type" "enum_contact_submissions_enquiry_type",
  	"message" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "email_templates_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar
  );
  
  CREATE TABLE "email_templates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"purpose" "enum_email_templates_purpose" NOT NULL,
  	"active" boolean DEFAULT false,
  	"subject" varchar NOT NULL,
  	"body" jsonb NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "email_verifications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"code_hash" varchar NOT NULL,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"attempts" numeric DEFAULT 0,
  	"verified_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "email_checks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ip_hash" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"product_pages_id" integer,
  	"industries_id" integer,
  	"pages_id" integer,
  	"media_id" integer,
  	"plans_id" integer,
  	"countries_id" integer,
  	"currencies_id" integer,
  	"customers_id" integer,
  	"checkout_requests_id" integer,
  	"contact_submissions_id" integer,
  	"email_templates_id" integer,
  	"email_verifications_id" integer,
  	"email_checks_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_hero_variant" DEFAULT 'split' NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar NOT NULL,
  	"subheading" varchar,
  	"preview" "enum_home_page_blocks_hero_preview",
  	"secondary" "enum_home_page_blocks_hero_secondary" DEFAULT 'pricing',
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_trust_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_trust_badges" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_home_page_blocks_trust_badges_icon",
  	"title" varchar NOT NULL,
  	"description" varchar
  );
  
  CREATE TABLE "home_page_blocks_trust" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"logos_heading" varchar DEFAULT 'Trusted by teams who sign every day',
  	"badges_heading" varchar,
  	"badges_intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_journey_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar,
  	"note" varchar,
  	"preview" "enum_home_page_blocks_journey_steps_preview" NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_journey" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_features_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_home_page_blocks_features_items_icon",
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"preview" "enum_home_page_blocks_features_items_preview"
  );
  
  CREATE TABLE "home_page_blocks_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_features_variant" DEFAULT 'bento' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_sections_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_sections_variant" DEFAULT 'editorial' NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_statement_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_statement" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_statement_variant" DEFAULT 'navy' NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_testimonials_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"company" varchar
  );
  
  CREATE TABLE "home_page_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_industry_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_pricing_preview_trial_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_pricing_preview" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar
  );
  
  CREATE TABLE "home_page_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_steps_variant" DEFAULT 'row' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_documents_groups_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_documents_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_documents_variant" DEFAULT 'grouped' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_workflow_participants" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"action" "enum_home_page_blocks_workflow_participants_action" DEFAULT 'signs' NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_workflow_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_workflow" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_workflow_variant" DEFAULT 'sequential' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"document_name" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_links_variant" DEFAULT 'industries' NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_note" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"body" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"variant" "enum_home_page_blocks_cta_variant" DEFAULT 'navy' NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar,
  	"mascot" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_noindex" boolean,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_page_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"industries_id" integer,
  	"product_pages_id" integer
  );
  
  CREATE TABLE "header_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"hidden" boolean DEFAULT false
  );
  
  CREATE TABLE "header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"hidden" boolean DEFAULT false
  );
  
  CREATE TABLE "footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"hidden" boolean DEFAULT false
  );
  
  CREATE TABLE "footer_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_footer_socials_platform" NOT NULL,
  	"url" varchar NOT NULL,
  	"hidden" boolean DEFAULT false
  );
  
  CREATE TABLE "footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tagline" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "seo" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"allow_indexing" boolean DEFAULT true,
  	"site_name" varchar,
  	"default_title" varchar,
  	"default_description" varchar,
  	"default_image_id" integer,
  	"twitter_handle" varchar,
  	"legal_name" varchar,
  	"logo_id" integer,
  	"contact_email" varchar,
  	"pricing_title" varchar,
  	"pricing_description" varchar,
  	"pricing_image_id" integer,
  	"contact_title" varchar,
  	"contact_description" varchar,
  	"contact_image_id" integer,
  	"industries_title" varchar,
  	"industries_description" varchar,
  	"industries_image_id" integer,
  	"start_trial_title" varchar,
  	"start_trial_description" varchar,
  	"start_trial_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "email_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"footer" varchar DEFAULT 'Tsign · Sign it. Sort it. Move on.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "product_pages_blocks_hero" ADD CONSTRAINT "product_pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_features_items" ADD CONSTRAINT "product_pages_blocks_features_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_features" ADD CONSTRAINT "product_pages_blocks_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_sections_items" ADD CONSTRAINT "product_pages_blocks_sections_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_sections" ADD CONSTRAINT "product_pages_blocks_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_steps_items" ADD CONSTRAINT "product_pages_blocks_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_steps" ADD CONSTRAINT "product_pages_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_documents_groups_documents" ADD CONSTRAINT "product_pages_blocks_documents_groups_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_documents_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_documents_groups" ADD CONSTRAINT "product_pages_blocks_documents_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_documents" ADD CONSTRAINT "product_pages_blocks_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_workflow_participants" ADD CONSTRAINT "product_pages_blocks_workflow_participants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_workflow"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_workflow_points" ADD CONSTRAINT "product_pages_blocks_workflow_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_workflow"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_workflow" ADD CONSTRAINT "product_pages_blocks_workflow_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_statement_points" ADD CONSTRAINT "product_pages_blocks_statement_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_statement"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_statement" ADD CONSTRAINT "product_pages_blocks_statement_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_links" ADD CONSTRAINT "product_pages_blocks_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_note" ADD CONSTRAINT "product_pages_blocks_note_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_faq_items" ADD CONSTRAINT "product_pages_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_faq" ADD CONSTRAINT "product_pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_blocks_cta" ADD CONSTRAINT "product_pages_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages" ADD CONSTRAINT "product_pages_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "product_pages_rels" ADD CONSTRAINT "product_pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_rels" ADD CONSTRAINT "product_pages_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_pages_rels" ADD CONSTRAINT "product_pages_rels_product_pages_fk" FOREIGN KEY ("product_pages_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_hero" ADD CONSTRAINT "industries_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_features_items" ADD CONSTRAINT "industries_blocks_features_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_features" ADD CONSTRAINT "industries_blocks_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_sections_items" ADD CONSTRAINT "industries_blocks_sections_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_sections" ADD CONSTRAINT "industries_blocks_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_steps_items" ADD CONSTRAINT "industries_blocks_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_steps" ADD CONSTRAINT "industries_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_documents_groups_documents" ADD CONSTRAINT "industries_blocks_documents_groups_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_documents_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_documents_groups" ADD CONSTRAINT "industries_blocks_documents_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_documents" ADD CONSTRAINT "industries_blocks_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_workflow_participants" ADD CONSTRAINT "industries_blocks_workflow_participants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_workflow"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_workflow_points" ADD CONSTRAINT "industries_blocks_workflow_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_workflow"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_workflow" ADD CONSTRAINT "industries_blocks_workflow_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_statement_points" ADD CONSTRAINT "industries_blocks_statement_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_statement"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_statement" ADD CONSTRAINT "industries_blocks_statement_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_links" ADD CONSTRAINT "industries_blocks_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_note" ADD CONSTRAINT "industries_blocks_note_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_faq_items" ADD CONSTRAINT "industries_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_faq" ADD CONSTRAINT "industries_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_blocks_cta" ADD CONSTRAINT "industries_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries" ADD CONSTRAINT "industries_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_product_pages_fk" FOREIGN KEY ("product_pages_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "plans_currency_prices" ADD CONSTRAINT "plans_currency_prices_currency_id_currencies_id_fk" FOREIGN KEY ("currency_id") REFERENCES "public"."currencies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "plans_currency_prices" ADD CONSTRAINT "plans_currency_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "plans_features" ADD CONSTRAINT "plans_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "countries" ADD CONSTRAINT "countries_currency_id_currencies_id_fk" FOREIGN KEY ("currency_id") REFERENCES "public"."currencies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "customers" ADD CONSTRAINT "customers_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "checkout_requests_identifiers" ADD CONSTRAINT "checkout_requests_identifiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."checkout_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "checkout_requests" ADD CONSTRAINT "checkout_requests_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "email_templates_recipients" ADD CONSTRAINT "email_templates_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."email_templates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_product_pages_fk" FOREIGN KEY ("product_pages_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_countries_fk" FOREIGN KEY ("countries_id") REFERENCES "public"."countries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_currencies_fk" FOREIGN KEY ("currencies_id") REFERENCES "public"."currencies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_customers_fk" FOREIGN KEY ("customers_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_checkout_requests_fk" FOREIGN KEY ("checkout_requests_id") REFERENCES "public"."checkout_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_contact_submissions_fk" FOREIGN KEY ("contact_submissions_id") REFERENCES "public"."contact_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_email_templates_fk" FOREIGN KEY ("email_templates_id") REFERENCES "public"."email_templates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_email_verifications_fk" FOREIGN KEY ("email_verifications_id") REFERENCES "public"."email_verifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_email_checks_fk" FOREIGN KEY ("email_checks_id") REFERENCES "public"."email_checks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero" ADD CONSTRAINT "home_page_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_trust_logos" ADD CONSTRAINT "home_page_blocks_trust_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_trust"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_trust_badges" ADD CONSTRAINT "home_page_blocks_trust_badges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_trust"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_trust" ADD CONSTRAINT "home_page_blocks_trust_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_journey_steps" ADD CONSTRAINT "home_page_blocks_journey_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_journey"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_journey" ADD CONSTRAINT "home_page_blocks_journey_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_features_items" ADD CONSTRAINT "home_page_blocks_features_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_features" ADD CONSTRAINT "home_page_blocks_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_sections_items" ADD CONSTRAINT "home_page_blocks_sections_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_sections" ADD CONSTRAINT "home_page_blocks_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_statement_points" ADD CONSTRAINT "home_page_blocks_statement_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_statement"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_statement" ADD CONSTRAINT "home_page_blocks_statement_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_testimonials_items" ADD CONSTRAINT "home_page_blocks_testimonials_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_testimonials" ADD CONSTRAINT "home_page_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_industry_showcase" ADD CONSTRAINT "home_page_blocks_industry_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_pricing_preview_trial_points" ADD CONSTRAINT "home_page_blocks_pricing_preview_trial_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_pricing_preview"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_pricing_preview" ADD CONSTRAINT "home_page_blocks_pricing_preview_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_steps_items" ADD CONSTRAINT "home_page_blocks_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_steps" ADD CONSTRAINT "home_page_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_documents_groups_documents" ADD CONSTRAINT "home_page_blocks_documents_groups_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_documents_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_documents_groups" ADD CONSTRAINT "home_page_blocks_documents_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_documents" ADD CONSTRAINT "home_page_blocks_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_workflow_participants" ADD CONSTRAINT "home_page_blocks_workflow_participants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_workflow"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_workflow_points" ADD CONSTRAINT "home_page_blocks_workflow_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_workflow"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_workflow" ADD CONSTRAINT "home_page_blocks_workflow_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_links" ADD CONSTRAINT "home_page_blocks_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_note" ADD CONSTRAINT "home_page_blocks_note_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_faq_items" ADD CONSTRAINT "home_page_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_faq" ADD CONSTRAINT "home_page_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_cta" ADD CONSTRAINT "home_page_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_product_pages_fk" FOREIGN KEY ("product_pages_id") REFERENCES "public"."product_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav_links" ADD CONSTRAINT "header_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_socials" ADD CONSTRAINT "footer_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seo" ADD CONSTRAINT "seo_default_image_id_media_id_fk" FOREIGN KEY ("default_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seo" ADD CONSTRAINT "seo_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seo" ADD CONSTRAINT "seo_pricing_image_id_media_id_fk" FOREIGN KEY ("pricing_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seo" ADD CONSTRAINT "seo_contact_image_id_media_id_fk" FOREIGN KEY ("contact_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seo" ADD CONSTRAINT "seo_industries_image_id_media_id_fk" FOREIGN KEY ("industries_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seo" ADD CONSTRAINT "seo_start_trial_image_id_media_id_fk" FOREIGN KEY ("start_trial_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "product_pages_blocks_hero_order_idx" ON "product_pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_hero_parent_id_idx" ON "product_pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_hero_path_idx" ON "product_pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_features_items_order_idx" ON "product_pages_blocks_features_items" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_features_items_parent_id_idx" ON "product_pages_blocks_features_items" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_features_order_idx" ON "product_pages_blocks_features" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_features_parent_id_idx" ON "product_pages_blocks_features" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_features_path_idx" ON "product_pages_blocks_features" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_sections_items_order_idx" ON "product_pages_blocks_sections_items" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_sections_items_parent_id_idx" ON "product_pages_blocks_sections_items" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_sections_order_idx" ON "product_pages_blocks_sections" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_sections_parent_id_idx" ON "product_pages_blocks_sections" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_sections_path_idx" ON "product_pages_blocks_sections" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_steps_items_order_idx" ON "product_pages_blocks_steps_items" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_steps_items_parent_id_idx" ON "product_pages_blocks_steps_items" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_steps_order_idx" ON "product_pages_blocks_steps" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_steps_parent_id_idx" ON "product_pages_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_steps_path_idx" ON "product_pages_blocks_steps" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_documents_groups_documents_order_idx" ON "product_pages_blocks_documents_groups_documents" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_documents_groups_documents_parent_id_idx" ON "product_pages_blocks_documents_groups_documents" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_documents_groups_order_idx" ON "product_pages_blocks_documents_groups" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_documents_groups_parent_id_idx" ON "product_pages_blocks_documents_groups" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_documents_order_idx" ON "product_pages_blocks_documents" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_documents_parent_id_idx" ON "product_pages_blocks_documents" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_documents_path_idx" ON "product_pages_blocks_documents" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_workflow_participants_order_idx" ON "product_pages_blocks_workflow_participants" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_workflow_participants_parent_id_idx" ON "product_pages_blocks_workflow_participants" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_workflow_points_order_idx" ON "product_pages_blocks_workflow_points" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_workflow_points_parent_id_idx" ON "product_pages_blocks_workflow_points" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_workflow_order_idx" ON "product_pages_blocks_workflow" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_workflow_parent_id_idx" ON "product_pages_blocks_workflow" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_workflow_path_idx" ON "product_pages_blocks_workflow" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_statement_points_order_idx" ON "product_pages_blocks_statement_points" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_statement_points_parent_id_idx" ON "product_pages_blocks_statement_points" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_statement_order_idx" ON "product_pages_blocks_statement" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_statement_parent_id_idx" ON "product_pages_blocks_statement" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_statement_path_idx" ON "product_pages_blocks_statement" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_links_order_idx" ON "product_pages_blocks_links" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_links_parent_id_idx" ON "product_pages_blocks_links" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_links_path_idx" ON "product_pages_blocks_links" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_note_order_idx" ON "product_pages_blocks_note" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_note_parent_id_idx" ON "product_pages_blocks_note" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_note_path_idx" ON "product_pages_blocks_note" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_faq_items_order_idx" ON "product_pages_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_faq_items_parent_id_idx" ON "product_pages_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_faq_order_idx" ON "product_pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_faq_parent_id_idx" ON "product_pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_faq_path_idx" ON "product_pages_blocks_faq" USING btree ("_path");
  CREATE INDEX "product_pages_blocks_cta_order_idx" ON "product_pages_blocks_cta" USING btree ("_order");
  CREATE INDEX "product_pages_blocks_cta_parent_id_idx" ON "product_pages_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "product_pages_blocks_cta_path_idx" ON "product_pages_blocks_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "product_pages_slug_idx" ON "product_pages" USING btree ("slug");
  CREATE INDEX "product_pages_hidden_idx" ON "product_pages" USING btree ("hidden");
  CREATE INDEX "product_pages_meta_meta_image_idx" ON "product_pages" USING btree ("meta_image_id");
  CREATE INDEX "product_pages_updated_at_idx" ON "product_pages" USING btree ("updated_at");
  CREATE INDEX "product_pages_created_at_idx" ON "product_pages" USING btree ("created_at");
  CREATE INDEX "product_pages_rels_order_idx" ON "product_pages_rels" USING btree ("order");
  CREATE INDEX "product_pages_rels_parent_idx" ON "product_pages_rels" USING btree ("parent_id");
  CREATE INDEX "product_pages_rels_path_idx" ON "product_pages_rels" USING btree ("path");
  CREATE INDEX "product_pages_rels_industries_id_idx" ON "product_pages_rels" USING btree ("industries_id");
  CREATE INDEX "product_pages_rels_product_pages_id_idx" ON "product_pages_rels" USING btree ("product_pages_id");
  CREATE INDEX "industries_blocks_hero_order_idx" ON "industries_blocks_hero" USING btree ("_order");
  CREATE INDEX "industries_blocks_hero_parent_id_idx" ON "industries_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_hero_path_idx" ON "industries_blocks_hero" USING btree ("_path");
  CREATE INDEX "industries_blocks_features_items_order_idx" ON "industries_blocks_features_items" USING btree ("_order");
  CREATE INDEX "industries_blocks_features_items_parent_id_idx" ON "industries_blocks_features_items" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_features_order_idx" ON "industries_blocks_features" USING btree ("_order");
  CREATE INDEX "industries_blocks_features_parent_id_idx" ON "industries_blocks_features" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_features_path_idx" ON "industries_blocks_features" USING btree ("_path");
  CREATE INDEX "industries_blocks_sections_items_order_idx" ON "industries_blocks_sections_items" USING btree ("_order");
  CREATE INDEX "industries_blocks_sections_items_parent_id_idx" ON "industries_blocks_sections_items" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_sections_order_idx" ON "industries_blocks_sections" USING btree ("_order");
  CREATE INDEX "industries_blocks_sections_parent_id_idx" ON "industries_blocks_sections" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_sections_path_idx" ON "industries_blocks_sections" USING btree ("_path");
  CREATE INDEX "industries_blocks_steps_items_order_idx" ON "industries_blocks_steps_items" USING btree ("_order");
  CREATE INDEX "industries_blocks_steps_items_parent_id_idx" ON "industries_blocks_steps_items" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_steps_order_idx" ON "industries_blocks_steps" USING btree ("_order");
  CREATE INDEX "industries_blocks_steps_parent_id_idx" ON "industries_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_steps_path_idx" ON "industries_blocks_steps" USING btree ("_path");
  CREATE INDEX "industries_blocks_documents_groups_documents_order_idx" ON "industries_blocks_documents_groups_documents" USING btree ("_order");
  CREATE INDEX "industries_blocks_documents_groups_documents_parent_id_idx" ON "industries_blocks_documents_groups_documents" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_documents_groups_order_idx" ON "industries_blocks_documents_groups" USING btree ("_order");
  CREATE INDEX "industries_blocks_documents_groups_parent_id_idx" ON "industries_blocks_documents_groups" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_documents_order_idx" ON "industries_blocks_documents" USING btree ("_order");
  CREATE INDEX "industries_blocks_documents_parent_id_idx" ON "industries_blocks_documents" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_documents_path_idx" ON "industries_blocks_documents" USING btree ("_path");
  CREATE INDEX "industries_blocks_workflow_participants_order_idx" ON "industries_blocks_workflow_participants" USING btree ("_order");
  CREATE INDEX "industries_blocks_workflow_participants_parent_id_idx" ON "industries_blocks_workflow_participants" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_workflow_points_order_idx" ON "industries_blocks_workflow_points" USING btree ("_order");
  CREATE INDEX "industries_blocks_workflow_points_parent_id_idx" ON "industries_blocks_workflow_points" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_workflow_order_idx" ON "industries_blocks_workflow" USING btree ("_order");
  CREATE INDEX "industries_blocks_workflow_parent_id_idx" ON "industries_blocks_workflow" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_workflow_path_idx" ON "industries_blocks_workflow" USING btree ("_path");
  CREATE INDEX "industries_blocks_statement_points_order_idx" ON "industries_blocks_statement_points" USING btree ("_order");
  CREATE INDEX "industries_blocks_statement_points_parent_id_idx" ON "industries_blocks_statement_points" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_statement_order_idx" ON "industries_blocks_statement" USING btree ("_order");
  CREATE INDEX "industries_blocks_statement_parent_id_idx" ON "industries_blocks_statement" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_statement_path_idx" ON "industries_blocks_statement" USING btree ("_path");
  CREATE INDEX "industries_blocks_links_order_idx" ON "industries_blocks_links" USING btree ("_order");
  CREATE INDEX "industries_blocks_links_parent_id_idx" ON "industries_blocks_links" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_links_path_idx" ON "industries_blocks_links" USING btree ("_path");
  CREATE INDEX "industries_blocks_note_order_idx" ON "industries_blocks_note" USING btree ("_order");
  CREATE INDEX "industries_blocks_note_parent_id_idx" ON "industries_blocks_note" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_note_path_idx" ON "industries_blocks_note" USING btree ("_path");
  CREATE INDEX "industries_blocks_faq_items_order_idx" ON "industries_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "industries_blocks_faq_items_parent_id_idx" ON "industries_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_faq_order_idx" ON "industries_blocks_faq" USING btree ("_order");
  CREATE INDEX "industries_blocks_faq_parent_id_idx" ON "industries_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_faq_path_idx" ON "industries_blocks_faq" USING btree ("_path");
  CREATE INDEX "industries_blocks_cta_order_idx" ON "industries_blocks_cta" USING btree ("_order");
  CREATE INDEX "industries_blocks_cta_parent_id_idx" ON "industries_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "industries_blocks_cta_path_idx" ON "industries_blocks_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "industries_slug_idx" ON "industries" USING btree ("slug");
  CREATE INDEX "industries_hidden_idx" ON "industries" USING btree ("hidden");
  CREATE INDEX "industries_meta_meta_image_idx" ON "industries" USING btree ("meta_image_id");
  CREATE INDEX "industries_updated_at_idx" ON "industries" USING btree ("updated_at");
  CREATE INDEX "industries_created_at_idx" ON "industries" USING btree ("created_at");
  CREATE INDEX "industries_rels_order_idx" ON "industries_rels" USING btree ("order");
  CREATE INDEX "industries_rels_parent_idx" ON "industries_rels" USING btree ("parent_id");
  CREATE INDEX "industries_rels_path_idx" ON "industries_rels" USING btree ("path");
  CREATE INDEX "industries_rels_industries_id_idx" ON "industries_rels" USING btree ("industries_id");
  CREATE INDEX "industries_rels_product_pages_id_idx" ON "industries_rels" USING btree ("product_pages_id");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_hidden_idx" ON "pages" USING btree ("hidden");
  CREATE INDEX "pages_meta_meta_image_idx" ON "pages" USING btree ("meta_image_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "plans_currency_prices_order_idx" ON "plans_currency_prices" USING btree ("_order");
  CREATE INDEX "plans_currency_prices_parent_id_idx" ON "plans_currency_prices" USING btree ("_parent_id");
  CREATE INDEX "plans_currency_prices_currency_idx" ON "plans_currency_prices" USING btree ("currency_id");
  CREATE INDEX "plans_features_order_idx" ON "plans_features" USING btree ("_order");
  CREATE INDEX "plans_features_parent_id_idx" ON "plans_features" USING btree ("_parent_id");
  CREATE INDEX "plans_updated_at_idx" ON "plans" USING btree ("updated_at");
  CREATE INDEX "plans_created_at_idx" ON "plans" USING btree ("created_at");
  CREATE UNIQUE INDEX "countries_country_idx" ON "countries" USING btree ("country");
  CREATE INDEX "countries_currency_idx" ON "countries" USING btree ("currency_id");
  CREATE INDEX "countries_updated_at_idx" ON "countries" USING btree ("updated_at");
  CREATE INDEX "countries_created_at_idx" ON "countries" USING btree ("created_at");
  CREATE UNIQUE INDEX "currencies_code_idx" ON "currencies" USING btree ("code");
  CREATE INDEX "currencies_updated_at_idx" ON "currencies" USING btree ("updated_at");
  CREATE INDEX "currencies_created_at_idx" ON "currencies" USING btree ("created_at");
  CREATE INDEX "customers_email_idx" ON "customers" USING btree ("email");
  CREATE UNIQUE INDEX "customers_stripe_customer_id_idx" ON "customers" USING btree ("stripe_customer_id");
  CREATE INDEX "customers_stripe_subscription_id_idx" ON "customers" USING btree ("stripe_subscription_id");
  CREATE INDEX "customers_plan_idx" ON "customers" USING btree ("plan_id");
  CREATE INDEX "customers_status_idx" ON "customers" USING btree ("status");
  CREATE INDEX "customers_updated_at_idx" ON "customers" USING btree ("updated_at");
  CREATE INDEX "customers_created_at_idx" ON "customers" USING btree ("created_at");
  CREATE INDEX "checkout_requests_identifiers_order_idx" ON "checkout_requests_identifiers" USING btree ("_order");
  CREATE INDEX "checkout_requests_identifiers_parent_id_idx" ON "checkout_requests_identifiers" USING btree ("_parent_id");
  CREATE INDEX "checkout_requests_account_type_idx" ON "checkout_requests" USING btree ("account_type");
  CREATE INDEX "checkout_requests_email_idx" ON "checkout_requests" USING btree ("email");
  CREATE INDEX "checkout_requests_plan_idx" ON "checkout_requests" USING btree ("plan_id");
  CREATE INDEX "checkout_requests_status_idx" ON "checkout_requests" USING btree ("status");
  CREATE INDEX "checkout_requests_stripe_session_id_idx" ON "checkout_requests" USING btree ("stripe_session_id");
  CREATE INDEX "checkout_requests_updated_at_idx" ON "checkout_requests" USING btree ("updated_at");
  CREATE INDEX "checkout_requests_created_at_idx" ON "checkout_requests" USING btree ("created_at");
  CREATE INDEX "contact_submissions_updated_at_idx" ON "contact_submissions" USING btree ("updated_at");
  CREATE INDEX "contact_submissions_created_at_idx" ON "contact_submissions" USING btree ("created_at");
  CREATE INDEX "email_templates_recipients_order_idx" ON "email_templates_recipients" USING btree ("_order");
  CREATE INDEX "email_templates_recipients_parent_id_idx" ON "email_templates_recipients" USING btree ("_parent_id");
  CREATE INDEX "email_templates_updated_at_idx" ON "email_templates" USING btree ("updated_at");
  CREATE INDEX "email_templates_created_at_idx" ON "email_templates" USING btree ("created_at");
  CREATE INDEX "email_verifications_email_idx" ON "email_verifications" USING btree ("email");
  CREATE INDEX "email_verifications_updated_at_idx" ON "email_verifications" USING btree ("updated_at");
  CREATE INDEX "email_verifications_created_at_idx" ON "email_verifications" USING btree ("created_at");
  CREATE INDEX "email_checks_ip_hash_idx" ON "email_checks" USING btree ("ip_hash");
  CREATE INDEX "email_checks_updated_at_idx" ON "email_checks" USING btree ("updated_at");
  CREATE INDEX "email_checks_created_at_idx" ON "email_checks" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_product_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("product_pages_id");
  CREATE INDEX "payload_locked_documents_rels_industries_id_idx" ON "payload_locked_documents_rels" USING btree ("industries_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_plans_id_idx" ON "payload_locked_documents_rels" USING btree ("plans_id");
  CREATE INDEX "payload_locked_documents_rels_countries_id_idx" ON "payload_locked_documents_rels" USING btree ("countries_id");
  CREATE INDEX "payload_locked_documents_rels_currencies_id_idx" ON "payload_locked_documents_rels" USING btree ("currencies_id");
  CREATE INDEX "payload_locked_documents_rels_customers_id_idx" ON "payload_locked_documents_rels" USING btree ("customers_id");
  CREATE INDEX "payload_locked_documents_rels_checkout_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("checkout_requests_id");
  CREATE INDEX "payload_locked_documents_rels_contact_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("contact_submissions_id");
  CREATE INDEX "payload_locked_documents_rels_email_templates_id_idx" ON "payload_locked_documents_rels" USING btree ("email_templates_id");
  CREATE INDEX "payload_locked_documents_rels_email_verifications_id_idx" ON "payload_locked_documents_rels" USING btree ("email_verifications_id");
  CREATE INDEX "payload_locked_documents_rels_email_checks_id_idx" ON "payload_locked_documents_rels" USING btree ("email_checks_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "home_page_blocks_hero_order_idx" ON "home_page_blocks_hero" USING btree ("_order");
  CREATE INDEX "home_page_blocks_hero_parent_id_idx" ON "home_page_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_path_idx" ON "home_page_blocks_hero" USING btree ("_path");
  CREATE INDEX "home_page_blocks_trust_logos_order_idx" ON "home_page_blocks_trust_logos" USING btree ("_order");
  CREATE INDEX "home_page_blocks_trust_logos_parent_id_idx" ON "home_page_blocks_trust_logos" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_trust_badges_order_idx" ON "home_page_blocks_trust_badges" USING btree ("_order");
  CREATE INDEX "home_page_blocks_trust_badges_parent_id_idx" ON "home_page_blocks_trust_badges" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_trust_order_idx" ON "home_page_blocks_trust" USING btree ("_order");
  CREATE INDEX "home_page_blocks_trust_parent_id_idx" ON "home_page_blocks_trust" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_trust_path_idx" ON "home_page_blocks_trust" USING btree ("_path");
  CREATE INDEX "home_page_blocks_journey_steps_order_idx" ON "home_page_blocks_journey_steps" USING btree ("_order");
  CREATE INDEX "home_page_blocks_journey_steps_parent_id_idx" ON "home_page_blocks_journey_steps" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_journey_order_idx" ON "home_page_blocks_journey" USING btree ("_order");
  CREATE INDEX "home_page_blocks_journey_parent_id_idx" ON "home_page_blocks_journey" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_journey_path_idx" ON "home_page_blocks_journey" USING btree ("_path");
  CREATE INDEX "home_page_blocks_features_items_order_idx" ON "home_page_blocks_features_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_features_items_parent_id_idx" ON "home_page_blocks_features_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_features_order_idx" ON "home_page_blocks_features" USING btree ("_order");
  CREATE INDEX "home_page_blocks_features_parent_id_idx" ON "home_page_blocks_features" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_features_path_idx" ON "home_page_blocks_features" USING btree ("_path");
  CREATE INDEX "home_page_blocks_sections_items_order_idx" ON "home_page_blocks_sections_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_sections_items_parent_id_idx" ON "home_page_blocks_sections_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_sections_order_idx" ON "home_page_blocks_sections" USING btree ("_order");
  CREATE INDEX "home_page_blocks_sections_parent_id_idx" ON "home_page_blocks_sections" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_sections_path_idx" ON "home_page_blocks_sections" USING btree ("_path");
  CREATE INDEX "home_page_blocks_statement_points_order_idx" ON "home_page_blocks_statement_points" USING btree ("_order");
  CREATE INDEX "home_page_blocks_statement_points_parent_id_idx" ON "home_page_blocks_statement_points" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_statement_order_idx" ON "home_page_blocks_statement" USING btree ("_order");
  CREATE INDEX "home_page_blocks_statement_parent_id_idx" ON "home_page_blocks_statement" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_statement_path_idx" ON "home_page_blocks_statement" USING btree ("_path");
  CREATE INDEX "home_page_blocks_testimonials_items_order_idx" ON "home_page_blocks_testimonials_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_testimonials_items_parent_id_idx" ON "home_page_blocks_testimonials_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_testimonials_order_idx" ON "home_page_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "home_page_blocks_testimonials_parent_id_idx" ON "home_page_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_testimonials_path_idx" ON "home_page_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "home_page_blocks_industry_showcase_order_idx" ON "home_page_blocks_industry_showcase" USING btree ("_order");
  CREATE INDEX "home_page_blocks_industry_showcase_parent_id_idx" ON "home_page_blocks_industry_showcase" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_industry_showcase_path_idx" ON "home_page_blocks_industry_showcase" USING btree ("_path");
  CREATE INDEX "home_page_blocks_pricing_preview_trial_points_order_idx" ON "home_page_blocks_pricing_preview_trial_points" USING btree ("_order");
  CREATE INDEX "home_page_blocks_pricing_preview_trial_points_parent_id_idx" ON "home_page_blocks_pricing_preview_trial_points" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_pricing_preview_order_idx" ON "home_page_blocks_pricing_preview" USING btree ("_order");
  CREATE INDEX "home_page_blocks_pricing_preview_parent_id_idx" ON "home_page_blocks_pricing_preview" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_pricing_preview_path_idx" ON "home_page_blocks_pricing_preview" USING btree ("_path");
  CREATE INDEX "home_page_blocks_steps_items_order_idx" ON "home_page_blocks_steps_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_steps_items_parent_id_idx" ON "home_page_blocks_steps_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_steps_order_idx" ON "home_page_blocks_steps" USING btree ("_order");
  CREATE INDEX "home_page_blocks_steps_parent_id_idx" ON "home_page_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_steps_path_idx" ON "home_page_blocks_steps" USING btree ("_path");
  CREATE INDEX "home_page_blocks_documents_groups_documents_order_idx" ON "home_page_blocks_documents_groups_documents" USING btree ("_order");
  CREATE INDEX "home_page_blocks_documents_groups_documents_parent_id_idx" ON "home_page_blocks_documents_groups_documents" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_documents_groups_order_idx" ON "home_page_blocks_documents_groups" USING btree ("_order");
  CREATE INDEX "home_page_blocks_documents_groups_parent_id_idx" ON "home_page_blocks_documents_groups" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_documents_order_idx" ON "home_page_blocks_documents" USING btree ("_order");
  CREATE INDEX "home_page_blocks_documents_parent_id_idx" ON "home_page_blocks_documents" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_documents_path_idx" ON "home_page_blocks_documents" USING btree ("_path");
  CREATE INDEX "home_page_blocks_workflow_participants_order_idx" ON "home_page_blocks_workflow_participants" USING btree ("_order");
  CREATE INDEX "home_page_blocks_workflow_participants_parent_id_idx" ON "home_page_blocks_workflow_participants" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_workflow_points_order_idx" ON "home_page_blocks_workflow_points" USING btree ("_order");
  CREATE INDEX "home_page_blocks_workflow_points_parent_id_idx" ON "home_page_blocks_workflow_points" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_workflow_order_idx" ON "home_page_blocks_workflow" USING btree ("_order");
  CREATE INDEX "home_page_blocks_workflow_parent_id_idx" ON "home_page_blocks_workflow" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_workflow_path_idx" ON "home_page_blocks_workflow" USING btree ("_path");
  CREATE INDEX "home_page_blocks_links_order_idx" ON "home_page_blocks_links" USING btree ("_order");
  CREATE INDEX "home_page_blocks_links_parent_id_idx" ON "home_page_blocks_links" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_links_path_idx" ON "home_page_blocks_links" USING btree ("_path");
  CREATE INDEX "home_page_blocks_note_order_idx" ON "home_page_blocks_note" USING btree ("_order");
  CREATE INDEX "home_page_blocks_note_parent_id_idx" ON "home_page_blocks_note" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_note_path_idx" ON "home_page_blocks_note" USING btree ("_path");
  CREATE INDEX "home_page_blocks_faq_items_order_idx" ON "home_page_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_faq_items_parent_id_idx" ON "home_page_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_faq_order_idx" ON "home_page_blocks_faq" USING btree ("_order");
  CREATE INDEX "home_page_blocks_faq_parent_id_idx" ON "home_page_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_faq_path_idx" ON "home_page_blocks_faq" USING btree ("_path");
  CREATE INDEX "home_page_blocks_cta_order_idx" ON "home_page_blocks_cta" USING btree ("_order");
  CREATE INDEX "home_page_blocks_cta_parent_id_idx" ON "home_page_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_cta_path_idx" ON "home_page_blocks_cta" USING btree ("_path");
  CREATE INDEX "home_page_meta_meta_image_idx" ON "home_page" USING btree ("meta_image_id");
  CREATE INDEX "home_page_rels_order_idx" ON "home_page_rels" USING btree ("order");
  CREATE INDEX "home_page_rels_parent_idx" ON "home_page_rels" USING btree ("parent_id");
  CREATE INDEX "home_page_rels_path_idx" ON "home_page_rels" USING btree ("path");
  CREATE INDEX "home_page_rels_industries_id_idx" ON "home_page_rels" USING btree ("industries_id");
  CREATE INDEX "home_page_rels_product_pages_id_idx" ON "home_page_rels" USING btree ("product_pages_id");
  CREATE INDEX "header_nav_links_order_idx" ON "header_nav_links" USING btree ("_order");
  CREATE INDEX "header_nav_links_parent_id_idx" ON "header_nav_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "footer_columns" USING btree ("_parent_id");
  CREATE INDEX "footer_socials_order_idx" ON "footer_socials" USING btree ("_order");
  CREATE INDEX "footer_socials_parent_id_idx" ON "footer_socials" USING btree ("_parent_id");
  CREATE INDEX "seo_default_image_idx" ON "seo" USING btree ("default_image_id");
  CREATE INDEX "seo_logo_idx" ON "seo" USING btree ("logo_id");
  CREATE INDEX "seo_pricing_pricing_image_idx" ON "seo" USING btree ("pricing_image_id");
  CREATE INDEX "seo_contact_contact_image_idx" ON "seo" USING btree ("contact_image_id");
  CREATE INDEX "seo_industries_industries_image_idx" ON "seo" USING btree ("industries_image_id");
  CREATE INDEX "seo_start_trial_start_trial_image_idx" ON "seo" USING btree ("start_trial_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "product_pages_blocks_hero" CASCADE;
  DROP TABLE "product_pages_blocks_features_items" CASCADE;
  DROP TABLE "product_pages_blocks_features" CASCADE;
  DROP TABLE "product_pages_blocks_sections_items" CASCADE;
  DROP TABLE "product_pages_blocks_sections" CASCADE;
  DROP TABLE "product_pages_blocks_steps_items" CASCADE;
  DROP TABLE "product_pages_blocks_steps" CASCADE;
  DROP TABLE "product_pages_blocks_documents_groups_documents" CASCADE;
  DROP TABLE "product_pages_blocks_documents_groups" CASCADE;
  DROP TABLE "product_pages_blocks_documents" CASCADE;
  DROP TABLE "product_pages_blocks_workflow_participants" CASCADE;
  DROP TABLE "product_pages_blocks_workflow_points" CASCADE;
  DROP TABLE "product_pages_blocks_workflow" CASCADE;
  DROP TABLE "product_pages_blocks_statement_points" CASCADE;
  DROP TABLE "product_pages_blocks_statement" CASCADE;
  DROP TABLE "product_pages_blocks_links" CASCADE;
  DROP TABLE "product_pages_blocks_note" CASCADE;
  DROP TABLE "product_pages_blocks_faq_items" CASCADE;
  DROP TABLE "product_pages_blocks_faq" CASCADE;
  DROP TABLE "product_pages_blocks_cta" CASCADE;
  DROP TABLE "product_pages" CASCADE;
  DROP TABLE "product_pages_rels" CASCADE;
  DROP TABLE "industries_blocks_hero" CASCADE;
  DROP TABLE "industries_blocks_features_items" CASCADE;
  DROP TABLE "industries_blocks_features" CASCADE;
  DROP TABLE "industries_blocks_sections_items" CASCADE;
  DROP TABLE "industries_blocks_sections" CASCADE;
  DROP TABLE "industries_blocks_steps_items" CASCADE;
  DROP TABLE "industries_blocks_steps" CASCADE;
  DROP TABLE "industries_blocks_documents_groups_documents" CASCADE;
  DROP TABLE "industries_blocks_documents_groups" CASCADE;
  DROP TABLE "industries_blocks_documents" CASCADE;
  DROP TABLE "industries_blocks_workflow_participants" CASCADE;
  DROP TABLE "industries_blocks_workflow_points" CASCADE;
  DROP TABLE "industries_blocks_workflow" CASCADE;
  DROP TABLE "industries_blocks_statement_points" CASCADE;
  DROP TABLE "industries_blocks_statement" CASCADE;
  DROP TABLE "industries_blocks_links" CASCADE;
  DROP TABLE "industries_blocks_note" CASCADE;
  DROP TABLE "industries_blocks_faq_items" CASCADE;
  DROP TABLE "industries_blocks_faq" CASCADE;
  DROP TABLE "industries_blocks_cta" CASCADE;
  DROP TABLE "industries" CASCADE;
  DROP TABLE "industries_rels" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "plans_currency_prices" CASCADE;
  DROP TABLE "plans_features" CASCADE;
  DROP TABLE "plans" CASCADE;
  DROP TABLE "countries" CASCADE;
  DROP TABLE "currencies" CASCADE;
  DROP TABLE "customers" CASCADE;
  DROP TABLE "checkout_requests_identifiers" CASCADE;
  DROP TABLE "checkout_requests" CASCADE;
  DROP TABLE "contact_submissions" CASCADE;
  DROP TABLE "email_templates_recipients" CASCADE;
  DROP TABLE "email_templates" CASCADE;
  DROP TABLE "email_verifications" CASCADE;
  DROP TABLE "email_checks" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "home_page_blocks_hero" CASCADE;
  DROP TABLE "home_page_blocks_trust_logos" CASCADE;
  DROP TABLE "home_page_blocks_trust_badges" CASCADE;
  DROP TABLE "home_page_blocks_trust" CASCADE;
  DROP TABLE "home_page_blocks_journey_steps" CASCADE;
  DROP TABLE "home_page_blocks_journey" CASCADE;
  DROP TABLE "home_page_blocks_features_items" CASCADE;
  DROP TABLE "home_page_blocks_features" CASCADE;
  DROP TABLE "home_page_blocks_sections_items" CASCADE;
  DROP TABLE "home_page_blocks_sections" CASCADE;
  DROP TABLE "home_page_blocks_statement_points" CASCADE;
  DROP TABLE "home_page_blocks_statement" CASCADE;
  DROP TABLE "home_page_blocks_testimonials_items" CASCADE;
  DROP TABLE "home_page_blocks_testimonials" CASCADE;
  DROP TABLE "home_page_blocks_industry_showcase" CASCADE;
  DROP TABLE "home_page_blocks_pricing_preview_trial_points" CASCADE;
  DROP TABLE "home_page_blocks_pricing_preview" CASCADE;
  DROP TABLE "home_page_blocks_steps_items" CASCADE;
  DROP TABLE "home_page_blocks_steps" CASCADE;
  DROP TABLE "home_page_blocks_documents_groups_documents" CASCADE;
  DROP TABLE "home_page_blocks_documents_groups" CASCADE;
  DROP TABLE "home_page_blocks_documents" CASCADE;
  DROP TABLE "home_page_blocks_workflow_participants" CASCADE;
  DROP TABLE "home_page_blocks_workflow_points" CASCADE;
  DROP TABLE "home_page_blocks_workflow" CASCADE;
  DROP TABLE "home_page_blocks_links" CASCADE;
  DROP TABLE "home_page_blocks_note" CASCADE;
  DROP TABLE "home_page_blocks_faq_items" CASCADE;
  DROP TABLE "home_page_blocks_faq" CASCADE;
  DROP TABLE "home_page_blocks_cta" CASCADE;
  DROP TABLE "home_page" CASCADE;
  DROP TABLE "home_page_rels" CASCADE;
  DROP TABLE "header_nav_links" CASCADE;
  DROP TABLE "header" CASCADE;
  DROP TABLE "footer_columns_links" CASCADE;
  DROP TABLE "footer_columns" CASCADE;
  DROP TABLE "footer_socials" CASCADE;
  DROP TABLE "footer" CASCADE;
  DROP TABLE "seo" CASCADE;
  DROP TABLE "email_settings" CASCADE;
  DROP TYPE "public"."enum_product_pages_blocks_hero_variant";
  DROP TYPE "public"."enum_product_pages_blocks_hero_preview";
  DROP TYPE "public"."enum_product_pages_blocks_hero_secondary";
  DROP TYPE "public"."enum_product_pages_blocks_features_items_icon";
  DROP TYPE "public"."enum_product_pages_blocks_features_items_preview";
  DROP TYPE "public"."enum_product_pages_blocks_features_variant";
  DROP TYPE "public"."enum_product_pages_blocks_sections_variant";
  DROP TYPE "public"."enum_product_pages_blocks_steps_variant";
  DROP TYPE "public"."enum_product_pages_blocks_documents_variant";
  DROP TYPE "public"."enum_product_pages_blocks_workflow_participants_action";
  DROP TYPE "public"."enum_product_pages_blocks_workflow_variant";
  DROP TYPE "public"."enum_product_pages_blocks_statement_variant";
  DROP TYPE "public"."enum_product_pages_blocks_links_variant";
  DROP TYPE "public"."enum_product_pages_blocks_cta_variant";
  DROP TYPE "public"."enum_product_pages_icon";
  DROP TYPE "public"."enum_industries_blocks_hero_variant";
  DROP TYPE "public"."enum_industries_blocks_hero_preview";
  DROP TYPE "public"."enum_industries_blocks_hero_secondary";
  DROP TYPE "public"."enum_industries_blocks_features_items_icon";
  DROP TYPE "public"."enum_industries_blocks_features_items_preview";
  DROP TYPE "public"."enum_industries_blocks_features_variant";
  DROP TYPE "public"."enum_industries_blocks_sections_variant";
  DROP TYPE "public"."enum_industries_blocks_steps_variant";
  DROP TYPE "public"."enum_industries_blocks_documents_variant";
  DROP TYPE "public"."enum_industries_blocks_workflow_participants_action";
  DROP TYPE "public"."enum_industries_blocks_workflow_variant";
  DROP TYPE "public"."enum_industries_blocks_statement_variant";
  DROP TYPE "public"."enum_industries_blocks_links_variant";
  DROP TYPE "public"."enum_industries_blocks_cta_variant";
  DROP TYPE "public"."enum_industries_icon";
  DROP TYPE "public"."enum_countries_country";
  DROP TYPE "public"."enum_currencies_code";
  DROP TYPE "public"."enum_customers_account_type";
  DROP TYPE "public"."enum_customers_interval";
  DROP TYPE "public"."enum_customers_status";
  DROP TYPE "public"."enum_checkout_requests_account_type";
  DROP TYPE "public"."enum_checkout_requests_business_type";
  DROP TYPE "public"."enum_checkout_requests_interval";
  DROP TYPE "public"."enum_checkout_requests_status";
  DROP TYPE "public"."enum_contact_submissions_enquiry_type";
  DROP TYPE "public"."enum_email_templates_purpose";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_home_page_blocks_hero_variant";
  DROP TYPE "public"."enum_home_page_blocks_hero_preview";
  DROP TYPE "public"."enum_home_page_blocks_hero_secondary";
  DROP TYPE "public"."enum_home_page_blocks_trust_badges_icon";
  DROP TYPE "public"."enum_home_page_blocks_journey_steps_preview";
  DROP TYPE "public"."enum_home_page_blocks_features_items_icon";
  DROP TYPE "public"."enum_home_page_blocks_features_items_preview";
  DROP TYPE "public"."enum_home_page_blocks_features_variant";
  DROP TYPE "public"."enum_home_page_blocks_sections_variant";
  DROP TYPE "public"."enum_home_page_blocks_statement_variant";
  DROP TYPE "public"."enum_home_page_blocks_steps_variant";
  DROP TYPE "public"."enum_home_page_blocks_documents_variant";
  DROP TYPE "public"."enum_home_page_blocks_workflow_participants_action";
  DROP TYPE "public"."enum_home_page_blocks_workflow_variant";
  DROP TYPE "public"."enum_home_page_blocks_links_variant";
  DROP TYPE "public"."enum_home_page_blocks_cta_variant";
  DROP TYPE "public"."enum_footer_socials_platform";`)
}
