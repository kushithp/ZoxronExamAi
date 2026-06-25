# ExamIQ — AI-Powered Previous Year Question Paper Analyzer (MVP v1)

ExamIQ is an advanced web-based analyzer platform designed for university students and educators. It automates previous-year question paper ingestion via OCR and extracts structured insights using Google Gemini AI models.

With ExamIQ, users can organize documents by subjects and semesters, detect repeated topics, compute conceptual importance weights, and visualize module trends instantly on an interactive, dark cosmic dashboard.

---

## 🚀 Core Features & Architectural Modules

### 1. WASM OCR & AI Multimodal Pipeline
- **Dual-OCR Fallback Engine**: Uses a local client-side WebAssembly `tesseract.js` extraction combined with Google Gemini's visual models to read scanned question papers (PDF, JPEG, PNG, WEBP).
- **Gemini Structuring Model**: Automatically parses dirty textual outputs into pristine JSON objects conforming to strict schemas (Question Number, Content, Marks Weight, Module, Topic Name).

### 2. Analytical Intelligence & Topic Grouping
- **Semantic Clustering**: Groups semantically equivalent question formulations (e.g., *"What is paging?"* vs *"Discuss the concept of paging in memory management"*) under a unified concept cluster.
- **Importance Score Coefficient**: Calculates priorities mathematically:
  $$\text{Importance} = (\text{Frequency} \times w_1) + (\text{Avg Marks} \times w_2) + (\text{Recency Year} \times w_3)$$
- **Trend Charts**: Highlights module-specific distribution, total weight, and recurrent question trends using `recharts`.

### 3. File Explorer & Directory Tree
- **Custom Workspace**: Build Subject Directory Boards (e.g. *Operating Systems*) and create subfolders to arrange study terms.
- **Metadata Tagging**: Tags papers with Year, Semester, University board, and Exam types (Regular, Makeup, Mid-Term).

### 4. Interactive Report PDF Exports
- Dynamically selects Top 10, Top 20, or Top 50 priority questions.
- Filters by Module, Semesters, and Keywords.
- Generates high-fidelity, high-contrast printable document templates with immediate PDF download triggers.

---

## 🛠️ Technology Stack & Requirements

- **Frontend**: React 19, Tailwind CSS, Lucide Icons, Recharts, LocalStorage.
- **Backend**: Node.js Express server with Vite Dev middleware integration.
- **Database (Development)**: High-speed, offline-first JSON-Relational simulation in `data/db.json` with secure cryptography hashing.
- **Database (Production Ready)**: Includes a fully-modeled `prisma/schema.prisma` with indexes and cascade-delete relations.
- **AI Processing**: `@google/genai` TypeScript SDK with `gemini-3.5-flash` model mapping.
- **OCR Engine**: Tesseract.js WebAssembly package.

---

## 🏁 Fast-Track Installation & Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and specify your Gemini secret key:
```env
# .env
PORT=3000
GEMINI_API_KEY="YOUR_ACTUAL_GEMINI_API_KEY"
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 📦 Production Containerization & Cloud Deployment

### Docker Deploy
Build and launch the lightweight Node Alpine container:
```bash
docker-compose up --build
```

### Production Build Script
```bash
npm run build
npm start
```
This script bundles your entire Express TypeScript controller into a single, optimized CJS executable (`dist/server.cjs`) using `esbuild`.

---

## 🗄️ Supabase PostgreSQL & Prisma Migration

To transition from the local JSON simulator to a live production database:
1. Provision a PostgreSQL instance on Supabase.
2. Edit your `.env` to include your Supabase Database URL:
   ```env
   DATABASE_URL="postgres://postgres:your-pwd@db.supabase.co:5432/postgres"
   ```
3. Initialize Prisma and apply schema migrations:
   ```bash
   npx prisma db push
   ```
4. Update `server/db.ts` to query using the Prisma Client rather than local filesystem I/O operations.
