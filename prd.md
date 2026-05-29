PRD - PROJECT REQUIREMENTS DOCUMENT
AutoInsight AI
Upload CSV -> Instant AI Dashboard & Insights
Product Vision
Membantu user non-teknis dan pemula data analyst mengubah file CSV apa pun menjadi dashboard interaktif, KPI, insight bisnis, dan rekomendasi analisis secara otomatis menggunakan AI.

Item	Detail
Document Type	Product Requirements Document
Project Name	AutoInsight AI
Version	1.0 - MVP Planning
Prepared For	Portfolio Project - Data Analyst / Fullstack AI Analytics
Prepared By	Kgs Muhammad Luthfi Khailani
Recommended Stack	Next.js, Supabase, Gemini/OpenAI API, PapaParse, Apache ECharts, Vercel
Date	28 May 2026

 
Table of Contents
•	1. Overview
•	2. Requirements
•	3. Core Features
•	4. User Flow
•	5. Architecture
•	6. Database Schema
•	7. Design & Technical Constraints
•	8. AI Logic & Dashboard Generation Rules
•	9. Acceptance Criteria
•	10. Roadmap & Future Enhancements
 
1. Overview
AutoInsight AI adalah aplikasi web berbasis AI yang memungkinkan user mengupload file CSV apa pun, lalu sistem secara otomatis menginspeksi struktur data, mendeteksi tipe kolom, membuat rekomendasi KPI, menghasilkan chart yang sesuai, dan menampilkan insight bisnis dalam bentuk dashboard interaktif.
Masalah utama yang ingin diselesaikan adalah banyak pengguna memiliki data dalam format CSV, tetapi tidak selalu memiliki kemampuan teknis untuk membersihkan data, menentukan KPI, memilih visualisasi yang tepat, atau menyusun insight yang mudah dipahami. AutoInsight AI mempersingkat proses tersebut dari analisis manual menjadi workflow otomatis berbasis AI dan rule engine.
Project ini dirancang sebagai portfolio yang menunjukkan kemampuan dalam data analytics, AI integration, dashboard generation, fullstack development, product thinking, dan data product design. Sistem versi pertama akan fokus pada proses upload CSV, inspeksi dataset, rekomendasi dashboard, insight otomatis, serta penyimpanan riwayat dashboard untuk tiap user.
1.1 Product Statement
Statement
Upload any CSV. Get instant AI dashboards, KPIs, and insights.

1.2 Target User
Target User	Kebutuhan Utama
Data Analyst Pemula	Butuh alat untuk memahami dataset lebih cepat dan belajar memilih KPI/chart yang tepat.
Business Owner / UMKM	Memiliki data penjualan/pelanggan dalam CSV tetapi belum mampu membuat dashboard sendiri.
Student / Fresh Graduate	Ingin mengeksplorasi dataset dan belajar analisis data tanpa konfigurasi manual yang rumit.
Non-technical Team	Butuh ringkasan dan insight cepat dari data spreadsheet.

1.3 Goals
•	Mengubah file CSV menjadi dashboard otomatis tanpa coding.
•	Membantu user memahami struktur dataset melalui AI dataset inspection.
•	Membuat KPI, chart, dan insight sesuai konteks data user.
•	Menyediakan data quality report seperti missing values, duplicate rows, dan format data yang tidak konsisten.
•	Membangun project portfolio yang tampak seperti produk SaaS analytics modern, bukan dashboard statis biasa.
1.4 Non-Goals untuk MVP
•	Tidak menjalankan machine learning prediktif kompleks pada versi pertama.
•	Tidak melakukan auto-cleaning permanen tanpa persetujuan user.
•	Tidak mendukung upload file selain CSV pada MVP.
•	Tidak menggunakan n8n pada MVP inti; n8n dapat ditambahkan pada fase automation berikutnya.
•	Tidak menjamin insight bisnis 100% benar tanpa review user karena AI hanya membantu rekomendasi awal.
2. Requirements
Berikut adalah persyaratan tingkat tinggi untuk pengembangan AutoInsight AI. Requirements dibagi menjadi functional, non-functional, data, AI, dan security requirements.
2.1 Functional Requirements
ID	Requirement
FR-01	User dapat membuat akun dan login menggunakan email/password atau provider auth yang didukung Supabase.
FR-02	User dapat mengupload file CSV melalui drag-and-drop atau file picker.
FR-03	Sistem dapat membaca CSV dan menampilkan preview data sebelum analisis dijalankan.
FR-04	Sistem dapat mengidentifikasi kolom numerik, tanggal, kategori, teks, identifier, dan boolean.
FR-05	Sistem dapat menghasilkan data quality report seperti missing values, duplicate rows, unique values, dan potensi format invalid.
FR-06	AI dapat menghasilkan rekomendasi KPI, chart, dan insight berdasarkan metadata dataset.
FR-07	Frontend dapat merender dashboard secara dinamis berdasarkan dashboard config yang dihasilkan AI.
FR-08	User dapat melihat riwayat dataset yang pernah diupload dan membuka kembali dashboard hasil analisis.
FR-09	User dapat menghapus dataset dan dashboard miliknya sendiri.
FR-10	Sistem dapat menampilkan status proses seperti uploading, inspecting, generating, completed, atau failed.

