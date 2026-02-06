
import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface EmployeeManagementProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const EmployeeManagement: React.FC<EmployeeManagementProps> = ({ users, setUsers }) => {
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleDelete = (id: string) => {
    if (confirm('Hapus karyawan ini?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const updatedUser: User = {
      id: editingUser ? editingUser.id : Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      pin: formData.get('pin') as string,
      role: formData.get('role') as UserRole,
    };

    if (editingUser) {
      setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    } else {
      setUsers([...users, updatedUser]);
    }
    setEditingUser(null);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Daftar Karyawan & Pemilik</h2>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold"
        >
          + Tambah Karyawan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(u => (
          <div key={u.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
            <div className={`absolute top-0 right-0 p-2 text-[10px] font-bold uppercase rounded-bl-xl ${u.role === UserRole.OWNER ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
              {u.role === UserRole.OWNER ? 'Pemilik' : 'Karyawan'}
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-xl font-bold text-indigo-600">
                {u.name[0]}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">{u.name}</h3>
                <p className="text-xs text-slate-400">PIN: **** (Tersembunyi)</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditingUser(u)} className="flex-1 py-2 text-xs font-bold border border-slate-200 rounded-lg hover:bg-slate-50">Edit</button>
              <button onClick={() => handleDelete(u.id)} className="flex-1 py-2 text-xs font-bold border border-red-100 text-red-600 rounded-lg hover:bg-red-50">Hapus</button>
            </div>
          </div>
        ))}
      </div>

      {(editingUser || isAddModalOpen) && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-xl font-bold mb-6">{editingUser ? 'Edit Karyawan' : 'Tambah Karyawan'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <input name="name" defaultValue={editingUser?.name} className="w-full p-3 rounded-xl border border-slate-200 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">PIN (4 Digit)</label>
                <input name="pin" type="password" maxLength={4} defaultValue={editingUser?.pin} className="w-full p-3 rounded-xl border border-slate-200 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Peran</label>
                <select name="role" defaultValue={editingUser?.role} className="w-full p-3 rounded-xl border border-slate-200 outline-none">
                  <option value={UserRole.EMPLOYEE}>Karyawan</option>
                  <option value={UserRole.OWNER}>Pemilik</option>
                </select>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => { setEditingUser(null); setIsAddModalOpen(false); }} className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold">Batal</button>
                <button type="submit" className="flex-1 px-4 py-3 rounded-xl bg-indigo-600 text-white font-bold">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
