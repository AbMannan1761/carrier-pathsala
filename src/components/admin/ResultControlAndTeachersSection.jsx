import React, { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';

export function ResultControlAndTeachersSection({
  isResultPublished,
  onToggleResultPublished,
  teachers,
  onAddTeacher,
  onDeleteTeacher,
  currentAdmin,
}) {
  const [teacherName, setTeacherName] = useState('');
  const [teacherUserId, setTeacherUserId] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherMsg, setTeacherMsg] = useState(null);
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [togglingPublish, setTogglingPublish] = useState(false);

  const handleToggle = async () => {
    setTogglingPublish(true);
    try {
      await onToggleResultPublished();
    } finally {
      setTogglingPublish(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!teacherName.trim() || !teacherUserId.trim() || teacherPassword.trim().length < 4) {
      setTeacherMsg({
        type: 'error',
        text: 'টিচারের নাম, ইউজার আইডি ও কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড দিন।',
      });
      return;
    }
    if (teachers.some((t) => t.userId === teacherUserId.trim())) {
      setTeacherMsg({ type: 'error', text: 'এই ইউজার আইডি আগে থেকেই আছে!' });
      return;
    }

    setSavingTeacher(true);
    setTeacherMsg(null);
    try {
      await onAddTeacher({
        name: teacherName.trim(),
        userId: teacherUserId.trim(),
        password: teacherPassword.trim(),
      });
      setTeacherName('');
      setTeacherUserId('');
      setTeacherPassword('');
      setTeacherMsg({ type: 'success', text: 'নতুন টিচার সফলভাবে অ্যাড করা হয়েছে ✓' });
    } catch (err) {
      setTeacherMsg({
        type: 'error',
        text: err?.message || 'টিচার অ্যাড করা যায়নি।',
      });
    } finally {
      setSavingTeacher(false);
    }
  };

  const handleDelete = async (uid) => {
    try {
      await onDeleteTeacher(uid);
    } catch (err) {
      setTeacherMsg({
        type: 'error',
        text: err?.message || 'টিচার মুছে ফেলা যায়নি।',
      });
    }
  };

  return (
    <section className="grid gap-6 lg:grid-cols-12">
      {/* Result Publish Control */}
      <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold font-bn ${
              isResultPublished
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isResultPublished ? 'রেজাল্ট স্ট্যাটাস: পাবলিশড ✓' : 'রেজাল্ট স্ট্যাটাস: এখনো পাবলিশ হয়নি'}
          </span>
          <h2 className="mt-3 text-xl font-extrabold text-slate-900 font-bn">
            রেজাল্ট পাবলিশ কন্ট্রোল
          </h2>
          <p className="mt-1 text-sm text-slate-600 font-bn">
            {isResultPublished
              ? 'বর্তমানে স্টুডেন্ট প্যানেলে শিক্ষার্থীরা তাদের প্রাপ্ত নম্বর, উত্তরপত্র ও সম্মিলিত মেধাতালিকা দেখতে পাচ্ছে।'
              : 'বর্তমানে শিক্ষার্থীরা শুধু পরীক্ষা দিতে পারছে। আপনি নিচের বাটনে ক্লিক করে রেজাল্ট পাবলিশ করলেই শিক্ষার্থীরা ফলাফল দেখতে পাবে।'}
          </p>
        </div>

        <button
          type="button"
          disabled={togglingPublish}
          onClick={handleToggle}
          className={`mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-sm transition disabled:opacity-60 font-bn ${
            isResultPublished
              ? 'bg-rose-600 hover:bg-rose-700'
              : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {togglingPublish && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {isResultPublished
              ? 'রেজাল্ট হাইড / আনপাবলিশ করুন'
              : 'সব শিক্ষার্থীর জন্য রেজাল্ট পাবলিশ করুন ✓'}
          </span>
        </button>
      </div>

      {/* Add Authorized Teachers */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 font-bn">
              শুধুমাত্র অনুমোদিত টিচার ({teachers.length} জন)
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900 font-bn">
              টিচার অ্যাড ও অ্যাক্সেস ম্যানেজমেন্ট
            </h2>
          </div>
          {currentAdmin && (
            <span className="text-xs font-bold text-emerald-700 font-bn">
              লগইনকৃত: {currentAdmin.name} ({currentAdmin.userId})
            </span>
          )}
        </div>

        <form onSubmit={handleAdd} className="mt-4 grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            placeholder="টিচারের নাম"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-emerald-600 focus:outline-none sm:col-span-4 font-bn"
          />
          <input
            type="text"
            value={teacherUserId}
            onChange={(e) => setTeacherUserId(e.target.value)}
            placeholder="ইউজার আইডি (User ID)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold focus:border-emerald-600 focus:outline-none sm:col-span-3 font-en"
          />
          <input
            type="password"
            value={teacherPassword}
            onChange={(e) => setTeacherPassword(e.target.value)}
            placeholder="পাসওয়ার্ড"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold focus:border-emerald-600 focus:outline-none sm:col-span-3 font-en"
          />
          <button
            type="submit"
            disabled={savingTeacher}
            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60 sm:col-span-2 font-bn"
          >
            {savingTeacher && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>টিচার অ্যাড</span>
          </button>
        </form>

        {teacherMsg && (
          <p
            className={`mt-2 text-xs font-bold font-bn ${
              teacherMsg.type === 'error' ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {teacherMsg.text}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {teachers.map((t) => (
            <div
              key={t.userId}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
            >
              <span className="font-bold text-slate-900 font-bn">{t.name}</span>
              <span className="text-slate-500 font-en">({t.userId})</span>
              {!t.isPrimary && t.userId !== currentAdmin?.userId && (
                <button
                  type="button"
                  onClick={() => handleDelete(t.userId)}
                  className="cursor-pointer text-rose-500 hover:text-rose-700"
                  title="Remove teacher"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