2.2 Non-Functional Requirements
ID	Requirement
NFR-01	Aplikasi harus responsif, terutama optimal untuk desktop dan tetap nyaman di tablet/mobile.
NFR-02	Dashboard awal harus tampil dalam waktu yang wajar untuk file kecil-menengah, target MVP kurang dari 30 detik untuk sampai ke hasil AI.
NFR-03	API key AI tidak boleh disimpan di frontend. Semua request AI harus melalui backend/server route.
NFR-04	Output AI harus dipaksa dalam format JSON valid agar mudah dirender frontend.
NFR-05	Sistem harus memiliki fallback rule jika AI gagal memberikan chart config yang valid.
NFR-06	Setiap data user harus dipisahkan berdasarkan user_id agar user tidak melihat dataset milik user lain.

2.3 Data Requirements
•	Format input MVP: .csv.
•	Ukuran file MVP disarankan dibatasi, misalnya maksimal 5-10 MB untuk menjaga performa dan biaya AI.
•	Sistem tidak mengirim seluruh CSV besar ke AI. Sistem hanya mengirim metadata, ringkasan statistik, dan sample rows.
•	Perhitungan numerik utama seperti sum, average, count, min, max, dan grouping dilakukan oleh backend/rule engine, bukan oleh AI secara penuh.
•	AI bertugas merekomendasikan struktur dashboard dan menulis insight naratif berdasarkan hasil agregasi yang telah dihitung sistem.
2.4 AI Requirements
ID	Requirement
AIR-01	AI harus menerima input berupa metadata dataset: nama kolom, tipe kolom, sample rows, summary stats, missing values, dan unique count.
AIR-02	AI harus mengembalikan dataset_type, KPI recommendations, chart recommendations, insight summary, dan recommendations dalam format JSON.
AIR-03	AI tidak boleh mengarang kolom yang tidak ada dalam dataset.
AIR-04	AI harus memberikan alasan singkat untuk setiap chart yang direkomendasikan.
AIR-05	AI output wajib divalidasi oleh backend menggunakan schema validator sebelum disimpan.

3. Core Features
Fitur-fitur berikut merupakan cakupan utama MVP. Fokus MVP adalah membuat pengalaman end-to-end yang sederhana: upload CSV -> AI inspect -> dashboard otomatis -> insight muncul.
1. Smart CSV Upload
•	Drag-and-drop upload area dengan validasi file .csv.
•	Preview 10-50 baris pertama sebelum user menjalankan analisis.
•	Informasi dasar file: nama file, ukuran, jumlah baris, jumlah kolom.
•	Error state untuk format tidak valid atau CSV kosong.
2. AI Dataset Inspection
•	Sistem mendeteksi tipe kolom: date, number, category, text, identifier, boolean.
•	AI membantu memahami konteks dataset seperti sales, customer, HR, finance, marketing, inventory, atau generic dataset.
•	Sistem menampilkan ringkasan struktur dataset dalam panel Data Understanding.
3. Data Quality Detection
•	Mendeteksi missing values per kolom.
•	Mendeteksi duplicate rows.
•	Mendeteksi kolom yang berpotensi tidak konsisten, misalnya tanggal dengan banyak format.
•	Menampilkan data quality score sederhana dengan rekomendasi perbaikan.
4. Automatic KPI Generation
•	Sistem membuat KPI berdasarkan tipe dataset dan kolom yang tersedia.
•	Contoh KPI sales: total revenue, transaction count, average order value, top category.
•	Contoh KPI customer: total customers, active segment, churn rate jika kolom churn tersedia.
•	KPI dihitung oleh sistem berdasarkan data aktual, bukan hanya teks AI.
5. Automatic Chart Generation
•	Chart dibuat dinamis berdasarkan config JSON: line, bar, pie/donut, histogram, scatter, table summary.
•	Jika ada date + number, sistem memprioritaskan trend line chart.
•	Jika ada category + number, sistem membuat bar chart atau donut chart.
•	Jika ada dua numeric columns, sistem dapat membuat scatter plot.
6. AI Business Insights
•	AI membuat ringkasan insight dengan bahasa natural yang mudah dipahami.
•	Insight mencakup pola utama, tren, kategori terbaik/terburuk, potensi anomali, dan rekomendasi aksi.
•	Insight harus menyebutkan basis data yang digunakan, misalnya kolom dan agregasi yang relevan.
7. Interactive Dashboard Result
•	Dashboard menampilkan KPI cards, chart cards, insight panel, recommendation panel, dan data quality panel.
•	Dashboard mendukung filter dasar jika kolom tanggal/kategori tersedia.
•	Dashboard dapat disimpan dan dibuka kembali dari halaman history.
8. Dataset History
•	User dapat melihat daftar dataset yang pernah diupload.
•	Setiap dataset memiliki status analisis, tanggal upload, jumlah baris, jumlah kolom, dan tombol Open Dashboard.
•	User dapat menghapus dataset miliknya.
3.1 Feature Priority
Priority	Scope
Must Have	Upload CSV, preview data, inspect columns, generate KPI/chart config, render dashboard, AI insights, save history.
Should Have	Data quality score, filter dashboard, dashboard export screenshot/PDF, better error handling.
Could Have	Chat with your data, AI cleaning suggestions, scheduled reports, n8n automation, multi-file comparison.
Won't Have in MVP	Advanced ML forecasting, realtime streaming data, collaborative workspace, enterprise admin management.

