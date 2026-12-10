'use client';

import React from 'react';
import { Printer } from 'lucide-react';

interface PrintReceiptProps {
  receipt: {
    receiptNo: string;
    studentName: string;
    admissionNo: string;
    cellNo?: string;
    amount: number;
    paymentMethod: string;
    referenceNo?: string | null;
    paymentDate: string | Date;
    receivedBy?: string | null;
    courseName?: string;
    notes?: string | null;
  };
  onClose?: () => void;
}

export default function PrintReceipt({ receipt, onClose }: PrintReceiptProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white text-black w-full max-w-2xl p-6 sm:p-8 rounded-lg shadow-2xl relative my-auto print:shadow-none print:w-full print:p-2 border print:border-none printable-document">
        
        {/* Actions bar (hidden in print) */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200 no-print">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800 text-sm">Fee Receipt</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-bold">
              {receipt.receiptNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg flex items-center gap-1.5 text-xs shadow transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-colors"
              >
                Close
              </button>
            )}
          </div>
        </div>

        {/* The Receipt Document */}
        <div className="border-2 border-emerald-800 p-5 font-sans text-xs">
          {/* Header */}
          <div className="text-center border-b-2 border-emerald-800 pb-3 mb-3">
            <h2 className="text-xl font-black uppercase text-emerald-900 tracking-wider">
              MAX TECH COMPUTER INSTITUTE
            </h2>
            <p className="text-[11px] text-gray-700 mt-0.5">
              Khan Plaza Nishat Chowk, Mingora Swat, Khyber Pakhtunkhwa Pakistan
            </p>
            <p className="text-[11px] font-semibold text-gray-900">
              Phone: 0946-710566, 0346-9470741, 0346-9994799
            </p>
            <div className="mt-2 inline-block bg-emerald-800 text-white font-bold px-4 py-0.5 rounded text-[11px] uppercase tracking-wider">
              OFFICIAL FEE PAYMENT RECEIPT
            </div>
          </div>

          {/* Receipt Info Meta */}
          <div className="flex justify-between items-center mb-4 bg-emerald-50/60 p-2.5 rounded border border-emerald-200 text-[11px]">
            <div>
              <span className="text-gray-600">Receipt No: </span>
              <span className="font-mono font-bold text-emerald-900">{receipt.receiptNo}</span>
            </div>
            <div>
              <span className="text-gray-600">Date: </span>
              <span className="font-semibold text-gray-900">
                {new Date(receipt.paymentDate).toLocaleDateString('en-GB')}
              </span>
            </div>
          </div>

          {/* Student Info Grid */}
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 mb-4 text-[11px] border-b pb-4">
            <div>
              <span className="text-gray-500">Student Name:</span>
              <div className="font-bold text-gray-900 uppercase">{receipt.studentName}</div>
            </div>
            <div>
              <span className="text-gray-500">Admission No:</span>
              <div className="font-mono font-bold text-gray-900">{receipt.admissionNo}</div>
            </div>
            <div>
              <span className="text-gray-500">Course / Particulars:</span>
              <div className="font-semibold text-gray-900">{receipt.courseName || 'Course Fee / Admission'}</div>
            </div>
            <div>
              <span className="text-gray-500">Payment Mode:</span>
              <div className="font-semibold text-emerald-800">{receipt.paymentMethod} {receipt.referenceNo ? `(${receipt.referenceNo})` : ''}</div>
            </div>
          </div>

          {/* Payment Amount Display */}
          <div className="bg-emerald-900 text-white p-3 rounded flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-200">Amount Received</div>
              <div className="text-xl font-black">Rs. {receipt.amount.toLocaleString()} PKR</div>
            </div>
            <div className="text-right text-[11px] text-emerald-100 font-medium">
              <div>Status: Paid & Verified</div>
              <div className="text-[10px] text-emerald-300">Non-Refundable</div>
            </div>
          </div>

          {receipt.notes && (
            <div className="text-[10px] text-gray-600 italic mb-4">
              <strong>Notes:</strong> {receipt.notes}
            </div>
          )}

          {/* Signatures */}
          <div className="flex justify-between items-end pt-6 text-[10px] border-t border-gray-300">
            <div className="text-center">
              <div className="w-32 border-b border-black mb-1"></div>
              <span className="text-gray-600">Student / Depositor</span>
            </div>
            <div className="text-center">
              <div className="w-32 border-b border-black mb-1"></div>
              <span className="text-gray-600">Received By ({receipt.receivedBy || 'Cashier'})</span>
            </div>
            <div className="text-center">
              <div className="w-32 border-b border-black mb-1 font-bold">Engr. M. Sulaiman</div>
              <span className="font-bold text-gray-900">Principal Stamp & Sign</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
