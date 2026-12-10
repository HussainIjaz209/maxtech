'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { 
  GraduationCap, 
  Sun, 
  Moon, 
  Languages, 
  LogOut, 
  User, 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  CreditCard, 
  Calendar, 
  Award,
  Phone
} from 'lucide-react';

interface HeaderProps {
  user?: {
    id: string;
    name: string;
    email?: string | null;
    role: string;
    admissionNo?: string;
  } | null;
}

export default function Header({ user }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const isAdmin = user?.role === 'ADMIN';
  const isStudent = user?.role === 'STUDENT';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-sm no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <Link href={isAdmin ? "/admin" : isStudent ? "/portal" : "/"} className="flex items-center space-x-3 rtl:space-x-reverse group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-1.5">
                <span>MAX TECH</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  SWAT
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Computer Institute – Mingora
              </p>
            </div>
          </Link>

          {/* Navigation Links for Authenticated Users */}
          {user && (
            <nav className="hidden md:flex items-center space-x-1 rtl:space-x-reverse text-sm font-medium">
              {user.role === 'TEACHER' ? (
                <Link 
                  href="/teacher" 
                  className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                    pathname === '/teacher' 
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold' 
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Teacher Portal</span>
                </Link>
              ) : isStudent ? (
                <>
                  <Link 
                    href="/portal" 
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      pathname === '/portal' 
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold' 
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>My Courses</span>
                  </Link>
                  <Link 
                    href="/portal/fees" 
                    className="px-3 py-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Fee Ledger</span>
                  </Link>
                  <Link 
                    href="/portal/schedule" 
                    className="px-3 py-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Timetable</span>
                  </Link>
                </>
              ) : null}
            </nav>
          )}

          {/* Right Action Controls */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            {/* Urdu / English Switcher */}
            <button
              onClick={toggleLang}
              title="Switch Language / زبان تبدیل کریں"
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'اردو' : 'English'}</span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* User Profile / Logout */}
            {user ? (
              <div className="flex items-center space-x-2 rtl:space-x-reverse pl-2 border-l border-slate-200 dark:border-slate-800">
                <div className="hidden sm:block text-right rtl:text-left">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[130px]">
                    {user.name}
                  </div>
                  <div className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">
                    {user.role} {user.admissionNo && `• ${user.admissionNo}`}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
