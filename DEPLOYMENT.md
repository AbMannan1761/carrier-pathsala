# Career Pathshala (ক্যারিয়ার পাঠশালা) — Deployment & Supabase Setup Guide

এই প্রজেক্টটি ফ্রন্টএন্ডে **React + Vite + Tailwind** এবং ব্যাকএন্ড ডেটাবেস হিসেবে **Supabase (Serverless PostgreSQL)**-এর সাথে ইন্টিগ্রেটেড।

---

## ১. Supabase লাইভ ডেটাবেস সেটআপ (ফ্রি, কোনো সার্ভার লাগবে না)

1. [supabase.com](https://supabase.com)-এ গিয়ে ফ্রি অ্যাকাউন্ট খুলে **New Project** তৈরি করুন।
2. বাম মেনু থেকে **SQL Editor → New Query**-তে যান এবং এই রিপোজিটরির `supabase-schema.sql` ফাইলের পুরো SQL কোডটি পেস্ট করে **Run** করুন। এতে `exams`, `exam_results` ও `google_forms` টেবিল তৈরি হয়ে যাবে।
3. **Project Settings → API** থেকে নিচের ২টি মান কপি করুন:
   - `Project URL` (`VITE_SUPABASE_URL`)
   - `anon public` key (`VITE_SUPABASE_ANON_KEY`)

### লোকাল কম্পিউটারে চালাতে:
`career-pathshala/.env.local` ফাইল তৈরি করে তাতে লিখুন:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### GitHub Pages-এ লাইভ ডেটাবেস চালু করতে:
1. GitHub রিপোজিটরিতে গিয়ে **Settings → Secrets and variables → Actions → New repository secret** এ যান।
2. নিচের ২টি Secret যোগ করুন:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. এরপর **Actions → Deploy Career Pathshala to GitHub Pages → Run workflow** চালালেই আপনার লাইভ সাইটটি Supabase ডেটাবেসের সাথে কানেক্ট হয়ে যাবে!

*(নোট: Supabase সেট না করা থাকলেও ওয়েবসাইটটি ব্রাউজারের `localStorage`-এ নির্বিঘ্নে কাজ করবে।)*
