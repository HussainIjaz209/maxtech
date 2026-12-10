'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/Header';
import { Award, CheckCircle2, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function CertificateVerifyPage() {
  const params = useParams();
  const code = params?.code as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (code) {
      verifyCertificate(code);
    }
  }, [code]);

  const verifyCertificate = async (verificationCode: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/certificates/${verificationCode}`);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || 'Certificate not found');
      }
      setData(result.certificate);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header />

      <main className="max-w-xl mx-auto px-4 pt-10">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xl text-center space-y-6">
          
          {loading ? (
            <div className="py-12">
              <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 mt-3">Verifying official record in Max Tech database...</p>
            </div>
          ) : error ? (
            <div className="space-y-3 py-6">
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-rose-600">Verification Failed</h2>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No certificate found matching verification code "{code}". Please check the code or contact the institute.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <ShieldCheck className="w-9 h-9" />
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-3 py-1 rounded-full">
                  Officially Verified Certificate
                </span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-3 uppercase">
                  {data.studentName}
                </h2>
                <p className="text-xs text-slate-500">
                  Father's Name: {data.fatherName} • Roll #: <span className="font-mono">{data.admissionNo}</span>
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border text-xs text-left space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Course:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{data.courseName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Course Duration:</span>
                  <span className="font-semibold">{data.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Grade Awarded:</span>
                  <span className="font-bold text-emerald-600">{data.grade}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Certificate No:</span>
                  <span className="font-mono font-bold">{data.certificateNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Issue Date:</span>
                  <span>{new Date(data.issueDate).toLocaleDateString('en-GB')}</span>
                </div>
                <div className="flex justify-between border-t pt-2 mt-2">
                  <span className="text-slate-500">Issuing Institute:</span>
                  <span className="font-semibold">{data.institute}</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400">
                Max Tech Computer Institute, Mingora Swat • Phone: 0946-710566
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
