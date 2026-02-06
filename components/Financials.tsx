
import React, { useState, useMemo } from 'react';
import { Booking, Expense } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface FinancialsProps {
  bookings: Booking[];
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

const Financials: React.FC<FinancialsProps> = ({ bookings, expenses, onAddExpense }) => {
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  const totalRevenue = useMemo(() => {
    return bookings.reduce((total, booking) => {
      const paymentTotal = booking.payments.reduce((sum, p) => sum + p.amount, 0);
      return total + paymentTotal;
    }, 0);
  }, [bookings]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((total, e) => total + e.amount, 0);
  }, [expenses]);

  const profitOrLoss = totalRevenue - totalExpenses;

  const chartData = useMemo(() => {
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    return dates.map(date => {
      const rev = bookings.reduce((sum, b) => {
        const dayPaid = b.payments.filter(p => p.timestamp.startsWith(date)).reduce((s, p) => s + p.amount, 0);
        return sum + dayPaid;
      }, 0);
      const exp = expenses.filter(e => e.date === date).reduce((sum, e) => sum + e.amount, 0);
      return { date, pendapatan: rev, pengeluaran: exp };
    });
  }, [bookings, expenses]);

  const handleAddExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onAddExpense({
      category: formData.get('category') as string,
      amount: Number(formData.get('amount')),
      date: formData.get('date') as string,
      description: formData.get('description') as string,
    });
    setIsExpenseModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-400 text-sm font-bold uppercase">Total Pendapatan</p>
          <h3 className="text-3xl font-black text-emerald-600 mt-2">Rp {totalRevenue.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-400 text-sm font-bold uppercase">Total Pengeluaran</p>
          <h3 className="text-3xl font-black text-red-500 mt-2">Rp {totalExpenses.toLocaleString()}</h3>
        </div>
        <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg">
          <p className="text-indigo-200 text-sm font-bold uppercase">Laba/Rugi Bersih</p>
          <h3 className="text-3xl font-black text-white mt-2">Rp {profitOrLoss.toLocaleString()}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="text-lg font-bold mb-6">Ikhtisar Keuangan (7 Hari Terakhir)</h4>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip />
                <Area type="monotone" dataKey="pendapatan" stroke="#10b981" fill="#d1fae5" />
                <Area type="monotone" dataKey="pengeluaran" stroke="#ef4444" fill="#fee2e2" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-bold">Pengeluaran Terbaru</h4>
            <button 
              onClick={() => setIsExpenseModalOpen(true)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
            >
              + Tambah Baru
            </button>
          </div>
          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {expenses.length > 0 ? expenses.map(expense => (
              <div key={expense.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between mb-1">
                  <span className="font-bold text-slate-800">{expense.category}</span>
                  <span className="font-bold text-red-500">-Rp {expense.amount.toLocaleString()}</span>
                </div>
                <p className="text-xs text-slate-500">{expense.description}</p>
                <p className="text-[10px] text-slate-400 mt-1">{expense.date}</p>
              </div>
            )) : (
              <p className="text-sm text-slate-400 text-center py-8">Belum ada catatan pengeluaran.</p>
            )}
          </div>
        </div>
      </div>

      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-xl font-bold mb-6">Catat Pengeluaran Baru</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
                <input name="category" placeholder="misal: Laundry, Listrik" className="w-full p-3 rounded-xl border border-slate-200 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Jumlah</label>
                <input type="number" name="amount" className="w-full p-3 rounded-xl border border-slate-200 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal</label>
                <input type="date" name="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full p-3 rounded-xl border border-slate-200 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Keterangan</label>
                <textarea name="description" className="w-full p-3 rounded-xl border border-slate-200 h-20 outline-none"></textarea>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold">Batal</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl bg-indigo-600 text-white font-bold">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Financials;
