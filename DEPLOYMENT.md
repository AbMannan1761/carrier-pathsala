# Career Pathshala (ক্যারিয়ার পাঠশালা) — Deployment & Supabase Setup Guide

এই প্রজেক্টটি ফ্রন্টএন্ডে **React + Vite + Tailwind** এবং ব্যাকএন্ড ডেটাবেস ও সিকিউরিটি হিসেবে **Supabase (Serverless PostgreSQL + Bcrypt + Strict RLS + RPC Sessions)**-এর সাথে ইন্টিগ্রেটেড।

---

## ১. Supabase লাইভ ডেটাবেস ও সিকিউরিটি সেটআপ

1. [supabase.com](https://supabase.com)-এ গিয়ে ফ্রি অ্যাকাউন্ট খুলে **New Project** তৈরি করুন (অথবা বিদ্যমান প্রজেক্ট খুলুন)।
2. বাম মেনু থেকে **SQL Editor → New Query**-তে যান এবং এই রিপোজিটরির `supabase-schema.sql` ফাইলের পুরো SQL কোডটি পেস্ট করে **Run** করুন।
   - এতে `exams`, `exam_results`, `google_forms`, `examinee_registrations`, `student_accounts`, `teachers`, `app_settings` টেবিল, `pgcrypto` bcrypt পাসওয়ার্ড হ্যাশিং, কঠোর **RLS পলিসি** এবং নিরাপদ সেশন RPC ফাংশন তৈরি হয়ে যাবে।
   - পুরোনো কোনো প্লেইন-টেক্সট পাসওয়ার্ড থাকলে তা স্বয়ংক্রিয়ভাবে bcrypt হ্যাশে আপগ্রেড হয়ে যাবে।
3. **প্রথমবার অ্যাডমিন অ্যাকাউন্ট তৈরি:**
   - কোডে কোনো হার্ডকোডেড অ্যাডমিন পাসওয়ার্ড রাখা হয়নি।
   - সাইটে ঢুকে **"শিক্ষক লগইন"** বাটনে ক্লিক করলে প্রথমবার **প্রধান অ্যাডমিন সেটআপ** ফর্ম দেখাবে — সেখানে আপনার পছন্দের User ID ও শক্তিশালী পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) সেট করুন।
4. **Project Settings → API** থেকে নিচের ২টি মান কপি করুন:
   - `Project URL` (`VITE_SUPABASE_URL`)
   - `anon / publishable` key (`VITE_SUPABASE_ANON_KEY`)

### লোকাল কম্পিউটারে চালাতে:
`career-pathshala/.env.local` ফাইল তৈরি করে তাতে লিখুন:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### GitHub Pages-এ লাইভ ডেটাবেস চালু করতে:
1. GitHub রিপোজিটরিতে গিয়ে **Settings → Secrets and variables → Actions → New repository secret** এ যান।
2. নিচের ২টি Secret যোগ করুন:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. এরপর **Actions → Deploy Career Pathshala to GitHub Pages → Run workflow** চালালেই আপনার লাইভ সাইটটি সুরক্ষিত Supabase ডেটাবেসের সাথে কানেক্ট হয়ে যাবে!

*(নোট: Supabase সেট না করা থাকলেও ওয়েবসাইটটি ব্রাউজারের `localStorage`-এ SHA-256 পাসওয়ার্ড হ্যাশিংসহ নির্বিঘ্নে কাজ করবে।)*