4. User Flow
Alur penggunaan utama dibuat singkat dan mudah dipahami agar user non-teknis dapat langsung mendapatkan insight dari CSV.
4.1 Primary User Flow
1.	User membuka landing page AutoInsight AI.
2.	User login atau membuat akun.
3.	User masuk ke halaman Upload CSV.
4.	User mengupload file CSV melalui drag-and-drop.
5.	Sistem menampilkan preview data dan informasi dasar dataset.
6.	User klik tombol Generate Dashboard.
7.	Sistem membaca CSV, membuat metadata, melakukan data quality check, dan mengirim metadata ke AI.
8.	AI mengembalikan dashboard config, KPI, chart recommendations, dan insight naratif.
9.	Backend memvalidasi output AI dan menyimpan hasil ke Supabase.
10.	Website menampilkan dashboard interaktif yang sesuai dengan isi CSV user.
11.	User dapat membuka kembali hasil dashboard melalui halaman Dataset History.
4.2 Example Scenario
User	Dataset	Dashboard yang Dihasilkan
User A	Upload CSV transaksi penjualan	Sistem membuat revenue trend, total revenue, top product, sales by region, dan insight pertumbuhan penjualan.
User B	Upload CSV data pelanggan	Sistem membuat customer segmentation, distribution by city, churn/retention insight jika kolom tersedia, dan rekomendasi analisis pelanggan.
User C	Upload CSV banyak kolom campuran	Sistem mengklasifikasikan tipe kolom, memilih chart terbaik, menampilkan data quality issue, dan membuat dashboard generic yang relevan.

4.3 User Flow Diagram
User Login
  -> Upload CSV
  -> Preview Dataset
  -> Click Generate Dashboard
  -> Parse CSV & Build Metadata
  -> AI Inspect Dataset
  -> Generate KPI + Chart Config + Insights
  -> Validate AI JSON
  -> Save Result to Supabase
  -> Render Interactive Dashboard
  -> Save to Dataset History

5. Architecture
Arsitektur MVP dibuat sederhana tanpa n8n agar development lebih cepat dan fokus pada value utama: AI dashboard generation. n8n dapat ditambahkan pada fase berikutnya untuk automation seperti scheduled email report, report PDF, atau workflow background processing.
5.1 High-Level Architecture
User Browser
  -> Next.js Frontend
      -> CSV Upload & Preview
      -> Dynamic Dashboard Renderer
  -> Next.js API Routes / Server Actions
      -> CSV Metadata Builder
      -> Data Quality Engine
      -> AI Request Handler
      -> Dashboard Config Validator
  -> AI Provider
      -> Gemini API or OpenAI API
  -> Supabase
      -> Auth
      -> Database
      -> Storage
  -> Vercel Deployment

