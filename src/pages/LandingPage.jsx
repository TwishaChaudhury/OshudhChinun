import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, BookmarkCheck, Sparkles, ArrowRight, Leaf } from 'lucide-react';
import MobileFrame from '../components/MobileFrame';

const STEPS = [
  {
    num: '১',
    text: 'ওষুধ বা প্রেসক্রিপশনের ছবি তুলুন',
  },
  {
    num: '২',
    text: 'আমরা ওষুধের নাম ও জেনেরিক খুঁজে দেব',
  },
  {
    num: '৩',
    text: 'কাজ, সতর্কতা ও বাজারদর দেখুন',
  },
];

export default function LandingPage() {
  return (
    <MobileFrame>
      <div className="flex-1 flex flex-col justify-between px-6 pt-8 pb-6">
        {/* Top Editorial Brand Header */}
        <header className="flex items-center justify-between pb-5 border-b border-[#E5DEC9]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#2A3321] text-[#F7F3EA] flex items-center justify-center shadow-sm">
              <Leaf className="w-4 h-4 text-[#C8B588]" strokeWidth={2.2} />
            </div>
            <div>
              <span className="font-editorial text-xl font-bold tracking-tight text-[#2A3321] block leading-none">
                ওষুধচিনুন
              </span>
              <span className="text-[11px] text-[#555E4B] font-medium">
                সঠিক ওষুধের সহজ বাংলা সহায়িকা
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFE7D4] border border-[#E5DEC9] text-[11px] font-medium text-[#2A3321]">
            <Sparkles className="w-3 h-3 text-[#2A3321]" />
            বাংলা এআই
          </span>
        </header>

        {/* Hero Section */}
        <section className="py-6">
          <div className="inline-block px-3 py-1 rounded-full bg-[#C8B588]/25 border border-[#C8B588]/60 text-[12px] font-medium text-[#2A3321] mb-4">
            বাংলাদেশের প্রতিটি পরিবারের জন্য
          </div>

          <h1 className="font-editorial text-[32px] leading-[1.24] font-bold text-[#2A3321] mb-3.5">
            ছবি তুলুন। বাকিটা ওষুধচিনুন।
          </h1>

          <p className="text-[15px] leading-relaxed text-[#555E4B]">
            ওষুধের পাতা বা প্রেসক্রিপশনের ছবি তুলুন। জেনে নিন সঠিক কাজ, খাওয়ার নিয়ম ও বাজারদর।
          </p>
        </section>

        {/* 3 Numbered Editorial Steps */}
        <section aria-label="ব্যবহারের নিয়ম" className="space-y-3 mb-7">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#FBF9F4] border border-[#E5DEC9] shadow-[0_2px_10px_rgba(42,51,33,0.03)]"
            >
              <div className="w-9 h-9 shrink-0 rounded-full bg-[#C8B588]/40 border border-[#C8B588] text-[#2A3321] flex items-center justify-center font-editorial font-bold text-base">
                {step.num}
              </div>
              <p className="text-[14.5px] font-medium text-[#2A3321] leading-snug">
                {step.text}
              </p>
            </div>
          ))}
        </section>

        {/* Primary & Secondary CTAs */}
        <section className="space-y-3 mt-auto">
          <Link
            to="/scan"
            className="w-full py-4 px-5 rounded-2xl bg-[#2A3321] hover:bg-[#1f2618] active:scale-[0.99] text-[#F7F3EA] font-semibold text-[15.5px] flex items-center justify-between shadow-[0_10px_24px_rgba(42,51,33,0.18)] transition-all"
          >
            <span className="flex items-center gap-3">
              <Camera className="w-5 h-5 text-[#C8B588]" />
              <span>ক্যামেরা চালু করুন / ছবি তুলুন</span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#C8B588]" />
          </Link>

          <Link
            to="/my-meds"
            className="w-full py-3.5 px-5 rounded-2xl bg-[#FBF9F4] hover:bg-[#EFE7D4]/70 border border-[#C8B588] text-[#2A3321] font-semibold text-[15px] flex items-center justify-center gap-2.5 transition-all"
          >
            <BookmarkCheck className="w-4 h-4 text-[#2A3321]" />
            <span>সংরক্ষিত ওষুধের তালিকা</span>
          </Link>

          <p className="text-center text-[11.5px] text-[#555E4B] pt-2">
            তথ্যসূত্র: বাংলাদেশের অনুমোদিত ওষুধ ও আনুমানিক খুচরা বাজারদর
          </p>
        </section>
      </div>
    </MobileFrame>
  );
}
