'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { 
  GraduationCap, 
  BookOpen, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Phone, 
  ArrowRight, 
  Award, 
  CheckCircle, 
  Search,
  Sparkles
} from 'lucide-react';

export default function HomePage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [verifyCode, setVerifyCode] = useState('');
  const [searchFilter, setSearchFilter] = useState('');

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (data.courses) setCourses(data.courses);
      })
      .catch(console.error);
  }, []);

  const filteredCourses = courses.filter(c => 
    c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    c.duration.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900 via-teal-900 to-slate-950 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold backdrop-blur">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Admissions Open • Mingora Swat, Khyber Pakhtunkhwa</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            MAX TECH COMPUTER INSTITUTE
          </h1>
          <p className="text-base sm:text-lg text-emerald-100/90 max-w-2xl mx-auto font-normal">
            Admission, Fee & Learning Management System. 33 Professional IT & AI Courses with hands-on lab training and verifiable industry certification.
          </p>

          {/* Quick Access Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Link
              href="/login"
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Student Learning Portal</span>
            </Link>
          </div>

          {/* Institute Info Badges */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-emerald-200/80">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>Khan Plaza Nishat Chowk, Mingora Swat</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>0946-710566 • 0346-9470741 • 0346-9994799</span>
            </div>
          </div>
        </div>
      </section>

      {/* Online Certificate Verification Box */}
      <section className="max-w-4xl mx-auto -mt-8 px-4 w-full relative z-20">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 w-full sm:w-auto">
            <Award className="w-6 h-6 text-amber-500 shrink-0" />
            <div className="text-left">
              <div className="font-bold text-xs">Verify Student Certificate</div>
              <div className="text-[11px] text-slate-400">Enter verification code or certificate number</div>
            </div>
          </div>
          <div className="flex-1 flex gap-2 w-full">
            <input
              type="text"
              placeholder="e.g. MT-VERIFY-948172 or CERT-2026-0001"
              value={verifyCode}
              onChange={e => setVerifyCode(e.target.value)}
              className="flex-1 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            />
            <Link
              href={verifyCode ? `/verify/${verifyCode.trim()}` : '#'}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shrink-0 transition-colors"
            >
              Verify
            </Link>
          </div>
        </div>
      </section>

      {/* Courses Catalog Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Official Course Catalog (33 Courses)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Curriculum matching the official paper admission form of Max Tech Computer Institute.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search courses (Python, AI, MERN...)"
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* 33 Courses Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map(course => (
            <div
              key={course.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-emerald-500/50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Course #{course.courseNo}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                    {course.feeAmount > 0 
                      ? `Rs. ${course.feeAmount.toLocaleString()}${course.feeModel === 'lump_sum' ? ' Lump sum' : '/mo'}` 
                      : 'Custom Project'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                  {course.name}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                  {course.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{course.duration}</span>
                </span>

                <Link
                  href="/login"
                  className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <div className="font-bold text-slate-800 dark:text-slate-200">
              MAX TECH COMPUTER INSTITUTE
            </div>
            <div>Khan Plaza Nishat Chowk, Mingora Swat, Khyber Pakhtunkhwa, Pakistan</div>
            <div>Phone: 0946-710566 • 0346-9470741 • 0346-9994799</div>
          </div>
          <div className="text-[11px] text-slate-400">
            © {new Date().getFullYear()} Max Tech Computer Institute. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
