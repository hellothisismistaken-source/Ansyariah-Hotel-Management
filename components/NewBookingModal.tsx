
import React, { useState, useEffect, useMemo } from 'react';
import { Room, Booking, BookingStatus, OtherChargesSettings } from '../types';

interface NewBookingModalProps {
  rooms: Room[];
  bookings: Booking[];
  otherCharges: OtherChargesSettings;
  onClose: () => void;
  onSubmit: (booking: Omit<Booking, 'id' | 'createdBy' | 'lastEditedBy' | 'handledBy'>) => void;
}

const NewBookingModal: React.FC<NewBookingModalProps> = ({ rooms, bookings, otherCharges, onClose, onSubmit }) => {
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [selectedRoomId, setSelectedRoomId] = useState<number>(0);
  const [nights, setNights] = useState(1);

  // LOGIK KETERSEDIAAN KAMAR BERDASARKAN TANGGAL
  const availableRooms = useMemo(() => {
    return rooms.filter(room => {
      // 1. Cek status fisik (kamar harus TERSEDIA atau TERISI - tapi TERISI dicek di logik tanggal)
      if (room.status === 'KOTOR' || room.status === 'PERBAIKAN') return false;

      // 2. Cek overlap dengan booking yang ada
      const hasOverlap = bookings.some(b => {
        if (b.roomId !== room.id) return false;
        if (b.status === BookingStatus.CANCELLED) return false;

        // Logik overlap: (StartA < EndB) && (EndA > StartB)
        // Dimana A adalah request baru, B adalah booking lama
        const isOverlapping = (checkIn < b.checkOut) && (checkOut > b.checkIn);
        return isOverlapping;
      });

      return !hasOverlap;
    });
  }, [rooms, bookings, checkIn, checkOut]);

  // Update selectedRoomId jika kamar yang dipilih sebelumnya jadi tidak tersedia
  useEffect(() => {
    if (availableRooms.length > 0) {
      if (!selectedRoomId || !availableRooms.find(r => r.id === selectedRoomId)) {
        setSelectedRoomId(availableRooms[0].id);
      }
    } else {
      setSelectedRoomId(0);
    }
  }, [availableRooms]);

  useEffect(() => {
    const ci = new Date(checkIn);
    const co = new Date(checkOut);
    if (co <= ci) {
      setNights(0);
      return;
    }
    const diffTime = Math.abs(co.getTime() - ci.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setNights(diffDays || 0);
  }, [checkIn, checkOut]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedRoomId) {
      alert('Maaf, tidak ada kamar tersedia untuk tanggal ini!');
      return;
    }
    if (nights <= 0) {
      alert('Tanggal check-out harus setelah tanggal check-in!');
      return;
    }

    const formData = new FormData(e.currentTarget);
    const room = rooms.find(r => r.id === selectedRoomId)!;
    
    const hasEarlyCheckIn = formData.get('hasEarlyCheckIn') === 'on';
    const hasLateCheckOut = formData.get('hasLateCheckOut') === 'on';
    const extraBedCount = Number(formData.get('extraBedCount')) || 0;
    const extraPaxCount = Number(formData.get('extraPaxCount')) || 0;

    const booking: Omit<Booking, 'id' | 'createdBy' | 'lastEditedBy' | 'handledBy'> = {
      guestName: formData.get('guestName') as string,
      guestPhone: formData.get('guestPhone') as string,
      vehiclePlate: formData.get('vehiclePlate') as string,
      roomId: selectedRoomId,
      checkIn,
      checkOut,
      status: BookingStatus.UPCOMING,
      basePrice: room.pricePerNight * nights,
      discount: 0,
      extraCharges: {
        hasEarlyCheckIn,
        hasLateCheckOut,
        extraBedCount,
        extraPaxCount,
        earlyCheckInPrice: hasEarlyCheckIn ? otherCharges.earlyCheckIn : 0,
        lateCheckOutPrice: hasLateCheckOut ? otherCharges.lateCheckOut : 0,
        extraBedPrice: extraBedCount * otherCharges.extraBed,
        extraPaxPrice: extraPaxCount * otherCharges.extraPax,
      },
      payments: []
    };

    onSubmit(booking);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[150] p-4">
      <div className="bg-white rounded-[2.5rem] p-10 max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto border-t-8 border-indigo-600">
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Reservasi Baru</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Lengkapi data tamu & ketersediaan tanggal</p>
          </div>
          <button onClick={onClose} className="bg-slate-50 hover:bg-red-50 text-slate-300 hover:text-red-500 w-12 h-12 rounded-2xl flex items-center justify-center text-3xl font-black transition-all">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* KOLOM KIRI: DATA TAMU */}
            <div className="space-y-5">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">1. Identitas Tamu</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Nama Lengkap *</label>
                  <input name="guestName" placeholder="Contoh: Budi Santoso" className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 text-slate-900 font-bold outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm" required />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Nomor Telepon (WhatsApp) *</label>
                  <input name="guestPhone" placeholder="0812..." className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 text-slate-900 font-bold outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm" required />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Plat Nomor Kendaraan *</label>
                  <input name="vehiclePlate" placeholder="B 1234 ABC" className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 text-slate-900 font-bold outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm uppercase" required />
                </div>
              </div>
            </div>

            {/* KOLOM KANAN: TANGGAL & KAMAR */}
            <div className="space-y-5">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">2. Jadwal & Kamar</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Check-In</label>
                  <input type="date" value={checkIn} min={today} onChange={(e) => setCheckIn(e.target.value)} className="w-full p-4 bg-white rounded-2xl border-2 border-slate-100 text-slate-900 font-bold outline-none focus:border-indigo-600 shadow-sm" required />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest">Check-Out</label>
                  <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className="w-full p-4 bg-white rounded-2xl border-2 border-slate-100 text-slate-900 font-bold outline-none focus:border-indigo-600 shadow-sm" required />
                </div>
              </div>
              
              <div className="py-2">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Pilih Kamar Tersedia ({availableRooms.length})</label>
                  {nights > 0 && <span className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded-lg tracking-tighter">{nights} Malam</span>}
                </div>
                
                {availableRooms.length > 0 ? (
                  <select 
                    name="roomId" 
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(Number(e.target.value))}
                    className="w-full p-4 bg-indigo-50/50 rounded-2xl border-2 border-indigo-100 text-indigo-900 font-black outline-none focus:border-indigo-600 shadow-md transition-all appearance-none cursor-pointer"
                  >
                    {availableRooms.map(room => (
                      <option key={room.id} value={room.id}>
                        KAMAR NO. {room.number} - {room.type} (Rp {room.pricePerNight.toLocaleString()})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-4 bg-red-50 border-2 border-red-100 rounded-2xl text-center">
                    <p className="text-xs font-black text-red-600 uppercase tracking-tighter">Penuh! Tidak ada kamar tersedia di tanggal ini.</p>
                    <p className="text-[9px] text-red-400 font-bold mt-1 uppercase">Silakan ganti tanggal check-in/out.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* BARIS BAWAH: LAYANAN TAMBAHAN */}
          <div className="bg-slate-50 p-8 rounded-[2rem] border-2 border-slate-100">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 border-b border-slate-200 pb-2">3. Layanan Tambahan (Opsional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer group p-2 hover:bg-white rounded-xl transition-all">
                    <input type="checkbox" name="hasEarlyCheckIn" className="w-5 h-5 rounded-lg border-2 border-slate-200 text-indigo-600 focus:ring-indigo-500" />
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-slate-800 uppercase tracking-tighter">Check-in Awal</span>
                      <span className="text-[10px] text-indigo-500 font-bold">Biaya: Rp {otherCharges.earlyCheckIn.toLocaleString()}</span>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group p-2 hover:bg-white rounded-xl transition-all">
                    <input type="checkbox" name="hasLateCheckOut" className="w-5 h-5 rounded-lg border-2 border-slate-200 text-indigo-600 focus:ring-indigo-500" />
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-slate-800 uppercase tracking-tighter">Check-out Telat</span>
                      <span className="text-[10px] text-indigo-500 font-bold">Biaya: Rp {otherCharges.lateCheckOut.toLocaleString()}</span>
                    </div>
                  </label>
               </div>
               <div className="space-y-4">
                  <div className="flex items-center justify-between p-2 hover:bg-white rounded-xl transition-all">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-slate-800 uppercase tracking-tighter">Extra Bed</span>
                      <span className="text-[10px] text-indigo-500 font-bold">Rp {otherCharges.extraBed.toLocaleString()} / Unit</span>
                    </div>
                    <input type="number" name="extraBedCount" min="0" defaultValue="0" className="w-20 p-2 bg-white border-2 border-slate-100 rounded-xl text-center font-black text-slate-900 focus:border-indigo-600 outline-none" />
                  </div>
                  <div className="flex items-center justify-between p-2 hover:bg-white rounded-xl transition-all">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-slate-800 uppercase tracking-tighter">Extra Pax (Orang)</span>
                      <span className="text-[10px] text-indigo-500 font-bold">Rp {otherCharges.extraPax.toLocaleString()} / Orang</span>
                    </div>
                    <input type="number" name="extraPaxCount" min="0" defaultValue="0" className="w-20 p-2 bg-white border-2 border-slate-100 rounded-xl text-center font-black text-slate-900 focus:border-indigo-600 outline-none" />
                  </div>
               </div>
            </div>
          </div>

          {/* AKSI MODAL */}
          <div className="flex gap-4 pt-6">
            <button type="button" onClick={onClose} className="flex-1 px-8 py-5 rounded-[1.5rem] border-2 border-slate-200 text-slate-400 font-black uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95 shadow-sm">Batal</button>
            <button 
              type="submit" 
              disabled={availableRooms.length === 0 || nights <= 0}
              className={`flex-1 px-8 py-5 rounded-[1.5rem] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 text-white ${availableRooms.length === 0 || nights <= 0 ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'}`}
            >
              Simpan & Lanjut Bayar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewBookingModal;
