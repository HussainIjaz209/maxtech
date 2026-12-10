'use client';

import React from 'react';
import { Award, Printer, ShieldCheck } from 'lucide-react';

interface PrintCertificateProps {
  certificate: {
    certificateNo: string;
    studentName: string;
    courseName: string;
    duration?: string;
    grade: string;
    issueDate: string | Date;
    verificationCode: string;
  };
  onClose?: () => void;
}

export default function PrintCertificate({ certificate, onClose }: PrintCertificateProps) {
  const handlePrint = () => {
    window.print();
  };

  const verifyUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/verify/${certificate.verificationCode}`
    : `/verify/${certificate.verificationCode}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white text-black w-full max-w-4xl p-6 sm:p-10 rounded-2xl shadow-2xl relative my-auto print:shadow-none print:w-full print:p-0 border print:border-none printable-document">
        
        {/* Actions bar (hidden in print) */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200 no-print">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" />
            <span className="font-bold text-gray-800 text-sm">Official Certificate Preview</span>
            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-mono font-bold">
              {certificate.certificateNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg flex items-center gap-1.5 text-xs shadow transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Certificate (Landscape)</span>
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-colors"
              >
                Close
              </button>
            )}
          </div>
        </div>

        {/* Certificate Frame */}
        <div className="border-[10px] border-double border-amber-900/80 p-8 sm:p-12 relative bg-gradient-to-br from-amber-50/20 via-white to-amber-50/30 text-center select-text">
          {/* Corner Ornamental Accents */}
          <div className="absolute top-2 left-2 text-amber-800 text-xl font-serif">❖</div>
          <div className="absolute top-2 right-2 text-amber-800 text-xl font-serif">❖</div>
          <div className="absolute bottom-2 left-2 text-amber-800 text-xl font-serif">❖</div>
          <div className="absolute bottom-2 right-2 text-amber-800 text-xl font-serif">❖</div>

          {/* Top Logo & Institute */}
          <div className="mb-6">
            <div className="inline-flex w-16 h-16 rounded-full bg-amber-800 text-amber-100 items-center justify-center shadow-md mb-2">
              <Award className="w-9 h-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-amber-950 tracking-widest font-serif">
              MAX TECH COMPUTER INSTITUTE
            </h1>
            <p className="text-xs text-gray-600 font-sans tracking-wide mt-1">
              Mingora Swat, Khyber Pakhtunkhwa, Pakistan • Govt. Registered & Recognized
            </p>
          </div>

          {/* Certificate Title */}
          <div className="my-6">
            <div className="text-sm uppercase tracking-widest text-amber-800 font-semibold mb-1">
              This is to certify that
            </div>
            <h2 className="text-3xl sm:text-4xl font-black uppercase text-gray-900 border-b-2 border-amber-800/40 inline-block px-8 pb-1 tracking-wider font-serif">
              {certificate.studentName}
            </h2>
            <div className="text-xs uppercase tracking-widest text-gray-600 font-medium mt-3">
              has successfully completed all prescribed coursework and passed the final examination in
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-amber-900 mt-2 font-serif">
              {certificate.courseName}
            </h3>
            {certificate.duration && (
              <p className="text-xs text-gray-500 font-sans mt-0.5">
                Course Duration: {certificate.duration}
              </p>
            )}
          </div>

          {/* Grade & Minimum Score Badge */}
          <div className="my-6 inline-flex items-center gap-3 bg-amber-100/70 border border-amber-300 px-5 py-2 rounded-xl text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span className="font-semibold text-gray-800">
              Grade Awarded: <strong className="text-amber-950 font-bold">{certificate.grade}</strong> (Min. 60% Passing Standard Met)
            </span>
          </div>

          {/* Footer Meta & Signatures */}
          <div className="grid grid-cols-3 items-end pt-8 mt-6 border-t border-amber-900/20 text-xs">
            <div className="text-left font-sans">
              <div className="text-[10px] text-gray-500">Certificate No:</div>
              <div className="font-mono font-bold text-amber-950 text-xs">{certificate.certificateNo}</div>
              <div className="text-[10px] text-gray-500 mt-1">Issue Date:</div>
              <div className="font-semibold text-gray-800">
                {new Date(certificate.issueDate).toLocaleDateString('en-GB')}
              </div>
            </div>

            {/* Official Seal */}
            <div className="text-center flex flex-col items-center">
              <div className="w-20 h-20 rounded-full border-4 border-amber-800/60 border-dashed flex flex-col items-center justify-center p-1 text-[9px] font-bold text-amber-900 uppercase">
                <span>Max Tech</span>
                <span>★ Official ★</span>
                <span>Seal</span>
              </div>
            </div>

            {/* Principal Signature */}
            <div className="text-right font-sans">
              <div className="border-b border-black w-40 ml-auto mb-1">
                <span className="font-serif italic font-bold text-sm">Engr. M. Sulaiman</span>
              </div>
              <div className="font-bold text-gray-900 text-xs">Principal / Director</div>
              <div className="text-[10px] text-gray-500">Max Tech Computer Institute</div>
            </div>
          </div>

          {/* Verification Code Footer */}
          <div className="mt-6 pt-3 border-t border-gray-200 text-[10px] text-gray-500 font-sans flex items-center justify-between">
            <span>Online Verification Code: <strong className="font-mono text-gray-900">{certificate.verificationCode}</strong></span>
            <span>Verify online at: {verifyUrl}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
