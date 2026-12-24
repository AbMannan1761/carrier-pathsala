# 📚 Career Pathsala — Career & Learning Platform

**Career Pathsala** is a full-featured career preparation and learning web & mobile platform built with React, Tailwind CSS, Supabase, and Capacitor. It provides structured study resources, interactive PDF document tools, archive downloads, and cross-platform Android support.

- **Live Deployment:** https://carrier-pathsala.vercel.app
- **GitHub Repository:** https://github.com/AbMannan1761/carrier-pathsala

---

## 🛠️ Main Technologies Used

- **Frontend & UI:** React 19, Tailwind CSS v4, Lucide React
- **Backend & Database:** Supabase (`@supabase/supabase-js`)
- **Cross-Platform Mobile:** Capacitor (`@capacitor/core`, `@capacitor/android`)
- **Document & File Utilities:** `pdfjs-dist`, `jspdf`, `jszip`
- **Build & Tooling:** Vite 8, Oxlint
- **Deployment:** Vercel

### Why These Technologies Were Chosen
- **React 19 + Tailwind CSS v4 + Vite 8:** Provides a fast, responsive, mobile-first UI with rapid build times.
- **Supabase:** Delivers managed PostgreSQL, authentication, and real-time APIs out of the box without maintaining a separate custom backend server.
- **Capacitor (`@capacitor/android`):** Allows the same React codebase to be packaged and shipped as a native Android app alongside the web deployment.
- **PDF.js, jsPDF & JSZip:** Enables in-browser study material viewing, PDF generation, and bundled resource downloads.

---

## ✨ Main Features

- **Structured Learning & Career Modules:** Organized study tracks, services, and curated career preparation resources.
- **Supabase Integration:** Persistent user data, authentication, and dynamic content backed by PostgreSQL.
- **In-Browser PDF & Archive Tools:** View PDFs (`pdfjs-dist`), generate custom PDFs (`jspdf`), and package downloadable study bundles (`jszip`).
- **Cross-Platform Web & Android Ready:** Runs seamlessly on Vercel for web users and compiles to Android via Capacitor.

---

## 📦 Dependencies

### Production Dependencies
- `react` (`^19.3.1`), `react-dom` (`^19.3.1`) — UI framework
- `@supabase/supabase-js` (`^2.119.2`) — Supabase database & auth client
- `@capacitor/core` (`^9.0.0`), `@capacitor/android` (`^9.0.0`) — Native Android wrapper
- `tailwindcss` (`^4.3.5`), `@tailwindcss/vite` (`^4.3.5`) — Utility-first styling
- `lucide-react` (`^1.83.0`) — UI icon library
- `pdfjs-dist` (`^6.5.438`), `jspdf` (`^4.2.1`), `jszip` (`^3.10.2`) — PDF & ZIP utilities

### Development Dependencies
- `vite`, `@vitejs/plugin-react`, `oxlint`, `@capacitor/cli`, `@types/react`, `@types/react-dom`

---

## 🚀 How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AbMannan1761/carrier-pathsala.git
   cd carrier-pathsala
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file with your Supabase project credentials (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production (or sync Android):**
   ```bash
   npm run build
   npx cap sync android
   ```

---

## 🧩 Challenges Faced & Solved

- **Challenge 1 — Dual Web & Android Experience:** Ensuring layouts, touch interactions, and file downloads work reliably on both desktop browsers and Android WebView.
  - **Solution:** Built a responsive mobile-first UI with Tailwind CSS v4 and integrated Capacitor for native Android packaging.
- **Challenge 2 — Client-Side PDF & Bundle Processing:** Loading large study PDFs and generating multi-file ZIP/PDF exports without blocking the UI thread.
  - **Solution:** Configured `pdfjs-dist` worker loading and asynchronous `jszip` / `jspdf` pipelines.

---

## 🔗 Relevant Links

- **Live App:** https://carrier-pathsala.vercel.app
- **GitHub Repository:** https://github.com/AbMannan1761/carrier-pathsala
