import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Volume2,
  Square,
  Plus,
  BellPlus,
  Stethoscope,
  Clock,
  AlertTriangle,
  Layers,
  ShieldAlert,
  Building2,
  Check,
  X,
} from 'lucide-react';
import MobileFrame from '../components/MobileFrame';
import { SCHEDULE_SLOTS, toBanglaDigits } from '../utils/bangla';

export default function ResultPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const slugParam = searchParams.get('slug');

  const [analysisData, setAnalysisData] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState('');

  const [saving, setSaving] = useState(false);
  const [savedIds, setSavedIds] = useState({});
  const [feedbackToast, setFeedbackToast] = useState('');

  // Reminder modal / drawer state
  const [reminderOpen, setReminderOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(['সকাল']);
  const [reminderNote, setReminderNote] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadResult() {
      setLoading(true);
      if (slugParam) {
        try {
          const res = await fetch(`/api/medicines/${encodeURIComponent(slugParam)}`);
          const data = await res.json();
          if (!cancelled && res.ok && data.ok && data.medicine) {
            setAnalysisData({
              medicines: [data.medicine],
              isPrescription: false,
              analysisNoteBn: 'সংরক্ষিত তালিকা থেকে বিস্তারিত তথ্য দেখানো হচ্ছে।',
            });
            setSelectedIndex(0);
            setSelectedSchedule(data.medicine.default_schedule || ['সকাল']);
            setLoading(false);
            return;
          }
        } catch {
          // fall through to sessionStorage
        }
      }

      if (location.state?.medicines?.length) {
        setAnalysisData(location.state);
        setSelectedIndex(0);
        setSelectedSchedule(
          location.state.medicines[0]?.default_schedule || ['সকাল']
        );
        setLoading(false);
        return;
      }

      const cached = sessionStorage.getItem('oshudhchinun_last_result');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed?.medicines?.length) {
            setAnalysisData(parsed);
            setSelectedIndex(0);
            setSelectedSchedule(parsed.medicines[0]?.default_schedule || ['সকাল']);
            setLoading(false);
            return;
          }
        } catch {
          // ignore malformed cache
        }
      }

      // Default graceful load of Napa Extend if navigated directly to /result
      try {
        const res = await fetch('/api/medicines/napa-extend');
        const data = await res.json();
        if (!cancelled && res.ok && data.medicine) {
          setAnalysisData({
            medicines: [data.medicine],
            isPrescription: false,
            analysisNoteBn: 'নমুনা ওষুধের তথ্য দেখানো হচ্ছে।',
          });
          setSelectedSchedule(data.medicine.default_schedule || ['সকাল']);
        }
      } catch {
        // leave empty
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadResult();

    return () => {
      cancelled = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [slugParam, location.state]);

  const medicines = analysisData?.medicines || [];
  const activeMed = medicines[selectedIndex] || null;

  useEffect(() => {
    if (activeMed) {
      setSelectedSchedule(activeMed.default_schedule || ['সকাল']);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [selectedIndex, activeMed?.id]);

  const showToast = (msg) => {
    setFeedbackToast(msg);
    setTimeout(() => {
      setFeedbackToast('');
    }, 3200);
  };

  const handleToggleSpeech = () => {
    if (!activeMed) return;
    setSpeechNotice('');

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice('আপনার ব্রাউজারে অডিও পাঠ সুবিধা সমর্থিত নয়।');
      return;
    }

    const synth = window.speechSynthesis;
    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    synth.cancel();
    const summaryText = `${activeMed.brand_bn}। জেনেরিক: ${activeMed.generic_bn} ${activeMed.strength_bn}। আনুমানিক বাজারদর ${activeMed.price_range_bn}। কী কাজ করে: ${activeMed.indications_bn} খাওয়ার নিয়ম: ${activeMed.dosage_bn} সতর্কতা: ${activeMed.precautions_bn}`;

    const utterance = new SpeechSynthesisUtterance(summaryText);
    const voices = synth.getVoices();
    const banglaVoice =
      voices.find((v) => v.lang?.toLowerCase().includes('bn-bd')) ||
      voices.find((v) => v.lang?.toLowerCase().includes('bn-in')) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('bn'));

    if (banglaVoice) {
      utterance.voice = banglaVoice;
      utterance.lang = banglaVoice.lang;
    } else {
      utterance.lang = 'bn-BD';
      setSpeechNotice(
        'এই ডিভাইসে বাংলা ভয়েস প্যাক না থাকলে শব্দ অস্পষ্ট হতে পারে।'
      );
    }

    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => {
      setIsSpeaking(false);
      setSpeechNotice('অডিও চালু করতে সমস্যা হয়েছে।');
    };

    setIsSpeaking(true);
    synth.speak(utterance);
  };

  const handleSaveToList = async (withReminder = false, customSchedule = null) => {
    if (!activeMed || saving) return;
    setSaving(true);
    try {
      const res = await fetch('/api/saved-meds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicine_id: activeMed.id,
          schedule: customSchedule || activeMed.default_schedule || ['সকাল'],
          reminder_enabled: true,
          reminder_note_bn: withReminder ? reminderNote : '',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error_bn || 'সংরক্ষণ করা যায়নি।');
      }
      setSavedIds((prev) => ({ ...prev, [activeMed.id]: true }));
      setReminderOpen(false);
      showToast(
        withReminder
          ? `${activeMed.brand_bn} রিমাইন্ডারসহ তালিকায় যুক্ত হয়েছে`
          : `${activeMed.brand_bn} তালিকায় সংরক্ষিত হয়েছে`
      );
    } catch (err) {
      showToast(err.message || 'সংরক্ষণ করতে সমস্যা হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  const toggleSlot = (slotId) => {
    setSelectedSchedule((prev) => {
      if (prev.includes(slotId)) {
        return prev.length > 1 ? prev.filter((s) => s !== slotId) : prev;
      }
      return [...prev, slotId];
    });
  };

  return (
    <MobileFrame>
      <div className="flex-1 flex flex-col px-5 pt-5 pb-6 relative">
        {/* Top Bar */}
        <header className="flex items-center justify-between mb-4">
          <Link
            to="/scan"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#555E4B] hover:text-[#2A3321] py-1.5 px-2.5 -ml-2 rounded-xl hover:bg-[#EFE7D4]/70 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>নতুন স্ক্যান</span>
          </Link>

          <Link
            to="/my-meds"
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#EFE7D4] border border-[#E5DEC9] text-[#2A3321] hover:bg-[#C8B588]/40 transition-colors"
          >
            আমার তালিকা
          </Link>
        </header>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
            <div className="w-10 h-10 rounded-full border-2 border-[#C8B588] border-t-[#2A3321] animate-spin mb-3" />
            <p className="text-sm text-[#555E4B]">তথ্য লোড হচ্ছে...</p>
          </div>
        ) : !activeMed ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <p className="font-editorial text-lg font-bold text-[#2A3321] mb-2">
              কোনো ওষুধ পাওয়া যায়নি
            </p>
            <Link
              to="/scan"
              className="mt-3 px-5 py-2.5 rounded-2xl bg-[#2A3321] text-[#F7F3EA] text-sm font-semibold"
            >
              আবার স্ক্যান করুন
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Multi-medicine Rx Switcher */}
            {medicines.length > 1 && (
              <div className="p-3 rounded-2xl bg-[#EFE7D4]/70 border border-[#E5DEC9]">
                <p className="text-[11.5px] font-medium text-[#555E4B] mb-2">
                  প্রেসক্রিপশন থেকে {toBanglaDigits(medicines.length)}টি ওষুধ শনাক্ত হয়েছে:
                </p>
                <div className="flex flex-wrap gap-2">
                  {medicines.map((med, idx) => (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        idx === selectedIndex
                          ? 'bg-[#2A3321] text-[#F7F3EA] shadow-sm'
                          : 'bg-[#FBF9F4] text-[#2A3321] border border-[#E5DEC9]'
                      }`}
                    >
                      {toBanglaDigits(idx + 1)}. {med.brand_bn}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Identification Badge + Hero Card */}
            <section className="p-5 rounded-3xl bg-[#FBF9F4] border border-[#E5DEC9] shadow-[0_4px_18px_rgba(42,51,33,0.05)]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE7D4] border border-[#C8B588]/70 text-[12px] font-semibold text-[#2A3321]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2A3321]" />
                  <span>ওষুধটি শনাক্ত করা হয়েছে</span>
                </span>

                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    isSpeaking
                      ? 'bg-[#2A3321] text-[#F7F3EA] border-[#2A3321]'
                      : 'bg-[#F7F3EA] text-[#2A3321] border-[#C8B588] hover:bg-[#EFE7D4]'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>থামান</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>শুনুন</span>
                    </>
                  )}
                </button>
              </div>

              {speechNotice && (
                <p className="text-[11px] text-[#555E4B] mb-2">{speechNotice}</p>
              )}

              <h1 className="font-editorial text-[24px] font-bold text-[#2A3321] leading-snug">
                {activeMed.brand_bn} ({activeMed.brand_en})
              </h1>

              <p className="text-[14px] text-[#555E4B] font-medium mt-1.5 leading-relaxed">
                জেনেরিক: {activeMed.generic_bn} {activeMed.strength_bn} • {activeMed.pack_size_bn}
              </p>

              <div className="inline-flex items-center gap-1.5 mt-2.5 text-[12px] text-[#555E4B]">
                <Building2 className="w-3.5 h-3.5 text-[#C8B588]" />
                <span>প্রস্তুতকারক: {activeMed.manufacturer_bn}</span>
              </div>

              {/* Prominent Price Range Display */}
              <div className="mt-4 p-4 rounded-2xl bg-[#F7F3EA] border border-[#E5DEC9] flex items-center justify-between">
                <div>
                  <p className="font-editorial text-[28px] font-bold text-[#2A3321] leading-none">
                    {activeMed.price_range_bn}
                  </p>
                  <p className="text-[12px] text-[#555E4B] mt-1.5 font-medium">
                    {activeMed.price_note_bn}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-[#C8B588]/30 text-[11px] font-semibold text-[#2A3321]">
                  আনুমানিক মূল্য
                </span>
              </div>
            </section>

            {/* Plain-Bangla Breakdown Cards */}
            <section className="space-y-3">
              {/* কী কাজ করে */}
              <article className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E5DEC9]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-xl bg-[#EFE7D4] flex items-center justify-center">
                    <Stethoscope className="w-4 h-4 text-[#2A3321]" />
                  </div>
                  <h2 className="font-editorial text-[16px] font-bold text-[#2A3321]">
                    কী কাজ করে
                  </h2>
                </div>
                <p className="text-[14px] leading-relaxed text-[#2A3321]/90">
                  {activeMed.indications_bn}
                </p>
              </article>

              {/* খাওয়ার নিয়ম */}
              <article className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E5DEC9]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-xl bg-[#EFE7D4] flex items-center justify-center">
                    <Clock className="w-4 h-4 text-[#2A3321]" />
                  </div>
                  <h2 className="font-editorial text-[16px] font-bold text-[#2A3321]">
                    খাওয়ার নিয়ম
                  </h2>
                </div>
                <p className="text-[14px] leading-relaxed text-[#2A3321]/90">
                  {activeMed.dosage_bn}
                </p>
              </article>

              {/* সাধারণ সতর্কতা */}
              <article className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#C8B588]/70">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-xl bg-[#C8B588]/30 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-[#2A3321]" />
                  </div>
                  <h2 className="font-editorial text-[16px] font-bold text-[#2A3321]">
                    সাধারণ সতর্কতা
                  </h2>
                </div>
                <p className="text-[14px] leading-relaxed text-[#2A3321]/90">
                  {activeMed.precautions_bn}
                </p>
              </article>

              {/* বিকল্প ব্র্যান্ড */}
              <article className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E5DEC9]">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-xl bg-[#EFE7D4] flex items-center justify-center">
                    <Layers className="w-4 h-4 text-[#2A3321]" />
                  </div>
                  <h2 className="font-editorial text-[16px] font-bold text-[#2A3321]">
                    বিকল্প ব্র্যান্ড
                  </h2>
                </div>
                <div className="space-y-2">
                  {(activeMed.alternatives || []).map((alt, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F7F3EA] border border-[#E5DEC9]"
                    >
                      <div>
                        <p className="text-[13.5px] font-semibold text-[#2A3321]">
                          {alt.brand_bn} ({alt.brand_en})
                        </p>
                        <p className="text-[11.5px] text-[#555E4B]">
                          {alt.manufacturer_bn}
                        </p>
                      </div>
                      <span className="text-[13px] font-bold text-[#2A3321] bg-[#EFE7D4] px-2.5 py-1 rounded-lg">
                        {alt.price_bn}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            {/* Action Buttons */}
            <section className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveToList(false)}
                className={`py-3.5 px-3 rounded-2xl font-semibold text-[13.5px] flex items-center justify-center gap-1.5 transition-all ${
                  savedIds[activeMed.id]
                    ? 'bg-[#EFE7D4] text-[#2A3321] border border-[#C8B588]'
                    : 'bg-[#2A3321] hover:bg-[#1f2618] text-[#F7F3EA] shadow-sm'
                }`}
              >
                {savedIds[activeMed.id] ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>তালিকায় যুক্ত</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-[#C8B588]" />
                    <span>তালিকায় যুক্ত করুন</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => setReminderOpen(true)}
                className="py-3.5 px-3 rounded-2xl bg-[#FBF9F4] hover:bg-[#EFE7D4] border border-[#C8B588] text-[#2A3321] font-semibold text-[13.5px] flex items-center justify-center gap-1.5 transition-all"
              >
                <BellPlus className="w-4 h-4 text-[#2A3321]" />
                <span>+ রিমাইন্ডার সেট করুন</span>
              </button>
            </section>

            {/* Toast feedback */}
            {feedbackToast && (
              <div className="px-4 py-2.5 rounded-2xl bg-[#2A3321] text-[#F7F3EA] text-xs font-medium text-center shadow-md">
                {feedbackToast}
              </div>
            )}

            {/* Bottom Safety Notice */}
            <footer className="p-3.5 rounded-2xl bg-[#EFE7D4]/60 border border-[#E5DEC9] flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#2A3321] shrink-0 mt-0.5" />
              <p className="text-[12px] leading-relaxed text-[#555E4B]">
                এটি শুধুমাত্র তথ্যমূলক সহায়তা। যেকোনো ওষুধ সেবনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।
              </p>
            </footer>
          </div>
        )}

        {/* Reminder Drawer Overlay */}
        {reminderOpen && activeMed && (
          <div className="fixed sm:absolute inset-0 z-40 bg-[#2A3321]/45 backdrop-blur-[2px] flex items-end justify-center">
            <div className="w-full max-w-md bg-[#F7F3EA] rounded-t-3xl border-t border-[#E5DEC9] p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-editorial text-lg font-bold text-[#2A3321]">
                  ওষুধ খাওয়ার সময় নির্ধারণ করুন
                </h3>
                <button
                  type="button"
                  onClick={() => setReminderOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#EFE7D4] flex items-center justify-center text-[#2A3321]"
                  aria-label="বন্ধ করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#555E4B] mb-3">
                {activeMed.brand_bn} ({activeMed.strength_bn}) কখন খাবেন তা নির্বাচন করুন:
              </p>

              <div className="grid grid-cols-3 gap-2 mb-4">
                {SCHEDULE_SLOTS.map((slot) => {
                  const active = selectedSchedule.includes(slot.id);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => toggleSlot(slot.id)}
                      className={`py-3 px-2 rounded-2xl border text-center transition-all ${
                        active
                          ? 'bg-[#2A3321] text-[#F7F3EA] border-[#2A3321]'
                          : 'bg-[#FBF9F4] text-[#2A3321] border-[#E5DEC9]'
                      }`}
                    >
                      <p className="text-sm font-bold">{slot.label}</p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          active ? 'text-[#C8B588]' : 'text-[#555E4B]'
                        }`}
                      >
                        {slot.sublabel}
                      </p>
                    </button>
                  );
                })}
              </div>

              <label className="block mb-4">
                <span className="text-xs font-medium text-[#555E4B] block mb-1.5">
                  সংক্ষিপ্ত নোট (ঐচ্ছিক)
                </span>
                <input
                  type="text"
                  value={reminderNote}
                  onChange={(e) => setReminderNote(e.target.value)}
                  placeholder="যেমন: ভরা পেটে খাবেন"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#E5DEC9] text-sm text-[#2A3321] placeholder:text-[#555E4B]/60 focus:outline-none focus:border-[#2A3321]"
                />
              </label>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveToList(true, selectedSchedule)}
                className="w-full py-3.5 rounded-2xl bg-[#2A3321] text-[#F7F3EA] font-semibold text-sm hover:bg-[#1f2618] transition-all"
              >
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'রিমাইন্ডার সংরক্ষণ করুন'}
              </button>
            </div>
          </div>
        )}
      </div>
    </MobileFrame>
  );
}
