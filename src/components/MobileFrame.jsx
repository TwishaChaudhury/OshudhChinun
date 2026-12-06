import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ScanLine, BookmarkCheck } from 'lucide-react';

export default function MobileFrame({ children, hideNav = false }) {
  const location = useLocation();
  const pathname = location.pathname;

  const navItems = [
    { to: '/', label: 'মূল পাতা', icon: Home, active: pathname === '/' },
    { to: '/scan', label: 'স্ক্যান করুন', icon: ScanLine, active: pathname === '/scan' },
    { to: '/my-meds', label: 'আমার ওষুধ', icon: BookmarkCheck, active: pathname === '/my-meds' },
  ];

  return (
    <div className="min-h-screen w-full bg-[#EAE2D0] sm:py-6 sm:px-4 flex items-center justify-center">
      {/* Subtle desktop editorial background texture */}
      <div className="w-full max-w-md mx-auto min-h-screen sm:min-h-[820px] sm:max-h-[880px] bg-[#F7F3EA] text-[#2A3321] sm:rounded-[34px] sm:border sm:border-[#E5DEC9] sm:shadow-[0_24px_70px_rgba(42,51,33,0.14)] flex flex-col overflow-hidden relative">
        {/* Main scrollable viewport */}
        <div className="flex-1 overflow-y-auto mobile-scroll flex flex-col">
          {children}
        </div>

        {/* Bottom mobile navigation */}
        {!hideNav && (
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="shrink-0 bg-[#FBF9F4]/95 backdrop-blur-md border-t border-[#E5DEC9] px-4 py-2.5 flex items-center justify-around"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-2xl transition-all ${
                    item.active
                      ? 'bg-[#2A3321] text-[#F7F3EA] shadow-sm'
                      : 'text-[#555E4B] hover:text-[#2A3321] hover:bg-[#EFE7D4]/60'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={2} />
                  <span className="text-[11px] font-medium leading-none">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
