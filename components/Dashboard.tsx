
import React from 'react';
import { Booking, Room, BookingStatus, Expense } from '../types';

interface DashboardProps {
  bookings: Booking[];
  rooms: Room[];
  expenses: Expense[];
}

const Dashboard: React.FC<DashboardProps> = ({ bookings, rooms, expenses }) => {
  const today = new Date().toISOString().split('T')[0];

  const checkInsToday = bookings.filter(b => b.checkIn === today && b.status === BookingStatus.UPCOMING);
  const checkOutsToday = bookings.filter(b => b.checkOut === today && b.status === BookingStatus.STAYING);

  const stats = [
    { label: 'Tingkat Okupansi', value: `${rooms.filter(r => r.status === 'TERISI').length}/16`, icon: '🏨', color: 'bg-blue-50 text-blue-600' },
    { label: 'Check-in Hari Ini', value: checkInsToday.length, icon: '📥', color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Check-out Hari Ini', value: checkOutsToday.length, icon: '📤', color: 'bg-amber-50 text-amber-600' },
    { label: 'Total Kamar Kosong', value: rooms.filter(r => r.status === 'TERSEDIA').length, icon: '✨', color: 'bg-indigo-50 text-indigo-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Statistik Ringkas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Kolom Pengingat */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <span>🔔</span> Pengingat Hari Ini
            </h3>
            
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Tamu Datang ({checkInsToday.length})</p>
                {checkInsToday.length > 0 ? (
                  <div className="space-y-3">
                    {checkInsToday.map(b => (
                      <div key={b.id} className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">
                          {rooms.find(r => r.id === b.roomId)?.number}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{b.guestName}</p>
                          <p className="text-xs text-slate-500">Menunggu Check-in</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Tidak ada kedatangan hari ini.</p>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Tamu Keluar ({checkOutsToday.length})</p>
                {checkOutsToday.length > 0 ? (
                  <div className="space-y-3">
                    {checkOutsToday.map(b => (
                      <div key={b.id} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 font-bold">
                          {rooms.find(r => r.id === b.roomId)?.number}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{b.guestName}</p>
                          <p className="text-xs text-slate-500">Jadwal Checkout</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Tidak ada keberangkatan hari ini.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Grid Status Kamar */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">Peta Kamar</h3>
              <div className="flex gap-4 text-xs font-medium">
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Tersedia</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Terisi</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-slate-300"></div> Kotor</div>
              </div>
            </div>
            
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
              {rooms.map(room => (
                <div 
                  key={room.id}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center border-2 transition-all ${
                    room.status === 'TERSEDIA' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                    room.status === 'TERISI' ? 'bg-blue-50 border-blue-100 text-blue-700' :
                    'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="text-xs font-bold opacity-60">{room.type[0]}</span>
                  <span className="text-lg font-black">{room.number}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
