
import React from 'react';
import { User, UserRole } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'bookings' | 'rooms' | 'financials' | 'employees';
  setActiveTab: (tab: 'dashboard' | 'bookings' | 'rooms' | 'financials' | 'employees') => void;
  user: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dasbor', icon: '📊' },
    { id: 'bookings', label: 'Pemesanan', icon: '📅' },
    { id: 'rooms', label: 'Kamar', icon: '🏨' },
    { id: 'financials', label: 'Keuangan', icon: '💰', role: UserRole.OWNER },
    { id: 'employees', label: 'Karyawan', icon: '👥', role: UserRole.OWNER },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-indigo-600 w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold">
            A
          </div>
          <span className="text-xl font-bold text-slate-800">Ansyariah</span>
        </div>

        <nav className="space-y-1">
          {menuItems.map(item => {
            if (item.role && user.role !== item.role) return null;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-100">
        <div className="mb-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sesi</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold">
              {user.name[0]}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-700 truncate">{user.name}</p>
              <p className="text-xs text-slate-400">
                {user.role === UserRole.OWNER ? 'Pemilik' : 'Karyawan'}
              </p>
            </div>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
        >
          <span>🚪</span> Keluar
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
