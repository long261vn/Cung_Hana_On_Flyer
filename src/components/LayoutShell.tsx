import React from 'react';
import {
  BookOpen,
  FileCheck2,
  FolderOpen,
  Gamepad2,
  GraduationCap,
  Home,
  Shield,
} from 'lucide-react';
import type { AppSection } from '../types/flyers';

interface LayoutShellProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  children: React.ReactNode;
}

// Strict 3-Zone Top Bar: 5 concise single-line desktop nav links (Brand clicks Home)
const DESKTOP_NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'vocabulary', label: 'Từ vựng' },
  { id: 'grammar', label: 'Ngữ pháp' },
  { id: 'practice', label: 'Luyện thi' },
  { id: 'games', label: 'Trò chơi' },
  { id: 'info', label: 'Cẩm nang & PDF' },
];

const MOBILE_NAV_ITEMS: {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'vocabulary', label: 'Từ vựng', icon: BookOpen },
  { id: 'grammar', label: 'Ngữ pháp', icon: GraduationCap },
  { id: 'practice', label: 'Luyện thi', icon: FileCheck2 },
  { id: 'games', label: 'Trò chơi', icon: Gamepad2 },
  { id: 'info', label: 'Tài liệu', icon: FolderOpen },
];

export default function LayoutShell({ activeSection, onNavigate, children }: LayoutShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7] text-[#1E293B]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FFFDF7]/95 backdrop-blur-sm border-b border-amber-200/70">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Single-line Brand Wordmark (clicks Home) */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-[17px] sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors cursor-pointer flex items-center gap-2"
          >
            <span
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-sm ring-1 ring-sky-200/80 shrink-0"
              aria-hidden="true"
            >
              <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
                {/* Soft storybook wings */}
                <path
                  d="M4.5 14.5C6.8 11.8 9.8 11 12.2 12.6L11.5 17.2C8.8 17.6 6.2 16.8 4.5 14.5Z"
                  fill="#E0F2FE"
                />
                <path
                  d="M27.5 14.5C25.2 11.8 22.2 11 19.8 12.6L20.5 17.2C23.2 17.6 25.8 16.8 27.5 14.5Z"
                  fill="#E0F2FE"
                />
                {/* Golden Cambridge Shield */}
                <path
                  d="M16 5.5L23.5 8.4V15.4C23.5 20.5 20.3 24.4 16 26.5C11.7 24.4 8.5 20.5 8.5 15.4V8.4L16 5.5Z"
                  fill="#FBBF24"
                  stroke="#FEF3C7"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                {/* Inner Bright Star */}
                <path
                  d="M16 10.6L17.45 13.75L20.9 14.15L18.35 16.45L19.05 19.85L16 18.1L12.95 19.85L13.65 16.45L11.1 14.15L14.55 13.75L16 10.6Z"
                  fill="#FFFFFF"
                />
              </svg>
            </span>
            <span>Cùng Hana ôn Flyer</span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links (Desktop & Tablet) */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-semibold text-slate-600"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-sky-700 border-sky-600 font-bold'
                      : 'border-transparent hover:text-slate-900 hover:border-amber-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('mock-test')}
              className={`btn-3d px-3 sm:px-4 py-2 text-sm font-bold rounded-xl whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeSection === 'mock-test'
                  ? 'bg-amber-500 text-white'
                  : 'bg-sky-600 text-white hover:bg-sky-700'
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Thi thử</span>
              <span className="hidden sm:inline">Thi thử 15 Khiên</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8 pb-24 md:pb-12">
        {children}
      </main>

      {/* Quiet Footer (Desktop) */}
      <footer className="hidden md:block border-t border-amber-200/60 bg-amber-50/30 py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between gap-4">
          <span>Cùng Hana ôn Flyer · Lộ trình Pre A1 Starters → A1 Movers → A2 Flyers</span>
          <span>Ôn tập miễn phí trên trình duyệt · Duyệt thư mục PDF không cần đăng nhập</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (<= 15% sticky height, >= 52px touch targets) */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-1 py-1"
      >
        <div className="grid grid-cols-6 gap-0.5">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] leading-tight font-bold transition-colors cursor-pointer ${
                  isActive ? 'text-sky-700 bg-sky-50' : 'text-slate-600'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full px-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
