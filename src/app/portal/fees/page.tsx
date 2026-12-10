'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import PrintReceipt from '@/components/PrintReceipt';
import { CreditCard, Printer, CheckCircle2, Clock, AlertTriangle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function StudentFeesPage() {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const meRes = await fetch('/api/auth/me').then(r => r.json());
      if (meRes.user?.student?.id) {
        const studentRes = await fetch(`/api/students/${meRes.user.student.id}`).then(r => r.json());
        setStudent(studentRes.student);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const enrollment = student?.enrollments?.[0];
  const feePlan = enrollment?.feePlan;
  const installments = feePlan?.installments || [];
  const payments = student?.payments || [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header user={student ? {
        id: student.userId,
        name: student.name,
        role: 'STUDENT',
        admissionNo: student.admissionNo
      } : null} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              <span>Student Fee Ledger & Receipts</span>
            </h1>
            <p className="text-xs text-slate-500">
              Admission No: <strong className="font-mono text-emerald-700">{student?.admissionNo}</strong>
            </p>
          </div>
          <Link
            href="/portal"
            className="text-xs font-semibold text-slate-500 hover:text-emerald-600 flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
        </div>

        {/* Installments Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-sm">Monthly Installments Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold">
                <tr>
                  <th className="py-2.5 px-3">Installment</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Total Amount</th>
                  <th className="py-2.5 px-3">Paid Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {installments.map((inst: any) => {
                  const isPaid = inst.paidAmount >= inst.amount;
                  return (
                    <tr key={inst.id}>
                      <td className="py-3 px-3 font-semibold">{inst.title}</td>
                      <td className="py-3 px-3 font-mono text-slate-500">
                        {new Date(inst.dueDate).toLocaleDateString('en-GB')}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold">Rs. {inst.amount.toLocaleString()}</td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-600">
                        Rs. {inst.paidAmount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {inst.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment History & Receipts */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-sm">Official Payment Receipts History</h3>
          {payments.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {payments.map((p: any) => (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="font-mono text-emerald-600">{p.receiptNo}</span>
                      <span>• Rs. {p.amount.toLocaleString()} PKR</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(p.paymentDate).toLocaleDateString('en-GB')} • Method: {p.paymentMethod}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedReceipt({
                        receiptNo: p.receiptNo,
                        studentName: student.name,
                        admissionNo: student.admissionNo,
                        amount: p.amount,
                        paymentMethod: p.paymentMethod,
                        paymentDate: p.paymentDate,
                        receivedBy: p.receivedBy,
                        notes: p.notes
                      });
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-semibold flex items-center gap-1.5 text-xs"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Receipt</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-400 text-xs py-4 text-center">No payment history recorded yet.</div>
          )}
        </div>

      </main>

      {/* Printable Receipt Modal */}
      {selectedReceipt && (
        <PrintReceipt
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
}
