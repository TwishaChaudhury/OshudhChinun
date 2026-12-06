# ওষুধচিনুন (OshudhChinun)

**ওষুধচিনুন** একটি এআই-চালিত (AI-powered) মোবাইল-ফার্স্ট ওয়েব অ্যাপ্লিকেশন, যা বাংলাদেশি ওষুধের পাতা (strip) ও হাতের লেখা প্রেসক্রিপশনের ছবি বিশ্লেষণ করে সহজ বাংলায় ওষুধের কাজ, খাওয়ার নিয়ম, সতর্কতা, বিকল্প ব্র্যান্ড এবং আনুমানিক বাজারদর দেখায়।

---

## Key Features

- **100% Pure Bangla UI:** Warm, minimalist organic editorial interface (`#F7F3EA` cream, `#2A3321` olive charcoal, `#C8B588` warm sand, `#E5DEC9` subtle borders) styled with **Hind Siliguri** and **Noto Serif Bengali**.
- **Mobile-First Layout (`max-w-md mx-auto`):** Designed with a native mobile app feel and desktop preview framing.
- **Interactive Scanner (`/scan`):**
  - Supports live mobile camera capture / image upload / drag-and-drop (`<input type="file" accept="image/*" capture="environment" />`).
  - Includes **৩টি ডেমো নমুনা (3 Demo Presets)** for instant testing without a camera: **নাপা এক্সটেন্ড (Napa Extend)**, **সেকলো ২০ (Seclo 20)**, and **হাতের লেখা প্রেসক্রিপশন (Handwritten Rx)**.
- **Plain-Bangla Result Card (`/result`):**
  - Displays Bangla + English brand name, generic name, strength, pack size, manufacturer, and prominent BDT price range (`৳`).
  - Detailed Bangla cards for **কী কাজ করে**, **খাওয়ার নিয়ম**, **সাধারণ সতর্কতা**, and **বিকল্প ব্র্যান্ড**.
  - **Web Speech API Audio Readout (`শুনুন`)** using `bn-BD` / `bn-IN` speech synthesis.
  - Multi-medicine switcher when decoding a multi-drug prescription.
- **Saved Medicines & Dosage Reminders (`/my-meds`):**
  - Persists saved medicines in SQLite (`oshudhchinun.db`) with interactive schedule tags (**সকাল**, **দুপুর**, **রাত**), reminder toggles, and delete actions.
- **AI Vision + Intelligent Fallback (`POST /api/analyze`):**
  - Uses **Gemini Vision (`@google/genai`)** when `GEMINI_API_KEY` is configured in `.env`.
  - Automatically falls back to a local smart matcher against the SQLite Bangladeshi medicine database when running without an API key.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide React
- **Backend:** Node.js, Express, Multer, `@google/genai`
- **Database:** SQLite via `better-sqlite3` (`oshudhchinun.db`)

### Pre-Seeded Bangladeshi Medicines (`medicines` table)
1. **নাপা এক্সটেন্ড (Napa Extend)** — Paracetamol 665 mg (Beximco)
2. **সেকলো ২০ (Seclo 20)** — Omeprazole 20 mg (Square)
3. **মোনাস ১০ (Monas 10)** — Montelukast 10 mg (ACME)
4. **সার্জেল ২০ (Sergel 20)** — Esomeprazole 20 mg (Healthcare)
5. **ফেক্সো ১২০ (Fexo 120)** — Fexofenadine 120 mg (Square)
6. **অ্যালাট্রল (Alatrol)** — Cetirizine 10 mg (Square)
7. **নাপা এক্সট্রা (Napa Extra)** — Paracetamol 500 mg + Caffeine 65 mg (Beximco)
8. **ম্যাক্সপ্রো ২০ (Maxpro 20)** — Esomeprazole 20 mg (Renata)
9. **অ্যাজিথ্রোসিন ৫০০ (Azithrocin 500)** — Azithromycin 500 mg (Beximco)
10. **এইস প্লাস (Ace Plus)** — Paracetamol 500 mg + Caffeine 65 mg (Square)

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & Gemini API configuration status |
| `GET` | `/api/medicines` | List or search (`?q=`) seeded Bangladeshi medicines |
| `GET` | `/api/medicines/:identifier` | Fetch single medicine by ID or slug |
| `POST` | `/api/analyze` | Analyze uploaded image or demo `presetId` |
| `GET` | `/api/saved-meds` | List saved medicines & reminders from SQLite |
| `POST` | `/api/saved-meds` | Save a medicine with dosage schedule & reminder |
| `PATCH` | `/api/saved-meds/:id` | Update dosage schedule tags or toggle reminder |
| `DELETE` | `/api/saved-meds/:id` | Remove a medicine from saved list |

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Optionally add your Gemini API key in `.env`:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
```
*(If `GEMINI_API_KEY` is left empty, the app runs seamlessly using the local smart matcher and demo presets.)*

### 3. Seed the SQLite database
```bash
npm run seed
```

### 4. Run development servers
```bash
npm run dev
```
- **Frontend (Vite):** `http://localhost:5173`
- **Backend (Express):** `http://127.0.0.1:5000`

---

## Safety Notice

> এটি শুধুমাত্র তথ্যমূলক সহায়তা। যেকোনো ওষুধ সেবনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।  
> *(This application is for informational assistance only. Always consult a registered physician before taking any medication.)*
