import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';
import { COURSES } from '../data/platformData';

const CATEGORIES = ['All', 'LGED', 'BCS', 'Primary', 'Bank', 'NTRCA', 'Academic'];

export function CoursesView({ enrolledIds, onToggleEnroll, onStartExam }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [activeCourse, setActiveCourse] = useState(null);

  const filtered = useMemo(() => {
    return COURSES.filter((c) => {
      const matchCat = category === 'All' || c.category === category;
      const q = query.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.bnTitle.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
            ক্যারিয়ার পাঠশালা একাডেমি
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
            সকল চাকরির ও একাডেমিক কোর্সসমূহ
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="কোর্স বা বিষয় খুঁজুন..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-600 focus:outline-none font-bn"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition font-en ${
              category === cat
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Course Grid */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((course) => {
          const isEnrolled = enrolledIds.includes(course.id);
          return (
            <div
              key={course.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 font-en">
                    {course.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold text-amber-600 font-en">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {course.rating}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900 font-bn">{course.bnTitle}</h3>
                <p className="text-xs font-medium text-slate-500 font-en">{course.title}</p>
                <p className="mt-2 text-xs font-semibold text-emerald-700 font-bn">
                  ইন্সট্রাক্টর: {course.instructor}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 font-bn">
                  {course.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500 font-bn">
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-600" /> {course.lessons}টি ক্লাস
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" /> {course.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-emerald-600" /> {course.students}
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-extrabold text-emerald-700 font-en">
                      ৳{course.price}
                    </span>
                    <span className="ml-2 text-xs text-slate-400 line-through font-en">
                      ৳{course.originalPrice}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveCourse(course)}
                      className="cursor-pointer rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 font-bn"
                    >
                      সিলেবাস
                    </button>
                    <button
                      onClick={() => onToggleEnroll(course.id)}
                      className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition font-bn ${
                        isEnrolled
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {isEnrolled ? 'ভর্তি সম্পন্ন ✓' : 'এনরোল করুন'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Course Syllabus Modal */}
      {activeCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 font-en">
                  {activeCourse.category}
                </span>
                <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
                  {activeCourse.bnTitle}
                </h2>
              </div>
              <button
                onClick={() => setActiveCourse(null)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600 font-bn">{activeCourse.description}</p>

            <h3 className="mt-5 text-sm font-bold text-slate-900 font-bn">কোর্স মডিউল ও সিলেবাস:</h3>
            <ul className="mt-3 space-y-2.5">
              {activeCourse.modules.map((mod, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-sm text-slate-800 font-bn"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{mod}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => {
                  setActiveCourse(null);
                  onStartExam('lged-model-cp-full');
                }}
                className="cursor-pointer rounded-xl border border-emerald-600 px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 font-bn"
              >
                ফ্রি মডেল টেস্ট দিন
              </button>
              <button
                onClick={() => {
                  onToggleEnroll(activeCourse.id);
                  setActiveCourse(null);
                }}
                className="cursor-pointer rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 font-bn"
              >
                {enrolledIds.includes(activeCourse.id) ? 'এনরোল করা আছে ✓' : `ভর্তি হোন (৳${activeCourse.price})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
