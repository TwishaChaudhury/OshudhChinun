import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Trash2,
  ScanLine,
  ExternalLink,
  BookmarkCheck,
} from 'lucide-react';
import MobileFrame from '../components/MobileFrame';
import { SCHEDULE_SLOTS, toBanglaDigits } from '../utils/bangla';

export default function MyMedsPage() {
  const [savedMeds, setSavedMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchSavedMeds = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/saved-meds');
      const data = await res.json();
      if (res.ok && data.ok) {
        setSavedMeds(data.savedMeds || []);
      } else {
        throw new Error(data.error_bn || 'তালিকা লোড করা যায়নি।');
      }
    } catch (err) {
      setErrorMsg(err.message || 'সার্ভার থেকে তথ্য আনা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedMeds();
  }, []);

  const handleToggleSlot = async (item, slotId) => {
    const current = item.schedule || [];
    let next;
    if (current.includes(slotId)) {
      if (current.length === 1) return; // keep at least 1 active slot
      next = current.filter((s) => s !== slotId);
    } else {
      next = [...current, slotId];
    }

    // Optimistic update
    setSavedMeds((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, schedule: next } : m))
    );

    try {
      await fetch(`/api/saved-meds/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedule: next }),
      });
    } catch {
      fetchSavedMeds();
    }
  };

  const handleToggleReminder = async (item) => {
    const nextEnabled = !item.reminder_enabled;
    setSavedMeds((prev) =>
      prev.map((m) =>
        m.id === item.id ? { ...m, reminder_enabled: nextEnabled } : m
      )
    );

    try {
      await fetch(`/api/saved-meds/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminder_enabled: nextEnabled }),
      });
    } catch {
      fetchSavedMeds();
    }
  };

  const handleDelete = async (id) => {
    setSavedMeds((prev) => prev.filter((m) => m.id !== id));
    try {
      await fetch(`/api/saved-meds/${id}`, { method: 'DELETE' });
    } catch {
      fetchSavedMeds();
    }
  };

  return (
    <MobileFrame>
      <div className="flex-1 flex flex-col px-5 pt-5 pb-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-5 pb-4 border-b border-[#E5DEC9]">
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="p-1.5 -ml-1.5 rounded-xl text-[#555E4B] hover:text-[#2A3321] hover:bg-[#EFE7D4]/70"
              aria-label="মূল পাতায় ফিরে যান"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-editorial text-xl font-bold text-[#2A3321] leading-tight">
                সংরক্ষিত ওষুধের তালিকা
              </h1>
              <p className="text-[11.5px] text-[#555E4B]">
                মোট {toBanglaDigits(savedMeds.length)}টি ওষুধ ও রিমাইন্ডার
              </p>
            </div>
          </div>

          <Link
            to="/scan"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2A3321] text-[#F7F3EA] text-xs font-semibold"
          >
            <ScanLine className="w-3.5 h-3.5 text-[#C8B588]" />
            <span>নতুন যোগ</span>
          </Link>
        </header>

        {errorMsg && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16">
            <div className="w-9 h-9 rounded-full border-2 border-[#C8B588] border-t-[#2A3321] animate-spin mb-3" />
            <p className="text-sm text-[#555E4B]">তালিকা লোড হচ্ছে...</p>
          </div>
        ) : savedMeds.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
            <div className="w-16 h-16 rounded-2xl bg-[#EFE7D4] border border-[#C8B588]/60 flex items-center justify-center mb-4">
              <BookmarkCheck className="w-7 h-7 text-[#2A3321]" />
            </div>
            <h2 className="font-editorial text-lg font-bold text-[#2A3321] mb-1.5">
              এখনো কোনো ওষুধ সংরক্ষিত নেই
            </h2>
            <p className="text-xs text-[#555E4B] leading-relaxed mb-5">
              ওষুধের পাতা বা প্রেসক্রিপশন স্ক্যান করে আপনার নিয়মিত ওষুধ এবং খাওয়ার সময় এখানে সংরক্ষণ করুন।
            </p>
            <Link
              to="/scan"
              className="px-5 py-3 rounded-2xl bg-[#2A3321] text-[#F7F3EA] text-sm font-semibold inline-flex items-center gap-2 shadow-sm"
            >
              <ScanLine className="w-4 h-4 text-[#C8B588]" />
              <span>প্রথম ওষুধ স্ক্যান করুন</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-3.5">
            {savedMeds.map((item) => (
              <article
                key={item.id}
                className={`p-4 rounded-3xl border transition-all ${
                  item.reminder_enabled
                    ? 'bg-[#FBF9F4] border-[#E5DEC9] shadow-[0_3px_12px_rgba(42,51,33,0.04)]'
                    : 'bg-[#F7F3EA]/70 border-[#E5DEC9]/80 opacity-85'
                }`}
              >
                {/* Title & Actions Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-editorial text-[17px] font-bold text-[#2A3321] leading-snug">
                        {item.brand_bn} ({item.brand_en})
                      </h2>
                    </div>
                    <p className="text-xs text-[#555E4B] mt-0.5">
                      {item.generic_bn} • {item.strength_bn} • {item.price_range_bn}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleReminder(item)}
                      className={`p-2 rounded-xl border transition-colors ${
                        item.reminder_enabled
                          ? 'bg-[#EFE7D4] border-[#C8B588] text-[#2A3321]'
                          : 'bg-[#F7F3EA] border-[#E5DEC9] text-[#555E4B]'
                      }`}
                      title={
                        item.reminder_enabled
                          ? 'রিমাইন্ডার চালু আছে'
                          : 'রিমাইন্ডার বন্ধ আছে'
                      }
                      aria-label="রিমাইন্ডার চালু বা বন্ধ করুন"
                    >
                      {item.reminder_enabled ? (
                        <Bell className="w-4 h-4" />
                      ) : (
                        <BellOff className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl bg-[#F7F3EA] border border-[#E5DEC9] text-[#555E4B] hover:text-red-700 hover:border-red-200 transition-colors"
                      aria-label="তালিকা থেকে মুছে ফেলুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Note if present */}
                {item.reminder_note_bn && (
                  <p className="mt-2 text-[11.5px] px-2.5 py-1 rounded-lg bg-[#EFE7D4]/60 text-[#2A3321] inline-block">
                    নোট: {item.reminder_note_bn}
                  </p>
                )}

                {/* Dosage Schedule Tags (সকাল, দুপুর, রাত) */}
                <div className="mt-3 pt-3 border-t border-[#E5DEC9]/80 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    {SCHEDULE_SLOTS.map((slot) => {
                      const active = (item.schedule || []).includes(slot.id);
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => handleToggleSlot(item, slot.id)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                            active
                              ? 'bg-[#2A3321] text-[#F7F3EA] border-[#2A3321]'
                              : 'bg-[#F7F3EA] text-[#555E4B] border-[#E5DEC9] hover:border-[#C8B588]'
                          }`}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>

                  {item.slug && (
                    <Link
                      to={`/result?slug=${encodeURIComponent(item.slug)}`}
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#2A3321] hover:underline"
                    >
                      <span>বিস্তারিত</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </MobileFrame>
  );
}
