
import React, { useState } from 'react';
import { Booking, BookingStatus, Room, PaymentStatus, PaymentMethod } from '../types';
import PaymentModal from './PaymentModal';

interface BookingsProps {
  bookings: Booking[];
  rooms: Room[];
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  onUpdatePayment: (id: string, amount: number, status: PaymentStatus, method: PaymentMethod, discount: number, proofImage?: string, reason?: string) => void;
  onMoveRoom: (bookingId: string, newRoomId: number) => void;
}

const Bookings: React.FC<BookingsProps> = ({ bookings, rooms, onUpdateStatus, onUpdatePayment, onMoveRoom }) => {
  const [filter, setFilter] = useState<BookingStatus | 'SEMUA'>('SEMUA');
  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState<Booking | null>(null);
  const [selectedBookingForMove, setSelectedBookingForMove] = useState<Booking | null>(null);
  const [showInvoice, setShowInvoice] = useState<Booking | null>(null);
  const [showProof, setShowProof] = useState<string | null>(null);

  const filteredBookings = filter === 'SEMUA' ? bookings : bookings.filter(b => b.status === filter);

  const getPaymentSummary = (booking: Booking) => {
    const totalPaid = booking.payments.reduce((sum, p) => sum + p.amount, 0);
    const subTotal = (booking.basePrice) + 
                     (booking.extraCharges.earlyCheckInPrice || 0) + 
                     (booking.extraCharges.lateCheckOutPrice || 0) + 
                     (booking.extraCharges.extraBedPrice || 0) +
                     (booking.extraCharges.extraPaxPrice || 0);
    const totalDue = subTotal - (booking.discount || 0);
    
    // Indikator Lunas: Jika total bayar >= total tagihan DAN tagihan > 0
    // Atau jika memang status pembayaran terakhir di-set lunas secara manual
    const isPaidInFull = totalPaid >= totalDue && totalDue > 0;
    
    const latestProof = booking.payments.find(p => p.proofImage)?.proofImage;
    
    return { totalPaid, totalDue, isPaidInFull, latestProof };
  };

  const translateStatus = (status: string) => {
    switch(status) {
      case BookingStatus.UPCOMING: return 'Mendatang';
      case BookingStatus.STAYING: return 'Menginap';
      case BookingStatus.COMPLETED: return 'Selesai';
      case BookingStatus.CANCELLED: return 'Batal';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 p-1 bg-slate-200 rounded-2xl w-fit shadow-inner">
        {['SEMUA', ...Object.values(BookingStatus)].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s as any)}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              filter === s ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {s === 'SEMUA' ? 'Semua' : translateStatus(s)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Data Tamu</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Kamar</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Masa Inap</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pembayaran</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Aksi Manajemen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredBookings.map(booking => {
              const room = rooms.find(r => r.id === booking.roomId);
              const { totalPaid, totalDue, isPaidInFull, latestProof } = getPaymentSummary(booking);
              
              return (
                <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <p className="font-black text-slate-900 uppercase text-sm tracking-tighter">{booking.guestName}</p>
                    <p className="text-xs text-slate-500 font-medium mb-1">{booking.guestPhone}</p>
                    <span className="px-2 py-0.5 bg-slate-900 text-white rounded font-mono font-bold text-[9px] uppercase tracking-wider">{booking.vehiclePlate}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                       <span className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">#{room?.number}</span>
                       <div>
                          <p className="text-xs font-black text-slate-700 uppercase tracking-tighter">{room?.type}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Lantai {room?.number.startsWith('2') ? '2' : '1'}</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs font-black text-slate-800 tracking-tighter">{booking.checkIn}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">s/d {booking.checkOut}</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm ${
                      booking.status === BookingStatus.UPCOMING ? 'bg-indigo-600 text-white' :
                      booking.status === BookingStatus.STAYING ? 'bg-blue-600 text-white' :
                      booking.status === BookingStatus.COMPLETED ? 'bg-emerald-600 text-white' :
                      'bg-slate-300 text-slate-600'
                    }`}>
                      {translateStatus(booking.status)}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    {/* INDIKATOR PEMBAYARAN: HIJAU (LUNAS) / MERAH (BELUM LUNAS) */}
                    <div className={`p-4 rounded-2xl transition-all border-2 text-center min-w-[140px] shadow-sm ${
                      isPaidInFull 
                      ? 'bg-emerald-500 border-emerald-400 text-white' 
                      : 'bg-red-600 border-red-500 text-white animate-pulse'
                    }`}>
                      <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-90">
                        {isPaidInFull ? '✅ Lunas' : '❌ Belum Lunas'}
                      </p>
                      <p className="text-base font-black tracking-tighter">Rp {totalPaid.toLocaleString()}</p>
                      <div className={`mt-1 pt-1 border-t border-white/30 text-[9px] font-bold`}>
                        Tagihan: Rp {totalDue.toLocaleString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-2 max-w-[180px] mx-auto">
                       {!isPaidInFull ? (
                          <button 
                            onClick={() => setSelectedBookingForPayment(booking)}
                            className="bg-red-600 text-white text-[10px] py-3 px-4 rounded-xl font-black hover:bg-red-700 uppercase tracking-widest shadow-lg shadow-red-100 transition-all active:scale-95 border-2 border-white flex items-center justify-center gap-2"
                          >
                            💳 Selesaikan Pembayaran
                          </button>
                       ) : (
                          <div className="flex flex-col gap-1.5">
                             <button 
                               onClick={() => setShowInvoice(booking)}
                               className="bg-emerald-600 text-white text-[10px] py-2.5 px-4 rounded-xl font-black hover:bg-emerald-700 shadow-md transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
                             >
                               📄 Struk Invoice
                             </button>
                             {latestProof && (
                               <button 
                                 onClick={() => setShowProof(latestProof)}
                                 className="bg-indigo-50 border-2 border-indigo-200 text-indigo-600 text-[10px] py-2 px-4 rounded-xl font-black hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
                               >
                                 🖼️ Lihat Bukti
                               </button>
                             )}
                          </div>
                       )}

                       <div className="flex gap-1.5 mt-2 pt-2 border-t border-slate-100">
                          {booking.status === BookingStatus.UPCOMING && (
                            <button 
                              onClick={() => onUpdateStatus(booking.id, BookingStatus.STAYING)} 
                              className="flex-1 bg-slate-900 text-white text-[9px] py-2.5 rounded-xl font-black uppercase tracking-widest hover:bg-black transition-all shadow-sm"
                            >
                              Check-in
                            </button>
                          )}
                          {booking.status === BookingStatus.STAYING && (
                            <>
                              <button 
                                onClick={() => onUpdateStatus(booking.id, BookingStatus.COMPLETED)} 
                                className="flex-1 bg-amber-500 text-white text-[9px] py-2.5 rounded-xl font-black uppercase tracking-widest hover:bg-amber-600 transition-all shadow-sm"
                              >
                                Check-out
                              </button>
                              <button 
                                onClick={() => setSelectedBookingForMove(booking)} 
                                className="bg-slate-100 text-slate-500 text-[10px] px-3 rounded-xl font-bold hover:bg-slate-200 transition-all"
                                title="Pindah Kamar"
                              >
                                🔄
                              </button>
                            </>
                          )}
                       </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedBookingForPayment && (
        <PaymentModal 
          booking={selectedBookingForPayment}
          rooms={rooms}
          onClose={() => setSelectedBookingForPayment(null)}
          onConfirm={(id, amt, st, mtd, disc, img, res) => {
            onUpdatePayment(id, amt, st, mtd, disc, img, res);
            setSelectedBookingForPayment(null);
          }}
        />
      )}

      {selectedBookingForMove && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[150] p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border-t-8 border-slate-900">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Pindah Kamar</h2>
              <button onClick={() => setSelectedBookingForMove(null)} className="text-slate-300 hover:text-red-500 text-3xl font-black transition-colors">×</button>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kamar Saat Ini:</p>
                <p className="text-lg font-black text-slate-800">#{rooms.find(r => r.id === selectedBookingForMove.roomId)?.number} ({rooms.find(r => r.id === selectedBookingForMove.roomId)?.type})</p>
              </div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Pilih Kamar Baru:</label>
              <select 
                className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white font-black text-slate-900 outline-none focus:border-indigo-600 shadow-sm"
                onChange={(e) => {
                  const rId = Number(e.target.value);
                  if (rId && confirm(`Konfirmasi pindah tamu ${selectedBookingForMove.guestName} ke kamar #${rooms.find(r => r.id === rId)?.number}?`)) {
                    onMoveRoom(selectedBookingForMove.id, rId);
                    setSelectedBookingForMove(null);
                  }
                }}
              >
                <option value="">-- Kamar Tersedia --</option>
                {rooms.filter(r => r.status === 'TERSEDIA').map(r => (
                  <option key={r.id} value={r.id}>Kamar {r.number} - {r.type} (Rp {r.pricePerNight.toLocaleString()})</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {showInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] p-4">
           <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border-t-[12px] border-emerald-500 relative">
              <div className="text-center mb-8">
                 <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Ansyariah Hotel</h2>
                 <p className="text-[10px] text-emerald-600 font-black uppercase tracking-[0.3em] mt-1">LUNAS • PAID IN FULL</p>
                 <div className="mt-2 w-16 h-1 bg-emerald-100 mx-auto rounded-full"></div>
              </div>
              
              <div className="space-y-4 border-y py-8 border-dashed border-slate-300">
                 <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-widest">Nama Tamu</span>
                    <span className="font-black text-slate-900 uppercase">{showInvoice.guestName}</span>
                 </div>
                 <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-widest">Nomor Kamar</span>
                    <span className="font-black text-indigo-600">#{rooms.find(r => r.id === showInvoice.roomId)?.number}</span>
                 </div>
                 <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-widest">Resepsionis</span>
                    <span className="font-bold text-slate-700">{showInvoice.handledBy}</span>
                 </div>
                 <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-widest">Total Bayar</span>
                    <span className="font-black text-emerald-600">Rp {(showInvoice.payments.reduce((s,p)=>s+p.amount,0)).toLocaleString()}</span>
                 </div>
              </div>

              <button 
                onClick={() => setShowInvoice(null)} 
                className="w-full mt-10 py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all active:scale-95 shadow-2xl shadow-slate-200 uppercase tracking-widest text-xs"
              >
                Tutup Struk
              </button>
           </div>
        </div>
      )}

      {showProof && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-xl flex items-center justify-center z-[300] p-8" onClick={() => setShowProof(null)}>
           <div className="relative max-w-2xl w-full">
              <img src={showProof} className="w-full h-auto rounded-[3rem] shadow-2xl border-[12px] border-white" alt="Bukti Transfer" />
              <button className="absolute -top-6 -right-6 bg-white w-14 h-14 flex items-center justify-center rounded-full shadow-2xl text-slate-900 text-3xl font-black">×</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
