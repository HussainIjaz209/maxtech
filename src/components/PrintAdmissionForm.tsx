'use client';

import React from 'react';
import { Printer, Check } from 'lucide-react';

interface PrintAdmissionFormProps {
  student: {
    admissionNo: string;
    name: string;
    fatherName: string;
    qualification: string;
    domicile: string;
    nicNo: string;
    gender: string;
    cellNo: string;
    guardianCellNo: string;
    address: string;
    durationType: string;
    session?: string | null;
    assignedTeacher?: string | null;
    admissionDate?: string | Date;
    photoUrl?: string | null;
    enrollments?: Array<{
      course: {
        id: string;
        courseNo: number;
        name: string;
        duration: string;
        feeModel: string;
        feeAmount: number;
      };
    }>;
  };
  allCourses: Array<{
    courseNo: number;
    name: string;
    duration: string;
    feeModel: string;
    feeAmount: number;
  }>;
  onClose?: () => void;
}

export default function PrintAdmissionForm({ student, allCourses, onClose }: PrintAdmissionFormProps) {
  const handlePrint = () => {
    window.print();
  };

  const enrolledCourseNos = new Set(
    student.enrollments?.map(e => e.course.courseNo) || []
  );

  // Split 33 courses into 2 columns for exact paper replica (1-17 left, 18-33 right)
  const leftCourses = allCourses.slice(0, 17);
  const rightCourses = allCourses.slice(17, 33);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white text-black w-full max-w-4xl p-6 sm:p-8 rounded-lg shadow-2xl relative my-auto print:shadow-none print:w-full print:p-2 border print:border-none printable-document">
        
        {/* Print Bar Actions (hidden during print) */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-200 no-print">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800 text-sm">Official Admission Slip Preview</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-bold">
              {student.admissionNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg flex items-center gap-1.5 text-sm shadow transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Form (A4)</span>
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold transition-colors"
              >
                Close
              </button>
            )}
          </div>
        </div>

        {/* Paper Admission Slip Document */}
        <div className="border-2 border-black p-4 font-serif text-[11px] leading-tight select-text">
          {/* Header */}
          <div className="text-center relative border-b-2 border-black pb-2 mb-3">
            <h1 className="text-xl sm:text-2xl font-black tracking-wider uppercase">
              MAX TECH COMPUTER INSTITUTE
            </h1>
            <p className="text-[11px] font-medium mt-0.5">
              Khan Plaza Nishat Chowk, Mingora Swat, Khyber Pakhtunkhwa Pakistan
            </p>
            <p className="text-[11px] font-semibold tracking-wide">
              Phone No. 0946-710566, 0346-9470741, 0346-9994799
            </p>
          </div>

          {/* Form Title & Photo Placeholder */}
          <div className="flex justify-between items-start mb-2 relative">
            <div className="flex-1 text-center pr-28">
              <span className="inline-block border-2 border-black bg-gray-100 font-bold px-6 py-1 text-xs uppercase tracking-wider">
                ADMISSION FORM
              </span>
            </div>

            {/* Photo Box */}
            <div className="w-24 h-28 border-2 border-black border-dashed flex flex-col items-center justify-center text-center p-1 absolute right-0 -top-2 bg-gray-50 overflow-hidden">
              {student.photoUrl ? (
                <img src={student.photoUrl} alt="Student" className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-400 font-bold text-xs transform -rotate-12">Photo</span>
              )}
            </div>
          </div>

          {/* Personal Information Lines */}
          <div className="space-y-2 mt-4 text-[11px]">
            <div className="flex items-end">
              <span className="font-semibold whitespace-nowrap mr-2">Name (block letters):</span>
              <span className="flex-1 border-b border-black font-bold uppercase tracking-wider pb-0.5">
                {student.name}
              </span>
            </div>

            <div className="flex items-end">
              <span className="font-semibold whitespace-nowrap mr-2">Father's Name:</span>
              <span className="flex-1 border-b border-black font-semibold pb-0.5">
                {student.fatherName}
              </span>
            </div>

            <div className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-4 flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Qualification:</span>
                <span className="flex-1 border-b border-black pb-0.5 truncate">{student.qualification}</span>
              </div>
              <div className="col-span-3 flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Domicile:</span>
                <span className="flex-1 border-b border-black pb-0.5">{student.domicile}</span>
              </div>
              <div className="col-span-5 flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">NIC No:</span>
                <span className="flex-1 border-b border-black font-mono font-semibold pb-0.5">{student.nicNo}</span>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-3 flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Gender:</span>
                <span className="flex-1 border-b border-black pb-0.5">{student.gender}</span>
              </div>
              <div className="col-span-4 flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Cell No:</span>
                <span className="flex-1 border-b border-black font-mono pb-0.5">{student.cellNo}</span>
              </div>
              <div className="col-span-5 flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Father/Guardian Cell:</span>
                <span className="flex-1 border-b border-black font-mono pb-0.5">{student.guardianCellNo || 'N/A'}</span>
              </div>
            </div>

            <div className="flex items-end">
              <span className="font-semibold whitespace-nowrap mr-2">Address:</span>
              <span className="flex-1 border-b border-black pb-0.5 truncate">
                {student.address}
              </span>
            </div>
          </div>

          {/* Course, Duration & Fee Section Banner */}
          <div className="mt-4 border-t-2 border-black pt-2">
            <div className="text-center mb-1.5">
              <span className="inline-block border-2 border-black bg-gray-100 font-bold px-4 py-0.5 text-[11px] uppercase tracking-wider">
                Course, Duration & Fee
              </span>
            </div>

            <div className="flex justify-between items-center text-[10px] bg-gray-50 border border-gray-300 px-2 py-1 mb-1 font-sans">
              <p>
                <strong>Note:</strong> Please check (✓) the course in which admission is sought, also deposit <strong>Rs.1000/- Admission Fee</strong> and 1st month fee (non refundable), alongwith Admission Form.
              </p>
              <div className="flex items-center gap-3 whitespace-nowrap pl-2">
                <span className="flex items-center gap-1">
                  Duration: Normal [ {student.durationType === 'Normal' ? '✓' : ' '} ]
                </span>
                <span className="flex-1">
                  Fast Track [ {student.durationType === 'Fast Track' ? '✓' : ' '} ]
                </span>
              </div>
            </div>

            {/* 33 Courses 2-Column Table */}
            <div className="grid grid-cols-2 gap-x-2 text-[9px] font-sans">
              {/* Left Column (Courses 1 to 17) */}
              <table className="w-full border-collapse border border-black text-left">
                <thead>
                  <tr className="bg-gray-200 text-center font-bold">
                    <th className="border border-black p-0.5 w-6">✓</th>
                    <th className="border border-black p-0.5 w-6">S#</th>
                    <th className="border border-black p-0.5">Course Name</th>
                    <th className="border border-black p-0.5 w-14">Duration</th>
                    <th className="border border-black p-0.5 w-24">Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {leftCourses.map((c) => {
                    const isSelected = enrolledCourseNos.has(c.courseNo);
                    return (
                      <tr key={c.courseNo} className={isSelected ? 'bg-emerald-50 font-semibold' : ''}>
                        <td className="border border-black p-0.5 text-center font-bold text-emerald-800">
                          {isSelected ? '✓' : ''}
                        </td>
                        <td className="border border-black p-0.5 text-center">{String(c.courseNo).padStart(2, '0')}</td>
                        <td className="border border-black p-0.5 truncate max-w-[130px]">{c.name}</td>
                        <td className="border border-black p-0.5 text-center">{c.duration}</td>
                        <td className="border border-black p-0.5 text-right font-mono">
                          Rs.{c.feeAmount.toLocaleString()}{c.feeModel === 'lump_sum' ? ' Lump sum' : '/mo'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Right Column (Courses 18 to 33) */}
              <table className="w-full border-collapse border border-black text-left">
                <thead>
                  <tr className="bg-gray-200 text-center font-bold">
                    <th className="border border-black p-0.5 w-6">✓</th>
                    <th className="border border-black p-0.5 w-6">S#</th>
                    <th className="border border-black p-0.5">Course Name</th>
                    <th className="border border-black p-0.5 w-14">Duration</th>
                    <th className="border border-black p-0.5 w-24">Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {rightCourses.map((c) => {
                    const isSelected = enrolledCourseNos.has(c.courseNo);
                    return (
                      <tr key={c.courseNo} className={isSelected ? 'bg-emerald-50 font-semibold' : ''}>
                        <td className="border border-black p-0.5 text-center font-bold text-emerald-800">
                          {isSelected ? '✓' : ''}
                        </td>
                        <td className="border border-black p-0.5 text-center">{String(c.courseNo).padStart(2, '0')}</td>
                        <td className="border border-black p-0.5 truncate max-w-[130px]">{c.name}</td>
                        <td className="border border-black p-0.5 text-center">{c.duration}</td>
                        <td className="border border-black p-0.5 text-right font-mono">
                          {c.feeAmount > 0 ? `Rs.${c.feeAmount.toLocaleString()}${c.feeModel === 'lump_sum' ? ' Lump sum' : '/mo'}` : 'Custom Project'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Applicant Signature & Date */}
          <div className="flex justify-between items-end mt-4 pt-2 text-[11px]">
            <div>
              Signature of the applicant: _____________________________
            </div>
            <div>
              Dated: ______________________
            </div>
          </div>

          {/* FOR OFFICE USE ONLY Block */}
          <div className="mt-3 border-2 border-black p-2 bg-gray-50/50">
            <div className="text-center font-bold uppercase tracking-wider text-xs mb-1.5 border-b border-black pb-0.5">
              FOR OFFICE USE ONLY
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[11px]">
              <div className="flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Admission No:</span>
                <span className="flex-1 border-b border-black font-mono font-bold">{student.admissionNo}</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Session:</span>
                <span className="flex-1 border-b border-black">{student.session || '2026 Morning'}</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Course(s):</span>
                <span className="flex-1 border-b border-black font-semibold truncate">
                  {student.enrollments?.map(e => e.course.name).join(', ') || 'N/A'}
                </span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Name of Teacher:</span>
                <span className="flex-1 border-b border-black">{student.assignedTeacher || 'Sir Tariq Khan'}</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Signature of Teacher:</span>
                <span className="flex-1 border-b border-black">__________________</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold whitespace-nowrap mr-1">Date:</span>
                <span className="flex-1 border-b border-black">
                  {new Date(student.admissionDate || Date.now()).toLocaleDateString('en-GB')}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Principal Sign */}
          <div className="flex justify-between items-end mt-4 text-[11px] font-bold">
            <div>
              Dated: {new Date().toLocaleDateString('en-GB')}
            </div>
            <div className="text-right">
              <span className="inline-block border-t border-black pt-1 px-8">PRINCIPAL</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
