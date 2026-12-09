# Khoroch (খরচ) — AI-Powered Expense Tracker

<p align="center">
  <img src="frontend/public/logo-smooth-rounded.svg" alt="Khoroch Logo" width="180" />
</p>

<p align="center">
  <b>A modern, bilingual, intelligent personal finance manager tailored for Bangladesh & global workflows.</b><br />
  Powered by Next.js 16, React 19, NestJS 12, TypeORM, PostgreSQL, and Google Gemini AI.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-Next.js%2016%20%7C%20React%2019.3-emerald?style=flat-square" alt="Frontend" />
  <img src="https://img.shields.io/badge/Backend-NestJS%2012%20%7C%20TypeORM%201-blue?style=flat-square" alt="Backend" />
  <img src="https://img.shields.io/badge/Database-PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white" alt="Database" />
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-orange?style=flat-square" alt="AI" />
  <img src="https://img.shields.io/badge/Language-English%20%7C%20বাংলা-green?style=flat-square" alt="Language" />
</p>

---

## ✨ Key Features

- **🎙️ Voice-to-Expense AI (বাংলা & English)**: Speak naturally (e.g. *"Uber ride 250 taka and dinner 450 taka বিকাশে দিলাম"*), and the AI automatically extracts merchants, amounts, categories, and payment channels into structured entries.
- **🧾 Receipt OCR & Instant Breakdown**: Upload physical receipt photos or invoices; Gemini Vision parses multi-item line totals, taxes, discounts, and stores receipts with Cloudinary.
- **📊 Redesigned Dashboard & Analytics**: Budget progress bar, floating category donut chart, 6-month spending trajectory bars, monthly cashflow metrics, and payment method breakdown.
- **⚡ Utility Bills Tracker**: Keep track of electricity (DESCO/NESCO/DPDC), gas (Titas), water (WASA), and internet bills with 1-click status updates.
- **🔄 Recurring Subscriptions**: Monitor active software and entertainment memberships (Netflix, Spotify, ChatGPT Plus, Claude, Coursera) with upcoming renewal alerts.
- **🤝 Lend & Borrow Ledger (ধার ও দেনা)**: Detailed debt management with automatic balance calculation and 1-click settlement.
- **🎨 Modern Bilingual Experience**: Instant toggle between **English** and **বাংলা (Bangla)** with localized numbers (`০-৯`), dates, Bengali names, and Taka currency (`৳`).
- **🌓 Theme & Profile Customization**: Dark / Light mode switching, custom Khoroch theme system, and profile / avatar management.
- **🛡️ Hardened Backend Security**: Strict environment-based JWT & refresh secrets, login rate limiting with NestJS Throttler, Helmet security headers, configurable CORS, and Swagger disabled in production.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 16 (App Router) + React 19.3
- **State Management**: Zustand 5 with persistent storage & client GET cache/prefetching
- **Styling & Theme**: Tailwind CSS v4 + Astryx Design / StyleX custom theme system + Motion
- **Icons**: Phosphor Icons React
- **Data Visualization**: Recharts 3
- **Audio & Media**: Web Audio API / MediaRecorder + Cloudinary

### Backend
- **Framework**: NestJS 12 (Modular Architecture)
- **Database & ORM**: PostgreSQL + TypeORM 1
- **Authentication & Security**: JWT Auth Guard with Passport, Helmet, NestJS Throttler
- **AI Integrations**: Google Gemini (`@google/generative-ai`)
- **File Uploads**: Multer + Cloudinary Storage Engine

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: `v20.9+`
- **PostgreSQL**: Running instance or Cloud Database (Neon / Supabase)
- **Gemini API Key**: From [Google AI Studio](https://aistudio.google.com/)

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
# Copy ../.env.example to .env and fill in:
# DATABASE_URL (or DATABASE_HOST/PORT/NAME/USER/PASSWORD)
# JWT_SECRET, JWT_REFRESH_SECRET, GOOGLE_AI_API_KEY
# Optional: CLOUDINARY_*, FRONTEND_URL

# Run database seeds (creates default categories, payment methods, demo data)
npm run seed

# Start development server
npm run start:dev
```
Backend API runs on **`http://localhost:3001/api/v1`** (Swagger docs at **`http://localhost:3001/api/docs`** when `NODE_ENV !== 'production'`).

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# Start development server
npm run dev
```
Frontend runs on **`http://localhost:3000`**.

---

## ☁️ Deploying Frontend to Vercel

1. Import this repository in [Vercel](https://vercel.com/new).
2. Set the **Root Directory** to `frontend` (uses `frontend/vercel.json`).
3. Add the environment variable under **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_API_URL` = `https://<your-deployed-backend>/api/v1`
4. On your backend, add your Vercel URL (e.g. `https://khorochbd.vercel.app`) to `FRONTEND_URL` so CORS allows browser requests.

---

## 📁 Project Structure

```text
khoroch-ai-powered-expense-tracker/
├── .env.example
├── backend/
│   └── src/
│       ├── common/              # Guards, filters, interceptors, decorators
│       ├── config/              # Configuration & JWT services
│       ├── database/            # Entities, migrations, seeders
│       └── modules/
│           ├── admin/           # Admin user management
│           ├── ai/              # Voice parsing, receipt OCR, AI insights
│           ├── analytics/       # Spending analytics & trends
│           ├── auth/            # Registration, login, JWT strategies
│           ├── bills/           # Utility bills tracking
│           ├── budgets/         # Monthly budget limits
│           ├── categories/      # Category taxonomy & icons
│           ├── expenses/        # Expense ledger CRUD & filtering
│           ├── loans/           # Lend & borrow debt ledger
│           ├── payment-methods/ # bKash, Nagad, Cards, Cash channels
│           ├── subscriptions/   # Recurring subscriptions
│           └── users/           # User profile & avatar management
├── frontend/
│   ├── .env.example
│   ├── vercel.json              # Vercel Next.js build configuration
│   ├── public/                  # SVG wordmarks, coin/sidebar logos, icons
│   └── src/
│       ├── app/
│       │   ├── (app)/           # Shared authenticated layout with persistent sidebar
│       │   │   ├── admin/       # Admin user management
│       │   │   ├── analytics/   # Visual breakdown & insights
│       │   │   ├── bills/       # Utility bill manager
│       │   │   ├── dashboard/   # Overview, budget bar, category donut & charts
│       │   │   ├── expenses/    # Main expense ledger
│       │   │   ├── loans/       # Lend & borrow tracker
│       │   │   ├── profile/     # User profile & picture upload
│       │   │   ├── settings/    # Preferences & appearance
│       │   │   └── subscriptions/ # Subscription manager
│       │   ├── login/           # Auth login
│       │   ├── register/        # Auth registration
│       │   └── page.tsx         # Landing page
│       ├── components/          # Sidebar, modals (voice, receipt, expense), charts
│       ├── lib/                 # Axios instance, GET cache/prefetch, i18n dictionaries
│       ├── store/               # Zustand application store
│       └── themes/khoroch/      # Custom Astryx / StyleX theme tokens
└── README.md
```

---

## 🔒 Default Credentials (After Seeding)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@khoroch.app` | `Admin@123` |
| **Demo User** | `tarek@khoroch.app` | `User@123` |

---

## 📄 License

This project is licensed under the MIT License.