5.2 Sequence Diagram
sequenceDiagram
    participant User as User (Browser)
    participant UI as Frontend (Next.js)
    participant API as API Route / Backend Logic
    participant AI as Gemini/OpenAI API
    participant DB as Supabase DB & Storage

    Note over User, DB: Proses Generate Dashboard dari CSV

    User->>UI: Upload CSV
    UI->>UI: Parse & preview sample data
    UI->>API: Send file metadata, sample rows, summary stats
    API->>API: Detect column types & data quality
    API->>AI: Request dashboard config + insights
    AI-->>API: Return JSON recommendations
    API->>API: Validate JSON schema & calculate metrics
    API->>DB: Save dataset, columns, dashboard config, insights
    DB-->>API: Confirm saved result
    API-->>UI: Return dashboard_id and result
    UI-->>User: Render KPI cards, charts, data quality, AI insights

5.3 Component Responsibilities
Component	Responsibility
Next.js Frontend	Landing page, upload page, dataset preview, processing state, dashboard UI, dataset history.
Next.js API / Backend	CSV metadata processing, AI request, schema validation, aggregation calculation, Supabase interaction.
Supabase Auth	Login, register, session management, user isolation.
Supabase Storage	Optional storage for original CSV files or processed files.
Supabase Database	Store dataset metadata, columns, data quality report, dashboard config, chart config, insights, user history.
AI Provider	Generate dataset interpretation, recommended KPIs/charts, insight summaries, and recommendations.
Chart Renderer	Render dashboard from validated config using Apache ECharts or Recharts.

5.4 Data Processing Pipeline
Step	Stage	Description
1	Upload	User uploads CSV from browser.
2	Parse	Frontend/backend reads CSV and extracts rows/columns.
3	Profile	System detects data types, missing values, duplicate rows, unique count, min/max.
4	Summarize	System creates compact metadata and sample rows for AI.
5	AI Analyze	AI returns dataset type, KPI recommendations, charts, insights, and business recommendations.
6	Validate	Backend validates AI output against expected JSON schema.
7	Compute	Backend calculates KPI values and chart datasets from actual CSV rows.
8	Render	Frontend renders dynamic dashboard based on saved config and computed data.

