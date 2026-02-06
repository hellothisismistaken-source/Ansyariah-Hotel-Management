
import React, { useState } from 'react';
import { Booking, Room, PaymentStatus, PaymentMethod } from '../types';

interface PaymentModalProps {
  booking: Booking;
  rooms: Room[];
  onClose: () => void;
  onConfirm: (id: string, amount: number, status: PaymentStatus, method: PaymentMethod, discount: number, proofImage?: string, reason?: string) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ booking, rooms, onClose, onConfirm }) => {
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [proofImage, setProofImage] = useState<string | undefined>();
  const [discount, setDiscount] = useState(booking.discount || 0);
  const [payStatus, setPayStatus] = useState<PaymentStatus>(PaymentStatus.PAID);

  const room = rooms.find(r => r.id === booking.roomId);
  const totalPaid = booking.payments.reduce((sum, p) => sum + p.amount, 0);
  
  const subTotal = (booking.basePrice) + 
                   (booking.extraCharges.earlyCheckInPrice || 0) + 
                   (booking.extraCharges.lateCheckOutPrice || 0) + 
                   (booking.extraCharges.extraBedPrice || 0) +
                   (booking.extraCharges.extraPaxPrice || 0);
  const finalTotal = subTotal - discount;
  const remainingDue = Math.max(0, finalTotal - totalPaid);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const amount = payStatus === PaymentStatus.PAY_AT_HOTEL ? 0 : Number(formData.get('amount'));
    const reason = formData.get('reason') as string;

    // VALIDASI 2: Wajib Gambar jika Transfer Bank dan status Bayar Sekarang (Lunas/Cicil)
    if (method === PaymentMethod.BANK_TRANSFER && !proofImage && payStatus === PaymentStatus.PAID) {
      alert('WAJIB: Silakan ambil foto atau unggah bukti transfer untuk metode Bank Transfer!');
      return;
    }

    onConfirm(booking.id, amount, payStatus, method, discount, proofImage, reason);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[110] p-4">
      <div className="bg-white rounded-[2rem] p-10 max-w-xl w-full shadow-2xl max-h-[90vh] overflow-y-auto border-t-8 border-indigo-600">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Pembayaran Tamu</h2>
            <p className="text-sm text-slate-500 font-bold uppercase tracking-widest">{booking.guestName} • Kamar {room?.number}</p>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-red-500 text-3xl font-black transition-colors">×</button>
        </div>

        {/* Rincian Tagihan */}
        <div className="bg-slate-50 rounded-2xl p-6 mb-8 border-2 border-slate-100">
          <div className="space-y-1.5 pb-4 border-b border-slate-200">
             <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>Harga Dasar ({booking.basePrice > 0 ? 'Masa Inap' : '0'})</span>
                <span className="text-slate-800">Rp {booking.basePrice.toLocaleString()}</span>
             </div>
             {booking.extraCharges.hasEarlyCheckIn && <div className="flex justify-between text-xs font-bold text-indigo-500"><span>Early Check-In</span><span>+Rp {booking.extraCharges.earlyCheckInPrice.toLocaleString()}</span></div>}
             {booking.extraCharges.hasLateCheckOut && <div className="flex justify-between text-xs font-bold text-indigo-500"><span>Late Check-Out</span><span>+Rp {booking.extraCharges.lateCheckOutPrice.toLocaleString()}</span></div>}
             {booking.extraCharges.extraBedCount > 0 && <div className="flex justify-between text-xs font-bold text-indigo-500"><span>Extra Bed ({booking.extraCharges.extraBedCount})</span><span>+Rp {booking.extraCharges.extraBedPrice.toLocaleString()}</span></div>}
             {booking.extraCharges.extraPaxCount > 0 && <div className="flex justify-between text-xs font-bold text-indigo-500"><span>Extra Pax ({booking.extraCharges.extraPaxCount})</span><span>+Rp {booking.extraCharges.extraPaxPrice.toLocaleString()}</span></div>}
             <div className="flex justify-between text-xs font-bold text-red-500 italic pt-1 border-t border-slate-100">
                <span>Diskon Terpasang</span>
                <span>-Rp {discount.toLocaleString()}</span>
             </div>
          </div>
          <div className="pt-4 flex justify-between items-center">
             <span className="text-sm font-black text-slate-900 uppercase tracking-tighter">Total Akhir:</span>
             <span className="text-2xl font-black text-indigo-600 tracking-tighter">Rp {finalTotal.toLocaleString()}</span>
          </div>
          {remainingDue > 0 && (
            <div className="mt-3 p-3 bg-red-600 rounded-xl flex justify-between items-center text-white shadow-lg shadow-red-100 animate-pulse">
               <span className="text-[10px] font-black uppercase tracking-widest">Sisa Tagihan:</span>
               <span className="text-lg font-black tracking-tighter">Rp {remainingDue.toLocaleString()}</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. OPSI UTAMA */}
          <div className="space-y-3">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Pilih Opsi Pembayaran</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               <button 
                 type="button" 
                 onClick={() => setPayStatus(PaymentStatus.PAID)}
                 className={`p-4 rounded-2xl border-2 text-left transition-all ${payStatus === PaymentStatus.PAID ? 'border-emerald-500 bg-emerald-50 shadow-md scale-[1.02]' : 'border-slate-100 bg-white'}`}
               >
                 <p className="font-black text-sm text-slate-900">Bayar Sekarang</p>
                 <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Lunas atau Cicilan</p>
               </button>
               <button 
                 type="button" 
                 onClick={() => { setPayStatus(PaymentStatus.PAY_AT_HOTEL); setMethod(PaymentMethod.CASH); }}
                 className={`p-4 rounded-2xl border-2 text-left transition-all ${payStatus === PaymentStatus.PAY_AT_HOTEL ? 'border-red-500 bg-red-50 shadow-md scale-[1.02]' : 'border-slate-100 bg-white'}`}
               >
                 <p className="font-black text-sm text-red-600">Bayar Nanti</p>
                 <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Indikator Belum Lunas</p>
               </button>
            </div>
          </div>

          {payStatus === PaymentStatus.PAID && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
              {/* METODE PEMBAYARAN */}
              <div className="space-y-3">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Pilih Metode</label>
                <div className="flex gap-3">
                  <button 
                    type="button" 
                    onClick={() => setMethod(PaymentMethod.CASH)}
                    className={`flex-1 py-4 rounded-2xl border-2 font-black text-xs uppercase transition-all flex items-center justify-center gap-2 ${method === PaymentMethod.CASH ? 'bg-slate-900 text-white border-slate-900 shadow-xl' : 'bg-white text-slate-400 border-slate-100'}`}
                  >
                    💵 Tunai
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setMethod(PaymentMethod.BANK_TRANSFER)}
                    className={`flex-1 py-4 rounded-2xl border-2 font-black text-xs uppercase transition-all flex items-center justify-center gap-2 ${method === PaymentMethod.BANK_TRANSFER ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl' : 'bg-white text-slate-400 border-slate-100'}`}
                  >
                    🏦 Transfer
                  </button>
                </div>
              </div>

              {/* NOMINAL */}
              <div className="space-y-3">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nominal Pembayaran</label>
                <input 
                  type="number" 
                  name="amount" 
                  defaultValue={remainingDue} 
                  className="w-full p-5 rounded-2xl border-4 border-indigo-50 bg-white font-black text-2xl text-slate-900 outline-none focus:border-indigo-600 shadow-inner" 
                  required 
                />
              </div>

              {/* BUKTI TRANSFER (WAJIB JIKA TRANSFER) */}
              {method === PaymentMethod.BANK_TRANSFER && (
                <div className="p-6 bg-indigo-50/50 rounded-3xl border-2 border-dashed border-indigo-200 space-y-3">
                  <label className="block text-xs font-black text-indigo-600 uppercase tracking-widest">📸 Wajib Input Bukti Gambar</label>
                  <div className="flex items-center gap-4">
                    <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" id="proof-upload" />
                    <label 
                      htmlFor="proof-upload" 
                      className={`flex-1 p-5 rounded-2xl text-center cursor-pointer transition-all border-2 ${proofImage ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-white text-indigo-400 border-indigo-100'}`}
                    >
                      <div className="text-xl mb-1">{proofImage ? '✅ Berhasil' : '📷 Kamera / Galeri'}</div>
                      <p className="text-[10px] font-black uppercase tracking-widest">{proofImage ? 'Bukti Terpasang' : 'Klik Untuk Ambil Gambar'}</p>
                    </label>
                    {proofImage && <img src={proofImage} className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md" alt="Preview" />}
                  </div>
                </div>
              )}
            </div>
          )}

          {payStatus === PaymentStatus.PAY_AT_HOTEL && (
            <div className="p-6 bg-red-50 rounded-3xl border-2 border-red-100 text-center animate-in zoom-in-95">
               <div className="text-3xl mb-2">⏳</div>
               <p className="text-sm font-black text-red-600 uppercase tracking-tighter">Status: Belum Bayar</p>
               <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mt-1">Tagihan akan tetap muncul merah di dasbor</p>
            </div>
          )}

          <div className="flex gap-4 pt-6 border-t-2 border-slate-50">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-5 rounded-2xl border-2 border-slate-200 text-slate-400 font-black uppercase tracking-widest hover:bg-slate-50 active:scale-95 transition-all">Batal</button>
            <button 
              type="submit" 
              className={`flex-1 px-4 py-5 rounded-2xl font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 border-b-4 ${payStatus === PaymentStatus.PAY_AT_HOTEL ? 'bg-red-600 border-red-800 text-white' : 'bg-indigo-600 border-indigo-800 text-white'}`}
            >
              {payStatus === PaymentStatus.PAY_AT_HOTEL ? 'Simpan (Belum Lunas)' : 'Konfirmasi Pelunasan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
