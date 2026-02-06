
import React, { useState } from 'react';
import { Room, RoomType, OtherChargesSettings } from '../types';

interface RoomsProps {
  rooms: Room[];
  onUpdateRooms: (rooms: Room[]) => void;
  otherCharges: OtherChargesSettings;
  setOtherCharges: (charges: OtherChargesSettings) => void;
}

const Rooms: React.FC<RoomsProps> = ({ rooms, onUpdateRooms, otherCharges, setOtherCharges }) => {
  const [activeSubTab, setActiveSubTab] = useState<'rooms' | 'charges'>('rooms');
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const updatedRoom: Room = {
      ...editingRoom!,
      type: formData.get('type') as string,
      minPax: Number(formData.get('minPax')),
      pricePerNight: Number(formData.get('price')),
    };
    onUpdateRooms(rooms.map(r => r.id === updatedRoom.id ? updatedRoom : r));
    setEditingRoom(null);
  };

  const handleChargesUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setOtherCharges({
      earlyCheckIn: Number(formData.get('earlyCheckIn')),
      lateCheckOut: Number(formData.get('lateCheckOut')),
      extraBed: Number(formData.get('extraBed')),
      extraPax: Number(formData.get('extraPax')),
    });
    alert('Biaya layanan diperbarui!');
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 border-b border-slate-200">
        <button onClick={() => setActiveSubTab('rooms')} className={`pb-2 px-1 text-sm font-black transition-all ${activeSubTab === 'rooms' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>Manajemen Kamar</button>
        <button onClick={() => setActiveSubTab('charges')} className={`pb-2 px-1 text-sm font-black transition-all ${activeSubTab === 'charges' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>Biaya Lainnya</button>
      </div>

      {activeSubTab === 'rooms' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {rooms.map(room => (
            <div key={room.id} className="bg-white p-6 rounded-[2rem] shadow-sm border-2 border-slate-100 flex flex-col h-full hover:border-indigo-200 transition-all hover:shadow-lg group">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${room.status === 'TERSEDIA' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                  {room.status}
                </span>
                <button onClick={() => setEditingRoom(room)} className="text-slate-300 hover:text-indigo-600 transition-colors p-2 bg-slate-50 rounded-xl group-hover:bg-indigo-50">✏️</button>
              </div>
              <h3 className="text-3xl font-black text-slate-900 mb-1 tracking-tighter">Kamar {room.number}</h3>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">{room.type}</p>
              <div className="mt-auto space-y-2 pt-4 border-t border-slate-50">
                <div className="flex justify-between text-[11px] font-bold text-slate-500"><span>Min Pax:</span><span className="text-slate-900">{room.minPax} Org</span></div>
                <div className="flex justify-between text-[11px] font-bold text-slate-500"><span>Harga:</span><span className="text-indigo-600">Rp {room.pricePerNight.toLocaleString()}</span></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-xl bg-white p-10 rounded-[2.5rem] border-2 border-slate-100 shadow-xl">
          <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tighter">Atur Biaya Layanan Tambahan</h3>
          <form onSubmit={handleChargesUpdate} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Early Check-In (Rp)</label>
                  <input 
                    name="earlyCheckIn" 
                    type="number" 
                    defaultValue={otherCharges.earlyCheckIn} 
                    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white text-slate-900 font-black outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 shadow-sm" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Late Check-Out (Rp)</label>
                  <input 
                    name="lateCheckOut" 
                    type="number" 
                    defaultValue={otherCharges.lateCheckOut} 
                    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white text-slate-900 font-black outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 shadow-sm" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Extra Bed (Per Unit)</label>
                  <input 
                    name="extraBed" 
                    type="number" 
                    defaultValue={otherCharges.extraBed} 
                    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white text-slate-900 font-black outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 shadow-sm" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Extra Pax (Per Orang)</label>
                  <input 
                    name="extraPax" 
                    type="number" 
                    defaultValue={otherCharges.extraPax} 
                    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white text-slate-900 font-black outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 shadow-sm" 
                    required 
                  />
                </div>
             </div>
             <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-2xl shadow-indigo-100 uppercase tracking-widest transition-all active:scale-95">Simpan Semua Perubahan</button>
          </form>
        </div>
      )}

      {editingRoom && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[150] p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border-t-8 border-indigo-600">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Edit Kamar {editingRoom.number}</h2>
              <button onClick={() => setEditingRoom(null)} className="text-slate-300 hover:text-red-500 text-3xl font-black">×</button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Tipe Kamar</label>
                <input 
                  name="type" 
                  defaultValue={editingRoom.type} 
                  className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white text-slate-900 font-black outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 shadow-sm" 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Min Pax</label>
                  <input 
                    type="number" 
                    name="minPax" 
                    defaultValue={editingRoom.minPax} 
                    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white text-slate-900 font-black outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 shadow-sm" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Harga / Malam</label>
                  <input 
                    type="number" 
                    name="price" 
                    defaultValue={editingRoom.pricePerNight} 
                    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white text-indigo-600 font-black outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 shadow-sm" 
                    required 
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-6 border-t-2 border-slate-50">
                <button type="button" onClick={() => setEditingRoom(null)} className="flex-1 px-4 py-4 rounded-2xl border-2 border-slate-200 text-slate-400 font-black uppercase tracking-widest hover:bg-slate-50 active:scale-95 transition-all">Batal</button>
                <button type="submit" className="flex-1 px-4 py-4 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 active:scale-95 transition-all">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rooms;