6. Database Schema
Database menggunakan Supabase PostgreSQL. Skema dibuat untuk menyimpan user, dataset upload, metadata kolom, kualitas data, dashboard config, KPI, chart, dan insight AI.
6.1 ERD Mermaid
erDiagram
    users ||--o{ datasets : owns
    datasets ||--o{ dataset_columns : has
    datasets ||--o{ data_quality_reports : has
    datasets ||--o{ dashboard_configs : generates
    dashboard_configs ||--o{ dashboard_kpis : contains
    dashboard_configs ||--o{ dashboard_charts : contains
    dashboard_configs ||--o{ ai_insights : contains
    datasets ||--o{ processing_jobs : tracks

    users {
        uuid id PK
        string email
        string full_name
        datetime created_at
    }

    datasets {
        uuid id PK
        uuid user_id FK
        string file_name
        string file_url
        int row_count
        int column_count
        string dataset_type
        string status
        datetime created_at
    }

    dataset_columns {
        uuid id PK
        uuid dataset_id FK
        string column_name
        string detected_type
        int missing_count
        int unique_count
        text sample_values
    }

    data_quality_reports {
        uuid id PK
        uuid dataset_id FK
        int quality_score
        int duplicate_rows
        json issues
        json recommendations
        datetime created_at
    }

    dashboard_configs {
        uuid id PK
        uuid dataset_id FK
        string title
        string description
        json layout_config
        datetime created_at
    }

6.2 Main Tables
Table	Description
users / profiles	Menyimpan data user dan profil dasar. Pada Supabase bisa mengikuti auth.users + public.profiles.
datasets	Menyimpan metadata file CSV, status analisis, row count, column count, dataset type, dan owner user.
dataset_columns	Menyimpan daftar kolom, tipe data hasil deteksi, missing count, unique count, dan sample values.
data_quality_reports	Menyimpan data quality score, duplicate rows, issues, dan rekomendasi perbaikan.
dashboard_configs	Menyimpan judul dashboard, deskripsi, layout config, dan relasi ke dataset.
dashboard_kpis	Menyimpan daftar KPI yang direkomendasikan dan hasil perhitungan metric.
dashboard_charts	Menyimpan config chart seperti type, x-axis, y-axis, aggregation, title, dan chart data.
ai_insights	Menyimpan insight naratif, recommendation, anomaly notes, dan business summary dari AI.
processing_jobs	Menyimpan status proses: queued, processing, completed, failed, beserta error message jika ada.

6.3 Table Details
datasets
Field	Type	Description
id	uuid	Primary key.
user_id	uuid	Relasi ke user pemilik dataset.
file_name	text	Nama file CSV.
file_url	text	URL file di Supabase Storage jika file disimpan.
row_count	integer	Jumlah baris data.
column_count	integer	Jumlah kolom data.
dataset_type	text	Hasil klasifikasi AI, misalnya sales, customer, HR, finance, marketing, generic.
status	text	uploaded, inspecting, generating, completed, failed.
created_at	timestamp	Waktu upload.

dataset_columns
Field	Type	Description
id	uuid	Primary key.
dataset_id	uuid	Relasi ke datasets.
column_name	text	Nama kolom asli dari CSV.
detected_type	text	number, date, category, text, identifier, boolean.
missing_count	integer	Jumlah nilai kosong.
unique_count	integer	Jumlah nilai unik.
sample_values	jsonb	Contoh nilai dari kolom.

dashboard_kpis
Field	Type	Description
id	uuid	Primary key.
dashboard_id	uuid	Relasi ke dashboard_configs.
title	text	Nama KPI yang tampil di card.
metric_type	text	sum, avg, count, min, max, ratio.
source_column	text	Kolom sumber untuk perhitungan.
value	numeric/text	Nilai KPI hasil perhitungan.
description	text	Penjelasan singkat KPI.

dashboard_charts
Field	Type	Description
id	uuid	Primary key.
dashboard_id	uuid	Relasi ke dashboard_configs.
chart_type	text	line, bar, pie, donut, scatter, histogram, table.
title	text	Judul chart.
x_column	text	Kolom x-axis atau kategori.
y_column	text	Kolom y-axis atau metric.
aggregation	text	sum, avg, count, none.
chart_config	jsonb	Konfigurasi visual chart.
chart_data	jsonb	Data hasil agregasi untuk dirender.

ai_insights
Field	Type	Description
id	uuid	Primary key.
dashboard_id	uuid	Relasi ke dashboard_configs.
insight_type	text	summary, trend, anomaly, recommendation, data_quality.
title	text	Judul insight.
content	text	Isi insight naratif.
confidence	text	low, medium, high, optional untuk memberi sinyal ke user.

6.4 Supabase Storage
Gunakan storage bucket bernama datasets untuk menyimpan file CSV original jika diperlukan. Untuk MVP yang lebih sederhana, file dapat diproses langsung dan hanya metadata + dashboard result yang disimpan. Jika file disimpan, aktifkan Row Level Security agar user hanya dapat mengakses file miliknya sendiri.
7. Design & Technical Constraints
Bagian ini mengatur batasan teknis dan panduan desain yang harus dipatuhi agar hasil akhir terlihat profesional, modern, dan tidak tampak seperti UI generik buatan AI.
7.1 High-Level Technology
Layer	Recommendation
Frontend	Next.js dengan React dan Tailwind CSS.
Backend	Next.js API Routes atau Server Actions.
Database	Supabase PostgreSQL.
Auth	Supabase Auth.
Storage	Supabase Storage untuk CSV jika dibutuhkan.
CSV Parsing	PapaParse atau parser CSV backend.
Charts	Apache ECharts atau Recharts. ECharts direkomendasikan untuk dashboard analytics yang fleksibel.
AI	Gemini API untuk awal karena mudah dicoba; OpenAI API dapat dijadikan opsi alternatif untuk output yang lebih stabil.
Deployment	Vercel.
Automation Optional	n8n dapat ditambahkan di V2/V3 untuk scheduled report, email, PDF export, atau workflow background.

7.2 UI Style Direction
•	Style: Modern Minimal Analytics SaaS.
•	Kesan visual: clean, premium, rapi, professional, recruiter-friendly.
•	Warna utama: white, soft gray, slate, dan subtle blue accent.
•	Hindari UI yang terlalu futuristik, neon cyberpunk, 3D blob berlebihan, robot AI generik, dan gradient yang terlalu ramai.
•	Gunakan card rounded 2xl, soft shadow, grid layout, spacing lega, dan typography yang jelas.
•	Dashboard harus terasa seperti produk SaaS nyata, mirip kualitas visual modern tools seperti Linear, Vercel, Supabase, Rows, atau Ramp-style analytics.
7.3 Main Pages
Page	Core UI Elements
Landing Page	Hero section, value proposition, upload preview mockup, KPI/chart preview, AI insight panel, CTA.
Upload CSV Page	Drag-and-drop upload, file validation, preview table, column detection preview, Generate Dashboard button.
AI Processing Page	Step-by-step progress: reading CSV, detecting columns, checking quality, generating KPIs, building charts, writing insights.
Dashboard Result Page	KPI cards, line/bar/pie charts, data quality score, AI insight cards, recommendation panel, filters, export button.
Dataset History Page	List of previous uploads, status, created date, dataset type, row/column count, open dashboard action.

7.4 Typography Rules
•	Sans: Geist, Inter, or Aptos as fallback.
•	Mono: JetBrains Mono, ui-monospace, monospace for code/JSON previews.
•	Use clear hierarchy: hero headline 48-64 px, section heading 28-36 px, body 15-17 px, dashboard labels 12-14 px.
•	Avoid too many font weights. Use regular, medium, semibold, and bold only.
7.5 UI Prompt Template
Prompt berikut dapat digunakan untuk menghasilkan UI awal dengan vibe coding tool, lalu disesuaikan secara manual agar hasilnya tidak tampak generik.
A comprehensive high-end UI/UX SaaS web app design for "AutoInsight AI", an AI-powered CSV to dashboard generator for data analysts and business users.

Design style: clean modern analytics SaaS, premium but minimal, not futuristic, not overly colorful. Use a white and soft gray background, subtle blue accent, rounded cards, clean shadows, professional typography, realistic dashboard components.

Create 5 main sections/pages:
1. Landing Page
Hero section with headline: "Upload any CSV. Get instant AI dashboards and insights."
Subheadline: "AutoInsight AI analyzes your dataset, detects KPIs, creates charts, and generates business insights automatically."
Include upload preview mockup, KPI cards, chart cards, and AI insight panel.

2. Upload CSV Page
Minimal upload area with drag-and-drop component, file validation, dataset preview table, column detection preview, and a button "Generate Dashboard".

3. AI Processing Page
Show step-by-step progress:
- Reading CSV
- Detecting columns
- Checking data quality
- Generating KPIs
- Building charts
- Writing insights
Use clean progress indicators and loading states.

4. Dashboard Result Page
Create a polished analytics dashboard with:
- KPI cards
- line chart
- bar chart
- pie chart
- data quality score
- AI insight cards
- recommendation panel
- filters by date/category
- export report button

5. Dataset History Page
Show previous uploaded datasets, status, created date, dashboard preview, and open dashboard action.

Layout requirements:
- Use modern grid layout
- Desktop-first but responsive
- Clean spacing
- Rounded 2xl cards
- Professional SaaS dashboard feel
- No cartoon style
- No neon cyberpunk
- No generic AI robot illustration
- Make it look like a real production-ready startup product

Make the UI look like a real VC-backed analytics SaaS product, similar quality to modern tools like Linear, Vercel, Supabase, and Rows. Avoid obvious AI-generated patterns, excessive gradients, fake 3D blobs, and cluttered sections.

7.6 Security Constraints
•	AI API key wajib berada di server-side environment variable, bukan di frontend.
•	Aktifkan Row Level Security di Supabase untuk semua tabel user-owned.
•	Jangan expose service_role key Supabase ke client.
•	Validasi file type dan file size sebelum parsing.
•	Sanitize nama file dan batasi akses file di storage bucket.
•	Tampilkan disclaimer bahwa insight AI bersifat rekomendasi awal dan perlu divalidasi user.
8. AI Logic & Dashboard Generation Rules
Bagian ini penting karena keunikan AutoInsight AI bukan hanya pada tampilan dashboard, tetapi pada kemampuan sistem memahami dataset user yang berbeda-beda dan menghasilkan dashboard yang sesuai secara dinamis.
8.1 AI Input Payload
AI tidak menerima seluruh CSV besar. Backend membuat payload ringkas seperti berikut:
{
  "file_name": "sales_transactions.csv",
  "row_count": 1250,
  "column_count": 7,
  "columns": [
    { "name": "order_date", "type": "date", "missing_count": 0, "unique_count": 180 },
    { "name": "revenue", "type": "number", "missing_count": 2, "min": 10000, "max": 2500000 },
    { "name": "product", "type": "category", "missing_count": 0, "unique_count": 24 },
    { "name": "region", "type": "category", "missing_count": 4, "unique_count": 8 }
  ],
  "sample_rows": [
    { "order_date": "2025-01-01", "revenue": 120000, "product": "A", "region": "Jakarta" }
  ],
  "summary_stats": {
    "numeric_columns": ["revenue"],
    "date_columns": ["order_date"],
    "category_columns": ["product", "region"]
  },
  "data_quality": {
    "duplicate_rows": 12,
    "total_missing_values": 6
  }
}

8.2 AI Output Schema
AI harus mengembalikan JSON yang dapat divalidasi dan dirender frontend.
{
  "dataset_type": "sales_transaction",
  "dashboard_title": "Sales Performance Dashboard",
  "dashboard_description": "Dashboard otomatis untuk melihat revenue, produk, region, dan tren penjualan.",
  "kpis": [
    {
      "title": "Total Revenue",
      "metric": "sum",
      "column": "revenue",
      "format": "currency",
      "description": "Total pendapatan dari seluruh transaksi."
    }
  ],
  "charts": [
    {
      "type": "line",
      "title": "Revenue Trend Over Time",
      "x": "order_date",
      "y": "revenue",
      "aggregation": "sum",
      "reason": "Kolom tanggal dan revenue tersedia, sehingga trend penjualan dapat dianalisis."
    },
    {
      "type": "bar",
      "title": "Revenue by Product",
      "x": "product",
      "y": "revenue",
      "aggregation": "sum",
      "reason": "Membandingkan kontribusi revenue antar produk."
    }
  ],
  "insights": [
    {
      "title": "Revenue Concentration",
      "content": "Beberapa produk berkontribusi besar terhadap total revenue. Prioritaskan analisis top product."
    }
  ],
  "recommendations": [
    "Cek region dengan revenue rendah untuk menemukan peluang growth.",
    "Periksa missing values pada kolom region sebelum membuat keputusan final."
  ]
}

8.3 Rule Engine for Chart Selection
Column Pattern	Recommended Chart	Use Case
date + number	Line chart	Trend dari waktu ke waktu, misalnya revenue per bulan.
category + number	Bar chart	Perbandingan nilai antar kategori, misalnya sales by product.
category only	Bar/donut chart	Distribusi jumlah row per kategori.
number only	KPI/histogram	Ringkasan statistik atau distribusi numeric value.
number + number	Scatter plot	Melihat korelasi antar dua variabel numerik.
many text columns	Data table + summary	Jika data tidak cocok divisualisasikan, tampilkan table summary dan rekomendasi cleaning.

8.4 AI Guardrails
•	AI tidak boleh membuat KPI dari kolom yang tidak tersedia.
•	AI tidak boleh mengklaim kesimpulan ekstrem tanpa data pendukung.
•	AI harus memberi peringatan jika data quality rendah.
•	Backend harus melakukan JSON schema validation sebelum menyimpan output AI.
•	Jika AI response invalid, sistem harus fallback ke basic dashboard rule engine.
•	Calculations must be done by backend from actual data, not invented by AI text.
8.5 Suggested System Prompt for AI
You are an AI Data Analyst inside AutoInsight AI.
Your task is to inspect dataset metadata and generate a dashboard configuration.

Rules:
1. Only use columns that exist in the provided metadata.
2. Return valid JSON only. No markdown. No explanations outside JSON.
3. Recommend KPIs, charts, insights, and business recommendations.
4. Choose chart types based on column types.
5. Do not calculate exact final metric values unless values are provided in summary_stats.
6. Mention data quality warnings if missing values, duplicates, or invalid formats exist.
7. Make insights clear, practical, and useful for non-technical users.

9. Acceptance Criteria
Acceptance criteria berikut digunakan untuk menilai apakah MVP sudah layak dipublikasikan sebagai portfolio project.
Area	Criteria
Upload CSV	User dapat mengupload file CSV valid dan melihat preview data.
Column Detection	Sistem dapat mendeteksi minimal tipe number, date, category, text, dan identifier.
Data Quality	Sistem menampilkan missing value, duplicate rows, dan quality score sederhana.
AI Dashboard Config	AI mengembalikan JSON valid yang berisi dataset_type, kpis, charts, insights, recommendations.
Dynamic Rendering	Dashboard berubah sesuai isi CSV user dan tidak hardcoded untuk satu dataset.
KPI Accuracy	Nilai KPI dihitung dari data aktual oleh backend/frontend aggregation logic.
Chart Accuracy	Chart yang tampil menggunakan kolom yang benar dan tidak error jika kolom berbeda antar dataset.
User Isolation	User hanya dapat melihat dataset dan dashboard miliknya sendiri.
Error Handling	Jika file invalid atau AI gagal, user melihat pesan error yang jelas dan ada fallback/retry.
Portfolio Readiness	Landing page, dashboard UI, README GitHub, dan live demo di Vercel tersedia.

9.1 Definition of Done
•	MVP berhasil memproses minimal 3 jenis dataset berbeda: sales, customer, dan generic dataset.
•	Setiap dataset menghasilkan dashboard yang berbeda sesuai struktur kolomnya.
•	AI insight muncul dan relevan dengan kolom yang tersedia.
•	Dashboard dapat dibuka kembali dari history.
•	Project memiliki README yang menjelaskan problem, fitur, stack, architecture, dan screenshot demo.
•	Deployment live di Vercel dan tidak ada API key yang terekspos di client.
10. Roadmap & Future Enhancements
10.1 MVP Roadmap
Timeline	Focus	Deliverable
Week 1	Product design + PRD + UI generation	Finalisasi flow, database schema, UI pages, dummy dashboard.
Week 2	CSV upload + metadata engine	Build upload, preview, type detection, data quality report.
Week 3	AI integration + dashboard config	Connect Gemini/OpenAI, generate JSON, validate schema, fallback rules.
Week 4	Dynamic dashboard + polish	Render charts, KPI cards, insights, history, deployment, README.

10.2 Future Features
•	Chat with your data: user bisa bertanya langsung tentang dataset yang diupload.
•	AI-generated PDF report: dashboard dan insight dapat diekspor sebagai laporan PDF.
•	Data cleaning automation: sistem memberikan saran cleaning dan user bisa approve sebelum diterapkan.
•	n8n automation: scheduled email report, Telegram notification, report generation, atau workflow background processing.
•	Multi-file analysis: membandingkan dua CSV atau lebih, misalnya sales bulan ini vs bulan lalu.
•	Predictive analytics: forecast sederhana untuk dataset time series.
•	SQL generator: AI membuat query SQL berdasarkan dataset dan pertanyaan user.
•	Public share link: user dapat membagikan dashboard ke publik dengan permission tertentu.
10.3 Portfolio Positioning
Project ini dapat diposisikan sebagai AI-powered analytics product, bukan sekadar dashboard statis. Value utama untuk portfolio adalah kemampuan membangun sistem yang menerima dataset dinamis dari user, memahami struktur data, memilih KPI dan chart yang sesuai, lalu menyajikannya dalam dashboard interaktif yang terlihat profesional.
Recommended Portfolio Headline
Built an AI-powered CSV-to-dashboard generator that inspects arbitrary datasets, recommends KPIs and charts, and renders interactive dashboards with business insights.

Appendix A - Sample Page-Level Requirements
Page	Requirements
Landing	Headline, subtitle, CTA, upload preview mockup, feature cards, product workflow, demo screenshots.
Upload	File upload zone, validation state, preview table, detected delimiter, row/column count, Generate button.
Processing	Progress stepper, animated loader, current task text, estimated time, error/retry state.
Dashboard	KPI grid, chart grid, insight cards, data quality panel, filter controls, export/share buttons.
History	Dataset list, status badge, dataset type, created date, open/delete actions.
Settings	AI provider info, account info, data deletion options, optional usage limit display.

Appendix B - Example KPI and Chart Mapping
Dataset Type	Likely Columns	Suggested KPI	Suggested Chart
Sales Transaction	date, revenue, product, region, quantity	Total Revenue, Avg Order Value, Transaction Count	Revenue Trend, Revenue by Product, Sales by Region
Customer Data	customer_id, city, age, segment, churn	Total Customers, Churn Rate, Segment Count	Customers by Segment, Churn by Segment, Age Distribution
HR Data	employee_id, department, salary, performance, attrition	Total Employees, Avg Salary, Attrition Rate	Employees by Department, Salary Distribution, Performance by Department
Marketing Data	campaign, channel, spend, impressions, clicks, conversion	CTR, Conversion Rate, Cost per Conversion	Spend by Channel, Conversion Trend, Campaign Performance
Inventory Data	product, stock, category, warehouse, reorder_level	Total Stock, Low Stock Items, SKU Count	Stock by Category, Low Stock Table, Warehouse Distribution

Appendix C - Optional n8n Integration Phase
MVP tidak wajib menggunakan n8n. Namun setelah MVP stabil, n8n dapat digunakan sebagai automation layer untuk workflow tambahan yang panjang atau berjalan berkala.
Website Upload CSV
  -> Supabase Storage
  -> n8n Webhook
  -> Extract From File
  -> Code Node for Metadata
  -> AI Node for Insights
  -> Supabase/Postgres Node
  -> Respond to Webhook

•	Scheduled weekly insight report via email.
•	Generate PDF and send to user automatically.
•	Send Telegram/Discord notification when analysis is complete.
•	Automated refresh for datasets connected to external APIs.
End of PRD
