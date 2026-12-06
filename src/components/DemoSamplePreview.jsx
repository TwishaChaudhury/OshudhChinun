import React from 'react';

export default function DemoSamplePreview({ presetId }) {
  if (presetId === 'napa-extend') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#FBF9F4] to-[#EFE7D4]">
        <div className="w-full max-w-[240px] rounded-2xl border-2 border-[#C8B588] bg-white/95 p-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-2 mb-2.5">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-[#2A3321]">NAPA EXTEND</p>
              <p className="text-[10px] text-[#555E4B]">Paracetamol BP 665 mg</p>
            </div>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#EFE7D4] text-[#2A3321] font-semibold">
              Beximco
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 py-1">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="h-6 rounded-full bg-[#F7F3EA] border border-[#C8B588] shadow-inner flex items-center justify-center"
              >
                <div className="w-3.5 h-1.5 rounded-full bg-[#E5DEC9]" />
              </div>
            ))}
          </div>
          <p className="text-[10px] text-center text-[#555E4B] mt-2 font-medium">
            নাপা এক্সটেন্ড — ৬৬৫ মি.গ্রা. পাতা (ডেমো)
          </p>
        </div>
      </div>
    );
  }

  if (presetId === 'seclo-20') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#FBF9F4] to-[#EFE7D4]">
        <div className="w-full max-w-[240px] rounded-2xl border-2 border-[#C8B588] bg-[#F7F3EA] p-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-2 mb-2.5">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-[#2A3321]">SECLO® 20</p>
              <p className="text-[10px] text-[#555E4B]">Omeprazole 20 mg Capsule</p>
            </div>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#2A3321] text-[#F7F3EA] font-semibold">
              Square
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 py-1">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="h-6 rounded-full bg-gradient-to-r from-[#2A3321] via-[#2A3321] to-[#C8B588] border border-[#2A3321]/30 shadow-sm"
              />
            ))}
          </div>
          <p className="text-[10px] text-center text-[#555E4B] mt-2 font-medium">
            সেকলো ২০ — ওমিপ্রাজল ক্যাপসুল পাতা (ডেমো)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#FBF9F4] to-[#EFE7D4]">
      <div className="w-full max-w-[250px] rounded-2xl border border-[#C8B588] bg-[#FFFDF8] p-4 shadow-sm text-left">
        <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-2 mb-2.5">
          <div>
            <p className="text-[11px] font-bold text-[#2A3321]">ডা. আরিফুর রহমান</p>
            <p className="text-[9px] text-[#555E4B]">এমবিবিএস, এফসিপিএস (মেডিসিন)</p>
          </div>
          <span className="font-serif text-lg font-bold text-[#2A3321] italic">Rx</span>
        </div>
        <div className="space-y-2 text-[11px] text-[#2A3321] italic font-serif">
          <div className="flex justify-between border-b border-dashed border-[#E5DEC9] pb-1">
            <span>১. Cap. Sergel 20 mg</span>
            <span className="text-[#555E4B] not-italic text-[10px]">১+০+১ (খালি পেটে)</span>
          </div>
          <div className="flex justify-between border-b border-dashed border-[#E5DEC9] pb-1">
            <span>২. Tab. Azithrocin 500</span>
            <span className="text-[#555E4B] not-italic text-[10px]">০+১+০ (৫ দিন)</span>
          </div>
          <div className="flex justify-between">
            <span>৩. Tab. Monas 10 mg</span>
            <span className="text-[#555E4B] not-italic text-[10px]">০+০+১ (রাতে)</span>
          </div>
        </div>
        <p className="text-[10px] text-center text-[#555E4B] mt-3 font-medium">
          হাতের লেখা প্রেসক্রিপশন নমুনা (ডেমো)
        </p>
      </div>
    </div>
  );
}
