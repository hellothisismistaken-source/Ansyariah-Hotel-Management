
import React, { useState, useEffect } from 'react';
import { 
  User, 
  UserRole, 
  Room, 
  Booking, 
  BookingStatus, 
  PaymentStatus, 
  PaymentMethod,
  Expense,
  OtherChargesSettings
} from './types';
import { INITIAL_USERS, INITIAL_ROOMS } from './constants';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Bookings from './components/Bookings';
import Rooms from './components/Rooms';
import Financials from './components/Financials';
import EmployeeManagement from './components/EmployeeManagement';
import NewBookingModal from './components/NewBookingModal';
import PaymentModal from './components/PaymentModal';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeShiftEmployee, setActiveShiftEmployee] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [otherCharges, setOtherCharges] = useState<OtherChargesSettings>({
    earlyCheckIn: 50000,
    lateCheckOut: 50000,
    extraBed: 100000,
    extraPax: 50000
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'rooms' | 'financials' | 'employees'>('dashboard');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [justCreatedBooking, setJustCreatedBooking] = useState<Booking | null>(null);
  const [showCheckoutReminder, setShowCheckoutReminder] = useState<Booking[]>([]);

  useEffect(() => {
    const updatedRooms = rooms.map(room => {
      const activeBooking = bookings.find(b => 
        b.roomId === room.id && 
        b.status === BookingStatus.STAYING
      );
      // Status 'TERISI' otomatis mengikuti booking yang sedang MENGINAP
      return {
        ...room,
        status: activeBooking ? 'TERISI' : (room.status === 'TERISI' ? 'TERSEDIA' : room.status)
      } as Room;
    });
    
    if (JSON.stringify(updatedRooms) !== JSON.stringify(rooms)) {
      setRooms(updatedRooms);
    }
  }, [bookings]);

  useEffect(() => {
    const checkReminder = () => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const hour = now.getHours();

      if (hour >= 13) {
        const lateBookings = bookings.filter(b => 
          b.status === BookingStatus.STAYING && 
          b.checkOut === today
        );
        if (lateBookings.length > 0) {
          setShowCheckoutReminder(lateBookings);
        }
      }
    };

    const interval = setInterval(checkReminder, 60000);
    checkReminder();
    return () => clearInterval(interval);
  }, [bookings]);

  const handleLogin = (pin: string) => {
    const user = users.find(u => u.pin === pin);
    if (user) {
      setCurrentUser(user);
      if (!activeShiftEmployee) setActiveShiftEmployee(user);
    } else {
      alert('PIN Tidak Valid');
    }
  };

  const addBooking = (bookingData: Omit<Booking, 'id' | 'createdBy' | 'lastEditedBy' | 'handledBy'>) => {
    if (!currentUser) return;
    const newBooking: Booking = {
      ...bookingData,
      id: Math.random().toString(36).substr(2, 9),
      createdBy: currentUser.name,
      lastEditedBy: currentUser.name,
      handledBy: activeShiftEmployee?.name || currentUser.name
    };
    setBookings([...bookings, newBooking]);
    setIsBookingModalOpen(false);
    setJustCreatedBooking(newBooking);
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    if (!currentUser) return;
    setBookings(prev => prev.map(b => 
      b.id === bookingId 
        ? { ...b, status, lastEditedBy: currentUser.name, handledBy: status === BookingStatus.STAYING ? (activeShiftEmployee?.name || currentUser.name) : b.handledBy } 
        : b
    ));
  };

  const moveRoom = (bookingId: string, newRoomId: number) => {
    if (!currentUser) return;
    setBookings(prev => prev.map(b => 
      b.id === bookingId ? { ...b, roomId: newRoomId, lastEditedBy: currentUser.name } : b
    ));
  };

  const updateBookingPayment = (bookingId: string, amount: number, status: PaymentStatus, method: PaymentMethod, discount: number, proofImage?: string, reason?: string) => {
    if (!currentUser) return;
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          discount: discount,
          payments: [...b.payments, { amount, status, method, reason, proofImage, timestamp: new Date().toISOString() }],
          lastEditedBy: currentUser.name
        };
      }
      return b;
    }));
    setJustCreatedBooking(null);
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense = { ...expense, id: Date.now().toString() };
    setExpenses([...expenses, newExpense]);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        activeTab={activeTab as any} 
        setActiveTab={setActiveTab as any} 
        user={currentUser} 
        onLogout={() => { setCurrentUser(null); setActiveShiftEmployee(null); }} 
      />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Ansyariah Hotel</h1>
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <span className="font-bold">Sesi Aktif:</span>
              <select 
                value={activeShiftEmployee?.id || ''} 
                onChange={(e) => setActiveShiftEmployee(users.find(u => u.id === e.target.value) || null)}
                className="bg-transparent border-none font-black text-indigo-600 focus:ring-0 cursor-pointer p-0 uppercase"
              >
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          <button 
            onClick={() => setIsBookingModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-100 active:scale-95"
          >
            + Buat Pesanan
          </button>
        </header>

        {activeTab === 'dashboard' && <Dashboard bookings={bookings} rooms={rooms} expenses={expenses} />}
        {activeTab === 'bookings' && <Bookings bookings={bookings} rooms={rooms} onUpdateStatus={updateBookingStatus} onUpdatePayment={updateBookingPayment} onMoveRoom={moveRoom} />}
        {activeTab === 'rooms' && <Rooms rooms={rooms} onUpdateRooms={setRooms} otherCharges={otherCharges} setOtherCharges={setOtherCharges} />}
        {activeTab === 'financials' && currentUser.role === UserRole.OWNER && <Financials bookings={bookings} expenses={expenses} onAddExpense={addExpense} />}
        {activeTab === 'employees' && currentUser.role === UserRole.OWNER && <EmployeeManagement users={users} setUsers={setUsers} />}
      </main>

      {isBookingModalOpen && (
        <NewBookingModal 
          rooms={rooms}
          bookings={bookings}
          otherCharges={otherCharges}
          onClose={() => setIsBookingModalOpen(false)}
          onSubmit={addBooking}
        />
      )}

      {justCreatedBooking && (
        <PaymentModal 
          booking={justCreatedBooking}
          rooms={rooms}
          onClose={() => setJustCreatedBooking(null)}
          onConfirm={updateBookingPayment}
        />
      )}

      {showCheckoutReminder.length > 0 && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border-t-[12px] border-amber-400">
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">⏰</div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Peringatan Checkout</h2>
              <p className="text-sm text-slate-500 font-medium">Tamu berikut seharusnya sudah keluar hari ini (melewati jam 1 siang):</p>
              <div className="bg-amber-50 rounded-2xl p-6 text-left space-y-3 max-h-60 overflow-y-auto border-2 border-amber-100">
                {showCheckoutReminder.map(b => (
                  <div key={b.id} className="flex justify-between items-center border-b border-amber-200/50 pb-2 last:border-0 last:pb-0">
                    <div>
                      <p className="font-black text-slate-800 uppercase text-xs">{b.guestName}</p>
                      <p className="text-[10px] text-amber-700 font-bold uppercase">Kamar No. {rooms.find(r => r.id === b.roomId)?.number}</p>
                    </div>
                    <span className="text-[9px] bg-white px-2 py-1 rounded-lg font-black text-amber-600 shadow-sm uppercase">Stayed</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setShowCheckoutReminder([])}
                className="w-full mt-6 py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl uppercase tracking-widest text-xs"
              >
                Mengerti & Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
