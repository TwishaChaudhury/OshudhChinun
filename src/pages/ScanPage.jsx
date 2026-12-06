import React, { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Upload,
  Sparkles,
  FileText,
  Pill,
  Loader2,
  X,
} from 'lucide-react';
import MobileFrame from '../components/MobileFrame';
import DemoSamplePreview from '../components/DemoSamplePreview';

const DEMO_PRESETS = [
  {
    id: 'napa-extend',
    title: 'নাপা এক্সটেন্ড',
    subtitle: 'জ্বর ও ব্যথার পাতা',
    icon: Pill,
  },
  {
    id: 'seclo-20',
    title: 'সেকলো ২০',
    subtitle: 'গ্যাস্ট্রিক ক্যাপসুল',
    icon: Pill,
  },
  {
    id: 'handwritten-rx',
    title: 'হাতের লেখা প্রেসক্রিপশন',
    subtitle: 'ডাক্তারের ৩টি ওষুধ',
    icon: FileText,
  },
];

export default function ScanPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [activePreset, setActivePreset] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileSelected = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('অনুগ্রহ করে কেবল ছবির ফাইল (JPG, PNG, WEBP) নির্বাচন করুন।');
      return;
    }
    setErrorMsg('');
    setActivePreset('');
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    handleFileSelected(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  const clearSelection = (e) => {
    e.stopPropagation();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setActivePreset('');
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const runAnalysis = async ({ file = null, presetId = '' }) => {
    setIsAnalyzing(true);
    setErrorMsg('');
    try {
      let response;
      if (presetId) {
        response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ presetId }),
        });
      } else if (file) {
        const formData = new FormData();
        formData.append('image', file);
        response = await fetch('/api/analyze', {
          method: 'POST',
          body: formData,
        });
      } else {
        setIsAnalyzing(false);
        return;
      }

      const data = await response.json();
      if (!response.ok || !data.ok || !data.medicines?.length) {
        throw new Error(data.error_bn || 'ওষুধ শনাক্ত করা যায়নি।');
      }

      const payload = {
        medicines: data.medicines,
        isPrescription: Boolean(data.isPrescription),
        analysisNoteBn: data.analysisNoteBn || '',
        mode: data.mode || '',
      };

      sessionStorage.setItem('oshudhchinun_last_result', JSON.stringify(payload));
      navigate('/result', { state: payload });
    } catch (err) {
      setErrorMsg(err.message || 'সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDemoPreset = async (presetId) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setActivePreset(presetId);
    setErrorMsg('');
    await runAnalysis({ presetId });
  };

  return (
    <MobileFrame>
      <div className="flex-1 flex flex-col px-5 pt-5 pb-6">
        {/* Top Header */}
        <header className="flex items-center justify-between mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#555E4B] hover:text-[#2A3321] py-1.5 px-2.5 -ml-2 rounded-xl hover:bg-[#EFE7D4]/70 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ফিরে যান</span>
          </Link>
          <h1 className="font-editorial text-lg font-bold text-[#2A3321]">
            ওষুধের ছবি তুলুন
          </h1>
          <div className="w-16" />
        </header>

        {/* Interactive Camera / Upload Frame with Corner Viewfinder Brackets */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => !isAnalyzing && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !isAnalyzing) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative w-full aspect-[4/4.2] rounded-3xl border transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center ${
            isDragging
              ? 'border-[#2A3321] bg-[#EFE7D4]'
              : 'border-[#E5DEC9] bg-[#FBF9F4] hover:border-[#C8B588]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
            aria-label="ওষুধের পাতা বা প্রেসক্রিপশনের ছবি আপলোড করুন"
          />

          {/* 4 Corner Viewfinder Brackets */}
          <span className="pointer-events-none absolute top-4 left-4 w-8 h-8 border-t-[3px] border-l-[3px] border-[#2A3321] rounded-tl-xl z-20" />
          <span className="pointer-events-none absolute top-4 right-4 w-8 h-8 border-t-[3px] border-r-[3px] border-[#2A3321] rounded-tr-xl z-20" />
          <span className="pointer-events-none absolute bottom-4 left-4 w-8 h-8 border-b-[3px] border-l-[3px] border-[#2A3321] rounded-bl-xl z-20" />
          <span className="pointer-events-none absolute bottom-4 right-4 w-8 h-8 border-b-[3px] border-r-[3px] border-[#2A3321] rounded-br-xl z-20" />

          {/* Animated Scanning Beam while Analyzing */}
          {isAnalyzing && (
            <div className="pointer-events-none absolute inset-x-6 h-0.5 bg-gradient-to-r from-transparent via-[#2A3321] to-transparent shadow-[0_0_12px_#C8B588] z-30 animate-scan-line" />
          )}

          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="নির্বাচিত ওষুধের ছবি"
                className="w-full h-full object-contain p-5"
              />
              {!isAnalyzing && (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="absolute top-5 right-5 z-30 w-8 h-8 rounded-full bg-[#2A3321]/85 text-[#F7F3EA] flex items-center justify-center hover:bg-[#2A3321]"
                  aria-label="ছবি বাতিল করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </>
          ) : activePreset ? (
            <DemoSamplePreview presetId={activePreset} />
          ) : (
            <div className="px-8 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-[#EFE7D4] border border-[#C8B588]/70 flex items-center justify-center mb-4">
                <Camera className="w-7 h-7 text-[#2A3321]" strokeWidth={1.8} />
              </div>
              <p className="font-editorial text-lg font-bold text-[#2A3321] mb-1.5">
                {isDragging ? 'ছবি এখানে ছেড়ে দিন' : 'ওষুধের ছবি তুলুন'}
              </p>
              <p className="text-[13px] text-[#555E4B] leading-relaxed mb-4">
                ওষুধের পাতা বা প্রেসক্রিপশনের পরিষ্কার ছবি তুলুন অথবা গ্যালারি থেকে আপলোড করুন
              </p>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EFE7D4] border border-[#C8B588] text-xs font-semibold text-[#2A3321]">
                <Upload className="w-3.5 h-3.5" />
                <span>ছবি নির্বাচন / ক্যামেরা চালু করুন</span>
              </span>
            </div>
          )}

          {/* Analyzing Overlay */}
          {isAnalyzing && (
            <div className="absolute inset-0 bg-[#F7F3EA]/75 backdrop-blur-[2px] flex flex-col items-center justify-center z-20 px-6 text-center">
              <div className="w-12 h-12 rounded-full bg-[#2A3321] text-[#C8B588] flex items-center justify-center mb-3 shadow-md">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <p className="font-editorial text-base font-bold text-[#2A3321]">
                ওষুধের তথ্য বিশ্লেষণ করা হচ্ছে...
              </p>
              <p className="text-xs text-[#555E4B] mt-1">
                অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করুন
              </p>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-3 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs font-medium"
          >
            {errorMsg}
          </div>
        )}

        {/* Analyze Uploaded Image CTA */}
        {selectedFile && !isAnalyzing && (
          <button
            type="button"
            onClick={() => runAnalysis({ file: selectedFile })}
            className="mt-4 w-full py-3.5 px-5 rounded-2xl bg-[#2A3321] hover:bg-[#1f2618] text-[#F7F3EA] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <Sparkles className="w-4 h-4 text-[#C8B588]" />
            <span>ওষুধটি শনাক্ত করুন</span>
          </button>
        )}

        {/* Demo Presets Bar */}
        <section className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-editorial text-sm font-bold text-[#2A3321]">
              ডেমো ছবি দিয়ে পরীক্ষা করুন
            </h2>
            <span className="text-[11px] text-[#555E4B]">ক্যামেরা ছাড়াই দেখুন</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {DEMO_PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isSelected = activePreset === preset.id && isAnalyzing;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleDemoPreset(preset.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'bg-[#2A3321] text-[#F7F3EA] border-[#2A3321]'
                      : 'bg-[#FBF9F4] hover:bg-[#EFE7D4]/80 text-[#2A3321] border-[#E5DEC9] hover:border-[#C8B588]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#C8B588]/25 text-[#C8B588]'
                          : 'bg-[#EFE7D4] text-[#2A3321]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold leading-tight">
                        {preset.title}
                      </p>
                      <p
                        className={`text-[11.5px] mt-0.5 ${
                          isSelected ? 'text-[#C8B588]' : 'text-[#555E4B]'
                        }`}
                      >
                        {preset.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      isSelected
                        ? 'bg-[#C8B588] text-[#2A3321]'
                        : 'bg-[#EFE7D4] text-[#2A3321]'
                    }`}
                  >
                    দেখুন
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </MobileFrame>
  );
}
